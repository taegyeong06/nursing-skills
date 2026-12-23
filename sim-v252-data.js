/* Rnloom v2.5.2 — 널스킷 릴스 모션 완전 카피 데이터 패치 (NS_SIM25_DATA 확장 · NS_GFX 단계 정비)
   · 4번(피하주사): 인슐린 바이알 거꾸로 들고 피스톤 당겨 단위 뽑기(draw) + 혈당측정기 끌어 혈액 방울에 대기(meter)
   · 22번(혈당측정 & 인슐린 펜): 란셋 채혈 → 혈당측정기 드래그(meter) → 인슐린 펜 다이얼 회전(pen dial) → 주입 → 폐기물
   · 11번(배출관장): 체위(심스위) → 윤활·삽입 깊이 → 단면도(직장·항문) 위 관장 주사기 피스톤 밀기(piston, 43/50mL)
   · 중복 스텝 정리: 26번 흉관 배액통 위치 2회 중복, 20·29번 가슴압박 위치 중복, 16번 SpO2 센서 부위 중복, 8번 주입 → NEX/청진 순서 역전
   · 로드 순서: gfx-v120-data.js → sim-v230-data.js → sim-v240-data.js → sim-v250-data.js → (이 파일) → sim-pixi.js */
(function () {
  'use strict';
  var GFX = window.NS_GFX || {};
  var D25 = window.NS_SIM25_DATA || (window.NS_SIM25_DATA = {});
  var S23 = window.NS_SIM23 || {};

  /* ── 새 조작 앵커(이미지 정규화 UV 0~1) ── */
  D25.anchorUV = D25.anchorUV || {};
  D25.anchorUV.meter = [0.257, 0.762];      /* finger.webp — 검지 손끝 혈액 방울 */
  D25.anchorUV.meterStart = [0.635, 0.585]; /* finger.webp — 혈당측정기 시작 위치 */
  D25.anchorUV.draw = [0.323, 0.585];       /* insulin_vial.webp — 주사기 배럴 중앙 */
  D25.anchorUV.piston = [0.480, 0.790];     /* enema_anatomy.webp — 항문(관장 튜브 삽입부) */

  /* 피부 단면도(skin_layers.webp) 층별 라벨 좌표 — [u, v] 이미지 정규화 */
  D25.skinLayers = [
    { id: 'epidermis', label: '표피', uv: [0.560, 0.505] },
    { id: 'dermis', label: '진피', uv: [0.560, 0.600] },
    { id: 'subcut', label: '피하조직', uv: [0.560, 0.720] },
    { id: 'muscle', label: '근육 · 혈관', uv: [0.560, 0.805] }
  ];
  D25.penAnchor = [0.700, 0.680];   /* finger.webp — 인슐린 펜 다이얼 중심 */

  /* ── 새 단계 팩토리 ── */
  function drawStep() {
    return { type: 'draw', variant: 'vial', tag: '인슐린 흡인', patient: true, penalty: 2, v252: true,
      dose: 8, unit: '단위', stepV: 1, fmt: 0, max: 20, min: 0,
      q: '인슐린 바이알을 거꾸로 들고 주사기 피스톤을 아래로 당겨 처방 용량(8단위)만큼 정확히 뽑으세요.',
      fb: '바이알을 거꾸로 세워 바늘 끝이 약액에 잠기게 한 뒤 피스톤을 아래로 당겨 처방 용량을 정확히 흡인합니다. 공기 방울이 없도록 확인하고 5R을 소리 내어 대조합니다.' };
  }
  function meterStep() {
    return { type: 'meter', tag: '혈당 측정', patient: true, penalty: 2, value: 184, v252: true,
      q: '손끝에 맺힌 혈액 방울에 혈당측정기를 끌어다 대어 혈당을 측정하세요.',
      fb: '혈당 184 mg/dL — 손끝 측면 채혈 후 첫 방울을 닦고 두 번째 방울을 검사지 홈에 대면 측정됩니다. 결과는 기록하고 식전 인슐린 용량 결정에 반영합니다.' };
  }
  function pistonStep() {
    return { type: 'piston', tag: '관장액 주입', patient: true, penalty: 2, min: 0, max: 50, target: [43, 50], unit: 'mL', v252: true,
      q: '직장·항문 단면도에서 관장용 주사기 피스톤을 위로 밀어 관장액을 43mL까지 천천히 주입하세요.',
      fb: '관장액을 천천히 주입한 뒤 튜브를 잠그고 5~10분 정도 참도록 설명합니다. 주입 중 복통·어지럼이 있으면 멈추고 확인합니다.' };
  }

  /* ── 4번 피하주사: 처방 확인 → 소독 → 부위 → 바이알 흡인 → 각도·깊이 → 폐기물 → 손끝 채혈 → 란셋 깊이 → 혈당 측정 ── */
  if (GFX[4]) {
    var g4 = GFX[4].slice();
    var byTag4 = {};
    g4.forEach(function (s) { byTag4[s.tag] = s; });
    var order4 = ['처방 확인', '피부 소독', '피하주사 부위', null, '주사 각도·깊이', '폐기물 분리배출', '손끝 채혈 부위', '란셋 채혈 깊이', null];
    var d4 = drawStep(); var m4 = meterStep();
    var out4 = [];
    order4.forEach(function (t, i) { if (t === null) out4.push(i === 3 ? d4 : m4); else if (byTag4[t]) out4.push(byTag4[t]); });
    GFX[4] = out4;
  }

  /* ── 22번 혈당측정 & 인슐린 펜: 채혈 부위 → 손끝 측면 채혈 → 란셋 깊이 → 혈당기 드래그 → 펜 다이얼 → 펜 각도 → 폐기물 ── */
  if (GFX[22]) {
    var g22 = GFX[22].slice(); var byTag22 = {};
    g22.forEach(function (s) { byTag22[s.tag] = s; });
    var pen22 = byTag22['인슐린 펜 용량'];
    if (pen22) { pen22.target = [10, 10]; pen22.min = 0; pen22.max = 30; pen22.step = 1; pen22.v252 = true;
      pen22.q = '인슐린 펜 처방이 "RI 10단위 피하주사"입니다. 펜 다이얼을 돌려 용량 창을 10단위에 맞추세요.';
      pen22.fb = '인슐린은 고위험 약물로 처방 용량(10단위)을 펜 용량 창에서 소리 내어 확인하고, 복부(배꼽 5 cm 이상 이격)에 90°로 주사한 뒤 5~10초 유지합니다.';
    }
    var m22 = meterStep();
    var out22 = [];
    ['채혈 부위 선택', '손끝 측면 채혈', '란셋 채혈 깊이'].forEach(function (t) { if (byTag22[t]) out22.push(byTag22[t]); });
    out22.push(m22);
    if (pen22) out22.push(pen22);
    if (byTag22['인슐린 펜 각도·깊이']) out22.push(byTag22['인슐린 펜 각도·깊이']);
    if (byTag22['폐기물 분리배출']) out22.push(byTag22['폐기물 분리배출']);
    GFX[22] = out22;
  }

  /* ── 11번 배출관장: 체위(심스위) → 윤활·삽입 깊이 → 단면도 피스톤 주입 ── */
  if (GFX[11]) {
    var g11 = GFX[11].slice(); var byTag11 = {};
    g11.forEach(function (s) { byTag11[s.tag] = s; });
    var pos11 = byTag11['배출관장 체위'];
    var dep11 = byTag11['직장튜브 삽입 깊이'];
    if (pos11) { pos11.q = '배출관장을 시행할 가장 적절한 체위를 누르세요. 직장의 해부학적 방향(좌측위 Sim\'s)을 활용합니다.'; }
    if (dep11) { dep11.q = '윤활제를 바른 직장튜브를 항문 쪽으로 삽입할 깊이를 슬라이더로 맞추세요. (성인 7.5~10 cm)'; dep11.fb = '성인 직장튜브는 윤활제를 바르고 7.5~10 cm 삽입합니다. 저항이 있으면 멈추고 힘을 주지 않습니다. 삽입 후 관장액이 천천히 들어가도록 용기·주사기 높이를 조절합니다.'; }
    var out11 = [];
    if (pos11) out11.push(pos11);
    if (dep11) out11.push(dep11);
    out11.push(pistonStep());
    GFX[11] = out11;
  }

  /* ── 8번 간헐적 위관영양: 영양액 확인 → NEX 삽입 길이 → 위관 위치 확인(청진) → 영양액 주입 ── */
  if (GFX[8]) {
    var g8 = GFX[8].slice(); var byTag8 = {};
    g8.forEach(function (s) { byTag8[s.tag] = s; });
    var out8 = [];
    ['영양액 확인', '위관 삽입 길이(NEX)', '위관 위치 확인(청진)', '영양액 주입'].forEach(function (t) { if (byTag8[t]) out8.push(byTag8[t]); });
    if (out8.length) GFX[8] = out8;
  }

  /* ── 16번: SpO2 센서 부위 중복 2개 중 하나만 남김(부착 부위 → EKG 전극 → EKG 3전극 LL) ── */
  if (GFX[16]) {
    var g16 = GFX[16].slice(); var byTag16 = {}; g16.forEach(function (s) { if (!byTag16[s.tag]) byTag16[s.tag] = s; });
    var out16 = [];
    ['SpO2 센서 부착 부위', 'EKG 전극 위치', 'EKG 모니터 3전극 위치'].forEach(function (t) { if (byTag16[t]) out16.push(byTag16[t]); });
    if (out16.length === 3) GFX[16] = out16;
  }

  /* ── 20번: 가슴압박 위치 중복 제거(첫 위치만 유지) · 29번: 팀 CPR 가슴압박 위치 중복 제거 ── */
  if (GFX[20]) { var seen20 = {}; GFX[20] = GFX[20].filter(function (s) { var k = s.type + '|' + (s.tag || ''); if (seen20[k]) return false; seen20[k] = 1; return true; }); }
  if (GFX[29]) { var seen29 = {}; GFX[29] = GFX[29].filter(function (s) { var k = s.type === 'hotspot' && /^가슴압박 위치/.test(s.tag || '') ? 'cprpos' : (s.type + '|' + (s.tag || '')); if (seen29[k]) return false; seen29[k] = 1; return true; }); }

  /* ── 26번: 흉관 배액통 위치 hotspot 2회 중복 중 하나만 유지 ── */
  if (GFX[26]) { var seen26 = {}; GFX[26] = GFX[26].filter(function (s) { var k = s.type + '|' + (s.tag || ''); if (seen26[k]) return false; seen26[k] = 1; return true; }); }

  /* ── 새 단계 물품 트레이(필요 물품 + 함정) 추가 ── */
  function addTray(id, tag, list) {
    var sk = S23.skills && S23.skills[id]; if (!sk || !sk.tray) return;
    if (!sk.tray[tag]) sk.tray[tag] = list;
  }
  addTray(4, '인슐린 흡인', [['인슐린 약병', true], ['인슐린 주사기', true], ['알코올 솜', true], ['18G 굵은 바늘', false, '피하주사·인슐린 흡인에는 가는 인슐린 주사기를 사용해요. 18G는 부적절합니다.', 2]]);
  addTray(4, '혈당 측정', [['혈당측정기', true], ['혈당 검사지', true], ['소독솜', true], ['알코올 젤', false, '젖은 상태의 알코올은 혈당을 왜곡해요. 마른 소독솜으로 닦고 완전히 건조시킨 뒤 채혈합니다.', 2]]);
  addTray(22, '혈당 측정', [['혈당측정기', true], ['혈당 검사지', true], ['소독솜', true], ['알코올 젤', false, '젖은 상태의 알코올은 혈당을 왜곡해요. 마른 소독솜으로 닦고 완전히 건조시킨 뒤 채혈합니다.', 2]]);
  /* 22번 펜 트레이 문구 8단위 → 10단위 */
  try { var t22 = S23.skills[22].tray['인슐린 펜 용량']; if (t22 && t22[0]) t22[0][2] = '처방된 10단위로 펜 다이얼을 맞췄어요.'; } catch (e) {}
  /* 11번 관장액 주입(피스톤) 트레이 — 기존 '관장액 주입' 트레이 그대로 사용 */

  window.NS_SIM252 = { version: '2.14.0', patched: true };
})();
