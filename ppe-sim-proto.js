/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.52.0 — 15번 보호 장구 착용 및 폐기물관리 「2D 벡터 황금 엔진」(NS_PPESIM) — 직접 조작형 전면 개편
   ─ 01~14번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 멸균 가운·멸균 장갑·수술용 마스크·N95 호흡기·보안경·페이스쉴드·모자·격리용 가운·손소독제·격리의료폐기물·손상성·일반의료폐기물·일반쓰레기통·간호기록지 + 함정: 찢어진·젖은 가운·일반 비닐봉투(바늘 폐기)·면 마스크·사용한 장갑)
      → 2) 손위생(6단계 문지름) + 접촉/비말/공기주의 확인 핫스팟 + 격리 안내 표지판을 격리실 문 위로 드래그 부착 + 장신구·손톱·상처 점검 핫스팟
      → 3) Donning — 보호장구 4종(가운 → 마스크 → 보안경/안면보호구 → 장갑)을 올바른 순서대로 몸 부위 드롭존으로 드래그 착용 + 마스크 밀착 검사 핫스팟 (순서 위반 −2)
      → 4) 멸균 가운 — 안쪽 목부분 잡아 펼치기 드래그 → 소매에 양팔 넣기 드래그 → 등/허리 끈 보조자 묶기 핫스팟 (겉면 만지기 함정 −2)
      → 5) 폐쇄식 장갑 — 왼손/오른손 장갑을 소매 끝 위로 드래그 → 손가락 맞춤 조정 → 멸균 구역 확인 (맨손 겉면 접촉 함정 −2)
      → 6) 오염 대처 — 오염 부위 직접 탭 발견 → 교체 절차(오염 장구 드래그 폐기 → 손소독제 6단계 → 새 보호 장구 드래그) → 격리실 주의 3
      → 7) Doffing — 몸 위 착용 장구(장갑 → 보안경/고글 → 가운 → 마스크)를 격리의료폐기물 용기로 드래그 벗기기 (순서·오염면 함정 −2)
      → 8) 중간/마무리 손위생 — 장갑 벗은 뒤·전부 벗은 뒤 손소독제 6단계 문지름 + 방 밖 물과 비누 6단계 + 30초 홀드
      → 9) 의료폐기물 분류 — 9종 아이템을 손상성/격리/일반의료/일반쓰레기 4개 용기로 드래그 분류 (오분류 −2 + 이유 안내)
      → 10) 용기 밀봉 — 손상성 용기 3/4(75%) 채움 눈금 슬라이더 + 뚜껑·표시 라벨 드래그 + 새 용기 비치 + 마무리 손위생 6단계
      → 11) 간호기록지(주호소 c.c·격리 유형·착용 보호장구·탈의 순서·손위생·오염 대처·폐기물 분류·용기 밀봉) → 성적표
   ─ 모든 선택자 .ppe-root 하위 스코프 격리 · html[data-ppesim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.52.0';
  /* v2.52.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var SOAP_HOLD = 1.5;                /* 물과 비누 30초 손씻기 시연 홀드(초) */
  var FILL_MIN = 50, FILL_MAX = 100, FILL_TARGET = 75, FILL_TOL = 3;  /* 손상성 용기 채움 눈금(%) — 3/4=75% */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·격리 주의 유형·표지판·장신구 점검' },
    { id: 'don', tag: '보호 장구 착용 순서(Donning)' },
    { id: 'gown', tag: '멸균 가운 착용' },
    { id: 'gloves', tag: '폐쇄식 장갑 착용(Closed gloving)' },
    { id: 'contam', tag: '오염 시 대처·격리실 주의' },
    { id: 'doff', tag: '보호 장구 탈의 순서(Doffing)' },
    { id: 'hygstep', tag: '중간·단계별 손위생 확인' },
    { id: 'waste', tag: '의료폐기물 분류' },
    { id: 'seal', tag: '폐기물 용기 밀봉 기준·마무리 손위생' },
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
  /* OSCE 15번 10케이스 — 격리 주의 유형·오염 분기·마스크 종류 */
  var ISO_MAP = {
    'isolation-contact': '접촉주의', 'isolation-droplet': '비말주의',
    'iso-peds-rsv': '접촉주의', 'iso-mrsa': '접촉주의', 'iso-cdiff': '접촉주의',
    'iso-tb': '공기주의', 'iso-shingles': '접촉주의', 'iso-scabies': '접촉주의',
    'iso-vre-icu': '접촉주의', 'iso-postop-mrsa': '접촉주의'
  };
  var ISO_ROWS = [
    ['표준주의', '모든 환자에게 기본 적용 — 손위생·개인보호구·주사침 안전'],
    ['접촉주의', '접촉 전파 차단 — 가운·장갑, 전용 기구, 환경 소독'],
    ['비말주의', '비말 전파 차단 — 수술용 마스크·보안경·가운·장갑, 환자 이동 시 마스크'],
    ['공기주의', '공기 전파 차단 — N95 밀착 검사·음압병실·문 닫기, 환자 이동 시 마스크']
  ];
  var ISO_INFO = {
    '표준주의': '표준주의 — 손위생·개인보호구(장갑·가운·마스크·보안경) 기본 적용',
    '접촉주의': '접촉주의 — 가운·장갑 착용, 전용 기구 사용, 환경 소독, 퇴실 시 손위생',
    '비말주의': '비말주의 — 수술용 마스크·보안경/페이스쉴드·가운·장갑, 이동 시 환자 마스크, 모자',
    '공기주의': '공기주의 — N95 호흡기 밀착 검사·음압병실·문 닫기, 이동 시 환자 마스크, 모자'
  };
  var ISO_SHORT = { '접촉주의': '가운·장갑', '비말주의': '마스크·보안경', '공기주의': 'N95·음압' };
  /* 오염 사고 분기 (케이스별) */
  var CONTAM_MAP = {
    'iso-tb': 'mask',
    'iso-shingles': 'blood', 'iso-postop-mrsa': 'blood', 'isolation-contact': 'blood',
    'iso-cdiff': 'gown', 'iso-mrsa': 'gown', 'iso-vre-icu': 'gown',
    'iso-scabies': 'glove', 'iso-peds-rsv': 'glove', 'isolation-droplet': 'glove'
  };
  var CONTAM_INFO = {
    gown: {
      title: '가운 젖음', spot: 'front', banner: '환자의 소변·체액이 가운 앞쪽에 묻어 축축하게 젖었습니다.',
      q: '가운이 젖었을 때 가장 적절한 대처는?',
      ok: '즉시 격리실을 나와 손위생 → 가운(과 필요 시 장갑)을 새 제품으로 교체한다',
      wrong: ['축축하지만 젖은 부위만 닦고 그대로 간호를 계속한다', '방수 앞치마를 가운 위에 덧대고 계속 진행한다'],
      note: '젖은 가운은 액체 투과 장벽이 무너져 교체해야 합니다.'
    },
    glove: {
      title: '장갑 찢어짐', spot: 'hand', banner: '간호 중 장갑 손가락 끝이 찢어져 맨손이 드러났습니다.',
      q: '장갑이 찢어졌을 때 가장 적절한 대처는?',
      ok: '즉시 격리실을 나와 손위생 → 새 멸균장갑으로 교체한다',
      wrong: ['손가락에 반창고를 감고 그대로 간호를 계속한다', '찢어진 부위만 겹장갑으로 덧대어 계속한다'],
      note: '찢어진 장갑은 교체 전 손위생이 먼저입니다.'
    },
    mask: {
      title: 'N95 밀착 해제', spot: 'face', banner: '고개를 숙이자 N95 마스크가 흘러내려 콧마루와 틈이 생긴 것 같습니다(공기 새는 느낌).',
      q: 'N95 밀착이 풀렸을 때 가장 적절한 대처는?',
      ok: '즉시 격리실을 나와 손위생 → N95를 다시 쓰고 양손으로 밀착 검사(숨 내쉬어 공기 새는지 확인)를 다시 한다',
      wrong: ['마스크를 턱 아래로 내렸다가 다시 올리고 그대로 간호를 계속한다', '손으로 마스크 앞면을 눌러 다시 밀어 올리고 그대로 계속한다'],
      note: '오염된 마스크 앞면은 만지지 말고, 격리실을 나와 밀착 검사를 다시 합니다.'
    },
    blood: {
      title: '혈액 튐', spot: 'face', banner: '배액관을 다루던 중 혈액이 보안경 옆 얼굴과 가운 소매에 튀었습니다.',
      q: '혈액이 보호 장구에 튀었을 때 가장 적절한 대처는?',
      ok: '즉시 멈추고 격리실을 나와 손위생 → 오염된 보안경·가운·장갑을 순서대로 벗어 교체하고 세안한 뒤 새 보호 장구로 다시 착용한다',
      wrong: ['소매를 휴지로 닦고 보안경은 그대로 쓴 채 계속 간호한다', '가운만 벗고 장갑·보안경은 그대로 써서 계속 간호한다'],
      note: '점막·피부 노출 시 즉시 교체하고 보고합니다.'
    }
  };
  var CONTAM_SPOTS = [
    ['front', '가운 앞쪽', '젖음·오염 확인'],
    ['hand', '장갑 손끝', '찢어짐 확인'],
    ['face', '마스크·얼굴', '밀착·혈액 튐 확인']
  ];
  var PREP_REQ = ['멸균 가운', '멸균 장갑(수술용)', '수술용 마스크', 'N95 호흡기', '보안경', '페이스쉴드', '수술용 모자', '격리용 가운(일회용)', '손소독제', '격리의료폐기물 전용용기', '손상성 폐기물 전용용기(바늘통)', '일반 의료폐기물 용기', '일반 쓰레기통', '간호기록지'];
  var PREP_TRAPS = [
    ['찢어진·젖은 멸균 가운', '찢어졌거나 젖은 가운은 멸균·차단 기능이 상실돼요 — 새 가운으로 교체해야 합니다 (−2)'],
    ['일반 비닐봉투(바늘 폐기용)', '손상성 폐기물(바늘·메스·유리앰플)은 뚫리지 않는 손상성 전용용기(바늘통)에 버려야 합니다 — 일반 비닐봉투 사용 (−2)'],
    ['면 마스크(비말 차단용 아님)', '면 마스크는 의료용 비말 차단 마스크가 아니에요 — 수술용 마스크 또는 N95를 준비합니다 (−2)'],
    ['사용한 장갑(재사용)', '사용한 장갑을 다시 쓰면 교차오염이 됩니다 — 새 멸균 장갑을 사용합니다 (−2)']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];
  /* 3/11 Donning 순서 — 손위생은 2/11에서 완료 */
  var DON_ORDER = ['gown', 'mask', 'eye', 'glove'];
  /* 7/11 Doffing 순서 — 오염면 접촉 없이: 장갑 → 보안경/고글 → 가운 → 마스크 */
  var DOFF_ORDER = ['glove', 'eye', 'gown', 'mask'];
  var DOFF_NAME = { glove: '장갑', eye: '보안경/고글', gown: '가운', mask: '마스크' };
  /* 9/11 의료폐기물 — 4개 용기 · 9개 아이템 */
  var WASTE_BINS = [
    ['sharp', '손상성 전용용기(바늘통)', '주사바늘·메스·유리앰플 — 뚫리지 않는 용기, 리캐핑 금지'],
    ['iso', '격리의료폐기물 용기', '격리 환자에게 사용한 혈액·체액 오염물'],
    ['med', '일반 의료폐기물 용기', '비격리 의료폐기물 — 수액백·약품 용기·조직류'],
    ['trash', '일반 쓰레기통', '겉포장지·종이 등 비오염 일반 폐기물']
  ];
  var WASTE_ITEMS = [
    ['needle', '주사바늘(사용 후)', 'sharp', '손상성 폐기물 — 뚜껑을 다시 씌우지(리캐핑) 말고 바로 손상성 전용용기(바늘통)에 버립니다'],
    ['scalpel', '메스(수술용 날)', 'sharp', '손상성 폐기물 — 날카로운 기구는 손상성 전용용기(바늘통)에 버립니다'],
    ['gauze', '혈액 묻은 거즈', 'iso', '격리의료폐기물 — 격리 환자에게 사용한 혈액·체액 오염 거즈'],
    ['wglove', '체액 묻은 장갑', 'iso', '격리의료폐기물 — 격리 환자에게 사용한 오염 장갑'],
    ['wgown', '격리 환자용 일회용 가운', 'iso', '격리의료폐기물 — 격리 환자에게 사용한 일회용 가운'],
    ['ivbag', '빈 수액백(비오염)', 'med', '일반 의료폐기물 — 혈액·체액에 오염되지 않은 수액백·주사기 등 의료용품'],
    ['vial', '빈 약병(약품 용기)', 'med', '일반 의료폐기물 — 폐의약품·약품 용기는 일반 쓰레기가 아니라 의료폐기물로 분리합니다'],
    ['tissue', '태반·조직류', 'med', '조직물류(태반·제거 조직) — 격리 여부와 무관하게 의료폐기물 전용 용기에 밀봉·표시합니다'],
    ['wrap', '겉포장지·비오염 비닐', 'trash', '일반 쓰레기 — 오염되지 않은 겉포장·포장 비닐']
  ];

  /* ── v2.52.0 직접 조작형 상수 · 좌표(POS) ──────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 장면별 일러스트 위에
     핫스팟(.ppe-dhot)·드래그 아이템(.ppe-ditem)·드롭존(.ppe-dzone)을 배치한다. */
  var POS = {
    /* 2/11 check — ppe_supplies + 격리실 문(그림) */
    isoContact: { x: 0.40, y: 0.09 }, isoDroplet: { x: 0.54, y: 0.09 }, isoAir: { x: 0.68, y: 0.09 },
    signItem: { x: 0.935, y: 0.10 },
    doorZone: { x: 0.94, y: 0.27, rx: 0.052, ry: 0.11 },
    ckJewel: { x: 0.06, y: 0.90 }, ckNail: { x: 0.18, y: 0.90 }, ckWound: { x: 0.30, y: 0.90 },
    /* 3/11 don — ppe_donning */
    donEye: { x: 0.415, y: 0.152, rx: 0.055, ry: 0.05 },
    donMask: { x: 0.42, y: 0.268, rx: 0.055, ry: 0.055 },
    donGown: { x: 0.45, y: 0.56, rx: 0.085, ry: 0.14 },
    donGlove: { x: 0.20, y: 0.635, rx: 0.095, ry: 0.10 },
    donFit: { x: 0.505, y: 0.30 },
    /* 4/11 gown — ppe_donning */
    gFold: { x: 0.43, y: 0.43, rx: 0.06, ry: 0.05 },
    gArm: { x: 0.20, y: 0.64, rx: 0.09, ry: 0.10 },
    gBack: { x: 0.585, y: 0.60 },
    gWaist: { x: 0.585, y: 0.80 },
    gOuter: { x: 0.27, y: 0.48 },
    /* 5/11 gloves — ppe_donning */
    glR: { x: 0.14, y: 0.595, rx: 0.05, ry: 0.055 },
    glL: { x: 0.26, y: 0.69, rx: 0.05, ry: 0.055 },
    glBare: { x: 0.84, y: 0.76 },
    glFit: { x: 0.26, y: 0.87 },
    glField: { x: 0.45, y: 0.55 },
    /* 6/11 contam — ppe_donning(+격리 폐기물통) */
    cFront: { x: 0.45, y: 0.55 }, cHand: { x: 0.20, y: 0.64 }, cFace: { x: 0.42, y: 0.262 },
    cBin: { x: 0.058, y: 0.845, rx: 0.047, ry: 0.115 },
    cChoiceOk: { x: 0.42, y: 0.09 }, cChoiceBad: { x: 0.56, y: 0.09 },
    cSpotItem: { x: 0.84, y: 0.76 },
    cCaut: { door: { x: 0.42, y: 0.09 }, tool: { x: 0.56, y: 0.09 }, sign: { x: 0.70, y: 0.09 } },
    /* 7/11 doff — ppe_doffing */
    dfEye: { x: 0.475, y: 0.105 }, dfMask: { x: 0.475, y: 0.295 }, dfGown: { x: 0.40, y: 0.66 }, dfGlove: { x: 0.46, y: 0.475 },
    dfBin: { x: 0.585, y: 0.68, rx: 0.075, ry: 0.13 },
    dfTrap: { x: 0.10, y: 0.45 },
    /* 9/11 waste — ppe_waste_bins */
    wSharp: { x: 0.33, y: 0.72, rx: 0.075, ry: 0.16 },
    wIso: { x: 0.50, y: 0.72, rx: 0.075, ry: 0.16 },
    wMed: { x: 0.665, y: 0.72, rx: 0.075, ry: 0.16 },
    wTrash: { x: 0.835, y: 0.72, rx: 0.075, ry: 0.16 },
    /* 10/11 seal — ppe_waste_bins */
    slLid: { x: 0.42, y: 0.08 }, slLabel: { x: 0.56, y: 0.08 }, slNew: { x: 0.70, y: 0.08 }
  };
  var WASTE_ZONE = { sharp: POS.wSharp, iso: POS.wIso, med: POS.wMed, trash: POS.wTrash };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'gown': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#dff0fb') + o + '/><path d="M24 15 v14" stroke="#7fb4e8" stroke-width="1.8" stroke-dasharray="3 3"/><path d="M14 40 h20" ' + o + '/></svg>';
      case 'isogown': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#fff3c4') + o + '/><path d="M24 15 v14" stroke="#c79a2e" stroke-width="1.8" stroke-dasharray="3 3"/></svg>';
      case 'torn': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#e6eef4') + o + '/><path d="M27 22 l-5 7 l5 5 l-4 7" fill="none" stroke="#b22c46" stroke-width="2.4" stroke-linecap="round"/><circle cx="36" cy="12" r="6" fill="#bfe0f6" stroke="#2f79bf" stroke-width="2"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'usedglove': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#d9d2c8') + o + '/><path d="M12 12 l26 26 M38 12 l-26 26" stroke="#b22c46" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'mask': return '<svg viewBox="0 0 48 48"><path d="M10 16 c9 -4 19 -4 28 0 v14 c-9 6 -19 6 -28 0 z" ' + f('#cfe8fb') + o + '/><path d="M14 21 c6 -2 14 -2 20 0 M14 25 c6 -2 14 -2 20 0" fill="none" stroke="#5c96c9" stroke-width="1.8" stroke-linecap="round"/><path d="M10 18 l-4 -4 M38 18 l4 -4 M10 28 l-4 4 M38 28 l4 4" fill="none" ' + o + '/></svg>';
      case 'n95': return '<svg viewBox="0 0 48 48"><path d="M12 20 c0 -8 6 -12 12 -12 s12 4 12 12 c0 8 -6 16 -12 18 c-6 -2 -12 -10 -12 -18 z" ' + f('#ffffff') + o + '/><path d="M14 22 c6 4 14 4 20 0" fill="none" stroke="#5c96c9" stroke-width="2.4"/><path d="M10 16 l-4 -3 M38 16 l4 -3 M9 26 l-4 2 M39 26 l4 2" fill="none" ' + o + '/></svg>';
      case 'clothmask': return '<svg viewBox="0 0 48 48"><path d="M10 16 c9 -4 19 -4 28 0 v14 c-9 6 -19 6 -28 0 z" ' + f('#d7d2a8') + o + '/><path d="M13 13 l22 22 M35 13 l-22 22" stroke="#b22c46" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'goggles': return '<svg viewBox="0 0 48 48"><path d="M8 20 c6 -5 24 -5 32 0 v8 c0 5 -5 7 -10 6 c-3 -1 -6 -4 -6 -6 c0 2 -3 5 -6 6 c-5 1 -10 -1 -10 -6 z" ' + f('#dff0fb') + o + '/><path d="M10 21 c6 -3 12 -3 12 0" fill="none" stroke="#ffffff" stroke-width="2.2"/></svg>';
      case 'faceshield': return '<svg viewBox="0 0 48 48"><path d="M14 8 c10 -3 18 -2 24 2 v26 c-6 4 -16 4 -24 0 z" ' + f('#e8f6fd') + o + '/><path d="M14 12 c-4 6 -4 16 0 22" fill="none" ' + o + '/><path d="M20 14 l10 2" stroke="#5c96c9" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'cap': return '<svg viewBox="0 0 48 48"><path d="M10 26 c0 -9 6 -15 14 -15 s14 6 14 15 v3 h-28 z" ' + f('#dff0fb') + o + '/><path d="M10 29 h28" ' + o + '/><path d="M20 14 c2 4 6 4 8 0" fill="none" stroke="#5c96c9" stroke-width="1.8"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'binsharp': return '<svg viewBox="0 0 48 48"><rect x="11" y="16" width="26" height="26" rx="4" ' + f('#fff3c4') + o + '/><rect x="8" y="10" width="32" height="8" rx="3" ' + f('#e05a4f') + o + '/><path d="M24 24 v10 M21 27 l3 -3 l3 3" fill="none" stroke="#8a2c3c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case 'biniso': return '<svg viewBox="0 0 48 48"><rect x="11" y="14" width="26" height="28" rx="4" ' + f('#ffe27a') + o + '/><rect x="8" y="8" width="32" height="8" rx="3" ' + f('#f2c94c') + o + '/><circle cx="24" cy="27" r="6" fill="none" stroke="#7a4f00" stroke-width="2.2"/><circle cx="24" cy="27" r="2" fill="#7a4f00"/></svg>';
      case 'binmed': return '<svg viewBox="0 0 48 48"><rect x="11" y="14" width="26" height="28" rx="4" ' + f('#f6edc4') + o + '/><rect x="8" y="8" width="32" height="8" rx="3" ' + f('#e8d98f') + o + '/><path d="M17 27 h14 M17 32 h10" stroke="#7a6a2a" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'bintrash': return '<svg viewBox="0 0 48 48"><path d="M13 16 h22 l-2 26 h-18 z" ' + f('#e3e8ec') + o + '/><rect x="10" y="10" width="28" height="7" rx="3" ' + f('#b9c4cc') + o + '/><path d="M20 22 v14 M28 22 v14" stroke="#5d6f7a" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'plastic': return '<svg viewBox="0 0 48 48"><path d="M14 14 c0 -4 4 -6 10 -6 s10 2 10 6 v22 c0 5 -4 8 -10 8 s-10 -3 -10 -8 z" ' + f('#e9f2f7') + o + '/><path d="M19 14 c0 -4 2 -6 5 -6 s5 2 5 6" fill="none" ' + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#5c7f9b" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'checklist': return '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="33" rx="4" ' + f('#ffffff') + o + '/><rect x="18" y="5" width="12" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M15 18 l2.4 2.4 l4 -4.4 M15 27 l2.4 2.4 l4 -4.4 M15 36 l2.4 2.4 l4 -4.4" fill="none" stroke="#0b6b52" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 19 h8 M24 28 h8 M24 37 h5" stroke="#5c7f9b" stroke-width="2" stroke-linecap="round"/></svg>';
      /* v2.52.0 — 직접 조작 아이콘 */
      case 'isosign': return '<svg viewBox="0 0 48 48"><rect x="5" y="8" width="38" height="28" rx="4" ' + f('#ffe27a') + o + '/><path d="M5 12 a4 4 0 0 1 4 -4 h30 a4 4 0 0 1 4 4 v5 h-38 z" ' + f('#e05a4f') + o + '/><circle cx="24" cy="25" r="6.5" fill="none" stroke="#7a2a10" stroke-width="2.4"/><path d="M24 19 v12 M18 25 h12" stroke="#7a2a10" stroke-width="2.4" stroke-linecap="round"/><path d="M24 36 v7" ' + o + '/></svg>';
      case 'arms': return '<svg viewBox="0 0 48 48"><path d="M5 24 l13 -12 l8 8 l-13 12 z" ' + f('#dff0fb') + o + '/><path d="M43 24 l-13 -12 l-8 8 l13 12 z" ' + f('#dff0fb') + o + '/><path d="M18 20 l12 12" fill="none" stroke="#5c96c9" stroke-width="2" stroke-dasharray="3 3"/></svg>';
      case 'lid': return '<svg viewBox="0 0 48 48"><rect x="8" y="20" width="32" height="8" rx="3" ' + f('#e05a4f') + o + '/><path d="M16 20 l4 -9 h8 l4 9" ' + f('#fff3c4') + o + '/><path d="M20 33 h8 M24 29 v8" stroke="#7a2a10" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'label': return '<svg viewBox="0 0 48 48"><rect x="9" y="13" width="30" height="22" rx="3" ' + f('#ffffff') + o + '/><path d="M14 20 h20 M14 26 h12" stroke="#7a6a2a" stroke-width="2.2" stroke-linecap="round"/><circle cx="33" cy="28" r="3.4" fill="#e05a4f"/></svg>';
      case 'needle': return '<svg viewBox="0 0 48 48"><path d="M9 39 l7 -7" ' + o + '/><path d="M14 26 l8 8 l11 -11 l-8 -8 z" ' + f('#e6f3fb') + o + '/><path d="M25 15 l6 -6 l8 8 l-6 6" ' + f('#cfe8fb') + o + '/><path d="M36 14 l5 -5" ' + o + '/></svg>';
      case 'scalpel': return '<svg viewBox="0 0 48 48"><path d="M7 41 l14 -14 l6 6 l-14 14 z" ' + f('#dfe8f2') + o + '/><path d="M21 27 l12 -16 l8 6 l-14 16 z" ' + f('#cfe8fb') + o + '/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="9" y="14" width="30" height="20" rx="4" ' + f('#ffffff') + o + '/><path d="M15 23 c4 -3 8 3 12 0 s6 -2 7 0" fill="none" stroke="#b22c46" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'ivbag': return '<svg viewBox="0 0 48 48"><rect x="14" y="12" width="20" height="28" rx="5" ' + f('#e6f3fb') + o + '/><path d="M20 12 v-6 h8 v6" fill="none" ' + o + '/><path d="M18 24 h12 M18 30 h8" stroke="#5c7f9b" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'vial': return '<svg viewBox="0 0 48 48"><rect x="16" y="17" width="16" height="23" rx="3" ' + f('#e6f7ee') + o + '/><rect x="19" y="8" width="10" height="9" rx="2" ' + f('#cfe5f8') + o + '/><path d="M20 27 h8" stroke="#0b6b52" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tissue': return '<svg viewBox="0 0 48 48"><path d="M8 30 c6 -11 15 -15 25 -13 c4 1 8 4 8 8 c-9 6 -21 8 -33 5 z" ' + f('#f9d5d8') + o + '/><path d="M16 30 c4 -4 10 -6 16 -5" fill="none" stroke="#b22c46" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#5c7f9b" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/찢어진|젖은/.test(n)) return 'torn';
    if (/비닐봉투/.test(n)) return 'plastic';
    if (/면 마스크/.test(n)) return 'clothmask';
    if (/사용한 장갑/.test(n)) return 'usedglove';
    if (/N95/.test(n)) return 'n95';
    if (/수술용 마스크/.test(n)) return 'mask';
    if (/페이스쉴드/.test(n)) return 'faceshield';
    if (/보안경/.test(n)) return 'goggles';
    if (/모자/.test(n)) return 'cap';
    if (/격리용 가운/.test(n)) return 'isogown';
    if (/멸균 가운/.test(n)) return 'gown';
    if (/장갑/.test(n)) return 'gloves';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/손상성/.test(n)) return 'binsharp';
    if (/격리의료폐기물/.test(n)) return 'biniso';
    if (/일반 의료폐기물/.test(n)) return 'binmed';
    if (/일반 쓰레기통/.test(n)) return 'bintrash';
    if (/간호기록지/.test(n)) return 'record';
    return 'box';
  }
  function wasteIcon(kind) {
    if (kind === 'needle') return 'needle';
    if (kind === 'scalpel') return 'scalpel';
    if (kind === 'gauze') return 'gauze';
    if (kind === 'wglove') return 'gloves';
    if (kind === 'wgown') return 'isogown';
    if (kind === 'ivbag') return 'ivbag';
    if (kind === 'vial') return 'vial';
    if (kind === 'tissue') return 'tissue';
    if (kind === 'wrap') return 'plastic';
    return 'box';
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/알레르기/.test(n)) return 'allergy';
    if (/낙상.*표지판|주의 표지판|표지판/.test(n)) return 'fallsign';
    if (/바퀴|페달/.test(n)) return 'wheel';
    if (/약 봉투|약봉투/.test(n)) return 'medbag';
    if (/입원팔찌|이름표/.test(n) && !/병실/.test(n)) return 'band';
    if (/병실·침대 이름표/.test(n)) return 'bedtag';
    if (/안내서/.test(n)) return 'booklet';
    if (/간호정보조사지/.test(n)) return 'checklist';
    if (/혈압계/.test(n)) return 'bpm';
    if (/청진기/.test(n)) return 'steth';
    if (/SpO|산소포화/.test(n)) return 'spo2';
    if (/신장·체중계|체중계|신장계/.test(n)) return 'scale';
    if (/체온계/.test(n)) return 'thermo';
    if (/환의/.test(n)) return 'gown';
    if (/호출벨/.test(n)) return 'callbell';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/간호기록지/.test(n)) return 'record';
    if (/소독솜|스왑/.test(n)) return 'swab';
    if (/장갑/.test(n)) return 'gloves';
    if (/곡반|쟁반/.test(n)) return 'bowl';
    if (/면도날|razor/i.test(n)) return 'razor';
    if (/Foley|유치도뇨/.test(n)) return 'foley';
    if (/JP|배액관|배액통/i.test(n)) return 'drain';
    if (/제모크림|제모제/.test(n)) return 'cream';
    if (/스파이로|incentive/i.test(n)) return 'spirometer';
    return 'box';
  }

  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmt1(n) { return (Math.round(Number(n) * 10) / 10).toFixed(1); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '이OO', sex: '여', age: 62, regNo: '20261224', birth: '1964-05-14', room: '격리병동 격리실 1', dx: '접촉주의 격리 대상자', cc: '격리실이라고 들었는데… 보호복은 어떻게 입어야 하나요?' };
    var m = /([가-힣A-Za-z]{1,5})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); p.birth = (2026 - p.age) + '-05-14'; }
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
  function isoTypeOf(caseId) { return ISO_MAP[caseId] || '접촉주의'; }
  function isoKeyOf(isoType) { return isoType === '공기주의' ? 'air' : isoType === '비말주의' ? 'droplet' : isoType === '표준주의' ? 'standard' : 'contact'; }
  function maskOf(isoType) { return isoType === '공기주의' ? 'n95' : 'surgical'; }
  function contamOf(caseId) { return CONTAM_MAP[caseId] || 'gown'; }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '격리실 입실 · 보호 장구 착용 · 폐기물 분리배출';
    return '보호 장구 착용 및 폐기물관리 · ' + ord;
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygList() { return { main: newHyg(), d1: newHyg(), d2: newHyg(), d3: newHyg(), fin: newHyg() }; }
  /* v2.52.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { isoPick: '', isoOk: false, sign: false, preg: { jewel: false, nail: false, wound: false } }; }
  function newDon() { return { seq: [], maskFit: false }; }
  function newGown() { return { steps: { fold: false, armhole: false, back: false, waist: false } }; }
  function newGloves() { return { placed: { gloveR: false, gloveL: false }, fit: false, field: false }; }
  function newContam() { return { found: false, spot: '', act: '', removed: false, hyg: false, replaced: false, resolved: false, caut: { door: false, tool: false, sign: false } }; }
  function newDoff() { return { seq: [], wrong: {} }; }
  function newWaste() { return { sorted: {}, wrong: {} }; }
  function newSeal() { return { lvl: FILL_MAX, lvlSet: false, lvlOk: false, lid: false, label: false, newbin: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '손위생(6단계 문지름) 후 격리 주의 유형(접촉·비말·공기)을 확인하고 장신구·시계를 제거했다',
      '격리 안내 표지판을 격리실 문 위에 부착하고 보호 장구를 올바른 순서로 착용했다 — 가운 → 마스크/호흡기(밀착 검사) → 보안경/페이스쉴드 → 장갑',
      '멸균 가운은 안쪽 목둘레만 잡아 펼쳐 입고 등·허리끈은 보조자에게 부탁해 묶었다 (겉면 맨손 접촉 없음)',
      '폐쇄식 장갑(Closed gloving)으로 소매 끝 위로 장갑을 끌어올려 착용하고 손가락을 맞춘 뒤 멸균 구역(허리~어깨 앞쪽)을 유지했다',
      '오염 사고(가운 젖음·장갑 찢어짐·N95 밀착 해제·혈액 튐) 부위를 발견해 즉시 격리실을 나와 손위생 후 교체·재착용하고 격리실 주의사항을 지켰다',
      '보호 장구 탈의 순서(장갑 → 보안경/고글 → 가운 → 마스크)를 지키고 오염면·마스크 앞면 접촉 없이 벗어 격리의료폐기물 용기에 버렸다',
      '장갑 벗은 뒤·보호 장구 전부 벗은 뒤(방 안) 손소독제 6단계 손위생과 방 밖 물과 비누 6단계 손씻기(30초 헹구기)를 시행했다',
      '의료폐기물을 손상성(주사바늘·메스) · 격리의료폐기물(혈액·체액 거즈·장갑·격리 가운) · 일반 의료폐기물(수액백·약품 용기·조직류) · 일반 쓰레기(겉포장)로 분류했다',
      '폐기물 용기 밀봉 기준(3/4·75~80% 이하)을 확인하고 뚜껑 밀봉·표시 라벨 부착·새 용기 비치 후 마무리 손위생을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '이OO(여/62). 접촉주의 격리 대상자. 보호 장구를 착용하고 병실 입실·폐기물을 분리배출하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var isoType = isoTypeOf(caseId);
    var isoKey = isoKeyOf(isoType);
    var maskType = maskOf(isoType);
    var contam = contamOf(caseId);
    var st = {
      id: 15, name: '15 보호 장구 착용 및 폐기물관리', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 780, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId,
      isoType: isoType, isoKey: isoKey, maskType: maskType, contam: contam,
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: newHygList(), hygT: 0, hygDone30: false,
      check: newCheck(), don: newDon(), gown: newGown(), gloves: newGloves(), contamSt: newContam(),
      doff: newDoff(), waste: newWaste(), seal: newSeal(), record: newRecord(),
      armed: null, drag: null, hold: null, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
    var d = document.createElement('div'); d.className = 'ppe-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ppe-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }
  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/ppe/*.webp + assets/iv 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function ppeimg(href, x, y, w, h, fit) {
    return '<image href="assets/ppe/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ppeSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ppeimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="ppeCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return ppeSceneImg('ppe_supplies.webp'); }
  function donningScene() { return ppeSceneImg('ppe_donning.webp'); }
  function doffingScene() { return ppeSceneImg('ppe_doffing.webp'); }
  function wasteScene() { return ppeSceneImg('ppe_waste_bins.webp'); }
  /* 2/11 — 물품 카트 오른쪽 빈 벽면에 격리실 문을 그려 표지판 부착 드롭존을 만든다 */
  function doorSVG() {
    return '<g>' +
      '<rect x="868" y="24" width="120" height="352" rx="8" fill="#d7e4ec" stroke="' + OUT + '" stroke-width="4"/>' +
      '<rect x="880" y="36" width="96" height="328" rx="4" fill="#eff5f8" stroke="#8fa9b8" stroke-width="3"/>' +
      '<rect x="894" y="54" width="68" height="42" rx="4" fill="#cfe4f2" stroke="#8fa9b8" stroke-width="2.4"/>' +
      '<text x="928" y="81" text-anchor="middle" font-size="17" font-weight="800" fill="#17364d">격리실</text>' +
      '<circle cx="964" cy="212" r="6" fill="#8fa9b8"/>' +
      '<rect x="880" y="330" width="96" height="34" rx="4" fill="#c9d8e2" stroke="#8fa9b8" stroke-width="2"/>' +
      '</g>';
  }
  function checkScene() { return suppliesScene() + doorSVG(); }
  /* 6/11 — 무대 왼쪽 아래에 격리의료폐기물 용기(노란 통)를 그려 오염 장구 폐기 드롭존을 만든다 */
  function binSVG() {
    return '<g>' +
      '<rect x="14" y="450" width="88" height="138" rx="8" fill="#ffe27a" stroke="' + OUT + '" stroke-width="4"/>' +
      '<rect x="8" y="430" width="100" height="26" rx="6" fill="#f2c94c" stroke="' + OUT + '" stroke-width="4"/>' +
      '<circle cx="58" cy="518" r="21" fill="none" stroke="#7a4f00" stroke-width="4"/><circle cx="58" cy="518" r="6.5" fill="#7a4f00"/>' +
      '<rect x="36" y="566" width="44" height="14" rx="4" fill="#c79a2e"/>' +
      '</g>';
  }
  function contamScene() { return donningScene() + binSVG(); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="ppe-root" id="ppe-root">' +
      '<header class="ppe-top">' +
        '<button type="button" class="ppe-home" data-act="ppe-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="ppe-ttl"><small>핵심기본간호술 4.1판 · 평가항목 15</small><b>보호 장구 착용 및 폐기물관리 · 멸균가운·폐쇄식 장갑·폐기물 분류</b></div>' +
        '<div class="ppe-hudsp"></div>' +
        '<div class="ppe-hudright">' +
          '<button type="button" class="ppe-pill" id="ppe-hyg-soap" data-act="ppe-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="ppe-pill" id="ppe-hyg-gel" data-act="ppe-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="ppe-clock">⏱ <span id="ppe-elapsed">00:00</span><em>/ 13:00</em></div>' +
          '<div class="ppe-score" id="ppe-score">100<small>점</small><em id="ppe-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="ppe-chartbtn" data-act="ppe-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="ppe-stepbar"><b id="ppe-steplabel">1/11 물품 준비</b><button type="button" class="ppe-rxchip" id="ppe-rxchip" aria-label="현재 처방"></button><div class="ppe-prog" id="ppe-prog"></div></div>' +
      '<div class="ppe-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="ppe-inst-tx"></p><div class="ppe-ctawrap" id="ppe-cta"></div></div>' +
      '<div class="ppe-body">' +
        '<main class="ppe-stage" id="ppe-stage">' +
          '<div class="ppe-frame" id="ppe-frame">' +
            '<svg class="ppe-svg" id="ppe-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="ppe-ov" id="ppe-ov"></div>' +
          '</div>' +
          '<div class="ppe-toasts" id="ppe-toasts"></div>' +
        '</main>' +
        '<aside class="ppe-tray" id="ppe-tray">' +
          '<div class="ppe-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="ppe-traytitle">필요한 물품</span></b><small id="ppe-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="ppe-tray-list" id="ppe-tray-list"></div>' +
          '<div class="ppe-tray-ind" id="ppe-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="ppe-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--ppe-vh', h + 'px');
      M.root.style.setProperty('--ppe-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#ppe-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#ppe-elapsed'), score: host.querySelector('#ppe-score'), delta: host.querySelector('#ppe-delta'),
      hygSoap: host.querySelector('#ppe-hyg-soap'), hygGel: host.querySelector('#ppe-hyg-gel'),
      steplabel: host.querySelector('#ppe-steplabel'), prog: host.querySelector('#ppe-prog'), instTx: host.querySelector('#ppe-inst-tx'),
      stage: host.querySelector('#ppe-stage'), frame: host.querySelector('#ppe-frame'), svg: host.querySelector('#ppe-svg'), ov: host.querySelector('#ppe-ov'),
      cta: host.querySelector('#ppe-cta'), toasts: host.querySelector('#ppe-toasts'), tray: host.querySelector('#ppe-tray'), trayList: host.querySelector('#ppe-tray-list'),
      trayInd: host.querySelector('#ppe-tray-ind'), trayTitle: host.querySelector('#ppe-traytitle'), traySub: host.querySelector('#ppe-traysub'), fx: host.querySelector('#ppe-fx'),
      rxchip: host.querySelector('#ppe-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('ppe-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '15ppe|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__PPE2_SESSION && window.__PPE2_SESSION.key === sessionKey && window.__PPE2_SESSION.S && !window.__PPE2_SESSION.S.done) {
      S = window.__PPE2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(15);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__PPE2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['ppe_supplies.webp', 'ppe_donning.webp', 'ppe_doffing.webp', 'ppe_waste_bins.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/ppe/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ppesim', '1');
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
    document.documentElement.removeAttribute('data-ppesim');
    M = null;
    if (!keepSession) { window.__PPE2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ ppesimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__PPE2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ppesim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('ppe-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--ppe-fw', w + 'px');
    M.root.style.setProperty('--ppe-fl', fl + 'px');
    M.root.style.setProperty('--ppe-ft', ft + 'px');
    M.root.style.setProperty('--ppe-fh', h + 'px');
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
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(0); syncModals();
  }
  function hygNeedAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0 ? '' : 'main';
    if (id === 'hygstep') return hygStepReady() ? '' : 'd3';
    if (id === 'seal') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'hygstep') return hygStepReady();
    if (id === 'seal') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'ppe-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="ppe-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('ppe-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">ISOL</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'isol');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 찢어진·젖은 가운, 일반 비닐봉투(바늘 폐기용)·면 마스크·사용한 장갑은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.isoOk) return '이 대상자의 격리 주의 유형 핫스팟을 누르세요 — 접촉·비말·공기 중 ' + esc(S.patient.dx) + '에 맞는 주의는?';
      if (!c.sign) return '트레이의 [격리 표지판]을 격리실 문(점선 구역) 위로 끌어다 부착하세요.';
      var missP = [];
      if (!c.preg.jewel) missP.push('장신구·시계');
      if (!c.preg.nail) missP.push('손톱');
      if (!c.preg.wound) missP.push('상처');
      if (missP.length) return '장신구·시계·손톱·상처 점검 — 남은 핫스팟: ' + missP.join(' · ') + ' (' + (3 - missP.length) + '/3)';
      return '손위생·격리 주의 유형(' + S.isoType + ')·격리 표지판·장신구 점검 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'don') {
      var d = S.don, exp = DON_ORDER[d.seq.length];
      if (exp && d.seq.length < 4) return '보호 장구 착용 순서 ' + d.seq.length + '/4 — 다음 차례: ' + donItemName(exp) + '을(를) 몸의 점선 구역으로 끌어다 착용하세요. (가운 → 마스크/호흡기 → 보안경/페이스쉴드 → 장갑)';
      if (!d.maskFit) return '마스크 밀착 검사 핫스팟을 누르세요 — 코 금속선을 콧마루에 눌러 밀착!' + (S.maskType === 'n95' ? ' (N95: 양손으로 막고 숨을 내쉬어 공기 새는지 확인)' : '');
      return '보호 장구 착용 순서 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'gown') {
      var g = S.gown.steps;
      if (!g.fold && !g.armhole) return '멸균 가운: [가운 안쪽] 아이템을 목둘레 안쪽(점선 구역)으로 끌어다 잡아 펼치고, [양팔 넣기]를 소매 구멍으로 끌어다 양팔을 넣으세요.';
      if (!g.fold) return '가운 안쪽 목둘레(점선 구역)를 잡아 펼치세요 — 바깥쪽(멸균면) 맨손 접촉 −2!';
      if (!g.armhole) return '[양팔 넣기] 아이템을 소매 구멍(점선 구역)으로 끌어다 양손을 넣으세요 — 손이 소매 밖으로 나오지 않게!';
      if (!g.back) return '등 쪽 가운 끈을 보조자에게 묶어 달라고 핫스팟을 누르세요.';
      if (!g.waist) return '허리끈 핫스팟 — 몸을 앞으로 살짝 굽혀 보조자에게 건네 등 뒤에서 묶습니다.';
      return '멸균 가운 착용 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'gloves') {
      var gl = S.gloves;
      if (!gl.placed.gloveR && !gl.placed.gloveL) return '폐쇄식 장갑: [오른손 장갑]·[왼손 장갑] 아이템을 각각 소매 끝(점선 구역) 위로 끌어올려 착용하세요. 맨손으로 장갑 바깥면 접촉 −2!';
      if (!gl.placed.gloveR) return '오른손 장갑을 오른손 소매 끝(점선 구역)으로 끌어올리세요.';
      if (!gl.placed.gloveL) return '왼손 장갑을 왼손 소매 끝(점선 구역)으로 끌어올리세요.';
      if (!gl.fit) return '양손에 낀 장갑 — [손가락 맞춤 조정] 핫스팟을 누르세요.';
      if (!gl.field) return '[멸균 구역 확인] 핫스팟을 누르세요 — 허리~어깨 앞쪽만 멸균 구역!';
      return '폐쇄식 장갑 착용 완료 — 멸균 구역 유지 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'contam') {
      var ct = S.contamSt, ci = CONTAM_INFO[S.contam];
      if (!ct.found) return '⚠ ' + ci.banner + ' — 환자의 몸에서 오염 부위를 직접 눌러 찾으세요 (가운 앞쪽·장갑 손끝·마스크·얼굴).';
      if (!ct.act) return ci.q + ' — 핫스팟 중 적절한 대처를 고르세요 (그대로 진행 −2).';
      if (ct.act !== 'ok') return ci.q + ' — 교체 절차를 시작하세요: 오염된 보호 장구를 폐기 → 손위생 → 새 보호 장구.';
      if (!ct.removed) return '오염된 보호 장구 아이템을 격리의료폐기물 용기(점선 구역)로 끌어다 버리세요.';
      if (!ct.hyg) return '격리의료폐기물 용기 핫스팟에서 손소독제 6단계 손위생을 시행하세요.';
      if (!ct.replaced) return '[새 보호 장구] 아이템을 오염 부위(점선 구역)로 끌어다 교체 착용하세요.';
      var mc = [];
      if (!ct.caut.door) mc.push('문 닫기');
      if (!ct.caut.tool) mc.push('전용 기구');
      if (!ct.caut.sign) mc.push('이동 시 마스크');
      if (mc.length) return '격리실 주의 핫스팟을 확인하세요 — ' + mc.join(' · ') + ' (' + (3 - mc.length) + '/3)';
      return '오염 대처·격리실 주의 완료 — ' + ci.title + ' · [확인 완료 →]를 누르세요.';
    }
    if (step === 'doff') {
      var df = S.doff, left = DOFF_ORDER.length - df.seq.length;
      if (left > 0) return '탈의 순서 ' + df.seq.length + '/4 — 몸 위 보호 장구를 하나씩 격리의료폐기물 용기(점선 구역)로 끌어다 버리세요. 오염면·마스크 앞면 맨손 접촉 금지!';
      return '보호 장구 탈의 순서 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'hygstep') {
      var hl = S.hygList;
      if (hl.d1.count < 1) return '① 장갑 벗은 뒤 손소독제 손위생 — [손소독제 6단계 시작 →]를 누르세요.';
      if (hl.d2.count < 1) return '② 보호 장구 전부 벗은 뒤(방 안) 손소독제 손위생 — [손소독제 6단계 시작 →].';
      if (hl.d3.count < 1) return '③ 방 밖으로 나와 물과 비누 6단계 손씻기 — [물과 비누 6단계 →]' + (S.caseId === 'iso-cdiff' ? ' (C. difficile 포자는 알코올이 잘 안 들어 비누와 물이 필수!)' : '');
      if (!soapDone()) return '흐르는 물에 30초 헹구기 — 카드의 [30초 손씻기 시연]을 꾹 누르고 있으세요.';
      return '중간·단계별 손위생 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'waste') {
      var ws = S.waste, sN = Object.keys(ws.sorted).length;
      if (sN < WASTE_ITEMS.length) return '트레이의 폐기물을 무대의 알맞은 용기 위로 끌어다 놓으세요 — 분류 ' + sN + '/' + WASTE_ITEMS.length + '. 잘못된 용기 −2! (손상성·격리의료폐기물·일반 의료폐기물·일반 쓰레기)';
      return '의료폐기물 분류 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'seal') {
      var sl = S.seal;
      if (!sl.lvlOk) return '손상성 용기 채움 눈금 슬라이더를 3/4(75%) 지점에 맞추세요 — 75~80%를 넘으면 뚜껑을 닫고 밀봉·교체!';
      if (!sl.lid) return '트레이의 [밀봉 뚜껑]을 손상성 용기(점선 구역)로 끌어다 덮으세요.';
      if (!sl.label) return '트레이의 [표시 라벨]을 손상성 용기(점선 구역)로 끌어다 부착하세요 — 발생자·일시·종류.';
      if (!sl.newbin) return '새 손상성 용기 비치 핫스팟을 누르세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (손소독제 6단계 문지름).';
      return '용기 밀봉·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·격리 유형·착용 보호장구·탈의 순서·손위생·오염 사고 대처·폐기물 분류·용기 밀봉을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="ppe-cd-in"><span class="ppe-cd-ring"><i id="ppe-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="ppe-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="ppe-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('ppe-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('ppe-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     v2.40.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 홀드 · 슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="ppe-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="ppe-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="ppe-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function holdBtnHTML(key, b, small, pct) {
    return '<button type="button" class="ppe-holdbtn" data-hold="' + key + '" id="ppe-hold-btn"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="ppe-hold-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  function bubInner(icn, title, sub) { return '<span class="ppe-bic">' + icn + '</span><span class="ppe-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="ppe-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="ppe-sign-ic">' + ic(kind) + '</span></div>'; }

  /* ── v2.52.0 보호 장구 공통 메타 ── */
  function maskItemName() { return S.maskType === 'n95' ? 'N95 호흡기' : '수술용 마스크'; }
  function donItemName(k) {
    if (k === 'gown') return '가운';
    if (k === 'mask') return maskItemName();
    if (k === 'eye') return '보안경/페이스쉴드';
    if (k === 'glove') return '장갑';
    return k;
  }
  function donItemShort(k) {
    if (k === 'gown') return '가운';
    if (k === 'mask') return S.maskType === 'n95' ? 'N95' : '마스크';
    if (k === 'eye') return '보안경';
    if (k === 'glove') return '장갑';
    return k;
  }
  function donItemIcon(k) {
    if (k === 'gown') return 'gown';
    if (k === 'mask') return S.maskType === 'n95' ? 'n95' : 'mask';
    if (k === 'eye') return 'goggles';
    if (k === 'glove') return 'gloves';
    return 'box';
  }
  function donZoneOf(k) {
    if (k === 'gown') return POS.donGown;
    if (k === 'mask') return POS.donMask;
    if (k === 'eye') return POS.donEye;
    if (k === 'glove') return POS.donGlove;
    return null;
  }
  function donZoneGuide(k) {
    if (k === 'gown') return '가운은 몸통(가슴)으로 끌어다 입히세요';
    if (k === 'mask') return (S.maskType === 'n95' ? 'N95 호흡기' : '수술용 마스크') + '는 얼굴(코·입)로 끌어다 착용하세요';
    if (k === 'eye') return '보안경/페이스쉴드는 눈으로 끌어다 착용하세요';
    if (k === 'glove') return '장갑은 양손(소매 끝)으로 끌어다 끼우세요';
    return '';
  }
  function spotPos(k) {
    if (k === 'front') return POS.cFront;
    if (k === 'hand') return POS.cHand;
    return POS.cFace;
  }
  function spotName(k) { return k === 'front' ? '가운 앞쪽' : k === 'hand' ? '장갑 손끝' : '마스크·얼굴'; }
  function wasteItemOf(key) { for (var i = 0; i < WASTE_ITEMS.length; i++) if (WASTE_ITEMS[i][0] === key) return WASTE_ITEMS[i]; return null; }
  function binName(id) { for (var i = 0; i < WASTE_BINS.length; i++) if (WASTE_BINS[i][0] === id) return WASTE_BINS[i][1]; return id; }
  function soapDone() { return S.hygT >= SOAP_HOLD; }

  /* ── 2/11 손위생·격리 주의 유형·격리 표지판·장신구 점검 ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="ppe-card ppe-drugcard ppe-noptr">' +
      '<div class="lb">격리 간호 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  function overlayCheck() {
    var c = S.check, h = '';
    h += drugCardHTML();
    var isos = [['접촉주의', POS.isoContact, '🤝'], ['비말주의', POS.isoDroplet, '💧'], ['공기주의', POS.isoAir, '🌬']];
    isos.forEach(function (x) {
      var on = c.isoPick === x[0] && c.isoOk, bad = c.isoPick === x[0] && !c.isoOk;
      h += dhot('ppe-iso', x[0], x[1].x, x[1].y, bubInner(on ? '✓' : x[2], x[0], on ? '확인 ✓' : ISO_SHORT[x[0]]), 'ppe-bub' + (on ? ' on' : '') + (bad ? ' ppe-bub-bad bad' : ''), x[0] + ' 확인');
    });
    h += dzone(POS.doorZone.x, POS.doorZone.y, POS.doorZone.rx, POS.doorZone.ry, c.sign ? '격리 표지판 부착 ✓' : '격리실 문 — 표지판 부착', 'ppe-zone-door' + (c.sign ? ' done' : ''));
    if (c.sign) h += placedMark(POS.doorZone.x, POS.doorZone.y - 0.02, 'isosign');
    else h += ditem('data-drag', 'sign', POS.signItem.x, POS.signItem.y, ic('isosign'), '격리 표지판', 'ppe-di-sign');
    var chk = [['jewel', POS.ckJewel, '💍', '장신구·시계', '제거 확인'], ['nail', POS.ckNail, '💅', '손톱', '짧고 깨끗한지'], ['wound', POS.ckWound, '🩹', '상처·피부', '방수 드레싱 확인']];
    chk.forEach(function (x) {
      var on = c.preg[x[0]];
      h += dhot('ppe-ck', x[0], x[1].x, x[1].y, bubInner(on ? '✓' : x[2], x[3], on ? '확인 ✓' : x[4]), 'ppe-bub' + (on ? ' on' : ''), x[3] + ' 점검');
    });
    return h;
  }

  /* ── 3/11 보호 장구 착용 순서(Donning) ── */
  function donZoneLabel(k) {
    if (k === 'gown') return '가운 → 몸통(가슴)';
    if (k === 'mask') return '마스크 → 얼굴';
    if (k === 'eye') return '보안경 → 눈';
    if (k === 'glove') return '장갑 → 양손';
    return k;
  }
  var DON_ITEM_POS = { gown: { x: 0.82, y: 0.085 }, mask: { x: 0.935, y: 0.085 }, eye: { x: 0.935, y: 0.285 }, glove: { x: 0.84, y: 0.76 } };
  function overlayDon() {
    var d = S.don, h = '';
    var st = DON_ORDER.map(function (k) { return (d.seq.indexOf(k) >= 0 ? '✓' : '○') + donItemName(k); }).join(' ') + (d.maskFit ? ' ✓밀착' : ' ○밀착검사');
    h += '<div class="ppe-card ppe-icard" id="ppe-dncard"><div class="t">🧥 보호 장구 착용 순서 (Donning)</div>' +
      '<div class="ppe-vitsub">손위생 ✓ → <b>가운 → 마스크/호흡기(밀착 검사!) → 보안경/페이스쉴드 → 장갑</b> 순서로 몸의 점선 구역에 끌어다 착용하세요. 순서 위반 −2!</div>' +
      '<div class="ppe-brph' + (donReady() ? ' ok' : '') + '">' + esc(st) + ' (' + d.seq.length + '/4)</div>' +
      '<div class="ppe-note">손위생 → 가운 → 마스크/호흡기(밀착 검사) → 보안경 → 장갑 — 순서 위반·미밀착 −2!</div></div>';
    DON_ORDER.forEach(function (k) {
      var z = donZoneOf(k), ip = DON_ITEM_POS[k];
      if (d.seq.indexOf(k) >= 0) h += placedMark(z.x, z.y, donItemIcon(k));
      else {
        h += dzone(z.x, z.y, z.rx, z.ry, donZoneLabel(k), 'ppe-zone-' + k);
        h += ditem('data-drag', k, ip.x, ip.y, ic(donItemIcon(k)), donItemShort(k), 'ppe-di-' + k);
      }
    });
    if (d.seq.indexOf('mask') >= 0 && !d.maskFit) {
      h += dhot('ppe-don-fit', 'fit', POS.donFit.x, POS.donFit.y, bubInner('😷', '마스크 밀착 검사', S.maskType === 'n95' ? '코 금속선 + 숨 내쉬어 확인' : '코 금속선 콧마루에 밀착'), 'ppe-bub', '마스크 밀착 검사');
    }
    return h;
  }

  /* ── 4/11 멸균 가운 착용 ── */
  function overlayGown() {
    var g = S.gown.steps, h = '';
    var st = [['fold', '안쪽 잡기'], ['armhole', '양팔 넣기'], ['back', '등 끈'], ['waist', '허리끈']].map(function (x) { return (g[x[0]] ? '✓' : '○') + x[1]; }).join(' ');
    h += '<div class="ppe-card ppe-icard" id="ppe-gwcard"><div class="t">🥼 멸균 가운 착용 — 안쪽만 잡기!</div>' +
      '<div class="ppe-vitsub"><b>가운 안쪽</b>을 목둘레(점선 구역)로 끌어다 잡아 펼치고, <b>양팔 넣기</b>를 소매 구멍으로 끌어다 양팔을 넣은 뒤, 등·허리끈을 보조자에게 부탁해 묶으세요. 겉면(멸균면) 맨손 접촉 −2!</div>' +
      '<div class="ppe-brph' + (gownReady() ? ' ok' : '') + '">' + st + '</div>' +
      '<div class="ppe-note">가운 바깥쪽(멸균면) 맨손 접촉 −2 · 등·허리끈은 보조자에게 · 손이 소매 밖으로 나오지 않게!</div></div>';
    if (!g.fold) {
      h += dzone(POS.gFold.x, POS.gFold.y, POS.gFold.rx, POS.gFold.ry, '가운 안쪽 목둘레 — 잡아 펼치기', 'ppe-zone-fold');
      h += ditem('data-drag', 'gownfold', 0.82, 0.09, ic('gown'), '가운 안쪽', 'ppe-di-gownfold');
    } else h += placedMark(POS.gFold.x, POS.gFold.y, 'gown');
    if (!g.armhole) {
      h += dzone(POS.gArm.x, POS.gArm.y, POS.gArm.rx, POS.gArm.ry, '소매 구멍 — 양팔 넣기', 'ppe-zone-arm');
      h += ditem('data-drag', 'arms', 0.935, 0.09, ic('arms'), '양팔 넣기', 'ppe-di-arms');
    } else h += placedMark(POS.gArm.x, POS.gArm.y, 'arms');
    h += dhot('ppe-gown', 'back', POS.gBack.x, POS.gBack.y, bubInner(g.back ? '✓' : '🎀', '등 끈 — 보조자에게 묶기', g.back ? '완료 ✓' : '보조자에게 부탁'), 'ppe-bub' + (g.back ? ' on' : ''), '등 끈 보조자에게 묶기 부탁');
    h += dhot('ppe-gown', 'waist', POS.gWaist.x, POS.gWaist.y, bubInner(g.waist ? '✓' : '🎗', '허리끈 — 보조자에게', g.waist ? '완료 ✓' : '앞으로 굽혀 건네기'), 'ppe-bub' + (g.waist ? ' on' : ''), '허리끈 보조자에게 건네 묶기');
    h += dhot('ppe-gown-outer', 'outer', POS.gOuter.x, POS.gOuter.y, bubInner('🚫', '가운 겉면(멸균면) 잡기', '함정 −2'), 'ppe-bub ppe-bub-bad', '가운 바깥쪽 멸균면을 맨손으로 잡기 — 함정');
    return h;
  }

  /* ── 5/11 폐쇄식 장갑 착용 ── */
  function overlayGloves() {
    var gl = S.gloves, h = '';
    var st = [['R', '오른손'], ['L', '왼손']].map(function (x) { return ((x[0] === 'R' ? gl.placed.gloveR : gl.placed.gloveL) ? '✓' : '○') + x[1]; }).join(' ') + (gl.fit ? ' ✓손가락 맞춤' : ' ○손가락 맞춤') + (gl.field ? ' ✓멸균 구역' : ' ○멸균 구역');
    h += '<div class="ppe-card ppe-icard" id="ppe-glvcard"><div class="t">🧤 폐쇄식 장갑 착용 (Closed gloving)</div>' +
      '<div class="ppe-vitsub"><b>오른손·왼손 장갑</b>을 각각 소매 끝(점선 구역) 위로 끌어올려 끼우고, <b>손가락 맞춤 조정</b> → <b>멸균 구역 확인</b> 핫스팟을 누르세요. 맨손으로 장갑 바깥면 접촉 −2!</div>' +
      '<div class="ppe-brph' + (glovesReady() ? ' ok' : '') + '">' + st + '</div>' +
      '<div class="ppe-note">양손을 가운 소매 안에 둔 채 소매 끝 위로 장갑을 끌어올림 · 멸균 구역은 허리~어깨 앞쪽만!</div></div>';
    if (!gl.placed.gloveR) {
      h += dzone(POS.glR.x, POS.glR.y, POS.glR.rx, POS.glR.ry, '오른손 소매 끝 — 장갑 끌어올리기', 'ppe-zone-gloveR');
      h += ditem('data-drag', 'gloveR', 0.82, 0.09, ic('gloves'), '오른손 장갑', 'ppe-di-gloveR');
    } else h += placedMark(POS.glR.x, POS.glR.y, 'gloves');
    if (!gl.placed.gloveL) {
      h += dzone(POS.glL.x, POS.glL.y, POS.glL.rx, POS.glL.ry, '왼손 소매 끝 — 장갑 끌어올리기', 'ppe-zone-gloveL');
      h += ditem('data-drag', 'gloveL', 0.935, 0.09, ic('gloves'), '왼손 장갑', 'ppe-di-gloveL');
    } else h += placedMark(POS.glL.x, POS.glL.y, 'gloves');
    if (gl.placed.gloveR && gl.placed.gloveL && !gl.fit) h += dhot('ppe-glv', 'fit', POS.glFit.x, POS.glFit.y, bubInner('🖐', '손가락 맞춤 조정', '장갑 주름 펴기'), 'ppe-bub', '손가락 맞춤 조정');
    if (gl.placed.gloveR && gl.placed.gloveL && gl.fit && !gl.field) h += dhot('ppe-glv', 'field', POS.glField.x, POS.glField.y, bubInner('🧫', '멸균 구역 확인', '허리~어깨 앞쪽'), 'ppe-bub', '멸균 구역 확인');
    h += dhot('ppe-glv-bare', 'bare', POS.glBare.x, POS.glBare.y, bubInner('✋', '맨손으로 장갑 바깥면 잡기', '함정 −2'), 'ppe-bub ppe-bub-bad', '맨손으로 장갑 바깥면을 잡기 — 함정');
    return h;
  }

  /* ── 6/11 오염 시 대처·격리실 주의 ── */
  function overlayContam() {
    var ct = S.contamSt, ci = CONTAM_INFO[S.contam], h = '';
    var sub = !ct.found ? ci.banner
      : (!ct.act || ct.act !== 'ok') ? ci.q
      : ct.resolved ? ci.note
      : '오염된 보호 장구 폐기 → 손소독제 6단계 손위생 → 새 보호 장구 교체 순서로 진행하세요.';
    var st = (ct.found ? '✓발견' : '○발견') + ' ' + (ct.removed ? '✓폐기' : '○폐기') + ' ' + (ct.hyg ? '✓손위생' : '○손위생') + ' ' + (ct.replaced ? '✓교체' : '○교체');
    if (ct.resolved) st += ' ' + (ct.caut.door ? '✓' : '○') + '문닫기 ' + (ct.caut.tool ? '✓' : '○') + '전용기구 ' + (ct.caut.sign ? '✓' : '○') + '이동마스크';
    h += '<div class="ppe-card ppe-icard" id="ppe-ctcard"><div class="t">⚠️ 오염 시 대처 — ' + esc(ci.title) + '</div>' +
      '<div class="ppe-vitsub">' + esc(sub) + '</div>' +
      '<div class="ppe-brph' + (contamReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ppe-note">오염(가운 젖음·장갑 찢어짐·N95 밀착 해제·혈액 튐) 시 즉시 격리실을 나와 손위생 후 교체·재착용 — 그대로 진행 −2!</div></div>';
    if (!ct.found) {
      CONTAM_SPOTS.forEach(function (s) {
        var p = spotPos(s[0]);
        h += dhot('ppe-contam-spot', s[0], p.x, p.y, bubInner('🔍', s[1], s[2]), 'ppe-bub', s[1] + ' 오염 확인');
      });
      return h;
    }
    if (!ct.act || ct.act !== 'ok') {
      h += dhot('ppe-contam-act', 'ok', POS.cChoiceOk.x, POS.cChoiceOk.y, bubInner('🚪', '즉시 격리실을 나와 손위생 → 교체', '정답 — 즉시 교체·재착용'), 'ppe-bub', '즉시 격리실을 나와 손위생 후 교체·재착용');
      h += dhot('ppe-contam-act', 'bad', POS.cChoiceBad.x, POS.cChoiceBad.y, bubInner('🚫', '그대로 간호 계속', '함정 −2'), 'ppe-bub ppe-bub-bad' + (ct.act === 'bad' ? ' bad' : ''), '오염 상태로 그대로 간호 계속 — 함정');
      return h;
    }
    if (!ct.removed) {
      h += dzone(POS.cBin.x, POS.cBin.y, POS.cBin.rx, POS.cBin.ry, '격리의료폐기물 용기 — 오염 장구 폐기', 'ppe-zone-cbin');
      h += ditem('data-drag', 'contamItem', POS.cSpotItem.x, POS.cSpotItem.y, ic('torn'), '오염된 보호 장구', 'ppe-di-contamitem');
    } else if (!ct.hyg) {
      h += dhot('ppe-contam-hyg', 'hyg', POS.cSpotItem.x, POS.cSpotItem.y, bubInner('🧴', '손소독제 6단계 손위생', '눌러서 시작'), 'ppe-bub', '손소독제 6단계 손위생');
    } else if (!ct.replaced) {
      var sp = spotPos(ct.spot);
      h += dzone(sp.x, sp.y, 0.085, 0.085, '새 보호 장구 — 교체 착용 (' + spotName(ct.spot) + ')', 'ppe-zone-replace');
      h += ditem('data-drag', 'newPPE', POS.cSpotItem.x, POS.cSpotItem.y, ic('isogown'), '새 보호 장구', 'ppe-di-newppe');
    } else {
      var sp2 = spotPos(ct.spot);
      h += placedMark(sp2.x, sp2.y, 'isogown');
    }
    if (ct.resolved) {
      var cauts = [['door', '🚪', '격리실 문 닫기', '공기주의는 음압 유지'], ['tool', '🩺', '전용 기구 사용', '다른 환자에게 쓰지 않기'], ['sign', '😷', '이동 시 환자 마스크', '격리 표지 확인']];
      cauts.forEach(function (x) {
        var on = ct.caut[x[0]], p = POS.cCaut[x[0]];
        h += dhot('ppe-contam-caut', x[0], p.x, p.y, bubInner(on ? '✓' : x[1], x[2], on ? '확인 ✓' : x[3]), 'ppe-bub' + (on ? ' on' : ''), x[2] + ' 안내');
      });
    }
    return h;
  }

  /* ── 7/11 보호 장구 탈의 순서(Doffing) ── */
  function doffPosOf(k) {
    if (k === 'glove') return POS.dfGlove;
    if (k === 'eye') return POS.dfEye;
    if (k === 'gown') return POS.dfGown;
    return POS.dfMask;
  }
  function overlayDoff() {
    var df = S.doff, h = '';
    var st = DOFF_ORDER.map(function (k) { return (df.seq.indexOf(k) >= 0 ? '✓' : '○') + DOFF_NAME[k]; }).join(' ');
    h += '<div class="ppe-card ppe-icard" id="ppe-dfcard"><div class="t">🧤 보호 장구 탈의 순서 (Doffing)</div>' +
      '<div class="ppe-vitsub">오염 확산 방지! <b>장갑 → 보안경/고글 → 가운 → 마스크</b> 순서로, 몸 위 장구를 끌어다 격리의료폐기물 용기(점선 구역)에 버리세요. 오염면·마스크 앞면은 맨손 접촉 금지! 순서 위반 −2!</div>' +
      '<div class="ppe-brph' + (doffReady() ? ' ok' : '') + '">' + esc(st) + ' (' + df.seq.length + '/4)</div>' +
      '<div class="ppe-note">장갑은 겉→안 말아 벗기 · 마스크는 끈만 잡기 · 가운은 안쪽으로 말아 벗기 — 바깥쪽(오염면) 접촉 −2!</div></div>';
    DOFF_ORDER.forEach(function (k) {
      if (df.seq.indexOf(k) >= 0) return;
      var p = doffPosOf(k);
      var icn = k === 'glove' ? 'gloves' : k === 'eye' ? 'goggles' : k === 'gown' ? 'isogown' : (S.maskType === 'n95' ? 'n95' : 'mask');
      h += ditem('data-drag', k, p.x, p.y, ic(icn), DOFF_NAME[k], 'ppe-di-d-' + k);
    });
    h += dzone(POS.dfBin.x, POS.dfBin.y, POS.dfBin.rx, POS.dfBin.ry, df.seq.length ? '격리의료폐기물 용기 (' + df.seq.length + '/4)' : '격리의료폐기물 용기 — 끌어다 버리기', 'ppe-zone-dfbin' + (df.seq.length ? ' done' : ''));
    h += dhot('ppe-doff-trap', 'trap', POS.dfTrap.x, POS.dfTrap.y, bubInner('🚫', '겉면·앞면 맨손으로 잡기', '함정 −2'), 'ppe-bub ppe-bub-bad', '가운 겉면·마스크 앞면을 맨손으로 잡기 — 함정');
    return h;
  }

  /* ── 8/11 중간·단계별 손위생 확인 ── */
  function hygRowHTML(title, desc, k, btn, done) {
    return '<div class="ppe-hygrow' + (done ? ' on' : '') + '"><div><b>' + (done ? '✓ ' : '○ ') + esc(title) + '</b><small>' + esc(desc) + '</small></div>' +
      (done ? '<span class="done">완료 ✓</span>' : '<button type="button" class="ppe-hbtn" data-act="ppe-hyg8" data-k="' + k + '">' + esc(btn) + '</button>') + '</div>';
  }
  function overlayHygStep() {
    var hl = S.hygList, h = '';
    var st = (hl.d1.count ? '✓' : '○') + '손소독제1 ' + (hl.d2.count ? '✓' : '○') + '손소독제2 ' + (hl.d3.count ? '✓' : '○') + '물·비누 ' + (soapDone() ? '✓' : '○') + '30초헹굼';
    h += '<div class="ppe-card ppe-icard" id="ppe-hgcard"><div class="t">🧼 중간·단계별 손위생 확인</div>' +
      '<div class="ppe-vitsub">손위생은 보호 장구 착용·탈의의 일부입니다. 세 시점을 모두 <b>파란 원 안 6단계 문지름</b>으로 수행하세요.</div>' +
      hygRowHTML('① 장갑 벗은 뒤 손소독제 손위생', '가운·얼굴을 만지기 전 교차오염 차단', 'd1', '손소독제 6단계 시작 →', hl.d1.count > 0) +
      hygRowHTML('② 보호 장구 전부 벗은 뒤(방 안) 손소독제 손위생', '격리실을 나오기 전 오염 제거', 'd2', '손소독제 6단계 시작 →', hl.d2.count > 0) +
      hygRowHTML('③ 방 밖으로 나와 물과 비누로 6단계 손씻기', S.caseId === 'iso-cdiff' ? 'C. difficile 포자는 알코올이 잘 안 들어 비누와 물이 필수!' : '흐르는 물과 비누로 마무리', 'd3', '물과 비누 6단계 →', hl.d3.count > 0);
    if (hl.d3.count > 0 && !soapDone()) {
      h += holdBtnHTML('soap30', '30초 손씻기 시연', '꾹 눌러 흐르는 물에 헹구기', S.hygT / SOAP_HOLD);
    } else if (soapDone()) {
      h += '<div class="ppe-brph ok">흐르는 물에 30초 헹구기 ✓</div>';
    }
    h += '<div class="ppe-brph' + (hygStepReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ppe-note">장갑 벗은 뒤·전부 벗은 뒤·방 밖 손위생을 모두 수행 — 하나라도 누락하면 −2!</div></div>';
    return h;
  }

  /* ── 9/11 의료폐기물 분류 ── */
  function overlayWaste() {
    var ws = S.waste, h = '';
    var sN = Object.keys(ws.sorted).length;
    h += '<div class="ppe-card ppe-icard" id="ppe-wscard"><div class="t">♻️ 의료폐기물 분류 — 9종 → 4개 용기</div>' +
      '<div class="ppe-vitsub">트레이의 폐기물을 알맞은 용기 위로 <b>끌어다 놓으세요</b>. 잘못된 용기에 버리면 −2와 함께 이유를 알려줘요. 바늘은 리캐핑 금지!</div>' +
      '<div class="ppe-brph' + (wasteReady() ? ' ok' : '') + '">분류 ' + sN + '/' + WASTE_ITEMS.length + ' — 손상성 ' + binCnt('sharp') + ' · 격리의료 ' + binCnt('iso') + ' · 일반의료 ' + binCnt('med') + ' · 일반쓰레기 ' + binCnt('trash') + '</div>' +
      '<div class="ppe-note">손상성(바늘·메스) · 격리의료폐기물(격리 환자의 혈액·체액 오염물) · 일반 의료폐기물(수액백·약품 용기·조직류) · 일반 쓰레기(겉포장)로 구분!</div></div>';
    WASTE_BINS.forEach(function (b) {
      var z = WASTE_ZONE[b[0]], c = binCnt(b[0]);
      h += dzone(z.x, z.y, z.rx, z.ry, b[1].replace('(바늘통)', '') + (c ? ' · ' + c : ''), 'ppe-zone-bin ppe-wb-' + b[0] + (c ? ' done' : ''));
    });
    return h;
  }
  function binCnt(id) { var n = 0; Object.keys(S.waste.sorted).forEach(function (k) { if (S.waste.sorted[k] === id) n++; }); return n; }

  /* ── 10/11 폐기물 용기 밀봉 기준·마무리 손위생 ── */
  function overlaySeal() {
    var sl = S.seal, h = '';
    var pct = clamp((sl.lvl - FILL_MIN) / (FILL_MAX - FILL_MIN), 0, 1) * 100;
    var st = (sl.lvlOk ? '✓' : '○') + '눈금 ' + (sl.lid ? '✓' : '○') + '뚜껑 밀봉 ' + (sl.label ? '✓' : '○') + '라벨 ' + (sl.newbin ? '✓' : '○') + '새 용기 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생';
    h += '<div class="ppe-card ppe-icard" id="ppe-slcard"><div class="t">🗑️ 폐기물 용기 밀봉 기준 · 마무리 손위생</div>' +
      '<div class="ppe-vitsub">손상성 용기가 3/4 가까이 찼습니다. <b>채움 눈금 슬라이더</b>를 3/4(75%) 지점에 맞춰 밀봉 시점을 확인하고, <b>뚜껑·표시 라벨</b>을 용기로 끌어다 덮고 붙이세요. 85% 넘으면 넘침 위험!</div>';
    if (!sl.lvlOk) {
      h += '<div class="ppe-dialhead">손상성 용기 채움 눈금 — <b id="ppe-lvlval">' + sl.lvl + ' %</b></div>' +
        '<div class="ppe-vslider"><div class="ppe-vtrack" id="ppe-lvltrack"><div class="ppe-vfill" id="ppe-lvlfill" style="width:' + pct.toFixed(1) + '%;"></div>' +
        '<button type="button" class="ppe-vknob" id="ppe-lvlknob" data-lvl="1" style="left:' + pct.toFixed(1) + '%;" aria-label="손상성 용기 채움 눈금 슬라이더"></button></div>' +
        '<div class="ppe-vticks"><span>50%</span><span>3/4 · 75%</span><span>100%</span></div></div>';
    } else {
      h += '<div class="ppe-brph ok">채움 눈금 3/4(75%) ✓ — 밀봉·교체 시점</div>';
    }
    h += '<button type="button" class="ppe-cta ppe-cardbtn" data-act="ppe-fin-hyg" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (손소독제 6단계)') + '</button>' +
      '<div class="ppe-brph' + (sealReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ppe-note">용기 적정량은 3/4(75~80%) 이하 — 넘으면 뚜껑 닫고 밀봉·라벨 후 새 용기로 교체! 넘친 용기 방치 −2 · 마무리 손위생 누락 −2!</div></div>';
    if (!sl.lid) h += ditem('data-drag', 'lid', POS.slLid.x, POS.slLid.y, ic('lid'), '밀봉 뚜껑', 'ppe-di-lid');
    if (!sl.label) h += ditem('data-drag', 'label', POS.slLabel.x, POS.slLabel.y, ic('label'), '표시 라벨', 'ppe-di-label');
    h += dhot('ppe-seal', 'newbin', POS.slNew.x, POS.slNew.y, bubInner(sl.newbin ? '✓' : '🆕', '새 용기 비치', sl.newbin ? '완료 ✓' : '교체 용기 준비'), 'ppe-bub' + (sl.newbin ? ' on' : ''), '새 손상성 용기 비치');
    if (!sl.lid || !sl.label) h += dzone(POS.wSharp.x, POS.wSharp.y, POS.wSharp.rx, POS.wSharp.ry, '손상성 용기 — 뚜껑·라벨', 'ppe-zone-sharpseal');
    else h += dzone(POS.wSharp.x, POS.wSharp.y, POS.wSharp.rx, POS.wSharp.ry, '손상성 용기 밀봉·라벨 ✓', 'ppe-zone-sharpseal done');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="ppe-card ppe-icard ppe-recstep" id="ppe-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ppe-vitsub">주호소(c.c), 격리 유형, 착용 보호 장구, 탈의 순서, 손위생, 오염 사고 대처, 의료폐기물 분류, 용기 밀봉을 기록하세요.</div>' +
      '<button type="button" class="ppe-cta ppe-cardbtn" data-act="ppe-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return checkScene();
    if (id === 'don' || id === 'gown' || id === 'gloves') return donningScene();
    if (id === 'contam') return contamScene();
    if (id === 'doff' || id === 'hygstep') return doffingScene();
    if (id === 'waste' || id === 'seal') return wasteScene();
    if (id === 'recordstep') return suppliesScene();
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
      h += '<div class="ppe-card ppe-rxcard" id="ppe-rxcard">' +
        '<div class="t">📋 격리 간호 처방 · <span class="ppe-rxtp">ISOL</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.isoType) + '</div>' +
        '<div class="rxsub rxneed">멸균 가운·멸균 장갑·수술용 마스크·N95·보안경·페이스쉴드·모자·격리용 가운·손소독제·격리의료폐기물·손상성 전용용기·일반 의료폐기물·일반 쓰레기통·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="ppe-chip ppe-countchip">🧺 담은 물품 <b id="ppe-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="ppe-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += overlayCheck();
    } else if (id === 'don') {
      h += overlayDon();
    } else if (id === 'gown') {
      h += overlayGown();
    } else if (id === 'gloves') {
      h += overlayGloves();
    } else if (id === 'contam') {
      h += overlayContam();
    } else if (id === 'doff') {
      h += overlayDoff();
    } else if (id === 'hygstep') {
      h += overlayHygStep();
    } else if (id === 'waste') {
      h += overlayWaste();
    } else if (id === 'seal') {
      h += overlaySeal();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
    }
    M.refs.ov.innerHTML = h;
  }
  function toolsOf(id) {
    if (id === 'waste' && S && S.waste) {
      var tl = [];
      WASTE_ITEMS.forEach(function (w) { if (!S.waste.sorted[w[0]]) tl.push({ key: 'w:' + w[0], name: w[1], sub: '용기로 끌어 분류', kind: wasteIcon(w[0]) }); });
      return tl;
    }
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'waste' && key && key.indexOf('w:') === 0) return !!S.waste.sorted[key.slice(2)];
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ppe-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'waste' && toolsOf('waste') && toolsOf('waste').length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '분류할 폐기물'; M.refs.traySub.textContent = '무대로 끌어다 알맞은 용기에 넣으세요';
      toolsOf('waste').forEach(function (tl) {
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ppe-tray-item" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + esc(tl.sub) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.isoOk && c.sign && c.preg.jewel && c.preg.nail && c.preg.wound; }
  function donReady() { return S.don.seq.length === 4 && S.don.maskFit; }
  function gownReady() { var g = S.gown.steps; return !!(g.fold && g.armhole && g.back && g.waist); }
  function glovesReady() { var gl = S.gloves; return !!(gl.placed.gloveR && gl.placed.gloveL && gl.fit && gl.field); }
  function contamReady() { var c = S.contamSt; return !!(c.found && c.act === 'ok' && c.removed && c.hyg && c.replaced && c.resolved && c.caut.door && c.caut.tool && c.caut.sign); }
  function doffReady() { return S.doff.seq.length === 4; }
  function hygStepReady() { var h = S.hygList; return h.d1.count > 0 && h.d2.count > 0 && h.d3.count > 0 && soapDone(); }
  function wasteReady() { return Object.keys(S.waste.sorted).length === WASTE_ITEMS.length; }
  function sealReady() { var s = S.seal; return !!(s.lvlOk && s.lid && s.label && s.newbin && S.hygList.fin.count > 0); }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ppe-cta sub" data-act="ppe-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="ppe-cta" data-act="ppe-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-check-done"' + ((S.hygList.main.count > 0 && S.check.isoOk) ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'don') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-don-done"' + (S.don.seq.length === 4 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'gown') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-gown-done">확인 완료 →</button>';
    } else if (id === 'gloves') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-glove-done">확인 완료 →</button>';
    } else if (id === 'contam') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-contam-done">확인 완료 →</button>';
    } else if (id === 'doff') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-doff-done">확인 완료 →</button>';
    } else if (id === 'hygstep') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-hyg8-done">확인 완료 →</button>';
    } else if (id === 'waste') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-waste-done">확인 완료 →</button>';
    } else if (id === 'seal') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-seal-done">간호 완료 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.40.0 — 홀드 · 슬라이더 · 실시간 렌더(updateLive) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false;
    if (hk === 'soap30' && !soapDone()) { S.hygT = 0; reset = true; if (!silent) toast('흐르는 물에 30초 동안 헹궈야 해요 — 꾹 누르고 있어야 진행돼요', 'info'); }
    var hb = document.getElementById('ppe-hold-btn'); if (hb) hb.classList.remove('holding');
    var dhb = document.querySelector('.ppe-dhot.holding'); if (dhb) dhb.classList.remove('holding');
    if (reset) { paintOverlay(); instRefresh(); }
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k, sid = STEPS[curStepIdx()].id;
    if (hk === 'soap30') {
      if (sid !== 'hygstep') { S.hold = null; return; }
      if (S.hygList.d3.count < 1) { S.hold = null; return; }
      S.hygT = Math.min(SOAP_HOLD, (S.hygT || 0) + dt);
      var b = document.getElementById('ppe-hold-bar'); if (b) b.style.width = Math.round(S.hygT / SOAP_HOLD * 100) + '%';
      if (S.hygT >= SOAP_HOLD) {
        S.hold = null; fx('tap');
        toast('흐르는 물에 30초 헹구기 시연 ✓ — 물과 비누 손씻기 완료', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  /* 손상성 용기 채움 눈금 슬라이더 (50~100%, 적정 3/4=75%) */
  function lvlFromClient(cx) {
    var tr = document.getElementById('ppe-lvltrack'); if (!tr || !S || !S.seal) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var val = Math.round(FILL_MIN + f * (FILL_MAX - FILL_MIN));
    S.seal.lvl = val; S.seal.lvlSet = true;
    var pct = clamp((val - FILL_MIN) / (FILL_MAX - FILL_MIN), 0, 1) * 100;
    var kn = document.getElementById('ppe-lvlknob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('ppe-lvlfill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
    var vv = document.getElementById('ppe-lvlval'); if (vv) vv.textContent = val + ' %';
  }
  function lvlCheck() {
    if (!S || !S.seal) return;
    if (!S.seal.lvlSet) return;
    var ok = Math.abs(S.seal.lvl - FILL_TARGET) <= FILL_TOL;
    S.seal.lvlOk = ok;
    if (ok) { fx('tap'); toast('채움 눈금 3/4(75%) ✓ — 밀봉·교체 시점입니다', 'ok'); }
    else { fx('warn'); toast('3/4(75%) 지점에 맞추세요 — 75~80%를 넘으면 뚜껑 닫고 밀봉·교체!', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    }
    updateLive(dt);
    M.raf = requestAnimationFrame(loop);
  }

  /* ═══════════════════════════════════════════════════════════════
     모달: 손위생 · EMR · 간호기록지 · 성적표 · 나가기 확인
     ═══════════════════════════════════════════════════════════════ */
  function hygState() {
    if (!S) return null;
    if (S._hygKey && S.hygList[S._hygKey]) return S.hygList[S._hygKey];
    return null;
  }
  function openHyg(key, method) {
    if (!S || !S.hygList[key]) return;
    S._hygKey = key; S._hygMethod = method || 'gel';
    var hy = S.hygList[key]; hy.open = true; hy.phase = 'idle'; hy.method = method || 'gel'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = [];
    if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals();
  }
  function closeHyg() {
    var hy = hygState();
    if (hy) { hy.open = false; hy.phase = 'idle'; hy.down = false; hy.moved = 0; }
    S._hygKey = null; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals();
  }
  function hygStart() {
    var hy = hygState(); if (!hy) return;
    hy.phase = 'step'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = [];
    fx(hy.method === 'gel' ? 'hyg_pump' : 'tap'); syncModals();
  }
  function hygInRing(hy, px, py, w, h) {
    var cur = HYG_STEPS[Math.min(5, hy.step)]; if (!cur) return false;
    var cx = cur.cx * w, cy = cur.cy * h;
    var nx = (px - cx) / (w * 0.15), ny = (py - cy) / (h * 0.24);
    return (nx * nx + ny * ny) <= 1.0;
  }
  function hygMove(cx, cy) {
    var hy = hygState(); var d = S && S.drag;
    if (!M || !hy || hy.phase !== 'step' || !d || d.mode !== 'hyg') return;
    var f = document.querySelector('.ppe-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.ppe-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('ppe-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
    if (hy.moved >= need) {
      fx('hyg_scrub');
      hy.doneSteps.push(hy.step); hy.moved = 0; hy.prog = 0; hy.step++;
      if (hy.step >= 6) { finishHyg(); return; }
      syncModals();
    }
  }
  function finishHyg() {
    var key = S._hygKey, hy = hygState();
    hy.phase = 'done'; hy.open = false; hy.down = false; hy.moved = 0; hy.prog = 0;
    if (S.drag && S.drag.mode === 'hyg') S.drag = null;
    fx('ok');
    hy.count = (hy.count || 0) + 1;
    S._hygKey = null;
    if (key === 'd1' && curStep().id === 'contam') S.contamSt.hyg = true;
    syncModals(); paintHud(); paintCta(); instRefresh(); paintOverlay();
    var msg = key === 'main' ? '손위생 완료 ✓ (6단계)' : key === 'fin' ? '마무리 손위생 완료 ✓' : key === 'd3' ? '물과 비누 6단계 손씻기 완료 ✓ — 30초 헹구기' : '손소독제 6단계 손위생 완료 ✓';
    toast(msg, 'ok');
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
    var h = '<div class="ppe-cover" id="ppe-hyg-cover"><div class="ppe-hygcard">' +
      '<div class="ppe-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="ppe-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="ppe-hyg-body">' +
        '<div class="ppe-hyg-frame" id="ppe-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="ppe-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="ppe-hyg-img" id="ppe-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="ppe-hyg-ring" id="ppe-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="ppe-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="ppe-hyg-step">' + methodName + '</div><div class="ppe-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="ppe-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="ppe-hyg-cta"><button type="button" data-act="ppe-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="ppe-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="ppe-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="ppe-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="ppe-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="ppe-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="ppe-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    var ci = CONTAM_INFO[S.contam];
    return '<div class="ppe-emr" id="ppe-emr"><div class="ppe-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="ppe-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="ppe-emr-sec"><div class="h">대상자</div>' +
        '<div class="ppe-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="ppe-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="ppe-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="ppe-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="ppe-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="ppe-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="ppe-emr-sec"><div class="h">격리 간호 처방</div>' +
        '<div class="ppe-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="ppe-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="ppe-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="ppe-emr-row"><span>격리 주의 유형</span><b>' + esc(S.isoType) + ' — ' + esc(ISO_INFO[S.isoType]) + '</b></div>' +
        '<div class="ppe-emr-row"><span>마스크</span><b>' + (S.maskType === 'n95' ? 'N95 호흡기 — 코 금속선 밀착 + 양손 막고 숨 내쉬어 밀착 검사' : '수술용 마스크 — 코·입 완전히 덮고 금속선 콧마루 밀착, 안경은 마스크 위로') + '</b></div>' +
        '<div class="ppe-emr-row"><span>착용 순서</span><b>손위생 → 가운(안쪽만 잡기) → 마스크/호흡기(밀착 검사) → 보안경/페이스쉴드 → 폐쇄식 장갑</b></div>' +
        '<div class="ppe-emr-row"><span>멸균 가운</span><b>가운 안쪽(목둘레 아래 5~7cm)만 잡기 · 양손 소매 구멍에 동시에 · 손이 소매 밖으로 나오지 않게 · 등·허리끈은 보조자 · 바깥쪽 멸균면 맨손 접촉 금지</b></div>' +
        '<div class="ppe-emr-row"><span>폐쇄식 장갑</span><b>양손을 가운 소매 안에 둔 채 장갑 손목을 소매 끝에 올려 뒤집어씌우며 착용 · 멸균 구역은 허리~어깨 앞쪽만</b></div>' +
        '<div class="ppe-emr-row"><span>탈의 순서</span><b>장갑(겉→안 말아 벗기) → 보안경/고글(뒤 밴드) → 가운(안쪽으로 말아 벗기) → 마스크(끈만 잡기!) → 손위생 → 방 밖 물과 비누</b></div>' +
        '<div class="ppe-emr-row"><span>오염 시 대처</span><b>' + esc(ci.title) + ' — ' + esc(ci.ok) + '</b></div>' +
        '<div class="ppe-emr-row"><span>의료폐기물</span><b>손상성(주사바늘·메스·유리앰플) → 손상성 전용용기(리캐핑 금지!) · 격리 환자의 혈액·체액 오염 거즈·장갑·가운·마스크 → 격리의료폐기물 전용용기 · 수액백·약품 용기·태반/조직류 → 일반 의료폐기물 용기 · 겉포장·종이 → 일반 쓰레기</b></div>' +
        '<div class="ppe-emr-row"><span>용기 밀봉</span><b>3/4(75~80%) 이하에서 뚜껑 닫고 밀봉 · 표시 라벨(발생자·일시·종류) 부착 · 넘으면 즉시 밀봉·새 용기로 교체</b></div>' +
        '<div class="ppe-emr-row"><span>손위생</span><b>접촉 전 6단계 · 장갑 벗은 뒤 · 보호 장구 전부 벗은 뒤(방 안 손소독제) · 방 밖 물과 비누 6단계 + 30초 헹구기 · 폐기물 처리 후 마무리</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 격리 간호 전 보호 장구 착용·폐기물 관리에 대해 호소함';
  }
  function contamTextOf() {
    var ci = CONTAM_INFO[S.contam];
    if (S.contamSt.resolved) return ci.title + ' 발생 — ' + ci.ok + ' / 격리실 주의(문 닫기·전용 기구·이동 시 마스크) 시행함';
    return '오염 사고 없이 보호 장구 착용·탈의·폐기물 분리배출을 수행함';
  }
  function respTextOf() {
    if (S.contamSt.resolved) {
      if (S.contam === 'gown') return '가운 젖음 확인 — 즉시 격리실을 나와 손위생 후 새 보호 장구로 교체함';
      if (S.contam === 'glove') return '장갑 찢어짐 확인 — 즉시 격리실을 나와 손위생 후 새 멸균장갑으로 교체함';
      if (S.contam === 'mask') return 'N95 밀착 해제 확인 — 즉시 격리실을 나와 손위생 후 N95 재착용·밀착 검사 재시행함';
      if (S.contam === 'blood') return '혈액 튐 확인 — 즉시 멈추고 손위생 후 오염 보안경·가운·장갑을 교체·세안함';
    }
    return '오염 사고 없이 보호 장구 착용·탈의·폐기물 분리배출을 협조적으로 수행함';
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var maskTxt = S.maskType === 'n95' ? 'N95 호흡기(밀착 검사 ✓)' : '수술용 마스크(금속선 콧마루 밀착)';
    var h = '<div class="ppe-cover" id="ppe-rec-cover"><div class="ppe-record">' +
      '<div class="ppe-rec-hd"><b>🗒 간호기록지 · 보호 장구 착용 및 폐기물관리</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="ppe-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="ppe-rec-body">' +
        '<div class="ppe-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="ppe-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="ppe-rec-sec"><div class="lb">격리 간호 기록 <em>직접 확인·수행한 내용</em></div><div class="ppe-rec-grid">' +
          '<div class="ppe-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="ppe-rec-field"><span>격리 유형 · 주의사항</span><b>' + esc(ISO_INFO[S.isoType]) + '</b></div>' +
          '<div class="ppe-rec-field"><span>착용 보호 장구</span><b>수술용 모자 · ' + esc(maskTxt) + ' · 보안경/페이스쉴드 · 멸균 가운 · 멸균 장갑(폐쇄식) · 격리용 가운</b></div>' +
          '<div class="ppe-rec-field"><span>착용 순서(Donning)</span><b>손위생(6단계) → 가운(안쪽만 잡기) → ' + esc(maskTxt) + ' → 보안경/페이스쉴드 → 폐쇄식 장갑</b></div>' +
          '<div class="ppe-rec-field"><span>탈의 순서(Doffing)</span><b>장갑(겉→안 말아 벗기) → 보안경/고글(뒤 밴드) → 가운(안쪽으로 말아 벗기) → 마스크(끈만 잡기) → 손소독제 손위생 → 방 밖 물과 비누 손위생</b></div>' +
          '<div class="ppe-rec-field"><span>손위생</span><b>접촉 전 6단계 ✓ · 장갑 벗은 뒤 손소독제 ✓ · 보호 장구 전부 벗은 뒤 손소독제 ✓ · 방 밖 물과 비누 6단계 + 30초 헹구기 ✓ · 폐기물 처리 후 마무리 손소독제 ✓</b></div>' +
          '<div class="ppe-rec-field"><span>오염 사고 대처</span><b>' + esc(contamTextOf()) + '</b></div>' +
          '<div class="ppe-rec-field"><span>의료폐기물 분류</span><b>손상성 전용용기: 주사바늘·메스(리캐핑 금지) · 격리의료폐기물: 혈액 묻은 거즈·체액 묻은 장갑·격리 환자용 가운 · 일반 의료폐기물: 빈 수액백·빈 약병·태반/조직류 · 일반 쓰레기: 겉포장지·비오염 비닐</b></div>' +
          '<div class="ppe-rec-field"><span>용기 밀봉 기준</span><b>3/4(75~80%) 이하에서 뚜껑 닫고 밀봉 · 표시 라벨(발생자·일시·종류) 부착 · 85% 넘은 용기는 밀봉 후 새 용기로 교체 ✓</b></div>' +
          '<div class="ppe-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
        '</div></div>' +
        '<div class="ppe-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="ppe-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="ppe-rec-check' + (on ? ' on' : '') + '" data-act="ppe-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="ppe-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="ppe-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="ppe-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="ppe-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="ppe-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="ppe-rec-note" id="ppe-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="ppe-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="ppe-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = [
    '오염 사고 없이 보호 장구 착용·탈의·폐기물 분리배출을 협조적으로 수행함',
    '가운 젖음 확인 — 즉시 격리실을 나와 손위생 후 새 보호 장구로 교체함',
    '장갑 찢어짐 확인 — 즉시 격리실을 나와 손위생 후 새 멸균장갑으로 교체함',
    'N95 밀착 해제 확인 — 즉시 격리실을 나와 손위생 후 N95 재착용·밀착 검사 재시행함',
    '혈액 튐 확인 — 즉시 멈추고 손위생 후 오염 보안경·가운·장갑을 교체·세안함',
    'C. difficile — 포자에 알코올 소독제가 잘 들지 않아 비누와 물로 손위생해야 함을 안내함',
    '보호자·환자에게 손위생과 격리 주의사항을 안내함'
  ];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="ppe-cover" id="ppe-res-cover"><div class="ppe-result">' +
      '<div class="ppe-res-top">' +
        '<div class="ppe-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ppe-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 15</div><h2>15 보호 장구 착용 및 폐기물관리</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="ppe-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="ppe-res-body">' +
        '<div class="ppe-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="ppe-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="ppe-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="ppe-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="ppe-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="ppe-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="ppe-res-ft"><button type="button" class="retry" data-act="ppe-retry">다시 연습하기</button><button type="button" class="exit" data-act="ppe-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }

  function exitAskHTML() {
    return '<div class="ppe-cover ppe-exitcover" id="ppe-exitcover"><div class="ppe-exitcard" role="dialog" aria-modal="true" aria-labelledby="ppe-exit-title">' +
      '<div class="ppe-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="ppe-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="ppe-exit-actions"><button type="button" class="stay" data-act="ppe-exit-stay">계속 연습</button><button type="button" class="leave" data-act="ppe-exit-leave">나가기</button></div>' +
      '</div></div>';
  }
  function syncModals() {
    if (!M) return;
    var h = '';
    if (S.done && S.result) h = resultHTML();
    else if (S.record.open) h = recordHTML();
    else if (S._hygKey) h = hygHTML();
    if (S.emrOpen && !(S.done && S.result)) h += emrHTML();
    if (M.exitAsk) h += exitAskHTML();
    try { M.root.setAttribute('data-emr', S.emrOpen ? '1' : '0'); } catch (eEm) {}
    M.refs.fx.innerHTML = h;
    var __hi = M.refs.fx.querySelector('#ppe-hyg-img');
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'don') S.don = newDon();
    if (id === 'gown') S.gown = newGown();
    if (id === 'gloves') S.gloves = newGloves();
    if (id === 'contam') S.contamSt = newContam();
    if (id === 'doff') S.doff = newDoff();
    if (id === 'waste') S.waste = newWaste();
    if (id === 'seal') S.seal = newSeal();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(15, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(15, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__PPE2_SESSION = { key: (window.__PPE2_SESSION && window.__PPE2_SESSION.key) || '15ppe|practice', S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.hold = null; S.armed = null;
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
    M.homeBtn = M.root.querySelector('.ppe-home');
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
      if (S._hygKey) { closeHyg(); try { e.preventDefault(); } catch (er2) {} return; }
      if (S.record.open && !S.record.submitted) { S.record.open = false; syncModals(); paintCta(); try { e.preventDefault(); } catch (er3) {} return; }
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ppe-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) {
    if (key && key.indexOf('w:') === 0) return wasteIcon(key.slice(2));
    var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || [];
    for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind;
    return 'box';
  }
  function toolName(key) {
    if (key && key.indexOf('w:') === 0) { var it = wasteItemOf(key.slice(2)); return it ? it[1] : key; }
    var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || [];
    for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name;
    return key;
  }
  function dragIcon(k) {
    var sid = STEPS[curStepIdx()].id;
    if (sid === 'doff') return k === 'glove' ? 'gloves' : k === 'eye' ? 'goggles' : k === 'gown' ? 'isogown' : (S.maskType === 'n95' ? 'n95' : 'mask');
    if (k === 'gown') return 'gown';
    if (k === 'mask') return S.maskType === 'n95' ? 'n95' : 'mask';
    if (k === 'eye') return 'goggles';
    if (k === 'glove' || k === 'gloveR' || k === 'gloveL') return 'gloves';
    if (k === 'sign') return 'isosign';
    if (k === 'gownfold') return 'gown';
    if (k === 'arms') return 'arms';
    if (k === 'contamItem') return 'torn';
    if (k === 'newPPE') return 'isogown';
    if (k === 'lid') return 'lid';
    if (k === 'label') return 'label';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'ppe-hyg-cover') { closeHyg(); return; }
    if (t.id === 'ppe-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.ppe-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.ppe-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#ppe-fx')) return;
    if (S.complete && t.closest && t.closest('#ppe-frame')) return;
    if (S.done) return;
    /* ── 홀드 버튼 (30초 손씻기 시연) ── */
    var hb = t.closest && t.closest('.ppe-holdbtn');
    if (hb) {
      try { e.preventDefault(); } catch (erH) {}
      S.hold = { k: hb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      fx('tap');
      return;
    }
    var dhb = t.closest && t.closest('.ppe-dhot[data-hold]');
    if (dhb) {
      try { e.preventDefault(); } catch (erD) {}
      S.hold = { k: dhb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      dhb.classList.add('holding');
      fx('tap');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 (보호 장구·표지판·뚜껑·라벨 등) ── */
    var di = t.closest && t.closest('.ppe-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 채움 눈금 슬라이더 (손상성 용기 밀봉) ── */
    var lsk = t.closest && t.closest('#ppe-lvlknob, #ppe-lvltrack');
    if (lsk) {
      if (id !== 'seal' || S.seal.lvlOk) return;
      S.drag = { mode: 'lvslide', id: e.pointerId == null ? 1 : e.pointerId };
      lvlFromClient(e.clientX);
      try { e.preventDefault(); } catch (erL) {}
      return;
    }
    /* ── 트레이 폐기물 (끌어다 놓기 전용) ── */
    var trIt = t.closest && t.closest('.ppe-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (trIt.disabled || toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 일반 탭 [data-act] ── */
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (S.drag && S.drag.mode === 'lvslide') { lvlFromClient(e.clientX); return; }
    if (!S.drag) return;
    var d = S.drag;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.kind, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ditem') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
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
      if (e.type === 'pointercancel' || S.hold.id == null || e.pointerId === S.hold.id) holdRelease(false);
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    if (d.mode === 'lvslide') { S.drag = null; lvlCheck(); return; }
    if (d.mode === 'tray') {
      S.drag = null; ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
      }
      return;
    }
    if (d.mode === 'ditem') {
      S.drag = null; ghostHide();
      M._supUntil = performance.now() + 240;
      if (d.moved && uv) dropDitem(uv, d.k);
      return;
    }
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'ppe-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'ppe-exitcover' || (tgtC.classList && tgtC.classList.contains('ppe-cover')))) return;
    }
    if (e.target && e.target.id === 'ppe-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#ppe-emr') && !e.target.closest("[data-act='ppe-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#ppe-emr') && !e.target.closest("[data-act='ppe-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.ppe-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 보호 장구·폐기물관리에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 14) { toast('카트 선반이 가득 찼어요 (최대 14개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      if (key && key.indexOf('w:') === 0) {
        if (trIt.disabled || toolDone(key)) return;
        toast('폐기물은 무대의 용기 위로 끌어다 놓아 분류합니다', 'info');
        return;
      }
      if (key) {
        if (trIt.disabled || toolDone(key)) return;
        toast('도구는 무대로 끌어다 놓아 사용합니다', 'info');
        return;
      }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (!act) return;
    if (act === 'ppe-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'ppe-exit-stay') { stayInSim(); return; }
    if (act === 'ppe-exit-leave') { exitToHome(); return; }
    if (act === 'ppe-count-skip') { skipCountdown(); return; }
    if (act === 'ppe-retry') { retry(); return; }
    if (act === 'ppe-exit') { exitToHome(); return; }
    if (act === 'ppe-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'gel';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'hygstep') {
        if (S.hygList.d1.count < 1) openHyg('d1', 'gel');
        else if (S.hygList.d2.count < 1) openHyg('d2', 'gel');
        else if (S.hygList.d3.count < 1) openHyg('d3', 'soap');
        else if (!soapDone()) toast('카드의 [30초 손씻기 시연]을 꾹 눌러 주세요', 'info');
      }
      else if (id === 'seal') openHyg('fin', mth);
      else if (id === 'contam') {
        if (S.contamSt.found && S.contamSt.removed && !S.contamSt.hyg) openHyg('d1', 'gel');
        else toast('오염 부위를 찾고 오염 장구를 격리의료폐기물 용기로 버린 뒤 손위생하세요', 'info');
      }
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'ppe-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'ppe-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'ppe-hyg-close') { closeHyg(); return; }
    if (act === 'ppe-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'ppe-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·격리 주의 유형·격리 표지판·장신구 점검 ── */
    if (act === 'ppe-iso') {
      if (id !== 'check') return;
      var ik = el.getAttribute('data-k');
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      S.check.isoPick = ik;
      if (ik === S.isoType) { S.check.isoOk = true; fx('tap'); toast('격리 주의 유형 확인 ✓ — ' + ISO_INFO[S.isoType], 'ok'); }
      else { S.check.isoOk = false; addErr('iso-wrong', '격리 주의 유형 오류 — 이 대상자는 ' + S.isoType + ' (' + ISO_INFO[S.isoType].split(' — ')[1] + ') (−2)', 'iso-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      var ck = el.getAttribute('data-k'); if (S.check.preg[ck]) return;
      S.check.preg[ck] = true; fx('tap');
      toast(ck === 'jewel' ? '장신구·시계·반지 제거 확인 ✓' : ck === 'nail' ? '손톱 짧고 깨끗하게 확인 ✓' : '손·팔 상처 방수 드레싱 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '격리실 입실 전 손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (!S.check.isoOk) { addErr('check-iso', '격리 주의 유형 확인 누락 — 이 대상자는 ' + S.isoType + ' (−2)', 'check-iso', 2); return; }
      if (!S.check.sign) { addErr('check-sign', '격리 안내 표지판 부착 누락 — 표지판을 격리실 문 위로 끌어다 부착하세요 (−2)', 'check-sign', 2); return; }
      var pm = []; if (!S.check.preg.jewel) pm.push('장신구·시계'); if (!S.check.preg.nail) pm.push('손톱'); if (!S.check.preg.wound) pm.push('상처');
      if (pm.length) { addErr('check-preg', '장신구·시계·손톱·상처 점검 누락 — ' + pm.join('·') + ' (−2)', 'check-preg', 2); return; }
      completeStep('손위생·격리 주의 유형(' + S.isoType + ')·격리 표지판 부착·장신구 점검 완료'); return;
    }
    /* ── 3/11 보호 장구 착용 순서(Donning) ── */
    if (act === 'ppe-don-fit') {
      if (id !== 'don') return;
      if (S.don.seq.indexOf('mask') < 0 || S.don.maskFit) return;
      S.don.maskFit = true; fx('tap');
      toast(S.maskType === 'n95' ? 'N95 밀착 검사 ✓ — 코 금속선 밀착 + 양손으로 막고 숨을 내쉬어 공기 새는 곳 없음' : '마스크 밀착 ✓ — 코·입 완전히 덮고 금속선을 콧마루에 눌러 밀착', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-don-done') {
      if (id !== 'don') return;
      if (S.don.seq.length < 4) { addErr('don-miss', '보호 장구 착용 순서 누락 — 가운 → 마스크/호흡기 → 보안경/페이스쉴드 → 장갑 모두 착용해야 합니다 (−2)', 'don-miss', 2); return; }
      if (!S.don.maskFit) { addErr('don-fit', '마스크 밀착 검사 누락 — 금속선을 콧마루에 눌러 밀착' + (S.maskType === 'n95' ? '(N95는 밀착 검사 필수)' : '') + ' — 미밀착 −2!', 'don-fit', 2); return; }
      completeStep('보호 장구 착용 순서 완료 — ' + (S.maskType === 'n95' ? 'N95 밀착 검사 ✓' : '수술용 마스크 밀착 ✓')); return;
    }
    /* ── 4/11 멸균 가운 착용 ── */
    if (act === 'ppe-gown') {
      if (id !== 'gown') return;
      var gk = el.getAttribute('data-k'); if (S.gown.steps[gk]) return;
      S.gown.steps[gk] = true; fx('tap');
      toast(gk === 'back' ? '등 끈 — 보조자에게 묶기 부탁 ✓ (보조자 손은 앞부분 비접촉)' : '허리끈 — 몸을 앞으로 굽혀 보조자에게 건네 묶기 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-gown-outer') {
      if (id !== 'gown') return;
      addErr('gown-outer', '가운 바깥쪽(멸균면)을 맨손으로 잡으면 오염 — 안쪽 목둘레 아래 5~7cm 부위만 잡아야 합니다 (−2)', 'gown-outer', 2);
      return;
    }
    if (act === 'ppe-gown-done') {
      if (id !== 'gown') return;
      var gs = S.gown.steps;
      if (!(gs.fold && gs.armhole && gs.back && gs.waist)) {
        var gmiss = [];
        if (!gs.fold) gmiss.push('가운 안쪽 목둘레 잡아 펼치기'); if (!gs.armhole) gmiss.push('소매 구멍에 양팔 넣기'); if (!gs.back) gmiss.push('등 끈 묶기'); if (!gs.waist) gmiss.push('허리끈 묶기');
        addErr('gown-miss', '멸균 가운 착용 누락 — ' + gmiss.join(' · ') + ' (−2)', 'gown-miss', 2); return;
      }
      completeStep('멸균 가운 착용 완료 — 안쪽만 잡기 · 등·허리끈 보조자 요청'); return;
    }
    /* ── 5/11 폐쇄식 장갑 착용 ── */
    if (act === 'ppe-glv') {
      if (id !== 'gloves' || !(S.gloves.placed.gloveR && S.gloves.placed.gloveL)) return;
      var glk = el.getAttribute('data-k'); if (glk === 'field' && !S.gloves.fit) return;
      if (S.gloves[glk]) return;
      S.gloves[glk] = true; fx('tap');
      toast(glk === 'fit' ? '손가락 맞춤 조정 ✓ — 장갑 주름 펴고 손가락 끝까지 밀어 넣음' : '멸균 구역 확인 ✓ — 허리~어깨 앞쪽만 멸균 구역', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-glv-bare') {
      if (id !== 'gloves') return;
      addErr('glove-bare', '맨손이 장갑 바깥면에 접촉 — 오염! 가운 소매 안에서 폐쇄식 장갑(Closed gloving)으로 착용해야 합니다 (−2)', 'glove-bare', 2);
      return;
    }
    if (act === 'ppe-glove-done') {
      if (id !== 'gloves') return;
      var gl2 = S.gloves, gmiss2 = [];
      if (!gl2.placed.gloveR) gmiss2.push('오른손 장갑'); if (!gl2.placed.gloveL) gmiss2.push('왼손 장갑'); if (!gl2.fit) gmiss2.push('손가락 맞춤 조정'); if (!gl2.field) gmiss2.push('멸균 구역 확인');
      if (gmiss2.length) { addErr('glove-miss', '폐쇄식 장갑 착용 누락 — ' + gmiss2.join(' · ') + ' (−2)', 'glove-miss', 2); return; }
      completeStep('폐쇄식 장갑 착용 완료 — 멸균 구역(허리~어깨 앞쪽) 유지'); return;
    }
    /* ── 6/11 오염 시 대처·격리실 주의 ── */
    if (act === 'ppe-contam-spot') {
      if (id !== 'contam') return;
      var sk = el.getAttribute('data-k'), ci = CONTAM_INFO[S.contam];
      if (S.contamSt.found) return;
      if (sk === ci.spot) { S.contamSt.found = true; S.contamSt.spot = sk; fx('warn'); toast('⚠ 오염 부위 발견 — ' + ci.banner, 'warn'); paintOverlay(); instRefresh(); }
      else { fx('tap'); toast('여기는 이상 없어요(' + spotName(sk) + ') — 오염 부위를 다시 찾아보세요', 'info'); }
      return;
    }
    if (act === 'ppe-contam-act') {
      if (id !== 'contam') return;
      if (!S.contamSt.found) { toast('먼저 환자의 몸에서 오염 부위를 찾으세요', 'info'); return; }
      var ca = el.getAttribute('data-k'), ci2 = CONTAM_INFO[S.contam];
      if (ca === 'ok') { S.contamSt.act = 'ok'; fx('tap'); toast('교체 절차 시작 ✓ — 오염된 보호 장구를 격리의료폐기물 용기로 버리세요', 'ok'); }
      else { S.contamSt.act = 'bad'; addErr('contam-proceed', ci2.title + ' — 그대로 진행하면 오염이 확산됩니다. ' + ci2.ok + ' (−2)', 'contam-proceed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-contam-hyg') {
      if (id !== 'contam') return;
      if (!S.contamSt.removed || S.contamSt.hyg) return;
      openHyg('d1', 'gel'); return;
    }
    if (act === 'ppe-contam-caut') {
      if (id !== 'contam' || !S.contamSt.resolved) return;
      var cc = el.getAttribute('data-k'); if (S.contamSt.caut[cc]) return;
      S.contamSt.caut[cc] = true; fx('tap');
      toast(cc === 'door' ? '격리실 문 닫기 ✓ — 공기주의는 음압 유지' : cc === 'tool' ? '전용 기구 사용 ✓ — 다른 환자에게 쓰지 않기' : '환자 이동 시 마스크 착용 안내 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-contam-done') {
      if (id !== 'contam') return;
      var ct = S.contamSt, ci3 = CONTAM_INFO[S.contam];
      if (!ct.found) { addErr('contam-miss', '오염 부위 발견 누락 — 몸에서 오염 부위를 직접 찾아 확인 (−2)', 'contam-miss', 2); return; }
      if (ct.act !== 'ok' || !ct.removed || !ct.hyg || !ct.replaced) { addErr('contam-miss', '오염 사고(' + ci3.title + ') 대처 절차 누락 — 오염 장구 폐기 → 손위생 → 새 장구 교체 (−2)', 'contam-miss', 2); return; }
      var cm = []; if (!ct.caut.door) cm.push('문 닫기'); if (!ct.caut.tool) cm.push('전용 기구'); if (!ct.caut.sign) cm.push('이동 시 마스크');
      if (cm.length) { addErr('contam-caut', '격리실 주의 누락 — ' + cm.join('·') + ' (−2)', 'contam-caut', 2); return; }
      completeStep('오염 대처·격리실 주의 완료 — ' + ci3.title); return;
    }
    /* ── 7/11 보호 장구 탈의 순서(Doffing) ── */
    if (act === 'ppe-doff-trap') {
      if (id !== 'doff') return;
      addErr('doff-outer', '오염면(가운 겉면·마스크 앞면)을 맨손으로 잡으면 안 돼요 — 마스크는 끈만, 가운은 안쪽으로 말아 벗기기 (−2)', 'doff-outer', 2);
      return;
    }
    if (act === 'ppe-doff-done') {
      if (id !== 'doff') return;
      if (S.doff.seq.length < 4) {
        var nxt = DOFF_ORDER[S.doff.seq.length];
        addErr('doff-miss', '보호 장구 탈의 순서 누락 — 다음은 ' + DOFF_NAME[nxt] + ' 등 ' + (4 - S.doff.seq.length) + '개 남음 (−2)', 'doff-miss', 2); return;
      }
      completeStep('보호 장구 탈의 순서 완료 — 장갑 → 보안경/고글 → 가운 → 마스크'); return;
    }
    /* ── 8/11 중간·단계별 손위생 확인 ── */
    if (act === 'ppe-hyg8') {
      if (id !== 'hygstep') return;
      var hk = el.getAttribute('data-k');
      openHyg(hk, hk === 'd3' ? 'soap' : 'gel'); return;
    }
    if (act === 'ppe-hyg8-done') {
      if (id !== 'hygstep') return;
      var hl = S.hygList, hm = [];
      if (hl.d1.count < 1) hm.push('장갑 벗은 뒤 손소독제'); if (hl.d2.count < 1) hm.push('보호 장구 전부 벗은 뒤 손소독제'); if (hl.d3.count < 1) hm.push('방 밖 물과 비누');
      if (hm.length) { addErr('hyg-miss', '단계별 손위생 누락 — ' + hm.join(' · ') + ' (−2)', 'hyg-miss', 2); return; }
      if (!soapDone()) { addErr('soap30-miss', '흐르는 물에 30초 헹구기 누락 — [30초 손씻기 시연]을 꾹 눌러 완료 (−2)', 'soap30-miss', 2); return; }
      completeStep('중간·단계별 손위생 완료 — 3/3 + 30초 헹구기'); return;
    }
    /* ── 9/11 의료폐기물 분류 ── */
    if (act === 'ppe-waste-done') {
      if (id !== 'waste') return;
      var left = WASTE_ITEMS.length - Object.keys(S.waste.sorted).length;
      if (left > 0) {
        var fl = null; for (var wi = 0; wi < WASTE_ITEMS.length; wi++) { if (!S.waste.sorted[WASTE_ITEMS[wi][0]]) { fl = WASTE_ITEMS[wi]; break; } }
        addErr('waste-miss', '의료폐기물 분류 누락 — ' + fl[1] + ' 등 ' + left + '개 남음 (−2)', 'waste-miss', 2); return;
      }
      completeStep('의료폐기물 분류 완료 — 손상성 ' + binCnt('sharp') + ' · 격리의료폐기물 ' + binCnt('iso') + ' · 일반 의료폐기물 ' + binCnt('med') + ' · 일반 쓰레기 ' + binCnt('trash')); return;
    }
    /* ── 10/11 폐기물 용기 밀봉 기준·마무리 손위생 ── */
    if (act === 'ppe-seal') {
      if (id !== 'seal') return;
      var sk2 = el.getAttribute('data-k'); if (S.seal[sk2]) return;
      S.seal[sk2] = true; fx('tap'); toast('새 손상성 용기 비치 ✓ — 교체 용기 준비 완료', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-fin-hyg') { if (id !== 'seal') return; openHyg('fin', 'gel'); return; }
    if (act === 'ppe-seal-done') {
      if (id !== 'seal') return;
      var sl2 = S.seal, sm = [];
      if (!sl2.lvlOk) sm.push('채움 눈금 3/4(75%) 확인'); if (!sl2.lid) sm.push('뚜껑 밀봉'); if (!sl2.label) sm.push('표시 라벨 부착'); if (!sl2.newbin) sm.push('새 용기 비치'); if (S.hygList.fin.count < 1) sm.push('마무리 손위생');
      if (sm.length) { addErr('seal-miss', '용기 밀봉 기준 확인 누락 — ' + sm.join(' · ') + ' (−2)', 'seal-miss', 2); return; }
      completeStep('용기 밀봉 기준 확인·마무리 손위생 완료'); return;
    }
    if (act === 'ppe-open-record') { if (id !== 'seal' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'ppe-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'ppe-rec-check') {
      var ci4 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.ppe-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci4] = !S.record.checks[ci4]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.ppe-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'ppe-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.ppe-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.ppe-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'ppe-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'waste' && key && key.indexOf('w:') === 0) {
      var ik = key.slice(2), it = wasteItemOf(ik); if (!it || S.waste.sorted[ik]) return;
      var hit = null;
      for (var bi = 0; bi < WASTE_BINS.length; bi++) {
        var b = WASTE_BINS[bi];
        if (inZone(uv.u, uv.v, WASTE_ZONE[b[0]])) { hit = b[0]; break; }
      }
      if (!hit) { toast('용기 위로 끌어다 놓으세요 — 손상성·격리의료·일반의료·일반 쓰레기', 'info'); return; }
      if (hit !== it[2]) {
        S.waste.wrong[ik] = hit;
        addErr('waste-' + ik, '의료폐기물 오분류 — ' + it[1] + '은(는) ' + binName(it[2]) + '에 버려야 합니다. ' + it[3] + ' (−2)', 'waste-' + ik, 2);
        paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
      }
      S.waste.sorted[ik] = hit; fx('drop');
      toast('분류 ✓ — ' + it[1] + ' → ' + binName(hit), 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
  }
  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'sign' || S.check.sign) return;
      if (inZone(uv.u, uv.v, POS.doorZone)) { S.check.sign = true; fx('drop'); toast('격리 안내 표지판 부착 ✓ — 격리실 문 위 · ' + S.isoType + ' 안내', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('격리실 문(점선 구역) 위로 끌어다 부착하세요', 'info');
      return;
    }
    if (id === 'don') {
      var d = S.don; if (DON_ORDER.indexOf(k) < 0 || d.seq.indexOf(k) >= 0) return;
      if (!inZone(uv.u, uv.v, donZoneOf(k))) { toast(donZoneGuide(k), 'info'); return; }
      var exp = DON_ORDER[d.seq.length];
      if (k !== exp) {
        addErr('don-order', '보호 장구 착용 순서 위반 — 가운 → 마스크/호흡기 → 보안경/페이스쉴드 → 장갑 순서를 지켜야 합니다 (−2)', 'don-order', 2);
        return;
      }
      d.seq.push(k); fx('drop');
      toast(donItemName(k) + ' 착용 ✓' + (k === 'mask' ? ' — 이제 마스크 밀착 검사 핫스팟을 누르세요' : k === 'glove' ? ' — 장갑까지 착용 완료' : ''), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'gown') {
      var g = S.gown.steps;
      if (k === 'gownfold') {
        if (g.fold) return;
        if (!inZone(uv.u, uv.v, POS.gFold)) { toast('가운 안쪽 목둘레(점선 구역)로 끌어다 잡아 펼치세요', 'info'); return; }
        g.fold = true; fx('drop'); toast('가운 안쪽 목둘레 잡아 펼치기 ✓ — 멸균면 접촉 없음', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'arms') {
        if (g.armhole) return;
        if (!g.fold) { toast('먼저 가운 안쪽을 잡아 펼치세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.gArm)) { toast('소매 구멍(점선 구역)으로 끌어다 양팔을 넣으세요', 'info'); return; }
        g.armhole = true; fx('drop'); toast('양팔을 소매 구멍에 넣기 ✓ — 손이 소매 밖으로 나오지 않게', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'gloves') {
      var gl = S.gloves;
      if (k === 'gloveR') {
        if (gl.placed.gloveR) return;
        if (!inZone(uv.u, uv.v, POS.glR)) { toast('오른손 장갑은 오른손 소매 끝(점선 구역)으로 끌어올리세요', 'info'); return; }
        gl.placed.gloveR = true; fx('drop'); toast('오른손 장갑 끌어올리기 ✓ — 소매 끝을 뒤집어씌우듯 착용', 'ok');
      } else if (k === 'gloveL') {
        if (gl.placed.gloveL) return;
        if (!inZone(uv.u, uv.v, POS.glL)) { toast('왼손 장갑은 왼손 소매 끝(점선 구역)으로 끌어올리세요', 'info'); return; }
        gl.placed.gloveL = true; fx('drop'); toast('왼손 장갑 끌어올리기 ✓ — 소매 끝을 뒤집어씌우듯 착용', 'ok');
      } else return;
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'contam') {
      var ct = S.contamSt;
      if (k === 'contamItem') {
        if (ct.removed || ct.act !== 'ok') return;
        if (!inZone(uv.u, uv.v, POS.cBin)) { toast('오염된 보호 장구는 격리의료폐기물 용기(점선 구역)로 끌어다 버리세요', 'info'); return; }
        ct.removed = true; fx('drop'); toast('오염된 보호 장구 폐기 ✓ — 격리의료폐기물 용기 · 이제 손소독제 6단계 손위생', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'newPPE') {
        if (ct.replaced || !ct.removed || !ct.hyg) return;
        var sp = spotPos(ct.spot);
        var zz = { x: sp.x, y: sp.y, rx: 0.085, ry: 0.085 };
        if (!inZone(uv.u, uv.v, zz)) { toast('새 보호 장구는 오염 부위(' + spotName(ct.spot) + ', 점선 구역)로 끌어다 교체 착용하세요', 'info'); return; }
        ct.replaced = true; ct.resolved = true; fx('snap'); toast('새 보호 장구 교체 착용 ✓ — 격리실 주의사항을 확인하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'doff') {
      var df = S.doff, keys = ['glove', 'eye', 'gown', 'mask'];
      if (keys.indexOf(k) < 0 || df.seq.indexOf(k) >= 0) return;
      if (!inZone(uv.u, uv.v, POS.dfBin)) { toast('보호 장구는 격리의료폐기물 용기(점선 구역)로 끌어다 버리세요', 'info'); return; }
      var dexp = DOFF_ORDER[df.seq.length];
      if (k !== dexp) {
        df.wrong[k] = true;
        addErr('doff-order-' + k, '보호 장구 탈의 순서 위반 — 장갑 → 보안경/고글 → 가운 → 마스크 순서로 벗어야 합니다 (−2)', 'doff-order-' + k, 2);
        return;
      }
      df.seq.push(k); fx('drop');
      toast(DOFF_NAME[k] + ' 벗기 ✓' + (k === 'glove' ? ' — 겉→안 말아 벗겨 격리의료폐기물 용기에' : k === 'mask' ? ' — 끈만 잡고 앞면 접촉 없이!' : ''), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'seal') {
      var sl = S.seal;
      if (k === 'lid') {
        if (sl.lid) return;
        if (!sl.lvlOk) { toast('먼저 채움 눈금을 3/4(75%) 지점에 맞춰 확인하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.wSharp)) { toast('밀봉 뚜껑은 손상성 용기(점선 구역) 위로 끌어다 덮으세요', 'info'); return; }
        sl.lid = true; fx('snap'); toast('손상성 용기 뚜껑 닫고 밀봉 ✓ — 잠금 확인', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'label') {
        if (sl.label) return;
        if (!inZone(uv.u, uv.v, POS.wSharp)) { toast('표시 라벨은 손상성 용기(점선 구역)에 끌어다 붙이세요', 'info'); return; }
        sl.label = true; fx('drop'); toast('표시 라벨 부착 ✓ — 발생자·일시·폐기물 종류', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function hygSum() {
    var hl = S.hygList;
    return { main: hl.main.count, d1: hl.d1.count, d2: hl.d2.count, d3: hl.d3.count, fin: hl.fin.count };
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, d = S.don, g = S.gown, gl = S.gloves, ct = S.contamSt, df = S.doff, ws = S.waste, sl = S.seal;
    return {
      engine: 'ppesim2', version: VERSION, id: 15, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, emr: S.emr, rxText: S.rxText, records: S.record.note,
      isoType: S.isoType, isoKey: S.isoKey, maskType: S.maskType, contam: S.contam,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, key: S._hygKey || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { isoPick: c.isoPick, isoOk: !!c.isoOk, sign: !!c.sign, preg: Object.assign({}, c.preg), ready: checkReady() },
      don: { seq: d.seq.slice(), maskFit: !!d.maskFit, ready: donReady() },
      gown: { steps: Object.assign({}, g.steps), ready: gownReady() },
      gloves: { placed: Object.assign({}, gl.placed), fit: !!gl.fit, field: !!gl.field, ready: glovesReady() },
      contamSt: { found: !!ct.found, spot: ct.spot || '', act: ct.act || '', removed: !!ct.removed, hyg: !!ct.hyg, replaced: !!ct.replaced, resolved: !!ct.resolved, caut: Object.assign({}, ct.caut), ready: contamReady() },
      doff: { seq: df.seq.slice(), wrong: Object.keys(df.wrong || {}), ready: doffReady() },
      hygSt: { d1: S.hygList.d1.count > 0, d2: S.hygList.d2.count > 0, d3: S.hygList.d3.count > 0, soap30: Math.round((S.hygT || 0) * 100) / 100, soap30Done: soapDone(), ready: hygStepReady() },
      waste: { sorted: Object.assign({}, ws.sorted), wrong: Object.keys(ws.wrong || {}), ready: wasteReady() },
      seal: { lvl: sl.lvl, lvlOk: !!sl.lvlOk, lid: !!sl.lid, label: !!sl.label, newbin: !!sl.newbin, fin: S.hygList.fin.count > 0, ready: sealReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { isoPick: S.isoType, isoOk: true, sign: true, preg: { jewel: true, nail: true, wound: true } }; }
  function donFull() { return { seq: DON_ORDER.slice(), maskFit: true }; }
  function gownFull() { return { steps: { fold: true, armhole: true, back: true, waist: true } }; }
  function glovesFull() { return { placed: { gloveR: true, gloveL: true }, fit: true, field: true }; }
  function contamFull() { return { found: true, spot: CONTAM_INFO[S.contam].spot, act: 'ok', removed: true, hyg: true, replaced: true, resolved: true, caut: { door: true, tool: true, sign: true } }; }
  function doffFull() { return { seq: DOFF_ORDER.slice(), wrong: {} }; }
  function wasteFull() { var o = {}; WASTE_ITEMS.forEach(function (w) { o[w[0]] = w[2]; }); return { sorted: o, wrong: {} }; }
  function sealFull() { return { lvl: FILL_TARGET, lvlSet: true, lvlOk: true, lid: true, label: true, newbin: true }; }

  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null;
    S.hygList = newHygList(); S.hygT = 0;
    S.check = newCheck(); S.don = newDon(); S.gown = newGown(); S.gloves = newGloves(); S.contamSt = newContam();
    S.doff = newDoff(); S.waste = newWaste(); S.seal = newSeal(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.hygList.main.count = 1; S.check = checkFull(); }
    if (i >= 3) { S.don = donFull(); }
    if (i >= 4) { S.gown = gownFull(); }
    if (i >= 5) { S.gloves = glovesFull(); }
    if (i >= 6) { S.contamSt = contamFull(); }
    if (i >= 7) { S.doff = doffFull(); }
    if (i >= 8) { S.hygList.d1.count = 1; S.hygList.d2.count = 1; S.hygList.d3.count = 1; S.hygT = SOAP_HOLD; }
    if (i >= 9) { S.waste = wasteFull(); }
    if (i >= 10) { S.seal = sealFull(); S.hygList.fin.count = 1; }
    paintAll();
  }

  window.NS_PPESIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 15; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      refresh: function () { paintAll(); },
      open: function (key, method) { openHyg(key || 'main', method || 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.d1.count = Math.max(1, S.hygList.d1.count); S.hygList.d2.count = Math.max(1, S.hygList.d2.count); S.hygList.d3.count = Math.max(1, S.hygList.d3.count); S.hygList.fin.count = 1; S.hygT = SOAP_HOLD;
        S.check = checkFull(); S.don = donFull(); S.gown = gownFull(); S.gloves = glovesFull(); S.contamSt = contamFull();
        S.doff = doffFull(); S.waste = wasteFull(); S.seal = sealFull(); S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
