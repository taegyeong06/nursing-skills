/* Rnloom — 그래픽 실습 해부학·술기 디테일 고도화 (gfx-deep-data.js)
   · 기존 장면(glute·arm_veins·bp_arm·forearm_id·abdomen·chest)에 해부학 표식 오버레이를 추가합니다.
   · 확장 술기 21~30 그래픽 단계와 해부 무대를 추가하고, 둔부·정맥·피내·도뇨·혈압·흡인 피드백을 심화합니다. */
(function () {
  'use strict';
  var GFX = window.NS_GFX = window.NS_GFX || {};

  function T(x, y, txt, fill, size, anchor, weight) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 9) + '" font-weight="' + (weight || 700) + '" fill="' + (fill || '#245A57') + '" text-anchor="' + (anchor || 'middle') + '" font-family="Pretendard, Apple SD Gothic Neo, sans-serif">' + txt + '</text>';
  }
  function L(x1, y1, x2, y2, color, w, dash) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + (w || 1.4) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' stroke-linecap="round"/>';
  }
  function C(cx, cy, r, fill, stroke) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (fill || '#E5556E') + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="1.2"' : '') + '/>';
  }

  /* ── 1. 해부학 오버레이·신규 장면 (NS_ART.scene 에서 사용) ──
     v1.2.1 — 모든 무대에서 안내 문구(<text>)를 제거하고 도형·해부 표식만 남겼습니다.
     (핫스팟 원 A/B/C/D·범례와 글씨가 겹치지 않도록 라벨은 문제 지문(q)·범례(hz-legend)가 담당) */
  window.NS_ART_SCENE_EXTRA = {
    /* 둔부: 복면(위바깥쪽) 사분면·복전둔부 삼각형·좌골신경 주행 */
    glute: '<g class="anat-glute">' +
      L(190, 40, 190, 200, '#8B7BD8', 1.4, '5 4') +
      L(62, 96, 196, 96, '#8B7BD8', 1.2, '4 4') +
      '<path d="M196 70 L286 96 L268 150 L196 128 Z" fill="#5BB98C" opacity=".13" stroke="#3E9C74" stroke-width="1.2" stroke-dasharray="4 3"/>' +
      '<path d="M196 92 L150 96 L128 132 Z" fill="#E5556E" opacity=".16" stroke="#E5556E" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      '<path d="M214 120 C226 146 242 174 262 196" fill="none" stroke="#C0504D" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="2 4" opacity=".85"/>' +
      C(242, 96, 4, '#3E9C74') + C(196, 96, 4, '#8B7BD8') + C(266, 138, 4, '#4A90D9') +
      '</g>',
    /* 전완·팔 정맥: 요측피정맥·척측피정맥·정중주피정맥 표식 + 지혈대 위치 눈금 */
    arm_veins: '<g class="anat-arm-veins">' +
      '<path d="M86 120 C132 106 190 100 262 88" fill="none" stroke="#2F6BA8" stroke-width="1.4" stroke-dasharray="3 4"/>' +
      '<path d="M96 144 C150 152 214 140 286 150" fill="none" stroke="#2F6BA8" stroke-width="1.4" stroke-dasharray="3 4"/>' +
      (function () { var s = ''; for (var i = 0; i < 10; i++) { s += L(92 + i * 4, 84, 92 + i * 4, 96, '#4A90D9', 1.2); } return s; })() +
      '</g>',
    /* 정맥 천자(arm_bp 다음 stage) — 지혈대 위치 구간 표시 */
    arm: '<g class="anat-arm-ruler">' +
      '<rect x="92" y="82" width="42" height="14" rx="7" fill="#4A90D9" opacity=".18" stroke="#4A90D9" stroke-width="1.2" stroke-dasharray="3 3"/>' +
      '</g>',
    /* 혈압: 상완동맥·커프 하연 2~3cm 표식 */
    bp_arm: '<g class="anat-bp">' +
      '<path d="M236 96 C232 116 232 134 236 150" fill="none" stroke="#C0504D" stroke-width="3" stroke-dasharray="3 3" opacity=".8"/>' +
      C(236, 104, 3.6, '#C0504D') +
      L(206, 120, 266, 120, '#4A90D9', 1.5, '4 3') +
      '</g>',
    /* 피내: 전완 내측·10~15°·5~6mm 팽진 눈금 */
    forearm_id: '<g class="anat-id">' +
      L(150, 108, 150, 142, '#E5556E', 1.2) + L(190, 108, 190, 142, '#E5556E', 1.2) +
      L(147, 116, 153, 116, '#E5556E', 1.2) + L(187, 116, 193, 116, '#E5556E', 1.2) +
      '</g>',
    /* 복부: 배꼽 5cm 이격 원(구역 표시는 점선 원으로만) */
    abdomen: '<g class="anat-abdomen">' +
      '<circle cx="180" cy="124" r="52" fill="none" stroke="#3E9C74" stroke-width="1.6" stroke-dasharray="6 5" opacity=".8"/>' +
      '</g>',
    /* 흉부: 흉골각·V1~V6·흉골 하반부 표식(점만) */
    chest: '<g class="anat-chest">' +
      C(194, 82, 4, '#8B7BD8') +
      C(150, 122, 4, '#E5556E') + C(168, 128, 4, '#E5556E') + C(190, 134, 4, '#E5556E') +
      C(206, 126, 4, '#E5556E') + C(232, 132, 4, '#E5556E') + C(256, 140, 4, '#E5556E') +
      C(214, 170, 5, '#E5556E') +
      '</g>',
    /* AED 패드 위치(패드 그림만) */
    aed: '<g class="anat-aed">' +
      '<rect x="118" y="86" width="34" height="24" rx="6" fill="#4A90D9" opacity=".22" stroke="#2F6BA8" stroke-width="1.4"/>' +
      '<rect x="236" y="140" width="34" height="24" rx="6" fill="#4A90D9" opacity=".22" stroke="#2F6BA8" stroke-width="1.4"/>' +
      '</g>',
    /* 신규 장면 1: 12유도 ECG 흉부 유도 — 전극 점만 표시 */
    ecg_chest: '<g class="scene-ecg-chest">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
      '<path d="M150 24Q180 34 210 24L214 46Q268 54 292 84Q306 120 298 168Q292 198 262 206L98 206Q68 198 62 168Q54 120 68 84Q92 54 146 46Z" fill="#F6C9B0"/>' +
      L(194, 54, 194, 176, '#C99A80', 2, '6 5') +
      L(146, 118, 170, 128, '#C99A80', 1.2, '3 3') + L(170, 128, 194, 134, '#C99A80', 1.2, '3 3') +
      L(194, 134, 212, 124, '#C99A80', 1.2, '3 3') + L(212, 124, 258, 146, '#C99A80', 1.2, '3 3') +
      C(146, 118, 7, '#E5556E') + C(170, 128, 7, '#E5556E') + C(194, 134, 7, '#E5556E') +
      C(212, 124, 7, '#E5556E') + C(236, 134, 7, '#E5556E') + C(258, 146, 7, '#E5556E') +
      C(194, 76, 5, '#8B7BD8') +
      '</g>',
    /* 신규 장면 2: 사지 유도 위치 — 상체 실루엣 + 전극 점만 표시 */
    ecg_limb: '<g class="scene-ecg-limb">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#F0F8F6"/>' +
      '<path d="M150 24Q180 34 210 24L236 50L248 98L236 108L216 62L206 60L206 126L152 126L152 60L140 62L120 108L108 98L122 50Z" fill="#F6C9B0" opacity=".9"/>' +
      '<rect x="140" y="126" width="78" height="66" rx="14" fill="#F6C9B0" opacity=".9"/>' +
      C(144, 54, 9, '#FFFFFF', '#8FA6BC') + C(216, 54, 9, '#333333', '#8FA6BC') +
      C(238, 150, 9, '#2E9C74', '#8FA6BC') + C(122, 150, 9, '#2E9C74', '#8FA6BC') +
      '</g>',
    /* 신규 장면 3: 욕창 드레싱(천골) — 욕창 병변만 표시 */
    wound_sacrum: '<g class="scene-wound">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
      '<path d="M40 120 Q90 70 180 74 Q270 70 320 120 L320 190 Q180 206 40 190 Z" fill="#F6C9B0"/>' +
      '<ellipse cx="180" cy="140" rx="36" ry="26" fill="#F2A4A4" opacity=".7" stroke="#C0504D" stroke-width="2"/>' +
      '<ellipse cx="180" cy="140" rx="16" ry="11" fill="#FBDFCE" stroke="#C0504D" stroke-width="1.5"/>' +
      '<path d="M152 160 Q180 172 208 160" fill="none" stroke="#DE9F84" stroke-width="2" opacity=".5"/>' +
      '</g>',
    /* 신규 장면 4: CVC 삽입 부위 — 카테터·삽입부만 표시 */
    cvc_site: '<g class="scene-cvc">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#F0F8F6"/>' +
      '<path d="M96 26 Q180 18 264 26 L284 60 Q312 108 314 154 Q314 196 270 208 Q180 214 90 208 Q46 196 46 154 Q48 108 76 60 Z" fill="#F6C9B0"/>' +
      '<path d="M96 26 Q180 18 264 26" fill="none" stroke="#E3A98C" stroke-width="2" opacity=".6"/>' +
      L(202, 52, 202, 114, '#4A90D9', 3) + C(202, 120, 8, '#E5556E', '#FFFFFF') +
      '<rect x="186" y="94" width="32" height="14" rx="4" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="1.6"/>' +
      '<circle cx="202" cy="140" r="5" fill="none" stroke="#C9A58B" stroke-width="1.6"/>' +
      '<path d="M52 120 Q54 160 70 186" fill="none" stroke="#DE9F84" stroke-width="1.6" opacity=".5"/>' +
      '</g>',
    /* 신규 장면 5: 흉관 배액통 — 기구 그림만 */
    chest_drain: '<g class="scene-chest-drain">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#F0F8F6"/>' +
      '<rect x="58" y="30" width="88" height="70" rx="12" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="2"/>' +
      '<path d="M76 60 Q102 48 128 60 M76 78 Q102 68 128 78" fill="none" stroke="#DE9F84" stroke-width="2" opacity=".55"/>' +
      '<path d="M120 100 Q160 128 176 150" fill="none" stroke="#8CB9D6" stroke-width="3"/>' +
      '<rect x="150" y="140" width="120" height="66" rx="10" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="2"/>' +
      '<rect x="156" y="164" width="108" height="36" rx="4" fill="#BFE6DB"/>' +
      L(156, 182, 264, 182, '#4A90D9', 1.2, '3 3') +
      '<rect x="282" y="60" width="56" height="104" rx="8" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="2"/>' +
      L(290, 92, 330, 92, '#E5556E', 1.4, '4 3') +
      '<rect x="288" y="96" width="44" height="60" rx="4" fill="#BFE6DB" opacity=".8"/>' +
      '</g>',
    /* 신규 장면 6: 레오폴드·태아 등부 — 임산부 복부+태아 등부만 */
    abdomen_leopold: '<g class="scene-leopold">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
      '<ellipse cx="180" cy="118" rx="98" ry="86" fill="#F6C9B0"/>' +
      '<ellipse cx="180" cy="120" rx="12" ry="10" fill="#DDA187"/>' +
      '<ellipse cx="150" cy="150" rx="26" ry="34" fill="#BFE6DB" opacity=".75" stroke="#3E9C74" stroke-width="1.5" transform="rotate(-18 150 150)"/>' +
      C(146, 164, 6, '#E5556E') +
      '<path d="M126 76 Q180 58 236 76" fill="none" stroke="#DE9F84" stroke-width="2" opacity=".5"/>' +
      '</g>',
    /* 신규 장면 7: 신생아 — v1.2.1 전면 재제작 (방사 보온대 + 신생아 전신 + 모자 + 기저귀·제대 클램프 + 발목 신원 팔찌) */
    newborn: '<g class="scene-newborn">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#F2F8FD"/>' +
      '<ellipse cx="180" cy="208" rx="150" ry="6" fill="#DCE6F0" opacity=".6"/>' +
      /* 방사 보온대: 위쪽 히터 캐노피·가열등·복사열 + 오른쪽 지지대 */
      '<rect x="58" y="14" width="264" height="18" rx="9" fill="#DCE7F2" stroke="#B7CBDD" stroke-width="1.6"/>' +
      '<rect x="128" y="30" width="112" height="10" rx="5" fill="#F4A340"/>' +
      '<ellipse cx="184" cy="45" rx="70" ry="7" fill="#F7D9A8" opacity=".55"/>' +
      '<path d="M146 48v12M170 48v16M194 48v16M218 48v12" stroke="#F4C98A" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>' +
      '<circle cx="304" cy="23" r="4" fill="#7FB8E0"/>' +
      /* 보온대 매트리스·받침·바퀴 */
      '<rect x="44" y="150" width="264" height="26" rx="11" fill="#FFFFFF" stroke="#C6D4E2" stroke-width="2"/>' +
      '<rect x="52" y="153" width="248" height="7" rx="3.5" fill="#EAF4FB"/>' +
      '<rect x="44" y="172" width="264" height="10" rx="5" fill="#B7C9DA" opacity=".55"/>' +
      '<rect x="78" y="182" width="9" height="14" rx="3" fill="#9FB2C6"/>' +
      '<rect x="274" y="182" width="9" height="14" rx="3" fill="#9FB2C6"/>' +
      '<circle cx="82.5" cy="199" r="6.5" fill="#8A9DB2"/><circle cx="82.5" cy="199" r="2.4" fill="#5C6F84"/>' +
      '<circle cx="278.5" cy="199" r="6.5" fill="#8A9DB2"/><circle cx="278.5" cy="199" r="2.4" fill="#5C6F84"/>' +
      /* 피부 온도 프로브(배 위 노란 센서) */
      '<circle cx="154" cy="129" r="4.2" fill="#F7D96B" stroke="#D9A62B" stroke-width="1.2"/>' +
      '<path d="M156 125 Q176 106 214 100 Q262 94 296 100" fill="none" stroke="#B7C9DA" stroke-width="2" opacity=".9"/>' +
      /* 신생아: 양쪽 다리(굽힌 자세) + 발 */
      '<path d="M238 133 Q262 124 278 136" fill="none" stroke="#F6C9B0" stroke-width="11" stroke-linecap="round"/>' +
      '<ellipse cx="282" cy="138" rx="9" ry="6" fill="#F6C9B0" stroke="#E3A98C" stroke-width="1.1"/>' +
      '<path d="M242 147 Q262 153 280 149" fill="none" stroke="#F6C9B0" stroke-width="11" stroke-linecap="round"/>' +
      '<ellipse cx="290" cy="149" rx="9" ry="6" fill="#F6C9B0" stroke="#E3A98C" stroke-width="1.1"/>' +
      /* 발목 신원확인 팔찌(흰 밴드 + 빨간 테두리 + 이름표) */
      '<rect x="272.5" y="141" width="7" height="16" rx="2.6" fill="#FFFFFF" stroke="#E5556E" stroke-width="1.6" transform="rotate(-8 276 149)"/>' +
      '<path d="M280 150 l8.5 3 l-2.6 6.4 l-8 -2.4 z" fill="#FDECEE" stroke="#E5556E" stroke-width="1.2"/>' +
      '<path d="M281.5 154 h3.6 M281 156.6 h3" stroke="#E5556E" stroke-width="1.1" stroke-linecap="round"/>' +
      /* 몸통(피부) + 배 하이라이트 + 팔 */
      '<path d="M96 128 Q112 117 138 118 Q170 119 198 130 L200 150 L96 150 Z" fill="#F6C9B0"/>' +
      '<ellipse cx="160" cy="139" rx="20" ry="7" fill="#FBDDCA" opacity=".55"/>' +
      '<path d="M114 134 Q136 129 160 135" fill="none" stroke="#F6C9B0" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="163" cy="136" r="5.2" fill="#F6C9B0" stroke="#E3A98C" stroke-width="1"/>' +
      /* 기저귀 */
      '<path d="M198 126 L242 131 Q247 142 240 154 L200 154 Z" fill="#FFFFFF" stroke="#C6D4E2" stroke-width="1.6"/>' +
      '<path d="M198 127 L241 132" stroke="#9FD6E6" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M204 153 Q214 144 229 151" fill="none" stroke="#C6D4E2" stroke-width="1.6"/>' +
      /* 제대(배꼽) 결찰 부위 + 제대 클램프 */
      '<circle cx="186" cy="140" r="5.6" fill="#F2B7A2" stroke="#C0504D" stroke-width="1.6"/>' +
      '<path d="M188 142 q5 3 8 8" fill="none" stroke="#C0504D" stroke-width="3.2" stroke-linecap="round"/>' +
      '<rect x="195" y="147" width="13" height="6.5" rx="2.2" fill="#8FC3E8" stroke="#4A90D9" stroke-width="1.1" transform="rotate(24 201.5 150)"/>' +
      /* 머리·얼굴·모자 */
      '<circle cx="78" cy="129" r="20" fill="#F6C9B0"/>' +
      '<circle cx="99" cy="131" r="3.8" fill="#EDB094"/>' +
      '<path d="M57 128 Q57 105 78 104 Q99 105 99 128 Q89 121 78 121 Q67 121 57 128 Z" fill="#9CC3E8" stroke="#5D93D4" stroke-width="1.6"/>' +
      '<path d="M58 126 Q78 116 98 126" fill="none" stroke="#FFFFFF" stroke-width="3.2" opacity=".9"/>' +
      '<circle cx="78" cy="102" r="4.6" fill="#F4A340" stroke="#D9861E" stroke-width="1.2"/>' +
      '<path d="M68 131 q4 3 8 0 M80 131 q4 3 8 0" stroke="#6B5B55" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<circle cx="78.5" cy="135" r="1.6" fill="#D9967B"/>' +
      '<path d="M73 139.5 q5.5 4 11 0" stroke="#C0504D" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
      '<circle cx="67" cy="137" r="3.4" fill="#F2A98E" opacity=".55"/><circle cx="90" cy="137" r="3.4" fill="#F2A98E" opacity=".55"/>' +
      '</g>',
    /* 신규 장면 8: 여성 외요도구 소독 순서 — 해부 구조만(번호·안내 문구 제거) */
    perineum: '<g class="scene-perineum">' +
      '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
      '<ellipse cx="180" cy="118" rx="110" ry="92" fill="#F6C9B0"/>' +
      '<circle cx="180" cy="58" r="9" fill="#DDA187"/>' +
      '<path d="M148 92 Q140 130 158 162 M212 92 Q220 130 202 162" fill="none" stroke="#C98770" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="180" cy="116" rx="7" ry="5" fill="#C0504D"/>' +
      '<ellipse cx="180" cy="152" rx="10" ry="12" fill="#E8A38D"/>' +
      '<circle cx="180" cy="182" r="9" fill="#DDA187" opacity=".85"/>' +
      '<path d="M180 62 V178" stroke="#E8C7B5" stroke-width="1.4" stroke-dasharray="4 5" opacity=".7"/>' +
      '</g>'
  };

  /* ── 2. 기존 그래픽 단계 내용 심화 ── */
  // 1) 혈압·맥박: 코로트코프 음과 눈금 판독 안내 강화
  (function () {
    var g1 = GFX[1]; if (!g1) return;
    var cuff = g1[3], bp = g1[4];
    if (cuff) {
      cuff.q = '팔 그림에서 혈압 커프를 감을 위치를 누르세요. (커프 하연이 팔오금 2~3cm 위, 커프 줄이 상완동맥과 평행)';
      cuff.fb = '팔오금 2~3cm 위 — 커프 폭은 상완 둘레의 40%, 손가락 하나 여유를 둡니다. 커프가 작으면 높게, 크면 낮게 측정됩니다.';
      cuff.zones.push({ x: 236, y: 154, r: 20, label: '상완동맥 위', fb: '커프는 상완동맥을 덮어야 하며, 청진기 판막은 커프 아래 팔오금의 상완동맥 위에 댑니다.' });
    }
    if (bp) {
      bp.q = '청진기로 코로트코프 음을 들으며 혈압계 눈금을 읽으세요. (제1음=수축기, 제5음=이완기 · 1초에 2mmHg로 감압)';
      bp.fb = '수축기=제1음이 처음 들리는 눈금, 이완기=소리가 완전히 사라지는(제5음) 눈금입니다. 1초에 2mmHg씩 내리며, 소리가 들리기 20~30mmHg 위부터 측정합니다.';
      bp.korotkoff = '제1음 수축기 · 제2~4음 · 제5음 이완기';
    }
  })();

  // 2) 근육주사: 복면·복전둔부 해부 표식 + 좌골신경 회피 피드백
  (function () {
    var g3 = GFX[3]; if (!g3) return;
    var hs = g3[2];
    if (hs) {
      hs.q = '둔부 그림에서 근육주사 부위로 가장 안전한 곳을 누르세요. (복면=위바깥쪽 사분면, 또는 복전둔부=ASIS·장골능 삼각형)';
      hs.zones = [
        { x: 242, y: 96, r: 24, ok: true, label: '복면(위바깥쪽 사분면)', fb: '복면(위바깥쪽)은 좌골신경과 큰 혈관을 피하는 안전한 부위입니다. 후상장골극에서 대전자까지 선을 그어 위바깥 사분면을 잡습니다.' },
        { x: 150, y: 104, r: 22, ok: true, label: '복전둔부(ASIS·장골능 삼각형)', fb: '복전둔부는 전상장골극(ASIS)과 장골능, 대전자 사이 삼각형 중앙으로 좌골신경·대혈관이 없어 가장 안전합니다.' },
        { x: 200, y: 150, r: 26, label: '둔부 한가운데', fb: '한가운데는 좌골신경이 지나가 손상(족하수·이상감각)을 줄 수 있습니다.' },
        { x: 250, y: 176, r: 24, label: '아래쪽(하외측)', fb: '아래쪽은 좌골신경과 상둔동맥·큰 혈관이 있어 피합니다.' },
        { x: 116, y: 76, r: 18, label: '안쪽 위(내상측)', fb: '안쪽은 혈관·신경이 많아 부적절합니다.' }
      ];
      hs.fb = '복면(위바깥쪽) 또는 복전둔부(ASIS·장골능 삼각형) — 좌골신경을 피하는 안전한 부위입니다.';
    }
    var ang = g3[3];
    if (ang) {
      ang.angHint = '근육주사는 90°로 피부·피하조직을 뚫고 근육층까지 깊게 찌릅니다(복전둔부·복면).';
      ang.depHint = '근육층까지 깊게(75~100%) 넣고 주입 전 플런저를 당겨 혈액 역류를 확인합니다.';
      ang.fb = '90°로 신속하게 찌르고 혈액 역류가 없으면 천천히 주입(유질 제제는 Z-track)합니다.';
    }
  })();

  // 3) 피내주사: 전완 내측·10~15°·5~6mm 팽진 피드백 강화
  (function () {
    var g5 = GFX[5]; if (!g5) return;
    var hs = g5[1];
    if (hs) {
      hs.q = '팔 그림에서 피내주사 부위로 적절한 곳(전완 내측면 중간, 털이 적고 피부가 얇은 곳)을 누르세요.';
      hs.fb = '전완 내측면 중간 — 팽진을 확인하기 좋은 부위입니다. PPD 판독은 48~72시간 경결(mm)로 합니다.';
    }
    var ang = g5[2];
    if (ang) {
      ang.angHint = '피내주사는 10~15°로 바늘 사면(bevel)을 위로 향하게 찌릅니다. 5° 이하는 표피만, 20° 이상은 피하로 들어갑니다.';
      ang.depHint = '바늘 끝만 들어가 5~6mm 팽진(wheal)이 생기면 더 넣지 않습니다. 팽진 없이 들어가면 피하주입입니다.';
      ang.fb = '10~15°·베벨 위로, 5~6mm 팽진(모낭 구멍이 보이는 오렌지 껍질 모양) 형성 후 바늘을 빼고 문지르지 않습니다.';
    }
    g5[3].fb = '바늘은 손상성 폐기물, 소독솜·장갑은 일반 의료폐기물로 분리배출합니다. 주사부위는 문지르지 않습니다.';
  })();

  // 4) 정맥 수액 주입: 정맥 선택·지혈대·베벨 위·혈액 역류(flashback) 피드백 강화
  (function () {
    var g6 = GFX[6]; if (!g6) return;
    var st = g6[0];
    if (st && st.stages) {
      st.q = '팔 그림의 자 위를 눌러 지혈대 위치(손목 12~15cm 위)를 정하고, 천자할 정맥(요측피정맥·정중주피정맥 등 곧고 탄력 있는 정맥)을 고르세요.';
      st.stages[0].prompt = '팔 그림의 자(손목 0cm~팔꿈치 30cm) 위를 눌러 지혈대를 묶을 위치를 정하세요. (지혈대는 1분 이내, 소독 후 천자 직전에 해제)';
      st.stages[0].fb = '손목에서 12~15cm 위 — 지혈대는 40mmHg 정도로 1분 이내 유지하고 천자 직전에 풉니다.';
      st.stages[1].prompt = '천자할 정맥 후보 4곳 중 가장 적절한 곳을 고르세요. (요측피정맥=엄지 쪽, 정중주피정맥=팔오금 가운데, 척측피정맥=새끼 쪽)';
      st.stages[1].zones[0].label = '전완 요측피정맥(엄지 쪽)';
      st.stages[1].zones[0].fb = '전완의 곧고 탄력 있는 요측피정맥이 고정이 잘되고 천자에 가장 적합합니다.';
      st.stages[1].zones[1].fb = '팔오금 정중주피정맥은 굵고 고정되지만 관절 부위는 카테터가 꺾이기 쉬워 전완을 우선합니다.';
      st.stages[1].zones[2].fb = '손목 근처의 굽은 정맥은 피합니다(척측피정맥·손목은 통증·신경 손상 위험).';
      st.stages[1].zones[3].fb = '뼈 위를 지나는 정맥은 피합니다.';
      st.stages[1].fb = '전완 중간의 곧고 탄력 있는 정맥 — 요측피정맥/정중주피정맥을 선택했습니다.';
      st.fb = '지혈대는 손목 12~15cm 위에 1분 이내, 천자는 곧고 탄력 있는 정맥에 15~30° 베벨 위로 합니다.';
    }
    var ang = g6[2];
    if (ang) {
      ang.angHint = '정맥 천자는 15~30°로, 바늘 사면(bevel)을 위로 향하게 찌릅니다.';
      ang.depHint = '혈관에 들어가면 각도를 낮추고 조금(50~80%) 전진해 주사기 바늘에서 혈액이 역류(flashback)하는지 확인합니다.';
      ang.fb = '15~30°·베벨 위로 천자 → 혈액 역류(flashback) 확인 → 각도를 낮춰 1~2mm 전진 → 카테터를 밀어 넣고 바늘을 제거합니다.';
    }
    var drip = g6[3];
    if (drip) drip.q = '점적통을 누르고 있어 1/2 선까지 채운 뒤 손을 떼세요. (점적통은 1/2~2/3 채워 공기색전을 예방합니다)';
  })();

  // 5) 유치도뇨: 외요도구 소독 순서·풍선 팽창·고정 강화 + 새 단계
  (function () {
    var g10 = GFX[10]; if (!g10) return;
    var dis = g10[1];
    if (dis) {
      dis.q = '외요도구 소독: 소독 순서(위→아래, 먼쪽→가까운쪽)를 기억하며 중심에서 바깥쪽으로 원을 그리며 소독하세요.';
      dis.fb = '소독 순서: 위(음핵)→양쪽 소음순(바깥→안쪽)→외요도구→질구→항문(가까운 쪽). 솜은 한 번씩 새것을 사용하고 재오염 시 새 카테터로 교체합니다.';
    }
    var ang = g10[2];
    if (ang) {
      ang.angHint = '도뇨관은 요도 방향(여성 30° 전상방·남성 음경을 60~90° 세워 굴곡을 폄)으로 부드럽게 넣습니다.';
      ang.depHint = '소변이 나올 때까지(60~100%) 천천히 넣고, 소변이 확인되면 1~2cm 더 넣어 풍선이 방광 안에 있게 합니다.';
      ang.fb = '요도 방향으로 삽입해 소변이 나오는 것을 확인한 뒤 1~2cm 더 넣고 풍선을 부풉니다.';
    }
    var hold = g10[3];
    if (hold) {
      hold.q = '10mL 멸균 주사기로 도뇨관 풍선에 멸균증류수를 끝까지 천천히 주입하세요. (생리식염수는 결정화로 배출이 안 될 수 있음)';
      hold.fb = '멸균증류수 10mL로 풍선을 부풀린 뒤 살짝 당겨 저항(고정)을 확인하고 소변수집주머니를 방광보다 낮게 연결합니다.';
    }
    // index 4에 외요도구 소독 순서 그래픽 단계 삽입 (hold(3) 이후, waste 앞)
    var peri = { type: 'hotspot', tag: '외요도구 소독 순서(그래픽)', scene: 'perineum', q: '그림을 보고 외요도구 소독 순서(위→아래, 먼쪽→가까운쪽)를 따라 누르세요.', stages: [
      { kind: 'zones', scene: 'perineum', prompt: '첫 번째로 소독할 부위를 누르세요. (위→아래, 먼쪽→가까운 쪽)', penalty: 2,
        zones: [
          { x: 180, y: 58, r: 22, ok: true, label: '① 위(음핵 쪽)', fb: '소독은 가장 위(음핵 쪽)에서 시작해 아래로 내려갑니다.' },
          { x: 180, y: 152, r: 16, label: '④ 질구', fb: '질구는 외요도구 다음, 항문 직전입니다.' },
          { x: 180, y: 188, r: 16, label: '⑤ 항문(가장 가까움)', fb: '항문은 가장 오염된 부위로 마지막에 닦습니다.' }
        ], fb: '위→아래 방향의 시작은 음핵 쪽입니다.' },
      { kind: 'zones', scene: 'perineum', prompt: '외요도구와 질구·항문 중 다음 순서의 부위를 누르세요. (먼 쪽→가까운 쪽)', penalty: 2,
        zones: [
          { x: 180, y: 116, r: 22, ok: true, label: '③ 외요도구(중앙)', fb: '소음순 다음에는 외요도구(요도구)를 중심→바깥으로 닦습니다.' },
          { x: 180, y: 188, r: 22, label: '⑤ 항문', fb: '항문은 마지막입니다. 먼저 닦으면 요도구를 오염시킵니다.' },
          { x: 180, y: 58, r: 20, label: '① 음핵', fb: '이미 지난 순서입니다.' }
        ], fb: '외요도구(요도구)를 소독한 뒤 질구→항문 순으로 닦습니다.' }
    ], fb: '외요도구 소독 순: 음핵→소음순(바깥→안쪽)→외요도구→질구→항문. 솜은 한 번씩 새것으로.' };
    g10.splice(4, 0, peri);
  })();

  // 6) 기관 내 흡인: 음압·회전 삽입·10~15초 제한 피드백 강화 + 새 단계
  (function () {
    var g18 = GFX[18]; if (!g18) return;
    var hold = g18[0];
    if (hold) {
      hold.q = '흡인 중입니다. 버튼을 누르고 있는 동안 카테터를 부드럽게 회전하며 빼세요. 10~15초 사이에 멈추세요. (전 성인 음압 −80~−120mmHg)';
      hold.fb = '한 번 흡인은 10~15초를 넘기지 않고, 넣을 때는 음압을 끄고 뺄 때만 회전하며 음압을 걸어요. 산소화 30~60초 후 필요 시 다시 시행합니다.';
    }
    g18.unshift({ type: 'hotspot', tag: '흡인 전 산소화·음압 확인', scene: 'chest', patient: true, penalty: 2,
      q: '흡인 전 100% 산소로 산소화한 뒤, 적절한 흡인 음압(성인 −80~−120mmHg)을 고르세요.',
      zones: [
        { x: 164, y: 152, r: 24, ok: true, label: '성인 −80~−120mmHg', fb: '성인 적정 음압은 −80~−120mmHg입니다(소아 −80~−100, 신생아 −60~−80).' },
        { x: 254, y: 152, r: 24, label: '−300mmHg(너무 강함)', fb: '음압이 너무 강하면 점막 손상·출혈·무기폐가 생깁니다.' },
        { x: 210, y: 98, r: 22, label: '양압 +100mmHg', fb: '흡인은 음압(negative pressure)으로 분비물을 제거합니다.' }
      ],
      fb: '흡인 전 100% 산소 30~60초 → 카테터를 넣을 때는 음압 끄고 → 뺄 때 10~15초 이내로 회전하며 음압을 겁니다.' });
  })();

  // 7) 12유도 ECG·확장 술기 그래픽 단계 (21~30)
  GFX[21] = [
    { type: 'hotspot', tag: '흉부 유도 V1~V6', scene: 'ecg_chest', patient: true, penalty: 2,
      stages: [
        { kind: 'zones', scene: 'ecg_chest', prompt: 'V1 전극을 붙일 곳을 누르세요. (흉골 우연 4번째 늑간)', penalty: 2,
          zones: [
            { x: 146, y: 118, r: 20, ok: true, label: 'V1 흉골 우연 4늑간', fb: 'V1은 흉골각에서 제2늑간→제3→제4늑간 순으로 찾아 흉골 오른쪽 옆에 붙입니다.' },
            { x: 212, y: 124, r: 20, label: 'V4 좌쇄골중선 5늑간', fb: 'V4 위치입니다.' },
            { x: 258, y: 146, r: 20, label: 'V6 좌중액와선 5늑간', fb: 'V6 위치입니다.' }
          ], fb: 'V1은 흉골 우연 4번째 늑간입니다.' },
        { kind: 'zones', scene: 'ecg_chest', prompt: 'V4 전극을 붙일 곳을 누르세요. (좌측 쇄골중선 5번째 늑간)', penalty: 2,
          zones: [
            { x: 212, y: 124, r: 20, ok: true, label: 'V4 좌쇄골중선 5늑간', fb: 'V4는 좌측 쇄골중선(쇄골 가운데 수직선)과 5번째 늑간이 만나는 곳입니다.' },
            { x: 170, y: 128, r: 18, label: 'V2 흉골 좌연 4늑간', fb: 'V2 위치입니다.' },
            { x: 248, y: 140, r: 15, label: 'V5 좌전액와선 5늑간', fb: 'V5 위치입니다.' }
          ], fb: 'V4는 좌측 쇄골중선 5번째 늑간 — V2와 V4 중간이 V3입니다.' }
      ],
      fb: 'V1·V2=흉골 좌우 4늑간, V3=V2·V4 중간, V4=좌쇄골중선 5늑간, V5=좌전액와선 5늑간, V6=좌중액와선 5늑간.' },
    { type: 'hotspot', tag: '사지 유도 부착', scene: 'ecg_limb', patient: true, penalty: 2,
      q: '사지 유도 중 RA(우측 쇄골 아래·흰색) 전극을 붙일 곳을 누르세요.',
      zones: [
        { x: 144, y: 54, r: 20, ok: true, label: 'RA 우측 쇄골 아래', fb: 'RA(흰색)는 우측 쇄골 아래, LA(검정) 좌측 쇄골 아래, RL(초록) 우측 하복부, LL(빨강) 좌측 하복부입니다.' },
        { x: 216, y: 54, r: 20, label: 'LA 좌측 쇄골 아래', fb: 'LA(검정색) 위치입니다.' },
        { x: 238, y: 134, r: 20, label: 'LL 좌측 하복부', fb: 'LL(빨간색) 위치입니다.' }
      ],
      fb: 'RA 흰색·LA 검정·RL 초록·LL 빨강. 좌우를 바꾸면 I유도가 뒤집혀 허혈 오독을 일으킵니다.' }
  ];
  GFX[22] = [
    { type: 'hotspot', tag: '채혈 부위 선택', scene: 'finger', patient: true, penalty: 2,
      q: '손가락 그림에서 채혈하기에 가장 적절한 부위를 누르세요. (손끝 중앙을 피하고 손가락 측면)',
      zones: [
        { x: 121, y: 64, r: 16, ok: true, label: '손가락 측면', fb: '손끝 중앙은 통증 수용체가 많아 측면(3~4번째 손가락)을 채혈합니다.' },
        { x: 255, y: 108, r: 14, label: '엄지 끝', fb: '엄지·검지 끝은 예민하고 반복 천자 시 손상 위험이 있어 피합니다.' }
      ],
      fb: '손가락 측면을 채혈하고, 소독 후 완전히 건조시킨 뒤 채혈합니다.' },
    { type: 'angle', tag: '인슐린 펜 각도·깊이', mode: 'sc', patient: true, angMin: 85, angMax: 90, depMin: 75, depMax: 100,
      angHint: '인슐린 펜은 피부를 잡아올려 90°로 찌릅니다(마른 사람·소아는 45°).',
      depHint: '피하조직까지 깊게(75~100%) 넣고 주입 후 10초간 유지합니다.',
      q: '각도와 깊이를 조절해 인슐린 펜을 피하에 주입하세요.',
      fb: '90°로 빠르게 찌르고 10초 유지 후 빼서 바늘을 손상성 폐기물 용기에 버립니다.' },
    { type: 'waste', tag: '폐기물 분리배출', q: '사용한 물품을 알맞은 폐기물 용기에 분류하세요.',
      items: [{ id: 'needle', label: '채혈침·펜 바늘', kind: 'sharp' }, { id: 'strip', label: '사용한 검사지', kind: 'general' }, { id: 'swab', label: '소독솜', kind: 'general' }],
      fb: '채혈침·펜 바늘은 손상성(샤프스) 폐기물, 검사지·소독솜은 일반 의료폐기물입니다.' }
  ];
  GFX[23] = [
    { type: 'hotspot', tag: '욕창 호발 부위·사정', scene: 'wound_sacrum', patient: true, penalty: 2,
      q: '그림에서 천골부 욕창의 바닥을 사정할 때 가장 먼저 확인할 항목을 누르세요.',
      zones: [
        { x: 180, y: 140, r: 28, ok: true, label: '상처 바닥(크기·깊이·바닥색·삼출물)', fb: 'TIME 사정으로 조직·감염·습도·가장자리를 먼저 확인합니다.' },
        { x: 180, y: 196, r: 20, label: '체위 변경(압력 재분산)', fb: '욕창 관리의 기본이지만 먼저 상처를 사정해야 드레싱을 고릅니다.' },
        { x: 90, y: 120, r: 20, label: '주변 정상 피부', fb: '주변 피부(발적·짓무름)도 함께 사정하지만 상처 바닥이 우선입니다.' }
      ],
      fb: '상처 크기·깊이·바닥색(적·황·흑)·삼출물 양·냄새·주변 피부를 사정(TIME)한 뒤 드레싱을 선택합니다.' },
    { type: 'waste', tag: '폐기물 분리배출', q: '드레싱 교환 후 사용한 물품을 알맞은 폐기물 용기에 분류하세요.',
      items: [{ id: 'old', label: '오염된 기존 드레싱', kind: 'general' }, { id: 'glove', label: '사용한 장갑', kind: 'general' }, { id: 'sharp', label: '사용한 날카로운 기구(핀셋 끝)', kind: 'sharp' }],
      fb: '오염 드레싱·장갑은 일반 의료폐기물, 날카로운 의료기구는 손상성 폐기물로 분리배출합니다.' }
  ];
  GFX[24] = [
    { type: 'hotspot', tag: '비위관 삽입 방향', scene: 'face', patient: true, penalty: 2,
      q: '비위관을 삽입할 방향으로 가장 적절한 코안 통로를 누르세요. (비중격을 따라 코안 바닥 방향으로 수평에 가깝게)',
      zones: [
        { x: 180, y: 132, r: 16, ok: true, label: '콧구멍 바닥(비중격 하연 따라)', fb: '비중격을 따라 코안 바닥 방향으로 수평에 가깝게 부드럽게 삽입합니다.' },
        { x: 180, y: 96, r: 16, label: '콧대 위쪽(비강 상부)', fb: '위쪽으로 밀면 비갑개 손상·출혈이 생깁니다.' },
        { x: 180, y: 162, r: 13, label: '입(구강)', fb: '비위관은 코를 통해 삽입합니다.' }
      ],
      fb: '비중격을 따라 코안 바닥으로 수평에 가깝게 삽입하고, 인두부에서 연하 시 함께 진행합니다.' },
    { type: 'hotspot', tag: '위관 고정 3점', scene: 'face', patient: true, penalty: 2,
      q: '비위관을 고정할 3점에 포함되지 않는 곳을 누르세요.',
      zones: [
        { x: 220, y: 180, r: 18, ok: true, label: '입술(포함되지 않음)', fb: '고정은 코·뺨·귀 3점이며 입술은 고정 부위가 아닙니다.' },
        { x: 180, y: 140, r: 16, label: '코(고정점)', fb: '코는 고정 3점 중 하나입니다.' },
        { x: 250, y: 124, r: 16, label: '뺨·귀(고정점)', fb: '뺨·귀도 고정점입니다.' }
      ],
      fb: '코·뺨·귀 3점 테이프 고정, 손가락 하나 여유를 두고 관 표시 길이를 기록합니다.' }
  ];
  GFX[25] = [
    { type: 'disinfect', tag: 'CVC 삽입부 소독', dry: true, patient: true,
      q: '파란 점(삽입 부위)에서 바깥쪽으로 원을 그리며 지름 10cm 이상 넓게 클로르헥시딘으로 소독하세요.',
      fb: '중심→바깥쪽으로 넓게 소독하고 30초 이상 완전히 건조시킵니다(젖은 채 드레싱하면 자극·감염).' },
    { type: 'hotspot', tag: 'CVC 부위 사정', scene: 'cvc_site', patient: true, penalty: 2,
      q: '그림에서 CLABSI(중심정맥관 관련 혈류감염)를 조기에 시사하는 소견을 누르세요.',
      zones: [
        { x: 202, y: 120, r: 20, ok: true, label: '삽입부 발적·농성 삼출물·압통', fb: '발적·부종·압통·농성 삼출물은 CLABSI를 시사해 배양·보고가 필요합니다.' },
        { x: 202, y: 78, r: 18, label: '카테터 길이 표시', fb: '삽입 길이 확인은 이탈 조기 발견을 위한 정기 사정입니다.' },
        { x: 176, y: 156, r: 16, label: '허브 소독', fb: '허브 소독은 예방 행위입니다.' }
      ],
      fb: '발열·오한·삽입부 발적·농성 삼출물은 CLABSI 징후로 혈액배양·보고가 필요합니다.' }
  ];
  GFX[26] = [
    { type: 'hold', tag: '수봉 높이 조절', variant: 'drain', scaleMax: 40, unit: 'cmH2O', target: [19, 21], rate: 18, patient: true,
      q: '수봉식 배액통의 물기둥을 누르고 있어 20cmH2O 높이에 맞추세요.',
      fb: '수봉 높이 20cmH2O — 배액통은 환자 가슴보다 60~90cm 낮게 두고, 호흡 시 물기둥이 1.6~6cm 출렁입니다.' },
    { type: 'hotspot', tag: '흉관 배액통 위치', scene: 'chest_drain', patient: true, penalty: 2,
      q: '그림에서 배액통을 두기에 적절한 위치를 누르세요.',
      zones: [
        { x: 210, y: 172, r: 26, ok: true, label: '가슴보다 60~90cm 낮은 바닥', fb: '배액통은 항상 흉부보다 낮게, 바닥에 안정되게 둡니다.' },
        { x: 102, y: 60, r: 24, label: '가슴 높이', fb: '가슴보다 높으면 역류해 흉막·폐 손상을 일으킵니다.' },
        { x: 310, y: 120, r: 22, label: '수봉 물기둥', fb: '수봉 높이는 20cmH2O로 유지합니다.' }
      ],
      fb: '배액통은 흉부보다 60~90cm 낮게, 수봉 20cmH2O, 물기둥 출렁임 1.6~6cm, 지속 기포는 공기 누출 보고입니다.' }
  ];
  GFX[27] = [
    { type: 'hotspot', tag: '태아 등부 청진 부위', scene: 'abdomen_leopold', patient: true, penalty: 2,
      q: '두정위 태아의 등부가 왼쪽 아래에 있습니다. 태아심음을 가장 잘 들을 수 있는 곳을 누르세요.',
      zones: [
        { x: 146, y: 164, r: 22, ok: true, label: '좌하복부 태아 등부', fb: '태아 등이 있는 부위에서 심음이 가장 잘 들립니다(두정위는 배꼽 아래 좌·우).' },
        { x: 180, y: 120, r: 18, label: '배꼽 중앙', fb: '배꼽 중앙은 태아 등부와 다릅니다.' },
        { x: 214, y: 76, r: 18, label: '상복부(자궁저부)', fb: '둔위일 때 심음이 들리는 부위입니다.' }
      ],
      fb: '레오폴드 4단계로 태아 등부를 찾아 그 부위에 탐침을 대고, 모체 맥박과 감별합니다(정상 110~160회/분).' },
    { type: 'hold', tag: '태아심박 1분 세기', variant: 'count', scaleMax: 60, unit: '초', target: [58, 62], rate: 10, patient: true,
      q: '태아심음을 들으며 1분(60초) 동안 세어 보세요.',
      fb: '기저 태아심박수 110~160회/분, 변동성 6~25회/분이 정상입니다. 110 미만 서맥·160 초과 빈맥 시 측위·산소·보고.' }
  ];
  GFX[28] = [
    { type: 'vitals_thermo', tag: '신생아 체온 측정', temp: 36.8, patient: true,
      q: '방사 보온대에서 신생아 겨드랑이(액와)에 체온계를 밀착하고 지지한 채 체온을 측정하세요.',
      fb: '신생아 정상 체온 36.5~37.5℃. 저체온(<36.0℃)이면 즉시 보온·혈당 확인·보고합니다.' },
    { type: 'hotspot', tag: '신생아 제대 관리', scene: 'newborn', patient: true, penalty: 2,
      q: '그림에서 제대 부위를 누르세요. (청결·건조 유지, 기저귀는 제대 아래로)',
      zones: [
        { x: 186, y: 141, r: 16, ok: true, label: '제대 부위', fb: '제대는 청결·건조하게 유지하고 발적·악취·농성 분비물이 있으면 제대염으로 보고합니다.' },
        { x: 79, y: 133, r: 15, label: '얼굴(황달·청색증 관찰)', fb: '얼굴·공막은 황달과 청색증을 관찰하는 부위입니다.' },
        { x: 58, y: 106, r: 12, label: '모자·보온', fb: '모자와 담요로 체온을 유지합니다.' }
      ],
      fb: '제대: 청결·건조, 기저귀를 제대 아래로 접어 덮지 않게 합니다. 호흡 30~60·심박 110~160회/분.' }
  ];
  GFX[29] = [
    { type: 'hotspot', tag: '가슴압박 위치', scene: 'chest', patient: true, penalty: 2,
      q: '그림에서 성인 가슴압박 위치를 누르세요. (흉골 하반부·양유두 사이)',
      zones: [
        { x: 214, y: 170, r: 24, ok: true, label: '흉골 하반부(양유두 사이)', fb: '흉골 하반부 중앙을 깊이 5~6cm, 100~120회/분으로 압박합니다.' },
        { x: 194, y: 82, r: 20, label: '흉골 상부(흉골각)', fb: '흉골 상부는 압박 위치가 아닙니다.' },
        { x: 110, y: 170, r: 20, label: '좌측 갈비뼈 옆', fb: '갈비뼈 옆은 골절·장기 손상 위험이 있어 흉골 중앙을 압박합니다.' }
      ],
      fb: '흉골 하반부 중앙을 5~6cm·100~120회/분으로 강하고 빠르게, 완전 이완하며 압박합니다.' },
    { type: 'hold', tag: '가슴압박 속도', variant: 'cpr', scaleMax: 160, unit: '회/분', target: [100, 120], rate: 70, patient: true,
      q: '버튼을 누르고 있어 가슴압박 속도를 100~120회/분에 맞추세요.',
      fb: '100~120회/분 · 깊이 5~6cm · 완전 이완 · 중단 10초 이내. 2분마다 교대하고 AED 리듬 확인 후 즉시 압박 재개.' },
    { type: 'hotspot', tag: 'AED 패드 위치', scene: 'aed', patient: true, penalty: 2,
      q: '그림에서 AED 패드를 부착할 곳을 모두 고르는 대신, 오른쪽 패드 위치를 누르세요. (우측 쇄골 아래)',
      zones: [
        { x: 135, y: 98, r: 20, ok: true, label: '우측 쇄골 아래', fb: 'AED 패드는 우측 쇄골 아래와 좌측 겨드랑이 아래(또는 전후 위치)에 부착합니다.' },
        { x: 253, y: 152, r: 20, ok: true, label: '좌측 겨드랑이 아래', fb: '좌측 겨드랑이 아래 외측이 두 번째 패드 위치입니다.' },
        { x: 214, y: 170, r: 18, label: '흉골 하반부(압박 위치)', fb: '그곳은 가슴압박 위치로 패드와 겹치지 않게 합니다.' }
      ],
      fb: '패드: 우측 쇄골 아래 + 좌측 겨드랑이 아래. 방전 전 산소 중단·모두 떨어지기·흉부 건조 확인.' }
  ];
  GFX[30] = [
    { type: 'hotspot', tag: '천자할 정맥 선택', scene: 'arm_veins', patient: true, penalty: 2,
      q: '팔 그림에서 말초정맥관을 삽입할 정맥으로 가장 적절한 곳을 누르세요. (전완의 곧고 탄력 있는 정맥)',
      zones: [
        { x: 150, y: 116, r: 19, ok: true, label: '전완 요측피정맥', fb: '전완의 곧고 탄력 있는 요측피정맥(또는 정중주피정맥)이 안정적이며 합병증이 적습니다.' },
        { x: 244, y: 110, r: 19, label: '팔오금 정맥', fb: '팔오금은 굵지만 관절 부위로 카테터가 꺾이기 쉬워 전완을 우선합니다.' },
        { x: 72, y: 120, r: 19, label: '손목 근처', fb: '손목 굽은 정맥은 피합니다.' },
        { x: 196, y: 152, r: 19, label: '뼈 위 정맥', fb: '뼈 위를 지나는 정맥은 피합니다.' }
      ],
      fb: '전완의 곧고 탄력 있는 정맥(요측피정맥·정중주피정맥)을 선택합니다. 동정맥루·림프부종·마비 사지는 제외.' },
    { type: 'disinfect', tag: '피부 소독', dry: true, patient: true,
      q: '파란 점에서 바깥쪽으로 원을 그리며 천자 부위를 클로르헥시딘으로 소독하세요(지름 5~8cm).',
      fb: '소독 후 완전히 건조(30초 이상)시킨 뒤 지혈대를 풀고 15~30° 베벨 위로 천자합니다.' },
    { type: 'angle', tag: '정맥 천자 각도·혈액 역류', mode: 'iv', patient: true, angMin: 15, angMax: 30, depMin: 50, depMax: 80,
      angHint: '말초정맥 천자는 15~30°, 베벨을 위로 향하게 찌릅니다.',
      depHint: '혈액 역류(flashback)를 확인한 뒤 각도를 낮춰 1~2mm 전진하고 카테터를 밀어 넣습니다.',
      q: '각도와 깊이를 조절해 정맥 천자를 하세요. (혈액 역류 확인)',
      fb: '15~30°·베벨 위로 → flashback 확인 → 각도 낮춰 1~2mm 전진 → 카테터 진입·바늘 제거.' },
    { type: 'waste', tag: '폐기물 분리배출', q: '사용한 물품을 알맞은 폐기물 용기에 분류하세요.',
      items: [{ id: 'needle', label: '카테터 바늘(니들)', kind: 'sharp' }, { id: 'swab', label: '소독솜', kind: 'general' }, { id: 'glove', label: '사용한 장갑', kind: 'general' }],
      fb: '카테터 바늘은 손상성(샤프스) 폐기물, 소독솜·장갑은 일반 의료폐기물입니다.' }
  ];
})();
