/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.29.0 — 15번 보호 장구 착용 및 폐기물관리 「2D 벡터 황금 엔진」(NS_PPESIM)
   ─ 01~14번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 멸균 가운·멸균 장갑·수술용 마스크·N95 호흡기·보안경·페이스쉴드·모자·격리용 가운·손소독제·격리의료폐기물·손상성·일반의료폐기물·일반쓰레기통·간호기록지 + 함정: 찢어진·젖은 가운·일반 비닐봉투(바늘 폐기)·면 마스크·사용한 장갑)
      → 2) 손위생(파란 원 6단계) + 격리 주의 유형 확인(표준·접촉·비말·공기) + 장신구/시계 점검
      → 3) 보호 장구 착용 순서(Donning) — 손위생 → 가운 → 마스크/호흡기(밀착 검사!) → 보안경/페이스쉴드 → 장갑
      → 4) 멸균 가운 착용 — 안쪽(목둘레 아래 5~7cm)만 잡기 · 가운 바깥쪽(멸균면) 맨손 접촉 −2 · 등/허리끈 보조 요청
      → 5) 폐쇄식 장갑 착용(Closed gloving) — 소매 안에서 착용 · 맨손이 장갑 바깥면 접촉 −2 · 멸균 구역(허리~어깨 앞쪽) 유지
      → 6) 오염 시 대처 · 격리실 주의 — 케이스별 가운 젖음·장갑 찢어짐·N95 밀착 해제·혈액 튐 분기 → 즉시 교체/재착용 (그대로 진행 −2)
      → 7) 보호 장구 탈의 순서(Doffing) — 장갑(겉→안 말아 벗기) → 손위생 → 가운(안쪽으로 말아 벗기, 겉면 접촉 금지) → 보안경/고글 → 마스크(끈만 잡기!) → 손위생
      → 8) 중간/단계별 손위생 확인 — 장갑 벗은 뒤 · 전부 벗은 뒤(방 안 손소독제) · 방 밖 물과 비누
      → 9) 의료폐기물 분류 실습 — 손상성(주사바늘·메스·유리앰플, 리캐핑 금지!) · 격리의료폐기물(혈액·체액 거즈·장갑·격리 환자 가운·마스크) · 일반 쓰레기(겉포장·종이) (오분류·리캐핑 −2)
      → 10) 폐기물 용기 밀봉 기준(3/4·75~80% 이하 확인!) · 마무리 손위생 (넘친 용기 방치 −2)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·격리 유형·착용 보호장구·폐기물 분류·오염 사고 유무·scrollTop 보존) → 성적표
   ─ 모든 선택자 .ppe-root 하위 스코프 격리 · html[data-ppesim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.29.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·격리 주의 유형·장신구 점검' },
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
  /* 오염 사고 분기 (케이스별) */
  var CONTAM_MAP = {
    'iso-tb': 'mask',
    'iso-shingles': 'blood', 'iso-postop-mrsa': 'blood', 'isolation-contact': 'blood',
    'iso-cdiff': 'gown', 'iso-mrsa': 'gown', 'iso-vre-icu': 'gown',
    'iso-scabies': 'glove', 'iso-peds-rsv': 'glove', 'isolation-droplet': 'glove'
  };
  var CONTAM_INFO = {
    gown: {
      title: '가운 젖음', banner: '환자의 소변·체액이 가운 앞쪽에 묻어 축축하게 젖었습니다.',
      q: '가운이 젖었을 때 가장 적절한 대처는?',
      ok: '즉시 격리실을 나와 손위생 → 가운(과 필요 시 장갑)을 새 제품으로 교체한다',
      wrong: ['축축하지만 젖은 부위만 닦고 그대로 간호를 계속한다', '방수 앞치마를 가운 위에 덧대고 계속 진행한다'],
      note: '젖은 가운은 액체 투과 장벽이 무너져 교체해야 합니다.'
    },
    glove: {
      title: '장갑 찢어짐', banner: '간호 중 장갑 손가락 끝이 찢어져 맨손이 드러났습니다.',
      q: '장갑이 찢어졌을 때 가장 적절한 대처는?',
      ok: '즉시 격리실을 나와 손위생 → 새 멸균장갑으로 교체한다',
      wrong: ['손가락에 반창고를 감고 그대로 간호를 계속한다', '찢어진 부위만 겹장갑으로 덧대어 계속한다'],
      note: '찢어진 장갑은 교체 전 손위생이 먼저입니다.'
    },
    mask: {
      title: 'N95 밀착 해제', banner: '고개를 숙이자 N95 마스크가 흘러내려 콧마루와 틈이 생긴 것 같습니다(공기 새는 느낌).',
      q: 'N95 밀착이 풀렸을 때 가장 적절한 대처는?',
      ok: '즉시 격리실을 나와 손위생 → N95를 다시 쓰고 양손으로 밀착 검사(숨 내쉬어 공기 새는지 확인)를 다시 한다',
      wrong: ['마스크를 턱 아래로 내렸다가 다시 올리고 그대로 간호를 계속한다', '손으로 마스크 앞면을 눌러 다시 밀어 올리고 그대로 계속한다'],
      note: '오염된 마스크 앞면은 만지지 말고, 격리실을 나와 밀착 검사를 다시 합니다.'
    },
    blood: {
      title: '혈액 튐', banner: '배액관을 다루던 중 혈액이 보안경 옆 얼굴과 가운 소매에 튀었습니다.',
      q: '혈액이 보호 장구에 튀었을 때 가장 적절한 대처는?',
      ok: '즉시 멈추고 격리실을 나와 손위생 → 오염된 보안경·가운·장갑을 순서대로 벗어 교체하고 세안한 뒤 새 보호 장구로 다시 착용한다',
      wrong: ['소매를 휴지로 닦고 보안경은 그대로 쓴 채 계속 간호한다', '가운만 벗고 장갑·보안경은 그대로 써서 계속 간호한다'],
      note: '점막·피부 노출 시 즉시 교체하고 보고합니다.'
    }
  };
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
  var PREG_ROWS = [
    ['ring', '① 반지·팔찌·시계·귀걸이 등 장신구 제거 (손목 시계는 이탈 방지 위해 제거)'],
    ['nail', '② 손톱은 짧고 깨끗하게 — 매니큐어·인조네일 없음'],
    ['wound', '③ 손·팔의 상처는 방수 드레싱으로 덮고 피부 질환·면역상태 확인']
  ];
  /* Donning 순서 — 손위생은 2/11에서 완료 */
  var DON_ORDER = ['gown', 'mask', 'eye', 'glove'];
  var DON_ROWS = [
    ['gown', '① 멸균 가운', '가운(또는 격리용 가운)을 안쪽만 잡고 착용'],
    ['mask', '② 마스크 / 호흡기 + 밀착 검사', '공기주의는 N95, 그 외 수술용 마스크 — 금속선 콧마루 밀착'],
    ['eye', '③ 보안경 / 페이스쉴드', '눈·점막 보호 — 마스크 위에 착용'],
    ['glove', '④ 장갑', '폐쇄식 멸균장갑(다음 단계에서 자세히)']
  ];
  var GOWN_STEPS = [
    ['fold', '① 가운 멸균포를 몸에서 먼 바깥쪽부터 차례대로 열어 펼친다'],
    ['armhole', '② 가운 내부 목둘레 아래 5~7cm를 잡아 들어 올려 양손을 소매 구멍(arm hole)에 동시에 넣는다 — 손이 소매 밖으로 나오지 않게'],
    ['backTie', '③ 보조자에게 등 뒤 가운 끈 묶기를 요청한다 (보조자 손은 앞부분 비접촉)'],
    ['waistTie', '④ 몸을 앞으로 살짝 굽혀 허리끈을 보조자에게 건네 등 뒤에서 묶는다 (1회용 가운은 짧은 끈은 착용자가 잡음)']
  ];
  var GOWN_GRIPS = [
    ['inner', '가운 안쪽 — 목둘레 아래 5~7cm 부위', '정답 — 안쪽만 잡기'],
    ['outer', '가운 바깥쪽(멸균면)', '함정 — 맨손 접촉 −2'],
    ['cuff', '가운 소매 끝(손목 밴드)', '함정 — 멸균 구역 밖 −2']
  ];
  var GLOVE_STEPS = [
    ['innerwrap', '① 장갑 속포장을 펼쳐 왼손으로 오른쪽 장갑 손목부분을 집어 올린다 (손은 소매 안)'],
    ['rightLoad', '② 오른쪽 장갑 손목을 가운 소매 끝에 맞추고 엄지 부분은 몸 바깥쪽을 향하게 올린다 (손가락 부분은 팔 쪽)'],
    ['rightPull', '③ 장갑 소매부분을 잡고 가운 소매 끝을 완전히 뒤집어씌우듯 당겨 오른손 장갑을 착용한다'],
    ['leftLoad', '④ 왼쪽 장갑도 같은 방법으로 가운 소매 위에 올린다'],
    ['leftPull', '⑤ 왼손 장갑 소매부분을 잡고 오른손으로 장갑 끝을 잡아 당겨 왼손 장갑을 착용한다']
  ];
  var GLOVE_METHODS = [
    ['closed', '폐쇄식 장갑(Closed gloving) — 양손을 가운 소매 안에 둔 채 소매 끝에 장갑을 올려 뒤집어씌우며 착용', '정답'],
    ['bare', '맨손으로 장갑 바깥면을 잡아 펼쳐 착용', '함정 — 맨손이 장갑 바깥면 접촉 −2'],
    ['outside', '손을 가운 소매 밖으로 빼서 일반 장갑처럼 착용', '함정 — 멸균면 오염 −2']
  ];
  var GLOVE_ZONES = [
    ['front', '허리~어깨 앞쪽만 멸균 구역으로 유지', '정답'],
    ['back', '등 뒤와 어깨 위·목까지 모두 멸균 구역으로 본다', '함정 — 멸균 구역 아님 −2'],
    ['below', '허리 아래·소매 끝도 멸균 구역에 포함한다', '함정 — 멸균 구역 아님 −2']
  ];
  var CONTAM_CAUT = [
    ['door', '① 격리실 문은 열고 나올 때 즉시 닫는다 (공기주의는 음압 유지)'],
    ['tool', '② 격리실 전용 기구(청진기·혈압계)를 사용하고 다른 환자에게 쓰지 않는다'],
    ['sign', '③ 격리 표지·보호 장구 비치·손위생 안내를 확인하고 환자 이동 시 마스크를 씌운다']
  ];
  var DOFF_ROWS = [
    ['glove', '① 장갑 벗기 — 소매 끝을 잡고 손가락 끝 위로 뒤집으며(겉→안) 벗는다',
      [['roll', '한 손 장갑의 소매 끝을 잡고 손가락 끝 위로 뒤집으며 벗어 반대 손 장갑 안에 모아 격리의료폐기물 용기에 버린다', true],
       ['pull', '손목을 잡아당겨 장갑을 그대로(겉면 만지며) 벗는다', false]],
      'doff-glove-wrong', '장갑은 겉→안 말아 벗겨 한쪽 장갑 안에 모아야 합니다 — 겉면 접촉·순서 오류 (−2)'],
    ['hyg1', '② 장갑 벗은 뒤 손위생 — 손소독제로 6단계 손위생', null, '', ''],
    ['gown', '③ 오염 가운 벗기 — 목·허리끈을 풀고 안쪽으로 말아 벗긴다',
      [['inner', '목→등 순서로 끈을 풀고 어깨 안쪽(내면)을 잡아 안쪽으로 말아 벗겨 격리의료폐기물 용기에 넣는다', true],
       ['outer', '가운 바깥쪽(오염면)을 잡아 앞으로 당겨 벗긴다', false]],
      'doff-gown-touch', '오염 가운은 바깥쪽(겉면)을 만지면 안 돼요 — 어깨 안쪽(내면)을 잡고 안쪽으로 말아 벗기기 (−2)'],
    ['eye', '④ 보안경·고글 벗기 — 뒤쪽 밴드를 잡고 앞쪽으로 벗긴다',
      [['back', '뒤쪽 밴드를 잡고 앞쪽(내려가는 방향)으로 벗겨 격리의료폐기물 용기에 넣는다', true],
       ['lens', '앞쪽 렌즈(오염면)를 손으로 잡고 벗는다', false]],
      'doff-eye-wrong', '보안경은 뒤쪽 밴드를 잡고 벗겨 렌즈(오염면) 접촉을 피합니다 (−2)'],
    ['mask', '⑤ 마스크 벗기 — 앞면 접촉 금지, 끈만 잡기!',
      [['string', '고리(끈)만 잡고 앞쪽으로 당겨 벗겨 격리의료폐기물 용기에 버린다', true],
       ['front', '마스크 앞면을 손으로 잡아 벗긴다', false]],
      'doff-mask-front', '마스크 앞면은 오염돼 있어요 — 끈만 잡고 벗겨야 합니다 (−2)'],
    ['hyg2', '⑥ 보호 장구 전부 벗은 뒤 손위생 — 손소독제로 6단계 손위생', null, '', '']
  ];
  var WASTE_BINS = [
    ['sharp', '손상성 전용용기(바늘통)', '주사바늘·메스·유리앰플 — 뚫리지 않는 용기, 리캐핑 금지'],
    ['iso', '격리의료폐기물 용기', '격리 환자에게 사용한 혈액·체액 거즈·장갑·가운·마스크'],
    ['med', '일반 의료폐기물 용기', '비격리 환자의 혈액 오염물 — 이번 격리 간호와는 구분'],
    ['trash', '일반 쓰레기통', '겉포장지·종이 등 비오염 일반 폐기물']
  ];
  var WASTE_ITEMS = [
    ['주사바늘(사용 후)', 'sharp', '손상성 폐기물 — 바늘은 뚜껑을 다시 씌우지(리캐핑) 말고 바로 바늘통에 버립니다'],
    ['메스(수술용 날)', 'sharp', '손상성 폐기물 — 날카로운 기구는 손상성 전용용기(바늘통)'],
    ['유리앰플(깨진 유리)', 'sharp', '손상성 폐기물 — 유리 조각도 뚫리지 않는 손상성 용기'],
    ['혈액 묻은 거즈', 'iso', '격리의료폐기물 — 격리 환자에게 사용한 혈액·체액 오염 거즈'],
    ['체액 묻은 장갑', 'iso', '격리의료폐기물 — 격리 환자에게 사용한 오염 장갑'],
    ['격리 환자용 일회용 가운', 'iso', '격리의료폐기물 — 격리 환자에게 사용한 일회용 가운'],
    ['격리 환자용 마스크', 'iso', '격리의료폐기물 — 격리 환자에게 사용한 마스크'],
    ['겉포장지·종이', 'trash', '일반 쓰레기 — 오염되지 않은 겉포장·종이'],
    ['비오염 포장 비닐', 'trash', '일반 쓰레기 — 오염되지 않은 포장재']
  ];
  var SEAL_ROWS = [
    ['level', '① 용기 적정량 확인 — 3/4(75~80%) 이하일 때 밀봉·교체 (85% 넘은 용기는 즉시 밀봉해 교체)'],
    ['lid', '② 뚜껑을 닫고 잠금(밀봉)'],
    ['label', '③ 격리의료폐기물 표시 라벨 부착 — 발생자·일시·폐기물 종류'],
    ['sharps', '④ 손상성 용기의 뚜껑 닫힘·잠금 상태와 외부 오염 확인'],
    ['newbin', '⑤ 새 용기를 비치·교체하고 손상성 용기는 3/4 찼을 때 교체']
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'gown': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#dff0fb') + o + '/><path d="M24 15 v14" stroke="#7fb4e8" stroke-width="1.8" stroke-dasharray="3 3"/><path d="M14 40 h20" ' + o + '/></svg>';
      case 'isogown': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#fff3c4') + o + '/><path d="M24 15 v14" stroke="#c79a2e" stroke-width="1.8" stroke-dasharray="3 3"/></svg>';
      case 'torn': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#e6eef4') + o + '/><path d="M27 22 l-5 7 l5 5 l-4 7" fill="none" stroke="#d8435f" stroke-width="2.4" stroke-linecap="round"/><circle cx="36" cy="12" r="6" fill="#bfe0f6" stroke="#4f9be0" stroke-width="2"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'usedglove': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#d9d2c8') + o + '/><path d="M12 12 l26 26 M38 12 l-26 26" stroke="#d8435f" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'mask': return '<svg viewBox="0 0 48 48"><path d="M10 16 c9 -4 19 -4 28 0 v14 c-9 6 -19 6 -28 0 z" ' + f('#cfe8fb') + o + '/><path d="M14 21 c6 -2 14 -2 20 0 M14 25 c6 -2 14 -2 20 0" fill="none" stroke="#7fb4e8" stroke-width="1.8" stroke-linecap="round"/><path d="M10 18 l-4 -4 M38 18 l4 -4 M10 28 l-4 4 M38 28 l4 4" fill="none" ' + o + '/></svg>';
      case 'n95': return '<svg viewBox="0 0 48 48"><path d="M12 20 c0 -8 6 -12 12 -12 s12 4 12 12 c0 8 -6 16 -12 18 c-6 -2 -12 -10 -12 -18 z" ' + f('#ffffff') + o + '/><path d="M14 22 c6 4 14 4 20 0" fill="none" stroke="#7fb4e8" stroke-width="2.4"/><path d="M10 16 l-4 -3 M38 16 l4 -3 M9 26 l-4 2 M39 26 l4 2" fill="none" ' + o + '/></svg>';
      case 'clothmask': return '<svg viewBox="0 0 48 48"><path d="M10 16 c9 -4 19 -4 28 0 v14 c-9 6 -19 6 -28 0 z" ' + f('#d7d2a8') + o + '/><path d="M13 13 l22 22 M35 13 l-22 22" stroke="#d8435f" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'goggles': return '<svg viewBox="0 0 48 48"><path d="M8 20 c6 -5 24 -5 32 0 v8 c0 5 -5 7 -10 6 c-3 -1 -6 -4 -6 -6 c0 2 -3 5 -6 6 c-5 1 -10 -1 -10 -6 z" ' + f('#dff0fb') + o + '/><path d="M10 21 c6 -3 12 -3 12 0" fill="none" stroke="#ffffff" stroke-width="2.2"/></svg>';
      case 'faceshield': return '<svg viewBox="0 0 48 48"><path d="M14 8 c10 -3 18 -2 24 2 v26 c-6 4 -16 4 -24 0 z" ' + f('#e8f6fd') + o + '/><path d="M14 12 c-4 6 -4 16 0 22" fill="none" ' + o + '/><path d="M20 14 l10 2" stroke="#9fd0f5" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'cap': return '<svg viewBox="0 0 48 48"><path d="M10 26 c0 -9 6 -15 14 -15 s14 6 14 15 v3 h-28 z" ' + f('#dff0fb') + o + '/><path d="M10 29 h28" ' + o + '/><path d="M20 14 c2 4 6 4 8 0" fill="none" stroke="#7fb4e8" stroke-width="1.8"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'binsharp': return '<svg viewBox="0 0 48 48"><rect x="11" y="16" width="26" height="26" rx="4" ' + f('#fff3c4') + o + '/><rect x="8" y="10" width="32" height="8" rx="3" ' + f('#e05a4f') + o + '/><path d="M24 24 v10 M21 27 l3 -3 l3 3" fill="none" stroke="#b22c46" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case 'biniso': return '<svg viewBox="0 0 48 48"><rect x="11" y="14" width="26" height="28" rx="4" ' + f('#ffe27a') + o + '/><rect x="8" y="8" width="32" height="8" rx="3" ' + f('#f2c94c') + o + '/><circle cx="24" cy="27" r="6" fill="none" stroke="#8a5a00" stroke-width="2.2"/><circle cx="24" cy="27" r="2" fill="#8a5a00"/></svg>';
      case 'binmed': return '<svg viewBox="0 0 48 48"><rect x="11" y="14" width="26" height="28" rx="4" ' + f('#f6edc4') + o + '/><rect x="8" y="8" width="32" height="8" rx="3" ' + f('#e8d98f') + o + '/><path d="M17 27 h14 M17 32 h10" stroke="#8a7a3a" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'bintrash': return '<svg viewBox="0 0 48 48"><path d="M13 16 h22 l-2 26 h-18 z" ' + f('#e3e8ec') + o + '/><rect x="10" y="10" width="28" height="7" rx="3" ' + f('#b9c4cc') + o + '/><path d="M20 22 v14 M28 22 v14" stroke="#7a8b96" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'plastic': return '<svg viewBox="0 0 48 48"><path d="M14 14 c0 -4 4 -6 10 -6 s10 2 10 6 v22 c0 5 -4 8 -10 8 s-10 -3 -10 -8 z" ' + f('#e9f2f7') + o + '/><path d="M19 14 c0 -4 2 -6 5 -6 s5 2 5 6" fill="none" ' + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'checklist': return '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="33" rx="4" ' + f('#ffffff') + o + '/><rect x="18" y="5" width="12" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M15 18 l2.4 2.4 l4 -4.4 M15 27 l2.4 2.4 l4 -4.4 M15 36 l2.4 2.4 l4 -4.4" fill="none" stroke="#12906c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 19 h8 M24 28 h8 M24 37 h5" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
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

  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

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
  function newCheck() { return { isoPick: '', isoOk: false, preg: { ring: false, nail: false, wound: false } }; }
  function newDon() { return { seq: [], maskActive: false, maskChosen: '', maskFit: false }; }
  function newGown() { return { grip: '', gripOk: false, steps: { fold: false, armhole: false, backTie: false, waistTie: false } }; }
  function newGloves() { return { method: '', methodOk: false, zone: '', zoneOk: false, steps: { innerwrap: false, rightLoad: false, rightPull: false, leftLoad: false, leftPull: false } }; }
  function newContam() { return { act: '', resolved: false, caut: { door: false, tool: false, sign: false } }; }
  function newDoff() { return { seq: [], cur: '', picks: {} }; }
  function newWaste() { return { sel: '', sorted: {}, wrong: {}, recap: false }; }
  function newSeal() { return { rows: { level: false, lid: false, label: false, sharps: false, newbin: false }, overfill: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '손위생(6단계) 후 격리 주의 유형(접촉·비말·공기)을 확인하고 장신구·시계를 제거했다',
      '보호 장구를 올바른 순서로 착용했다 — 가운 → 마스크/호흡기(밀착 검사) → 보안경·페이스쉴드 → 장갑',
      '멸균 가운은 안쪽(목둘레 아래 5~7cm)만 잡아 착용하고 등·허리끈은 보조자에게 부탁해 묶었다 (바깥쪽 멸균면 맨손 접촉 없음)',
      '폐쇄식 장갑(Closed gloving)으로 소매 안에서 착용하고 멸균 구역(허리~어깨 앞쪽)을 유지했다',
      '오염 사고(가운 젖음·장갑 찢어짐·N95 밀착 해제·혈액 튐) 시 즉시 교체·재착용하고 격리실 주의사항을 지켰다',
      '보호 장구 탈의 순서(장갑 → 손위생 → 가운 → 보안경 → 마스크 → 손위생)를 지키고 겉면·마스크 앞면 접촉 없이 벗었다',
      '의료폐기물을 분류했다 — 손상성(바늘·메스·유리앰플, 리캐핑 금지) · 격리의료폐기물(혈액·체액 거즈·장갑·격리 환자 가운·마스크) · 일반 쓰레기(겉포장·종이)',
      '폐기물 용기 밀봉 기준(3/4·75~80% 이하)을 확인하고 뚜껑·라벨·새 용기 교체를 시행했다',
      '간호기록지에 격리 유형·착용 보호장구·폐기물 분류·오염 사고 유무를 기록하고 마무리 손위생을 시행했다'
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
      hygList: { main: newHyg(), d1: newHyg(), d2: newHyg(), d3: newHyg(), fin: newHyg() },
      check: newCheck(), don: newDon(), gown: newGown(), gloves: newGloves(), contamSt: newContam(),
      doff: newDoff(), waste: newWaste(), seal: newSeal(), record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
  }
  function hygNeedAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0 ? '' : 'main';
    if (id === 'hygstep') return S.hygList.d3.count > 0 ? '' : 'd3';
    if (id === 'seal') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'hygstep') return S.hygList.d3.count > 0;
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
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (!c.isoOk) return '격리 주의 유형을 확인하세요 — 표준·접촉·비말·공기 중 이 대상자에게 맞는 주의 유형은?';
      var missP = PREG_ROWS.filter(function (r) { return !c.preg[r[0]]; });
      if (missP.length) return '장신구·시계·손톱·상처 점검 ' + (3 - missP.length) + '/3 — ' + missP.map(function (r) { return r[1].replace(/^[①-③]\s*/, '').split(' — ')[0].split(' (')[0]; }).join(' · ');
      return '손위생·격리 주의 유형·장신구 점검 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'don') {
      var d = S.don, exp = DON_ORDER[d.seq.length];
      if (exp === 'mask' && d.maskActive && !d.maskFit) {
        if (!d.maskChosen) return '마스크 종류를 고르세요 — ' + (S.maskType === 'n95' ? '공기주의는 N95 호흡기!' : '비말 차단을 위해 수술용 마스크를 착용합니다.');
        return '마스크 밀착 검사를 시행하세요 — 코 금속선을 콧마루에 눌러 밀착!' + (S.maskType === 'n95' ? ' (N95: 양손으로 막고 숨을 내쉬어 공기 새는지 확인)' : '');
      }
      if (exp) return '보호 장구 착용 순서 ' + d.seq.length + '/4 — 다음 차례: ' + DON_ROWS.filter(function (r) { return r[0] === exp; })[0][1] + ' (손위생 → 가운 → 마스크/호흡기 → 보안경 → 장갑).';
      return '보호 장구 착용 순서 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'gown') {
      var g = S.gown;
      if (!g.gripOk) return '가운을 어디를 잡고 들어 올릴까요? — 안쪽(목둘레 아래 5~7cm)만 잡아야 합니다 (바깥쪽 멸균면 맨손 접촉 −2!).';
      var missG = GOWN_STEPS.filter(function (r) { return !g.steps[r[0]]; });
      if (missG.length) return '멸균 가운 착용 ' + (4 - missG.length) + '/4 — ' + missG[0][1].replace(/^[①-④]\s*/, '');
      return '멸균 가운 착용 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'gloves') {
      var gl = S.gloves;
      if (!gl.methodOk) return '장갑 착용 방법을 고르세요 — 가운 소매 안에서 착용하는 폐쇄식 장갑(Closed gloving)! 맨손이 장갑 바깥면 접촉 −2!';
      var missGl = GLOVE_STEPS.filter(function (r) { return !gl.steps[r[0]]; });
      if (missGl.length) return '폐쇄식 장갑 착용 ' + (5 - missGl.length) + '/5 — ' + missGl[0][1].replace(/^[①-⑤]\s*/, '');
      if (!gl.zoneOk) return '멸균 구역을 확인하세요 — 허리~어깨 앞쪽만 멸균 구역입니다!';
      return '폐쇄식 장갑 착용 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'contam') {
      var ct = S.contamSt, ci = CONTAM_INFO[S.contam];
      if (!ct.resolved) return '⚠ ' + ci.title + ': ' + ci.banner + ' — ' + ci.q;
      var missC = CONTAM_CAUT.filter(function (r) { return !ct.caut[r[0]]; });
      if (missC.length) return '격리실 주의 ' + (3 - missC.length) + '/3 — ' + missC[0][1].replace(/^[①-③]\s*/, '');
      return '오염 대처·격리실 주의 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'doff') {
      var df = S.doff;
      if (df.cur) {
        var row = DOFF_ROWS.filter(function (r) { return r[0] === df.cur; })[0];
        return '탈의 방법 선택 — ' + row[1].replace(/^[①-⑥]\s*/, '') + ' (아래 방법 중 올바른 것 — 겉면 접촉 금지!)';
      }
      if (df.seq.length < 6) {
        var nk = DOFF_ROWS[df.seq.length];
        if (nk[0] === 'hyg1') return '다음: ② 장갑 벗은 뒤 손위생 — [손위생 시행 →]를 누르세요 (손소독제 6단계).';
        if (nk[0] === 'hyg2') return '다음: ⑥ 보호 장구 전부 벗은 뒤 손위생 — [손위생 시행 →]를 누르세요 (손소독제 6단계).';
        return '보호 장구 탈의 순서 ' + df.seq.length + '/6 — 다음: ' + nk[1].replace(/^[①-⑥]\s*/, '').split(' — ')[0] + ' (장갑 → 손위생 → 가운 → 보안경 → 마스크 → 손위생).';
      }
      return '보호 장구 탈의 순서 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'hygstep') {
      var hl = S.hygList;
      if (hl.d1.count < 1) return '① 장갑 벗은 뒤 손소독제 손위생이 필요합니다 — [손소독제 손위생 →].';
      if (hl.d2.count < 1) return '② 보호 장구 전부 벗은 뒤(방 안) 손소독제 손위생이 필요합니다 — [손소독제 손위생 →].';
      if (hl.d3.count < 1) return '③ 방 밖으로 나와 물과 비누로 6단계 손위생을 수행하세요 — [물과 비누 손위생 →]' + (S.isoType === '접촉주의' && S.caseId === 'iso-cdiff' ? ' (C. difficile은 알코올 소독제에 포자가 잘 죽지 않아 비누와 물이 중요!)' : '');
      return '중간·단계별 손위생 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'waste') {
      var ws = S.waste, sN = Object.keys(ws.sorted).length;
      if (sN < WASTE_ITEMS.length) return (ws.sel !== '' ? '분류할 용기를 고르세요 — ' : '폐기물을 눌러 고른 뒤 용기를 누르세요 — ') + '분류 ' + sN + '/' + WASTE_ITEMS.length + '. 바늘은 리캐핑 금지! 손상성·격리의료폐기물·일반 쓰레기 구분!';
      return '의료폐기물 분류 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'seal') {
      var sl = S.seal, missS = SEAL_ROWS.filter(function (r) { return !sl.rows[r[0]]; });
      if (missS.length) return '용기 밀봉 기준 ' + (5 - missS.length) + '/5 — ' + missS[0][1].replace(/^[①-⑤]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — [마무리 손위생 →] (손소독제 6단계).';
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
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ppe-card ppe-rxcard" id="ppe-rxcard">' +
      '<div class="t">📋 격리 간호 처방 · <span class="ppe-rxtp">ISOL</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(S.isoType) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check;
    var h = rxCardHTML() +
      '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-ckcard"><div class="t">🧼 격리 주의 유형 · 장신구 점검</div>' +
      '<div class="ppe-vitsub">손위생(6단계) 후 이 대상자에게 적용할 <b>격리 주의 유형</b>을 고르고, 장신구·시계·손톱·상처를 점검합니다.</div>' +
      '<div class="ppe-vitsub" style="margin-top:3px;">① 격리 주의 유형 — ' + esc(S.patient.dx) + '</div><div class="ppe-optrow ppe-row4">';
    ISO_ROWS.forEach(function (o) {
      var cls = c.isoPick === o[0] ? (c.isoOk ? ' on' : ' bad') : '';
      h += '<button type="button" class="ppe-optbtn' + cls + '" data-act="ppe-iso" data-k="' + esc(o[0]) + '"><b>' + esc(o[0]) + '</b><small>' + esc(o[1].split(' — ')[0]) + '</small></button>';
    });
    h += '</div>';
    if (c.isoOk) h += '<div class="ppe-tuberes ok"><span>격리 유형 ✓</span><b>' + esc(ISO_INFO[c.isoPick]) + '</b></div>';
    h += '<div class="ppe-vitsub" style="margin-top:4px;">② 장신구·시계·손톱·상처 점검</div>';
    PREG_ROWS.forEach(function (r) {
      h += '<button type="button" class="ppe-lrow' + (c.preg[r[0]] ? ' on' : '') + '" data-act="ppe-preg" data-k="' + r[0] + '"><span>' + (c.preg[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<div class="ppe-note">손위생 → 격리 주의 유형 확인(표준·접촉·비말·공기) → 장신구·시계·손톱·상처 점검 — 잘못된 격리 유형 선택은 −2!</div></div>';
    return h;
  }
  function donCardHTML() {
    var d = S.don;
    var h = '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-dncard"><div class="t">🧥 보호 장구 착용 순서 (Donning)</div>' +
      '<div class="ppe-vitsub">손위생 ✓ → <b>가운 → 마스크/호흡기(밀착 검사!) → 보안경/페이스쉴드 → 장갑</b> 순서로 누르세요. 순서 위반 −2!</div>';
    DON_ROWS.forEach(function (r) {
      var done = d.seq.indexOf(r[0]) >= 0;
      var active = !done && d.seq.length === DON_ORDER.indexOf(r[0]);
      h += '<button type="button" class="ppe-lrow' + (done ? ' on' : active ? ' now' : '') + '" data-act="ppe-don" data-k="' + r[0] + '"><span>' + (done ? '✓ ' : (d.seq.length + 1) + '. ') + esc(r[1]) + ' — <small>' + esc(r[2]) + '</small></span></button>';
      if (r[0] === 'mask' && active && !done) {
        h += '<div class="ppe-subbox"><div class="ppe-vitsub">마스크 종류 — ' + (S.isoType === '공기주의' ? '공기주의는 N95 호흡기(밀착 검사 필수)!' : '비말 차단 — 수술용 마스크') + '</div><div class="ppe-optrow ppe-row2">' +
          '<button type="button" class="ppe-optbtn' + (d.maskChosen === 'surgical' ? (S.maskType === 'surgical' ? ' on' : ' bad') : '') + '" data-act="ppe-mask" data-k="surgical"><b>수술용 마스크</b><small>비말 차단 · 금속선 콧마루 밀착</small></button>' +
          '<button type="button" class="ppe-optbtn' + (d.maskChosen === 'n95' ? (S.maskType === 'n95' ? ' on' : ' bad') : '') + '" data-act="ppe-mask" data-k="n95"><b>N95 호흡기</b><small>공기주의 · 밀착 검사 필수</small></button></div>' +
          '<button type="button" class="ppe-cta ppe-cardbtn" data-act="ppe-fit">' + (d.maskFit ? '밀착 검사 완료 ✓' : (S.maskType === 'n95' ? '코 금속선 눌러 밀착 + 양손 막고 숨 내쉬어 밀착 검사 →' : '코 금속선을 콧마루에 눌러 밀착 →')) + '</button></div>';
      }
    });
    h += '<div class="ppe-note">손위생 → 가운 → 마스크/호흡기(밀착 검사!) → 보안경/페이스쉴드 → 장갑 — 순서 위반·마스크 미밀착 −2!</div></div>';
    return h;
  }
  function gownCardHTML() {
    var g = S.gown;
    var h = '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-gwcard"><div class="t">🥼 멸균 가운 착용 — 안쪽만 잡기!</div>' +
      '<div class="ppe-vitsub">① 가운을 어디를 잡고 들어 올릴까요? — 바깥쪽(멸균면)을 맨손으로 만지면 −2!</div><div class="ppe-optrow ppe-row3">';
    GOWN_GRIPS.forEach(function (o) {
      var cls = g.grip === o[0] ? (g.gripOk ? ' on' : ' bad') : '';
      h += '<button type="button" class="ppe-optbtn' + cls + '" data-act="ppe-gown-grip" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>';
    });
    h += '</div><div class="ppe-vitsub" style="margin-top:4px;">② 멸균 가운 착용 단계</div>';
    GOWN_STEPS.forEach(function (r) {
      h += '<button type="button" class="ppe-lrow' + (g.steps[r[0]] ? ' on' : '') + '" data-act="ppe-gown-step" data-k="' + r[0] + '"><span>' + (g.steps[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<div class="ppe-note">가운 바깥쪽(멸균면) 맨손 접촉 −2 · 허리끈은 몸을 앞으로 굽혀 보조자에게 건네 뒤 묶기 · 1회용 가운은 짧은 끈은 착용자가, 긴 끈은 보조자에게!</div></div>';
    return h;
  }
  function glovesCardHTML() {
    var gl = S.gloves;
    var h = '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-glvcard"><div class="t">🧤 폐쇄식 장갑 착용 (Closed gloving)</div>' +
      '<div class="ppe-vitsub">① 장갑 착용 방법 — 양손을 가운 소매 안에 둔 채로 착용해야 합니다!</div><div class="ppe-optrow">';
    GLOVE_METHODS.forEach(function (o) {
      var cls = gl.method === o[0] ? (gl.methodOk ? ' on' : ' bad') : '';
      h += '<button type="button" class="ppe-optbtn' + cls + '" data-act="ppe-glove-method" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>';
    });
    h += '</div><div class="ppe-vitsub" style="margin-top:4px;">② 폐쇄식 멸균장갑 착용 순서</div>';
    GLOVE_STEPS.forEach(function (r) {
      h += '<button type="button" class="ppe-lrow' + (gl.steps[r[0]] ? ' on' : '') + '" data-act="ppe-glove-step" data-k="' + r[0] + '"><span>' + (gl.steps[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<div class="ppe-vitsub" style="margin-top:4px;">③ 멸균 구역 유지 — 어디까지가 멸균 구역일까요?</div><div class="ppe-optrow ppe-row3">';
    GLOVE_ZONES.forEach(function (o) {
      var cls = gl.zone === o[0] ? (gl.zoneOk ? ' on' : ' bad') : '';
      h += '<button type="button" class="ppe-optbtn' + cls + '" data-act="ppe-glove-zone" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>';
    });
    h += '</div><div class="ppe-note">맨손이 장갑 바깥면 접촉 −2 · 손을 소매 밖으로 빼면 멸균면 오염 −2 · 멸균 구역은 허리~어깨 앞쪽만!</div></div>';
    return h;
  }
  function contamCardHTML() {
    var ct = S.contamSt, ci = CONTAM_INFO[S.contam];
    var h = '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-ctcard"><div class="t">⚠️ 오염 시 대처 — ' + esc(ci.title) + '</div>' +
      '<div class="ppe-vitsub">상황: ' + esc(ci.banner) + '</div>' +
      '<div class="ppe-vitsub" style="margin-top:3px;">' + esc(ci.q) + '</div><div class="ppe-optrow">' +
      '<button type="button" class="ppe-optbtn' + (ct.resolved && ct.act === 'ok' ? ' on' : '') + '" data-act="ppe-contam-act" data-k="ok"><b>' + esc(ci.ok) + '</b><small>정답 — 즉시 교체/재착용</small></button>' +
      '<button type="button" class="ppe-optbtn' + (ct.act === 'bad0' ? ' bad' : '') + '" data-act="ppe-contam-act" data-k="bad0"><b>' + esc(ci.wrong[0]) + '</b><small>함정 — 그대로 진행 −2</small></button>' +
      '<button type="button" class="ppe-optbtn' + (ct.act === 'bad1' ? ' bad' : '') + '" data-act="ppe-contam-act" data-k="bad1"><b>' + esc(ci.wrong[1]) + '</b><small>함정 — 그대로 진행 −2</small></button>' +
      '</div>';
    if (ct.resolved) {
      h += '<div class="ppe-tuberes ok"><span>대처 완료</span><b>' + esc(ci.note) + '</b></div><div class="ppe-vitsub" style="margin-top:3px;">격리실 주의</div>';
      CONTAM_CAUT.forEach(function (r) {
        h += '<button type="button" class="ppe-lrow' + (ct.caut[r[0]] ? ' on' : '') + '" data-act="ppe-contam-caut" data-k="' + r[0] + '"><span>' + (ct.caut[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
      });
    }
    h += '<div class="ppe-note">오염(가운 젖음·장갑 찢어짐·N95 밀착 해제·혈액 튐) 시 즉시 격리실을 나와 손위생 후 교체·재착용 — 그대로 진행 −2!</div></div>';
    return h;
  }
  function doffCardHTML() {
    var df = S.doff, expKey = DOFF_ROWS[df.seq.length] ? DOFF_ROWS[df.seq.length][0] : '';
    var h = '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-dfcard"><div class="t">🧤 보호 장구 탈의 순서 (Doffing)</div>' +
      '<div class="ppe-vitsub">오염 확산 방지! <b>장갑(겉→안 말아 벗기) → 손위생 → 가운(안쪽으로 말아 벗기) → 보안경/고글 → 마스크(끈만!) → 손위생</b> 순서로 누르세요. 순서 위반 −2!</div>';
    DOFF_ROWS.forEach(function (r, idx) {
      var done = idx < df.seq.length;
      var active = idx === df.seq.length;
      var lbl = done ? '✓ ' : (idx + 1) + '. ';
      if (r[0] === 'hyg1' || r[0] === 'hyg2') {
        var hy = S.hygList[r[0] === 'hyg1' ? 'd1' : 'd2'];
        h += '<button type="button" class="ppe-lrow' + (done ? ' on' : active ? ' now' : '') + '" data-act="ppe-doff-row" data-k="' + r[0] + '"><span>' + lbl + esc(r[1]) + ' — <small>' + (hy.count > 0 ? '완료 ✓' : (active ? '눌러서 손위생 시행 →' : '손소독제 6단계')) + '</small></span></button>';
      } else {
        h += '<button type="button" class="ppe-lrow' + (done ? ' on' : active ? ' now' : '') + '" data-act="ppe-doff-row" data-k="' + r[0] + '"><span>' + lbl + esc(r[1]) + '</span></button>';
        if (active && df.cur === r[0]) {
          h += '<div class="ppe-subbox"><div class="ppe-optrow">';
          r[2].forEach(function (o) {
            var pk = df.picks[r[0]];
            var cls = pk === o[0] ? (o[2] ? ' on' : ' bad') : '';
            h += '<button type="button" class="ppe-optbtn' + cls + '" data-act="ppe-doff-opt" data-k="' + r[0] + '" data-v="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + (o[2] ? '정답' : '함정') + '</small></button>';
          });
          h += '</div></div>';
        }
      }
    });
    h += '<div class="ppe-note">겉면 접촉·마스크 앞면 접촉 −2 · 탈의 후 손위생 누락 −2! (마스크 앞면은 오염 — 끈만 잡기)</div></div>';
    return h;
  }
  function hygStepCardHTML() {
    var hl = S.hygList;
    function row(key, title, desc, act, btn, done) {
      return '<div class="ppe-hygrow' + (done ? ' on' : '') + '"><div><b>' + (done ? '✓ ' : '○ ') + esc(title) + '</b><small>' + esc(desc) + '</small></div>' +
        (done ? '<span class="done">완료 ✓</span>' : '<button type="button" class="ppe-mini" data-act="' + act + '" data-k="' + key + '">' + esc(btn) + '</button>') + '</div>';
    }
    var h = '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-hgcard"><div class="t">🧼 중간·단계별 손위생 확인</div>' +
      '<div class="ppe-vitsub">손위생은 보호 장구 착용·탈의의 일부입니다. 세 시점을 모두 수행해야 합니다.</div>' +
      row('d1', '① 장갑 벗은 뒤 손소독제 손위생', '가운·얼굴을 만지기 전 교차오염 차단', 'ppe-hyg8', '손소독제 →', hl.d1.count > 0) +
      row('d2', '② 보호 장구 전부 벗은 뒤(방 안) 손소독제 손위생', '격리실을 나오기 전 오염 제거', 'ppe-hyg8', '손소독제 →', hl.d2.count > 0) +
      row('d3', '③ 방 밖으로 나와 물과 비누로 6단계 손위생', '흐르는 물과 비누로 마무리 — ' + (S.caseId === 'iso-cdiff' ? 'C. difficile 포자는 알코올이 잘 안 들어 비누와 물이 필수!' : '손소독제 후에도 방 밖 손위생'), 'ppe-hyg8', '물과 비누 →', hl.d3.count > 0) +
      '<div class="ppe-note">장갑 벗은 뒤·전부 벗은 뒤·방 밖 손위생을 모두 수행 — 하나라도 누락하면 −2!</div></div>';
    return h;
  }
  function wasteCardHTML() {
    var ws = S.waste;
    var h = '<div class="ppe-card ppe-stepcard ppe-wastecard" id="ppe-wscard"><div class="t">♻️ 의료폐기물 분류 실습</div>' +
      '<div class="ppe-vitsub">폐기물을 누르고 담을 용기를 누르세요. 잘못 분류하면 −2!</div>' +
      '<div class="ppe-wlist">';
    WASTE_ITEMS.forEach(function (it, i) {
      var done = !!ws.sorted[i];
      var cls = done ? ' on' : ws.sel === String(i) ? ' now' : '';
      var bin = done ? WASTE_BINS.filter(function (b) { return b[0] === ws.sorted[i]; })[0] : null;
      h += '<button type="button" class="ppe-witem' + cls + '" data-act="ppe-waste-sel" data-k="' + i + '"><span>' + (done ? '✓ ' : '') + esc(it[0]) + '</span><small>' + (done ? esc(bin ? bin[1] : '') : '') + '</small></button>';
    });
    h += '</div>' +
      '<button type="button" class="ppe-dangerbtn ppe-cardbtn" data-act="ppe-recap">주사바늘 뚜껑을 다시 씌운다 (Recapping)</button>' +
      '<div class="ppe-note">손상성(바늘·메스·유리앰플)은 리캐핑 금지·전용용기 · 혈액·체액 거즈·장갑·격리 환자 가운·마스크는 격리의료폐기물 · 겉포장·종이는 일반 쓰레기!</div></div>';
    var chosen = ws.sel !== '' ? WASTE_ITEMS[Number(ws.sel)] : null;
    h += '<div class="ppe-wastebins" id="ppe-wastebins"><div class="ppe-wastebins-hd">' + (chosen ? '🗂 선택: <b>' + esc(chosen[0]) + '</b> — 담을 용기를 누르세요' : '① 폐기물을 먼저 누르세요') + '</div><div class="ppe-wbinrow">';
    WASTE_BINS.forEach(function (b) {
      h += '<button type="button" class="ppe-wbin wb-' + b[0] + '" data-act="ppe-waste-bin" data-k="' + b[0] + '"' + (chosen ? '' : ' disabled') + '><span class="ic">' + ic(kindOf(b[1])) + '</span><b>' + esc(b[1]) + '</b><small>' + esc(b[2]) + '</small></button>';
    });
    h += '</div></div>';
    return h;
  }
  function sealCardHTML() {
    var sl = S.seal;
    var h = '<div class="ppe-card ppe-stepcard ppe-linecard" id="ppe-slcard"><div class="t">🗑️ 폐기물 용기 밀봉 기준 · 마무리 손위생</div>' +
      '<div class="ppe-vitsub">격리의료폐기물 용기 1개가 <b>85%</b> 넘게 차 있고, 손상성 용기도 <b>3/4</b> 가까이 찼습니다. 밀봉 기준을 확인하세요.</div>';
    SEAL_ROWS.forEach(function (r) {
      h += '<button type="button" class="ppe-lrow' + (sl.rows[r[0]] ? ' on' : '') + '" data-act="ppe-seal" data-k="' + r[0] + '"><span>' + (sl.rows[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<button type="button" class="ppe-dangerbtn ppe-cardbtn" data-act="ppe-seal-trap">85% 넘은 용기는 그대로 두고 다음 용기를 옆에 놓는다</button>' +
      '<button type="button" class="ppe-cta ppe-cardbtn" data-act="ppe-fin-hyg">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (손소독제 6단계)') + '</button>' +
      '<div class="ppe-note">용기 적정량은 3/4(75~80%) 이하 — 넘으면 뚜껑 닫고 밀봉·라벨 후 새 용기로 교체! 넘친 용기 방치 −2 · 마무리 손위생 누락 −2!</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="ppe-card ppe-stepcard ppe-recstep" id="ppe-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ppe-vitsub">주호소(c.c), 격리 유형, 착용 보호 장구, 탈의 순서, 손위생, 오염 사고 대처, 의료폐기물 분류, 용기 밀봉을 기록하세요.</div>' +
      '<button type="button" class="ppe-cta ppe-cardbtn" data-act="ppe-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'don' || id === 'gown' || id === 'gloves') return donningScene();
    if (id === 'contam') return suppliesScene();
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
    var id = curStep().id, h = '';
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
      h += checkCardHTML();
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + ' · ' + (S.check.isoOk ? esc(S.check.isoPick) + ' ✓' : '격리 유형 확인 필요') + '</div>';
    } else if (id === 'don') {
      h += donCardHTML();
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">착용 순서 ' + S.don.seq.length + '/4' + (S.don.maskFit ? ' · 마스크 밀착 ✓' : '') + '</div>';
    } else if (id === 'gown') {
      h += gownCardHTML();
      var gN = GOWN_STEPS.filter(function (r) { return S.gown.steps[r[0]]; }).length;
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">' + (S.gown.gripOk ? '안쪽 잡기 ✓' : '가운 잡는 부위 확인') + ' · 가운 ' + gN + '/4</div>';
    } else if (id === 'gloves') {
      h += glovesCardHTML();
      var glN = GLOVE_STEPS.filter(function (r) { return S.gloves.steps[r[0]]; }).length;
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">' + (S.gloves.methodOk ? '폐쇄식 ✓' : '착용 방법 확인') + ' · 장갑 ' + glN + '/5' + (S.gloves.zoneOk ? ' · 멸균 구역 ✓' : '') + '</div>';
    } else if (id === 'contam') {
      h += contamCardHTML();
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">' + (S.contamSt.resolved ? '오염 대처 ✓' : '⚠ ' + esc(CONTAM_INFO[S.contam].title)) + '</div>';
    } else if (id === 'doff') {
      h += doffCardHTML();
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">탈의 순서 ' + S.doff.seq.length + '/6</div>';
    } else if (id === 'hygstep') {
      h += hygStepCardHTML();
      var hyN = [S.hygList.d1.count, S.hygList.d2.count, S.hygList.d3.count].filter(function (x) { return x > 0; }).length;
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">단계별 손위생 ' + hyN + '/3</div>';
    } else if (id === 'waste') {
      h += wasteCardHTML();
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">폐기물 분류 ' + Object.keys(S.waste.sorted).length + '/' + WASTE_ITEMS.length + '</div>';
    } else if (id === 'seal') {
      h += sealCardHTML();
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">밀봉 기준 ' + SEAL_ROWS.filter(function (r) { return S.seal.rows[r[0]]; }).length + '/5' + (S.hygList.fin.count > 0 ? ' · 손위생 ✓' : '') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="ppe-chip ppe-bpchip" style="left:auto;right:2%;top:2%;">보호 장구·폐기물관리 완료 · ' + esc(S.patient.name) + ' (' + esc(S.isoType) + ')</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.ppe-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.ppe-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function paintTray() {
    if (!M) return;
    var id = curStep().id;
    var list = M.refs.trayList; list.innerHTML = '';
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하거나 무대로 끌어다 놓으세요 (함정 주의)';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ppe-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.isoOk && c.preg.ring && c.preg.nail && c.preg.wound; }
  function donReady() { return S.don.seq.length === 4 && S.don.maskFit; }
  function gownReady() { return S.gown.gripOk && GOWN_STEPS.every(function (r) { return S.gown.steps[r[0]]; }); }
  function glovesReady() { return S.gloves.methodOk && GLOVE_STEPS.every(function (r) { return S.gloves.steps[r[0]]; }) && S.gloves.zoneOk; }
  function contamReady() { var c = S.contamSt; return c.resolved && CONTAM_CAUT.every(function (r) { return c.caut[r[0]]; }); }
  function doffReady() { return S.doff.seq.length === 6; }
  function hygStepReady() { var h = S.hygList; return h.d1.count > 0 && h.d2.count > 0 && h.d3.count > 0; }
  function wasteReady() { return Object.keys(S.waste.sorted).length === WASTE_ITEMS.length; }
  function sealReady() { return SEAL_ROWS.every(function (r) { return S.seal.rows[r[0]]; }) && S.hygList.fin.count > 0; }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ppe-cta sub" data-act="ppe-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="ppe-cta" data-act="ppe-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-check-done">확인 완료 →</button>';
    } else if (id === 'don') {
      h = '<button type="button" class="ppe-cta" data-act="ppe-don-done">확인 완료 →</button>';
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
  function updateLive() {}

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    }
    updateLive();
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
    if (S.doff && (key === 'd1' || key === 'd2') && curStep().id === 'doff') {
      var expH = key === 'd1' ? 'hyg1' : 'hyg2';
      if (DOFF_ROWS[S.doff.seq.length] && DOFF_ROWS[S.doff.seq.length][0] === expH) { S.doff.seq.push(expH); S.doff.cur = ''; }
    }
    syncModals(); paintHud(); paintCta(); instRefresh(); paintOverlay();
    var msg = key === 'main' ? '손위생 완료 ✓ (6단계)' : key === 'd3' ? '방 밖 물과 비누 손위생 완료 ✓' : key === 'fin' ? '마무리 손위생 완료 ✓' : '손소독제 손위생 완료 ✓';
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
        '<div class="ppe-emr-row"><span>탈의 순서</span><b>장갑(겉→안 말아 벗기) → (손위생) → 가운(안쪽으로 말아 벗기, 바깥쪽 접촉 금지) → 보안경/고글 → 마스크(끈만 잡기!) → 손위생 → 방 밖 물과 비누</b></div>' +
        '<div class="ppe-emr-row"><span>오염 시 대처</span><b>' + esc(ci.title) + ' — ' + esc(ci.ok) + '</b></div>' +
        '<div class="ppe-emr-row"><span>의료폐기물</span><b>손상성(주사바늘·메스·유리앰플) → 손상성 전용용기(리캐핑 금지!) · 혈액·체액 오염 격리 환자의 거즈·장갑·가운·마스크 → 격리의료폐기물 전용용기 · 겉포장·종이 → 일반 쓰레기</b></div>' +
        '<div class="ppe-emr-row"><span>용기 밀봉</span><b>3/4(75~80%) 이하에서 뚜껑 닫고 밀봉 · 격리의료폐기물 라벨(발생자·일시·종류) · 넘으면 즉시 밀봉·새 용기로 교체</b></div>' +
        '<div class="ppe-emr-row"><span>손위생</span><b>접촉 전 6단계 · 장갑 벗은 뒤 · 보호 장구 전부 벗은 뒤(방 안 손소독제) · 방 밖 물과 비누 · 폐기물 처리 후 마무리</b></div></div>' +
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
          '<div class="ppe-rec-field"><span>탈의 순서(Doffing)</span><b>장갑(겉→안 말아 벗기) → 손소독제 손위생 → 가운(안쪽으로 말아 벗기) → 보안경/고글 → 마스크(끈만 잡기) → 손소독제 손위생 → 방 밖 물과 비누 손위생</b></div>' +
          '<div class="ppe-rec-field"><span>손위생</span><b>접촉 전 6단계 ✓ · 장갑 벗은 뒤 손소독제 ✓ · 보호 장구 전부 벗은 뒤 손소독제 ✓ · 방 밖 물과 비누 ✓ · 폐기물 처리 후 마무리 손소독제 ✓</b></div>' +
          '<div class="ppe-rec-field"><span>오염 사고 대처</span><b>' + esc(contamTextOf()) + '</b></div>' +
          '<div class="ppe-rec-field"><span>의료폐기물 분류</span><b>손상성 전용용기: 주사바늘·메스·유리앰플(리캐핑 금지) · 격리의료폐기물: 혈액 묻은 거즈·체액 묻은 장갑·격리 환자용 가운·마스크 · 일반 쓰레기: 겉포장지·종이·비오염 포장 비닐</b></div>' +
          '<div class="ppe-rec-field"><span>용기 밀봉 기준</span><b>3/4(75~80%) 이하에서 뚜껑 닫고 밀봉 · 격리의료폐기물 라벨(발생자·일시·종류) 부착 · 85% 넘은 용기는 밀봉 후 새 용기로 교체 ✓</b></div>' +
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'don') S.don = newDon();
    if (id === 'gown') S.gown = newGown();
    if (id === 'gloves') S.gloves = newGloves();
    if (id === 'contam') S.contamSt = newContam();
    if (id === 'doff') { S.doff = newDoff(); }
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
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.armed = null;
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
  function toolKind(key) { return 'box'; }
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
    var trIt = t.closest && t.closest('.ppe-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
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
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.kind, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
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
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    S.drag = null;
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
    }
  }
  function correctBinOf(key) { return WASTE_BINS.filter(function (b) { return b[0] === key; })[0]; }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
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
      else if (id === 'hygstep') openHyg(S.hygList.d3.count > 0 ? 'd3' : (S.hygList.d2.count < 1 ? 'd2' : 'd3'), mth === 'soap' ? 'soap' : 'gel');
      else if (id === 'seal') openHyg('fin', mth);
      else if (id === 'doff') { var dnext = DOFF_ROWS[S.doff.seq.length] ? DOFF_ROWS[S.doff.seq.length][0] : ''; if (dnext === 'hyg1') openHyg('d1', 'gel'); else if (dnext === 'hyg2') openHyg('d2', 'gel'); else openHyg('main', mth); }
      else openHyg('main', mth);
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
    /* ── 2/11 손위생·격리 주의 유형·장신구 점검 ── */
    if (act === 'ppe-iso') {
      if (id !== 'check') return;
      var ik = el.getAttribute('data-k'); S.check.isoPick = ik;
      if (ik === S.isoType) { S.check.isoOk = true; fx('tap'); toast('격리 주의 유형 확인 ✓ — ' + ISO_INFO[S.isoType], 'ok'); }
      else { S.check.isoOk = false; addErr('iso-wrong', '격리 주의 유형 오류 — 이 대상자는 ' + S.isoType + ' (' + ISO_INFO[S.isoType].split(' — ')[1] + ') (−2)', 'iso-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-preg') {
      if (id !== 'check') return;
      var pk = el.getAttribute('data-k'); S.check.preg[pk] = !S.check.preg[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '격리실 입실 전 손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (!S.check.isoOk) { addErr('check-iso', '격리 주의 유형 확인 누락 — 이 대상자는 ' + S.isoType + ' (−2)', 'check-iso', 2); return; }
      var missP2 = PREG_ROWS.filter(function (r) { return !S.check.preg[r[0]]; });
      if (missP2.length) { addErr('check-preg', '장신구·시계·손톱·상처 점검 누락 — ' + missP2[0][1].replace(/^[①-③]\s*/, '').split(' (')[0] + ' (−2)', 'check-preg', 2); return; }
      completeStep('손위생·격리 주의 유형·장신구 점검 완료 — ' + S.isoType); return;
    }
    /* ── 3/11 보호 장구 착용 순서(Donning) ── */
    if (act === 'ppe-mask') {
      if (id !== 'don') return;
      var mk = el.getAttribute('data-k'); S.don.maskChosen = mk;
      if (mk === S.maskType) { fx('tap'); toast('마스크 선택 ✓ — ' + (mk === 'n95' ? 'N95 호흡기 — 밀착 검사를 시행하세요' : '수술용 마스크 — 금속선을 콧마루에 밀착'), 'ok'); }
      else { addErr('don-mask-wrong', (mk === 'n95' ? '이 대상자는 비말 차단용 수술용 마스크가 적절합니다' : '공기주의는 N95 호흡기가 필수입니다') + ' (−2)', 'don-mask-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-fit') {
      if (id !== 'don') return;
      if (S.don.maskChosen !== S.maskType) { addErr('don-fit', '마스크 종류를 먼저 올바르게 고른 뒤 밀착 검사를 시행하세요 (−2)', 'don-fit-nochoice', 2); return; }
      S.don.maskFit = true; fx('tap');
      if (S.don.seq.indexOf('mask') < 0) S.don.seq.push('mask');
      toast(S.maskType === 'n95' ? 'N95 밀착 검사 ✓ — 코 금속선 밀착 + 양손으로 막고 숨을 내쉬어 공기 새는 곳 없음' : '마스크 밀착 ✓ — 코·입 완전히 덮고 금속선을 콧마루에 눌러 밀착', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-don') {
      if (id !== 'don') return;
      var dk = el.getAttribute('data-k');
      var exp = DON_ORDER[S.don.seq.length];
      if (dk !== exp) {
        var orderTxt = DON_ORDER.map(function (k) { return DON_ROWS.filter(function (r) { return r[0] === k; })[0][1].replace(/^[①-④]\s*/, ''); }).join(' → ');
        addErr('don-order', '보호 장구 착용 순서 위반 — ' + orderTxt + ' 순서를 지켜야 합니다 (−2)', 'don-order', 2);
        return;
      }
      if (dk === 'mask') { S.don.maskActive = true; fx('tap'); paintOverlay(); paintCta(); instRefresh(); return; }
      S.don.seq.push(dk); fx('tap');
      toast(DON_ROWS.filter(function (r) { return r[0] === dk; })[0][1].replace(/^[①-④]\s*/, '') + ' 착용 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-don-done') {
      if (id !== 'don') return;
      if (S.don.seq.length < 4) { addErr('don-miss', '보호 장구 착용 순서 누락 — 가운 → 마스크/호흡기 → 보안경/페이스쉴드 → 장갑 모두 착용해야 합니다 (−2)', 'don-miss', 2); return; }
      if (!S.don.maskFit) { addErr('don-fit-miss', '마스크 밀착 검사 누락 — 금속선을 콧마루에 눌러 밀착' + (S.maskType === 'n95' ? '(N95는 밀착 검사 필수)' : '') + ' — 미밀착 −2!', 'don-fit-miss', 2); return; }
      completeStep('보호 장구 착용 순서 완료 — ' + (S.maskType === 'n95' ? 'N95 밀착 검사 ✓' : '수술용 마스크 밀착 ✓')); return;
    }
    /* ── 4/11 멸균 가운 착용 ── */
    if (act === 'ppe-gown-grip') {
      if (id !== 'gown') return;
      var gk = el.getAttribute('data-k'); S.gown.grip = gk;
      if (gk === 'inner') { S.gown.gripOk = true; fx('tap'); toast('가운 안쪽(목둘레 아래 5~7cm) 잡기 ✓ — 멸균면 접촉 없음', 'ok'); }
      else { S.gown.gripOk = false; addErr('gown-outer', '가운 바깥쪽(멸균면)을 맨손으로 잡으면 오염 — 안쪽 목둘레 아래 5~7cm 부위만 잡아야 합니다 (−2)', 'gown-outer', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-gown-step') {
      if (id !== 'gown') return;
      var gs = el.getAttribute('data-k'); S.gown.steps[gs] = !S.gown.steps[gs]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-gown-done') {
      if (id !== 'gown') return;
      if (!S.gown.gripOk) { addErr('gown-grip-miss', '멸균 가운 안쪽 잡기 누락 — 바깥쪽(멸균면) 맨손 접촉 −2!', 'gown-grip-miss', 2); return; }
      var missG = GOWN_STEPS.filter(function (r) { return !S.gown.steps[r[0]]; });
      if (missG.length) { addErr('gown-miss', '멸균 가운 착용 단계 누락 — ' + missG[0][1].replace(/^[①-④]\s*/, '').split(' — ')[0] + ' 등 ' + missG.length + '항목 (−2)', 'gown-miss', 2); return; }
      completeStep('멸균 가운 착용 완료 — 안쪽만 잡기 · 등·허리끈 보조 요청'); return;
    }
    /* ── 5/11 폐쇄식 장갑 착용 ── */
    if (act === 'ppe-glove-method') {
      if (id !== 'gloves') return;
      var gm = el.getAttribute('data-k'); S.gloves.method = gm;
      if (gm === 'closed') { S.gloves.methodOk = true; fx('tap'); toast('폐쇄식 장갑(Closed gloving) 선택 ✓ — 양손을 소매 안에 둔 채 착용', 'ok'); }
      else { S.gloves.methodOk = false; addErr('glove-method', gm === 'bare' ? '맨손이 장갑 바깥면 접촉 — 오염! 가운 소매 안에서 폐쇄식으로 착용해야 합니다 (−2)' : '손을 가운 소매 밖으로 빼면 멸균면 오염 — 소매 안에서 폐쇄식으로 착용해야 합니다 (−2)', 'glove-method', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-glove-step') {
      if (id !== 'gloves') return;
      var gls = el.getAttribute('data-k'); S.gloves.steps[gls] = !S.gloves.steps[gls]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-glove-zone') {
      if (id !== 'gloves') return;
      var gz = el.getAttribute('data-k'); S.gloves.zone = gz;
      if (gz === 'front') { S.gloves.zoneOk = true; fx('tap'); toast('멸균 구역 확인 ✓ — 허리~어깨 앞쪽만 멸균 구역', 'ok'); }
      else { S.gloves.zoneOk = false; addErr('glove-zone', '멸균 구역 오류 — 멸균 구역은 허리~어깨 앞쪽만입니다 (등 뒤·목·허리 아래는 비멸균) (−2)', 'glove-zone', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-glove-done') {
      if (id !== 'gloves') return;
      if (!S.gloves.methodOk) { addErr('glove-method-miss', '폐쇄식 장갑 착용법 미선택 — 양손을 소매 안에 둔 폐쇄식 장갑(Closed gloving) (−2)', 'glove-method-miss', 2); return; }
      var missGl = GLOVE_STEPS.filter(function (r) { return !S.gloves.steps[r[0]]; });
      if (missGl.length) { addErr('glove-miss', '폐쇄식 장갑 착용 단계 누락 — ' + missGl[0][1].replace(/^[①-⑤]\s*/, '').split(' — ')[0] + ' 등 ' + missGl.length + '항목 (−2)', 'glove-miss', 2); return; }
      if (!S.gloves.zoneOk) { addErr('glove-zone-miss', '멸균 구역 확인 누락 — 허리~어깨 앞쪽만 멸균 구역 (−2)', 'glove-zone-miss', 2); return; }
      completeStep('폐쇄식 장갑 착용 완료 — 멸균 구역(허리~어깨 앞쪽) 유지'); return;
    }
    /* ── 6/11 오염 시 대처·격리실 주의 ── */
    if (act === 'ppe-contam-act') {
      if (id !== 'contam') return;
      var ca = el.getAttribute('data-k'), ci = CONTAM_INFO[S.contam];
      if (ca === 'ok') { S.contamSt.act = 'ok'; S.contamSt.resolved = true; fx('tap'); toast(ci.title + ' 대처 ✓ — ' + ci.ok, 'ok'); }
      else { S.contamSt.act = ca; S.contamSt.resolved = false; addErr('contam-proceed', ci.title + ' — 그대로 진행하면 오염이 확산됩니다. ' + ci.ok + ' (−2)', 'contam-proceed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-contam-caut') {
      if (id !== 'contam' || !S.contamSt.resolved) return;
      var cc = el.getAttribute('data-k'); S.contamSt.caut[cc] = !S.contamSt.caut[cc]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-contam-done') {
      if (id !== 'contam') return;
      var cci = CONTAM_INFO[S.contam];
      if (!S.contamSt.resolved) { addErr('contam-miss', '오염 사고(' + cci.title + ') 대처 누락 — 즉시 교체·재착용 (−2)', 'contam-miss', 2); return; }
      var missC = CONTAM_CAUT.filter(function (r) { return !S.contamSt.caut[r[0]]; });
      if (missC.length) { addErr('contam-caut', '격리실 주의 누락 — ' + missC[0][1].replace(/^[①-③]\s*/, '').split(' (')[0] + ' (−2)', 'contam-caut', 2); return; }
      completeStep('오염 대처·격리실 주의 완료 — ' + cci.title); return;
    }
    /* ── 7/11 보호 장구 탈의 순서(Doffing) ── */
    if (act === 'ppe-doff-row') {
      if (id !== 'doff') return;
      var drk = el.getAttribute('data-k');
      var didx = -1; DOFF_ROWS.forEach(function (r, k) { if (r[0] === drk) didx = k; });
      if (didx !== S.doff.seq.length) {
        addErr('doff-order', '보호 장구 탈의 순서 위반 — 장갑(겉→안) → 손위생 → 가운(안쪽으로) → 보안경 → 마스크(끈만) → 손위생 순서를 지켜야 합니다 (−2)', 'doff-order', 2);
        return;
      }
      if (drk === 'hyg1') { openHyg('d1', 'gel'); return; }
      if (drk === 'hyg2') { openHyg('d2', 'gel'); return; }
      S.doff.cur = drk; fx('tap'); paintOverlay(); instRefresh(); return;
    }
    if (act === 'ppe-doff-opt') {
      if (id !== 'doff') return;
      var dok = el.getAttribute('data-k'), dv = el.getAttribute('data-v');
      var drow = DOFF_ROWS.filter(function (r) { return r[0] === dok; })[0]; if (!drow || !drow[2] || S.doff.cur !== dok) return;
      var chosen = null; drow[2].forEach(function (o) { if (o[0] === dv) chosen = o; });
      if (!chosen) return;
      S.doff.picks[dok] = dv;
      if (chosen[2]) { S.doff.seq.push(dok); S.doff.cur = ''; fx('tap'); toast(drow[1].replace(/^[①-⑥]\s*/, '').split(' — ')[0] + ' ✓', 'ok'); }
      else { addErr(drow[3], drow[4], drow[3], 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-doff-done') {
      if (id !== 'doff') return;
      if (S.doff.seq.length < 6) {
        var nxtD = DOFF_ROWS[S.doff.seq.length];
        addErr('doff-miss', '보호 장구 탈의 순서 누락 — ' + nxtD[1].replace(/^[①-⑥]\s*/, '').split(' — ')[0] + ' 등 ' + (6 - S.doff.seq.length) + '단계 남음 (−2)', 'doff-miss', 2); return;
      }
      completeStep('보호 장구 탈의 순서 완료'); return;
    }
    /* ── 8/11 중간·단계별 손위생 확인 ── */
    if (act === 'ppe-hyg8') {
      if (id !== 'hygstep') return;
      var hk = el.getAttribute('data-k');
      if (hk === 'd3') openHyg('d3', 'soap'); else openHyg(hk, 'gel');
      return;
    }
    if (act === 'ppe-hyg8-done') {
      if (id !== 'hygstep') return;
      var hl = S.hygList, missH = [];
      if (hl.d1.count < 1) missH.push('장갑 벗은 뒤 손소독제');
      if (hl.d2.count < 1) missH.push('보호 장구 전부 벗은 뒤 손소독제');
      if (hl.d3.count < 1) missH.push('방 밖 물과 비누');
      if (missH.length) { addErr('hyg-miss', '단계별 손위생 누락 — ' + missH.join(' · ') + ' (−2)', 'hyg-miss', 2); return; }
      completeStep('중간·단계별 손위생 완료 — 3/3'); return;
    }
    /* ── 9/11 의료폐기물 분류 ── */
    if (act === 'ppe-waste-sel') {
      if (id !== 'waste') return;
      var wk = el.getAttribute('data-k');
      if (S.waste.sorted[wk]) return;
      S.waste.sel = (S.waste.sel === wk) ? '' : wk; fx('tap');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ppe-waste-bin') {
      if (id !== 'waste') return;
      if (S.waste.sel === '') { toast('먼저 버릴 폐기물을 누르세요', 'info'); return; }
      var wbk = el.getAttribute('data-k'), wsi = S.waste.sel, wit = WASTE_ITEMS[Number(wsi)];
      if (S.waste.sorted[wsi]) { S.waste.sel = ''; paintOverlay(); return; }
      if (wit[1] === wbk) {
        S.waste.sorted[wsi] = wbk; S.waste.sel = ''; fx('tap');
        toast('폐기물 분류 ✓ — ' + wit[0] + ' → ' + correctBinOf(wbk)[1], 'ok');
      } else {
        S.waste.wrong[wsi] = true;
        addErr('waste-mis-' + wsi, '의료폐기물 오분류 — ' + wit[0] + '은(는) ' + correctBinOf(wit[1])[1] + '에 버려야 합니다 (−2)', 'waste-' + wsi, 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-recap') {
      if (id !== 'waste') return;
      addErr('recap', '주사바늘 뚜껑을 다시 씌우기(Recapping) 금지 — 찔림손상·감염 위험! 뚜껑을 씌우지 말고 바로 손상성 전용용기에 버립니다 (−2)', 'recap', 2);
      return;
    }
    if (act === 'ppe-waste-done') {
      if (id !== 'waste') return;
      var left = WASTE_ITEMS.length - Object.keys(S.waste.sorted).length;
      if (left > 0) {
        var firstLeft = null; WASTE_ITEMS.forEach(function (it, k) { if (firstLeft == null && !S.waste.sorted[k]) firstLeft = k; });
        addErr('waste-miss', '의료폐기물 분류 누락 — ' + WASTE_ITEMS[firstLeft][0] + ' 등 ' + left + '개 남음 (−2)', 'waste-miss', 2); return;
      }
      completeStep('의료폐기물 분류 완료 — 손상성 ' + WASTE_ITEMS.filter(function (x) { return x[1] === 'sharp'; }).length + ' · 격리의료폐기물 ' + WASTE_ITEMS.filter(function (x) { return x[1] === 'iso'; }).length + ' · 일반 쓰레기 ' + WASTE_ITEMS.filter(function (x) { return x[1] === 'trash'; }).length); return;
    }
    /* ── 10/11 폐기물 용기 밀봉 기준·마무리 손위생 ── */
    if (act === 'ppe-seal') {
      if (id !== 'seal') return;
      var sk = el.getAttribute('data-k'); S.seal.rows[sk] = !S.seal.rows[sk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ppe-seal-trap') {
      if (id !== 'seal') return;
      addErr('seal-overfill', '85% 넘게 찬 용기를 그대로 방치하면 넘침·쏟아짐 위험 — 3/4(75~80%) 넘으면 즉시 뚜껑 닫고 밀봉·라벨 후 새 용기로 교체해야 합니다 (−2)', 'seal-overfill', 2);
      return;
    }
    if (act === 'ppe-fin-hyg') { if (id !== 'seal') return; openHyg('fin', 'gel'); return; }
    if (act === 'ppe-seal-done') {
      if (id !== 'seal') return;
      var missS = SEAL_ROWS.filter(function (r) { return !S.seal.rows[r[0]]; });
      if (missS.length) { addErr('seal-miss', '용기 밀봉 기준 확인 누락 — ' + missS[0][1].replace(/^[①-⑤]\s*/, '').split(' — ')[0].split(' (')[0] + ' (−2)', 'seal-miss', 2); return; }
      if (S.hygList.fin.count < 1) { addErr('seal-hyg', '마무리 손위생 누락 — 폐기물 처리 후 손소독제 6단계 손위생 (−2)', 'seal-hyg', 2); return; }
      completeStep('용기 밀봉 기준 확인·마무리 손위생 완료'); return;
    }
    if (act === 'ppe-open-record') { if (id !== 'seal' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'ppe-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'ppe-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.ppe-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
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

  function dropAt(uv, key) { /* 보호 장구 단계에는 무대 위 드래그 드롭 조작 없음 */ }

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
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { isoPick: c.isoPick, isoOk: !!c.isoOk, preg: Object.assign({}, c.preg), ready: checkReady() },
      don: { seq: d.seq.slice(), maskActive: !!d.maskActive, maskChosen: d.maskChosen || '', maskFit: !!d.maskFit, ready: donReady() },
      gown: { grip: g.grip || '', gripOk: !!g.gripOk, steps: Object.assign({}, g.steps), ready: gownReady() },
      gloves: { method: gl.method || '', methodOk: !!gl.methodOk, zone: gl.zone || '', zoneOk: !!gl.zoneOk, steps: Object.assign({}, gl.steps), ready: glovesReady() },
      contamSt: { act: ct.act || '', resolved: !!ct.resolved, caut: Object.assign({}, ct.caut), ready: contamReady() },
      doff: { seq: df.seq.slice(), cur: df.cur || '', picks: Object.assign({}, df.picks), ready: doffReady() },
      hygSt: { d1: S.hygList.d1.count > 0, d2: S.hygList.d2.count > 0, d3: S.hygList.d3.count > 0, ready: hygStepReady() },
      waste: { sel: ws.sel, sorted: Object.assign({}, ws.sorted), wrong: Object.keys(ws.wrong).length, ready: wasteReady() },
      seal: { rows: Object.assign({}, sl.rows), fin: S.hygList.fin.count > 0, ready: sealReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hygList = { main: newHyg(), d1: newHyg(), d2: newHyg(), d3: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.don = newDon(); S.gown = newGown(); S.gloves = newGloves(); S.contamSt = newContam();
    S.doff = newDoff(); S.waste = newWaste(); S.seal = newSeal(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 1) { S.hygList.main.count = 1; S.check = { isoPick: S.isoType, isoOk: true, preg: { ring: true, nail: true, wound: true } }; }
    if (i >= 2) S.don = { seq: DON_ORDER.slice(), maskActive: false, maskChosen: S.maskType, maskFit: true };
    if (i >= 3) S.gown = { grip: 'inner', gripOk: true, steps: { fold: true, armhole: true, backTie: true, waistTie: true } };
    if (i >= 4) S.gloves = { method: 'closed', methodOk: true, zone: 'front', zoneOk: true, steps: { innerwrap: true, rightLoad: true, rightPull: true, leftLoad: true, leftPull: true } };
    if (i >= 5) S.contamSt = { act: 'ok', resolved: true, caut: { door: true, tool: true, sign: true } };
    if (i >= 6) { S.doff = { seq: ['glove', 'hyg1', 'gown', 'eye', 'mask', 'hyg2'], cur: '', picks: { glove: 'roll', gown: 'inner', eye: 'back', mask: 'string' } }; S.hygList.d1.count = 1; S.hygList.d2.count = 1; }
    if (i >= 7) S.hygList.d3.count = 1;
    if (i >= 8) { var sr = {}; WASTE_ITEMS.forEach(function (it, k) { sr[k] = it[1]; }); S.waste = { sel: '', sorted: sr, wrong: {}, recap: false }; }
    if (i >= 9) { S.seal = { rows: { level: true, lid: true, label: true, sharps: true, newbin: true }, overfill: false }; S.hygList.fin.count = 1; }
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
        S.hygList.main.count = 1; S.hygList.d1.count = 1; S.hygList.d2.count = 1; S.hygList.d3.count = 1; S.hygList.fin.count = 1;
        S.check = { isoPick: S.isoType, isoOk: true, preg: { ring: true, nail: true, wound: true } };
        S.don = { seq: DON_ORDER.slice(), maskActive: false, maskChosen: S.maskType, maskFit: true };
        S.gown = { grip: 'inner', gripOk: true, steps: { fold: true, armhole: true, backTie: true, waistTie: true } };
        S.gloves = { method: 'closed', methodOk: true, zone: 'front', zoneOk: true, steps: { innerwrap: true, rightLoad: true, rightPull: true, leftLoad: true, leftPull: true } };
        S.contamSt = { act: 'ok', resolved: true, caut: { door: true, tool: true, sign: true } };
        S.doff = { seq: ['glove', 'hyg1', 'gown', 'eye', 'mask', 'hyg2'], cur: '', picks: { glove: 'roll', gown: 'inner', eye: 'back', mask: 'string' } };
        var sr = {}; WASTE_ITEMS.forEach(function (it, k) { sr[k] = it[1]; }); S.waste = { sel: '', sorted: sr, wrong: {}, recap: false };
        S.seal = { rows: { level: true, lid: true, label: true, sharps: true, newbin: true }, overfill: false };
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
