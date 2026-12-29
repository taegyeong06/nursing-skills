/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.56.0 — 13번 수술 후 간호 「2D 벡터 황금 엔진」(NS_POSTOPSIM)
   ─ 01~12번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — JP drain·Hemovac 배액통·배액 측정컵(눈금 계량컵)·소독솜(알코올 스왑)·일회용 장갑·IV PCA 펌프·IV PCA 안내서·간호기록지·손소독제·거즈·반창고·청진기·V/S 기구·곡반·쟁반·의료폐기물 용기·겸자(kelly) + 함정: 일반 일회용 면도날·Foley 유치도뇨관·인센티브 스파이로미터·제모크림)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 의식 명료 확인·기저 활력징후(V/S) 측정·통증(NRS) 사정·수술 후 간호 설명
      → 3) 수술 부위 드레싱 및 배액관 개통성 확인 — 출혈·삼출물·부종·발적, 꺾임·접힘·당김·막힘, 고정 상태 (선홍색 출혈 과다 케이스 → 즉시 담당 의료진 보고 분기)
      → 4) JP/Hemovac 배액관 비우기 준비 — 일회용 장갑 착용 · 배액관 위쪽 잠금(clamp) · 눈금 계량컵 아래 배치 · 배출구·마개 알코올 소독솜 소독 (소독 누락 −2 · 마개 바닥 닿음 −2)
      → 5) 배액물 측정·양상(색·냄새·양) 관찰 — 장액성/장액혈성/혈성 구분 · 눈금 계량컵으로 정확한 mL 측정 · 시간당 배액량 계산 (선홍색 다량 출혈 ≥100mL/h → 즉시 의료진 보고 분기, 미보고 −2)
      → 6) JP 벌브·Hemovac 음압 재설정 — 완전 압착(공기 제거) 상태에서 마개 닫기 · 배출구 알코올 재소독 · 잠금(clamp) 해제 후 배액 확인 · 수술 부위보다 낮은 위치 고정 (공기 가득 찬 채 닫기(음압 소실) −2 · 높은 위치 고정 −2)
      → 7) IV PCA 장치 점검 — 처방 대조(약명·기저 용량·bolus) · 잠금시간(10~15분) · 잔여량 · 연결 라인·삽입부위 · 펌프 작동 확인
      → 8) IV PCA 대상자 교육 — 통증이 심해지기 전에 본인만 직접 버튼(보호자·가족 대리 버튼 −2!) · 잠금시간 동안 연속 눌러도 중복 주입 없음 · 과다 진정·호흡억제(RR<12)·오심·구토·어지럼 시 즉시 알리기 · 이해도 확인
      → 9) PCA 부작용·이상 반응 모니터링 & 대처 — 진정도·호흡수·SpO₂·오심·혈압·삽입부위 확인 (호흡억제 RR 저하·저혈압·심한 오심/구토·과다진정 케이스 → 즉시 PCA 중단/잠금·산소·기도 확인·3초 이내 의사 보고!, 미중단 −2)
      → 10) 폐기물 분리배출(오분리 −2) · 체위/낙상 예방(침대 난간·호출벨) · 마무리 손위생
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·JP/Hemovac 배액량/색/음압 유지·PCA 처방/잔여량/교육·V/S·NRS 통증·scrollTop 보존) → 성적표
   ─ 모든 선택자 .postop-root 하위 스코프 격리 · html[data-postopsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.56.0';
  /* v2.56.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var LOCK_LO = 10, LOCK_HI = 15;     /* IV PCA 잠금시간(Lockout) 10~15분 — 연속 눌러도 중복 주입 없음 */
  var RR_MIN = 12;                    /* 호흡억제 기준 — RR < 12회/분 */
  var BLEED_RATE = 100;               /* 시간당 선홍색 배액 ≥ 100mL/h → 출혈 의심 즉시 보고 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·의식·V/S·통증 사정' },
    { id: 'wound', tag: '수술 부위 드레싱·배액관 개통성 확인' },
    { id: 'drainprep', tag: '배액관 비우기 준비(장갑·잠금·소독)' },
    { id: 'measure', tag: '배액물 측정·양상 관찰' },
    { id: 'vacuum', tag: '음압 재설정(압착·마개)·낮은 위치 고정' },
    { id: 'pcacheck', tag: 'IV PCA 장치 점검' },
    { id: 'pcaedu', tag: 'IV PCA 대상자 교육' },
    { id: 'pcamon', tag: 'PCA 부작용 모니터링·대처' },
    { id: 'final', tag: '폐기물 분리배출·낙상 예방·마무리 손위생' },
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
  /* OSCE 13번 랜덤 케이스 분기 매핑 — osce-data.js 13번 10케이스 표준 */
  var BLEED = { 'postop-heamovac': 150, 'postop-hip-replacement': 120 };      /* 시간당 선홍색 배액 mL/h ≥ 100 → 출혈 의심 즉시 보고 */
  var RESPDEP = { 'postop-appendectomy': 1, 'postop-peds-appendectomy': 1 };   /* PCA 후 몹시 졸림·RR 10회/분 → PCA 중단·산소·기도 확인·즉시 보고 */
  var NAUSEA = { 'postop-gastric': 1, 'postop-cesarean': 1 };                  /* 심한 오심·구토 → PCA 잠금·중단·보고 */
  var HYPOT = { 'postop-cardiac-icu': 1 };                                     /* 저혈압·어지럼 → PCA 중단·산소·보고 */
  var SEDATION = { 'postop-spinal': 1 };                                       /* 과다 진정 → PCA 중단·산소·보고 */
  var PEDS = { 'postop-peds-appendectomy': 1 };                                /* 소아·보호자 동반 */
  var PREP_REQ = ['JP drain(배액관)', 'Hemovac 배액통', '배액 측정컵(눈금 계량컵)', '소독솜(알코올 스왑)', '일회용 장갑', 'IV PCA 펌프', 'IV PCA 안내서', '간호기록지', '손소독제', '거즈·반창고', '청진기·V/S 기구', '곡반·쟁반', '의료폐기물 용기', '겸자(kelly)'];
  var PREP_TRAPS = [
    ['일반 일회용 면도날', '일반 일회용 면도날은 수술 전 제모용이에요 — 수술 후 간호(배액관·PCA) 물품이 아니고 피부 미세손상 위험이 있어요 (−2)'],
    ['Foley 유치도뇨관(처방 없음)', '처방 없는 유치도뇨관은 수술 후 간호에 필요하지 않아요 — 이번 처방은 JP·Hemovac 배액관 관리와 IV PCA입니다 (−2)'],
    ['인센티브 스파이로미터', '인센티브 스파이로미터는 수술 전 호흡 훈련 기구예요 — 수술 후 간호 물품이 아닙니다 (−2)'],
    ['제모크림(제모제)', '제모크림은 수술 전 피부 준비 물품이에요 — 수술 후 간호와 무관합니다 (−2)']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];
  var CHAR_OPTS = [['serous', '장액성', '맑은 노란색 · 투명'], ['sero', '장액혈성', '연한 분홍빛 · 약간 탁함'], ['blood', '혈성', '선홍색 · 진한 붉은색']];
  var VAC_JP = [['press', '벌브를 완전히 압착해 공기를 뺀 상태에서 마개를 닫는다', '음압 유지 — 정답'], ['air', '공기가 가득 찬 부풀어 오른 상태로 마개를 닫는다', '음압 소실 — 함정 −2']];
  var VAC_HEMO = [['press', '아코디언 배액통을 끝까지 눌러 압착한 상태에서 마개를 닫는다', '음압 유지 — 정답'], ['air', '부푼 상태 그대로 마개를 닫는다', '음압 소실 — 함정 −2']];
  var VAC_POS = [['low', '수술 부위보다 낮은 위치(침상 옆·옷 안쪽)에 고정', '역류 예방 — 정답'], ['high', '수술 부위보다 높은 위치(침대 난간 위)에 걸어 고정', '역류·감염 위험 — 함정 −2']];
  var EDU_WHO = [['self', '대상자 본인이 통증이 심해지기 전에 직접 버튼을 누른다', 'PCA 원칙 — 정답'], ['family', '보호자·가족이 대신 눌러 준다', '대리 버튼 금지 — 함정 −2'], ['hold', '통증을 참다가 못 견딜 때 한 번에 여러 번 누른다', '통증 심해지기 전에 미리 — 함정 −2']];
  var EDU_LOCK = [['lock', '잠금시간(Lockout) 동안은 연속으로 눌러도 중복 주입되지 않는다', '10~15분 잠금 — 정답'], ['nolock', '버튼을 누를 때마다 계속 진통제가 주입된다', '잠금시간 무시 — 함정 −2']];

  /* ── v2.56.0 직접 조작형 상수 · 좌표(POS) ──────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 장면별 일러스트 위에
     핫스팟(.postop-dhot)·드래그 아이템(.postop-ditem)·드롭존(.postop-dzone)을 배치한다. */
  var MAXVOL = 240;                   /* 계량컵 눈금 슬라이더 최대 mL */
  var VOL_STEP = 5;                   /* 눈금 슬라이더 간격 mL (배액량은 모두 5의 배수) */
  var SCRUB_NEED = 0.8;               /* 배출구 소독솜 문지름 커버리지 목표 */
  var JP_HOLD = 1.8;                  /* JP 벌브 · Hemovac 압착 홀드(초) */
  var POUR_T = 2.4;                   /* 배액액 배출 홀드(초) */
  var RR_HOLD = 2.0;                  /* 호흡수(RR) 세기 홀드(초) */
  var PORT_COLS = 3, PORT_ROWS = 2;
  var POS = {
    /* 2/11 대상자 확인 — jp_drain 장면 */
    /* v2.56.0 — 처방지·차트 드롭존을 베드레일 위(20%,78%)에서 침상(시트 위) 빈 자리(13.5~30.5% × 37~60%)로 이동 — GSA 카드(하단 36.2%)·V/S 버블(좌단 41.5%)과 겹침 0 */
    chart: { x: 0.22, y: 0.485, rx: 0.085, ry: 0.115 },
    qOpen: { x: 0.40, y: 0.09 }, qClosed: { x: 0.55, y: 0.09 }, anes: { x: 0.70, y: 0.09 }, conscious: { x: 0.88, y: 0.09 },
    vspain: { x: 0.49, y: 0.36 }, explain: { x: 0.88, y: 0.34 }, band: { x: 0.74, y: 0.47 },
    /* 3/11 드레싱·배액관 — jp_drain 장면 */
    /* v2.56.0 — 드레싱 확인 버블을 드레싱(투명 필름 54.7~68.3% × 21.2~35.2%) 중심 (60.5%, 28%)로 · 헌 드레싱 가장자리 아이템은 버블과 겹치지 않게 76%로 */
    dressing: { x: 0.605, y: 0.28 }, edge: { x: 0.76, y: 0.21 }, edgeZone: { x: 0.24, y: 0.82, rx: 0.09, ry: 0.10 },
    fixHot: { x: 0.47, y: 0.40 }, tubeHot: { x: 0.36, y: 0.58 },
    /* 4/11 비우기 준비 — supplies 장면 */
    dpGloves: { x: 0.50, y: 0.66, rx: 0.07, ry: 0.095 }, dpCup: { x: 0.55, y: 0.24, rx: 0.075, ry: 0.11 },
    dpClamp: { x: 0.31, y: 0.60, rx: 0.055, ry: 0.075 }, dpPad: { x: 0.52, y: 0.88, rx: 0.12, ry: 0.085 },
    /* 5/11 배액물 비우기·측정 — hemovac 장면 */
    port: { x: 0.50, y: 0.60, rx: 0.05, ry: 0.08 }, plug: { x: 0.50, y: 0.60 }, trapNoSwab: { x: 0.63, y: 0.56 }, trapFloor: { x: 0.63, y: 0.73 },
    charS: [{ x: 0.30, y: 0.90 }, { x: 0.43, y: 0.90 }, { x: 0.56, y: 0.90 }],
    /* 6/11 음압 재설정 — JP(jp_drain) → Hemovac(hemovac) */
    jpPort: { x: 0.40, y: 0.58, rx: 0.05, ry: 0.065 }, jpCap: { x: 0.52, y: 0.64 }, jpClamp: { x: 0.45, y: 0.45 },
    unclamp: { x: 0.28, y: 0.86, rx: 0.07, ry: 0.10 }, posLow: { x: 0.48, y: 0.86 }, posHigh: { x: 0.64, y: 0.86 },
    hemoPort: { x: 0.48, y: 0.57, rx: 0.05, ry: 0.065 }, hemoCap: { x: 0.60, y: 0.62 }, blowTrap: { x: 0.74, y: 0.74 },
    /* 7/11 PCA 장치 점검 — pca 장면 */
    pumpZone: { x: 0.50, y: 0.43, rx: 0.06, ry: 0.085 }, label: { x: 0.59, y: 0.24 }, remain: { x: 0.44, y: 0.20 },
    lock: { x: 0.68, y: 0.42 }, tubing: { x: 0.56, y: 0.60 }, pumpHot: { x: 0.68, y: 0.70 }, siteZone: { x: 0.40, y: 0.78, rx: 0.05, ry: 0.07 },
    siteHot: { x: 0.28, y: 0.86 }, nolockTrap: { x: 0.80, y: 0.70 },
    /* 8/11 PCA 대상자 교육 — pca 장면 */
    btn: { x: 0.57, y: 0.55 }, selfHot: { x: 0.34, y: 0.64 }, familyHot: { x: 0.78, y: 0.62 }, holdHot: { x: 0.40, y: 0.83 },
    adverseHot: { x: 0.22, y: 0.86 }, teachHot: { x: 0.60, y: 0.86 },
    /* 9/11 PCA 부작용 모니터링 — pca 장면 */
    sed: { x: 0.44, y: 0.56 }, spo2: { x: 0.56, y: 0.36 }, naus: { x: 0.58, y: 0.72 }, bp: { x: 0.74, y: 0.50 },
    siteMon: { x: 0.34, y: 0.88 }, urine: { x: 0.50, y: 0.90 },
    /* 10/11 정리·난간·손위생 — waste 장면 */
    rail: { x: 0.50, top: 0.14, bot: 0.80 }
  };
  /* 배출구·마개 소독솜 문지름 커버리지 셀 (3×2) */
  function portCellList() {
    var out = [];
    for (var r = 0; r < PORT_ROWS; r++) for (var c = 0; c < PORT_COLS; c++) {
      var nx = ((c + 0.5) / PORT_COLS) * 2 - 1, ny = ((r + 0.5) / PORT_ROWS) * 2 - 1;
      out.push({ u: POS.port.x + nx * POS.port.rx * 0.90, v: POS.port.y + ny * POS.port.ry * 0.90 });
    }
    return out;
  }
  var PORT_CELLS = portCellList();
  function rrVal() { return S && S.respdep ? 10 : ((S && S.vitals && S.vitals.rr) || 18); }

  /* ── SVG 아이콘 (48×48, 통일 외곽선 · 일러스트는 assets/vs·en 재사용) ── */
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
      case 'glycerin': return '<svg viewBox="0 0 48 48"><rect x="16" y="16" width="16" height="25" rx="4" ' + f('#f4d58b') + o + '/><rect x="19" y="8" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><rect x="19" y="23" width="10" height="9" rx="2" ' + f('#ffffff') + o + '/><path d="M21 27 h6 M21 30 h4" stroke="#b08a4a" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'glyconc': return '<svg viewBox="0 0 48 48"><rect x="16" y="16" width="16" height="25" rx="4" ' + f('#f2c27a') + o + '/><rect x="19" y="8" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><path d="M24 23 v9 M24 36 v1.6" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'warmwater': return '<svg viewBox="0 0 48 48"><path d="M8 24 h32 a16 11 0 0 1 -32 0 z" ' + f('#dff0fb') + o + '/><path d="M8 24 h32" ' + o + '/><path d="M17 18 c-2 -3 2 -5 0 -8 M24 17 c-2 -3 2 -5 0 -8 M31 18 c-2 -3 2 -5 0 -8" fill="none" stroke="#7fb4e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'coldwater': return '<svg viewBox="0 0 48 48"><path d="M8 24 h32 a16 11 0 0 1 -32 0 z" ' + f('#bfe1fa') + o + '/><path d="M8 24 h32" ' + o + '/><path d="M24 10 v12 M19 13 l10 6 M29 13 l-10 6" stroke="#3f86c9" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'hotwater': return '<svg viewBox="0 0 48 48"><path d="M8 24 h32 a16 11 0 0 1 -32 0 z" ' + f('#f8c9b8') + o + '/><path d="M8 24 h32" ' + o + '/><path d="M17 18 c-2 -3 2 -5 0 -8 M31 18 c-2 -3 2 -5 0 -8" fill="none" stroke="#d9644a" stroke-width="2.2" stroke-linecap="round"/><path d="M24 17 c-2 -3 2 -5 0 -8" fill="none" stroke="#d9644a" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tissue': return '<svg viewBox="0 0 48 48"><rect x="8" y="22" width="32" height="16" rx="4" ' + f('#eef5fb') + o + '/><path d="M17 22 c1 -8 5 -11 12 -10 c-2 3 -4 6 -4 10" ' + f('#ffffff') + o + '/><path d="M13 30 h22" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'bedpan': return '<svg viewBox="0 0 48 48"><path d="M9 20 c0 -4 6 -6 15 -6 s15 2 15 6 l-3 11 c-2 5 -7 7 -12 7 s-10 -2 -12 -7 z" ' + f('#dfe8ee') + o + '/><ellipse cx="24" cy="20" rx="14" ry="4.4" ' + f('#f6fbfe') + o + '/><path d="M15 36 h18" ' + o + '/></svg>';
      case 'thermo': return '<svg viewBox="0 0 48 48"><path d="M22 10 a4 4 0 0 1 8 0 v18 a8 8 0 1 1 -8 0 z" ' + f('#ffffff') + o + '/><circle cx="26" cy="34" r="4.6" fill="#e4574f"/><path d="M26 34 v-18" stroke="#e4574f" stroke-width="3" stroke-linecap="round"/><path d="M31 14 h5 M31 19 h4 M31 24 h5" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="18" rx="4" ' + f('#e6eef4') + o + '/><path d="M10 22 h28" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/><path d="M14 30 h20" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'tube': return '<svg viewBox="0 0 48 48"><path d="M10 36 c10 -2 16 -9 19 -17 c1.8 -5 5.4 -8 10 -6" fill="none" ' + o + '/><circle cx="39" cy="13" r="3.2" ' + f('#cfe5f8') + o + '/><path d="M11 30 l8 8" ' + o + '/><path d="M22 24 c4 -2 7 -5 9 -9" fill="none" stroke="#7fb4e8" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'spirometer': return '<svg viewBox="0 0 48 48"><rect x="15" y="6" width="18" height="30" rx="5" ' + f('#eaf6ff') + o + '/><path d="M15 13 h18 M15 19 h18 M15 25 h18" fill="none" stroke="#8fb8d6" stroke-width="2"/><circle cx="21" cy="23" r="2.4" ' + f('#f2c27a') + o + '/><circle cx="27" cy="20" r="2.4" ' + f('#f2c27a') + o + '/><circle cx="24" cy="16.6" r="2.4" ' + f('#f2c27a') + o + '/><path d="M24 36 v4 h9 v4" fill="none" ' + o + '/></svg>';
      case 'clipper': return '<svg viewBox="0 0 48 48"><rect x="14" y="16" width="20" height="26" rx="5" ' + f('#dfe8f2') + o + '/><path d="M17 16 v-6 h14 v6" ' + f('#c9d8e6') + o + '/><path d="M18 10 v-5 M22 10 v-6 M26 10 v-6 M30 10 v-5" ' + o + '/><circle cx="24" cy="29" r="3.4" ' + f('#9fd0f5') + o + '/><path d="M20 37 h8" ' + o + '/></svg>';
      case 'cream': return '<svg viewBox="0 0 48 48"><path d="M15 18 h18 l-3 24 a3 3 0 0 1 -3 2.6 h-6 a3 3 0 0 1 -3 -2.6 z" ' + f('#ffffff') + o + '/><rect x="18" y="10" width="12" height="8" rx="2" ' + f('#cfe5f8') + o + '/><rect x="18" y="26" width="12" height="8" rx="1.6" ' + f('#d9f1e6') + ' stroke="#4fae7f" stroke-width="1.8"/><path d="M20 30 h8" stroke="#4fae7f" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'soap': return '<svg viewBox="0 0 48 48"><rect x="16" y="20" width="16" height="21" rx="4" ' + f('#e6f7ee') + o + '/><path d="M21 20 v-5 h12 v4" fill="none" ' + o + '/><circle cx="34" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M20 28 c3 2 6 2 8 0" stroke="#4fae7f" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
      case 'checklist': return '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="33" rx="4" ' + f('#ffffff') + o + '/><rect x="18" y="5" width="12" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M15 18 l2.4 2.4 l4 -4.4 M15 27 l2.4 2.4 l4 -4.4 M15 36 l2.4 2.4 l4 -4.4" fill="none" stroke="#12906c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 19 h8 M24 28 h8 M24 37 h5" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gown': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#dff0fb') + o + '/><path d="M24 15 v14" stroke="#7fb4e8" stroke-width="1.8" stroke-dasharray="3 3"/></svg>';
      case 'pillow': return '<svg viewBox="0 0 48 48"><path d="M8 18 c0 -3 3 -5 6 -5 h20 c3 0 6 2 6 5 v12 c0 3 -3 5 -6 5 h-20 c-3 0 -6 -2 -6 -5 z" ' + f('#f4f9ff') + o + '/><path d="M14 22 c5 2 15 2 20 0 M14 27 c5 2 15 2 20 0" fill="none" stroke="#b9d0e2" stroke-width="1.8"/></svg>';
      case 'curtain': return '<svg viewBox="0 0 48 48"><path d="M7 10 h34" ' + o + '/><path d="M10 10 c2 10 0 20 2 30 M18 10 c2 10 0 20 2 30 M26 10 c2 10 0 20 2 30 M34 10 c2 10 0 20 2 30" fill="none" ' + o + '/><rect x="7" y="9" width="34" height="5" rx="2" ' + f('#cfe5f8') + o + '/></svg>';
      case 'stockings': return '<svg viewBox="0 0 48 48"><path d="M16 8 h12 v16 c0 4 5 7 6 11 c1 4 -3 8 -8 7 c-5 -1 -10 -5 -10 -10 z" ' + f('#dfe8f2') + o + '/><path d="M16 13 h12 M17 30 c4 2 8 4 15 6" fill="none" stroke="#7fa3c2" stroke-width="1.8"/></svg>';
      case 'razor': return '<svg viewBox="0 0 48 48"><path d="M12 14 h20 l4 10 h-28 z" ' + f('#eef5fb') + o + '/><path d="M14 24 v14 M30 24 v14" ' + o + '/><path d="M14 38 h16" ' + o + '/><path d="M10 10 l28 28 M38 10 l-28 28" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'drain': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="16" height="20" rx="6" ' + f('#eaf6ff') + o + '/><path d="M22 14 v-6 M18 34 l-6 8" fill="none" ' + o + '/><path d="M17 26 h10 v5 a3 3 0 0 1 -3 3 h-4 a3 3 0 0 1 -3 -3 z" ' + f('#f1c96d') + ' stroke="none"/></svg>';
      case 'pca': return '<svg viewBox="0 0 48 48"><rect x="11" y="12" width="26" height="28" rx="5" ' + f('#ffffff') + o + '/><rect x="15" y="16" width="18" height="8" rx="2" ' + f('#dceefc') + o + '/><circle cx="24" cy="31" r="4.4" ' + f('#9fd0f5') + o + '/><path d="M24 8 v4" ' + o + '/></svg>';
      case 'papertowel': return '<svg viewBox="0 0 48 48"><rect x="10" y="16" width="28" height="22" rx="4" ' + f('#f6fbff') + o + '/><path d="M10 22 h28 M17 16 v22 M24 16 v22 M31 16 v22" fill="none" stroke="#b9d0e2" stroke-width="1.6"/><path d="M10 16 c4 -6 24 -6 28 0" fill="none" ' + o + '/></svg>';
      case 'denture': return '<svg viewBox="0 0 48 48"><path d="M10 18 c2 -5 6 -8 14 -8 s12 3 14 8 c1 4 -1 6 -2 10 c-1 5 -2 8 -4 8 c-3 0 -3 -6 -8 -6 s-5 6 -8 6 c-2 0 -3 -3 -4 -8 c-1 -4 -3 -6 -2 -10 z" ' + f('#ffffff') + o + '/><path d="M14 19 h20 M17 25 h14" fill="none" stroke="#8fb8d6" stroke-width="1.8"/></svg>';
      case 'hearing': return '<svg viewBox="0 0 48 48"><path d="M15 30 c0 -10 5 -16 11 -16 c5 0 9 4 9 9 c0 4 -3 6 -5 9 c-1 2 -1 5 -4 6 c-3 1 -7 -1 -8 -5 z" ' + f('#e6f0f8') + o + '/><circle cx="26" cy="23" r="4" ' + f('#cfe5f8') + o + '/><path d="M13 36 c2 4 6 6 10 6" fill="none" stroke="#7fb4e8" stroke-width="2"/></svg>';
      case 'glasses': return '<svg viewBox="0 0 48 48"><circle cx="16" cy="26" r="7" ' + f('#eaf6ff') + o + '/><circle cx="32" cy="26" r="7" ' + f('#eaf6ff') + o + '/><path d="M23 26 h2 M9 24 l-4 -3 M39 24 l4 -3" ' + o + '/></svg>';
      case 'contact': return '<svg viewBox="0 0 48 48"><rect x="10" y="22" width="28" height="12" rx="4" ' + f('#eaf6ff') + o + '/><ellipse cx="17" cy="22" rx="6" ry="3" ' + f('#cfe5f8') + o + '/><ellipse cx="31" cy="22" rx="6" ry="3" ' + f('#cfe5f8') + o + '/><path d="M24 34 v4" ' + o + '/></svg>';
      case 'jewelry': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="31" r="8" ' + f('#f6e6b8') + o + '/><circle cx="24" cy="31" r="4" ' + f('#eaf6ff') + o + '/><path d="M12 14 c4 6 20 6 24 0" fill="none" ' + o + '/><circle cx="24" cy="18" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'manicure': return '<svg viewBox="0 0 48 48"><rect x="15" y="22" width="18" height="16" rx="4" ' + f('#f4c7d4') + o + '/><rect x="20" y="10" width="8" height="12" rx="2" ' + f('#ffffff') + o + '/><path d="M20 10 v-4 h8 v4" ' + f('#e4574f') + o + '/><path d="M19 30 h10" stroke="#b0647c" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'wig': return '<svg viewBox="0 0 48 48"><path d="M10 30 c0 -14 6 -22 14 -22 s14 8 14 22 c0 5 -3 8 -6 8 c-2 0 -3 -2 -3 -5 c0 -4 -1 -9 -5 -9 s-5 5 -5 9 c0 3 -1 5 -3 5 c-3 0 -6 -3 -6 -8 z" ' + f('#c9a06a') + o + '/><path d="M18 22 c3 2 9 2 12 0" fill="none" stroke="#8c6a3c" stroke-width="1.8"/></svg>';
      case 'underwear': return '<svg viewBox="0 0 48 48"><path d="M10 16 h28 l-3 10 c-1 5 -5 10 -11 10 c-6 0 -10 -5 -11 -10 z" ' + f('#eef5fb') + o + '/><path d="M10 16 c3 4 25 4 28 0" fill="none" ' + o + '/></svg>';
      case 'makeup': return '<svg viewBox="0 0 48 48"><rect x="19" y="20" width="10" height="20" rx="2" ' + f('#f6d67a') + o + '/><path d="M21 20 l1 -7 h4 l1 7" ' + f('#e4574f') + o + '/><path d="M19 28 h10" ' + o + '/></svg>';
      case 'teeth': return '<svg viewBox="0 0 48 48"><path d="M16 12 c4 -4 12 -4 16 0 c3 4 1 10 0 16 c-1 6 -2 10 -5 10 c-2 0 -2 -6 -3 -6 s-1 6 -3 6 c-3 0 -4 -4 -5 -10 c-1 -6 -3 -12 0 -16 z" ' + f('#ffffff') + o + '/><path d="M21 24 l-2 4" stroke="#d8435f" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'valuables': return '<svg viewBox="0 0 48 48"><rect x="9" y="16" width="30" height="22" rx="4" ' + f('#e6eef4') + o + '/><path d="M14 16 v-4 a10 10 0 0 1 20 0 v4" fill="none" ' + o + '/><circle cx="24" cy="26" r="3.4" ' + f('#f2c27a') + o + '/><path d="M24 29 v4" ' + o + '/></svg>';
      case 'cup': return '<svg viewBox="0 0 48 48"><path d="M13 10 h22 l-3 30 a3 3 0 0 1 -3 2.6 h-10 a3 3 0 0 1 -3 -2.6 z" ' + f('#ffffff') + o + '/><path d="M15 18 h18 M15 25 h18 M15 32 h18" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/><path d="M16 29 h16 l-1.6 11 h-12.8 z" ' + f('#f1c96d') + ' stroke="none"/><path d="M22 12 v-4 M26 12 v-4" ' + o + '/></svg>';
      case 'forceps': return '<svg viewBox="0 0 48 48"><path d="M16 42 L24 22 L32 42" fill="none" ' + o + '/><path d="M24 22 L20 8 M24 22 L28 8" fill="none" ' + o + '/><circle cx="24" cy="22" r="3" ' + f('#cfe5f8') + o + '/><path d="M18 36 h12" ' + o + '/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="5" y="17" width="38" height="14" rx="4" fill="#e6f7ee" stroke="' + OUT + '" stroke-width="2.6"/><rect x="17" y="15" width="14" height="18" rx="3" fill="#ffffff" stroke="' + OUT + '" stroke-width="2.4"/><path d="M21 22 h6 M21 26 h6" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'clamp': return '<svg viewBox="0 0 48 48"><path d="M12 30 l10 -12 l5 4 l-8 12 z" fill="#dceefc" stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 18 l10 8 l6 -6" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><path d="M13 24 l10 8" fill="none" stroke="#7fa3c2" stroke-width="2"/></svg>';
      case 'cap': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="12" fill="#eaf6ff" stroke="' + OUT + '" stroke-width="2.6"/><circle cx="24" cy="24" r="5" fill="#9fd0f5" stroke="' + OUT + '" stroke-width="2.2"/><path d="M20 12 v-4 M28 12 v-4" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/JP|Hemovac|배액관|배액통/i.test(n)) return 'drain';
    if (/측정컵|계량컵/.test(n)) return 'cup';
    if (/소독솜|스왑/.test(n)) return 'swab';
    if (/PCA/i.test(n)) return 'pca';
    if (/장갑/.test(n)) return 'gloves';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
    if (/거즈|반창고/.test(n)) return 'tape';
    if (/청진기|혈압/.test(n)) return 'thermo';
    if (/곡반|쟁반/.test(n)) return 'bowl';
    if (/폐기물/.test(n)) return 'biohazard';
    if (/겸자|kelly/i.test(n)) return 'forceps';
    if (/면도날|razor/i.test(n)) return 'razor';
    if (/Foley|유치도뇨/.test(n)) return 'foley';
    if (/스파이로|incentive/i.test(n)) return 'spirometer';
    if (/제모크림|제모제/.test(n)) return 'cream';
    if (/포장|봉지/.test(n)) return 'pack';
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
    var p = { name: '최OO', sex: '여', age: 50, regNo: '20261213', birth: '1976-05-14', room: '외과 3병동 302호',
              dx: '복부 수술 후 1일째', allergy: '없음', cc: '수술한 자리가 욱신거리고 배액통도 차는 것 같아요…' };
    var m = /^([가-힣A-Za-z]{1,6})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      p.birth = (2026 - p.age) + '-05-14';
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
    if (!v || !v.hr) v = { bt: 36.9, hr: 84, rr: 18, sys: 126, dia: 80, spo2: 97 };
    return v;
  }
  function rxSummary() {
    var t = S;
    if (!t) return '';
    var ord = '';
    try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = 'Hemovac 관리 · IV PCA 유지';
    return '수술 후 간호 · ' + ord;
  }
  function pcaRxText() { return 'IV PCA(펜타닐) 기저 1mL/h · 필요 시 bolus · 잠금시간(Lockout) ' + LOCK_LO + '~' + LOCK_HI + '분'; }
  function drainData(caseId, emr) {
    var d = { char: 'sero', charName: '장액혈성', vol: 45, hours: 5, rate: 9, bleed: 0, desc: '연한 분홍빛 · 약간 탁함' };
    try {
      var nt = String((emr && emr.note) || '');
      var m = /(\d+)\s*시간\s*배액\s*(\d+)\s*mL/.exec(nt);
      if (m) { d.hours = Number(m[1]); d.vol = Number(m[2]); }
    } catch (e) {}
    d.rate = d.hours ? Math.round(d.vol / d.hours) : 0;
    if (BLEED[caseId]) { d.bleed = BLEED[caseId]; d.char = 'blood'; d.charName = '혈성'; d.desc = '선홍색 · 진한 붉은색'; d.hours = 1; d.vol = BLEED[caseId]; d.rate = BLEED[caseId]; }
    return d;
  }
  function volChoices(d) {
    var a = [Math.max(5, d.vol - 15), d.vol, d.vol + 25];
    a.sort(function (x, y) { return x - y; });
    return a;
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
  function newCheck() { return { openQ: '', matched: { name: false, reg: false }, anes: false, conscious: false, vs: false, pain: false, explained: false }; }
  function newWound() { return { dressing: false, edge: false, tubing: false, fix: false, bleedShown: false, bleedDone: false, bleedAct: '' }; }
  function newDrainPrep() { return { gloves: false, pad: false, clamp: false, cup: false, swab: false, noSwab: false, floor: false }; }
  function newMeasure() {
    var cov = []; for (var k = 0; k < PORT_CELLS.length; k++) cov.push(false);
    return { phase: 'swab', swab: false, pcov: cov, pcovN: 0, ptot: PORT_CELLS.length, pour: 0, drained: false,
             char: '', charOk: false, vol: '', volVal: 0, volOk: false, bleedShown: false, bleedDone: false, bleedAct: '' };
  }
  function newVac() { return { phase: 'jp', jp: '', hemo: '', jpPress: false, hemoPress: false, jpT: 0, hemoT: 0, reswab: false, unclamp: false, pos: '', blown: false }; }
  function newPcaCheck() { return { order: false, lock: false, remain: false, line: false, pump: false, pressed: false, site: false }; }
  function newPcaEdu() { return { who: '', lock: '', how: false, adverse: false, teachBack: false, taps: 0 }; }
  function newPcaMon() { return { sed: false, rr: false, spo2: false, naus: false, bp: false, site: false, urine: false, rrT: 0, branch: '', shown: false, act: '' }; }
  function newFinal() { return { checklist: false, rails: false, railV: POS.rail.bot, waste: { sorted: { gauze: false, pack: false }, done: false }, restored: false }; }

  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '수술 후 간호 전 물과 비누로 손위생을 실시하고 처방·필요 물품을 준비했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌와 처방지를 대조했으며 의식·기저 활력징후(V/S)·통증(NRS)을 사정했다',
      '수술 부위 드레싱 상태(출혈·삼출물·부종·발적)와 배액관 개통성(꺾임·당김·막힘)·고정 상태를 확인했다',
      '일회용 장갑을 착용하고 배액관 위쪽을 잠근 뒤 배출구·마개를 알코올 소독솜으로 소독해 눈금 계량컵에 배액물을 담았다',
      '배액물의 양·색·냄새·양상을 확인하고 눈금 계량컵으로 정확히 측정했으며 이상 소견 시 즉시 보고했다',
      'JP 벌브·Hemovac 배액통을 완전히 압착해 음압을 재설정하고 마개를 닫은 뒤 잠금을 풀어 수술 부위보다 낮은 위치에 고정했다',
      'IV PCA 처방(약명·기저 용량·bolus)·잠금시간(10~15분)·잔여량·연결 라인·삽입부위를 점검했다',
      'IV PCA 교육 — 대상자가 통증이 심해지기 전에 직접 버튼을 누르고, 잠금시간 동안 연속으로 눌러도 중복 주입되지 않으며 과다 진정·호흡억제·오심·구토·어지럼 시 즉시 알리도록 교육했다',
      'PCA 부작용(진정도·호흡수·SpO₂·오심·혈압·삽입부위)을 모니터링하고 폐기물 분리배출·낙상 예방(난간·호출벨)·마무리 손위생 후 기록했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '최OO(여/50) 복부 수술 후 1일째. Hemovac·JP drain 관리와 IV PCA 사용을 교육하세요.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var dd = drainData(caseId, emr);
    var st = {
      id: 13, name: '13 수술 후 간호', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v, emr: emr,
      caseId: caseId, peds: !!PEDS[caseId],
      bleed: dd.bleed, drain: dd,
      respdep: !!RESPDEP[caseId], nausea: !!NAUSEA[caseId], hypot: !!HYPOT[caseId], sedation: !!SEDATION[caseId],
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg3: newHygDone(),
      check: newCheck(), wound: newWound(), drainprep: newDrainPrep(), measure: newMeasure(), vac: newVac(),
      pcacheck: newPcaCheck(), pcaedu: newPcaEdu(), pcamon: newPcaMon(), fin: newFinal(),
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
    var d = document.createElement('div'); d.className = 'postop-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.postop-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/postop/*.webp + assets/iv 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function postopimg(href, x, y, w, h, fit) {
    return '<image href="assets/postop/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function vsimg(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function postopSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + postopimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="postopCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return postopSceneImg('postop_supplies.webp'); }
  function jpScene() { return postopSceneImg('postop_jp_drain.webp'); }
  function hemoScene() { return postopSceneImg('postop_hemovac.webp'); }
  function pcaScene() { return postopSceneImg('postop_pca_pump.webp'); }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">겉포장·포장재</text>';
    h += '<text x="682" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">사용한 장갑·소독솜·배액 묻은 거즈</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="postop-root" id="postop-root">' +
      '<header class="postop-top">' +
        '<button type="button" class="postop-home" data-act="postop-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="postop-ttl"><small>핵심기본간호술 4.1판 · 평가항목 13</small><b>수술 후 간호 · 배액관·IV PCA</b></div>' +
        '<div class="postop-hudsp"></div>' +
        '<div class="postop-hudright">' +
          '<button type="button" class="postop-pill" id="postop-hyg-soap" data-act="postop-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="postop-pill" id="postop-hyg-gel" data-act="postop-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="postop-clock">⏱ <span id="postop-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="postop-score" id="postop-score">100<small>점</small><em id="postop-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="postop-chartbtn" data-act="postop-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="postop-stepbar"><b id="postop-steplabel">1/11 물품 준비</b><button type="button" class="postop-rxchip" id="postop-rxchip" aria-label="현재 처방"></button><div class="postop-prog" id="postop-prog"></div></div>' +
      '<div class="postop-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="postop-inst-tx"></p><div class="postop-ctawrap" id="postop-cta"></div></div>' +
      '<div class="postop-body">' +
        '<main class="postop-stage" id="postop-stage">' +
          '<div class="postop-frame" id="postop-frame">' +
            '<svg class="postop-svg" id="postop-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="postop-ov" id="postop-ov"></div>' +
          '</div>' +
          '<div class="postop-toasts" id="postop-toasts"></div>' +
        '</main>' +
        '<aside class="postop-tray" id="postop-tray">' +
          '<div class="postop-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="postop-traytitle">필요한 물품</span></b><small id="postop-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="postop-tray-list" id="postop-tray-list"></div>' +
          '<div class="postop-tray-ind" id="postop-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="postop-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--postop-vh', h + 'px');
      M.root.style.setProperty('--postop-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#postop-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#postop-elapsed'), score: host.querySelector('#postop-score'), delta: host.querySelector('#postop-delta'),
      hygSoap: host.querySelector('#postop-hyg-soap'), hygGel: host.querySelector('#postop-hyg-gel'),
      steplabel: host.querySelector('#postop-steplabel'), prog: host.querySelector('#postop-prog'), instTx: host.querySelector('#postop-inst-tx'),
      stage: host.querySelector('#postop-stage'), frame: host.querySelector('#postop-frame'), svg: host.querySelector('#postop-svg'), ov: host.querySelector('#postop-ov'),
      cta: host.querySelector('#postop-cta'), toasts: host.querySelector('#postop-toasts'), tray: host.querySelector('#postop-tray'), trayList: host.querySelector('#postop-tray-list'),
      trayInd: host.querySelector('#postop-tray-ind'), trayTitle: host.querySelector('#postop-traytitle'), traySub: host.querySelector('#postop-traysub'), fx: host.querySelector('#postop-fx'),
      rxchip: host.querySelector('#postop-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('postop-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '13postop|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__POSTOP2_SESSION && window.__POSTOP2_SESSION.key === sessionKey && window.__POSTOP2_SESSION.S && !window.__POSTOP2_SESSION.S.done) {
      S = window.__POSTOP2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(13);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__POSTOP2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['postop_supplies.webp', 'postop_jp_drain.webp', 'postop_hemovac.webp', 'postop_pca_pump.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/postop/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-postopsim', '1');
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
    document.documentElement.removeAttribute('data-postopsim');
    M = null;
    if (!keepSession) { window.__POSTOP2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ postopsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__POSTOP2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-postopsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('postop-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--postop-fw', w + 'px');
    M.root.style.setProperty('--postop-fl', fl + 'px');
    M.root.style.setProperty('--postop-ft', ft + 'px');
    M.root.style.setProperty('--postop-fh', h + 'px');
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
    if (id === 'final') return 'hyg3';
    return '';
  }
  function hygDoneAt() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'check') return S.hyg.count > 0;
    if (id === 'final') return !!S.hyg3.done;
    if (id === 'prep') return false;
    if (i >= 2) return S.hyg.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'postop-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="postop-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('postop-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">POSTOP</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'postop');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 일반 면도날·Foley 유치도뇨관·인센티브 스파이로미터·제모크림은 함정 −2!';
    }
    if (step === 'check') {
      var ch = S.check;
      if (S.hyg.count < 1) return '① 상단 [손소독제]·[물과 비누]로 손위생 6단계(문지르기)를 수행하세요.';
      if (ch.openQ !== 'open') return '② 대상자에게 개방형으로 질문 — 말풍선 “성함이 어떻게 되세요?”를 누르세요 (폐쇄형은 −2).';
      if (!ch.matched.name || !ch.matched.reg) return '③ 입원팔찌를 처방지·차트 위로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!ch.anes) return '④ 수술·마취 정보(수술명·마취 방법·수술 시각) 표시를 눌러 확인하세요.';
      if (!ch.conscious) return '⑤ 대상자의 의식 상태(명료·지남력)를 눌러 확인하세요.';
      if (!ch.vs || !ch.pain) return '⑥ 기저 활력징후(V/S)와 통증(NRS)을 눌러 확인·사정하세요.';
      if (!ch.explained) return '⑦ 간호사 말풍선을 눌러 수술 후 간호(배액관·IV PCA) 목적·절차를 설명하세요.';
      return '대상자 확인·수술 정보·의식·V/S·통증·설명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'wound') {
      var wd = S.wound;
      if (!wd.dressing) return '① 수술 부위 드레싱 표시를 눌러 삼출물·발적·부종·오염을 확인하세요.';
      if (S.bleed && wd.bleedShown && !wd.bleedDone) return '⚠ 수술 부위에서 선홍색 출혈이 확인돼요 — 즉시 담당 의료진에게 보고하고 활력징후·출혈량을 확인하세요!';
      if (!wd.edge) return '② 헌 드레싱 가장자리를 아래 확인함(점선 구역)으로 끌어다 놓아 삼출물·발적을 확인하고 교체를 준비하세요.';
      if (!wd.tubing) return '③ 배액관의 꺾임·접힘·막힘 여부 표시를 눌러 확인하세요.';
      if (!wd.fix) return '④ 배액관 고정 상태(당김·피부 손상) 표시를 눌러 확인하세요.';
      return '드레싱·가장자리·개통성·고정 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'drainprep') {
      var dp = S.drainprep;
      if (!dp.gloves) return '① 트레이의 일회용 장갑을 장갑함 위로 끌어다 착용하세요.';
      if (!dp.pad) return '② 방수포를 침상(아래 점선 구역) 위로 끌어다 배치하세요.';
      if (!dp.clamp) return '③ clamp(잠금 장치)를 배액관 위쪽 튜브로 끌어다 잠그세요 — 역류·공기 유입 방지.';
      if (!dp.cup) return '④ 눈금 계량컵을 배출구 아래 점선 구역으로 끌어다 배치하세요.';
      return '장갑·방수포·clamp·계량컵 준비 완료 — [준비 완료 →]를 누르세요.';
    }
    if (step === 'measure') {
      var ms = S.measure;
      if (ms.phase === 'swab') return '① 트레이의 알코올 소독솜을 배출구·마개 위(점선 구역)로 끌어다 놓으세요 — 소독 누락 −2!';
      if (ms.phase === 'scrub') return '② 배출구·마개 위를 손가락으로 문질러 소독하세요 — 소독 ' + Math.round(ptPct() * 100) + '% (소독 전 마개 열기 −2).';
      if (ms.phase === 'open') return '③ 배출구의 [마개 열기] 표시를 누르세요 — 마개를 침대에 내려놓으면 오염 −2.';
      if (ms.phase === 'drain') return '④ [배액액 배출]을 꾹 누르고 있어 배액액을 눈금 계량컵에 받으세요 — ' + Math.round((ms.pour || 0) * 100) + '%.';
      if (!ms.volOk) return '⑤ 계량컵 눈금 슬라이더를 좌우로 끌어 배액면의 눈금(mL)을 정확히 맞추세요 — 현재 ' + (ms.volVal || 0) + 'mL.';
      if (!ms.charOk) return '⑥ 계량컵 속 배액의 색·투명도(양상) 표시를 눌러 고르세요 — 장액성 / 장액혈성 / 혈성.';
      if (S.bleed && ms.bleedShown && !ms.bleedDone) return '⚠ 선홍색 다량 배액 — 시간당 ' + S.drain.rate + 'mL(≥' + BLEED_RATE + 'mL/h) → 출혈 의심! 즉시 담당 의료진에게 보고하세요!';
      return '배액물 측정·양상 관찰 완료 — [측정 완료 →]를 누르세요.';
    }
    if (step === 'vacuum') {
      var vc = S.vac;
      if (vc.phase === 'jp') {
        if (!vc.jpPress) return '① JP 벌브 — [JP 벌브 꾹 누르기]를 끝까지 눌러 공기를 빼고 완전히 압착하세요 (압착 전 마개 닫기 −2).';
        if (vc.jp !== 'press') return '② 압착을 유지한 채 마개를 배출구 위(점선 구역)로 끌어다 닫으세요 — 음압 유지.';
        if (!vc.unclamp) return '③ 배액관의 clamp를 아래 [clamp 해제] 구역으로 끌어다 잠금을 푸세요.';
        if (vc.pos !== 'low') return '④ 배액통 고정 위치 표시를 누르세요 — 수술 부위보다 낮은 위치!';
        return 'JP 음압 재설정·고정 완료 — [다음: Hemovac]을 누르거나 잠시 후 이어서 진행하세요.';
      }
      if (!vc.hemoPress) return '⑤ Hemovac 배액통 — [Hemovac 꾹 누르기]를 끝까지 눌러 완전히 압착하세요.';
      if (!vc.reswab) return '⑥ 마개를 닫기 전에 트레이의 알코올 소독솜을 배출구·마개 위로 끌어다 다시 닦으세요.';
      if (vc.hemo !== 'press') return '⑦ 압착을 유지한 채 마개를 배출구 위(점선 구역)로 끌어다 닫으세요 — 음압 유지.';
      return 'JP 벌브·Hemovac 음압 재설정 완료 — [음압 재설정 완료 →]를 누르세요.';
    }
    if (step === 'pcacheck') {
      var pc = S.pcacheck, m7 = [];
      if (!pc.order) m7.push('약물 라벨 → 펌프 대조');
      if (!pc.lock) m7.push('잠금시간(' + LOCK_LO + '~' + LOCK_HI + '분)');
      if (!pc.remain) m7.push('잔량·1회 용량');
      if (!pc.line) m7.push('연결선 → 삽입부위');
      if (!pc.pump) m7.push('펌프 작동·눌린 흔적');
      if (!pc.site) m7.push('삽입부위 피부 확인');
      if (m7.length) return '점검 필요: ' + m7.join(' · ') + ' — 끌어다 대조하거나 표시를 누르세요.';
      return 'IV PCA 장치 점검 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pcaedu') {
      var ed = S.pcaedu;
      if (ed.who !== 'self') return '① PCA 버튼은 누가 누르나요? — 환자 몸의 [본인이 미리 누름 ✓] 표시를 누르세요 (보호자 대리·몰아 누름 −2).';
      if (!ed.how) return '② 대상자 손의 [PCA 버튼 체험]을 한 번 눌러 1회 bolus 주입을 체험하세요.';
      if (ed.lock !== 'lock') return '③ 잠금시간 동안 같은 버튼을 한 번 더 눌러 중복 주입이 안 됨을 체험·설명하세요.';
      if (!ed.adverse) return '④ [부작용 시 즉시 알리기] 표시를 눌러 과다 진정·호흡억제·오심·구토·어지럼 교육을 하세요.';
      if (!ed.teachBack) return '⑤ [이해도 확인(되묻기)] 표시를 눌러 대상자 시범·이해를 확인하세요.';
      return 'IV PCA 대상자 교육 완료 — [교육 완료 →]를 누르세요.';
    }
    if (step === 'pcamon') {
      var mn = S.pcamon, m9 = [];
      if (!mn.sed) m9.push('진정도');
      if (!mn.rr) m9.push('호흡수(RR) 홀드');
      if (!mn.spo2) m9.push('SpO₂');
      if (!mn.naus) m9.push('오심·구토');
      if (!mn.bp) m9.push('혈압·NRS');
      if (!mn.site) m9.push('삽입부위');
      if (!mn.urine) m9.push('소변량');
      if (m9.length) return '모니터링: ' + m9.join(' · ') + ' — 몸·모니터 표시를 누르고, 호흡수는 [RR 세기]를 꾹 눌러 세세요.';
      if (mn.shown && mn.branch && mn.act !== 'ok') {
        if (mn.branch === 'respdep') return '⚠ 호흡억제(RR 10회/분 < 12) — PCA 중단·잠금, 산소·기도 확인, V/S 측정 후 3초 이내 담당 의사에게 보고!';
        if (mn.branch === 'nausea') return '⚠ 심한 오심·구토 — PCA 잠금·중단하고 담당 의사에게 보고, 기도 흡인 예방!';
        if (mn.branch === 'hypot') return '⚠ 저혈압·어지럼 — PCA 중단·잠금, 산소 공급·V/S 재측정 후 3초 이내 담당 의사에게 보고!';
        return '⚠ 과다 진정 — PCA 중단·잠금, 산소·기도 확인, V/S 측정 후 3초 이내 담당 의사에게 보고!';
      }
      return 'PCA 부작용 모니터링 완료 — [모니터링 완료 →]를 누르세요.';
    }
    if (step === 'final') {
      var fn = S.fin;
      if (!fn.checklist) return '① 사용한 물품 정리 — 배액관·PCA 라인이 당기지 않게 정리 확인을 누르세요.';
      if (!fn.rails) return '② 침대 난간 손잡이를 위로 끌어 올리세요 (낙상 예방·누락 −2!).';
      if (!fn.waste.done) return '③ 사용한 장갑·소독솜·배액 묻은 거즈(의료폐기물)와 겉포장(일반)을 트레이에서 알맞은 용기로 끌어다 버리세요.';
      if (!S.hyg3.done) return '④ 마무리 손위생을 수행하세요 — [마무리 손위생 →] 버튼.';
      return '마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 드레싱·삽입부위 상태, 배액 양상(양·색·투명도), 음압 유지·고정, PCA 처방·잔여량·교육 내용, V/S·NRS 통증을 기록하세요.';
    return '';
  }

  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="postop-cd-in"><span class="postop-cd-ring"><i id="postop-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="postop-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="postop-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('postop-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('postop-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  var BRANCH_TEXT = {
    respdep: { title: '호흡억제', desc: '대상자가 몹시 졸려 하고 호흡수(RR) 10회/분(<12)로 떨어짐 — PCA 과다 투여 의심!',
      ok: 'PCA 중단·잠금 · 산소·기도 확인 · V/S 측정 후 3초 이내 담당 의사에게 보고 ✓',
      opts: [
        ['PCA 사용을 중단·잠금하고 산소·기도를 확인한 뒤 V/S 측정 후 즉시 보고한다', '정답 — PCA 중단 필수'],
        ['진통 효과가 좋은 것이니 PCA를 계속 누르게 한다', '함정 — 호흡억제 미중단 −2'],
        ['그냥 잠든 것이라며 깨우지 않고 관찰한다', '함정 — 응급 신호 무시 −2'],
        ['처방 없이 다른 진통제를 추가로 준다', '함정 — 임의 투여 −2']
      ] },
    nausea: { title: '심한 오심·구토', desc: '대상자가 심한 오심·구토를 호소함 — PCA 부작용 의심!',
      ok: 'PCA 잠금·중단 · 기도 흡인 예방(고개 옆으로) · 담당 의사에게 보고 ✓',
      opts: [
        ['PCA를 잠금·중단하고 담당 의사에게 보고하며 기도 흡인을 예방한다', '정답 — PCA 잠금·중단·보고'],
        ['정상 반응이라며 그대로 둔다', '함정 — 부작용 무시 −2'],
        ['처방 없이 PCA 버튼을 더 누르게 한다', '함정 — 임의 투여 −2'],
        ['배가 비었다며 물을 억지로 먹인다', '함정 — 흡인 위험 −2']
      ] },
    hypot: { title: '저혈압·어지럼', desc: 'BP 88/52 mmHg로 떨어지고 어지럼을 호소함 — PCA 부작용 의심!',
      ok: 'PCA 중단·잠금 · 산소 공급 · V/S 재측정 후 즉시 담당 의사에게 보고 ✓',
      opts: [
        ['PCA를 중단·잠금하고 산소를 공급하며 V/S 재측정 후 즉시 보고한다', '정답 — PCA 중단·산소·보고'],
        ['일어나 걸어 보게 하며 관찰한다', '함정 — 낙상·쇼크 위험 −2'],
        ['정상이라며 그대로 둔다', '함정 — 보고 누락 −2']
      ] },
    sedation: { title: '과다 진정', desc: '깨워도 반응이 느리고 계속 잠들어 있음 — 과다 진정 의심!',
      ok: 'PCA 중단·잠금 · 산소·기도 확인 · V/S 측정 후 즉시 담당 의사에게 보고 ✓',
      opts: [
        ['PCA를 중단·잠금하고 산소·기도를 확인한 뒤 V/S 측정 후 즉시 보고한다', '정답 — PCA 중단·산소·보고'],
        ['그냥 재우고 다음 회차에 다시 본다', '함정 — 과다 진정 무시 −2'],
        ['계속 버튼을 누르게 한다', '함정 — 호흡억제 악화 −2']
      ] }
  };
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="postop-card postop-drugcard postop-noptr">' +
      '<div class="lb">수술 후 간호 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  /* ── v2.56.0 직접 조작 공통 HTML/헬퍼 ── */
  function dhot(act, k, x, y, inner, cls, aria) {
    var c2 = (cls || '') + (y > 0.70 ? ' lbl-top' : '');
    return '<button type="button" class="postop-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="postop-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="postop-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function holdBtnHTML(key, b, small, pct) {
    return '<button type="button" class="postop-holdbtn" data-hold="' + key + '" id="postop-hold-btn"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="postop-hold-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  function bubInner(icn, title, sub) { return '<span class="postop-bic">' + icn + '</span><span class="postop-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function ptPct() { var m = S.measure; return m && m.ptot ? m.pcovN / m.ptot : 0; }
  function chipTop(tx) { return '<div class="postop-chip postop-bpchip" style="left:auto;right:2%;top:2%;">' + tx + '</div>'; }
  function chipBot(tx) { return '<div class="postop-chip postop-bpchip" style="left:auto;right:2%;bottom:2%;top:auto;">' + tx + '</div>'; }

  /* ── 2/11 손위생·대상자 확인 ── */
  function overlayCheck() {
    var c = S.check, h = '';
    h += drugCardHTML();
    h += dzone(POS.chart.x, POS.chart.y, POS.chart.rx, POS.chart.ry, (c.matched.name && c.matched.reg) ? '처방지·차트 대조 ✓' : '처방지·차트 — 팔찌를 끌어다 대조', 'postop-zone-chart' + ((c.matched.name && c.matched.reg) ? ' done' : ''));
    h += dhot('postop-cq', 'open', POS.qOpen.x, POS.qOpen.y, bubInner('💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'postop-bub' + (c.openQ === 'open' ? ' on' : ''), '개방형 질문');
    h += dhot('postop-cq', 'closed', POS.qClosed.x, POS.qClosed.y, bubInner('💬', '폐쇄형 질문', '“' + esc(S.patient.name) + ' 님 맞으세요?”'), 'postop-bub postop-bub-bad' + (c.openQ === 'closed' ? ' bad' : ''), '폐쇄형 질문');
    h += dhot('postop-ccheck', 'anes', POS.anes.x, POS.anes.y, bubInner(c.anes ? '✓' : '📋', '수술·마취 정보', c.anes ? '확인 ✓' : '수술명·마취·시각'), 'postop-bub postop-mini' + (c.anes ? ' on' : ''), '수술·마취 정보 확인');
    h += dhot('postop-ccheck', 'conscious', POS.conscious.x, POS.conscious.y, bubInner(c.conscious ? '✓' : '👁', '의식 확인', c.conscious ? '명료 ✓' : '깨어 있음·지남력'), 'postop-bub postop-mini' + (c.conscious ? ' on' : ''), '의식 상태 확인');
    h += dhot('postop-ccheck', 'vspain', POS.vspain.x, POS.vspain.y, bubInner((c.vs && c.pain) ? '✓' : '🩺', 'V/S · 통증(NRS)', (c.vs && c.pain) ? '확인 ✓' : 'BT·PR·RR·BP·SpO₂·NRS'), 'postop-bub' + ((c.vs && c.pain) ? ' on' : ''), '기저 활력징후·통증 사정');
    h += dhot('postop-ccheck', 'explained', POS.explain.x, POS.explain.y, bubInner(c.explained ? '✓' : '🗣', '수술 후 간호 설명', c.explained ? '완료 ✓' : '배액관·PCA 목적·절차'), 'postop-bub' + (c.explained ? ' on' : ''), '수술 후 간호 설명');
    if (!c.matched.name || !c.matched.reg) h += ditem('data-drag', 'band', POS.band.x, POS.band.y, ic('band'), '입원팔찌 → 차트로', 'postop-di-band');
    var cn = [c.openQ === 'open', (c.matched.name && c.matched.reg), c.anes, c.conscious, (c.vs && c.pain), c.explained].filter(Boolean).length;
    h += chipBot('확인 ' + cn + '/6' + (S.hyg.count > 0 ? ' · 손위생 ✓' : ''));
    return h;
  }

  /* ── 3/11 드레싱·배액관 상태 확인 ── */
  function woundCardHTML() {
    var wd = S.wound;
    function st(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + tx + '</span>'; }
    var h = '<div class="postop-card postop-stepcard postop-linecard postop-icard" id="postop-woundcard"><div class="t">🩹 수술 부위 드레싱 · 배액관 상태 확인</div>' +
      '<div class="postop-vitsub">드레싱의 출혈·삼출물·부종·발적·오염과 헌 드레싱 가장자리, 배액관 꺾임·고정 상태를 확인합니다.</div>' +
      st(wd.dressing, '① 드레싱(삼출물·발적·부종·오염) 확인') +
      st(wd.edge, '② 헌 드레싱 가장자리 확인·교체 준비') +
      st(wd.tubing, '③ 배액관 꺾임·접힘·막힘 확인') +
      st(wd.fix, '④ 배액관 고정·당김 확인');
    if (wd.dressing && S.bleed && wd.bleedShown && !wd.bleedDone) {
      h += '<div class="postop-tuberes bad"><span>⚠ 출혈 의심</span><b>드레싱에 선홍색 혈성 삼출물, 배액관 안이 선홍색 혈액!</b></div>' +
        '<div class="postop-optrow">' +
        '<button type="button" class="postop-optbtn" data-act="postop-wd-bleed" data-k="report"><b>즉시 담당 의료진에게 보고하고 활력징후·출혈량을 확인한다</b><small>정답 — 출혈은 즉시 보고</small></button>' +
        '<button type="button" class="postop-optbtn" data-act="postop-wd-bleed" data-k="observe"><b>드레싱을 그대로 두고 관찰만 한다</b><small>함정 — 보고 누락 −2</small></button>' +
        '<button type="button" class="postop-optbtn" data-act="postop-wd-bleed" data-k="record"><b>기록만 남기고 다음 단계로 넘어간다</b><small>함정 — 보고 누락 −2</small></button>' +
        '</div>';
    } else if (wd.dressing && S.bleed && wd.bleedDone) {
      h += '<div class="postop-tuberes ok"><span>보고 완료</span><b>선홍색 출혈 → 즉시 담당 의료진에게 보고 · 활력징후·출혈량 확인 ✓</b></div>';
    } else if (wd.dressing) {
      h += '<div class="postop-tuberes ok"><span>확인</span><b>드레싱 양호 — 소량 장액혈성 삼출물, 발적·부종·오염 없음 ✓</b></div>';
    }
    h += '<div class="postop-note">선홍색 출혈 과다 시 즉시 보고 · 꺾이거나 막히면 배액이 멈추고 당기면 삽입부위가 손상돼요!</div></div>';
    return h;
  }
  function overlayWound() {
    var wd = S.wound, h = '';
    h += woundCardHTML();
    if (!wd.edge) h += dzone(POS.edgeZone.x, POS.edgeZone.y, POS.edgeZone.rx, POS.edgeZone.ry, '헌 드레싱 가장자리 → 확인·교체 준비', 'postop-zone-edge');
    else h += dzone(POS.edgeZone.x, POS.edgeZone.y, POS.edgeZone.rx, POS.edgeZone.ry, '헌 드레싱 가장자리 확인 ✓', 'postop-zone-edge done');
    h += dhot('postop-wd', 'dressing', POS.dressing.x, POS.dressing.y, bubInner(wd.dressing ? '✓' : '👁', '드레싱 확인', wd.dressing ? '확인 ✓' : '삼출물·발적·부종·오염'), 'postop-bub' + (wd.dressing ? ' on' : ''), '수술 부위 드레싱 확인');
    h += dhot('postop-wd', 'tubing', POS.tubeHot.x, POS.tubeHot.y, bubInner(wd.tubing ? '✓' : '👁', '배액관 꺾임 확인', wd.tubing ? '개통 ✓' : '꺾임·접힘·막힘'), 'postop-bub' + (wd.tubing ? ' on' : ''), '배액관 개통성 확인');
    h += dhot('postop-wd', 'fix', POS.fixHot.x, POS.fixHot.y, bubInner(wd.fix ? '✓' : '🩹', '배액관 고정 확인', wd.fix ? '고정 ✓' : '당김·피부 손상'), 'postop-bub' + (wd.fix ? ' on' : ''), '배액관 고정 상태 확인');
    if (!wd.edge) h += ditem('data-drag', 'edge', POS.edge.x, POS.edge.y, ic('tape'), '헌 드레싱 가장자리', 'postop-di-edge');
    var wn = [wd.dressing, wd.edge, wd.tubing, wd.fix].filter(Boolean).length;
    h += chipTop('확인 ' + wn + '/4');
    return h;
  }

  /* ── 4/11 배액관 비우기 준비 ── */
  function drainPrepCardHTML() {
    var dp = S.drainprep;
    function st(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + tx + '</span>'; }
    return '<div class="postop-card postop-stepcard postop-linecard postop-icard" id="postop-dpcard"><div class="t">🧤 배액관 비우기 준비 — JP · Hemovac</div>' +
      '<div class="postop-vitsub">장갑 착용 → 방수포 침상 배치 → 배액관 위쪽 clamp 잠금 → 눈금 계량컵을 배출구 아래에 놓습니다.</div>' +
      st(dp.gloves, '① 일회용 장갑 착용 (장갑함 위로 끌기)') +
      st(dp.pad, '② 방수포 침상에 배치') +
      st(dp.clamp, '③ 배액관 위쪽 clamp 잠금 — 역류·공기 유입 방지') +
      st(dp.cup, '④ 눈금 계량컵 배출구 아래 배치') +
      '<div class="postop-note">잠그기 전에 마개를 열면 역류·공기 유입 위험 — 소독솜 소독은 다음 단계(배액물 측정)에서 합니다.</div></div>';
  }
  function overlayDrainPrep() {
    var dp = S.drainprep, h = '';
    h += drainPrepCardHTML();
    h += dzone(POS.dpGloves.x, POS.dpGloves.y, POS.dpGloves.rx, POS.dpGloves.ry, dp.gloves ? '장갑 착용 ✓' : '일회용 장갑 → 착용', 'postop-zone-gloves' + (dp.gloves ? ' done' : ''));
    h += dzone(POS.dpPad.x, POS.dpPad.y, POS.dpPad.rx, POS.dpPad.ry, dp.pad ? '방수포 배치 ✓' : '방수포 → 침상에 배치', 'postop-zone-pad' + (dp.pad ? ' done' : ''));
    h += dzone(POS.dpClamp.x, POS.dpClamp.y, POS.dpClamp.rx, POS.dpClamp.ry, dp.clamp ? 'clamp 잠금 ✓' : 'clamp → 튜브 잠금', 'postop-zone-clamp' + (dp.clamp ? ' done' : ''));
    h += dzone(POS.dpCup.x, POS.dpCup.y, POS.dpCup.rx, POS.dpCup.ry, dp.cup ? '계량컵 배치 ✓' : '계량컵 → 배출구 아래', 'postop-zone-cup' + (dp.cup ? ' done' : ''));
    h += chipTop('준비 ' + [dp.gloves, dp.pad, dp.clamp, dp.cup].filter(Boolean).length + '/4');
    return h;
  }

  /* ── 5/11 배액물 비우기·측정 ── */
  function measureCardHTML() {
    var ms = S.measure, d = S.drain;
    var h = '<div class="postop-card postop-stepcard postop-linecard postop-icard" id="postop-mscard"><div class="t">🥤 배액물 비우기·측정 · 양상 관찰</div>' +
      '<div class="postop-vitsub">' + d.hours + '시간 동안 모인 배액 — 소독 후 마개를 열어 계량컵에 받고, 눈금으로 mL를 읽어 양상을 관찰합니다.</div>';
    if (ms.phase === 'swab') h += '<div class="postop-brph" id="postop-msph">① 알코올 소독솜을 배출구·마개 위로 끌어다 놓으세요.</div>';
    else if (ms.phase === 'scrub') h += '<div class="postop-brph" id="postop-msph">② 배출구·마개를 문질러 소독하세요 — ' + Math.round(ptPct() * 100) + '%</div><div class="postop-skinbar"><i id="postop-msbar" style="width:' + Math.round(ptPct() * 100) + '%;"></i></div>';
    else if (ms.phase === 'open') h += '<div class="postop-brph ok" id="postop-msph">소독 완료 ✓ — ③ 배출구의 [마개 열기]를 누르세요.</div>';
    else if (ms.phase === 'drain') h += '<div class="postop-brph" id="postop-msph">④ 배액통을 꾹 눌러 배액액을 계량컵에 받으세요 — ' + Math.round((ms.pour || 0) * 100) + '%</div>' + holdBtnHTML('drain', '배액액 배출', '꾹 누르고 있기 · 계량컵에 받기', ms.pour || 0);
    else {
      var pct = Math.max(0, Math.min(1, (ms.volVal || 0) / MAXVOL));
      h += '<div class="postop-brph' + (ms.volOk && ms.charOk ? ' ok' : '') + '" id="postop-msph">⑤ 눈금 <b id="postop-vval">' + (ms.volVal || 0) + ' mL</b> — 슬라이더를 끌어 맞추고 ⑥ 양상을 고르세요' + (ms.volOk ? ' ✓' : '') + '</div>' +
        '<div class="postop-vslider" id="postop-vslider"><div class="postop-vtrack" id="postop-vtrack"><div class="postop-vfill" id="postop-vfill" style="width:' + (pct * 100).toFixed(1) + '%;"></div>' +
        '<button type="button" class="postop-vknob" id="postop-vknob" data-slide="1" style="left:' + (pct * 100).toFixed(1) + '%;" aria-label="배액량 눈금 맞추기"></button></div>' +
        '<div class="postop-vticks"><span>0</span><span>' + (MAXVOL / 4) + '</span><span>' + (MAXVOL / 2) + '</span><span>' + (MAXVOL * 3 / 4) + '</span><span>' + MAXVOL + '</span></div></div>';
    }
    if (ms.charOk && ms.volOk) {
      if (S.bleed && ms.bleedShown && !ms.bleedDone) {
        h += '<div class="postop-tuberes bad"><span>⚠ 급격한 선홍색 출혈</span><b>혈성 · ' + d.vol + 'mL / ' + d.hours + '시간 = 시간당 ' + d.rate + 'mL/h (≥ ' + BLEED_RATE + 'mL/h) — 출혈 의심!</b></div>' +
          '<div class="postop-optrow">' +
          '<button type="button" class="postop-optbtn" data-act="postop-ms-bleed" data-k="report"><b>배액량·색을 기록하고 활력징후 확인 후 담당 의료진에게 즉시 보고한다</b><small>정답 — 출혈 의심 즉시 보고</small></button>' +
          '<button type="button" class="postop-optbtn" data-act="postop-ms-bleed" data-k="ignore"><b>배액통을 비우고 기록 없이 그대로 둔다</b><small>함정 — 보고 누락 −2</small></button>' +
          '<button type="button" class="postop-optbtn" data-act="postop-ms-bleed" data-k="squeeze"><b>배액통을 세게 눌러 더 빼낸다</b><small>함정 — 출혈 악화 −2</small></button>' +
          '</div>';
      } else if (S.bleed && ms.bleedDone) {
        h += '<div class="postop-tuberes ok"><span>보고 완료</span><b>시간당 ' + d.rate + 'mL/h 선홍색 배액 → 담당 의료진 즉시 보고 · V/S 확인 ✓</b></div>';
      } else {
        h += '<div class="postop-tuberes ok"><span>측정</span><b>' + esc(d.charName) + ' · ' + d.vol + 'mL / ' + d.hours + '시간 (시간당 ' + d.rate + 'mL/h) — 양·색·냄새 기록 ✓</b></div>';
      }
    }
    h += '<div class="postop-note">선홍색 다량 배액(≥' + BLEED_RATE + 'mL/h)은 출혈 의심 — 즉시 담당 의료진에게 보고!</div></div>';
    return h;
  }
  function overlayMeasure() {
    var ms = S.measure, h = '';
    h += measureCardHTML();
    if (ms.phase === 'swab') {
      h += dzone(POS.port.x, POS.port.y, POS.port.rx, POS.port.ry, '배출구·마개 — 소독솜을 끌어다 놓기', 'postop-zone-port');
      h += dhot('postop-ms-trap', 'noswab', POS.trapNoSwab.x, POS.trapNoSwab.y, bubInner('🚫', '소독 없이 마개 열기', '함정 −2'), 'postop-bub postop-bub-bad', '소독 없이 마개 열기');
    } else if (ms.phase === 'scrub') {
      h += '<div class="postop-dmask" id="postop-dmask">';
      for (var ci = 0; ci < PORT_CELLS.length; ci++) {
        var cc = PORT_CELLS[ci];
        h += '<i data-ci="' + ci + '" class="' + (ms.pcov[ci] ? 'on' : '') + '" style="left:' + (cc.u * 100).toFixed(2) + '%;top:' + (cc.v * 100).toFixed(2) + '%;"></i>';
      }
      h += '</div>';
      h += dhot('postop-ms-trap', 'noswab', POS.trapNoSwab.x, POS.trapNoSwab.y, bubInner('🚫', '소독 없이 마개 열기', '함정 −2'), 'postop-bub postop-bub-bad', '소독 없이 마개 열기');
    } else if (ms.phase === 'open') {
      h += dhot('postop-ms-open', '', POS.plug.x, POS.plug.y, bubInner('🔓', '마개 열기', '소독 완료 ✓ · 눌러서 열기'), 'postop-bub', '마개 열기');
    } else if (ms.phase === 'drain') {
      h += dhot('postop-ms-trap', 'floor', POS.trapFloor.x, POS.trapFloor.y, bubInner('🚫', '마개를 침대에 내려놓기', '오염 — 함정 −2'), 'postop-bub postop-bub-bad', '마개를 침대에 내려놓기');
    } else if (ms.phase === 'read') {
      CHAR_OPTS.forEach(function (o, k) {
        var cls = 'postop-bub' + (ms.char === o[0] ? (ms.charOk ? ' on' : ' bad') : '');
        h += dhot('postop-ms-char', o[0], POS.charS[k].x, POS.charS[k].y, bubInner('🩸', o[1], o[2]), cls, '배액 양상 ' + o[1]);
      });
    }
    var chtx = ms.phase === 'read' ? ((ms.charOk ? S.drain.charName : '양상 ?') + ' · ' + (ms.volVal || 0) + 'mL' + (ms.volOk ? ' ✓' : '')) : ('측정 ' + (ms.swab ? 1 : 0) + '/4');
    h += chipBot(chtx);
    return h;
  }

  /* ── 6/11 JP 벌브 · Hemovac 음압 재설정 ── */
  function vacuumCardHTML() {
    var vc = S.vac;
    var h = '<div class="postop-card postop-stepcard postop-linecard postop-icard" id="postop-vccard"><div class="t">💨 ' + (vc.phase === 'hemo' ? 'Hemovac' : 'JP 벌브') + ' 음압 재설정</div>';
    if (vc.phase === 'jp') {
      h += '<div class="postop-vitsub">배액통을 완전히 압착해 공기를 뺀 상태에서 마개를 닫아야 음압이 유지됩니다 — 공기 가득 찬 채 닫으면 음압 소실 −2!</div>' +
        '<div class="postop-vitsub">① 압착 ' + (vc.jpPress ? '✓' : '✗') + ' · ② 마개 ' + (vc.jp === 'press' ? '✓' : '✗') + ' · ③ clamp 해제 ' + (vc.unclamp ? '✓' : '✗') + ' · ④ 낮은 위치 ' + (vc.pos === 'low' ? '✓' : '✗') + '</div>';
      if (!vc.jpPress) h += holdBtnHTML('jp', 'JP 벌브 꾹 누르기', '공기를 빼고 완전히 압착', (vc.jpT || 0) / JP_HOLD);
    } else {
      h += '<div class="postop-vitsub">Hemovac 배액통을 끝까지 눌러 압착한 뒤, 배출구·마개를 재소독하고 마개를 닫아 음압을 유지합니다.</div>' +
        '<div class="postop-vitsub">⑤ 압착 ' + (vc.hemoPress ? '✓' : '✗') + ' · ⑥ 재소독 ' + (vc.reswab ? '✓' : '✗') + ' · ⑦ 마개 ' + (vc.hemo === 'press' ? '✓' : '✗') + '</div>';
      if (!vc.hemoPress) h += holdBtnHTML('hemo', 'Hemovac 꾹 누르기', '끝까지 눌러 완전히 압착', (vc.hemoT || 0) / JP_HOLD);
    }
    h += '<div class="postop-note">마개 닫기 전 배출구 알코올 재소독 · clamp 해제 후 배액 확인 · 수술 부위보다 낮은 위치에 고정(높으면 역류·감염 −2!)</div></div>';
    return h;
  }
  function overlayVacuum() {
    var vc = S.vac, h = '';
    h += vacuumCardHTML();
    if (vc.phase === 'jp') {
      h += dzone(POS.jpPort.x, POS.jpPort.y, POS.jpPort.rx, POS.jpPort.ry, vc.jp === 'press' ? '마개 닫힘 ✓' : '마개 → 배출구에 닫기', 'postop-zone-jpport' + (vc.jp === 'press' ? ' done' : ''));
      if (!vc.unclamp) h += dzone(POS.unclamp.x, POS.unclamp.y, POS.unclamp.rx, POS.unclamp.ry, 'clamp 해제 — 배액 확인', 'postop-zone-unclamp');
      if (vc.jp !== 'press') h += ditem('data-drag', 'jpcap', POS.jpCap.x, POS.jpCap.y, ic('cap'), '마개 → 배출구', 'postop-di-jpcap');
      if (!vc.unclamp) h += ditem('data-drag', 'jpclamp', POS.jpClamp.x, POS.jpClamp.y, ic('clamp'), 'clamp → 해제', 'postop-di-jpclamp');
      if (vc.unclamp && vc.pos !== 'low') {
        h += dhot('postop-vc-pos', 'low', POS.posLow.x, POS.posLow.y, bubInner('⬇', '낮은 위치 고정', '침대 옆·옷 안쪽'), 'postop-bub', '수술 부위보다 낮은 위치 고정');
        h += dhot('postop-vc-pos', 'high', POS.posHigh.x, POS.posHigh.y, bubInner('⬆', '높은 위치 고정', '난간 위 — 함정 −2'), 'postop-bub postop-bub-bad', '높은 위치에 고정');
      }
      h += chipTop('JP ' + [vc.jpPress, vc.jp === 'press', vc.unclamp, vc.pos === 'low'].filter(Boolean).length + '/4');
    } else {
      h += dzone(POS.hemoPort.x, POS.hemoPort.y, POS.hemoPort.rx, POS.hemoPort.ry, vc.hemo === 'press' ? '마개 닫힘 ✓' : '마개 → 배출구에 닫기', 'postop-zone-hemoport' + (vc.hemo === 'press' ? ' done' : ''));
      if (vc.hemo !== 'press') h += ditem('data-drag', 'hemocap', POS.hemoCap.x, POS.hemoCap.y, ic('cap'), '마개 → 배출구', 'postop-di-hemocap');
      h += dhot('postop-vc-blow', '', POS.blowTrap.x, POS.blowTrap.y, bubInner('🚫', '입으로 불어 부풀리기', '감염 위험 — 함정 −2'), 'postop-bub postop-bub-bad', '마개에 입을 대고 불어 배액통을 부풀리기');
      h += chipTop('Hemovac ' + [vc.hemoPress, vc.reswab, vc.hemo === 'press'].filter(Boolean).length + '/3');
    }
    return h;
  }

  /* ── 7/11 IV PCA 장치 점검 ── */
  function pcaCheckCardHTML() {
    var pc = S.pcacheck;
    return '<div class="postop-card postop-stepcard postop-linecard postop-icard" id="postop-pccard"><div class="t">🔌 IV PCA 장치 점검</div>' +
      '<div class="postop-vitsub">약물 라벨과 연결선을 끌어다 대조하고, 잠금시간·잔량·펌프 작동·눌린 흔적·삽입부위를 확인합니다.</div>' +
      '<div class="postop-vitsub">약물 ' + (pc.order ? '✓' : '✗') + ' · 잠금 ' + (pc.lock ? '✓' : '✗') + ' · 잔량 ' + (pc.remain ? '✓' : '✗') + ' · 연결 ' + (pc.line ? '✓' : '✗') + ' · 펌프·눌림 ' + (pc.pump ? '✓' : '✗') + ' · 삽입부위 ' + (pc.site ? '✓' : '✗') + '</div>' +
      '<div class="postop-note">PCA는 처방·잠금시간(' + LOCK_LO + '~' + LOCK_HI + '분)·잔여량·연결 라인·삽입부위·펌프 작동을 모두 점검해야 안전해요!</div></div>';
  }
  function overlayPcaCheck() {
    var pc = S.pcacheck, h = '';
    h += pcaCheckCardHTML();
    h += dzone(POS.pumpZone.x, POS.pumpZone.y, POS.pumpZone.rx, POS.pumpZone.ry, pc.order ? '약물 라벨 대조 ✓' : '약물 라벨 → 펌프에 대조', 'postop-zone-pump' + (pc.order ? ' done' : ''));
    h += dzone(POS.siteZone.x, POS.siteZone.y, POS.siteZone.rx, POS.siteZone.ry, pc.line ? '연결·삽입부위 ✓' : '연결선 → 삽입부위', 'postop-zone-pcasite' + (pc.line ? ' done' : ''));
    if (!pc.order) h += ditem('data-drag', 'druglabel', POS.label.x, POS.label.y, ic('pillcard'), '약물 라벨 → 펌프', 'postop-di-label');
    if (!pc.line) h += ditem('data-drag', 'tubing', POS.tubing.x, POS.tubing.y, ic('tube'), 'PCA 연결선 → 삽입부위', 'postop-di-tubing');
    h += dhot('postop-pc', 'lock', POS.lock.x, POS.lock.y, bubInner(pc.lock ? '✓' : '⏱', '잠금시간(Lockout)', pc.lock ? '확인 ✓' : LOCK_LO + '~' + LOCK_HI + '분'), 'postop-bub' + (pc.lock ? ' on' : ''), '잠금시간 확인');
    h += dhot('postop-pc', 'remain', POS.remain.x, POS.remain.y, bubInner(pc.remain ? '✓' : '💧', '잔여량·1회 용량', pc.remain ? '확인 ✓' : '기저 1mL/h · bolus'), 'postop-bub postop-mini' + (pc.remain ? ' on' : ''), '잔여량·1회 용량 확인');
    h += dhot('postop-pc', 'pump', POS.pumpHot.x, POS.pumpHot.y, bubInner(pc.pump ? '✓' : '📟', '펌프 작동·눌린 흔적', pc.pump ? '확인 ✓' : '배터리·잠금·눌린 횟수'), 'postop-bub' + (pc.pump ? ' on' : ''), '펌프 작동·눌린 흔적 확인');
    h += dhot('postop-pc', 'site', POS.siteHot.x, POS.siteHot.y, bubInner(pc.site ? '✓' : '💉', '삽입부위 확인', pc.site ? '양호 ✓' : '부종·발적·통증'), 'postop-bub' + (pc.site ? ' on' : ''), 'PCA 삽입부위 확인');
    h += dhot('postop-pc-nolock', '', POS.nolockTrap.x, POS.nolockTrap.y, bubInner('🚫', '잠금시간 없이 설정', '함정 −2'), 'postop-bub postop-bub-bad', '잠금시간 없이 설정');
    h += chipTop('점검 ' + [pc.order, pc.lock, pc.remain, pc.line, pc.pump, pc.site].filter(Boolean).length + '/6');
    return h;
  }

  /* ── 8/11 IV PCA 대상자 교육 ── */
  function pcaEduCardHTML() {
    var ed = S.pcaedu;
    return '<div class="postop-card postop-stepcard postop-linecard postop-icard" id="postop-edcard"><div class="t">🎙️ IV PCA 대상자 교육</div>' +
      '<div class="postop-vitsub">버튼은 통증이 심해지기 전에 대상자 본인만 직접 누릅니다(보호자·가족 대리 −2). 잠금시간 ' + LOCK_LO + '~' + LOCK_HI + '분 동안은 연속으로 눌러도 중복 주입되지 않습니다.</div>' +
      '<div class="postop-vitsub">주체 ' + (ed.who === 'self' ? '✓' : '✗') + ' · 버튼 체험 ' + (ed.how ? '✓' : '✗') + ' · 잠금시간 체험 ' + (ed.lock === 'lock' ? '✓' : '✗') + ' · 부작용 교육 ' + (ed.adverse ? '✓' : '✗') + ' · 이해도 ' + (ed.teachBack ? '✓' : '✗') + '</div>' +
      '<button type="button" class="postop-cta alt postop-cardbtn postop-dangerbtn" data-act="postop-ed-dizzy" style="margin-top:3px;">“어지럼증은 정상이니 그냥 참으세요”라고 교육한다</button>' +
      '<div class="postop-note">과다 진정·호흡억제(RR < ' + RR_MIN + ')·오심·구토·어지럼 시 즉시 알리도록 교육!</div></div>';
  }
  function overlayPcaEdu() {
    var ed = S.pcaedu, h = '';
    h += pcaEduCardHTML();
    h += dhot('postop-ed-btn', '', POS.btn.x, POS.btn.y, bubInner(ed.lock === 'lock' ? '✓' : '🔘', 'PCA 버튼 체험', ed.lock === 'lock' ? '잠금시간 확인 ✓' : (ed.how ? '한 번 더 눌러 잠금 체험' : '눌러서 1회 bolus 체험')), 'postop-bub' + (ed.how ? ' on' : ''), 'PCA 버튼 누르기 체험');
    h += dhot('postop-ed-who', 'self', POS.selfHot.x, POS.selfHot.y, bubInner(ed.who === 'self' ? '✓' : '🙋', '본인이 미리 누름', ed.who === 'self' ? '선택 ✓' : '통증 심해지기 전에'), 'postop-bub' + (ed.who === 'self' ? ' on' : ''), '본인이 통증 심해지기 전에 미리 누름');
    h += dhot('postop-ed-who', 'family', POS.familyHot.x, POS.familyHot.y, bubInner('🚫', '보호자 대리 버튼', '함정 −2'), 'postop-bub postop-bub-bad' + (ed.who === 'family' ? ' bad' : ''), '보호자가 대신 눌러 준다');
    h += dhot('postop-ed-who', 'hold', POS.holdHot.x, POS.holdHot.y, bubInner('🚫', '참았다 몰아서 누름', '함정 −2'), 'postop-bub postop-bub-bad' + (ed.who === 'hold' ? ' bad' : ''), '참았다가 한 번에 여러 번 누른다');
    h += dhot('postop-ed', 'adverse', POS.adverseHot.x, POS.adverseHot.y, bubInner(ed.adverse ? '✓' : '⚠', '부작용 시 즉시 알리기', ed.adverse ? '교육 ✓' : '진정·호흡억제·오심·어지럼'), 'postop-bub' + (ed.adverse ? ' on' : ''), 'PCA 부작용 교육');
    h += dhot('postop-ed', 'teachBack', POS.teachHot.x, POS.teachHot.y, bubInner(ed.teachBack ? '✓' : '🗣', '이해도 확인', ed.teachBack ? '완료 ✓' : '대상자 시범·되묻기'), 'postop-bub' + (ed.teachBack ? ' on' : ''), '대상자 시범·이해도 확인');
    h += chipTop('교육 ' + [ed.who === 'self', ed.how, ed.lock === 'lock', ed.adverse, ed.teachBack].filter(Boolean).length + '/5');
    return h;
  }

  /* ── 9/11 PCA 부작용 모니터링 ── */
  function pcaMonCardHTML() {
    var mn = S.pcamon;
    var h = '<div class="postop-card postop-stepcard postop-linecard postop-icard" id="postop-mncard"><div class="t">📟 PCA 부작용·이상 반응 모니터링</div>' +
      '<div class="postop-vitsub">진정도·호흡수(RR)·SpO₂·오심·구토·혈압·삽입부위·소변량을 확인합니다.</div>';
    if (!mn.rr) h += holdBtnHTML('rr', '호흡수(RR) 세기', '꾹 눌러 3초 동안 세기', (mn.rrT || 0) / RR_HOLD);
    else h += '<div class="postop-vitsub">RR ' + rrVal() + '회/분 ' + (S.respdep ? '⚠ (<' + RR_MIN + ')' : '✓') + ' · ' + [mn.sed, mn.rr, mn.spo2, mn.naus, mn.bp, mn.site, mn.urine].filter(Boolean).length + '/7 확인</div>';
    if (mn.shown && mn.branch && mn.act !== 'ok') {
      var br = BRANCH_TEXT[mn.branch];
      h += '<div class="postop-tuberes bad"><span>⚠ ' + esc(br.title) + '</span><b>' + esc(br.desc) + '</b></div><div class="postop-optrow">';
      br.opts.forEach(function (o, k) { h += '<button type="button" class="postop-optbtn" data-act="postop-mn-act" data-k="' + k + '"><b>' + esc(o[0]) + '</b><small>' + esc(o[1]) + '</small></button>'; });
      h += '</div>';
    } else if (mn.act === 'ok') {
      h += '<div class="postop-tuberes ok"><span>조치 완료</span><b>' + esc(BRANCH_TEXT[mn.branch].ok) + '</b></div>';
    } else if (mn.sed && mn.rr && mn.spo2 && mn.naus && mn.bp && mn.site && mn.urine && !mn.branch) {
      h += '<div class="postop-tuberes ok"><span>이상 없음</span><b>진정도·호흡수(RR ' + S.vitals.rr + ')·SpO₂ ' + S.vitals.spo2 + '%)·오심·혈압·소변량 양호 — PCA 부작용 없음 ✓</b></div>';
    }
    h += '<div class="postop-note">호흡억제(RR < ' + RR_MIN + ')·저혈압·심한 오심/구토·과다진정 → 즉시 PCA 중단·잠금, 산소·기도 확인, V/S 측정 후 보고!</div></div>';
    return h;
  }
  function overlayPcaMon() {
    var mn = S.pcamon, h = '';
    h += pcaMonCardHTML();
    h += dhot('postop-mn', 'sed', POS.sed.x, POS.sed.y, bubInner(mn.sed ? '✓' : '😴', '진정도 확인', mn.sed ? '확인 ✓' : '각성 상태·졸림 정도'), 'postop-bub' + (mn.sed ? ' on' : ''), '진정도 확인');
    h += dhot('postop-mn', 'spo2', POS.spo2.x, POS.spo2.y, bubInner(mn.spo2 ? '✓' : '🫁', 'SpO₂ 측정', mn.spo2 ? '확인 ✓' : '산소포화도'), 'postop-bub' + (mn.spo2 ? ' on' : ''), 'SpO₂ 측정');
    h += dhot('postop-mn', 'naus', POS.naus.x, POS.naus.y, bubInner(mn.naus ? '✓' : '🤢', '오심·구토 확인', mn.naus ? '확인 ✓' : '메스꺼움·구토 여부'), 'postop-bub' + (mn.naus ? ' on' : ''), '오심·구토 확인');
    h += dhot('postop-mn', 'bp', POS.bp.x, POS.bp.y, bubInner(mn.bp ? '✓' : '🩺', '혈압·NRS 통증', mn.bp ? '확인 ✓' : 'BP 측정·통증 사정'), 'postop-bub' + (mn.bp ? ' on' : ''), '혈압·NRS 통증 확인');
    h += dhot('postop-mn', 'site', POS.siteMon.x, POS.siteMon.y, bubInner(mn.site ? '✓' : '💉', 'PCA 삽입부위', mn.site ? '양호 ✓' : '부종·발적·통증'), 'postop-bub' + (mn.site ? ' on' : ''), 'PCA 삽입부위 확인');
    h += dhot('postop-mn', 'urine', POS.urine.x, POS.urine.y, bubInner(mn.urine ? '✓' : '🚽', '소변량 확인', mn.urine ? '확인 ✓' : '배뇨·소변 저류 여부'), 'postop-bub' + (mn.urine ? ' on' : ''), '소변량 확인');
    h += chipTop('점검 ' + [mn.sed, mn.rr, mn.spo2, mn.naus, mn.bp, mn.site, mn.urine].filter(Boolean).length + '/7');
    return h;
  }

  /* ── 10/11 정리·난간·폐기물·손위생 ── */
  function finalCardHTML() {
    var fn = S.fin, w = fn.waste;
    function rrow(ok, tx) {
      return '<div class="postop-rrow' + (ok ? ' on' : '') + '"><span><small>' + esc(tx) + '</small></span></div>';
    }
    return '<div class="postop-card postop-aftercard postop-endcard postop-icard" id="postop-endcard">' +
      '<div class="t">🏁 물품 정리 · 낙상 예방 · 손위생</div>' +
      '<button type="button" class="postop-lrow' + (fn.checklist ? ' on' : '') + '" data-act="postop-fin-check"><span>' + (fn.checklist ? '✓ ' : '') + '① 사용한 물품 정리 — 배액관·PCA 라인 당김 없게</span></button>' +
      rrow(fn.rails, '② 침대 난간 올리기 (손잡이를 위로 드래그)') +
      '<button type="button" class="postop-lrow' + (fn.restored ? ' on' : '') + '" data-act="postop-fin-restore" style="margin-top:3px;"><span>' + (fn.restored ? '✓ ' : '') + '③ 편안한 체위·호출벨·수액/PCA 라인 정리 확인</span></button>' +
      '<div class="postop-vitsub" style="margin-top:4px;">④ 폐기물 분리배출 (트레이에서 끌어다 놓기)</div>' +
      rrow(w.sorted.gauze, '사용한 장갑·소독솜·배액 묻은 거즈 → 의료폐기물 전용 용기') +
      rrow(w.sorted.pack, '겉포장·포장재 → 일반 폐기물함') +
      rrow(S.hyg3.done, '⑤ 마무리 손위생') +
      '<button type="button" class="postop-cta postop-cardbtn" data-act="postop-fin-hyg" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hyg3.done ? '마무리 손위생 완료 ✓' : '마무리 손위생 →') + '</button>' +
      '<div class="postop-note">' + (fn.checklist && fn.rails && w.done && S.hyg3.done ? '물품 정리·난간·폐기물·손위생 ✓ — [간호 완료 →]' : '물품 정리·난간·폐기물·마무리 손위생을 모두 마쳐야 해요 — 누락 −2!') + '</div></div>';
  }
  function overlayFinal() {
    var fn = S.fin, w = fn.waste, h = '';
    var top = POS.rail.top, bot = POS.rail.bot;
    var kv = fn.railV == null ? bot : Math.max(top, Math.min(bot, fn.railV));
    if (!fn.rails && S.drag && S.drag.mode === 'rail') kv = S.drag.v;
    h += '<div class="postop-railtrack" id="postop-railtrack" style="left:' + (POS.rail.x * 100) + '%;top:' + (top * 100) + '%;height:' + ((bot - top) * 100) + '%;">' +
      '<div class="postop-railzone" style="top:0;height:' + Math.round((0.34 - top) / (bot - top) * 100) + '%;"><span>올림 ✓</span></div>' +
      '<div class="postop-railbar' + (fn.rails ? ' up' : '') + '"></div>' +
      '<button type="button" class="postop-railknob" id="postop-railknob" data-rail="1" style="top:' + ((kv - top) / (bot - top) * 100).toFixed(1) + '%;" aria-label="침대 난간 손잡이 — 위로 끌어 올리기"><span>' + (fn.rails ? '난간 올림 ✓' : '끌어 올리기') + '</span></button>' +
      '<div class="postop-railcap">' + (fn.rails ? '난간 올림 ✓ · 낙상 예방' : '침대 난간') + '</div></div>';
    if (w.sorted.pack) h += '<div class="postop-binitem" style="left:20%;top:34%;"><span class="postop-bin-ic">' + ic('pack') + '</span></div>';
    if (w.sorted.gauze) h += '<div class="postop-binitem" style="left:74%;top:30%;"><span class="postop-bin-ic">' + ic('gloves') + '</span></div>';
    h += finalCardHTML();
    h += chipBot('난간 ' + (fn.rails ? '✓' : '✗') + ' · 폐기물 ' + ((w.sorted.gauze ? 1 : 0) + (w.sorted.pack ? 1 : 0)) + '/2 · 손위생 ' + (S.hyg3.done ? '✓' : '✗'));
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="postop-card postop-stepcard postop-recstep" id="postop-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="postop-vitsub">드레싱·삽입부위 상태, 배액 양상(양·색·투명도), 음압 유지·고정, PCA 처방·잔여량·교육 내용, V/S·NRS 통증을 기록하세요.</div>' +
      '<button type="button" class="postop-cta postop-cardbtn" data-act="postop-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'recordstep') return suppliesScene();
    if (id === 'check' || id === 'wound') return jpScene();
    if (id === 'drainprep') return suppliesScene();
    if (id === 'measure') return hemoScene();
    if (id === 'vacuum') return (S && S.vac && S.vac.phase === 'hemo') ? hemoScene() : jpScene();
    if (id === 'pcacheck' || id === 'pcaedu' || id === 'pcamon') return pcaScene();
    if (id === 'final') return wasteScene();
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
      h += '<div class="postop-card postop-rxcard" id="postop-rxcard">' +
        '<div class="t">📋 수술 후 간호 처방 · <span class="postop-rxtp">POSTOP</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">JP drain · Hemovac 배액통 · 배액 측정컵(눈금 계량컵) · 소독솜(알코올 스왑) · 일회용 장갑 · IV PCA 펌프 · 간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="postop-chip postop-countchip">🧺 담은 물품 <b id="postop-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="postop-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += overlayCheck();
    } else if (id === 'wound') {
      h += overlayWound();
    } else if (id === 'drainprep') {
      h += overlayDrainPrep();
    } else if (id === 'measure') {
      h += overlayMeasure();
    } else if (id === 'vacuum') {
      h += overlayVacuum();
    } else if (id === 'pcacheck') {
      h += overlayPcaCheck();
    } else if (id === 'pcaedu') {
      h += overlayPcaEdu();
    } else if (id === 'pcamon') {
      h += overlayPcaMon();
    } else if (id === 'final') {
      h += overlayFinal();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += chipTop('수술 후 간호 완료 · ' + esc(S.patient.name) + ' (' + esc(S.patient.dx) + ')');
    }
    M.refs.ov.innerHTML = h;
  }
  function toolsOf(id) {
    if (id === 'drainprep') return [
      { key: 'gloves', name: '일회용 장갑', sub: '장갑함 위로 끌기', kind: 'gloves' },
      { key: 'pad', name: '방수포', sub: '침상에 끌어 배치', kind: 'drape' },
      { key: 'clamp', name: 'clamp(잠금)', sub: '배액관 위쪽에 끌기', kind: 'clamp' },
      { key: 'cup', name: '눈금 계량컵', sub: '배출구 아래로 끌기', kind: 'cup' }
    ];
    if (id === 'measure' && S && S.measure && S.measure.phase === 'swab') return [{ key: 'swab', name: '알코올 소독솜', sub: '배출구·마개 위로', kind: 'swab' }];
    if (id === 'vacuum' && S && S.vac && S.vac.phase === 'hemo' && !S.vac.reswab) return [{ key: 'swab', name: '알코올 소독솜', sub: '배출구·마개 재소독', kind: 'swab' }];
    if (id === 'final') return [
      { key: 'gauze', name: '사용한 장갑·소독솜·배액 묻은 거즈', sub: '의료폐기물 전용 용기', kind: 'gloves' },
      { key: 'pack', name: '겉포장·포장재', sub: '일반 폐기물함', kind: 'pack' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'final') return !!S.fin.waste.sorted[key];
    if (id === 'drainprep') return !!S.drainprep[key];
    if (id === 'measure') return key === 'swab' ? !!S.measure.swab : false;
    if (id === 'vacuum') return key === 'swab' && !!S.vac.reswab;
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="postop-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '도구를 무대로 끌어다 놓으세요 (누르기 아님)';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="postop-tray-item' + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"' + (done ? ' disabled' : '') + '><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.anes && c.conscious && c.vs && c.pain && c.explained; }
  function woundReady() { var w = S.wound; return w.dressing && w.edge && w.tubing && w.fix && (!S.bleed || w.bleedDone); }
  function dpReady() { var d = S.drainprep; return d.gloves && d.pad && d.clamp && d.cup; }
  function msReady() { var m = S.measure; return m.swab && m.drained && m.charOk && m.volOk && (!S.bleed || m.bleedDone); }
  function vacReady() { var v = S.vac; return v.jp === 'press' && v.hemo === 'press' && v.reswab && v.unclamp && v.pos === 'low'; }
  function pcaCheckReady() { var c = S.pcacheck; return c.order && c.lock && c.remain && c.line && c.pump && c.site; }
  function pcaEduReady() { var e = S.pcaedu; return e.who === 'self' && e.lock === 'lock' && e.how && e.adverse && e.teachBack; }
  function pcaMonReady() { var m = S.pcamon; return m.sed && m.rr && m.spo2 && m.naus && m.bp && m.site && m.urine && (!m.branch || m.act === 'ok'); }
  function finalBase() { var f = S.fin; return f.checklist && f.rails && f.waste.done; }
  function finalReady() { return finalBase() && S.hyg3.done; }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="postop-cta sub" data-act="postop-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="postop-cta" data-act="postop-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="postop-cta" data-act="postop-check-done"' + ((S.hyg.count > 0 && S.check.openQ === 'open' && S.check.matched.name && S.check.matched.reg) ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'wound') {
      h = '<button type="button" class="postop-cta" data-act="postop-wound-done">확인 완료 →</button>';
    } else if (id === 'drainprep') {
      h = '<button type="button" class="postop-cta" data-act="postop-dp-done">준비 완료 →</button>';
    } else if (id === 'measure') {
      h = '<button type="button" class="postop-cta" data-act="postop-ms-done"' + ((S.measure.charOk && S.measure.volOk) ? '' : ' disabled') + '>측정 완료 →</button>';
    } else if (id === 'vacuum') {
      h = '<button type="button" class="postop-cta" data-act="postop-vc-done">음압 재설정 완료 →</button>';
    } else if (id === 'pcacheck') {
      h = '<button type="button" class="postop-cta" data-act="postop-pc-done">확인 완료 →</button>';
    } else if (id === 'pcaedu') {
      h = '<button type="button" class="postop-cta" data-act="postop-ed-done"' + ((S.pcaedu.who && S.pcaedu.lock) ? '' : ' disabled') + '>교육 완료 →</button>';
    } else if (id === 'pcamon') {
      h = '<button type="button" class="postop-cta" data-act="postop-mn-done">모니터링 완료 →</button>';
    } else if (id === 'final') {
      h = '<button type="button" class="postop-cta" data-act="postop-final-done">간호 완료 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="postop-cta" data-act="postop-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false;
    if (hk === 'jp' && !S.vac.jpPress) { S.vac.jpT = 0; reset = true; if (!silent) toast('끝까지 꾹 누르고 있어야 공기가 빠지고 완전히 압착돼요 — JP 벌브', 'info'); }
    else if (hk === 'hemo' && !S.vac.hemoPress) { S.vac.hemoT = 0; reset = true; if (!silent) toast('끝까지 꾹 누르고 있어야 Hemovac이 완전히 압착돼요', 'info'); }
    else if (hk === 'drain' && S.measure.phase === 'drain') { S.measure.pour = 0; reset = true; if (!silent) toast('끝까지 꾹 누르고 있어야 배액액이 계량컵에 다 받아져요', 'info'); }
    else if (hk === 'rr' && !S.pcamon.rr) { S.pcamon.rrT = 0; reset = true; if (!silent) toast('3초 동안 꾹 누르고 있어야 호흡수를 셀 수 있어요', 'info'); }
    var hb = document.getElementById('postop-hold-btn'); if (hb) hb.classList.remove('holding');
    if (reset) { paintOverlay(); instRefresh(); }
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k;
    if (hk === 'jp') {
      S.vac.jpT = Math.min(JP_HOLD, (S.vac.jpT || 0) + dt);
      var b1 = document.getElementById('postop-hold-bar'); if (b1) b1.style.width = Math.round(S.vac.jpT / JP_HOLD * 100) + '%';
      if (S.vac.jpT >= JP_HOLD) {
        S.hold = null; S.vac.jpPress = true; fx('ok');
        toast('JP 벌브 완전 압착 ✓ — 압착을 유지한 채 마개를 배출구 위로 끌어다 닫으세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    } else if (hk === 'hemo') {
      S.vac.hemoT = Math.min(JP_HOLD, (S.vac.hemoT || 0) + dt);
      var b2 = document.getElementById('postop-hold-bar'); if (b2) b2.style.width = Math.round(S.vac.hemoT / JP_HOLD * 100) + '%';
      if (S.vac.hemoT >= JP_HOLD) {
        S.hold = null; S.vac.hemoPress = true; fx('ok');
        toast('Hemovac 완전 압착 ✓ — 압착을 유지한 채 배출구·마개를 재소독하고 마개를 닫으세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    } else if (hk === 'drain') {
      S.measure.pour = Math.min(1, (S.measure.pour || 0) + dt / POUR_T);
      var b3 = document.getElementById('postop-hold-bar'); if (b3) b3.style.width = Math.round(S.measure.pour * 100) + '%';
      if (S.measure.pour >= 1) {
        S.hold = null; S.measure.drained = true; S.measure.phase = 'read'; fx('ok');
        toast('배액액을 모두 받았어요 — 눈금 슬라이더로 mL를 맞추고 양상을 고르세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    } else if (hk === 'rr') {
      S.pcamon.rrT = Math.min(RR_HOLD, (S.pcamon.rrT || 0) + dt);
      var b4 = document.getElementById('postop-hold-bar'); if (b4) b4.style.width = Math.round(S.pcamon.rrT / RR_HOLD * 100) + '%';
      if (S.pcamon.rrT >= RR_HOLD) {
        S.hold = null; S.pcamon.rr = true;
        if (S.respdep) { S.pcamon.branch = 'respdep'; S.pcamon.shown = true; fx('warn'); toast('⚠ 대상자가 몹시 졸려 하고 호흡수(RR) 10회/분(<12) — 호흡억제! PCA 중단·산소·기도 확인 후 즉시 보고하세요', 'warn'); }
        else { fx('ok'); toast('호흡수(RR) ' + rrVal() + '회/분 ✓ — 정상 범위 (12~20회/분)', 'ok'); }
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  function vslideFromClient(cx) {
    if (!S || !S.measure) return;
    var tr = document.getElementById('postop-vtrack'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var val = Math.round(f * MAXVOL / VOL_STEP) * VOL_STEP;
    S.measure.volVal = val; S.measure.vol = String(val);
    var pct = val / MAXVOL * 100;
    var kn = document.getElementById('postop-vknob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('postop-vfill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
    var vv = document.getElementById('postop-vval'); if (vv) vv.textContent = val + ' mL';
  }
  function volCheck() {
    if (!S || !S.measure) return;
    var m = S.measure; if (m.phase !== 'read') return;
    var val = Number(m.volVal || 0);
    var ok = Math.abs(val - S.drain.vol) <= 2;
    m.volOk = ok;
    if (ok) {
      fx('tap');
      toast('배액량 측정 ✓ — ' + S.drain.vol + 'mL / ' + S.drain.hours + '시간 (시간당 ' + S.drain.rate + 'mL/h)', 'ok');
      if (S.bleed && !m.bleedShown) { m.bleedShown = true; fx('warn'); toast('⚠ 선홍색 다량 배액 — 시간당 ' + S.drain.rate + 'mL/h (≥ ' + BLEED_RATE + 'mL/h) 출혈 의심! 즉시 담당 의료진에게 보고하세요', 'warn'); }
    } else if (val > 0) {
      fx('warn'); toast('눈금을 다시 확인하세요 — 배액면의 눈금을 읽어 주세요', 'info');
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function portRubAt(u, v) {
    var m = S.measure; if (m.phase !== 'scrub') return;
    var cells = PORT_CELLS, hit = 0, els = document.querySelectorAll('#postop-dmask i');
    for (var k = 0; k < cells.length; k++) {
      var c = cells[k];
      var dx = (c.u - u) / 0.022, dy = (c.v - v) / 0.030;
      if (dx * dx + dy * dy > 1.0) continue;
      if (m.pcov[k]) continue;
      m.pcov[k] = true; m.pcovN++; hit++;
      if (els[k]) els[k].classList.add('on');
    }
    if (hit) {
      fx('swab');
      var bar = document.getElementById('postop-msbar'); if (bar) bar.style.width = Math.round(ptPct() * 100) + '%';
      var ph = document.getElementById('postop-msph'); if (ph) ph.textContent = '② 배출구·마개를 문질러 소독하세요 — ' + Math.round(ptPct() * 100) + '%';
      if (m.pcovN / m.ptot >= SCRUB_NEED) swabDone();
    }
  }
  function swabDone() {
    var m = S.measure; if (m.swab) return;
    m.swab = true; m.phase = 'open'; if (S.drainprep) S.drainprep.swab = true;
    fx('ok'); toast('배출구·마개 알코올 소독 ✓ — 이제 [마개 열기] 표시를 누르세요', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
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
    var f = document.querySelector('.postop-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.postop-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('postop-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="postop-cover" id="postop-hyg-cover"><div class="postop-hygcard">' +
      '<div class="postop-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="postop-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="postop-hyg-body">' +
        '<div class="postop-hyg-frame" id="postop-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="postop-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="postop-hyg-img" id="postop-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="postop-hyg-ring" id="postop-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="postop-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="postop-hyg-step">' + methodName + '</div><div class="postop-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="postop-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="postop-hyg-cta"><button type="button" data-act="postop-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="postop-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="postop-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="postop-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="postop-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="postop-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="postop-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="postop-emr" id="postop-emr"><div class="postop-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="postop-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="postop-emr-sec"><div class="h">대상자</div>' +
        '<div class="postop-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="postop-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="postop-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="postop-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="postop-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="postop-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="postop-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="postop-emr-row"><span>활력징후</span><b>BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%</b></div></div>' +
      '<div class="postop-emr-sec"><div class="h">수술 후 간호 처방</div>' +
        '<div class="postop-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="postop-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="postop-emr-row"><span>배액 기록</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="postop-emr-row"><span>배액관 관리</span><b>JP drain·Hemovac: 위쪽 잠금(clamp) → 배출구·마개 알코올 소독 → 눈금 계량컵에 담아 양·색·투명도 측정 → 완전 압착해 음압 유지 닫기 → 잠금 해제 → 수술 부위보다 낮은 위치 고정</b></div>' +
        '<div class="postop-emr-row"><span>출혈 기준</span><b>선홍색 다량 배액 ' + BLEED_RATE + 'mL/시간 이상(시간당 배액량 = 배액량 ÷ 시간) → 출혈 의심, 즉시 담당 의료진 보고 · V/S 확인</b></div>' +
        '<div class="postop-emr-row"><span>IV PCA 처방</span><b>' + pcaRxText() + ' · 잔여량·연결 라인·삽입부위 점검</b></div>' +
        '<div class="postop-emr-row"><span>PCA 부작용</span><b>과다 진정 · 호흡억제(RR < ' + RR_MIN + ') · 오심·구토 · 어지럼 → 즉시 PCA 중단·잠금, 산소·기도 확인, V/S 측정 후 보고</b></div>' +
        '<div class="postop-emr-row"><span>원칙</span><b>개방형 대상자 확인 · 보호자 대리 버튼 금지(본인 직접) · 잠금시간 ' + LOCK_LO + '~' + LOCK_HI + '분 · 폐기물 분리배출 · 낙상 예방(난간·호출벨)</b></div></div>' +
      '</div>';
  }
  function respTextOf() {
    if (S.bleed && S.measure.bleedDone) return '수술 부위 선홍색 다량 배액(시간당 ' + S.drain.rate + 'mL)을 보여 즉시 담당 의료진에게 보고하고 활력징후·출혈량을 확인함';
    if (S.respdep && S.pcamon.act === 'ok') return 'PCA 사용 후 몹시 졸리고 호흡수가 분당 10회로 저하됨 — PCA 중단·산소 공급 후 즉시 담당 의료진에게 보고함';
    if (S.nausea && S.pcamon.act === 'ok') return '심한 오심·구토를 호소함 — PCA 잠금·중단하고 담당 의료진에게 보고함';
    if (S.hypot && S.pcamon.act === 'ok') return '혈압 저하(BP 88/52)·어지럼을 호소함 — PCA 중단·산소 공급 후 즉시 담당 의료진에게 보고함';
    if (S.sedation && S.pcamon.act === 'ok') return '깨워도 반응이 느린 과다 진정을 보임 — PCA 중단 후 즉시 담당 의료진에게 보고함';
    if (S.peds) return '보호자가 “아이가 아파서 버튼을 대신 눌러도 되나요?”라고 요청함 — 본인만 직접 누르도록 교육함';
    return '수술 부위 통증(NRS 5점)을 호소함 — 통증 사정 후 IV PCA 교육·진통 조절을 시행함';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '');
    if (/호소함/.test(c)) return c;
    return c + ' — 수술 부위 통증·배액통 팽창감을 호소함';
  }
  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals, d = S.drain;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var woundTxt = '수술 부위 드레싱 상태·배액관 꺾임·당김·막힘 없음·고정 양호' + (S.bleed ? ' · 선홍색 출혈 소견 → 즉시 담당 의료진에게 보고' : ' · 부종·발적 없음');
    var drainTxt = esc(d.charName) + ' · ' + d.vol + 'mL / ' + d.hours + '시간 (시간당 ' + d.rate + 'mL/h)' + (S.bleed ? ' · 선홍색 다량 배액 → 출혈 의심 보고' : ' · 양·색·냄새 정상 범위');
    var h = '<div class="postop-cover" id="postop-rec-cover"><div class="postop-record">' +
      '<div class="postop-rec-hd"><b>🗒 간호기록지 · 수술 후 간호</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="postop-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="postop-rec-body">' +
        '<div class="postop-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="postop-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="postop-rec-sec"><div class="lb">수술 후 간호 기록 <em>직접 확인·수행한 내용</em></div><div class="postop-rec-grid">' +
          '<div class="postop-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="postop-rec-field"><span>대상자 확인 · 사정</span><b>개방형 확인·입원팔찌↔처방지 대조 · 의식 명료 ✓ · 통증 NRS 5점/10 ✓</b></div>' +
          '<div class="postop-rec-field"><span>드레싱 · 삽입부위</span><b>' + esc(woundTxt) + '</b></div>' +
          '<div class="postop-rec-field"><span>배액 양상(양·색·투명도)</span><b>' + drainTxt + '</b></div>' +
          '<div class="postop-rec-field"><span>음압 유지 · 고정</span><b>JP 벌브·Hemovac 완전 압착 후 마개 닫아 음압 유지 · 배출구 알코올 재소독 · 잠금 해제 후 배액 확인 · 수술 부위보다 낮은 위치 고정</b></div>' +
          '<div class="postop-rec-field"><span>IV PCA 처방 · 점검</span><b>' + esc(pcaRxText()) + ' · 잔여량 확인 · 연결 라인·삽입부위 양호</b></div>' +
          '<div class="postop-rec-field"><span>IV PCA 교육</span><b>통증이 심해지기 전에 대상자 본인이 직접 버튼 · 잠금시간(' + LOCK_LO + '~' + LOCK_HI + '분) 동안 연속으로 눌러도 중복 주입 없음 · 과다 진정·호흡억제(RR < ' + RR_MIN + ')·오심·구토·어지럼 시 즉시 알림 · 이해도 확인 ✓</b></div>' +
          '<div class="postop-rec-field"><span>V/S · NRS</span><b>' + esc(vitalsLine(v)) + ' · SpO₂ ' + v.spo2 + '% · NRS 5점/10</b></div>' +
          '<div class="postop-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="postop-rec-field"><span>마무리</span><b>물품 정리 ✓ · 폐기물 분리배출 ✓ · 침대 난간 올리기·호출벨 ✓ · 마무리 손위생 ✓' + (S.fin.restored ? ' · 편안한 체위·라인 정리 ✓' : '') + '</b></div>' +
        '</div></div>' +
        '<div class="postop-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="postop-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="postop-rec-check' + (on ? ' on' : '') + '" data-act="postop-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="postop-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="postop-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="postop-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="postop-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="postop-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="postop-rec-note" id="postop-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="postop-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="postop-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = ['이상 반응 없음', '수술 부위 통증(NRS 5점)을 호소함 — 통증 사정·PCA 교육 시행', '선홍색 다량 배액(출혈 의심) — 즉시 담당 의료진에게 보고', '과다 진정·호흡억제(RR 10회/분) — PCA 중단 후 즉시 보고', '심한 오심·구토를 호소함 — PCA 잠금·중단 후 보고', '저혈압·어지럼을 호소함 — PCA 중단 후 즉시 보고', '보호자가 PCA 버튼을 대신 눌러 주겠다고 요청함 — 본인만 누르도록 교육'];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="postop-cover" id="postop-res-cover"><div class="postop-result">' +
      '<div class="postop-res-top">' +
        '<div class="postop-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="postop-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 13</div><h2>13 수술 후 간호</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="postop-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="postop-res-body">' +
        '<div class="postop-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="postop-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="postop-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="postop-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="postop-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="postop-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="postop-res-ft"><button type="button" class="retry" data-act="postop-retry">다시 연습하기</button><button type="button" class="exit" data-act="postop-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="postop-cover postop-exitcover" id="postop-exitcover"><div class="postop-exitcard" role="dialog" aria-modal="true" aria-labelledby="postop-exit-title">' +
      '<div class="postop-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="postop-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="postop-exit-actions"><button type="button" class="stay" data-act="postop-exit-stay">계속 연습</button><button type="button" class="leave" data-act="postop-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#postop-hyg-img');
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
    if (id === 'wound') S.wound = newWound();
    if (id === 'drainprep') S.drainprep = newDrainPrep();
    if (id === 'measure') S.measure = newMeasure();
    if (id === 'vacuum') S.vac = newVac();
    if (id === 'pcacheck') S.pcacheck = newPcaCheck();
    if (id === 'pcaedu') S.pcaedu = newPcaEdu();
    if (id === 'pcamon') S.pcamon = newPcaMon();
    if (id === 'final') S.fin = newFinal();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(13, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(13, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__POSTOP2_SESSION = { key: (window.__POSTOP2_SESSION && window.__POSTOP2_SESSION.key) || '13postop|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.postop-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'postop-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function dragIcon(k) { return k === 'band' ? 'band' : k === 'edge' ? 'tape' : (k === 'jpcap' || k === 'hemocap') ? 'cap' : k === 'jpclamp' ? 'clamp' : k === 'druglabel' ? 'pillcard' : k === 'tubing' ? 'tube' : 'box'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'postop-hyg-cover') { closeHyg(); return; }
    if (t.id === 'postop-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.postop-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.postop-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#postop-fx')) return;
    if (S.complete && t.closest && t.closest('#postop-frame')) return;
    if (S.done) return;
    /* ── 홀드 버튼 (JP/Hemovac 압착 · 배액액 배출 · 호흡수 세기) ── */
    var hb = t.closest && t.closest('.postop-holdbtn');
    if (hb) {
      try { e.preventDefault(); } catch (erH) {}
      S.hold = { k: hb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      fx('tap');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 (팔찌 · 드레싱 가장자리 · 마개 · clamp · 라벨 · 연결선) ── */
    var di = t.closest && t.closest('.postop-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 난간 손잡이 드래그 ── */
    var rl = t.closest && t.closest('.postop-railknob');
    if (rl) {
      if (id !== 'final' || S.fin.rails) return;
      S.drag = { mode: 'rail', v: S.fin.railV == null ? POS.rail.bot : S.fin.railV, lastY: e.clientY };
      try { e.preventDefault(); } catch (erR) {}
      return;
    }
    /* ── 배액량 눈금 슬라이더 ── */
    var vs = t.closest && t.closest('.postop-vknob, .postop-vtrack');
    if (vs) {
      if (id !== 'measure' || S.measure.phase !== 'read') return;
      S.drag = { mode: 'vslide', id: e.pointerId == null ? 1 : e.pointerId };
      vslideFromClient(e.clientX);
      try { e.preventDefault(); } catch (erV) {}
      return;
    }
    /* ── 배출구·마개 소독솜 문지름 ── */
    if (id === 'measure' && S.measure.phase === 'scrub') {
      var uvS = uvFromClient(e.clientX, e.clientY);
      if (uvS && inZone(uvS.u, uvS.v, POS.port)) {
        S.drag = { mode: 'rub', lastX: e.clientX, lastY: e.clientY };
        try { e.preventDefault(); } catch (erS) {}
        portRubAt(uvS.u, uvS.v);
        return;
      }
    }
    /* ── 트레이 도구 (끌어다 놓기 전용) ── */
    var trIt = t.closest && t.closest('.postop-tray-item');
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
    if (S.drag && S.drag.mode === 'rub') {
      var uvR = uvFromClient(e.clientX, e.clientY);
      if (uvR && inZone(uvR.u, uvR.v, POS.port)) portRubAt(uvR.u, uvR.v);
      return;
    }
    if (S.drag && S.drag.mode === 'vslide') { vslideFromClient(e.clientX); return; }
    if (S.drag && S.drag.mode === 'rail') {
      var dR = S.drag; var dy = e.clientY - dR.lastY; dR.lastY = e.clientY;
      var fR = frameBox();
      if (fR && fR.h) dR.v = Math.max(POS.rail.top, Math.min(POS.rail.bot, dR.v + dy / fR.h));
      var kn = document.getElementById('postop-railknob');
      if (kn) kn.style.top = ((dR.v - POS.rail.top) / (POS.rail.bot - POS.rail.top) * 100).toFixed(1) + '%';
      return;
    }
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
    if (d.mode === 'rail') {
      S.drag = null;
      if (d.v <= 0.34) {
        S.fin.railV = d.v; S.fin.rails = true; fx('snap');
        toast('침대 난간 올림 ✓ — 낙상 예방', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      } else {
        S.fin.railV = POS.rail.bot; fx('tap');
        toast('난간 손잡이를 맨 위 구간까지 끌어 올려야 해요', 'info');
        paintOverlay();
      }
      return;
    }
    if (d.mode === 'rub') { S.drag = null; return; }
    if (d.mode === 'vslide') { S.drag = null; volCheck(); return; }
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
    if (t.id === 'postop-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'postop-exitcover' || (tgtC.classList && tgtC.classList.contains('postop-cover')))) return;
    }
    if (e.target && e.target.id === 'postop-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#postop-emr') && !e.target.closest("[data-act='postop-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#postop-emr') && !e.target.closest("[data-act='postop-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.postop-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 수술 후 간호에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 14) { toast('카트 선반이 가득 찼어요 (최대 14개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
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
    if (act === 'postop-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'postop-exit-stay') { stayInSim(); return; }
    if (act === 'postop-exit-leave') { exitToHome(); return; }
    if (act === 'postop-count-skip') { skipCountdown(); return; }
    if (act === 'postop-retry') { retry(); return; }
    if (act === 'postop-exit') { exitToHome(); return; }
    if (act === 'postop-hyg') {
      var mode = id === 'final' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'postop-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'postop-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'postop-hyg-close') { closeHyg(); return; }
    if (act === 'postop-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'postop-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·수술 정보·의식·V/S·통증 사정 ── */
    if (act === 'postop-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed';
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요 (−2)', 'closed-q', 2);
        paintOverlay(); instRefresh(); return;
      }
      if (S.hyg.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — 대상자가 스스로 이름을 말하게 했어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-ccheck') {
      if (id !== 'check') return;
      var ck = el.getAttribute('data-k');
      if (S.check.openQ !== 'open') { toast('먼저 개방형 질문으로 대상자를 확인하세요', 'info'); return; }
      if (ck === 'vspain') {
        if (S.check.vs && S.check.pain) return;
        S.check.vs = true; S.check.pain = true; fx('tap');
        toast('기저 V/S(BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%) · 통증 NRS 5점/10 ✓', 'ok');
      } else {
        if (S.check[ck]) return;
        S.check[ck] = true; fx('tap');
        toast(ck === 'anes' ? '수술·마취 정보 확인 ✓ — 수술명·마취 방법·수술 시각' : ck === 'conscious' ? '의식 명료 확인 ✓ — 지남력·기면 없음' : '수술 후 간호(배액관 관리·IV PCA) 목적·절차 설명 ✓', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open' || !S.check.matched.name || !S.check.matched.reg) { toast('대상자 확인을 완료하세요', 'info'); return; }
      if (!S.check.anes) { addErr('anes', '수술·마취 정보(수술명·마취 방법·수술 시각) 확인 누락 (−2)', 'anes-miss', 2); return; }
      if (!S.check.conscious) { addErr('conscious', '대상자 의식 상태 확인 누락 — 수술 후 의식 사정 (−2)', 'conscious-miss', 2); return; }
      if (!S.check.vs) { addErr('vs', '기저 활력징후(V/S) 측정·확인 누락 — 수술 후 기준값 (−2)', 'vs-miss', 2); return; }
      if (!S.check.pain) { addErr('pain', '통증(NRS) 사정 누락 — 수술 후 통증 사정 (−2)', 'pain-miss', 2); return; }
      if (!S.check.explained) { addErr('explain', '수술 후 간호(배액관·IV PCA) 목적·절차 설명 누락 (−2)', 'explain-miss', 2); return; }
      completeStep('손위생·대상자 확인·수술 정보·의식·V/S·통증 사정 완료'); return;
    }
    /* ── 3/11 수술 부위 드레싱·배액관 상태 확인 ── */
    if (act === 'postop-wd') {
      if (id !== 'wound') return;
      var wdk = el.getAttribute('data-k');
      if (S.wound[wdk]) return;
      if (wdk === 'dressing') {
        S.wound.dressing = true;
        if (S.bleed) { S.wound.bleedShown = true; fx('warn'); toast('⚠ 수술 부위 드레싱에 선홍색 혈성 삼출물 — 출혈 의심! 즉시 담당 의료진에게 보고하세요', 'warn'); }
        else { fx('tap'); toast('드레싱 상태 양호 ✓ — 소량 장액혈성 삼출물 · 발적·부종·오염 없음', 'ok'); }
      } else if (wdk === 'tubing') {
        S.wound.tubing = true; fx('tap');
        toast('배액관 개통성 확인 ✓ — 꺾임·접힘·막힘 없음', 'ok');
      } else if (wdk === 'fix') {
        S.wound.fix = true; fx('tap');
        toast('배액관 고정 상태 확인 ✓ — 삽입부위 당김·피부 손상 없음', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-wd-bleed') {
      if (id !== 'wound' || !S.wound.bleedShown || S.wound.bleedDone) return;
      var wk = el.getAttribute('data-k');
      if (wk === 'report') { S.wound.bleedAct = 'report'; S.wound.bleedDone = true; fx('tap'); toast('선홍색 출혈 소견을 즉시 담당 의료진에게 보고하고 활력징후·출혈량을 확인했어요 ✓', 'ok'); }
      else if (wk === 'observe') { S.wound.bleedAct = 'observe'; addErr('wound-bleed-ignore', '수술 부위 선홍색 출혈을 관찰만 하면 출혈 악화를 놓쳐요 — 즉시 담당 의료진에게 보고하고 활력징후·출혈량을 확인하세요 (−2)', 'wound-bleed-ignore', 2); }
      else { S.wound.bleedAct = 'record'; addErr('wound-bleed-noreport', '기록만 남기고 넘어가면 안 돼요 — 출혈 의심 시 즉시 담당 의료진에게 보고 (−2)', 'wound-bleed-noreport', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-wound-done') {
      if (id !== 'wound') return;
      if (!S.wound.dressing) { addErr('wound-dressing', '수술 부위 드레싱 상태 확인 누락 — 출혈·삼출물·부종·발적 (−2)', 'wound-dressing-miss', 2); return; }
      if (S.bleed && !S.wound.bleedDone) { addErr('wound-bleed', '선홍색 출혈을 확인하고도 보고하지 않았어요 — 즉시 담당 의료진에게 보고 (−2)', 'wound-bleed-miss', 2); return; }
      if (!S.wound.edge) { addErr('wound-edge', '헌 드레싱 가장자리(삼출물·발적) 확인 누락 — 교체 준비 (−2)', 'wound-edge-miss', 2); return; }
      if (!S.wound.tubing) { addErr('wound-tubing', '배액관 개통성 확인 누락 — 꺾임·접힘·막힘 (−2)', 'wound-tubing-miss', 2); return; }
      if (!S.wound.fix) { addErr('wound-fix', '배액관 고정 상태 확인 누락 — 삽입부위 당김·피부 손상 (−2)', 'wound-fix-miss', 2); return; }
      completeStep('수술 부위 드레싱·가장자리·배액관 개통성·고정 확인 완료'); return;
    }
    /* ── 4/11 배액관 비우기 준비 ── */
    if (act === 'postop-dp-done') {
      if (id !== 'drainprep') return;
      if (!S.drainprep.gloves) { addErr('dp-gloves', '일회용 장갑 착용 누락 (−2)', 'dp-gloves-miss', 2); return; }
      if (!S.drainprep.pad) { addErr('dp-pad', '방수포 침상 배치 누락 (−2)', 'dp-pad-miss', 2); return; }
      if (!S.drainprep.clamp) { addErr('dp-clamp', '배액관 위쪽 잠금(clamp) 누락 — 역류·공기 유입 방지 (−2)', 'dp-clamp-miss', 2); return; }
      if (!S.drainprep.cup) { addErr('dp-cup', '눈금 계량컵 배치 누락 — 배액량 측정 준비 (−2)', 'dp-cup-miss', 2); return; }
      completeStep('배액관 비우기 준비 완료'); return;
    }
    /* ── 5/11 배액물 비우기·측정 ── */
    if (act === 'postop-ms-open') {
      if (id !== 'measure' || S.measure.phase !== 'open') return;
      S.measure.phase = 'drain'; fx('tap');
      toast('마개 열림 ✓ — 배액통을 꾹 눌러 배액액을 계량컵에 받으세요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-ms-trap') {
      if (id !== 'measure') return;
      var mtr = el.getAttribute('data-k');
      if (mtr === 'noswab') addErr('dp-noswab', '배출구·마개 소독 없이 열면 감염 위험이 커져요 — 알코올 소독솜으로 문질러 닦은 뒤 열어야 합니다 (−2)', 'dp-noswab', 2);
      else addErr('dp-floor', '마개를 침대·바닥에 닿게 두면 오염돼요 — 소독한 뒤 공중에 들고 계세요 (−2)', 'dp-floor', 2);
      return;
    }
    if (act === 'postop-ms-char') {
      if (id !== 'measure' || S.measure.phase !== 'read') return;
      var mck = el.getAttribute('data-k');
      S.measure.char = mck; S.measure.charOk = (mck === S.drain.char);
      if (S.measure.charOk) { fx('tap'); toast('배액 양상 확인 ✓ — ' + S.drain.charName + ' (' + S.drain.desc + ')', 'ok'); }
      else { fx('warn'); toast('배액물의 색·투명도를 다시 확인하세요 — ' + (mck === 'serous' ? '장액성은 맑은 노란색이에요' : mck === 'blood' ? '혈성은 선홍색이에요' : '장액혈성은 연한 분홍빛이에요'), 'info'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-ms-bleed') {
      if (id !== 'measure' || !S.measure.bleedShown || S.measure.bleedDone) return;
      var mbk = el.getAttribute('data-k');
      if (mbk === 'report') { S.measure.bleedAct = 'report'; S.measure.bleedDone = true; fx('tap'); toast('배액량·색을 기록하고 활력징후 확인 후 담당 의료진에게 즉시 보고했어요 ✓', 'ok'); }
      else if (mbk === 'ignore') { S.measure.bleedAct = 'ignore'; addErr('ms-bleed-ignore', '선홍색 다량 배액을 기록 없이 그대로 두면 출혈을 놓쳐요 — 즉시 담당 의료진에게 보고 (−2)', 'ms-bleed-ignore', 2); }
      else { S.measure.bleedAct = 'squeeze'; addErr('ms-bleed-squeeze', '배액통을 세게 눌러 더 빼내면 출혈이 악화될 수 있어요 — 기록·V/S 확인 후 즉시 보고 (−2)', 'ms-bleed-squeeze', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-ms-done') {
      if (id !== 'measure') return;
      if (!S.measure.drained) { addErr('ms-drain', '배액액을 계량컵에 받지 않았어요 — 소독 → 마개 열기 → 꾹 눌러 배출 (−2)', 'ms-drain-miss', 2); return; }
      if (!S.measure.volOk) { addErr('ms-vol', '계량컵 눈금으로 배액량을 정확히 읽지 않았어요 (−2)', 'ms-vol-miss', 2); return; }
      if (!S.measure.charOk) { addErr('ms-char', '배액물 양상(색·투명도) 확인 누락 (−2)', 'ms-char-miss', 2); return; }
      if (S.bleed && !S.measure.bleedDone) { addErr('ms-bleed', '시간당 ' + S.drain.rate + 'mL의 선홍색 배액(≥ ' + BLEED_RATE + 'mL/h) — 출혈 의심 소견을 보고하지 않았어요. 즉시 담당 의료진에게 보고 (−2)', 'ms-bleed-miss', 2); return; }
      completeStep('배액물 측정·양상 관찰 완료 — ' + S.drain.charName + ' ' + S.drain.vol + 'mL'); return;
    }
    /* ── 6/11 JP 벌브 · Hemovac 음압 재설정 ── */
    if (act === 'postop-vc-pos') {
      if (id !== 'vacuum' || S.vac.phase !== 'jp') return;
      var vpk = el.getAttribute('data-k');
      if (vpk === 'low') {
        S.vac.pos = 'low'; fx('tap'); S.vac.phase = 'hemo'; S.hold = null;
        toast('수술 부위보다 낮은 위치에 고정 ✓ — 이제 Hemovac 배액통을 꾹 눌러 압착하세요', 'ok');
        paintAll();
      } else {
        S.vac.pos = 'high';
        addErr('vac-high', '배액통을 수술 부위보다 높은 위치에 걸면 역류·감염 위험이 있어요 — 수술 부위보다 낮은 위치에 고정해야 합니다 (−2)', 'vac-high', 2);
        paintOverlay(); instRefresh();
      }
      return;
    }
    if (act === 'postop-vc-blow') {
      if (id !== 'vacuum') return;
      S.vac.blown = true;
      addErr('vac-blow', '배액통 마개에 입을 대고 불면 감염 위험이 커져요 — 손으로 완전히 압착해 공기를 빼세요 (−2)', 'vac-blow', 2);
      return;
    }
    if (act === 'postop-vc-done') {
      if (id !== 'vacuum') return;
      if (!S.vac.jp) { addErr('vac-jp-miss', 'JP 벌브 음압 재설정 누락 — 완전히 압착 후 마개 닫기 (−2)', 'vac-jp-miss', 2); return; }
      if (S.vac.jp !== 'press') { addErr('vac-jp-air', 'JP 벌브 음압이 소실됐어요 — 완전히 압착한 상태에서 마개를 닫아야 합니다 (−2)', 'vac-jp-air', 2); return; }
      if (!S.vac.hemo) { addErr('vac-hemo-miss', 'Hemovac 음압 재설정 누락 — 끝까지 눌러 압착 후 마개 닫기 (−2)', 'vac-hemo-miss', 2); return; }
      if (S.vac.hemo !== 'press') { addErr('vac-hemo-air', 'Hemovac 음압이 소실됐어요 — 완전히 압착한 상태에서 마개를 닫아야 합니다 (−2)', 'vac-hemo-air', 2); return; }
      if (!S.vac.reswab) { addErr('vac-reswab', '마개 닫기 전 배출구·마개 알코올 재소독 누락 (−2)', 'vac-reswab-miss', 2); return; }
      if (!S.vac.unclamp) { addErr('vac-unclamp', '잠금 장치(clamp) 해제 후 배액 확인 누락 (−2)', 'vac-unclamp-miss', 2); return; }
      if (S.vac.pos !== 'low') {
        if (!S.vac.pos) { addErr('vac-pos-miss', '고정 위치 선택 누락 — 수술 부위보다 낮은 위치 (−2)', 'vac-pos-miss', 2); return; }
        addErr('vac-high', '고정 위치가 수술 부위보다 높아요 — 낮은 위치로 고정해야 합니다 (−2)', 'vac-high', 2); return;
      }
      completeStep('음압 재설정·낮은 위치 고정 완료'); return;
    }
    /* ── 7/11 IV PCA 장치 점검 ── */
    if (act === 'postop-pc') {
      if (id !== 'pcacheck') return;
      var pck = el.getAttribute('data-k');
      if (pck === 'pump') {
        if (S.pcacheck.pump) return;
        S.pcacheck.pump = true; S.pcacheck.pressed = true; fx('tap');
        toast('펌프 작동·배터리·잠금 상태 ✓ · 버튼 눌린 흔적(bolus 요청 ' + (2 + (S.pcaedu && S.pcaedu.taps ? S.pcaedu.taps : 0)) + '회) — 과도한 요청 없는지 확인', 'ok');
      } else {
        if (S.pcacheck[pck]) return;
        S.pcacheck[pck] = true; fx('tap');
        toast(pck === 'lock' ? '잠금시간(Lockout) ' + LOCK_LO + '~' + LOCK_HI + '분 확인 ✓' : pck === 'remain' ? '잔여량·1회 bolus 용량 확인 ✓ — 기저 1mL/h' : 'PCA 삽입부위 확인 ✓ — 부종·발적·통증 없음', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-pc-nolock') {
      if (id !== 'pcacheck') return;
      addErr('pc-nolock', '잠금시간 없이 버튼마다 계속 주입되게 설정하면 과다 투여 위험이 커요 — 잠금시간 ' + LOCK_LO + '~' + LOCK_HI + '분을 확인하세요 (−2)', 'pc-nolock', 2);
      return;
    }
    if (act === 'postop-pc-done') {
      if (id !== 'pcacheck') return;
      if (!S.pcacheck.order) { addErr('pc-order', 'IV PCA 처방 대조 누락 — 약명·기저 용량·bolus 확인 (−2)', 'pc-order-miss', 2); return; }
      if (!S.pcacheck.lock) { addErr('pc-lock', '잠금시간(Lockout) 확인 누락 — ' + LOCK_LO + '~' + LOCK_HI + '분 (−2)', 'pc-lock-miss', 2); return; }
      if (!S.pcacheck.remain) { addErr('pc-remain', '잔여량 확인 누락 (−2)', 'pc-remain-miss', 2); return; }
      if (!S.pcacheck.line) { addErr('pc-line', '연결 라인·삽입부위 점검 누락 (−2)', 'pc-line-miss', 2); return; }
      if (!S.pcacheck.pump) { addErr('pc-pump', '펌프 작동·배터리·눌린 흔적 확인 누락 (−2)', 'pc-pump-miss', 2); return; }
      if (!S.pcacheck.site) { addErr('pc-site', 'PCA 삽입부위 피부 상태(부종·발적·통증) 확인 누락 (−2)', 'pc-site-miss', 2); return; }
      completeStep('IV PCA 장치 점검 완료'); return;
    }
    /* ── 8/11 IV PCA 대상자 교육 ── */
    if (act === 'postop-ed-btn') {
      if (id !== 'pcaedu') return;
      S.pcaedu.taps = (S.pcaedu.taps || 0) + 1;
      if (!S.pcaedu.how) {
        S.pcaedu.how = true; fx('tap');
        toast('PCA 버튼 1회 누름 ✓ — 정해진 용량 1회 bolus 주입 · 잠금시간 ' + LOCK_LO + '~' + LOCK_HI + '분 시작', 'ok');
      } else if (S.pcaedu.lock !== 'lock') {
        S.pcaedu.lock = 'lock'; fx('tap');
        toast('잠금시간(Lockout) 중 — 다시 눌러도 중복 주입되지 않아요 ✓ (' + LOCK_LO + '~' + LOCK_HI + '분)', 'ok');
      } else {
        toast('잠금시간이 끝나야 다시 주입돼요 — 통증이 심해지기 전에 미리 누르세요', 'info');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-ed-who') {
      if (id !== 'pcaedu') return;
      var ewk = el.getAttribute('data-k');
      S.pcaedu.who = ewk;
      if (ewk === 'self') { fx('tap'); toast('대상자 본인이 통증이 심해지기 전에 직접 버튼 ✓', 'ok'); }
      else if (ewk === 'family') { fx('warn'); addErr('edu-family', '보호자·가족이 대신 버튼을 누르면 대상자 상태 확인 없이 과다 투여될 수 있어요 — 본인만 직접 누르도록 교육 (−2)', 'edu-family', 2); }
      else { fx('warn'); addErr('edu-hold', '통증을 참았다가 한 번에 여러 번 눌러도 잠금시간 동안 중복 주입되지 않아요 — 통증이 심해지기 전에 본인이 미리 누르도록 교육 (−2)', 'edu-hold', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-ed') {
      if (id !== 'pcaedu') return;
      var edk = el.getAttribute('data-k');
      if (edk === 'teachBack') {
        if (S.pcaedu.teachBack) return;
        if (!(S.pcaedu.who === 'self' && S.pcaedu.how && S.pcaedu.lock === 'lock' && S.pcaedu.adverse)) { toast('먼저 본인 직접·버튼/잠금시간 체험·부작용 교육을 마친 뒤 이해도를 확인하세요', 'info'); return; }
        S.pcaedu.teachBack = true; fx('ok');
        toast('대상자 시범·이해도 확인(되묻기) ✓ — “통증 심해지기 전에 본인이 직접 누르세요”', 'ok');
      } else {
        if (S.pcaedu[edk]) return;
        S.pcaedu[edk] = true; fx('tap');
        toast('PCA 부작용 교육 ✓ — 과다 진정·호흡억제(RR < ' + RR_MIN + ')·오심·구토·어지럼 시 즉시 알리기', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-ed-dizzy') {
      if (id !== 'pcaedu') return;
      addErr('edu-dizzy', '어지럼증은 PCA 부작용일 수 있어요 — “정상이니 참으세요”가 아니라 즉시 알리도록 교육해야 합니다 (−2)', 'edu-dizzy', 2);
      return;
    }
    if (act === 'postop-ed-done') {
      if (id !== 'pcaedu') return;
      if (S.pcaedu.who !== 'self') { addErr('edu-who', '버튼은 대상자 본인이 통증이 심해지기 전에 직접 누르도록 교육해야 합니다 (보호자 대리 금지, −2)', 'edu-who-miss', 2); return; }
      if (S.pcaedu.lock !== 'lock') { addErr('edu-lockmiss', '잠금시간(Lockout) 동안 연속으로 눌러도 중복 주입되지 않음을 교육하세요 (−2)', 'edu-lock-miss', 2); return; }
      if (!S.pcaedu.how) { addErr('edu-how', 'PCA 사용법(버튼 1회 = 정해진 용량 주입) 교육 누락 (−2)', 'edu-how-miss', 2); return; }
      if (!S.pcaedu.adverse) { addErr('edu-adverse', 'PCA 부작용(과다 진정·호흡억제·오심·구토·어지럼 시 즉시 알리기) 교육 누락 (−2)', 'edu-adverse-miss', 2); return; }
      if (!S.pcaedu.teachBack) { addErr('edu-teach', '대상자 시범·이해도 확인(되묻기) 누락 (−2)', 'edu-teach-miss', 2); return; }
      completeStep('IV PCA 대상자 교육 완료'); return;
    }
    /* ── 9/11 PCA 부작용 모니터링·대처 ── */
    if (act === 'postop-mn') {
      if (id !== 'pcamon') return;
      var mnk = el.getAttribute('data-k');
      if (S.pcamon[mnk]) return;
      S.pcamon[mnk] = true; fx('tap');
      if (mnk === 'naus' && S.nausea) { S.pcamon.branch = 'nausea'; S.pcamon.shown = true; fx('warn'); toast('⚠ 심한 오심·구토를 호소 — PCA 잠금·중단하고 담당 의사에게 보고하세요', 'warn'); }
      else if (mnk === 'bp' && S.hypot) { S.pcamon.branch = 'hypot'; S.pcamon.shown = true; fx('warn'); toast('⚠ BP 88/52 mmHg 저혈압·어지럼 — PCA 중단·산소 공급 후 즉시 보고하세요', 'warn'); }
      else if (mnk === 'sed' && S.sedation) { S.pcamon.branch = 'sedation'; S.pcamon.shown = true; fx('warn'); toast('⚠ 깨워도 반응이 느린 과다 진정 — PCA 중단·산소·기도 확인 후 즉시 보고하세요', 'warn'); }
      else if (mnk === 'sed') toast('진정도 확인 ✓ — 각성 상태 양호(졸림 없음)', 'ok');
      else if (mnk === 'spo2') toast('SpO₂ ' + S.vitals.spo2 + '% ✓ — ' + (S.vitals.spo2 < 95 ? '저하 주의' : '정상 범위'), 'ok');
      else if (mnk === 'naus') toast('오심·구토 없음 ✓', 'ok');
      else if (mnk === 'bp') toast('혈압 ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg · NRS 5점 — 안정 ✓', 'ok');
      else if (mnk === 'site') toast('PCA 삽입부위 확인 ✓ — 부종·발적·통증 없음', 'ok');
      else if (mnk === 'urine') toast('소변량 확인 ✓ — 최근 6시간 480mL (≥0.5mL/kg/h) · 소변 저류 없음', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-mn-act') {
      if (id !== 'pcamon' || !S.pcamon.shown || !S.pcamon.branch || S.pcamon.act === 'ok') return;
      var mak = el.getAttribute('data-k');
      if (mak === '0') { S.pcamon.act = 'ok'; fx('tap'); toast('즉시 PCA 중단·잠금, 산소·기도 확인, V/S 측정 후 3초 이내 담당 의사에게 보고했어요 ✓', 'ok'); }
      else { S.pcamon.act = 'bad'; addErr('mn-' + S.pcamon.branch, 'PCA 부작용 이상 반응을 무시하거나 임의 처치하면 위험해요 — 즉시 PCA 중단·잠금, 산소·기도 확인, V/S 측정 후 담당 의사에게 보고하세요 (−2)', 'mn-bad-' + S.pcamon.branch, 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-mn-done') {
      if (id !== 'pcamon') return;
      if (!S.pcamon.sed || !S.pcamon.rr || !S.pcamon.spo2 || !S.pcamon.naus || !S.pcamon.bp || !S.pcamon.site || !S.pcamon.urine) { addErr('mn-miss', 'PCA 부작용 모니터링 항목(진정도·호흡수·SpO₂·오심·혈압·삽입부위·소변량)이 빠졌어요 (−2)', 'mn-miss', 2); return; }
      if (S.pcamon.branch && S.pcamon.act !== 'ok') {
        var bnames = { respdep: '호흡억제(RR 10회/분)', nausea: '심한 오심·구토', hypot: '저혈압·어지럼', sedation: '과다 진정' };
        addErr('mn-noreport', bnames[S.pcamon.branch] + ' 이상 반응을 확인하고도 조치하지 않았어요 — 즉시 PCA 중단·잠금, 산소·기도 확인, V/S 측정 후 담당 의사에게 보고 (−2)', 'mn-noreport', 2); return;
      }
      completeStep(S.pcamon.branch ? 'PCA 부작용 대처 완료 — ' + BRANCH_TEXT[S.pcamon.branch].title : 'PCA 부작용 모니터링 완료 — 이상 없음'); return;
    }
    /* ── 10/11 물품 정리·낙상 예방·폐기물·마무리 손위생 ── */
    if (act === 'postop-fin-check') {
      if (id !== 'final') return;
      S.fin.checklist = !S.fin.checklist; fx('tap');
      if (S.fin.checklist) toast('사용한 물품 정리 ✓ — 배액관·PCA 라인 당김 없게 정리', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-fin-restore') {
      if (id !== 'final') return;
      S.fin.restored = !S.fin.restored; fx('tap');
      if (S.fin.restored) toast('편안한 체위·호출벨·수액/PCA 라인 정리 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'postop-fin-hyg') { if (id !== 'final') return; openHyg('final', 'gel'); return; }
    if (act === 'postop-final-done') {
      if (id !== 'final') return;
      if (!S.fin.checklist) { addErr('final-check', '사용한 물품 정리·배액관·PCA 라인 정리 확인 누락 (−2)', 'final-check', 2); return; }
      if (!S.fin.rails) { addErr('final-rails', '침대 난간 올리기·호출벨 접근성 확인 누락 — 낙상 위험 (−2)', 'final-rails', 2); return; }
      if (!S.fin.waste.done) { addErr('final-waste', '폐기물 분리배출 누락 — 의료폐기물/일반 폐기물함 구분 (−2)', 'final-waste', 2); return; }
      if (!S.hyg3.done) { addErr('final-hyg', '마무리 손위생 누락 — [마무리 손위생 →] (−2)', 'final-hyg', 2); return; }
      completeStep('물품 정리·난간·폐기물 분리배출·마무리 손위생 완료'); return;
    }
    if (act === 'postop-open-record') { if (id !== 'final' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'postop-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'postop-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.postop-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.postop-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'postop-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.postop-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.postop-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'postop-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'drainprep') {
      var dp = S.drainprep;
      var zone = key === 'gloves' ? POS.dpGloves : key === 'pad' ? POS.dpPad : key === 'clamp' ? POS.dpClamp : key === 'cup' ? POS.dpCup : null;
      if (!zone || dp[key]) return;
      if (!inZone(uv.u, uv.v, zone)) {
        toast(key === 'gloves' ? '장갑함(손) 위로 끌어다 놓으세요' : key === 'pad' ? '침상(방수포 점선 구역) 위로 끌어다 놓으세요' : key === 'clamp' ? '배액관 위쪽 튜브(clamp 점선 구역)로 끌어다 놓으세요' : '배출구 아래 계량컵 점선 구역으로 끌어다 놓으세요', 'info');
        return;
      }
      dp[key] = true; fx('drop');
      toast(key === 'gloves' ? '일회용 장갑 착용 ✓' : key === 'pad' ? '방수포 침상에 배치 ✓' : key === 'clamp' ? '배액관 위쪽 잠금(clamp) ✓ — 역류·공기 유입 방지' : '눈금 계량컵을 배출구 아래에 배치 ✓', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'measure') {
      if (key !== 'swab' || S.measure.phase !== 'swab') return;
      if (!inZone(uv.u, uv.v, POS.port)) { toast('배출구·마개(점선 구역)로 소독솜을 끌어다 놓으세요', 'info'); return; }
      S.measure.phase = 'scrub'; fx('pick');
      toast('소독솜을 배출구·마개 위에 올렸어요 — 손가락으로 문질러 닦아 소독하세요', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'vacuum') {
      if (key !== 'swab' || S.vac.phase !== 'hemo') return;
      if (!inZone(uv.u, uv.v, POS.hemoPort)) { toast('배출구·마개(점선 구역) 위로 소독솜을 끌어다 놓으세요', 'info'); return; }
      S.vac.reswab = true; fx('swab');
      toast('배출구·마개 알코올 재소독 ✓ — 이제 마개를 닫으세요', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'final') {
      var w = S.fin.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.96 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pack');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        if (w.sorted.gauze && w.sorted.pack) {
          w.done = true;
          toast('분리배출 완료 — 마무리 손위생 후 [간호 완료 →]', 'ok');
        }
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '겉포장·포장재는 일반 폐기물함에 버리세요' : '사용한 장갑·소독솜·배액 묻은 거즈는 의료폐기물 전용 용기에 버리세요', 'waste-' + key, 2);
      }
      return;
    }
  }
  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k === 'band') {
        if (inZone(uv.u, uv.v, POS.chart)) {
          S.check.matched.name = true; S.check.matched.reg = true; fx('drop');
          toast('입원팔찌 ↔ 처방지 대조 ✓ — 성명 ' + S.patient.name + ' · 등록번호 ' + S.patient.regNo + ' 일치', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else toast('입원팔찌는 처방지·차트(왼쪽 아래 점선 구역)로 끌어다 놓으세요', 'info');
      }
      return;
    }
    if (id === 'wound') {
      if (k === 'edge') {
        if (inZone(uv.u, uv.v, POS.edgeZone)) {
          S.wound.edge = true; fx('drop');
          toast('헌 드레싱 가장자리 확인 ✓ — 삼출물·발적 없음 · 교체 준비(거즈·테이프)', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else toast('헌 드레싱 가장자리는 아래 확인함(점선 구역)으로 끌어다 놓으세요', 'info');
      }
      return;
    }
    if (id === 'vacuum') {
      var vc = S.vac;
      if (k === 'jpcap') {
        if (vc.phase !== 'jp' || vc.jp === 'press') return;
        if (!vc.jpPress) { addErr('vac-jp-air', 'JP 벌브를 압착하지 않은 채 마개를 닫으면 음압이 사라져요 — 벌브를 꾹 눌러 완전히 압착한 상태에서 마개를 닫아야 합니다 (−2)', 'vac-jp-air', 2); return; }
        if (!inZone(uv.u, uv.v, POS.jpPort)) { toast('마개는 JP 벌브 배출구 위(점선 구역)로 끌어다 닫으세요', 'info'); return; }
        vc.jp = 'press'; fx('drop');
        toast('JP 벌브 압착 상태에서 마개 닫기 ✓ — 음압 유지', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'jpclamp') {
        if (vc.phase !== 'jp' || vc.unclamp) return;
        if (!inZone(uv.u, uv.v, POS.unclamp)) { toast('clamp는 아래 [clamp 해제] 구역으로 끌어다 놓으세요', 'info'); return; }
        vc.unclamp = true; fx('drop');
        toast('잠금 장치(clamp) 해제 ✓ — 배액이 다시 되는지 확인하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'hemocap') {
        if (vc.phase !== 'hemo' || vc.hemo === 'press') return;
        if (!vc.hemoPress) { addErr('vac-hemo-air', 'Hemovac을 부푼 상태 그대로 닫으면 음압이 사라져요 — 끝까지 눌러 압착한 상태에서 마개를 닫아야 합니다 (−2)', 'vac-hemo-air', 2); return; }
        if (!vc.reswab) { toast('마개를 닫기 전에 배출구·마개를 알코올 소독솜으로 다시 닦으세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.hemoPort)) { toast('마개는 Hemovac 배출구 위(점선 구역)로 끌어다 닫으세요', 'info'); return; }
        vc.hemo = 'press'; fx('drop');
        toast('Hemovac 압착 상태에서 마개 닫기 ✓ — 음압 유지', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'pcacheck') {
      if (k === 'druglabel') {
        if (S.pcacheck.order) return;
        if (inZone(uv.u, uv.v, POS.pumpZone)) {
          S.pcacheck.order = true; fx('drop');
          toast('PCA 약물 라벨 대조 ✓ — IV PCA(펜타닐) 기저 1mL/h · 필요 시 bolus', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else toast('약물 라벨은 PCA 펌프 위(점선 구역)로 끌어다 대조하세요', 'info');
      } else if (k === 'tubing') {
        if (S.pcacheck.line) return;
        if (inZone(uv.u, uv.v, POS.siteZone)) {
          S.pcacheck.line = true; fx('drop');
          toast('PCA 연결선 ↔ 삽입부위 대조 ✓ — 꺾임·연결 이탈 없음', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else toast('PCA 연결선은 환자 팔의 삽입부위(점선 구역)로 끌어다 대조하세요', 'info');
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
    var c = S.check, w = S.wound, d = S.drainprep, m = S.measure, v = S.vac, pc = S.pcacheck, ed = S.pcaedu, mn = S.pcamon, fn = S.fin;
    return {
      engine: 'postopsim2', version: VERSION, id: 13, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, caseId: S.caseId, emr: S.emr, rxText: S.rxText, records: S.record.note,
      bleed: S.bleed, respdep: !!S.respdep, nausea: !!S.nausea, hypot: !!S.hypot, sedation: !!S.sedation, peds: !!S.peds,
      drain: S.drain, lockLo: LOCK_LO, lockHi: LOCK_HI, rrMin: RR_MIN, bleedRate: BLEED_RATE,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, matched: Object.assign({}, c.matched), anes: !!c.anes, conscious: !!c.conscious, vs: !!c.vs, pain: !!c.pain, explained: !!c.explained, ready: checkReady() },
      wound: { dressing: !!w.dressing, edge: !!w.edge, tubing: !!w.tubing, fix: !!w.fix, bleedShown: !!w.bleedShown, bleedDone: !!w.bleedDone, bleedAct: w.bleedAct || '', ready: woundReady() },
      drainprep: { gloves: !!d.gloves, pad: !!d.pad, clamp: !!d.clamp, cup: !!d.cup, swab: !!d.swab, noSwab: !!d.noSwab, floor: !!d.floor, ready: dpReady() },
      measure: { phase: m.phase || '', swab: !!m.swab, pcov: Math.round(ptPct() * 100) / 100, pour: Math.round((m.pour || 0) * 100) / 100, drained: !!m.drained, char: m.char || '', charOk: !!m.charOk, vol: m.vol || '', volVal: Number(m.volVal || 0), volOk: !!m.volOk, bleedShown: !!m.bleedShown, bleedDone: !!m.bleedDone, bleedAct: m.bleedAct || '', ready: msReady() },
      vacuum: { phase: v.phase || '', jp: v.jp || '', hemo: v.hemo || '', jpPress: !!v.jpPress, hemoPress: !!v.hemoPress, reswab: !!v.reswab, unclamp: !!v.unclamp, pos: v.pos || '', blown: !!v.blown, ready: vacReady() },
      pcacheck: { order: !!pc.order, lock: !!pc.lock, remain: !!pc.remain, line: !!pc.line, pump: !!pc.pump, pressed: !!pc.pressed, site: !!pc.site, ready: pcaCheckReady() },
      pcaedu: { who: ed.who || '', lock: ed.lock || '', how: !!ed.how, adverse: !!ed.adverse, teachBack: !!ed.teachBack, taps: ed.taps || 0, ready: pcaEduReady() },
      pcamon: { sed: !!mn.sed, rr: !!mn.rr, spo2: !!mn.spo2, naus: !!mn.naus, bp: !!mn.bp, site: !!mn.site, urine: !!mn.urine, branch: mn.branch || '', shown: !!mn.shown, act: mn.act || '', ready: pcaMonReady() },
      fin: { checklist: !!fn.checklist, rails: !!fn.rails, railV: fn.railV == null ? POS.rail.bot : Math.round(fn.railV * 1000) / 1000, restored: !!fn.restored, waste: { sorted: Object.assign({}, fn.waste.sorted), done: !!fn.waste.done }, ready: finalReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function fullMeasure() {
    var cov = []; for (var k = 0; k < PORT_CELLS.length; k++) cov.push(true);
    return { phase: 'read', swab: true, pcov: cov, pcovN: PORT_CELLS.length, ptot: PORT_CELLS.length, pour: 1, drained: true,
             char: S.drain.char, charOk: true, vol: String(S.drain.vol), volVal: S.drain.vol, volOk: true,
             bleedShown: !!S.bleed, bleedDone: !!S.bleed, bleedAct: S.bleed ? 'report' : '' };
  }
  function fullVac() { return { phase: 'done', jp: 'press', hemo: 'press', jpPress: true, hemoPress: true, jpT: JP_HOLD, hemoT: JP_HOLD, reswab: true, unclamp: true, pos: 'low', blown: false }; }
  function tryBranch() { return S.respdep ? 'respdep' : S.nausea ? 'nausea' : S.hypot ? 'hypot' : S.sedation ? 'sedation' : ''; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null;
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.check = newCheck(); S.wound = newWound(); S.drainprep = newDrainPrep(); S.measure = newMeasure(); S.vac = newVac();
    S.pcacheck = newPcaCheck(); S.pcaedu = newPcaEdu(); S.pcamon = newPcaMon(); S.fin = newFinal(); S.record = newRecord();
    S.held = false; S.holdReason = '';
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 1) { S.hyg.count = 1; }
    if (i >= 2) { S.check = { openQ: 'open', matched: { name: true, reg: true }, anes: true, conscious: true, vs: true, pain: true, explained: true }; }
    if (i >= 3) { S.wound = { dressing: true, edge: true, tubing: true, fix: true, bleedShown: !!S.bleed, bleedDone: !!S.bleed, bleedAct: S.bleed ? 'report' : '' }; }
    if (i >= 4) { S.drainprep = { gloves: true, pad: true, clamp: true, cup: true, swab: true, noSwab: false, floor: false }; }
    if (i >= 5) { S.measure = fullMeasure(); }
    if (i >= 6) { S.vac = fullVac(); }
    if (i >= 7) { S.pcacheck = { order: true, lock: true, remain: true, line: true, pump: true, pressed: true, site: true }; }
    if (i >= 8) { S.pcaedu = { who: 'self', lock: 'lock', how: true, adverse: true, teachBack: true, taps: 2 }; }
    if (i >= 9) { S.pcamon = { sed: true, rr: true, spo2: true, naus: true, bp: true, site: true, urine: true, rrT: RR_HOLD, branch: tryBranch(), shown: true, act: 'ok' }; }
    if (i >= 10) { S.fin = { checklist: true, rails: true, railV: 0.12, waste: { sorted: { gauze: true, pack: true }, done: true }, restored: true }; S.hyg3.done = true; }
    paintAll();
  }

  window.NS_POSTOPSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 13; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      open: function (mode) { openHyg(mode || 'main', 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        S.hyg.count = Math.max(1, S.hyg.count);
        S.check = { openQ: 'open', matched: { name: true, reg: true }, anes: true, conscious: true, vs: true, pain: true, explained: true };
        S.wound = { dressing: true, edge: true, tubing: true, fix: true, bleedShown: !!S.bleed, bleedDone: !!S.bleed, bleedAct: S.bleed ? 'report' : '' };
        S.drainprep = { gloves: true, pad: true, clamp: true, cup: true, swab: true, noSwab: false, floor: false };
        S.measure = fullMeasure();
        S.vac = fullVac();
        S.pcacheck = { order: true, lock: true, remain: true, line: true, pump: true, pressed: true, site: true };
        S.pcaedu = { who: 'self', lock: 'lock', how: true, adverse: true, teachBack: true, taps: 2 };
        S.pcamon = { sed: true, rr: true, spo2: true, naus: true, bp: true, site: true, urine: true, rrT: RR_HOLD, branch: tryBranch(), shown: true, act: 'ok' };
        S.fin = { checklist: true, rails: true, railV: 0.12, waste: { sorted: { gauze: true, pack: true }, done: true }, restored: true };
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
