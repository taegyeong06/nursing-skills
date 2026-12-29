/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.57.0 — 23번 무균 상처·욕창 드레싱(Immaculate wound dressing) 「2D 벡터 황금 엔진」(NS_WNDSIM) — 직접 조작형 전면 개편
   ─ 01~22번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 멸균 드레싱 세트·멸균 장갑·청결 장갑·멸균 생리식염수·소독액·멸균 거즈·면봉·하이드로콜로이드/폼·방수 테이프·측정 자·방수포·의료폐기물통·손소독제·간호기록지 + 함정: 수돗물·알코올·비멸균/개봉 방치 거즈)
      → 2) 손위생(6단계 문지름) · 개방형/폐쇄형 질문 핫스팟 · 입원팔찌→처방 대조 드래그 · 설명/알레르기/이전 드레싱 핫스팟 · 통증 NRS 슬라이더(0~10) · 테이프 알레르기/통증 거부 분기(함정 −2)
      → 3) 커튼·스크린→대상자 드래그 · 체위 핫스팟 3(압력 피한 체위 정답·압력/꾹 누름 −2) · 방수포 드래그 · 청결 장갑 드래그
      → 4) 적신 거즈로 적시기 드래그 → 헌 드레싱 안→밖 제거 드래그 → 오염면 접기 핫스팟 → 의료폐기물통 폐기 드래그 → 청결 장갑 벗기 드래그 (맨손·바깥→안쪽·잡아당기기 −2)
      → 5) 상처 측정 자 드래그 · 가로/세로/깊이 슬라이더(cm) · 욕창 단계 핫스팟(1~4기/미분류/해당 없음) · 삼출물 양/색/냄새·조직·주변 선택 · 감염 징후 보고 핫스팟/미보고 −2
      → 6) 손위생 후 세트 덮개 개봉 드래그(가장자리 2.5cm 바깥) · 멸균 장갑 드래그 · 생리식염수→멸균 트레이 드래그 · 소독액→컵 드래그 (멸균 영역 터치 −2)
      → 7) 생리식염수 세척 드래그 · 거즈 1 안→밖 문지름(방사 진행) · 새 거즈 2 교체 후 다시 문지름 · 사용한 거즈 폐기 드래그 (바깥→안쪽·재사용·알코올 −2)
      → 8) 마른 거즈로 주변 피부 건조 드래그 · 드레싱 5종 핫스팟 선택(하이드로콜로이드·폼·알지네이트·투명필름·실리콘, 부적합 −2)
      → 9) 드레싱 부착 드래그 · 방수 테이프 4곳 고정 드래그 · 교체 날짜·시간·서명 라벨 드래그 (상처 면 손 접촉 −2)
      → 10) 오염 거즈·사용 물품→의료폐기물통 드래그 · 압력 분산 베개→체위 변경 드래그 · 2시간마다 체위 변경·압력 완화 교육 핫스팟 · 상처 보호 교육 핫스팟 · 마무리 손위생(6단계 문지름) (일반 쓰레기통 −2)
      → 11) 간호기록지(주호소 c.c·부위·가로×세로×깊이·욕창 단계·삼출물 양/색/냄새·조직·주변·소독/세척액·드레싱·감염 보고·통증/대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .wnd-root 하위 스코프 격리 · html[data-wndsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.57.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var SWAB_NEED = 0.80;              /* 거즈 1개당 안쪽→바깥쪽 문지름(방사 진행)량 */
  var TAPE_NEED = 4;                 /* 방수 테이프 고정 4곳 */
  var W_MIN = 0, W_MAX = 10, D_MIN = 0, D_MAX = 2, CM_TOL = 0.06; /* 가로·세로 0~10cm, 깊이 0~2cm, 0.1 단위 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·통증/알레르기 사정' },
    { id: 'protect', tag: '프라이버시·체위·방수포·청결 장갑' },
    { id: 'remove', tag: '헌 드레싱 제거·청결 장갑 벗기' },
    { id: 'assess', tag: '상처·욕창 사정' },
    { id: 'set', tag: '손위생·멸균 세트 개봉·멸균 장갑·붓기' },
    { id: 'clean', tag: '상처 세척·소독(청결→오염·1회 1개)' },
    { id: 'dress', tag: '주변 피부 건조·드레싱 종류 선택' },
    { id: 'apply', tag: '드레싱 적용·고정·교체 일시·서명' },
    { id: 'finish', tag: '폐기물 분리배출·체위 변경 교육·마무리 손위생' },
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
  /* OSCE 23번 10케이스 — 사이트 osce-extra-data.js 23번 케이스와 상처·상황 일치
     loc=부위 · stage=욕창 단계(1~4기/미분류/해당 없음) · w/h/d=가로×세로×깊이 cm
     exAmt=none/small/medium/large · exCol=serous/serosang/purulent · odor=none/foul
     tissue=necrosis/slough/granulation/epithelial/subcut/blister · surround=normal/inflamed
     infection=감염 징후(보고 필요) · dressing=hydro/foam/alginate/film/silicone
     pain=true(통증) · tapeAllergy=접착제 알레르기 · refuse=교환 거부 · peds=소아 · fever=발열 */
  var CASE_MAP = {
    'wound-pressure-sacrum':      { loc: '천골부', stage: '2기', w: 3.5, h: 2.5, d: 0.2, exAmt: 'small',  exCol: 'serous',   odor: 'none', tissue: 'epithelial',  surround: 'normal',   infection: false, dressing: 'hydro',    pain: false, note: '고령·천골부 2기 욕창 — 가로 3.5×세로 2.5×깊이 0.2 cm, 장액성 소량, 냄새 없음, 주변 발적 없음, 하이드로콜로이드' },
    'wound-postop-incision':      { loc: '복부 절개창', stage: '해당 없음', w: 6.0, h: 1.2, d: 0.3, exAmt: 'medium', exCol: 'serosang', odor: 'foul', tissue: 'granulation', surround: 'inflamed', infection: true,  dressing: 'foam',     pain: true,  note: '수술 후 2일 복부 절개창 — 장액혈성 중간 삼출·악취·주변 발적 → 감염 의심: 배양 준비·담당 즉시 보고, 폼 드레싱' },
    'wound-diabetic-foot':        { loc: '우측 엄지발가락', stage: '해당 없음', w: 2.8, h: 2.2, d: 0.8, exAmt: 'large',  exCol: 'purulent', odor: 'foul', tissue: 'necrosis',    surround: 'inflamed', infection: true,  dressing: 'alginate', pain: true,  note: '당뇨병성 족부 궤양 — 흑색 괴사·농성 많음·악취 → 임의 절제 금지, 상처전문팀·의료진 즉시 의뢰, 알지네이트' },
    'wound-peds-abrasion':        { loc: '무릎', stage: '해당 없음', w: 2.0, h: 1.5, d: 0.1, exAmt: 'small',  exCol: 'serous',   odor: 'none', tissue: 'epithelial',  surround: 'normal',   infection: false, dressing: 'hydro',    pain: true,  peds: true, refuse: true, note: '학령기 소아 무릎 표재성 찰과상 — 소량 장액성, 보호자와 달래며 짧게 설명·통증 최소화, 하이드로콜로이드' },
    'wound-postpartum-csection':  { loc: '하복부 제왕절개 절개창', stage: '해당 없음', w: 8.0, h: 1.0, d: 0.2, exAmt: 'medium', exCol: 'serosang', odor: 'none', tissue: 'granulation', surround: 'normal', infection: false, dressing: 'foam',     pain: true,  note: '제왕절개 3일째 절개창 — 장액혈성 중간 삼출, 냄새 없음, 폼 드레싱 교환·삼출 양/색 확인' },
    'wound-outer-superficial-burn': { loc: '전완', stage: '해당 없음', w: 4.0, h: 3.0, d: 0.1, exAmt: 'small',  exCol: 'serous',   odor: 'none', tissue: 'blister',     surround: 'normal',   infection: false, dressing: 'hydro',    pain: true,  note: '외래 전완 표재성 2도 화상 — 물집 표피 유지·터뜨리지 않도록 교육, 무균 보호 드레싱(하이드로콜로이드)' },
    'wound-immunocompromised':    { loc: '천골부', stage: '해당 없음', w: 4.5, h: 3.5, d: 0.5, exAmt: 'large',  exCol: 'purulent', odor: 'foul', tissue: 'slough',      surround: 'inflamed', infection: true,  dressing: 'alginate', pain: false, fever: true, note: '항암 중 호중구감소·발열 38.5℃ — 농성·악취·발적: 응급 보고·배양·광범위 항생제 처방 확인, 무균 알지네이트' },
    'wound-adhesive-allergy':     { loc: '복부', stage: '해당 없음', w: 2.5, h: 2.0, d: 0.1, exAmt: 'small',  exCol: 'serous',   odor: 'none', tissue: 'epithelial',  surround: 'normal',   infection: false, dressing: 'silicone', tapeAllergy: true, note: '드레싱 테이프 접착제 알레르기(발진·물집) — 실리콘·비접착 드레싱으로 변경·보고' },
    'wound-anxious-pain-refuse':  { loc: '복부 수술 부위', stage: '해당 없음', w: 3.0, h: 2.0, d: 0.2, exAmt: 'small',  exCol: 'serous',   odor: 'none', tissue: 'granulation', surround: 'normal',   infection: false, dressing: 'hydro',    pain: true, refuse: true, note: '드레싱 교환 통증(7/10)·거부 — 교환 전 진통제 처방 시점 확인·부드러운 제거 설명, 통증·불안 사정' },
    'wound-stage-count':          { loc: '천골부', stage: '3기', w: 5.0, h: 4.0, d: 1.5, exAmt: 'large',  exCol: 'serous',   odor: 'none', tissue: 'subcut',      surround: 'normal',   infection: false, dressing: 'foam',     note: '천골부 3기 욕창 — 전층 피부 손실·피하조직 노출(근육·뼈는 안 보임), 장액성 많음 → 폼 드레싱·상처전문팀 의뢰·압력 재분산' }
  };
  var PRACTICE_CASE = { loc: '천골부', stage: '2기', w: 4.0, h: 3.0, d: 0.3, exAmt: 'small', exCol: 'serous', odor: 'none', tissue: 'granulation', surround: 'normal', infection: false, dressing: 'hydro', pain: false, note: '연습 — 정형외과 74세 남성 천골부 2기 욕창, 드레싱 교환 qd · 가로 4.0×세로 3.0×깊이 0.3 cm, 장액성 소량, 냄새 없음, 하이드로콜로이드' };
  var LOC_LABEL = { '천골부': '천골부', '복부 절개창': '복부 절개창', '우측 엄지발가락': '우측 엄지발가락', '무릎': '무릎', '하복부 제왕절개 절개창': '하복부 제왕절개 절개창', '전완': '전완', '복부': '복부', '복부 수술 부위': '복부 수술 부위' };
  var STAGE_OPTS = [
    ['1기', '1기 — 피부가 완전하나 비창백성 홍반', '1기 — 압력 해제에도 붉은기 지속'],
    ['2기', '2기 — 부분층 피부 손실(수포·얕은 개방성 궤양)', '2기 — 표피·진피 일부 손실'],
    ['3기', '3기 — 전층 피부 손실(피하조직 노출)', '3기 — 피하조직 보임, 근·뼈는 미노출'],
    ['4기', '4기 — 전층 조직 손실(근육·힘줄·뼈 노출)', '4기 — 근육·힘줄·뼈 노출'],
    ['미분류', '미분류 — 괴사·부육이 바닥을 덮어 단계 판정 불가', '미분류 — 괴사/부육으로 밑이 안 보임'],
    ['해당 없음', '해당 없음 — 욕창이 아닌 수술 절개창·외상·화상', '욕창 아님(절개창·외상·화상)']
  ];
  var EX_AMT_OPTS = [['none', '없음'], ['small', '소량'], ['medium', '중간'], ['large', '많음']];
  var EX_AMT_LABEL = { none: '없음', small: '소량', medium: '중간', large: '많음' };
  var EX_COL_OPTS = [['serous', '장액성(맑은 노란색)'], ['serosang', '장액혈성(붉은빛)'], ['purulent', '농성(탁한 고름)']];
  var EX_COL_LABEL = { serous: '장액성', serosang: '장액혈성', purulent: '농성' };
  var ODOR_OPTS = [['none', '냄새 없음'], ['foul', '악취']];
  var ODOR_LABEL = { none: '냄새 없음', foul: '악취' };
  var TISSUE_OPTS = [
    ['necrosis', '괴사(흑색)'], ['slough', '부육(황색)'], ['granulation', '육아조직(적색)'],
    ['epithelial', '상피화'], ['subcut', '피하조직 노출'], ['blister', '물집·표피']
  ];
  var TISSUE_LABEL = { necrosis: '괴사(흑색)', slough: '부육(황색)', granulation: '육아조직(적색)', epithelial: '상피화', subcut: '피하조직 노출', blister: '물집·표피' };
  var SURROUND_OPTS = [['normal', '정상 — 발적·열감·압통 없음'], ['inflamed', '발적·열감·압통 있음']];
  var SURROUND_LABEL = { normal: '정상(발적·열감·압통 없음)', inflamed: '발적·열감·압통 있음' };
  /* 드레싱 종류 — 삼출물 양·욕창 단계·알레르기에 맞춤 */
  var DRESS_OPTS = [
    ['hydro', '하이드로콜로이드', '건조~소량 삼출·상피화·2기 욕창'],
    ['foam', '폼 드레싱', '중간~많은 삼출·3기 욕창·중등도 창상'],
    ['alginate', '알지네이트', '많은 삼출·출혈·농성·괴사 창상'],
    ['film', '투명필름', '건조한 상처·보호(삼출 없음)'],
    ['silicone', '실리콘(비접착) 드레싱', '접착제 알레르기·민감 피부']
  ];
  var DRESS_LABEL = { hydro: '하이드로콜로이드 드레싱', foam: '폼 드레싱', alginate: '알지네이트 드레싱', film: '투명필름 드레싱', silicone: '실리콘(비접착) 드레싱' };
  var DRESS_SHORT = { hydro: '하이드로콜로이드', foam: '폼', alginate: '알지네이트', film: '투명필름', silicone: '실리콘' };
  var PREP_REQ = ['멸균 드레싱 세트(겸자·트레이)', '멸균 장갑', '청결 장갑', '멸균 생리식염수', '소독액(포비돈·클로르헥시딘)', '멸균 거즈·면봉', '하이드로콜로이드/폼 드레싱', '방수 테이프', '상처 측정 자(cm)', '방수포', '의료폐기물통', '손소독제', '간호기록지'];
  var PREP_SHORT = ['드레싱 세트(겸자)', '멸균 장갑', '청결 장갑', '생리식염수', '소독액', '거즈·면봉', '하이드로콜로이드/폼', '방수 테이프', '측정 자', '방수포', '의료폐기물통', '손소독제', '간호기록지'];
  var PREP_TRAP_SHORT = ['수돗물', '알코올', '개봉 방치 거즈'];
  var PREP_TRAPS = [
    ['수돗물', '수돗물은 비멸균이라 상처 감염 위험이 있습니다 — 반드시 멸균 생리식염수로 세척합니다 (−2)'],
    ['알코올(개방 상처 자극)', '알코올은 개방된 상처·육아조직에 세포독성과 통증을 일으킵니다 — 생리식염수 세척, 주변 소독만 필요 시 멸균 소독액 사용 (−2)'],
    ['비멸균·개봉 방치 거즈', '비멸균이거나 개봉 후 오래 방치된 거즈는 오염되었을 수 있습니다 — 포장·유효기간을 확인한 멸균 거즈를 사용합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 5 = 13) */
  var PREP_SLOTS = [
    [0.318, 0.250], [0.438, 0.250], [0.558, 0.250], [0.678, 0.250],
    [0.318, 0.468], [0.438, 0.468], [0.558, 0.468], [0.678, 0.468],
    [0.280, 0.680], [0.390, 0.680], [0.500, 0.680], [0.610, 0.680], [0.720, 0.680]
  ];
  /* 접착제(테이프) 알레르기 — STEP 2 분기 */
  var TAPE_OPTS = [
    ['alt', '실리콘·비접착으로 변경', '정답 — 변경·보고', '접착제 알레르기 병력 확인 — 실리콘·비접착 드레싱으로 변경하고 발진 부위를 기록·보고한다'],
    ['wide', '테이프 더 넓게', '함정 −2 (알레르기 악화)', '같은 테이프를 더 넓게 붙인다'],
    ['rub', '문질러 지우고 그대로', '함정 −2 (자극·손상)', '발진 부위를 문질러 지우고 그대로 붙인다'],
    ['pour', '소독약을 붓기', '함정 −2 (화학 자극)', '발진 부위에 소독약을 붓는다']
  ];
  /* 통증·교환 거부 — STEP 2 분기 */
  var REFUSE_OPTS = [
    ['explain', '진통제 시점 확인·설명', '정답 — 통증 관리', '교환 전 처방된 진통제 복용 시점을 확인하고, 부드럽게 적셔 떼는 방법을 설명해 통증·불안을 줄인 뒤 동의를 얻어 시행한다'],
    ['force', '참으세요·강제 제거', '함정 −2 (통증·거부)', '“참으세요”라고 말하고 강제로 누른 채 드레싱을 뗀다'],
    ['med', '처방 없이 진통제 두 배', '함정 −2 (처방 없는 투약)', '처방 없이 진통제를 두 배로 먹인다'],
    ['skip', '그럼 교환 생략', '함정 −2 (감염·삼출 누락)', '“그럼 안 갈고 나중에 하세요”라고 하며 교환을 생략한다']
  ];
  /* 2/11 사정 핫스팟 이름 */
  var CK_HOTS = [
    ['explain', '목적·절차 설명', '교환 목적·절차 안내', '📢', '목적·절차 설명'],
    ['allergy', '알레르기 사정', '테이프·요오드 병력', '⚠️', '테이프(접착제)·요오드(포비돈) 알레르기 병력 사정'],
    ['prevdress', '이전 드레싱 확인', '교환일·삼출·발적', '📋', '이전 드레싱 교환일·상처 상태 확인']
  ];
  var PROTECT_POS = [
    ['good', '압력 피한 편안한 체위', '상처 부위 압력 회피 · 정답'],
    ['press', '상처가 침대에 닿는 자세', '함정 −2 (압력 증가)'],
    ['curl', '상처 부위를 꾹 누르는 자세', '함정 −2 (통증·손상)']
  ];

  /* ── v2.57.0 직접 조작형 상수 · 좌표(POS) ──────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.wnd-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소는 x ≥ 0.39에 둔다. */
  var POS = {
    /* 2/11 check — wnd_supplies */
    askOpen: { x: 0.40, y: 0.10 }, askClosed: { x: 0.535, y: 0.10 },
    ckExplain: { x: 0.76, y: 0.10 }, ckAllergy: { x: 0.885, y: 0.10 }, ckPrev: { x: 0.76, y: 0.28 },
    bandItem: { x: 0.42, y: 0.30 }, rxZone: { x: 0.862, y: 0.775, rx: 0.052, ry: 0.12 },   /* v2.57.0 — 처방 대조 존을 우하단 실제 처방지 클립보드(81~91.5% × 65~90%) 위로 */
    evA: { x: 0.58, y: 0.68 }, evB: { x: 0.78, y: 0.68 }, evC: { x: 0.58, y: 0.87 }, evD: { x: 0.78, y: 0.87 },
    /* 3/11 protect — wnd_dressing */
    posGood: { x: 0.40, y: 0.10 }, posPress: { x: 0.54, y: 0.10 }, posCurl: { x: 0.68, y: 0.10 },
    curtainItem: { x: 0.86, y: 0.10 }, curtainZone: { x: 0.58, y: 0.26, rx: 0.10, ry: 0.12 },
    padItem: { x: 0.86, y: 0.30 }, padZone: { x: 0.50, y: 0.54, rx: 0.10, ry: 0.12 },
    gloveItem: { x: 0.86, y: 0.52 }, gloveZone: { x: 0.68, y: 0.62, rx: 0.08, ry: 0.09 },
    /* 4/11 remove — wnd_dressing */
    rmBare: { x: 0.40, y: 0.10 }, rmInward: { x: 0.54, y: 0.10 }, rmYank: { x: 0.68, y: 0.10 },
    moistItem: { x: 0.86, y: 0.16 },
    woundZone: { x: 0.52, y: 0.52, rx: 0.095, ry: 0.12 },
    peelZone: { x: 0.84, y: 0.40, rx: 0.065, ry: 0.09 },
    foldHot: { x: 0.68, y: 0.82 },
    foldItem: { x: 0.52, y: 0.52 },
    gloveOffItem: { x: 0.86, y: 0.62 },
    wasteZone: { x: 0.88, y: 0.86, rx: 0.06, ry: 0.08 },
    /* 5/11 assess — wnd_assess */
    rulerItem: { x: 0.86, y: 0.10 },
    asWound: { x: 0.50, y: 0.54, rx: 0.11, ry: 0.13 },
    st1: { x: 0.40, y: 0.10 }, st2: { x: 0.54, y: 0.10 }, st3: { x: 0.68, y: 0.10 }, st4: { x: 0.82, y: 0.10 },
    stUn: { x: 0.44, y: 0.27 }, stNa: { x: 0.60, y: 0.27 },
    reportHot: { x: 0.82, y: 0.70 }, noReportHot: { x: 0.82, y: 0.90 },
    /* 6/11 set — wnd_supplies */
    flapItem: { x: 0.44, y: 0.13 }, flapZone: { x: 0.70, y: 0.12, rx: 0.07, ry: 0.075 },
    touchTrap: { x: 0.76, y: 0.62 },
    sglovesItem: { x: 0.45, y: 0.72 }, handZone: { x: 0.56, y: 0.83, rx: 0.085, ry: 0.095 },
    salItem: { x: 0.615, y: 0.30 }, salineZone: { x: 0.50, y: 0.46, rx: 0.055, ry: 0.06 },
    antiItem: { x: 0.69, y: 0.30 }, antiZone: { x: 0.63, y: 0.46, rx: 0.05, ry: 0.06 },
    /* 7/11 clean — wnd_clean */
    salineItem: { x: 0.88, y: 0.64 }, alcoholTrap: { x: 0.86, y: 0.10 },
    clWound: { x: 0.48, y: 0.50, rx: 0.085, ry: 0.105 },
    gauze1Item: { x: 0.60, y: 0.70 }, gauze2Item: { x: 0.73, y: 0.75 },
    usedItem: { x: 0.58, y: 0.72 },
    clWasteZone: { x: 0.90, y: 0.88, rx: 0.06, ry: 0.08 },
    /* 8/11 dress — wnd_clean */
    dryItem: { x: 0.70, y: 0.60 }, dryZone: { x: 0.48, y: 0.50, rx: 0.145, ry: 0.175 },
    dressPick: { hydro: { x: 0.40, y: 0.86 }, foam: { x: 0.52, y: 0.86 }, alginate: { x: 0.64, y: 0.86 }, film: { x: 0.76, y: 0.86 }, silicone: { x: 0.88, y: 0.86 } },
    /* 9/11 apply — wnd_dressing */
    dressItem: { x: 0.86, y: 0.22 }, apWound: { x: 0.52, y: 0.52, rx: 0.10, ry: 0.13 },
    tapeItem: { x: 0.86, y: 0.60 }, labelItem: { x: 0.86, y: 0.78 },
    labelZone: { x: 0.62, y: 0.70, rx: 0.065, ry: 0.065 },
    woundTouchTrap: { x: 0.42, y: 0.10 },
    /* 10/11 finish — wnd_supplies */
    finWasteZone: { x: 0.865, y: 0.22, rx: 0.055, ry: 0.11 },
    wasteGauzeItem: { x: 0.42, y: 0.72 }, wasteKitItem: { x: 0.56, y: 0.72 },
    trashTrap: { x: 0.70, y: 0.88 },
    pillowItem: { x: 0.50, y: 0.42 }, pillowZone: { x: 0.64, y: 0.42, rx: 0.09, ry: 0.11 },
    eduHot: { x: 0.74, y: 0.10 }, guardHot: { x: 0.76, y: 0.62 }
  };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'tray': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="25" rx="6" ' + f('#eef5fb') + o + '/><rect x="10" y="16" width="28" height="17" rx="4" ' + f('#ffffff') + o + '/><path d="M14 24 L30 24" stroke="#3d7f78" stroke-width="3" stroke-linecap="round"/><path d="M29 24 L34 21 M29 24 L34 27" stroke="#3d7f78" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';
      case 'sgloves': return '<svg viewBox="0 0 48 48"><path d="M13 31 V17 a3 3 0 0 1 6 0 v5 V12 a3 3 0 0 1 6 0 v9 V11 a3 3 0 0 1 6 0 v12 V18 a3 3 0 0 1 6 0 v12 c0 9 -5 13 -12 13 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#9fd0f5') + o + '/><path d="M11 31 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/><rect x="13" y="39" width="22" height="5" rx="2.5" ' + f('#cfe5f8') + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'cleangloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#e6f1fa') + o + '/><path d="M14 30 h19" stroke="#7fa3c2" stroke-width="2" stroke-dasharray="2 3"/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="16" y="17" width="16" height="25" rx="5" ' + f('#eaf6ff') + o + '/><rect x="20" y="7" width="8" height="10" rx="2" ' + f('#ffffff') + o + '/><rect x="19" y="23" width="10" height="9" rx="2" ' + f('#d6ecfb') + o + '/><path d="M22 9 v6 M26 9 v6" stroke="#5ea8e8" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'antiseptic': return '<svg viewBox="0 0 48 48"><rect x="16" y="17" width="16" height="25" rx="5" ' + f('#f7dfb8') + o + '/><rect x="20" y="7" width="8" height="10" rx="2" ' + f('#ffffff') + o + '/><rect x="19" y="23" width="10" height="9" rx="2" ' + f('#ffffff') + o + '/><path d="M24 27 v3 M22.5 28.5 h3" stroke="#c9811f" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gauzeswab': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="22" height="20" rx="3" ' + f('#ffffff') + o + '/><path d="M12 16 h14 M12 21 h14 M12 26 h8" stroke="#b9d2e6" stroke-width="1.6"/><path d="M31 39 L40 16" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="41" cy="13" r="4" ' + f('#ffffff') + o + '/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="4" ' + f('#ffffff') + o + '/><path d="M14 16 h20 M14 22 h20 M14 28 h20 M14 33 h20" stroke="#b9d2e6" stroke-width="1.8" stroke-linecap="round"/><path d="M8 19 h32 M8 27 h32" stroke="#dbe8f1" stroke-width="1.6"/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><path d="M9 39 L31 17" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M9 39 L31 17" stroke="#dbe8f1" stroke-width="3.4" stroke-linecap="round" fill="none"/><ellipse cx="35" cy="13" rx="6.5" ry="5" transform="rotate(-45 35 13)" ' + f('#ffffff') + o + '/></svg>';
      case 'wetgauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="4" ' + f('#d6ecfb') + o + '/><path d="M14 16 h20 M14 22 h20 M14 28 h20" stroke="#7fb4e0" stroke-width="1.8" stroke-linecap="round"/><path d="M12 34 C16 38 20 34 24 38 C28 42 32 38 36 42" fill="none" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'olddress': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="6" ' + f('#e8d2ae') + o + '/><rect x="15" y="16" width="18" height="16" rx="3" ' + f('#c99e6a') + o + '/><path d="M15 30 L33 16" stroke="#8f6a42" stroke-width="2" stroke-dasharray="3 3"/></svg>';
      case 'dressing': case 'hydro': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="6" ' + f('#f3d9a8') + o + '/><rect x="16" y="18" width="16" height="14" rx="3" ' + f('#fff3dc') + o + '/><path d="M20 25 h8" stroke="#c9a15e" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'foam': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="6" ' + f('#f4c7cf') + o + '/><rect x="16" y="18" width="16" height="14" rx="3" ' + f('#fff0f3') + o + '/><circle cx="20" cy="25" r="1.4" fill="#e39aaa"/><circle cx="25" cy="22" r="1.2" fill="#e39aaa"/><circle cx="28" cy="28" r="1.4" fill="#e39aaa"/></svg>';
      case 'alginate': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="6" ' + f('#eef3e4') + o + '/><path d="M15 22 C19 16 22 28 26 21 C29 16 32 26 34 22" fill="none" stroke="#8aa86a" stroke-width="2.2" stroke-linecap="round"/><path d="M15 29 C19 24 22 33 26 28 C29 24 32 31 34 28" fill="none" stroke="#8aa86a" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'film': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="6" ' + f('#e8f6ff') + o + '/><rect x="15" y="18" width="18" height="14" rx="3" fill="none" stroke="#7fb4e0" stroke-width="2" stroke-dasharray="3 2"/><path d="M14 15 L22 13" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'silicone': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="8" ' + f('#cfe5f8') + o + '/><rect x="16" y="18" width="16" height="14" rx="5" ' + f('#eef7ff') + o + '/><path d="M20 25 h8" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" ' + f('#ffffff') + o + '/><circle cx="24" cy="24" r="6" ' + f('#dbe8f1') + o + '/><path d="M37 30 L44 38 L39 41 L33 33" ' + f('#ffffff') + o + '/><path d="M14 24 h6 M28 24 h6 M24 14 v4 M24 30 v4" stroke="#9fc1de" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'ruler': return '<svg viewBox="0 0 48 48"><rect x="5" y="16" width="38" height="16" rx="3" ' + f('#ffffff') + o + '/><path d="M12 16 v6 M18 16 v8 M24 16 v6 M30 16 v8 M36 16 v6" stroke="#2f79bf" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'pad': case 'drape': return '<svg viewBox="0 0 48 48"><path d="M8 14 L38 10 L42 34 L12 38 Z" ' + f('#bfe0f6') + o + '/><path d="M14 22 L36 19 M16 30 L34 28" stroke="#7fb4e0" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'biowaste': case 'wastebin': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="9" y="9" width="30" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M19 23 L29 33 M29 23 L19 33" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tap': return '<svg viewBox="0 0 48 48"><path d="M8 18 h22 v6 h-8 v6 h-6 v-6 h-8 z" ' + f('#cfe5f8') + o + '/><path d="M30 20 h8 v8" fill="none" ' + o + '/><path d="M23 32 c-3 4 -3 7 0 8 c3 -1 3 -4 0 -8 z" ' + f('#7fc4f0') + o + '/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'alcohol': return '<svg viewBox="0 0 48 48"><rect x="15" y="17" width="18" height="25" rx="5" ' + f('#e3f0fb') + o + '/><rect x="19" y="8" width="10" height="9" rx="2" ' + f('#ffffff') + o + '/><path d="M19 27 h10 M19 32 h10" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'opengauze': return '<svg viewBox="0 0 48 48"><rect x="9" y="11" width="26" height="24" rx="3" ' + f('#ffe9ee') + o + '/><path d="M13 17 h18 M13 23 h18 M13 29 h10" stroke="#c58a99" stroke-width="1.6"/><path d="M35 11 L44 20 L40 22 L33 16" ' + f('#ffffff') + o + '/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'curtain': return '<svg viewBox="0 0 48 48"><path d="M7 8 h34" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/><path d="M10 8 C12 22 8 34 14 42 L20 42 C18 32 20 20 18 8 Z" ' + f('#bfe0f6') + o + '/><path d="M24 8 C26 22 22 34 28 42 L34 42 C32 32 34 20 32 8 Z" ' + f('#9fc8e8') + o + '/><path d="M38 8 C40 18 38 26 42 34" fill="none" ' + o + '/></svg>';
      case 'pillow': return '<svg viewBox="0 0 48 48"><path d="M8 14 C18 10 30 10 40 14 C43 22 43 26 40 34 C30 38 18 38 8 34 C5 26 5 22 8 14 Z" ' + f('#dfeefb') + o + '/><path d="M14 22 C20 20 28 20 34 22" fill="none" stroke="#8fb8d8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'label': return '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="34" height="20" rx="4" ' + f('#fff7df') + o + '/><path d="M13 21 h14 M13 27 h20" stroke="#a88b4a" stroke-width="2.2" stroke-linecap="round"/><circle cx="35" cy="21" r="2.2" fill="#a88b4a"/></svg>';
      case 'wound': return '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="24" rx="14" ry="10" ' + f('#f2a7a7') + o + '/><ellipse cx="24" cy="24" rx="8" ry="5.5" ' + f('#d96a6a') + o + '/><path d="M17 24 C20 21 28 27 31 24" fill="none" stroke="#a43d4d" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="5" y="17" width="38" height="14" rx="4" ' + f('#e8f6ff') + o + '/><rect x="14" y="21" width="20" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M18 24 h12" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="24" r="2" fill="#5ea8e8"/></svg>';
      case 'finger': return '<svg viewBox="0 0 48 48"><path d="M18 42 V22 a4 4 0 0 1 8 0 v6 a4 4 0 0 1 8 0 v10 a8 8 0 0 1 -8 8 h-4 a8 8 0 0 1 -8 -8 z" ' + f('#f8d7c2') + o + '/><path d="M26 28 v-8 M22 30 v-4" fill="none" ' + o + '/></svg>';
      case 'ppe': return '<svg viewBox="0 0 48 48"><path d="M10 22 a14 14 0 0 1 28 0 v8 a5 5 0 0 1 -5 5 h-18 a5 5 0 0 1 -5 -5 z" ' + f('#ffffff') + o + '/><rect x="14" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/><rect x="25" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/수돗물/.test(n)) return 'tap';
    if (/알코올/.test(n)) return 'alcohol';
    if (/비멸균|개봉/.test(n)) return 'opengauze';
    if (/드레싱 세트/.test(n)) return 'tray';
    if (/멸균 장갑/.test(n)) return 'sgloves';
    if (/청결 장갑/.test(n)) return 'gloves';
    if (/생리식염수/.test(n)) return 'saline';
    if (/소독액/.test(n)) return 'antiseptic';
    if (/거즈|면봉/.test(n)) return 'gauzeswab';
    if (/하이드로콜로이드|폼/.test(n)) return 'dressing';
    if (/테이프/.test(n)) return 'tape';
    if (/측정 자|자\(cm\)/.test(n)) return 'ruler';
    if (/방수포/.test(n)) return 'pad';
    if (/폐기물통/.test(n)) return 'biowaste';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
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
    var p = { name: '김OO', sex: '남', age: 74, regNo: '20261224', birth: '1952-05-14', room: '정형외과', dx: '천골부 2기 욕창', cc: '엉덩이 부위가 아프고 베인 것 같아요' };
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
    if (boot && boot.osceCase && boot.osceCase.ward) p.room = boot.osceCase.ward;
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '상처·욕창 드레싱 교환 처방 — 상처 사정(TIME) 후 멸균 생리식염수 세척과 새 드레싱으로 교환';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtCm(v) { return (Math.round(Number(v) * 10) / 10).toFixed(1); }
  function nrsTargetOf(cs) { return cs.pain ? (cs.refuse ? 7 : 4) : 0; }
  function painStatement() {
    if (S.refuse) return '“드레싱 갈 때마다 너무 아파요… 이번엔 하기 싫어요” (통증 ' + S.nrsTarget + '/10)';
    if (S.pain) return '“상처 부위가 아파요” (통증 ' + S.nrsTarget + '/10)';
    return '“아픈 데는 없어요” (통증 0/10)';
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygList() { return { main: newHyg(), mid: newHyg(), fin: newHyg() }; }
  /* v2.57.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { ask: '', askOk: false, wri: false, explain: false, allergy: false, prevdress: false, nrs: 5, nrsSet: false, nrsOk: false, ev: '', evOk: false }; }
  function newProtect() { return { curtain: false, pos: '', posOk: false, pad: false, glove: false }; }
  function newRemove() { return { moisten: false, peeled: false, folded: false, discarded: false, glovesOff: false, bare: false }; }
  function newAssess() { return { ruler: false, w: 0, h: 0, d: 0, wSet: false, hSet: false, dSet: false, wOk: false, hOk: false, dOk: false, stage: '', stageOk: false, amt: '', amtOk: false, col: '', colOk: false, odor: '', odorOk: false, tissue: '', tissueOk: false, surround: '', surroundOk: false, reported: false }; }
  function newSet() { return { opened: false, glove: false, saline: false, anti: false, touch: false }; }
  function newClean() { return { washed: false, swabs: 0, scrubProg: 0, swabDone: false, cleaned: false, discarded: false }; }
  function newDress() { return { dry: false, pick: '', pickOk: false }; }
  function newApply() { return { placed: false, tape: 0, tapeDone: false, label: false, woundTouch: false }; }
  function newFinish() { return { waste: false, tidy: false, turn: false, edu: false, guard: false, trash: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  var RECORD_RESPS_UI = [
    '감염 징후(발적·열감·압통·농성·악취) 확인 시 담당 의사에게 즉시 보고 — 배양·항생제·처방 변경 확인',
    '접착제 알레르기 확인 — 실리콘·비접착 드레싱으로 변경·보고',
    '교환 중 통증을 확인하고 부드럽게 적셔 제거 — 진통제 복용 시점 확인',
    '상처 부위 통증·출혈·발적 없음 — 특이 반응 없음을 확인함',
    '드레싱 교환 절차에 협조적으로 응함'
  ];
  function evType() { if (!S) return ''; if (S.tapeAllergy) return 'tape'; if (S.refuse) return 'refuse'; return ''; }
  function evOpts() { var k = evType(); return k === 'tape' ? TAPE_OPTS : (k === 'refuse' ? REFUSE_OPTS : []); }
  function evGood() { return evType() === 'tape' ? 'alt' : 'explain'; }
  function evRevealed() {
    if (!S || !evType()) return false;
    if (evType() === 'tape') return !!S.check.allergy;
    return !!S.check.nrsOk;
  }
  function evTitle() {
    if (evType() === 'tape') return '접착제(테이프) 알레르기 — 대상자: “테이프 붙인 자리가 빨갛고 가려워요.”';
    if (evType() === 'refuse') return '통증·교환 거부 — 대상자: “드레싱 갈 때마다 너무 아파서 하기 싫어요…”';
    return '';
  }
  function recordChecks() {
    var head = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다';
    var c2 = '드레싱 교환의 목적·절차를 설명하고 통증(NRS)·진통제 복용 시점, 테이프·요오드 알레르기 병력, 이전 드레싱 상태를 사정했다';
    var c3 = '프라이버시 보호·편안한 체위·방수포를 준비하고 청결 장갑을 착용해 헌 드레싱을 상처 안쪽→바깥쪽·수평으로 제거해 의료폐기물통에 폐기하고 청결 장갑을 벗었다';
    var c4 = '상처 사정 — ' + S.loc + ', ' + fmtCm(S.w) + '×' + fmtCm(S.h) + '×' + fmtCm(S.d) + ' cm, ' + S.stageLabel + ', 삼출물 ' + S.exAmtLabel + '/' + S.exColLabel + '/' + S.odorLabel + ', 조직 ' + S.tissueLabel + ', 주변 ' + S.surroundLabel;
    var c5 = '손위생(6단계) 후 멸균 드레싱 세트를 가장자리(2.5cm 바깥)를 잡아 개봉해 멸균 장갑을 착용하고 멸균 생리식염수·소독액을 준비했다';
    var c6 = '상처 안쪽(절개선)→바깥쪽(청결→오염)으로 멸균 거즈를 1회 1개씩 교체하며 세척·소독하고 주변 피부를 마른 거즈로 건조시켰다';
    var c7 = '삼출물 양·욕창 단계에 맞는 ' + S.dressLabel + '을(를) 2~3cm 여유·주름 없이 밀착 적용하고 방수 테이프로 장력 없이 고정해 교체 날짜·시간·서명을 기재했다';
    var c8 = '오염 거즈를 의료폐기물통에 분리배출하고 2시간마다 체위 변경·압력 완화를 교육했으며 마무리 손위생(6단계)을 시행했다';
    var c9 = S.infection
      ? '감염 징후(악취·농성·발적·열감·압통' + (S.fever ? '·발열' : '') + ')를 확인해 담당 의사에게 즉시 보고하고 배양·항생제·처방 변경을 확인했다'
      : '감염 징후 없음(발적·열감·압통·악취 없음)을 확인하고 통증·대상자 반응을 기록했다';
    return [head, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '박OO(남/74). 정형외과 입원 중 “엉덩이 부위가 아프고 베인 것 같아요”라고 함. 처방: 천골부 2기 욕창 무균 드레싱 교환 qd — 상처 사정(TIME) 후 멸균 생리식염수 세척과 새 드레싱으로 교환하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 23, name: '23 무균 상처·욕창 드레싱', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      loc: cs.loc, locLabel: LOC_LABEL[cs.loc] || cs.loc, stage: cs.stage, stageLabel: cs.stage,
      w: cs.w, h: cs.h, d: cs.d,
      exAmt: cs.exAmt, exAmtLabel: EX_AMT_LABEL[cs.exAmt], exCol: cs.exCol, exColLabel: EX_COL_LABEL[cs.exCol], odor: cs.odor, odorLabel: ODOR_LABEL[cs.odor],
      tissue: cs.tissue, tissueLabel: TISSUE_LABEL[cs.tissue], surround: cs.surround, surroundLabel: SURROUND_LABEL[cs.surround],
      infection: !!cs.infection, dressing: cs.dressing, dressLabel: DRESS_LABEL[cs.dressing],
      pain: !!cs.pain, tapeAllergy: !!cs.tapeAllergy, refuse: !!cs.refuse, peds: !!cs.peds, fever: !!cs.fever,
      nrsTarget: nrsTargetOf(cs),
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: newHygList(),
      check: newCheck(), protect: newProtect(), remove: newRemove(), assess: newAssess(), set: newSet(), clean: newClean(), dress: newDress(), apply: newApply(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'wnd-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.wnd-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/wnd/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function wndimg(href, x, y, w, h, fit) {
    return '<image href="assets/wnd/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function wndSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + wndimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return wndSceneImg('wnd_supplies.webp'); }
  function assessScene() { return wndSceneImg('wnd_assess.webp'); }
  function cleanScene() { return wndSceneImg('wnd_clean.webp'); }
  function dressingScene() { return wndSceneImg('wnd_dressing.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="wnd-root" id="wnd-root">' +
      '<header class="wnd-top">' +
        '<button type="button" class="wnd-home" data-act="wnd-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="wnd-ttl"><small>확장 임상 술기 23 · 무균 상처·욕창 드레싱</small><b>상처 사정(TIME) · 안→밖 세척·소독 · 삼출물에 맞는 드레싱</b></div>' +
        '<div class="wnd-hudsp"></div>' +
        '<div class="wnd-hudright">' +
          '<button type="button" class="wnd-pill" id="wnd-hyg-soap" data-act="wnd-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="wnd-pill" id="wnd-hyg-gel" data-act="wnd-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="wnd-clock">⏱ <span id="wnd-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="wnd-score" id="wnd-score">100<small>점</small><em id="wnd-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="wnd-chartbtn" data-act="wnd-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="wnd-stepbar"><b id="wnd-steplabel">1/11 물품 준비</b><button type="button" class="wnd-rxchip" id="wnd-rxchip" aria-label="현재 처방"></button><div class="wnd-prog" id="wnd-prog"></div></div>' +
      '<div class="wnd-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="wnd-inst-tx"></p><div class="wnd-ctawrap" id="wnd-cta"></div></div>' +
      '<div class="wnd-body">' +
        '<main class="wnd-stage" id="wnd-stage">' +
          '<div class="wnd-frame" id="wnd-frame">' +
            '<svg class="wnd-svg" id="wnd-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="wnd-ov" id="wnd-ov"></div>' +
          '</div>' +
          '<div class="wnd-toasts" id="wnd-toasts"></div>' +
        '</main>' +
        '<aside class="wnd-tray" id="wnd-tray">' +
          '<div class="wnd-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="wnd-traytitle">필요한 물품</span></b><small id="wnd-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="wnd-tray-list" id="wnd-tray-list"></div>' +
          '<div class="wnd-tray-ind" id="wnd-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="wnd-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--wnd-vh', h + 'px');
      M.root.style.setProperty('--wnd-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#wnd-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#wnd-elapsed'), score: host.querySelector('#wnd-score'), delta: host.querySelector('#wnd-delta'),
      hygSoap: host.querySelector('#wnd-hyg-soap'), hygGel: host.querySelector('#wnd-hyg-gel'),
      steplabel: host.querySelector('#wnd-steplabel'), prog: host.querySelector('#wnd-prog'), instTx: host.querySelector('#wnd-inst-tx'),
      stage: host.querySelector('#wnd-stage'), frame: host.querySelector('#wnd-frame'), svg: host.querySelector('#wnd-svg'), ov: host.querySelector('#wnd-ov'),
      cta: host.querySelector('#wnd-cta'), toasts: host.querySelector('#wnd-toasts'), tray: host.querySelector('#wnd-tray'), trayList: host.querySelector('#wnd-tray-list'),
      trayInd: host.querySelector('#wnd-tray-ind'), trayTitle: host.querySelector('#wnd-traytitle'), traySub: host.querySelector('#wnd-traysub'), fx: host.querySelector('#wnd-fx'),
      rxchip: host.querySelector('#wnd-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('wnd-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '23wnd|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__WNDSIM_SESSION && window.__WNDSIM_SESSION.key === sessionKey && window.__WNDSIM_SESSION.S && !window.__WNDSIM_SESSION.S.done) {
      S = window.__WNDSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(23);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__WNDSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['wnd_supplies.webp', 'wnd_assess.webp', 'wnd_clean.webp', 'wnd_dressing.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/wnd/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-wndsim', '1');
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
    document.documentElement.removeAttribute('data-wndsim');
    M = null;
    if (!keepSession) { window.__WNDSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ wndsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__WNDSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-wndsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('wnd-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--wnd-fw', w + 'px');
    M.root.style.setProperty('--wnd-fl', fl + 'px');
    M.root.style.setProperty('--wnd-ft', ft + 'px');
    M.root.style.setProperty('--wnd-fh', h + 'px');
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
     페인트 (HUD · 단계바 · 안내)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); syncModals();
  }
  function hygNeedAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0 ? '' : 'main';
    if (id === 'set') return S.hygList.mid.count > 0 ? '' : 'mid';
    if (id === 'finish') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'set') return S.hygList.mid.count > 0;
    if (id === 'finish') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'wnd-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="wnd-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('wnd-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">TR</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'wnd');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 수돗물·알코올·비멸균/개봉 방치 거즈는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.askOk) return '대상자 확인 — 개방형 질문 핫스팟(“성함이 어떻게 되세요?”)을 누르세요. 폐쇄형 질문 −2!';
      if (!c.wri) return '입원팔찌 아이템을 처방 대조 구역(점선)으로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!c.explain) return '대상자에게 드레싱 교환의 목적·절차를 설명하는 핫스팟을 누르세요.';
      if (!c.nrsOk) return '통증 정도(NRS)를 카드의 슬라이더로 사정하세요 — 대상자 진술을 듣고 0~10 중 맞게 맞추기 (현재 ' + c.nrs + '점).';
      if (!c.allergy) return '테이프(접착제)·요오드(포비돈) 알레르기 병력 사정 핫스팟을 누르세요.';
      if (!c.prevdress) return '이전 드레싱 교환일·상처 상태(삼출·악취·발열) 확인 핫스팟을 누르세요.';
      if (evType() && evRevealed() && !c.evOk) return '⚠ ' + evTitle() + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '손위생·대상자 확인·설명·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var p = S.protect;
      if (!p.curtain) return '[커튼·스크린] 아이템을 대상자(점선 구역)로 끌어다 프라이버시를 보호하세요.';
      if (!p.posOk) return '체위 핫스팟 3개 중 이 대상자에게 맞는 체위를 누르세요 — 상처 부위 압력을 피한 편안한 체위. 상처가 침대에 닿거나 꾹 누르는 자세 −2!';
      if (!p.pad) return '[방수포] 아이템을 상처 부위 아래(점선 구역)로 끌어다 까세요.';
      if (!p.glove) return '[청결 장갑] 아이템을 간호사 손(점선 구역)으로 끌어다 착용하세요.';
      return '프라이버시·체위·방수포·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove;
      if (!rm.moisten) return '[생리식염수 적신 거즈] 아이템을 헌 드레싱 위(점선 구역)로 끌어다 부드럽게 적시세요 (유착 시).';
      if (!rm.peeled) return '헌 드레싱 아이템을 가장자리부터 상처 안쪽→바깥쪽·피부와 수평으로 천천히 떼어(점선 구역) 떼어내세요 — 바깥→안쪽·건조한 채 잡아당기기 −2!';
      if (!rm.folded) return '오염면이 위로 오게 안쪽으로 접는 핫스팟을 누르세요.';
      if (!rm.discarded) return '접은 헌 드레싱 아이템을 의료폐기물통(점선 구역)으로 끌어다 폐기하세요.';
      if (!rm.glovesOff) return '청결 장갑 벗기 아이템을 의료폐기물통(점선 구역)으로 끌어다 버리세요 — 맨손으로 떼기 −2!';
      return '헌 드레싱 제거·청결 장갑 벗기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'assess') {
      var a = S.assess;
      if (!a.ruler) return '[상처 측정 자] 아이템을 상처(점선 구역)로 끌어다 대고 측정을 시작하세요.';
      if (!a.wOk) return '카드의 [가로] 슬라이더를 상처의 가로 길이(cm)에 맞추세요 — 현재 ' + fmtCm(a.w) + ' cm.';
      if (!a.hOk) return '카드의 [세로] 슬라이더를 상처의 세로 길이(cm)에 맞추세요 — 현재 ' + fmtCm(a.h) + ' cm.';
      if (!a.dOk) return '카드의 [깊이] 슬라이더를 상처의 깊이(cm)에 맞추세요 — 현재 ' + fmtCm(a.d) + ' cm.';
      if (!a.stageOk) return '욕창 단계 핫스팟(1~4기/미분류/해당 없음) 중 이 상처에 맞는 단계를 누르세요 — 오판정 −2!';
      if (!a.amtOk) return '삼출물 양을 카드에서 선택하세요 (없음/소량/중간/많음).';
      if (!a.colOk) return '삼출물 색을 카드에서 선택하세요 (장액성/장액혈성/농성).';
      if (!a.odorOk) return '삼출물 냄새를 카드에서 선택하세요 (냄새 없음/악취).';
      if (!a.tissueOk) return '조직 상태를 카드에서 선택하세요 (괴사/부육/육아조직/상피화/피하조직/물집).';
      if (!a.surroundOk) return '주변 피부를 카드에서 선택하세요 (정상/발적·열감·압통).';
      if (S.infection && !a.reported) return '⚠ 감염 징후(악취·농성·발적·열감·압통) — 담당 의사에게 즉시 보고 핫스팟을 누르세요 (미보고 −2!).';
      return '상처·욕창 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'set') {
      var se = S.set;
      if (S.hygList.mid.count < 1) return '멸균 세트를 열기 전 손위생 — 상단 [손소독제] 또는 [물과 비누]로 6단계 문지르기.';
      if (!se.opened) return '[세트 덮개] 아이템을 가장자리 2.5cm 바깥만 잡고(점선 구역) 무균적으로 펼치세요 — 안쪽 멸균 영역 손으로 만지기 −2!';
      if (!se.glove) return '[멸균 장갑] 아이템을 간호사 양손(점선 구역)으로 끌어다 착용하세요.';
      if (!se.saline) return '[멸균 생리식염수] 아이템을 멸균 트레이(점선 구역)로 끌어다 붓세요.';
      if (!se.anti) return '[소독액] 아이템을 컵(점선 구역)으로 끌어다 붓세요.';
      return '손위생·멸균 세트 개봉·멸균 장갑·붓기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'clean') {
      var cl = S.clean;
      if (!cl.washed) return '[멸균 생리식염수] 아이템을 상처(점선 구역)로 끌어다 세척하세요 — 알코올을 개방 상처에 직접 사용 −2!';
      if (cl.swabs === 0) return '[멸균 거즈 1] 아이템을 상처(점선 구역)로 끌어다 놓고, 문지름 구역을 상처 안쪽→바깥쪽으로 문지르세요.';
      if (cl.swabs === 1 && !cl.swabDone) return '거즈로 상처 안쪽→바깥쪽(청결→오염)으로 문지르세요 — ' + Math.round(clamp((cl.scrubProg || 0) / SWAB_NEED, 0, 1) * 100) + '%. 바깥→안쪽 −2!';
      if (cl.swabs === 1 && cl.swabDone) return '거즈 1개 사용 완료 — [새 멸균 거즈 2] 아이템을 상처로 끌어다 교체하세요 (1회 1개·재사용 −2!).';
      if (cl.swabs === 2 && !cl.cleaned) return '새 거즈로 상처 가장자리·주변 피부를 안쪽→바깥쪽으로 다시 문지르세요 — ' + Math.round(clamp((cl.scrubProg || 0) / SWAB_NEED, 0, 1) * 100) + '%.';
      if (!cl.discarded) return '[사용한 거즈] 아이템을 의료폐기물통(점선 구역)으로 끌어다 버리세요 — 다시 상처에 대지 않기!';
      return '상처 세척·소독 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'dress') {
      var dr = S.dress;
      if (!dr.dry) return '[마른 거즈] 아이템을 상처 주변(점선 구역)으로 끌어다 톡톡 두드려 건조하세요.';
      if (!dr.pickOk) return '삼출물 양·욕창 단계·알레르기에 맞는 드레싱을 무대 아래 핫스팟에서 고르세요 — 부적합 드레싱 −2!';
      return '주변 피부 건조·드레싱 선택(' + S.dressLabel + ') 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'apply') {
      var ap = S.apply;
      if (!ap.placed) return '[' + DRESS_SHORT[S.dressing] + '] 아이템을 상처 부위(점선 구역)로 끌어다 2~3cm 여유·주름 없이 밀착하세요.';
      if (ap.tape < TAPE_NEED) return '[방수 테이프] 아이템을 드레싱 가장자리(점선 구역)로 끌어다 장력 없이 고정하세요 — ' + ap.tape + '/' + TAPE_NEED + '.';
      if (!ap.label) return '[교체 날짜·시간·서명 라벨] 아이템을 드레싱 위(점선 구역)로 끌어다 기재하세요.';
      return '드레싱 적용·고정·교체 일시·서명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!fi.waste) return '[오염 거즈·헌 드레싱] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요 — 일반 쓰레기통 −2!';
      if (!fi.tidy) return '[사용한 물품] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요.';
      if (!fi.turn) return '[압력 분산 베개] 아이템을 체위 변경 구역(점선)으로 끌어다 욕창 주변 압력을 분산하세요.';
      if (!fi.edu) return '2시간마다 체위 변경·압력 완화 교육 핫스팟을 누르세요.';
      if (!fi.guard) return '상처 보호·드레싱 임의 제거 금지 교육과 통증 확인 핫스팟을 누르세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·상처 부위·크기·욕창 단계·삼출물 양/색/냄새·조직 상태·세척/소독액·적용 드레싱·감염 보고·통증/대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="wnd-cd-in"><span class="wnd-cd-ring"><i id="wnd-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="wnd-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="wnd-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('wnd-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('wnd-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ═══════════════════════════════════════════════════════════════
     v2.57.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 문지름 구역 · 슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="wnd-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="wnd-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="wnd-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="wnd-scrubzone ' + (cls || '') + '" id="wnd-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function holdBtnHTML(key, b, small, pct) {
    return '<button type="button" class="wnd-holdbtn" data-hold="' + key + '" id="wnd-hold-btn"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="wnd-hold-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  function bubInner(icn, title, sub) { return '<span class="wnd-bic">' + icn + '</span><span class="wnd-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="wnd-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="wnd-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (0~10 / 0~2 cm · 0~10 NRS) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="wnd-vslider"><div class="wnd-vtrack" id="wnd-' + id + 'track"><div class="wnd-vfill" id="wnd-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="wnd-vknob" id="wnd-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }
  /* 카드 선택 칩 */
  function chipBtn(act, g, k, on, label, bad) {
    return '<button type="button" class="wnd-chipbtn' + (on ? ' on' : '') + (bad ? ' bad' : '') + '" data-act="' + act + '" data-g="' + g + '" data-k="' + esc(k) + '">' + esc(label) + '</button>';
  }

  /* ── 2/11 손위생·대상자 확인·설명·통증(NRS)/알레르기·이전 드레싱 사정 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var st = (c.askOk ? '✓' : '○') + '개방형 ' + (c.wri ? '✓' : '○') + '팔찌대조 ' + (c.explain ? '✓' : '○') + '설명 ' + (c.nrsOk ? '✓' : '○') + '통증 ' + (c.allergy ? '✓' : '○') + '알레르기 ' + (c.prevdress ? '✓' : '○') + '이전 드레싱' + (evType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="wnd-card wnd-icard" id="wnd-ckcard">' +
      '<div class="t">🩺 손위생 · 대상자 확인 · 통증/알레르기 사정</div>' +
      '<div class="wnd-vitsub"><b>' + esc(p.name) + '</b> (' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + ') · ' + esc(p.dx) + '</div>' +
      '<div class="wnd-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="wnd-vitsub">손위생(6단계) → <b>개방형 질문</b> → <b>입원팔찌↔처방 대조</b> → 설명 → <b>통증(NRS)</b> → 알레르기 → 이전 드레싱 확인.</div>' +
      '<div class="wnd-vitsub"><b>대상자 진술</b> ' + esc(painStatement()) + '</div>';
    if (!c.nrsOk) {
      h += '<div class="wnd-dialhead">통증 사정(NRS) — <b id="wnd-nrsval">' + c.nrs + '</b> / 10점</div>' + sliderHTML('nrs', 0, 10, c.nrs, '통증(NRS) 사정 슬라이더') +
        '<div class="wnd-vticks"><span>0 없음</span><span>5</span><span>10 심함</span></div>';
    } else {
      h += '<div class="wnd-brph ok">통증 NRS ' + c.nrs + '점 ✓ — 대상자 진술과 일치</div>';
    }
    if (evType() && evRevealed()) {
      h += '<div class="wnd-vitsub" style="color:#b22c46;"><b>⚠ ' + esc(evTitle()) + '</b></div>';
      var eo = evOpts(), eg = evGood();
      h += eo.map(function (o) {
        var on = c.ev === o[0] && c.evOk;
        return '<div class="wnd-hygrow' + (on ? ' on' : '') + '"><div><b>' + (on ? '✓ ' : '○ ') + esc(o[3]) + '</b></div>' + (on ? '<span class="done">완료 ✓</span>' : '<button type="button" class="wnd-hbtn" data-act="wnd-ev" data-k="' + o[0] + '">선택 →</button>') + '</div>';
      }).join('');
    }
    h += '<div class="wnd-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">폐쇄형 질문 −2! · 통증 NRS는 대상자 진술에 맞게 슬라이더로 · 테이프·요오드 알레르기 병력 확인 · 이전 드레싱 상태 확인 — 누락 −2!</div></div>';
    h += dhot('wnd-ask', 'open', POS.askOpen.x, POS.askOpen.y, bubInner(c.ask === 'open' && c.askOk ? '✓' : '💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'wnd-bub' + (c.ask === 'open' && c.askOk ? ' on' : ''), '개방형 질문 — 성함을 확인');
    h += dhot('wnd-ask', 'closed', POS.askClosed.x, POS.askClosed.y, bubInner(c.ask === 'closed' ? '✗' : '🚫', '폐쇄형 질문', '“OO님 맞으시죠?” · 함정 −2'), 'wnd-bub wnd-bub-bad' + (c.ask === 'closed' ? ' bad' : ''), '폐쇄형 질문 — 함정');
    h += dhot('wnd-ck', 'explain', POS.ckExplain.x, POS.ckExplain.y, bubInner(c.explain ? '✓' : '📢', '설명', '목적·절차·통증 설명'), 'wnd-bub' + (c.explain ? ' on' : ''), '목적·절차 설명');
    h += dhot('wnd-ck', 'allergy', POS.ckAllergy.x, POS.ckAllergy.y, bubInner(c.allergy ? '✓' : '⚠️', '알레르기 사정', '테이프·요오드 병력'), 'wnd-bub' + (c.allergy ? ' on' : ''), '테이프·요오드 알레르기 병력 사정');
    h += dhot('wnd-ck', 'prevdress', POS.ckPrev.x, POS.ckPrev.y, bubInner(c.prevdress ? '✓' : '📋', '이전 드레싱 확인', '교환일·삼출·발적'), 'wnd-bub' + (c.prevdress ? ' on' : ''), '이전 드레싱 교환일·상태 확인');
    if (evType() && evRevealed()) {
      var eo2 = evOpts(), eg2 = evGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo2.forEach(function (o, k) {
        var good = o[0] === eg2;
        var cls = 'wnd-bub' + (good ? '' : ' wnd-bub-bad') + (c.ev === o[0] && c.evOk ? ' on' : '') + (!good && c.ev === o[0] ? ' bad' : '');
        h += dhot('wnd-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (c.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (!c.wri) {
      h += dzone(POS.rxZone.x, POS.rxZone.y, POS.rxZone.rx, POS.rxZone.ry, '처방 대조 — 입원팔찌를 끌어다 놓기', 'wnd-zone-rx');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('band'), '입원팔찌', 'wnd-di-band');
    } else {
      h += placedMark(POS.rxZone.x, POS.rxZone.y, 'band');
    }
    return h;
  }

  /* ── 3/11 프라이버시(커튼)·체위·방수포·청결 장갑 ── */
  function overlayProtect() {
    var p = S.protect, h = '';
    var st = (p.curtain ? '✓' : '○') + '프라이버시 ' + (p.posOk ? '✓' : '○') + '체위 ' + (p.pad ? '✓' : '○') + '방수포 ' + (p.glove ? '✓' : '○') + '청결 장갑';
    h += '<div class="wnd-card wnd-icard" id="wnd-prcard"><div class="t">🛏 프라이버시 · 체위 · 방수포 · 청결 장갑</div>' +
      '<div class="wnd-vitsub">[커튼·스크린]을 대상자(점선)로 드래그 → 체위 핫스팟(상처 부위 압력을 피한 편안한 체위) → [방수포]를 상처 아래로 드래그 → [청결 장갑]을 손으로 드래그.</div>' +
      '<div class="wnd-brph' + (protectReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">상처가 침대에 닿거나 꾹 누르는 자세 −2! · 방수포는 상처 부위 아래에 · 청결 장갑은 헌 드레싱 제거 전에!</div></div>';
    PROTECT_POS.forEach(function (o, k) {
      var pos = k === 0 ? POS.posGood : (k === 1 ? POS.posPress : POS.posCurl);
      var good = o[0] === 'good';
      var chosen = p.pos === o[0];
      var cls = 'wnd-bub' + (good ? '' : ' wnd-bub-bad') + (chosen && p.posOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('wnd-pos', o[0], pos.x, pos.y, bubInner(good ? (p.posOk ? '✓' : '🛏') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    if (!p.curtain) {
      h += dzone(POS.curtainZone.x, POS.curtainZone.y, POS.curtainZone.rx, POS.curtainZone.ry, '커튼·스크린 — 프라이버시 보호', 'wnd-zone-curtain');
      h += ditem('data-drag', 'curtain', POS.curtainItem.x, POS.curtainItem.y, ic('curtain'), '커튼·스크린', 'wnd-di-curtain');
    } else h += placedMark(POS.curtainZone.x, POS.curtainZone.y, 'curtain');
    if (p.curtain) {
      if (!p.pad) {
        h += dzone(POS.padZone.x, POS.padZone.y, POS.padZone.rx, POS.padZone.ry, '방수포 — 상처 부위 아래', 'wnd-zone-pad');
        h += ditem('data-drag', 'pad', POS.padItem.x, POS.padItem.y, ic('pad'), '방수포', 'wnd-di-pad');
      } else h += placedMark(POS.padZone.x, POS.padZone.y, 'pad');
    }
    if (p.pad) {
      if (!p.glove) {
        h += dzone(POS.gloveZone.x, POS.gloveZone.y, POS.gloveZone.rx, POS.gloveZone.ry, '청결 장갑 — 간호사 손', 'wnd-zone-hand');
        h += ditem('data-drag', 'cleangloves', POS.gloveItem.x, POS.gloveItem.y, ic('gloves'), '청결 장갑', 'wnd-di-cglove');
      } else h += placedMark(POS.gloveZone.x, POS.gloveZone.y, 'gloves');
    }
    return h;
  }

  /* ── 4/11 헌 드레싱 제거(적시기→안→밖 제거→접기→폐기)·청결 장갑 벗기 ── */
  function overlayRemove() {
    var rm = S.remove, h = '';
    var st = (rm.moisten ? '✓' : '○') + '적시기 ' + (rm.peeled ? '✓' : '○') + '안→밖 제거 ' + (rm.folded ? '✓' : '○') + '접기 ' + (rm.discarded ? '✓' : '○') + '폐기 ' + (rm.glovesOff ? '✓' : '○') + '장갑 벗기';
    h += '<div class="wnd-card wnd-icard" id="wnd-rmcard"><div class="t">🩹 헌 드레싱 제거 · 청결 장갑 벗기</div>' +
      '<div class="wnd-vitsub">[생리식염수 적신 거즈]로 헌 드레싱을 적시기 → 헌 드레싱을 가장자리부터 <b>상처 안쪽→바깥쪽·수평</b>으로 천천히 떼기 → 오염면 위로 접기 → 의료폐기물통에 폐기 → 청결 장갑 벗기.</div>' +
      '<div class="wnd-brph' + (removeReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">맨손 제거 −2 · 바깥→안쪽으로 밀기 −2 · 건조한 채 세게 잡아당기기 −2! · 오염면이 위로 오게 접어 의료폐기물통에!</div></div>';
    h += dhot('wnd-rm-trap', 'bare', POS.rmBare.x, POS.rmBare.y, bubInner('🚫', '맨손으로 제거', '함정 −2'), 'wnd-bub wnd-bub-bad' + (rm.bare ? ' bad' : ''), '맨손으로 헌 드레싱 제거 — 함정');
    h += dhot('wnd-rm-trap', 'inward', POS.rmInward.x, POS.rmInward.y, bubInner('🚫', '바깥→안쪽으로 밀기', '함정 −2'), 'wnd-bub wnd-bub-bad', '바깥쪽에서 상처 안쪽으로 밀어 떼기 — 함정');
    h += dhot('wnd-rm-trap', 'yank', POS.rmYank.x, POS.rmYank.y, bubInner('🚫', '건조한 채 잡아당기기', '함정 −2'), 'wnd-bub wnd-bub-bad', '건조한 채 세게 잡아당겨 떼기 — 함정');
    if (!rm.moisten) {
      h += dzone(POS.woundZone.x, POS.woundZone.y, POS.woundZone.rx, POS.woundZone.ry, '헌 드레싱 — 적신 거즈로 부드럽게 적시기', 'wnd-zone-wound');
      h += ditem('data-drag', 'moistgauze', POS.moistItem.x, POS.moistItem.y, ic('wetgauze'), '적신 거즈', 'wnd-di-moist');
    } else if (!rm.peeled) {
      h += dzone(POS.peelZone.x, POS.peelZone.y, POS.peelZone.rx, POS.peelZone.ry, '가장자리부터 안쪽→바깥쪽·수평으로 천천히 떼기', 'wnd-zone-peel');
      h += ditem('data-drag', 'olddress', POS.foldItem.x, POS.foldItem.y, ic('olddress'), '헌 드레싱 제거', 'wnd-di-olddress');
    } else if (!rm.folded) {
      h += dhot('wnd-rm', 'fold', POS.foldHot.x, POS.foldHot.y, bubInner('🧻', '오염면 위로 접기', '안쪽으로 접어 폐기'), 'wnd-bub', '오염면이 위로 오게 안쪽으로 접기');
    } else if (!rm.discarded) {
      h += dzone(POS.wasteZone.x, POS.wasteZone.y, POS.wasteZone.rx, POS.wasteZone.ry, '의료폐기물통 — 헌 드레싱 폐기', 'wnd-zone-waste');
      h += ditem('data-drag', 'foldeddress', POS.foldItem.x, POS.foldItem.y, ic('olddress'), '접은 헌 드레싱', 'wnd-di-folded');
    } else if (!rm.glovesOff) {
      h += dzone(POS.wasteZone.x, POS.wasteZone.y, POS.wasteZone.rx, POS.wasteZone.ry, '의료폐기물통 — 청결 장갑 벗어 폐기', 'wnd-zone-waste');
      h += ditem('data-drag', 'gloveoff', POS.gloveOffItem.x, POS.gloveOffItem.y, ic('gloves'), '청결 장갑 벗기', 'wnd-di-gloveoff');
    } else {
      h += placedMark(POS.wasteZone.x, POS.wasteZone.y, 'biowaste');
    }
    return h;
  }

  /* ── 5/11 상처·욕창 사정 — 측정 자 드래그 + 가로·세로·깊이 슬라이더 + 단계 핫스팟 + 삼출물/조직/주변 선택 + 감염 보고 ── */
  function overlayAssess() {
    var a = S.assess, p = S.patient, h = '';
    var st = (a.ruler ? '✓' : '○') + '측정 ' + (a.wOk ? '✓' : '○') + '가로 ' + (a.hOk ? '✓' : '○') + '세로 ' + (a.dOk ? '✓' : '○') + '깊이 ' + (a.stageOk ? '✓' : '○') + '단계 ' + (a.amtOk ? '✓' : '○') + '양 ' + (a.colOk ? '✓' : '○') + '색 ' + (a.odorOk ? '✓' : '○') + '냄새 ' + (a.tissueOk ? '✓' : '○') + '조직 ' + (a.surroundOk ? '✓' : '○') + '주변' + (S.infection ? ' ' + (a.reported ? '✓' : '○') + '보고' : '');
    h += '<div class="wnd-card wnd-icard" id="wnd-ascard"><div class="t">📏 상처·욕창 사정 (TIME)</div>' +
      '<div class="wnd-vitsub"><b>' + esc(S.loc) + '</b> · ' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · 삼출물·조직·주변 피부를 관찰해 사정하세요.</div>';
    if (!a.ruler) {
      h += '<div class="wnd-vitsub">[상처 측정 자]를 상처(점선 구역)로 끌어다 대세요.</div>';
    } else {
      h += '<div class="wnd-dialhead">가로 — <b id="wnd-wval">' + fmtCm(a.w) + '</b> cm' + (a.wOk ? ' ✓' : '') + '</div>' + sliderHTML('w', W_MIN, W_MAX, a.w, '상처 가로 길이 슬라이더') +
        '<div class="wnd-dialhead">세로 — <b id="wnd-hval">' + fmtCm(a.h) + '</b> cm' + (a.hOk ? ' ✓' : '') + '</div>' + sliderHTML('h', W_MIN, W_MAX, a.h, '상처 세로 길이 슬라이더') +
        '<div class="wnd-dialhead">깊이 — <b id="wnd-dval">' + fmtCm(a.d) + '</b> cm' + (a.dOk ? ' ✓' : '') + '</div>' + sliderHTML('d', D_MIN, D_MAX, a.d, '상처 깊이 슬라이더') +
        '<div class="wnd-vticks"><span>0</span><span>5</span><span>10 cm</span></div>';
    }
    function grp(label, g, opts) {
      var s = '<div class="wnd-grp"><b>' + label + '</b><div class="wnd-chips">';
      opts.forEach(function (o) {
        var chosen = a[g] === o[0], ok = a[g + 'Ok'];
        s += chipBtn('wnd-as-opt', g, o[0], chosen && ok, o[1], chosen && !ok);
      });
      return s + '</div></div>';
    }
    h += grp('삼출물 양', 'amt', EX_AMT_OPTS.map(function (o) { return [o[0], o[1]]; }));
    h += grp('삼출물 색', 'col', EX_COL_OPTS.map(function (o) { return [o[0], EX_COL_LABEL[o[0]]]; }));
    h += grp('삼출물 냄새', 'odor', ODOR_OPTS.map(function (o) { return [o[0], o[1]]; }));
    h += grp('조직 상태', 'tissue', TISSUE_OPTS.map(function (o) { return [o[0], o[1]]; }));
    h += grp('주변 피부', 'surround', [['normal', '정상(발적·열감·압통 없음)'], ['inflamed', '발적·열감·압통 있음']]);
    h += '<div class="wnd-brph' + (assessReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">측정 자로 가로·세로·깊이(cm)를 측정하고 슬라이더를 맞추세요 · 단계는 무대 핫스팟 · 오판정 −2! · 감염 징후(농성·악취·발적·열감·압통)는 담당 의사에게 즉시 보고!</div></div>';
    if (!a.ruler) {
      h += dzone(POS.asWound.x, POS.asWound.y, POS.asWound.rx, POS.asWound.ry, '상처 — 측정 자를 대고 가로·세로·깊이 측정', 'wnd-zone-as');
      h += ditem('data-drag', 'ruler', POS.rulerItem.x, POS.rulerItem.y, ic('ruler'), '상처 측정 자', 'wnd-di-ruler');
    } else {
      var stPos = [POS.st1, POS.st2, POS.st3, POS.st4, POS.stUn, POS.stNa];
      STAGE_OPTS.forEach(function (o, k) {
        var chosen = a.stage === o[0];
        var cls = 'wnd-bub' + (chosen && a.stageOk ? ' on' : '') + (chosen && !a.stageOk ? ' wnd-bub-bad bad' : '');
        h += dhot('wnd-as-stage', o[0], stPos[k].x, stPos[k].y, bubInner(chosen && a.stageOk ? '✓' : '🔍', o[0], chosen && a.stageOk ? '단계 ✓' : '욕창 단계 판정'), cls, '욕창 단계 ' + o[0]);
      });
      if (S.infection) {
        if (!a.reported) h += dhot('wnd-as-report', 'report', POS.reportHot.x, POS.reportHot.y, bubInner('📞', '감염 징후 보고', '담당 의사에게 즉시'), 'wnd-bub', '감염 징후를 담당 의사에게 즉시 보고');
        else h += placedMark(POS.reportHot.x, POS.reportHot.y, 'record');
        h += dhot('wnd-as-trap', 'noreport', POS.noReportHot.x, POS.noReportHot.y, bubInner('🚫', '보고 없이 그대로 덮기', '함정 −2'), 'wnd-bub wnd-bub-bad', '감염 징후를 보고하지 않고 그대로 덮기 — 함정');
      }
    }
    return h;
  }

  /* ── 6/11 손위생 후 멸균 세트 개봉·멸균 장갑·생리식염수/소독액 붓기 ── */
  function overlaySet() {
    var se = S.set, h = '';
    var st = (S.hygList.mid.count > 0 ? '✓' : '○') + '손위생 ' + (se.opened ? '✓' : '○') + '세트 개봉 ' + (se.glove ? '✓' : '○') + '멸균 장갑 ' + (se.saline ? '✓' : '○') + '생리식염수 ' + (se.anti ? '✓' : '○') + '소독액';
    h += '<div class="wnd-card wnd-icard" id="wnd-setcard"><div class="t">🧤 손위생 · 멸균 세트 개봉 · 멸균 장갑 · 붓기</div>' +
      '<div class="wnd-vitsub">상단 [손소독제]로 손위생(6단계) → [세트 덮개]를 <b>가장자리 2.5cm 바깥만</b> 잡고 펼치기 → [멸균 장갑] 착용 → [생리식염수]를 멸균 트레이로 → [소독액]을 컵으로 드래그.</div>' +
      '<div class="wnd-brph' + (setReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">멸균 영역(가장자리 2.5cm 안쪽)을 손으로 만지면 −2! · 세트는 무균적으로 열고, 멸균 장갑 착용 후 붓기!</div></div>';
    h += dhot('wnd-set-trap', 'touch', POS.touchTrap.x, POS.touchTrap.y, bubInner('🚫', '멸균 영역 손으로 만지기', '함정 −2'), 'wnd-bub wnd-bub-bad' + (se.touch ? ' bad' : ''), '멸균 드레싱 세트 안쪽 멸균 영역을 손으로 만지기 — 함정');
    if (!se.opened) {
      h += dzone(POS.flapZone.x, POS.flapZone.y, POS.flapZone.rx, POS.flapZone.ry, '가장자리 2.5cm 바깥만 잡고 덮개 펼치기', 'wnd-zone-flap');
      h += ditem('data-drag', 'setflap', POS.flapItem.x, POS.flapItem.y, ic('tray'), '세트 덮개', 'wnd-di-flap');
    } else if (!se.glove) {
      h += dzone(POS.handZone.x, POS.handZone.y, POS.handZone.rx, POS.handZone.ry, '멸균 장갑 — 간호사 양손', 'wnd-zone-hand2');
      h += ditem('data-drag', 'sgloves', POS.sglovesItem.x, POS.sglovesItem.y, ic('sgloves'), '멸균 장갑', 'wnd-di-sglove');
    } else if (!se.saline) {
      h += dzone(POS.salineZone.x, POS.salineZone.y, POS.salineZone.rx, POS.salineZone.ry, '멸균 트레이 — 생리식염수 붓기', 'wnd-zone-sal');
      h += ditem('data-drag', 'salitem', POS.salItem.x, POS.salItem.y, ic('saline'), '생리식염수', 'wnd-di-sal');
    } else if (!se.anti) {
      h += dzone(POS.antiZone.x, POS.antiZone.y, POS.antiZone.rx, POS.antiZone.ry, '컵 — 소독액 붓기', 'wnd-zone-anti');
      h += ditem('data-drag', 'antiitem', POS.antiItem.x, POS.antiItem.y, ic('antiseptic'), '소독액', 'wnd-di-anti');
    } else {
      h += placedMark(POS.salItem.x, POS.salItem.y, 'saline');
      h += placedMark(POS.antiItem.x, POS.antiItem.y, 'antiseptic');
    }
    return h;
  }

  /* ── 7/11 상처 세척·소독 — 생리식염수 세척 → 거즈 1 안→밖 문지름 → 새 거즈 2 교체 → 바깥·주변 문지름 → 폐기 ── */
  function overlayClean() {
    var cl = S.clean, h = '';
    var st = (cl.washed ? '✓' : '○') + '생리식염수 세척 ' + (cl.swabs >= 1 ? (cl.swabDone || cl.cleaned ? '✓' : '문지름') : '○') + '거즈 1 ' + (cl.cleaned ? '✓' : '○') + '바깥·주변 ' + (cl.discarded ? '✓' : '○') + '폐기';
    h += '<div class="wnd-card wnd-icard" id="wnd-clcard"><div class="t">💧 상처 세척·소독 (청결→오염 · 1회 1개)</div>' +
      '<div class="wnd-vitsub">① [멸균 생리식염수]를 상처로 드래그 → ② [멸균 거즈 1]을 상처로 → <b>안쪽→바깥쪽으로 문지르기</b> → ③ [새 멸균 거즈 2]로 교체 후 다시 문지르기 → ④ [사용한 거즈]를 의료폐기물통으로.</div>';
    if (cl.swabs >= 1 && ((cl.swabs === 1 && !cl.swabDone) || (cl.swabs === 2 && !cl.cleaned))) {
      h += '<div class="wnd-dialhead">거즈 ' + cl.swabs + ' 문지름 — <b id="wnd-woundval">' + pctBar(cl.scrubProg, SWAB_NEED) + '</b></div><div class="wnd-hyg-bar"><i id="wnd-wound-bar" style="width:' + pctBar(cl.scrubProg, SWAB_NEED) + '%;"></i></div>';
    }
    h += '<div class="wnd-brph' + (cleanReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">바깥→안쪽(오염→청결) −2! · 거즈·면봉 재사용 −2 (1회 1개만)! · 알코올을 개방 상처에 직접 −2! · 사용한 거즈는 다시 상처에 대지 않고 폐기!</div></div>';
    h += dhot('wnd-clean-trap', 'alcohol', POS.alcoholTrap.x, POS.alcoholTrap.y, bubInner('🚫', '알코올을 개방 상처에', '함정 −2'), 'wnd-bub wnd-bub-bad', '알코올을 개방 상처에 직접 사용 — 함정');
    if (!cl.washed) {
      h += dzone(POS.clWound.x, POS.clWound.y, POS.clWound.rx, POS.clWound.ry, '상처 — 멸균 생리식염수로 세척', 'wnd-zone-cw');
      h += ditem('data-drag', 'salineitem', POS.salineItem.x, POS.salineItem.y, ic('saline'), '멸균 생리식염수', 'wnd-di-salineitem');
    } else if (cl.swabs === 0) {
      h += dzone(POS.clWound.x, POS.clWound.y, POS.clWound.rx, POS.clWound.ry, '상처 안쪽→바깥쪽 — 멸균 거즈 1로 닦기', 'wnd-zone-cw');
      h += ditem('data-drag', 'gauze1', POS.gauze1Item.x, POS.gauze1Item.y, ic('gauze'), '멸균 거즈 1', 'wnd-di-g1');
    } else if (cl.swabs === 1 && !cl.swabDone) {
      h += dscrub('wound', POS.clWound.x, POS.clWound.y, POS.clWound.rx, POS.clWound.ry, '<span>안쪽 → 바깥쪽으로 문지르기</span>', 'wnd-zone-cw-scrub');
    } else if (cl.swabs === 1 && cl.swabDone) {
      h += dscrub('wound', POS.clWound.x, POS.clWound.y, POS.clWound.rx, POS.clWound.ry, '', 'wnd-soft');
      h += dzone(POS.clWound.x, POS.clWound.y, POS.clWound.rx, POS.clWound.ry, '새 멸균 거즈 2로 교체 → 다시 문지르기', 'wnd-zone-cw');
      h += ditem('data-drag', 'gauze2', POS.gauze2Item.x, POS.gauze2Item.y, ic('gauze'), '새 거즈 2', 'wnd-di-g2');
    } else if (cl.swabs === 2 && !cl.cleaned) {
      h += dscrub('wound', POS.clWound.x, POS.clWound.y, POS.clWound.rx, POS.clWound.ry, '<span>가장자리·주변 피부를 안쪽 → 바깥쪽으로</span>', 'wnd-zone-cw-scrub');
    } else if (cl.cleaned && !cl.discarded) {
      h += dscrub('wound', POS.clWound.x, POS.clWound.y, POS.clWound.rx, POS.clWound.ry, '', 'wnd-soft');
      h += dzone(POS.clWasteZone.x, POS.clWasteZone.y, POS.clWasteZone.rx, POS.clWasteZone.ry, '의료폐기물통 — 사용한 거즈 폐기', 'wnd-zone-cwaste');
      h += ditem('data-drag', 'usedgauze', POS.usedItem.x, POS.usedItem.y, ic('gauze'), '사용한 거즈', 'wnd-di-used');
    } else {
      h += placedMark(POS.clWasteZone.x, POS.clWasteZone.y, 'biowaste');
    }
    return h;
  }

  /* ── 8/11 주변 피부 건조·드레싱 종류 선택 ── */
  function overlayDress() {
    var dr = S.dress, h = '';
    var st = (dr.dry ? '✓' : '○') + '주변 피부 건조 ' + (dr.pickOk ? '✓' : '○') + '드레싱 선택' + (dr.pick ? ' (' + esc(DRESS_SHORT[dr.pick]) + (dr.pickOk ? ')' : ' ✗)') : '');
    h += '<div class="wnd-card wnd-icard" id="wnd-drcard"><div class="t">🩹 주변 피부 건조 · 드레싱 종류 선택</div>' +
      '<div class="wnd-vitsub">[마른 거즈]를 상처 주변(점선 구역)으로 드래그해 톡톡 두드려 건조 → 삼출물 양·욕창 단계·알레르기에 맞는 드레싱을 아래 핫스팟에서 고르세요.</div>' +
      '<div class="wnd-vitsub"><b>이 상처</b> ' + esc(S.stage) + ' · 삼출물 ' + esc(S.exAmtLabel) + '·' + esc(S.exColLabel) + (S.tapeAllergy ? ' · 접착제 알레르기' : '') + '</div>';
    h += '<div class="wnd-brph' + (dressReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">하이드로콜로이드 건조~소량·상피화 / 폼 중간~많은·3기 / 알지네이트 많은·농성·괴사 / 투명필름 건조 보호 / 실리콘 접착제 알레르기 · 부적합 드레싱 −2!</div></div>';
    if (!dr.dry) {
      h += dzone(POS.dryZone.x, POS.dryZone.y, POS.dryZone.rx, POS.dryZone.ry, '상처 주변 — 마른 거즈로 톡톡 건조', 'wnd-zone-dry');
      h += ditem('data-drag', 'drygauze', POS.dryItem.x, POS.dryItem.y, ic('gauze'), '마른 거즈', 'wnd-di-drygauze');
    } else {
      h += placedMark(POS.dryZone.x + 0.10, POS.dryZone.y - 0.12, 'gauze');
    }
    DRESS_OPTS.forEach(function (o) {
      var pos = POS.dressPick[o[0]];
      var chosen = dr.pick === o[0], ok = chosen && dr.pickOk;
      var cls = 'wnd-bub' + (ok ? ' on' : '') + (chosen && !dr.pickOk ? ' wnd-bub-bad bad' : '');
      h += dhot('wnd-dress-pick', o[0], pos.x, pos.y, bubInner(ok ? '✓' : ic('dressing'), DRESS_SHORT[o[0]], ok ? '선택 ✓' : '드레싱 선택'), cls, o[1] + ' 드레싱 선택');
    });
    return h;
  }

  /* ── 9/11 드레싱 적용·테이프 고정(4곳)·교체 날짜·시간·서명 라벨 ── */
  function overlayApply() {
    var ap = S.apply, h = '';
    var st = (ap.placed ? '✓' : '○') + '드레싱 부착 ' + (ap.tapeDone ? '✓' : '○') + '테이프 고정 ' + ap.tape + '/' + TAPE_NEED + ' ' + (ap.label ? '✓' : '○') + '교체 일시·서명';
    h += '<div class="wnd-card wnd-icard" id="wnd-apcard"><div class="t">🩹 드레싱 적용 · 방수 테이프 고정 · 교체 일시·서명</div>' +
      '<div class="wnd-vitsub">[' + esc(DRESS_SHORT[S.dressing]) + '] 아이템을 상처 부위(점선)로 드래그해 2~3cm 여유·주름 없이 밀착 → [방수 테이프]를 가장자리로 <b>4번</b> 드래그해 장력 없이 고정 → [교체 날짜·시간·서명] 라벨을 드레싱 위로 드래그.</div>' +
      '<div class="wnd-brph' + (applyReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">상처 면 손 접촉 −2! · 상처보다 사방 2~3cm 여유·주름 없이 밀착 · 테이프는 장력 없이 · 교체 날짜·시간·서명 기재!</div></div>';
    h += dhot('wnd-apply-trap', 'touch', POS.woundTouchTrap.x, POS.woundTouchTrap.y, bubInner('🚫', '상처 면 손으로 만지기', '함정 −2'), 'wnd-bub wnd-bub-bad' + (ap.woundTouch ? ' bad' : ''), '드레싱 적용 중 상처 면을 손으로 만지기 — 함정');
    if (!ap.placed) {
      h += dzone(POS.apWound.x, POS.apWound.y, POS.apWound.rx, POS.apWound.ry, '상처 부위 — 2~3cm 여유·주름 없이 밀착', 'wnd-zone-ap');
      h += ditem('data-drag', 'dressitem', POS.dressItem.x, POS.dressItem.y, ic(S.dressing), DRESS_SHORT[S.dressing], 'wnd-di-dress');
    } else {
      h += placedMark(POS.apWound.x, POS.apWound.y, S.dressing);
      if (ap.tape < TAPE_NEED) {
        h += dzone(POS.apWound.x, POS.apWound.y, POS.apWound.rx, POS.apWound.ry, '가장자리 — 방수 테이프 장력 없이 고정 (' + ap.tape + '/' + TAPE_NEED + ')', 'wnd-zone-ap');
        h += ditem('data-drag', 'tapeitem', POS.tapeItem.x, POS.tapeItem.y, ic('tape'), '방수 테이프 ' + ap.tape + '/' + TAPE_NEED, 'wnd-di-tape');
      } else if (!ap.label) {
        h += dzone(POS.labelZone.x, POS.labelZone.y, POS.labelZone.rx, POS.labelZone.ry, '교체 날짜·시간·서명 기재', 'wnd-zone-label');
        h += ditem('data-drag', 'labelitem', POS.labelItem.x, POS.labelItem.y, ic('label'), '교체 일시·서명', 'wnd-di-label');
      } else {
        h += placedMark(POS.labelZone.x, POS.labelZone.y, 'label');
      }
    }
    return h;
  }

  /* ── 10/11 폐기물 분리배출·압력 분산 베개·교육·마무리 손위생 ── */
  function overlayFinish() {
    var fi = S.finish, h = '';
    var st = (fi.waste ? '✓' : '○') + '오염 거즈 폐기 ' + (fi.tidy ? '✓' : '○') + '사용 물품 폐기 ' + (fi.turn ? '✓' : '○') + '체위·압력 분산 ' + (fi.edu ? '✓' : '○') + '압력 완화 교육 ' + (fi.guard ? '✓' : '○') + '상처 보호 교육 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생';
    h += '<div class="wnd-card wnd-icard" id="wnd-fncard"><div class="t">🧺 폐기물 분리배출 · 체위 변경·압력 완화 · 마무리 손위생</div>' +
      '<div class="wnd-vitsub">[오염 거즈·헌 드레싱]·[사용한 물품]을 의료폐기물통(점선)으로 드래그 → [압력 분산 베개]를 체위 변경 구역으로 드래그 → 2시간마다 체위 변경·압력 완화 교육 → 상처 보호·임의 제거 금지 교육·통증 확인 → 마무리 손위생(6단계).</div>' +
      '<button type="button" class="wnd-cta wnd-cardbtn" data-act="wnd-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>' +
      '<div class="wnd-brph' + (finishReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="wnd-note">오염 거즈·헌 드레싱은 감염성 의료폐기물 — 일반 쓰레기통 −2! · 2시간마다 체위 변경·압력 완화(압력 재분산) 교육! · 마무리 손위생 누락 −2!</div></div>';
    h += dzone(POS.finWasteZone.x, POS.finWasteZone.y, POS.finWasteZone.rx, POS.finWasteZone.ry, '의료폐기물통 — 분리배출', 'wnd-zone-mwaste');
    if (!fi.waste) h += ditem('data-drag', 'wastegauze', POS.wasteGauzeItem.x, POS.wasteGauzeItem.y, ic('olddress'), '오염 거즈·헌 드레싱', 'wnd-di-wgauze');
    if (!fi.tidy) h += ditem('data-drag', 'wastekit', POS.wasteKitItem.x, POS.wasteKitItem.y, ic('biowaste'), '사용한 물품', 'wnd-di-wkit');
    h += dhot('wnd-fin-trap', 'trash', POS.trashTrap.x, POS.trashTrap.y, bubInner('🚫', '일반 쓰레기통에 버리기', '함정 −2'), 'wnd-bub wnd-bub-bad' + (fi.trash ? ' bad' : ''), '오염 거즈를 일반 쓰레기통에 버리기 — 함정');
    if (!fi.turn) {
      h += dzone(POS.pillowZone.x, POS.pillowZone.y, POS.pillowZone.rx, POS.pillowZone.ry, '체위 변경 — 압력 분산 베개(둔부·천골 압력 완화)', 'wnd-zone-pillow');
      h += ditem('data-drag', 'pillow', POS.pillowItem.x, POS.pillowItem.y, ic('pillow'), '압력 분산 베개', 'wnd-di-pillow');
    } else h += placedMark(POS.pillowZone.x, POS.pillowZone.y, 'pillow');
    if (!fi.edu) h += dhot('wnd-fin', 'edu', POS.eduHot.x, POS.eduHot.y, bubInner('⏰', '체위 변경·압력 완화 교육', '2시간마다'), 'wnd-bub', '2시간마다 체위 변경·압력 완화 교육');
    else h += placedMark(POS.eduHot.x, POS.eduHot.y, 'record');
    if (!fi.guard) h += dhot('wnd-fin', 'guard', POS.guardHot.x, POS.guardHot.y, bubInner('🛡', '상처 보호·교육', '임의 제거 금지·통증 확인'), 'wnd-bub', '상처 보호·드레싱 임의 제거 금지 교육과 통증 확인');
    else h += placedMark(POS.guardHot.x, POS.guardHot.y, 'record');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="wnd-card wnd-icard wnd-recstep" id="wnd-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="wnd-vitsub">주호소(c.c)·상처 부위/크기/욕창 단계·삼출물 양/색/냄새·조직 상태·세척/소독액·적용 드레싱·감염 보고·통증/대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="wnd-cta wnd-cardbtn" data-act="wnd-open-record">간호기록지 작성 →</button></div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'set' || id === 'finish' || id === 'recordstep') return suppliesScene();
    if (id === 'protect' || id === 'remove' || id === 'apply') return dressingScene();
    if (id === 'assess') return assessScene();
    if (id === 'clean' || id === 'dress') return cleanScene();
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
      h += '<div class="wnd-card wnd-rxcard" id="wnd-rxcard">' +
        '<div class="t">📋 처방 · <span class="wnd-rxtp">WND</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">멸균 드레싱 세트·멸균 장갑·청결 장갑·멸균 생리식염수·소독액·멸균 거즈/면봉·하이드로콜로이드/폼·방수 테이프·측정 자·방수포·의료폐기물통·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="wnd-chip wnd-countchip">🧺 담은 물품 <b id="wnd-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="wnd-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'protect') h += overlayProtect();
    else if (id === 'remove') h += overlayRemove();
    else if (id === 'assess') h += overlayAssess();
    else if (id === 'set') h += overlaySet();
    else if (id === 'clean') h += overlayClean();
    else if (id === 'dress') h += overlayDress();
    else if (id === 'apply') h += overlayApply();
    else if (id === 'finish') h += overlayFinish();
    else if (id === 'recordstep') h += recordStepCardHTML();
    M.refs.ov.innerHTML = h;
  }
  function paintTray() {
    if (!M) return;
    var id = STEPS[curStepIdx()].id;
    var list = M.refs.trayList; list.innerHTML = '';
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하세요 (함정 주의)';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="wnd-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && !!c.askOk && !!c.wri && !!c.explain && !!c.allergy && !!c.prevdress && !!c.nrsOk && (!evType() || !!c.evOk);
  }
  function protectReady() { var p = S.protect; return !!p.curtain && !!p.posOk && !!p.pad && !!p.glove; }
  function removeReady() { var r = S.remove; return !!r.moisten && !!r.peeled && !!r.folded && !!r.discarded && !!r.glovesOff; }
  function assessReady() {
    var a = S.assess;
    return !!a.ruler && !!a.wOk && !!a.hOk && !!a.dOk && !!a.stageOk && !!a.amtOk && !!a.colOk && !!a.odorOk && !!a.tissueOk && !!a.surroundOk && (!S.infection || !!a.reported);
  }
  function setReady() { var x = S.set; return S.hygList.mid.count > 0 && !!x.opened && !!x.glove && !!x.saline && !!x.anti; }
  function cleanReady() { var x = S.clean; return !!x.washed && x.swabs >= 2 && !!x.cleaned && !!x.discarded; }
  function dressReady() { var x = S.dress; return !!x.dry && !!x.pickOk; }
  function applyReady() { var x = S.apply; return !!x.placed && x.tape >= TAPE_NEED && !!x.label; }
  function finishReady() { var x = S.finish; return !!x.waste && !!x.tidy && !!x.turn && !!x.edu && !!x.guard && S.hygList.fin.count > 0; }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="wnd-cta sub" data-act="wnd-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="wnd-cta" data-act="wnd-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') h = '<button type="button" class="wnd-cta" data-act="wnd-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    else if (id === 'protect') h = '<button type="button" class="wnd-cta" data-act="wnd-protect-done">확인 완료 →</button>';
    else if (id === 'remove') h = '<button type="button" class="wnd-cta" data-act="wnd-remove-done">확인 완료 →</button>';
    else if (id === 'assess') h = '<button type="button" class="wnd-cta" data-act="wnd-as-done">확인 완료 →</button>';
    else if (id === 'set') h = '<button type="button" class="wnd-cta" data-act="wnd-set-done">확인 완료 →</button>';
    else if (id === 'clean') h = '<button type="button" class="wnd-cta" data-act="wnd-clean-done">확인 완료 →</button>';
    else if (id === 'dress') h = '<button type="button" class="wnd-cta" data-act="wnd-dress-done">확인 완료 →</button>';
    else if (id === 'apply') h = '<button type="button" class="wnd-cta" data-act="wnd-apply-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="wnd-cta" data-act="wnd-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="wnd-cta" data-act="wnd-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.57.0 — 슬라이더(통증 NRS · 가로/세로/깊이 cm) · 문지름(안→밖) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('wnd-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var val;
    if (kind === 'nrs') {
      val = Math.round(f * 10);
      S.check.nrs = val; S.check.nrsSet = true;
      var vv = document.getElementById('wnd-nrsval'); if (vv) vv.textContent = String(val);
    } else {
      var min = kind === 'd' ? D_MIN : W_MIN, max = kind === 'd' ? D_MAX : W_MAX;
      val = Math.round((min + f * (max - min)) * 10) / 10;
      S.assess[kind] = val; S.assess[kind + 'Set'] = true;
      var lv = document.getElementById('wnd-' + kind + 'val'); if (lv) lv.textContent = fmtCm(val);
    }
    var pct = f * 100;
    var kn = document.getElementById('wnd-' + kind + 'knob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('wnd-' + kind + 'fill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
  }
  function nrsCheck() {
    if (!S || !S.check || !S.check.nrsSet) return;
    var c = S.check;
    var ok = c.nrs === S.nrsTarget;
    c.nrsOk = ok;
    if (ok) { fx('tap'); toast('통증 NRS ' + c.nrs + '점 ✓ — 대상자 진술과 일치', 'ok'); }
    else { fx('warn'); toast('대상자 진술과 다릅니다 — 통증 정도(NRS)를 다시 사정하세요 (현재 ' + c.nrs + '점)', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function dimCheck(k) {
    if (!S || !S.assess || !S.assess[k + 'Set']) return;
    var a = S.assess, tgt = S[k];
    var ok = Math.abs(Number(a[k]) - Number(tgt)) <= CM_TOL + 1e-9;
    a[k + 'Ok'] = ok;
    var nm = k === 'w' ? '가로' : (k === 'h' ? '세로' : '깊이');
    if (ok) { fx('tap'); toast(nm + ' ' + fmtCm(a[k]) + ' cm ✓', 'ok'); }
    else { fx('warn'); toast(nm + ' 측정값(' + fmtCm(a[k]) + ' cm)이 상처와 다릅니다 — 다시 측정해 슬라이더를 맞추세요', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function woundRadius(uv) {
    var nx = (uv.u - POS.clWound.x) / POS.clWound.rx;
    var ny = (uv.v - POS.clWound.y) / POS.clWound.ry;
    return Math.sqrt(nx * nx + ny * ny);
  }
  function scrubWoundMove(uv) {
    var cl = S.clean, d = S && S.drag;
    if (!cl || !d || d.kind !== 'wound' || cl.cleaned) return;
    if (!cl.washed) return;
    if (cl.swabs < 1) return;
    if (cl.swabs === 1 && cl.swabDone) return;
    var r = woundRadius(uv);
    if (r > 1.05) { d.sr = null; return; }
    var pr = d.sr == null ? r : d.sr;
    d.sr = r;
    var dr = r - pr;
    if (dr > 0.001) {
      cl.scrubProg = Math.min(SWAB_NEED, (cl.scrubProg || 0) + dr);
      var bar = document.getElementById('wnd-wound-bar'); if (bar) bar.style.width = pctBar(cl.scrubProg, SWAB_NEED);
      var val = document.getElementById('wnd-woundval'); if (val) val.textContent = pctBar(cl.scrubProg, SWAB_NEED);
      if (cl.scrubProg >= SWAB_NEED - 1e-6) {
        if (cl.swabs === 1) {
          cl.swabDone = true; fx('hyg_scrub');
          toast('거즈 1개 사용 완료 — 새 멸균 거즈 2로 교체하세요 (1회 1개!)', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else {
          cl.cleaned = true; fx('ok');
          toast('안→밖 세척·소독 완료 ✓ — 사용한 거즈는 의료폐기물통에 폐기', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      }
    } else if (dr < -0.001) {
      if ((cl.scrubProg || 0) <= 0.01) {
        d.inward = (d.inward || 0) + (-dr);
        if (d.inward > 0.35) {
          d.inward = 0;
          addErr('clean-inward', '세척 방향 오류 — 바깥쪽에서 상처 안쪽으로 닦으면 주변 오염물을 상처 안으로 옮깁니다. 상처 안쪽(절개선)에서 바깥쪽으로 닦습니다 (−2)', 'clean-inward', 2);
        }
      }
    }
  }
  function scrubEnd() {
    var d = S && S.drag; if (d && d.kind === 'wound' && d.acc != null) { /* 진행률은 scrubProg에 유지 */ }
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
    S._hygKey = key; S._hygMethod = method || 'soap';
    var hy = S.hygList[key]; hy.open = true; hy.phase = 'idle'; hy.method = method || 'soap'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = [];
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
    var f = document.querySelector('.wnd-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.wnd-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('wnd-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    syncModals(); paintHud(); paintCta(); instRefresh(); paintOverlay();
    var msg = key === 'fin' ? '마무리 손위생 완료 ✓' : '손위생 완료 ✓ (6단계)';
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
    var h = '<div class="wnd-cover" id="wnd-hyg-cover"><div class="wnd-hygcard">' +
      '<div class="wnd-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="wnd-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="wnd-hyg-body">' +
        '<div class="wnd-hyg-frame" id="wnd-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
          '<svg class="wnd-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="wnd-hyg-img" id="wnd-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="wnd-hyg-ring" id="wnd-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="wnd-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="wnd-hyg-step">' + methodName + '</div><div class="wnd-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="wnd-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="wnd-hyg-cta"><button type="button" data-act="wnd-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="wnd-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="wnd-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="wnd-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="wnd-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="wnd-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="wnd-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="wnd-emr" id="wnd-emr"><div class="wnd-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="wnd-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="wnd-emr-sec"><div class="h">대상자</div>' +
        '<div class="wnd-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="wnd-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="wnd-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="wnd-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="wnd-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="wnd-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="wnd-emr-sec"><div class="h">처방 · 무균 상처·욕창 드레싱 기준</div>' +
        '<div class="wnd-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="wnd-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="wnd-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="wnd-emr-row"><span>손위생·대상자 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 통증(NRS)·진통제 복용 시점·테이프(접착제)·요오드(포비돈) 알레르기·이전 드레싱 상태 사정</b></div>' +
        '<div class="wnd-emr-row"><span>물품 준비</span><b>멸균 드레싱 세트(겸자·트레이)·멸균 장갑·청결 장갑·멸균 생리식염수·소독액(포비돈·클로르헥시딘)·멸균 거즈·면봉·하이드로콜로이드/폼 드레싱·방수 테이프·상처 측정 자(cm)·방수포·의료폐기물통·손소독제·간호기록지 (함정: 수돗물·알코올·비멸균/개봉 방치 거즈)</b></div>' +
        '<div class="wnd-emr-row"><span>준비·제거</span><b>프라이버시 보호·편안한 체위·방수포·청결 장갑 → 헌 드레싱을 상처 안쪽→바깥쪽·털 나는 방향·피부와 수평으로 제거(맨손 금지) → 오염면이 위로 오게 접어 의료폐기물통에 폐기 → 청결 장갑 벗기</b></div>' +
        '<div class="wnd-emr-row"><span>상처·욕창 사정(TIME)</span><b>가로×세로×깊이 cm · 욕창 단계(1기: 비창백성 홍반 / 2기: 부분층 피부 손실 / 3기: 전층·피하조직 노출 / 4기: 근육·힘줄·뼈 노출 / 미분류: 괴사·부육) · 삼출물 양·색(장액성·장액혈성·농성)·냄새 · 조직 상태(괴사·부육·육아·상피화) · 주변 피부(발적·열감·압통)</b></div>' +
        '<div class="wnd-emr-row"><span>감염 의심·보고</span><b>발적 확대·열감·압통·농성 삼출·악취·발열 → 담당 의사에게 즉시 보고(배양 의뢰·항생제·처방 변경 확인) · 괴사조직 임의 절제 금지</b></div>' +
        '<div class="wnd-emr-row"><span>무균 세트 준비</span><b>손위생 6단계 → 멸균 드레싱 세트 가장자리 2.5cm 바깥만 잡아 개봉(안쪽 멸균 영역 터치 금지) → 멸균 장갑 착용 → 멸균 생리식염수·소독액을 멸균 트레이에 붓기</b></div>' +
        '<div class="wnd-emr-row"><span>세척·소독</span><b>멸균 생리식염수로 상처 안쪽(절개선)→바깥쪽(청결→오염) 원형·직선 세척 · 거즈·면봉 1회 1개 교체(재사용 금지) · 바깥→안쪽(오염→청결) 금지 · 알코올을 개방 상처에 직접 사용 금지</b></div>' +
        '<div class="wnd-emr-row"><span>드레싱 선택</span><b>주변 피부는 마른 멸균 거즈로 톡톡 건조 · 건조~소량 삼출·상피화 → 하이드로콜로이드 / 중간~많은 삼출·3기 욕창 → 폼 / 많은 삼출·농성·괴사 → 알지네이트 / 건조 보호 → 투명필름 / 접착제 알레르기 → 실리콘(비접착)</b></div>' +
        '<div class="wnd-emr-row"><span>적용·고정</span><b>사방 2~3cm 여유·주름 없이 상처 바닥에 밀착(상처 면 손 접촉 금지) · 가장자리를 방수 테이프로 장력 없이 고정 · 교체 날짜·시간·서명 기재</b></div>' +
        '<div class="wnd-emr-row"><span>마무리</span><b>오염 거즈·헌 드레싱은 의료폐기물통(감염성) 분리배출(일반 쓰레기통 금지) · 2시간마다 체위 변경·압력 완화 교육 · 상처 보호·드레싱 임의 제거 금지 교육 · 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 상처 사정 후 무균 드레싱 교환 시행';
  }
  function respTextOf() {
    if (S.infection) return '감염 징후(악취·농성·발적·열감·압통' + (S.fever ? '·발열' : '') + ') 확인 — 담당 의사에게 즉시 보고, 배양·항생제·처방 변경 확인 후 ' + S.dressLabel + ' 적용';
    if (S.tapeAllergy) return '접착제(테이프) 알레르기 확인 — ' + S.dressLabel + '으로 변경·보고, 상처 사정 후 드레싱 교환';
    if (S.pain) return '통증(NRS)·진통제 복용 시점 확인 — 부드럽게 적셔 제거하며 ' + S.dressLabel + ' 적용, 이상 반응 없음';
    return '상처 ' + S.loc + ' ' + fmtCm(S.w) + '×' + fmtCm(S.h) + '×' + fmtCm(S.d) + ' cm(' + S.stage + ') 사정 후 멸균 생리식염수 세척·' + S.dressLabel + ' 적용 — 이상 반응 없음';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function infectDesc() {
    if (!S.infection) return '감염 징후 없음 — 발적·열감·압통·악취 없음';
    var sig = [];
    if (S.odor === 'foul') sig.push('악취');
    if (S.exCol === 'purulent') sig.push('농성 삼출');
    if (S.surround === 'inflamed') sig.push('발적·열감·압통');
    if (S.fever) sig.push('발열 38.5℃');
    return (sig.join('·') || '감염 징후') + ' → 담당 의사 즉시 보고' + (S.times.reported ? ' (' + S.times.reported + ')' : '') + ', 배양·항생제·처방 변경 확인';
  }
  function painDesc() {
    if (S.pain) return '통증 NRS 확인 — 진통제 복용 시점 확인·부드럽게 적셔 제거' + (S.refuse ? ' · 교환 거부 설명·동의 후 시행' : '');
    return '통증 없음 — 교환 중 불편감 확인';
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="wnd-cover" id="wnd-rec-cover"><div class="wnd-record">' +
      '<div class="wnd-rec-hd"><b>🗒 간호기록지 · 무균 상처·욕창 드레싱</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="wnd-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="wnd-rec-body">' +
        '<div class="wnd-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="wnd-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="wnd-rec-sec"><div class="lb">무균 상처·욕창 드레싱 기록 <em>직접 확인·수행한 내용</em></div><div class="wnd-rec-grid">' +
          '<div class="wnd-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="wnd-rec-field"><span>사정 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="wnd-rec-field"><span>상처 부위</span><b>' + esc(S.loc) + '</b></div>' +
          '<div class="wnd-rec-field"><span>크기 (가로×세로×깊이)</span><b>' + fmtCm(S.w) + ' × ' + fmtCm(S.h) + ' × ' + fmtCm(S.d) + ' cm</b></div>' +
          '<div class="wnd-rec-field"><span>욕창 단계</span><b>' + esc(S.stage) + '</b></div>' +
          '<div class="wnd-rec-field"><span>삼출물 양·색·냄새</span><b>' + esc(S.exAmtLabel) + ' · ' + esc(S.exColLabel) + ' · ' + esc(S.odorLabel) + '</b></div>' +
          '<div class="wnd-rec-field"><span>조직 상태 · 주변 피부</span><b>' + esc(S.tissueLabel) + ' · ' + esc(S.surroundLabel) + '</b></div>' +
          '<div class="wnd-rec-field"><span>세척·소독액</span><b>멸균 생리식염수 세척 · 소독액(포비돈/클로르헥시딘) — 상처 안쪽→바깥쪽(청결→오염), 거즈 1회 1개 교체</b></div>' +
          '<div class="wnd-rec-field"><span>적용 드레싱</span><b>' + esc(S.dressLabel) + ' — 2~3cm 여유·주름 없이 밀착, 방수 테이프로 장력 없이 고정, 교체 날짜·시간·서명 기재</b></div>' +
          '<div class="wnd-rec-field"><span>감염 보고</span><b>' + esc(infectDesc()) + '</b></div>' +
          '<div class="wnd-rec-field"><span>통증 · 대상자 반응</span><b>' + esc(painDesc()) + ' · ' + esc(respTextOf()) + '</b></div>' +
          '<div class="wnd-rec-field"><span>마무리</span><b>오염 거즈·헌 드레싱 의료폐기물통 분리배출 · 2시간마다 체위 변경·압력 완화 교육 · 상처 보호 교육 · 마무리 손위생(6단계)</b></div>' +
        '</div></div>' +
        '<div class="wnd-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="wnd-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="wnd-rec-check' + (on ? ' on' : '') + '" data-act="wnd-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="wnd-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="wnd-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="wnd-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="wnd-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="wnd-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="wnd-rec-note" id="wnd-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="wnd-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="wnd-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="wnd-cover" id="wnd-res-cover"><div class="wnd-result">' +
      '<div class="wnd-res-top">' +
        '<div class="wnd-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="wnd-res-title"><div class="k">확장 임상 술기 23번 · 무균 상처·욕창 드레싱</div><h2>23 무균 상처·욕창 드레싱</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="wnd-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="wnd-res-body">' +
        '<div class="wnd-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="wnd-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="wnd-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="wnd-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="wnd-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="wnd-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="wnd-res-ft"><button type="button" class="retry" data-act="wnd-retry">다시 연습하기</button><button type="button" class="exit" data-act="wnd-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="wnd-cover wnd-exitcover" id="wnd-exitcover"><div class="wnd-exitcard" role="dialog" aria-modal="true" aria-labelledby="wnd-exit-title">' +
      '<div class="wnd-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="wnd-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="wnd-exit-actions"><button type="button" class="stay" data-act="wnd-exit-stay">계속 연습</button><button type="button" class="leave" data-act="wnd-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#wnd-hyg-img');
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
    if (id === 'protect') S.protect = newProtect();
    if (id === 'remove') S.remove = newRemove();
    if (id === 'assess') S.assess = newAssess();
    if (id === 'set') S.set = newSet();
    if (id === 'clean') S.clean = newClean();
    if (id === 'dress') S.dress = newDress();
    if (id === 'apply') S.apply = newApply();
    if (id === 'finish') S.finish = newFinish();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    try { if (M && M.refs && M.refs.toasts) M.refs.toasts.innerHTML = ''; } catch (eT) {}
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (i === 4 && !S.times.measured) S.times.measured = hhmmNow();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(23, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(23, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__WNDSIM_SESSION = { key: (window.__WNDSIM_SESSION && window.__WNDSIM_SESSION.key) || '23wnd|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.wnd-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'wnd-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function dragIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'curtain') return 'curtain';
    if (k === 'pad') return 'pad';
    if (k === 'cleangloves' || k === 'gloveoff') return 'gloves';
    if (k === 'moistgauze') return 'wetgauze';
    if (k === 'olddress' || k === 'foldeddress' || k === 'wastegauze') return 'olddress';
    if (k === 'ruler') return 'ruler';
    if (k === 'setflap') return 'tray';
    if (k === 'sgloves') return 'sgloves';
    if (k === 'salitem' || k === 'salineitem') return 'saline';
    if (k === 'antiitem') return 'antiseptic';
    if (k === 'gauze1' || k === 'gauze2' || k === 'usedgauze' || k === 'drygauze') return 'gauze';
    if (k === 'dressitem') return (S && S.dressing) || 'dressing';
    if (k === 'tapeitem') return 'tape';
    if (k === 'labelitem') return 'label';
    if (k === 'wastekit') return 'biowaste';
    if (k === 'pillow') return 'pillow';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'wnd-hyg-cover') { closeHyg(); return; }
    if (t.id === 'wnd-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.wnd-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.wnd-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#wnd-fx')) return;
    if (S.complete && t.closest && t.closest('#wnd-frame')) return;
    if (S.done) return;
    if (t.closest && t.closest('.wnd-tray-item')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.wnd-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 슬라이더 (통증 NRS · 가로/세로/깊이) ── */
    var slEl = t.closest && t.closest('.wnd-vknob, .wnd-vtrack');
    if (slEl) {
      var m0 = /^wnd-([a-z]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      if (kind === 'nrs') {
        if (id !== 'check' || S.check.nrsOk) return;
        S.drag = { mode: 'nrs', id: e.pointerId == null ? 1 : e.pointerId };
        sliderFromClient('nrs', e.clientX);
        try { e.preventDefault(); } catch (erN) {}
        return;
      }
      if (kind === 'w' || kind === 'h' || kind === 'd') {
        if (id !== 'assess' || !S.assess.ruler || S.assess[kind + 'Ok']) return;
        S.drag = { mode: 'dim', k: kind, id: e.pointerId == null ? 1 : e.pointerId };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erD) {}
        return;
      }
    }
    /* ── 문지름 구역 (상처 안→밖 세척·소독) ── */
    var scz = t.closest && t.closest('.wnd-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      if (sk === 'wound') {
        if (!S.clean.washed) { toast('먼저 멸균 생리식염수로 상처를 세척하세요', 'info'); return; }
        if (S.clean.swabs === 0) { toast('멸균 거즈 1을 상처(문지름 구역)로 끌어다 놓으세요', 'info'); return; }
        if ((S.clean.swabs === 1 && S.clean.swabDone) || S.clean.cleaned) {
          addErr('clean-reuse', '거즈 재사용 — 오염된 거즈를 다시 상처에 대면 무균 원칙 위반입니다. 거즈·면봉은 1회 1개만 사용하고 교체합니다 (−2)', 'clean-reuse', 2);
          return;
        }
        var uvS0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: 'wound', sr: uvS0 ? woundRadius(uvS0) : 0, inward: 0 };
        try { e.preventDefault(); } catch (erS) {}
        return;
      }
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
    if (S.drag && S.drag.mode === 'nrs') { sliderFromClient('nrs', e.clientX); return; }
    if (S.drag && S.drag.mode === 'dim') { sliderFromClient(S.drag.k, e.clientX); return; }
    if (S.drag && S.drag.mode === 'scrub') {
      var uvS = uvFromClient(e.clientX, e.clientY); if (!uvS) return;
      scrubWoundMove(uvS);
      return;
    }
    if (!S.drag || S.drag.mode !== 'ditem') return;
    var d = S.drag;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
    if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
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
    if (d.mode === 'nrs') { S.drag = null; nrsCheck(); return; }
    if (d.mode === 'dim') { S.drag = null; dimCheck(d.k); return; }
    if (d.mode === 'scrub') { S.drag = null; scrubEnd(); return; }
    if (d.mode === 'ditem') {
      var uv = uvFromClient(e.clientX, e.clientY);
      S.drag = null; ghostHide();
      M._supUntil = performance.now() + 240;
      if (d.moved && uv) dropDitem(uv, d.k);
      return;
    }
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'wnd-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'wnd-exitcover' || (tgtC.classList && tgtC.classList.contains('wnd-cover')))) return;
    }
    if (e.target && e.target.id === 'wnd-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#wnd-emr') && !e.target.closest("[data-act='wnd-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#wnd-emr') && !e.target.closest("[data-act='wnd-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.wnd-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else {
          var okN0 = S.items.filter(function (x) { return x.ok; }).length;
          if (S.prep.sel.length >= okN0) { toast('카트 선반이 가득 찼어요', 'info'); return; }
          S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick');
        }
        paintTray(); paintOverlay(); paintCta(); return;
      }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'wnd-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'wnd-exit-stay') { stayInSim(); return; }
    if (act === 'wnd-exit-leave') { exitToHome(); return; }
    if (act === 'wnd-count-skip') { skipCountdown(); return; }
    if (act === 'wnd-retry') { retry(); return; }
    if (act === 'wnd-exit') { exitToHome(); return; }
    if (act === 'wnd-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'set') openHyg('mid', mth);
      else if (id === 'finish') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'wnd-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'wnd-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'wnd-hyg-close') { closeHyg(); return; }
    if (act === 'wnd-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'wnd-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·통증/알레르기 사정 ── */
    if (act === 'wnd-ask') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'explain') toast('목적·절차·통증 설명 ✓ — 드레싱 교환의 목적과 절차 안내', 'ok');
      else if (ck === 'allergy') {
        if (S.tapeAllergy) toast('⚠ 접착제(테이프) 알레르기 병력 확인 — 발진·물집! 실리콘·비접착 드레싱으로 변경·보고', 'warn');
        else toast('알레르기 병력 없음 ✓ — 테이프(접착제)·요오드(포비돈) 확인', 'ok');
      } else if (ck === 'prevdress') toast('이전 드레싱 확인 ✓ — ' + prevDressDesc(), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-ev') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (!evRevealed()) return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      var et = evType();
      if (ek === evGood()) { S.check.evOk = true; fx('tap'); toast(et === 'tape' ? '실리콘·비접착 드레싱 변경·발진 보고 ✓' : '진통제 시점 확인·설명·통증 관리 ✓', 'ok'); }
      else {
        S.check.evOk = false;
        var emsg;
        if (et === 'tape') {
          if (ek === 'wide') emsg = '같은 테이프를 더 넓게 붙임 — 접착제 알레르기는 발진·물집을 악화시킵니다. 실리콘·비접착 드레싱으로 변경하고 보고합니다 (−2)';
          else if (ek === 'rub') emsg = '발진 부위를 문질러 지우고 그대로 붙임 — 자극과 피부 손상이 심해집니다. 실리콘·비접착 드레싱으로 변경·보고합니다 (−2)';
          else emsg = '발진 부위에 소독약을 부음 — 화학 자극이 커집니다. 접착제 알레르기는 실리콘·비접착 드레싱으로 변경·보고합니다 (−2)';
        } else {
          if (ek === 'force') emsg = '통증·거부 환자를 강제로 눌러 드레싱 교환 — 통증과 불안이 커집니다. 진통제 복용 시점 확인·부드럽게 적셔 떼는 설명·통증 관리가 먼저입니다 (−2)';
          else if (ek === 'med') emsg = '처방 없이 진통제를 두 배로 먹임 — 처방 없는 투약은 금지입니다. 처방된 진통제 시점을 확인하고 담당과 상의합니다 (−2)';
          else emsg = '통증이 심하다고 교환을 생략 — 삼출물 고임·감염 위험이 큽니다. 통증을 줄여 필요한 교환을 시행합니다 (−2)';
        }
        addErr('ev-wrong', emsg, 'ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      var cmiss = [];
      if (!S.check.askOk) cmiss.push('개방형 질문'); if (!S.check.wri) cmiss.push('입원팔찌↔처방 대조');
      if (!S.check.explain) cmiss.push('설명'); if (!S.check.nrsOk) cmiss.push('통증(NRS) 사정');
      if (!S.check.allergy) cmiss.push('알레르기 사정'); if (!S.check.prevdress) cmiss.push('이전 드레싱 확인');
      if (cmiss.length) { addErr('check-miss', '대상자 확인·사정 누락 — ' + cmiss.join(' · ') + ' (−2)', 'check-miss', 2); return; }
      if (evType() && !S.check.evOk) { addErr('check-ev', (evType() === 'tape' ? '접착제 알레르기 대응 누락 — 실리콘·비접착 드레싱으로 변경하고 보고해야 합니다' : '통증·거부 대응 누락 — 진통제 시점 확인·설명으로 통증을 줄이고 동의를 얻어야 합니다') + ' (−2)', 'check-ev', 2); return; }
      completeStep('손위생·대상자 확인·설명·사정 완료'); return;
    }
    /* ── 3/11 프라이버시·체위·방수포·청결 장갑 ── */
    if (act === 'wnd-pos') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k'); S.protect.pos = pk;
      if (pk === 'good') { S.protect.posOk = true; fx('tap'); toast('상처 부위 압력을 피한 편안한 체위 ✓', 'ok'); }
      else if (pk === 'press') { S.protect.posOk = false; addErr('pos-press', '상처가 침대에 닿는 자세 — 상처 부위 압력이 높아지면 욕창이 악화되고 통증이 심해집니다. 상처 부위 압력을 피한 편안한 체위로 돕습니다 (−2)', 'pos-press', 2); }
      else { S.protect.posOk = false; addErr('pos-curl', '상처 부위를 꾹 누르는 자세 — 상처 조직 손상과 통증을 키웁니다. 압력을 피한 편안한 체위로 돕습니다 (−2)', 'pos-curl', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-protect-done') {
      if (id !== 'protect') return;
      var pm = [];
      if (!S.protect.curtain) pm.push('프라이버시(커튼·스크린)'); if (!S.protect.posOk) pm.push('체위');
      if (!S.protect.pad) pm.push('방수포'); if (!S.protect.glove) pm.push('청결 장갑');
      if (pm.length) { addErr('protect-miss', '프라이버시·체위·방수포·청결 장갑 누락 — ' + pm.join(' · ') + ' (−2)', 'protect-miss', 2); return; }
      completeStep('프라이버시 보호·편안한 체위·방수포·청결 장갑 완료'); return;
    }
    /* ── 4/11 헌 드레싱 제거·청결 장갑 벗기 ── */
    if (act === 'wnd-rm-trap') {
      if (id !== 'remove') return;
      var rtk = el.getAttribute('data-k');
      if (rtk === 'bare') { S.remove.bare = true; addErr('remove-bare', '맨손으로 헌 드레싱 제거 — 맨손으로 떼면 감염 전파 위험이 큽니다. 청결 장갑을 착용하고 제거합니다 (−2)', 'remove-bare', 2); }
      else if (rtk === 'inward') addErr('dir-inward', '바깥→안쪽으로 밀어 떼기 — 오염된 표면을 상처 안으로 밀게 됩니다. 가장자리부터 안쪽→바깥쪽으로 말아 떼어냅니다 (−2)', 'dir-inward', 2);
      else addErr('dir-yank', '건조한 채 세게 잡아당겨 떼기 — 피부 손상·출혈·통증이 커집니다. (유착 시) 생리식염수로 적셔 부드럽게 제거합니다 (−2)', 'dir-yank', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-rm') {
      if (id !== 'remove') return;
      var rk = el.getAttribute('data-k');
      if (rk === 'fold' && S.remove.peeled && !S.remove.folded) {
        S.remove.folded = true; fx('tap'); toast('오염면이 위로 오게 안쪽으로 접기 ✓ — 이제 의료폐기물통에 폐기하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
    if (act === 'wnd-remove-done') {
      if (id !== 'remove') return;
      var rmm = [];
      if (!S.remove.moisten) rmm.push('적신 거즈로 적시기'); if (!S.remove.peeled) rmm.push('안쪽→바깥쪽 제거');
      if (!S.remove.folded) rmm.push('오염면 위로 접기'); if (!S.remove.discarded) rmm.push('의료폐기물통 폐기'); if (!S.remove.glovesOff) rmm.push('청결 장갑 벗기');
      if (rmm.length) { addErr('remove-miss', '헌 드레싱 제거·청결 장갑 벗기 누락 — ' + rmm.join(' · ') + ' (−2)', 'remove-miss', 2); return; }
      completeStep('헌 드레싱 제거·청결 장갑 벗기 완료'); return;
    }
    /* ── 5/11 상처·욕창 사정 ── */
    if (act === 'wnd-as-stage') {
      if (id !== 'assess') return;
      if (!S.assess.ruler) { toast('먼저 측정 자로 상처를 측정하세요', 'info'); return; }
      var stk = el.getAttribute('data-k'); S.assess.stage = stk;
      if (stk === S.stage) { S.assess.stageOk = true; fx('tap'); toast('욕창 단계 ' + S.stage + ' ✓', 'ok'); }
      else {
        S.assess.stageOk = false;
        addErr('stage-wrong', '욕창 단계 판정 오류 — 상처 바닥과 깊이(피부 손실 범위)를 기준으로 다시 판정합니다. ' + (stk === '미분류' ? '괴사·부육이 덮어 단계를 판정할 수 없을 때만 미분류입니다' : (stk === '해당 없음' ? '이 상처는 욕창입니다 — 절개창·외상·화상만 해당 없음입니다' : '근육·뼈 노출은 4기, 피하조직 노출은 3기, 부분층은 2기입니다')) + ' (−2)', 'stage-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-opt') {
      if (id !== 'assess') return;
      if (!S.assess.ruler) { toast('먼저 측정 자로 상처를 측정하세요', 'info'); return; }
      var g = el.getAttribute('data-g'), fk2 = el.getAttribute('data-k');
      var truth = g === 'amt' ? S.exAmt : (g === 'col' ? S.exCol : S[g]);
      var names = { amt: '삼출물 양', col: '삼출물 색', odor: '삼출물 냄새', tissue: '조직 상태', surround: '주변 피부' };
      S.assess[g] = fk2;
      if (fk2 === truth) { S.assess[g + 'Ok'] = true; fx('tap'); toast(names[g] + ' ✓', 'ok'); }
      else { S.assess[g + 'Ok'] = false; addErr('as-' + g + '-wrong', names[g] + ' 사정 오류 — 상처를 다시 관찰해 정확히 사정·기록합니다 (−2)', 'as-' + g + '-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-report') {
      if (id !== 'assess' || !S.infection) return;
      S.assess.reported = true; S.times.reported = hhmmNow(); fx('ok');
      toast('감염 징후 담당 의사에게 즉시 보고 ✓ — 배양·항생제·처방 변경 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-trap') {
      if (id !== 'assess' || !S.infection) return;
      addErr('assess-noreport', '감염 징후 미보고 — 농성 삼출·악취·발적·열감·압통은 욕창 감염 징후입니다. 보고 없이 덮으면 패혈증으로 진행할 수 있습니다. 담당 의사에게 즉시 보고합니다 (−2)', 'assess-noreport', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-done') {
      if (id !== 'assess') return;
      var a0 = S.assess;
      if (!a0.ruler) { addErr('as-ruler', '상처 측정 누락 — 상처 측정 자(cm)로 가로·세로·깊이를 측정해야 합니다 (−2)', 'as-ruler', 2); return; }
      if (!a0.wOk) { addErr('as-size-w', '상처 크기(가로) 측정 오류/누락 — 측정 자로 가로를 측정해 슬라이더를 맞추고 기록해야 합니다 (−2)', 'as-size-w-' + a0.w, 2); return; }
      if (!a0.hOk) { addErr('as-size-h', '상처 크기(세로) 측정 오류/누락 — 측정 자로 세로를 측정해 슬라이더를 맞추고 기록해야 합니다 (−2)', 'as-size-h-' + a0.h, 2); return; }
      if (!a0.dOk) { addErr('as-size-d', '상처 깊이 측정 오류/누락 — 상처 깊이를 측정해 슬라이더를 맞추고 기록해야 합니다 (−2)', 'as-size-d-' + a0.d, 2); return; }
      if (!a0.stageOk) { addErr('as-stage-miss', a0.stage ? '욕창 단계 판정 오류 — 다시 판정해야 합니다 (−2)' : '욕창 단계 사정 누락 — 1~4기/미분류/해당 없음을 판정해야 합니다 (−2)', 'as-stage-miss', 2); return; }
      if (!a0.amtOk) { addErr('as-amt-miss', a0.amt ? '삼출물 양 사정 오류 — 다시 사정해야 합니다 (−2)' : '삼출물 양 사정 누락 — 삼출물 양을 사정해야 합니다 (−2)', 'as-amt-miss', 2); return; }
      if (!a0.colOk) { addErr('as-col-miss', a0.col ? '삼출물 색 사정 오류 — 다시 사정해야 합니다 (−2)' : '삼출물 색 사정 누락 — 장액성/장액혈성/농성을 사정해야 합니다 (−2)', 'as-col-miss', 2); return; }
      if (!a0.odorOk) { addErr('as-odor-miss', a0.odor ? '삼출물 냄새 사정 오류 — 다시 사정해야 합니다 (−2)' : '삼출물 냄새 사정 누락 — 냄새 없음/악취를 사정해야 합니다 (−2)', 'as-odor-miss', 2); return; }
      if (!a0.tissueOk) { addErr('as-tissue-miss', a0.tissue ? '조직 상태 사정 오류 — 다시 사정해야 합니다 (−2)' : '조직 상태 사정 누락 — 상처 바닥 조직을 사정해야 합니다 (−2)', 'as-tissue-miss', 2); return; }
      if (!a0.surroundOk) { addErr('as-surround-miss', a0.surround ? '주변 피부 사정 오류 — 다시 사정해야 합니다 (−2)' : '주변 피부 사정 누락 — 발적·열감·압통을 사정해야 합니다 (−2)', 'as-surround-miss', 2); return; }
      if (S.infection && !a0.reported) { addErr('as-noreport', '감염 징후 미보고 — 악취·농성·발적·열감·압통을 담당 의사에게 즉시 보고해야 합니다 (−2)', 'as-noreport', 2); return; }
      completeStep('상처·욕창 사정 완료'); return;
    }
    /* ── 6/11 손위생 후 멸균 세트 개봉·멸균 장갑·붓기 ── */
    if (act === 'wnd-set-trap') {
      if (id !== 'set') return;
      S.set.touch = true;
      addErr('set-touch', '멸균 영역 외부 터치 — 멸균 드레싱 세트 가장자리 2.5cm 안쪽은 멸균 영역입니다. 손으로 만지면 오염됩니다. 가장자리 바깥만 잡고 멸균 장갑으로 다룹니다 (−2)', 'set-touch', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-set-done') {
      if (id !== 'set') return;
      if (S.hygList.mid.count < 1) { addErr('set-hyg', '손위생 누락 — 멸균 세트를 열기 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'set-hyg', 2); return; }
      var sm = [];
      if (!S.set.opened) sm.push('세트 덮개 개봉'); if (!S.set.glove) sm.push('멸균 장갑'); if (!S.set.saline) sm.push('생리식염수 붓기'); if (!S.set.anti) sm.push('소독액 붓기');
      if (sm.length) { addErr('set-miss', '멸균 세트·장갑·붓기 누락 — ' + sm.join(' · ') + ' (−2)', 'set-miss', 2); return; }
      completeStep('손위생 후 멸균 세트 개봉·멸균 장갑·생리식염수/소독액 붓기 완료'); return;
    }
    /* ── 7/11 상처 세척·소독 ── */
    if (act === 'wnd-clean-trap') {
      if (id !== 'clean') return;
      addErr('clean-alcohol', '알코올을 개방 상처에 직접 사용 — 알코올은 육아조직·상피 세포에 독성이 있어 치유를 늦추고 통증을 유발합니다. 생리식염수로 세척하고 소독은 멸균 소독액을 사용합니다 (−2)', 'clean-alcohol', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-clean-done') {
      if (id !== 'clean') return;
      var clm = [];
      if (!S.clean.washed) clm.push('생리식염수 세척');
      if (!(S.clean.swabs >= 1 && (S.clean.swabDone || S.clean.cleaned))) clm.push('거즈 1 안→밖 문지름');
      if (!S.clean.cleaned) clm.push('새 거즈 2 교체·바깥 문지름');
      if (!S.clean.discarded) clm.push('사용한 거즈 폐기');
      if (clm.length) { addErr('clean-miss', '상처 세척·소독 누락 — ' + clm.join(' · ') + ' (−2)', 'clean-miss', 2); return; }
      completeStep('상처 세척·소독 완료'); return;
    }
    /* ── 8/11 주변 피부 건조·드레싱 종류 선택 ── */
    if (act === 'wnd-dress-pick') {
      if (id !== 'dress') return;
      var dpk = el.getAttribute('data-k'); S.dress.pick = dpk;
      if (dpk === S.dressing) { S.dress.pickOk = true; fx('tap'); toast(DRESS_LABEL[dpk] + ' 선택 ✓ — 삼출물 양·욕창 단계에 맞는 드레싱', 'ok'); }
      else {
        S.dress.pickOk = false;
        addErr('dress-wrong', '부적합 드레싱 — ' + DRESS_LABEL[dpk] + '은(는) 이 상처(삼출물 ' + S.exAmtLabel + '·' + S.exColLabel + ', ' + S.stage + (S.tapeAllergy ? ', 접착제 알레르기' : '') + ')에 맞지 않습니다. 삼출물 양·욕창 단계·알레르기에 맞는 드레싱을 고릅니다 (−2)', 'dress-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-dress-done') {
      if (id !== 'dress') return;
      if (!S.dress.dry) { addErr('dress-dry-miss', '주변 피부 건조 누락 — 마른 멸균 거즈로 주변 피부를 톡톡 두드려 건조시켜야 합니다 (−2)', 'dress-dry-miss', 2); return; }
      if (!S.dress.pickOk) {
        if (S.dress.pick) addErr('dress-pick-miss', '부적합 드레싱 선택 — 삼출물 양·욕창 단계·알레르기에 맞는 드레싱을 골라야 합니다 (−2)', 'dress-pick-miss', 2);
        else addErr('dress-pick-none', '드레싱 종류 선택 누락 — 삼출물 양·욕창 단계에 맞는 드레싱을 골라야 합니다 (−2)', 'dress-pick-none', 2);
        return;
      }
      completeStep('피부 건조·드레싱 선택 완료 (' + S.dressLabel + ')'); return;
    }
    /* ── 9/11 드레싱 적용·고정·교체 일시·서명 ── */
    if (act === 'wnd-apply-trap') {
      if (id !== 'apply') return;
      S.apply.woundTouch = true;
      addErr('apply-touch', '상처 면 손 접촉 — 드레싱을 만지던 장갑으로 상처 면을 직접 만지면 오염·조직 손상 위험이 있습니다. 상처 면은 멸균 겸자·새 멸균 장갑으로만 다룹니다 (−2)', 'apply-touch', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-apply-done') {
      if (id !== 'apply') return;
      var apm = [];
      if (!S.apply.placed) apm.push('드레싱 부착'); if (S.apply.tape < TAPE_NEED) apm.push('방수 테이프 4곳 고정 (' + S.apply.tape + '/' + TAPE_NEED + ')'); if (!S.apply.label) apm.push('교체 일시·서명 라벨');
      if (apm.length) { addErr('apply-miss', '드레싱 적용·고정 누락 — ' + apm.join(' · ') + ' (−2)', 'apply-miss', 2); return; }
      completeStep('드레싱 적용·고정·교체 일시·서명 완료'); return;
    }
    /* ── 10/11 폐기물 분리배출·체위 변경 교육·마무리 손위생 ── */
    if (act === 'wnd-fin-trap') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '오염 거즈 일반 쓰레기통 오분리 — 오염 거즈·헌 드레싱은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-fin') {
      if (id !== 'finish') return;
      var fk = el.getAttribute('data-k');
      if (S.finish[fk]) return;
      S.finish[fk] = true; fx('tap');
      toast(fk === 'edu' ? '2시간마다 체위 변경·압력 완화 교육 ✓' : '상처 보호·드레싱 임의 제거 금지 교육 · 통증 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'wnd-finish-done') {
      if (id !== 'finish') return;
      var fm = [];
      if (!S.finish.waste) fm.push('오염 거즈·헌 드레싱 폐기'); if (!S.finish.tidy) fm.push('사용한 물품 폐기');
      if (!S.finish.turn) fm.push('체위 변경·압력 분산 베개'); if (!S.finish.edu) fm.push('2시간마다 체위 변경·압력 완화 교육');
      if (!S.finish.guard) fm.push('상처 보호·통증 확인 교육'); if (S.hygList.fin.count < 1) fm.push('마무리 손위생');
      if (fm.length) { addErr('finish-miss', '폐기·교육·마무리 누락 — ' + fm.join(' · ') + ' (−2)', 'finish-miss', 2); return; }
      completeStep('폐기물 분리배출·체위 변경 교육·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'wnd-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'wnd-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'wnd-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.wnd-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.wnd-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'wnd-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.wnd-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.wnd-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'wnd-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function prevDressDesc() {
    if (S.infection) return '이전 드레싱 삼출 많음·악취·주변 발적 있음(감염 의심)';
    if (S.tapeAllergy) return '이전 테이프 부착 부위 발진·물집(접착제 알레르기)';
    if (S.refuse) return '지난 교환 시 통증 심해 거부함 · 진통제 복용 시점 확인';
    return '이전 교환일 어제 · 삼출 소량·발적 없음';
  }

  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'band' || S.check.wri) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (inZone(uv.u, uv.v, POS.rxZone)) { S.check.wri = true; fx('drop'); toast('입원팔찌 ↔ 처방 대조 ✓ — 성명·등록번호 일치 (' + S.patient.name + ' · ' + S.patient.regNo + ')', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('처방 대조 구역(점선)으로 입원팔찌를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'protect') {
      var p = S.protect;
      if (k === 'curtain') {
        if (p.curtain) return;
        if (!inZone(uv.u, uv.v, POS.curtainZone)) { toast('커튼·스크린은 대상자(점선 구역)로 끌어다 프라이버시를 보호하세요', 'info'); return; }
        p.curtain = true; fx('drop'); toast('커튼·스크린으로 프라이버시 보호 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'pad') {
        if (p.pad) return;
        if (!p.curtain) { toast('먼저 커튼·스크린으로 프라이버시를 보호하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.padZone)) { toast('방수포는 상처 부위 아래(점선 구역)로 끌어다 까세요', 'info'); return; }
        p.pad = true; fx('drop'); toast('방수포 깔기 ✓ — 상처 부위 아래 방수포', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'cleangloves') {
        if (p.glove) return;
        if (!p.pad) { toast('먼저 상처 아래에 방수포를 까세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.gloveZone)) { toast('청결 장갑은 간호사 손(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        p.glove = true; fx('drop'); toast('청결 장갑 착용 ✓ — 헌 드레싱 제거 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'remove') {
      var rm = S.remove;
      if (k === 'moistgauze') {
        if (rm.moisten) return;
        if (!inZone(uv.u, uv.v, POS.woundZone)) { toast('헌 드레싱 위(점선 구역)로 적신 거즈를 끌어다 부드럽게 적시세요', 'info'); return; }
        rm.moisten = true; fx('drop'); toast('멸균 생리식염수로 적시기 ✓ — 부드럽게 제거 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'olddress') {
        if (rm.peeled) return;
        if (!rm.moisten) { toast('먼저 적신 거즈로 헌 드레싱을 부드럽게 적시세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.peelZone)) { toast('헌 드레싱을 가장자리부터 상처 안쪽→바깥쪽·수평으로 천천히(점선 구역) 떼어내세요', 'info'); return; }
        rm.peeled = true; fx('drop'); toast('헌 드레싱 제거 ✓ — 안쪽→바깥쪽·피부와 수평으로 천천히', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'foldeddress') {
        if (rm.discarded) return;
        if (!rm.folded) { toast('먼저 오염면이 위로 오게 안쪽으로 접으세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.wasteZone)) { toast('접은 헌 드레싱은 의료폐기물통(점선 구역)으로 끌어다 폐기하세요', 'info'); return; }
        rm.discarded = true; fx('drop'); toast('헌 드레싱 의료폐기물통 폐기 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'gloveoff') {
        if (rm.glovesOff) return;
        if (!rm.discarded) return;
        if (!inZone(uv.u, uv.v, POS.wasteZone)) { toast('청결 장갑은 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        rm.glovesOff = true; fx('drop'); toast('청결 장갑 벗어 폐기 ✓ — 바깥→안쪽으로 말아 벗기', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'assess') {
      var a = S.assess;
      if (k === 'ruler') {
        if (a.ruler) return;
        if (!inZone(uv.u, uv.v, POS.asWound)) { toast('측정 자를 상처(점선 구역)로 끌어다 대세요', 'info'); return; }
        a.ruler = true; fx('drop'); toast('상처 측정 자 ✓ — 이제 가로·세로·깊이를 슬라이더로 맞추세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'set') {
      var se = S.set;
      if (k === 'setflap') {
        if (se.opened) return;
        if (S.hygList.mid.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.flapZone)) { toast('가장자리 2.5cm 바깥만 잡고 덮개를 바깥쪽(점선 구역)으로 펼치세요', 'info'); return; }
        se.opened = true; fx('drop'); toast('멸균 드레싱 세트 개봉 ✓ — 가장자리 2.5cm 바깥만 잡음', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'sgloves') {
        if (se.glove) return;
        if (!se.opened) { toast('먼저 세트 덮개를 무균적으로 펼치세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.handZone)) { toast('멸균 장갑은 간호사 양손(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        se.glove = true; fx('drop'); toast('멸균 장갑 착용 ✓ — 새 멸균 장갑', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'salitem') {
        if (se.saline) return;
        if (!se.glove) { toast('먼저 멸균 장갑을 착용하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.salineZone)) { toast('생리식염수는 멸균 트레이(점선 구역)로 끌어다 붓습니다', 'info'); return; }
        se.saline = true; fx('drop'); toast('멸균 생리식염수 붓기 ✓ — 세척액 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'antiitem') {
        if (se.anti) return;
        if (!se.saline) { toast('먼저 멸균 생리식염수를 트레이에 붓고 소독액을 붓습니다', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.antiZone)) { toast('소독액은 컵(점선 구역)으로 끌어다 붓습니다', 'info'); return; }
        se.anti = true; fx('drop'); toast('소독액 붓기 ✓ — 주변 소독 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'clean') {
      var cl = S.clean;
      if (k === 'salineitem') {
        if (cl.washed) return;
        if (!inZone(uv.u, uv.v, POS.clWound)) { toast('상처(점선 구역)로 멸균 생리식염수를 끌어다 세척하세요', 'info'); return; }
        cl.washed = true; fx('drop'); toast('멸균 생리식염수 세척 ✓ — 이제 멸균 거즈로 안→밖 닦기', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'gauze1') {
        if (cl.swabs !== 0) return;
        if (!cl.washed) { toast('먼저 멸균 생리식염수로 세척하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.clWound)) { toast('멸균 거즈 1을 상처(점선 구역)로 끌어다 놓으세요', 'info'); return; }
        cl.swabs = 1; cl.scrubProg = 0; cl.swabDone = false; fx('drop'); toast('멸균 거즈 1 ✓ — 상처 안쪽에서 바깥쪽으로 문지르세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'gauze2') {
        if (!(cl.swabs === 1 && cl.swabDone)) { if (cl.swabs === 1) toast('거즈 1로 먼저 상처 안쪽→바깥쪽으로 문지르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.clWound)) { toast('새 거즈 2를 상처(문지름 구역)로 끌어다 놓으세요', 'info'); return; }
        cl.swabs = 2; cl.scrubProg = 0; cl.swabDone = false; fx('drop'); toast('새 멸균 거즈 2 교체 ✓ — 가장자리·주변까지 안쪽→바깥쪽으로 다시 문지르세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'usedgauze') {
        if (cl.discarded) return;
        if (!cl.cleaned) return;
        if (!inZone(uv.u, uv.v, POS.clWasteZone)) { toast('사용한 거즈는 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        cl.discarded = true; fx('drop'); toast('사용한 거즈 의료폐기물통 폐기 ✓ — 다시 상처에 대지 않음', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'dress') {
      var dr = S.dress;
      if (k === 'drygauze') {
        if (dr.dry) return;
        if (!inZone(uv.u, uv.v, POS.dryZone)) { toast('상처 주변(점선 구역)으로 마른 거즈를 끌어다 톡톡 두드려 건조하세요', 'info'); return; }
        dr.dry = true; fx('drop'); toast('마른 거즈로 주변 피부 톡톡 건조 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'apply') {
      var ap = S.apply;
      if (k === 'dressitem') {
        if (ap.placed) return;
        if (!inZone(uv.u, uv.v, POS.apWound)) { toast('드레싱은 상처 부위(점선 구역)로 끌어다 2~3cm 여유·주름 없이 밀착하세요', 'info'); return; }
        ap.placed = true; fx('drop'); toast(DRESS_LABEL[S.dressing] + ' 부착 ✓ — 2~3cm 여유·주름 없이 밀착', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'tapeitem') {
        if (!ap.placed || ap.tape >= TAPE_NEED) return;
        if (!inZone(uv.u, uv.v, POS.apWound)) { toast('방수 테이프는 드레싱 가장자리(점선 구역)로 끌어다 고정하세요', 'info'); return; }
        ap.tape += 1; fx('drop');
        if (ap.tape >= TAPE_NEED) { ap.tapeDone = true; toast('방수 테이프 4곳 고정 완료 ✓ — 장력 없이! 이제 교체 일시·서명 라벨', 'ok'); }
        else toast('방수 테이프 고정 ' + ap.tape + '/' + TAPE_NEED + ' ✓', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'labelitem') {
        if (ap.label) return;
        if (ap.tape < TAPE_NEED) { toast('먼저 방수 테이프로 4곳을 고정하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.labelZone)) { toast('교체 날짜·시간·서명 라벨을 드레싱 위(점선 구역)로 끌어다 기재하세요', 'info'); return; }
        ap.label = true; fx('snap'); toast('교체 날짜·시간·서명 기재 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'finish') {
      var fi = S.finish;
      if (k === 'wastegauze') {
        if (fi.waste) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('오염 거즈·헌 드레싱은 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        fi.waste = true; fx('drop'); toast('오염 거즈·헌 드레싱 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'wastekit') {
        if (fi.tidy) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('사용한 물품은 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요', 'info'); return; }
        fi.tidy = true; fx('drop'); toast('사용한 물품 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'pillow') {
        if (fi.turn) return;
        if (!inZone(uv.u, uv.v, POS.pillowZone)) { toast('압력 분산 베개를 체위 변경 구역(점선)으로 끌어다 넣으세요', 'info'); return; }
        fi.turn = true; fx('drop'); toast('체위 변경·압력 분산 베개 적용 ✓ — 2시간마다 체위 변경!', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function hygSum() {
    var hl = S.hygList;
    return { main: hl.main.count, mid: hl.mid.count, fin: hl.fin.count };
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, pt = S.protect, rm = S.remove, a = S.assess, se = S.set, cl = S.clean, dr = S.dress, ap = S.apply, fi = S.finish;
    return {
      engine: 'wndsim2', version: VERSION, id: 23, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      loc: S.loc, locLabel: S.locLabel, stage: S.stage, stageLabel: S.stageLabel, w: S.w, h: S.h, d: S.d,
      exAmt: S.exAmt, exAmtLabel: S.exAmtLabel, exCol: S.exCol, exColLabel: S.exColLabel, odor: S.odor, odorLabel: S.odorLabel,
      tissue: S.tissue, tissueLabel: S.tissueLabel, surround: S.surround, surroundLabel: S.surroundLabel,
      infection: !!S.infection, dressing: S.dressing, dressLabel: S.dressLabel,
      pain: !!S.pain, tapeAllergy: !!S.tapeAllergy, refuse: !!S.refuse, peds: !!S.peds, fever: !!S.fever, evType: evType(), nrsTarget: S.nrsTarget,
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, key: S._hygKey || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: !!c.wri, explain: !!c.explain, allergy: !!c.allergy, prevdress: !!c.prevdress, nrs: c.nrs, nrsSet: !!c.nrsSet, nrsOk: !!c.nrsOk, ev: c.ev, evOk: !!c.evOk, evType: evType(), evRevealed: evRevealed(), ready: checkReady() },
      protect: { curtain: !!pt.curtain, pos: pt.pos, posOk: !!pt.posOk, pad: !!pt.pad, glove: !!pt.glove, ready: protectReady() },
      remove: { moisten: !!rm.moisten, peeled: !!rm.peeled, folded: !!rm.folded, discarded: !!rm.discarded, glovesOff: !!rm.glovesOff, bare: !!rm.bare, ready: removeReady() },
      assess: { ruler: !!a.ruler, w: Number(a.w), h: Number(a.h), d: Number(a.d), wSet: !!a.wSet, hSet: !!a.hSet, dSet: !!a.dSet, wOk: !!a.wOk, hOk: !!a.hOk, dOk: !!a.dOk, stage: a.stage, stageOk: !!a.stageOk, amt: a.amt, amtOk: !!a.amtOk, col: a.col, colOk: !!a.colOk, odor: a.odor, odorOk: !!a.odorOk, tissue: a.tissue, tissueOk: !!a.tissueOk, surround: a.surround, surroundOk: !!a.surroundOk, reported: !!a.reported, ready: assessReady() },
      set: { opened: !!se.opened, glove: !!se.glove, saline: !!se.saline, anti: !!se.anti, touch: !!se.touch, ready: setReady() },
      clean: { washed: !!cl.washed, swabs: cl.swabs, scrubProg: Math.round((cl.scrubProg || 0) * 1000) / 1000, swabDone: !!cl.swabDone, cleaned: !!cl.cleaned, discarded: !!cl.discarded, ready: cleanReady() },
      dress: { dry: !!dr.dry, pick: dr.pick, pickOk: !!dr.pickOk, correct: S.dressing, correctLabel: S.dressLabel, ready: dressReady() },
      apply: { placed: !!ap.placed, tape: ap.tape, tapeDone: !!ap.tapeDone, label: !!ap.label, woundTouch: !!ap.woundTouch, ready: applyReady() },
      finish: { waste: !!fi.waste, tidy: !!fi.tidy, turn: !!fi.turn, edu: !!fi.edu, guard: !!fi.guard, trash: !!fi.trash, fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { ask: 'open', askOk: true, wri: true, explain: true, allergy: true, prevdress: true, nrs: S.nrsTarget, nrsSet: true, nrsOk: true, ev: evType() ? evGood() : '', evOk: !!evType() }; }
  function protectFull() { return { curtain: true, pos: 'good', posOk: true, pad: true, glove: true }; }
  function removeFull() { return { moisten: true, peeled: true, folded: true, discarded: true, glovesOff: true, bare: false }; }
  function assessFull() { return { ruler: true, w: S.w, h: S.h, d: S.d, wSet: true, hSet: true, dSet: true, wOk: true, hOk: true, dOk: true, stage: S.stage, stageOk: true, amt: S.exAmt, amtOk: true, col: S.exCol, colOk: true, odor: S.odor, odorOk: true, tissue: S.tissue, tissueOk: true, surround: S.surround, surroundOk: true, reported: !!S.infection }; }
  function setFull() { return { opened: true, glove: true, saline: true, anti: true, touch: false }; }
  function cleanFull() { return { washed: true, swabs: 2, scrubProg: SWAB_NEED, swabDone: false, cleaned: true, discarded: true }; }
  function dressFull() { return { dry: true, pick: S.dressing, pickOk: true }; }
  function applyFull() { return { placed: true, tape: TAPE_NEED, tapeDone: true, label: true, woundTouch: false }; }
  function finishFull() { return { waste: true, tidy: true, turn: true, edu: true, guard: true, trash: false }; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null;
    S.hygList = newHygList();
    S.check = newCheck(); S.protect = newProtect(); S.remove = newRemove(); S.assess = newAssess(); S.set = newSet(); S.clean = newClean(); S.dress = newDress(); S.apply = newApply(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.hygList.main.count = Math.max(1, S.hygList.main.count); S.check = checkFull(); }
    if (i >= 3) S.protect = protectFull();
    if (i >= 4) S.remove = removeFull();
    if (i >= 5) { S.assess = assessFull(); if (!S.times.measured) S.times.measured = hhmmNow(); if (S.infection && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 6) { S.hygList.mid.count = Math.max(1, S.hygList.mid.count); S.set = setFull(); }
    if (i >= 7) S.clean = cleanFull();
    if (i >= 8) S.dress = dressFull();
    if (i >= 9) S.apply = applyFull();
    if (i >= 10) { S.finish = finishFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); }
    paintAll();
  }

  window.NS_WNDSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 23; } catch (e) { return false; }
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.mid.count = Math.max(1, S.hygList.mid.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        S.check = checkFull(); S.protect = protectFull(); S.remove = removeFull(); S.assess = assessFull();
        S.set = setFull(); S.clean = cleanFull(); S.dress = dressFull(); S.apply = applyFull(); S.finish = finishFull();
        if (!S.times.measured) S.times.measured = hhmmNow();
        if (S.infection && !S.times.reported) S.times.reported = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
