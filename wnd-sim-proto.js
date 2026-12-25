/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.35.1 — 23번 무균 상처·욕창 드레싱 「2D 벡터 황금 엔진」(NS_WNDSIM)
   ─ 01~22번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 멸균 드레싱 세트(겸자·트레이)·멸균 장갑·청결 장갑·멸균 생리식염수·소독액(포비돈·클로르헥시딘)·멸균 거즈·면봉·하이드로콜로이드/폼 드레싱·방수 테이프·상처 측정 자(cm)·방수포·의료폐기물통·손소독제·간호기록지 + 함정: 수돗물·알코올(개방 상처 자극)·비멸균/개봉 방치 거즈, −2)
      → 2) 손위생(물과 비누 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명 & 통증(NRS)·진통제 시점·테이프/요오드 알레르기·이전 드레싱 상태 사정 (폐쇄형 질문 −2 · 접착제 알레르기·통증 거부 대응)
      → 3) 프라이버시 보호 · 편안한 체위 · 방수포 깔기 · 청결 장갑 착용
      → 4) 헌 드레싱 제거(안쪽→바깥쪽·털 나는 방향·피부와 수평 · 오염면 위로 접어 의료폐기물통 폐기) · 청결 장갑 벗기 (맨손 제거 −2 · 바깥→안쪽으로 밀어 떼기 −2)
      → 5) 상처·욕창 사정 — 가로×세로×깊이 cm · 욕창 단계(1~4기/미분류/해당 없음) · 삼출물 양/색/냄새 · 조직 상태(괴사·부육·육아·상피화·피하조직 노출·물집) · 주변 피부(발적·열감·압통) (감염 징후 시 즉시 보고 — 미보고 −2)
      → 6) 손위생 후 멸균 드레싱 세트 무균적 개봉(가장자리 2.5cm 바깥만 잡기) · 멸균 장갑 착용 · 생리식염수/소독액 붓기 (멸균 영역 외부 터치 −2)
      → 7) 상처 세척·소독 — 청결→오염(상처 안쪽/절개선→바깥쪽) · 거즈 1회 1개 교체 (오염→청결 −2 · 면봉/거즈 재사용 −2)
      → 8) 주변 피부 건조(마른 멸균 거즈로 톡톡) · 삼출물 양/욕창 단계에 맞는 드레싱 선택 (하이드로콜로이드·폼·알지네이트·투명필름·실리콘 — 부적합 드레싱 −2)
      → 9) 멸균 드레싱 적용(여유 2~3cm · 주름 없이 밀착) · 가장자리 방수 테이프 장력 없이 고정 · 교체 날짜·시간·서명 기재 (상처 면 손 접촉 −2)
      → 10) 폐기물 분리배출(오염 거즈 → 의료폐기물통! 일반 쓰레기통 −2) · 2시간마다 체위 변경·압력 완화 교육 · 마무리 손위생(6단계) (마무리 손위생 누락 −2)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·상처 부위/크기/욕창 단계·삼출물 양/색/냄새·조직 상태·소독/세척액·적용 드레싱·감염 보고·통증/대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .wnd-root 하위 스코프 격리 · html[data-wndsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.35.1';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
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
  var ASK_OPTS = [
    ['open', '“성함이 어떻게 되세요?”라고 개방형으로 물어 대상자 성명을 확인한다', '정답 — 개방형 질문'],
    ['closed', '“OOO 님이세요?”라고 폐쇄형으로 물어 확인한다', '함정 −2 (폐쇄형 질문)']
  ];
  var CHECK_ROWS = [
    ['band', '① 처방지와 입원팔찌·등록번호를 대조해 대상자를 확인한다'],
    ['explain', '② 드레싱 교환의 목적·절차를 설명하고 프라이버시를 보호한다'],
    ['pain', '③ 통증 정도(NRS)와 진통제 복용 시점을 사정한다'],
    ['allergy', '④ 테이프(접착제)·요오드(포비돈) 알레르기 병력을 사정한다'],
    ['prevdress', '⑤ 이전 드레싱 교환일·상처 상태(삼출·악취·발열)를 확인한다']
  ];
  /* 접착제(테이프) 알레르기 — STEP 2 분기 */
  var TAPE_OPTS = [
    ['alt', '접착제 알레르기 병력 확인 — 실리콘·비접착 드레싱으로 변경하고 발진 부위를 기록·보고한다', '정답 — 비접착 드레싱 변경·보고'],
    ['wide', '같은 테이프를 더 넓게 붙인다', '함정 −2 (알레르기 악화)'],
    ['rub', '발진 부위를 문질러 지우고 그대로 붙인다', '함정 −2 (자극·손상)'],
    ['pour', '발진 부위에 소독약을 붓는다', '함정 −2 (화학 자극)']
  ];
  /* 통증·교환 거부 — STEP 2 분기 */
  var REFUSE_OPTS = [
    ['explain', '교환 전 처방된 진통제 복용 시점을 확인하고, 부드럽게 적셔 떼는 방법을 설명해 통증·불안을 줄인 뒤 동의를 얻어 시행한다', '정답 — 진통제 시점 확인·설명·통증 관리'],
    ['force', '“참으세요”라고 말하고 강제로 누른 채 드레싱을 뗀다', '함정 −2 (통증·불안·거부)'],
    ['med', '처방 없이 진통제를 두 배로 먹인다', '함정 −2 (처방 없는 투약)'],
    ['skip', '“그럼 안 갈고 나중에 하세요”라고 하며 교환을 생략한다', '함정 −2 (감염·삼출 관리 누락)']
  ];
  var PROTECT_ROWS = [
    ['privacy', '① 커튼·스크린으로 프라이버시를 보호한다'],
    ['position', '② 편안한 체위를 취하게 하고 상처 부위 압력을 피한다'],
    ['towel', '③ 방수포를 상처 부위 아래에 깐다'],
    ['gloves', '④ 청결 장갑을 착용한다']
  ];
  var DIR_OPTS = [
    ['outer', '가장자리부터 잡아 상처 안쪽 → 바깥쪽으로, 털 나는 방향으로 피부와 수평하게 천천히 떼어낸다', '정답 — 안쪽→바깥쪽·수평·털 방향'],
    ['inward', '바깥쪽에서 상처 안쪽으로 밀어 떼어낸다', '함정 −2 (오염→상처)'],
    ['yank', '건조한 채 세게 잡아당겨 뗀다', '함정 −2 (피부 손상·통증)']
  ];
  var REMOVE_ROWS = [
    ['moisten', '① (유착 시) 멸균 생리식염수로 적셔 부드럽게 제거한다'],
    ['fold', '② 오염면이 위로 오게 안쪽으로 접어 폐기한다'],
    ['discard', '③ 헌 드레싱을 의료폐기물통에 버린다'],
    ['glovesOff', '④ 청결 장갑을 벗어 폐기한다']
  ];
  var SET_ROWS = [
    ['open', '① 멸균 드레싱 세트를 가장자리(2.5cm 바깥)를 잡아 무균적으로 펼친다'],
    ['gloves', '② 멸균 장갑을 착용한다'],
    ['pour', '③ 멸균 생리식염수·소독액을 멸균 트레이에 붓는다']
  ];
  var CLEAN_DIR_OPTS = [
    ['c2d', '상처 안쪽(절개선) → 바깥쪽 — 청결한 곳에서 오염된 곳으로 닦는다', '정답 — 청결→오염'],
    ['d2c', '주변 피부 → 상처 안쪽(바깥→안쪽)으로 닦는다', '함정 −2 (오염→청결)']
  ];
  var CLEAN_ROWS = [
    ['inner', '① 상처 안쪽(절개선)에서 바깥쪽으로 새 멸균 거즈로 닦는다'],
    ['swap', '② 거즈를 새것으로 교체한다 — 1회 1개만 사용'],
    ['outer', '③ 새 거즈로 상처 가장자리·주변 피부를 닦는다'],
    ['discard', '④ 사용한 거즈는 다시 상처에 대지 않고 바로 폐기한다']
  ];
  var APPLY_ROWS = [
    ['margin', '① 상처보다 사방 2~3cm 여유 있게 덮는다'],
    ['wrinkle', '② 상처 바닥에 밀착되도록 주름 없이 적용한다'],
    ['tape', '③ 가장자리를 방수 테이프로 장력 없이 고정한다'],
    ['label', '④ 교체 날짜·시간·서명을 기재한다']
  ];
  var FIN_ROWS = [
    ['waste', '① 오염 거즈·헌 드레싱을 의료폐기물(감염성) 폐기물통에 분리배출한다'],
    ['tidy', '② 사용한 물품을 정리하고 오염·청결 구역을 구분해 폐기한다'],
    ['turn', '③ 2시간마다 체위 변경·압력 완화(압력 재분산)를 교육한다'],
    ['guard', '④ 상처 보호·드레싱을 임의로 떼지 않도록 교육하고 통증을 확인한다']
  ];
  var RECORD_RESPS_UI = [
    '감염 징후(발적·열감·압통·농성·악취) 확인 시 담당 의사에게 즉시 보고 — 배양·항생제·처방 변경 확인',
    '접착제 알레르기 확인 — 실리콘·비접착 드레싱으로 변경·보고',
    '교환 중 통증을 확인하고 부드럽게 적셔 제거 — 진통제 복용 시점 확인',
    '상처 부위 통증·출혈·발적 없음 — 특이 반응 없음을 확인함',
    '드레싱 교환 절차에 협조적으로 응함'
  ];
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'tray': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="25" rx="6" ' + f('#eef5fb') + o + '/><rect x="10" y="16" width="28" height="17" rx="4" ' + f('#ffffff') + o + '/><path d="M14 24 L30 24" stroke="#3d7f78" stroke-width="3" stroke-linecap="round"/><path d="M29 24 L34 21 M29 24 L34 27" stroke="#3d7f78" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';
      case 'sgloves': return '<svg viewBox="0 0 48 48"><path d="M13 31 V17 a3 3 0 0 1 6 0 v5 V12 a3 3 0 0 1 6 0 v9 V11 a3 3 0 0 1 6 0 v12 V18 a3 3 0 0 1 6 0 v12 c0 9 -5 13 -12 13 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#9fd0f5') + o + '/><path d="M11 31 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/><rect x="13" y="39" width="22" height="5" rx="2.5" ' + f('#cfe5f8') + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="16" y="17" width="16" height="25" rx="5" ' + f('#eaf6ff') + o + '/><rect x="20" y="7" width="8" height="10" rx="2" ' + f('#ffffff') + o + '/><rect x="19" y="23" width="10" height="9" rx="2" ' + f('#d6ecfb') + o + '/><path d="M22 9 v6 M26 9 v6" stroke="#5ea8e8" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'antiseptic': return '<svg viewBox="0 0 48 48"><rect x="16" y="17" width="16" height="25" rx="5" ' + f('#f7dfb8') + o + '/><rect x="20" y="7" width="8" height="10" rx="2" ' + f('#ffffff') + o + '/><rect x="19" y="23" width="10" height="9" rx="2" ' + f('#ffffff') + o + '/><path d="M24 27 v3 M22.5 28.5 h3" stroke="#c9811f" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gauzeswab': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="22" height="20" rx="3" ' + f('#ffffff') + o + '/><path d="M12 16 h14 M12 21 h14 M12 26 h8" stroke="#b9d2e6" stroke-width="1.6"/><path d="M31 39 L40 16" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="41" cy="13" r="4" ' + f('#ffffff') + o + '/></svg>';
      case 'dressing': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="6" ' + f('#f3d9a8') + o + '/><rect x="16" y="18" width="16" height="14" rx="3" ' + f('#fff3dc') + o + '/><path d="M20 25 h8" stroke="#c9a15e" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" ' + f('#ffffff') + o + '/><circle cx="24" cy="24" r="6" ' + f('#dbe8f1') + o + '/><path d="M37 30 L44 38 L39 41 L33 33" ' + f('#ffffff') + o + '/><path d="M14 24 h6 M28 24 h6 M24 14 v4 M24 30 v4" stroke="#9fc1de" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'ruler': return '<svg viewBox="0 0 48 48"><rect x="5" y="16" width="38" height="16" rx="3" ' + f('#ffffff') + o + '/><path d="M12 16 v6 M18 16 v8 M24 16 v6 M30 16 v8 M36 16 v6" stroke="#2f79bf" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'pad': return '<svg viewBox="0 0 48 48"><path d="M8 14 L38 10 L42 34 L12 38 Z" ' + f('#bfe0f6') + o + '/><path d="M14 22 L36 19 M16 30 L34 28" stroke="#7fb4e0" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'biowaste': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="9" y="9" width="30" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M19 23 L29 33 M29 23 L19 33" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tap': return '<svg viewBox="0 0 48 48"><path d="M8 18 h22 v6 h-8 v6 h-6 v-6 h-8 z" ' + f('#cfe5f8') + o + '/><path d="M30 20 h8 v8" fill="none" ' + o + '/><path d="M23 32 c-3 4 -3 7 0 8 c3 -1 3 -4 0 -8 z" ' + f('#7fc4f0') + o + '/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'alcohol': return '<svg viewBox="0 0 48 48"><rect x="15" y="17" width="18" height="25" rx="5" ' + f('#e3f0fb') + o + '/><rect x="19" y="8" width="10" height="9" rx="2" ' + f('#ffffff') + o + '/><path d="M19 27 h10 M19 32 h10" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'opengauze': return '<svg viewBox="0 0 48 48"><rect x="9" y="11" width="26" height="24" rx="3" ' + f('#ffe9ee') + o + '/><path d="M13 17 h18 M13 23 h18 M13 29 h10" stroke="#c58a99" stroke-width="1.6"/><path d="M35 11 L44 20 L40 22 L33 16" ' + f('#ffffff') + o + '/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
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
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, pain: false, allergy: false, prevdress: false }, ev: '', evOk: false }; }
  function newProtect() { return { rows: { privacy: false, position: false, towel: false, gloves: false } }; }
  function newRemove() { return { dir: '', dirOk: false, rows: { moisten: false, fold: false, discard: false, glovesOff: false }, bare: false, inward: false }; }
  function newAssess() { return { w: false, h: false, d: false, stage: '', stageOk: false, amt: '', amtOk: false, col: '', colOk: false, odor: '', odorOk: false, tissue: '', tissueOk: false, surround: '', surroundOk: false, reported: false, dRisk: false }; }
  function newSet() { return { rows: { open: false, gloves: false, pour: false }, touchSterile: false }; }
  function newClean() { return { dir: '', dirOk: false, rows: { inner: false, swap: false, outer: false, discard: false }, reused: false }; }
  function newDress() { return { dry: false, pick: '', pickOk: false }; }
  function newApply() { return { rows: { margin: false, wrinkle: false, tape: false, label: false }, woundTouch: false }; }
  function newFinish() { return { rows: {}, trash: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function evType() { if (!S) return ''; if (S.tapeAllergy) return 'tape'; if (S.refuse) return 'refuse'; return ''; }
  function evOpts() { var k = evType(); return k === 'tape' ? TAPE_OPTS : (k === 'refuse' ? REFUSE_OPTS : []); }
  function evGood() { return evType() === 'tape' ? 'alt' : 'explain'; }
  function evTitle() {
    if (evType() === 'tape') return '접착제(테이프) 알레르기 — 대상자: “테이프 붙인 자리가 빨갛고 가려워요.”';
    if (evType() === 'refuse') return '통증·교환 거부 — 대상자: “드레싱 갈 때마다 너무 아파서 하기 싫어요…”;';
    return '';
  }
  function finRows() { return FIN_ROWS; }
  function assessReady() {
    if (!S) return false;
    var a = S.assess;
    return a.w && a.h && a.d && a.stageOk && a.amtOk && a.colOk && a.odorOk && a.tissueOk && a.surroundOk && (!S.infection || a.reported);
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
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), protect: newProtect(), remove: newRemove(), assess: newAssess(), set: newSet(), clean: newClean(), dress: newDress(), apply: newApply(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'wnd-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.wnd-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — wnd_*.webp + 카트)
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
        '<div class="wnd-ttl"><small>확장 임상 술기 23 · 무균 상처·욕창 드레싱</small><b>무균 상처·욕창 드레싱 · 상처 사정 · 무균 세정 · 드레싱 교환</b></div>' +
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
          '<div class="wnd-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="wnd-traytitle">필요한 물품</span></b><small id="wnd-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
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
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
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
      rc.innerHTML = '처방 · <i class="tp tp-tab">WND</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 수돗물·알코올(개방 상처 자극)·비멸균/개봉 방치 거즈는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 대상자 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 대상자 성명을 확인하세요.';
      if (evType() && !c.evOk) return evTitle() + ' 알맞게 응대하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '대상자 확인·설명·사정 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '손위생·대상자 확인·설명·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var pr2 = S.protect;
      var missPr = PROTECT_ROWS.filter(function (r) { return !pr2.rows[r[0]]; });
      if (missPr.length) return '프라이버시·체위·방수포·청결 장갑 ' + (PROTECT_ROWS.length - missPr.length) + '/' + PROTECT_ROWS.length + ' — ' + missPr[0][1].replace(/^[①②③④]\s*/, '');
      return '프라이버시·체위·방수포·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove;
      if (!rm.dirOk) return rm.dir ? '헌 드레싱 제거 방향이 올바르지 않습니다 — 안쪽→바깥쪽·털 나는 방향·피부와 수평! (−2)' : '① 헌 드레싱을 떼는 방향을 고르세요 — 안쪽→바깥쪽·수평·털 나는 방향!';
      var missRm = REMOVE_ROWS.filter(function (r) { return !rm.rows[r[0]]; });
      if (missRm.length) return '헌 드레싱 제거 ' + (REMOVE_ROWS.length - missRm.length) + '/' + REMOVE_ROWS.length + ' — ' + missRm[0][1].replace(/^[①②③④]\s*/, '');
      return '헌 드레싱 제거·청결 장갑 벗기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'assess') {
      var a = S.assess;
      if (!a.w || !a.h || !a.d) return '① 상처 측정 자(cm)로 가로×세로×깊이를 측정해 기록하세요 (' + (a.w ? 1 : 0) + (a.h ? 1 : 0) + (a.d ? 1 : 0) + '/3).';
      if (!a.stageOk) return a.stage ? '욕창 단계가 올바르지 않습니다 — 상처 바닥·깊이를 보고 다시 판정하세요 (−2).' : '② 욕창 단계를 판정하세요 — 1~4기 / 미분류 / 해당 없음(욕창 아님).';
      if (!a.amtOk) return a.amt ? '삼출물 양 사정이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '③ 삼출물 양을 사정하세요.';
      if (!a.colOk) return a.col ? '삼출물 색 사정이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '④ 삼출물 색을 사정하세요.';
      if (!a.odorOk) return a.odor ? '삼출물 냄새 사정이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '⑤ 삼출물 냄새를 사정하세요.';
      if (!a.tissueOk) return a.tissue ? '조직 상태 사정이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '⑥ 상처 바닥 조직 상태를 고르세요.';
      if (!a.surroundOk) return a.surround ? '주변 피부 사정이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '⑦ 주변 피부(발적·열감·압통)를 사정하세요.';
      if (S.infection && !a.reported) return '⚠ 감염 징후가 있습니다 — [담당 의사에게 즉시 보고]를 누르세요 (미보고 −2!).';
      return '상처·욕창 사정 완료' + (S.infection ? ' · 감염 징후 보고 ✓' : '') + ' — [확인 완료 →]를 누르세요.';
    }
    if (step === 'set') {
      if (S.hygList.mid.count < 1) return '① 물과 비누로 손위생(6단계)을 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      var st2 = S.set;
      var missSet = SET_ROWS.filter(function (r) { return !st2.rows[r[0]]; });
      if (missSet.length) return '멸균 세트 개봉·멸균 장갑·붓기 ' + (SET_ROWS.length - missSet.length) + '/' + SET_ROWS.length + ' — ' + missSet[0][1].replace(/^[①②③]\s*/, '');
      return '멸균 세트 개봉·멸균 장갑·생리식염수/소독액 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'clean') {
      var cl = S.clean;
      if (!cl.dirOk) return cl.dir ? '세척 방향이 올바르지 않습니다 — 상처 안쪽→바깥쪽(청결→오염)으로 닦아야 합니다 (−2).' : '① 세척·소독 방향을 고르세요 — 청결→오염(상처 안쪽/절개선→바깥쪽)!';
      var missCl = CLEAN_ROWS.filter(function (r) { return !cl.rows[r[0]]; });
      if (missCl.length) return '상처 세척·소독 ' + (CLEAN_ROWS.length - missCl.length) + '/' + CLEAN_ROWS.length + ' — ' + missCl[0][1].replace(/^[①②③④]\s*/, '');
      return '상처 세척·소독 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'dress') {
      var dr = S.dress;
      if (!dr.dry) return '① 마른 멸균 거즈로 주변 피부를 톡톡 두드려 건조시키세요.';
      if (!dr.pickOk) return dr.pick ? '부적합 드레싱 — 삼출물 양·욕창 단계·알레르기에 맞는 드레싱을 고르세요 (−2).' : '② 삼출물 양·욕창 단계에 맞는 드레싱 종류를 고르세요 (부적합 −2!).';
      return '피부 건조·드레싱 선택 완료 (' + S.dressLabel + ') — [확인 완료 →]를 누르세요.';
    }
    if (step === 'apply') {
      var ap = S.apply;
      var missAp = APPLY_ROWS.filter(function (r) { return !ap.rows[r[0]]; });
      if (missAp.length) return '드레싱 적용·고정 ' + (APPLY_ROWS.length - missAp.length) + '/' + APPLY_ROWS.length + ' — ' + missAp[0][1].replace(/^[①②③④]\s*/, '');
      return '드레싱 적용·고정·교체 일시·서명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      var missFr = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) return '폐기·교육 ' + (fr.length - missFr.length) + '/' + fr.length + ' — ' + missFr[0][1].replace(/^[①②③④]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '폐기물 분리배출·체위 변경 교육·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·상처 부위/크기/욕창 단계·삼출물 양/색/냄새·소독/세척액·적용 드레싱·감염 보고·통증/대상자 반응을 기록하세요.';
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
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="wnd-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="wnd-lrow' + (on ? ' on' : '') + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="wnd-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="wnd-card wnd-rxcard" id="wnd-rxcard">' +
      '<div class="t">📋 처방 · <span class="wnd-rxtp">WND</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var ev = evType();
    var h = rxCardHTML() +
      '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 설명 &amp; 사정</div>' +
      '<div class="wnd-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="wnd-okmark">✓ 완료</b>' : '<b class="wnd-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="wnd-vitsub" style="margin-top:3px;">② 대상자 확인 — 개방형 질문으로 성함을 묻고 입원팔찌·등록번호를 처방지와 대조합니다.</div>' +
      '<div class="wnd-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('wnd-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    if (ev) {
      h += '<div class="wnd-tuberes bad"><span>' + (ev === 'tape' ? '알레르기' : '통증·거부') + '</span><b>' + esc(evTitle()) + ' — 알맞게 응대하세요!</b></div>' +
        '<div class="wnd-optrow">' +
        evOpts().map(function (o) {
          var cls = c.ev === o[0] ? (c.evOk ? ' on' : ' bad') : '';
          return optbtn('wnd-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CHECK_ROWS.map(function (r) { return lrow('wnd-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="wnd-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.cc) + '</b></div>' +
      '<div class="wnd-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 통증(NRS)·진통제 복용 시점, 테이프·요오드 알레르기, 이전 드레싱 상태를 빠뜨리지 마세요.</div></div>';
    return h;
  }
  function protectCardHTML() {
    var p = S.protect;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-ptcard"><div class="t">🛏 프라이버시 · 편안한 체위 · 방수포 · 청결 장갑</div>' +
      '<div class="wnd-vitsub">드레싱 교환 전 대상자를 편안하게 준비합니다 — 순서대로 누르세요.</div>' +
      PROTECT_ROWS.map(function (r) { return lrow('wnd-protect-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="wnd-note">프라이버시 보호(커튼·스크린) · 편안한 체위 · 방수포 깔기 · 청결 장갑 착용 후 헌 드레싱을 제거합니다.</div></div>';
    return h;
  }
  function removeCardHTML() {
    var r = S.remove;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-rmcard"><div class="t">🩹 헌 드레싱 제거 · 청결 장갑 벗기</div>' +
      '<div class="wnd-vitsub">① 헌 드레싱을 떼는 방향을 고르세요 — <b>안쪽→바깥쪽 · 털 나는 방향 · 피부와 수평</b>!</div>' +
      '<div class="wnd-optrow wnd-row3">' +
      DIR_OPTS.map(function (o) {
        var cls = r.dir === o[0] ? (r.dirOk ? ' on' : ' bad') : '';
        return optbtn('wnd-dir-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      REMOVE_ROWS.map(function (row) { return lrow('wnd-remove-row', row[0], r.rows[row[0]], row[1]); }).join('') +
      '<button type="button" class="wnd-dangerbtn wnd-cardbtn" data-act="wnd-remove-bare">맨손으로 헌 드레싱을 뗀다</button>' +
      '<div class="wnd-note">맨손 제거 −2! · 바깥→안쪽으로 밀어 떼기 −2! · 오염면이 상처로 들어가지 않게 안쪽→바깥쪽으로 말아 떼고 오염면이 위로 오게 접어 의료폐기물통에 폐기합니다.</div></div>';
    return h;
  }
  function assessCardHTML() {
    var a = S.assess;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-ascard"><div class="t">🔍 상처·욕창 사정 (TIME)</div>' +
      '<div class="wnd-wdisp"><small>상처 측정 자(cm)</small><b id="wnd-size-val">' + (a.w ? fmtCm(S.w) : '—') + ' × ' + (a.h ? fmtCm(S.h) : '—') + ' × ' + (a.d ? fmtCm(S.d) : '—') + '<em> cm</em></b><span>가로 × 세로 × 깊이</span></div>' +
      '<div class="wnd-vitsub">① 상처 측정 자로 크기를 측정해 기록하세요.</div>' +
      lrow('wnd-as-size', 'w', a.w, '가로 ' + fmtCm(S.w) + ' cm') +
      lrow('wnd-as-size', 'h', a.h, '세로 ' + fmtCm(S.h) + ' cm') +
      lrow('wnd-as-size', 'd', a.d, '깊이 ' + fmtCm(S.d) + ' cm') +
      '<div class="wnd-vitsub" style="margin-top:3px;">② 욕창 단계를 판정하세요 — 1~4기 / 미분류 / 해당 없음.</div>' +
      '<div class="wnd-optrow wnd-row3">' +
      STAGE_OPTS.map(function (o) {
        var cls = a.stage === o[0] ? (a.stageOk ? ' on' : ' bad') : '';
        return optbtn('wnd-as-stage', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      '<div class="wnd-vitsub" style="margin-top:3px;">③ 삼출물 양</div>' +
      '<div class="wnd-optrow wnd-row4">' +
      EX_AMT_OPTS.map(function (o) {
        var cls = a.amt === o[0] ? (a.amtOk ? ' on' : ' bad') : '';
        return optbtn('wnd-as-amt', o[0], cls, esc(o[1]), '');
      }).join('') + '</div>' +
      '<div class="wnd-vitsub" style="margin-top:3px;">④ 삼출물 색</div>' +
      '<div class="wnd-optrow wnd-row3">' +
      EX_COL_OPTS.map(function (o) {
        var cls = a.col === o[0] ? (a.colOk ? ' on' : ' bad') : '';
        return optbtn('wnd-as-col', o[0], cls, esc(o[1]), '');
      }).join('') + '</div>' +
      '<div class="wnd-vitsub" style="margin-top:3px;">⑤ 삼출물 냄새</div>' +
      '<div class="wnd-optrow wnd-row2">' +
      ODOR_OPTS.map(function (o) {
        var cls = a.odor === o[0] ? (a.odorOk ? ' on' : ' bad') : '';
        return optbtn('wnd-as-odor', o[0], cls, esc(o[1]), '');
      }).join('') + '</div>' +
      '<div class="wnd-vitsub" style="margin-top:3px;">⑥ 상처 바닥 조직 상태</div>' +
      '<div class="wnd-optrow wnd-row3">' +
      TISSUE_OPTS.map(function (o) {
        var cls = a.tissue === o[0] ? (a.tissueOk ? ' on' : ' bad') : '';
        return optbtn('wnd-as-tissue', o[0], cls, esc(o[1]), '');
      }).join('') + '</div>' +
      '<div class="wnd-vitsub" style="margin-top:3px;">⑦ 주변 피부(발적·열감·압통)</div>' +
      '<div class="wnd-optrow wnd-row2">' +
      SURROUND_OPTS.map(function (o) {
        var cls = a.surround === o[0] ? (a.surroundOk ? ' on' : ' bad') : '';
        return optbtn('wnd-as-surround', o[0], cls, esc(o[1]), '');
      }).join('') + '</div>';
    if (S.infection) {
      h += '<div class="wnd-tuberes bad"><span>감염 징후</span><b>악취·농성·발적·열감·압통' + (S.fever ? ' · 발열 38.5℃' : '') + ' — 담당 의사에게 즉시 보고가 필요합니다!</b></div>' +
        '<button type="button" class="wnd-cta wnd-cardbtn' + (a.reported ? ' done' : '') + '" data-act="wnd-as-report">' + (a.reported ? '감염 징후 보고 완료 ✓ — 배양·항생제·처방 변경 확인' : '⚠ 담당 의사에게 즉시 보고 → (배양·항생제·처방 변경 확인)') + '</button>' +
        '<button type="button" class="wnd-dangerbtn wnd-cardbtn" data-act="wnd-as-noreport">보고 없이 그대로 드레싱한다</button>';
    } else {
      h += '<div class="wnd-tuberes ok"><span>주변</span><b>발적·열감·압통·악취 등 감염 징후가 없습니다</b></div>';
    }
    h += '<div class="wnd-note">감염 징후(발적 확대·열감·압통·농성 삼출·악취·발열) 시 즉시 보고(미보고 −2!) · 크기·욕창 단계·삼출물 양/색/냄새·조직 상태·주변 피부를 모두 사정합니다.</div></div>';
    return h;
  }
  function setCardHTML() {
    var st = S.set, hy = S.hygList.mid.count > 0;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-stcard"><div class="t">🧤 손위생 후 멸균 세트 개봉 · 멸균 장갑 · 붓기</div>' +
      '<div class="wnd-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 다시 시행합니다 (상단 [물과 비누]) ' + (hy ? '<b class="wnd-okmark">✓ 완료</b>' : '<b class="wnd-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      SET_ROWS.map(function (r) { return lrow('wnd-set-row', r[0], st.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="wnd-dangerbtn wnd-cardbtn" data-act="wnd-set-touch">멸균 세트 가장자리 2.5cm 안쪽(멸균 영역)을 손으로 만진다</button>' +
      '<div class="wnd-note">멸균 영역(가장자리 2.5cm 안쪽) 터치 −2! · 멸균 드레싱 세트는 가장자리 바깥만 잡아 펼치고, 멸균 장갑을 착용한 뒤 멸균 생리식염수·소독액을 멸균 트레이에 붓습니다.</div></div>';
    return h;
  }
  function cleanCardHTML() {
    var cl = S.clean;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-clcard"><div class="t">💧 상처 세척·소독 — 청결→오염 · 1회 1개 교체</div>' +
      '<div class="wnd-vitsub">① 세척·소독 방향을 고르세요 — <b>상처 안쪽→바깥쪽(청결→오염)</b>!</div>' +
      '<div class="wnd-optrow wnd-row2">' +
      CLEAN_DIR_OPTS.map(function (o) {
        var cls = cl.dir === o[0] ? (cl.dirOk ? ' on' : ' bad') : '';
        return optbtn('wnd-clean-dir', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      CLEAN_ROWS.map(function (r) { return lrow('wnd-clean-row', r[0], cl.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="wnd-dangerbtn wnd-cardbtn" data-act="wnd-clean-reuse">사용한 면봉·거즈를 다시 상처에 대고 닦는다</button>' +
      '<div class="wnd-note">바깥→안쪽(오염→청결) −2! · 면봉/거즈 재사용 −2! · 멸균 생리식염수로 상처 안쪽(절개선)에서 바깥쪽으로 원형·직선으로 닦고 거즈는 1회 1개만 사용합니다.</div></div>';
    return h;
  }
  function dressCardHTML() {
    var dr = S.dress;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-drcard"><div class="t">🩹 주변 피부 건조 · 드레싱 종류 선택</div>' +
      lrow('wnd-dress-dry', 'dry', dr.dry, '① 마른 멸균 거즈로 주변 피부를 톡톡 두드려 건조시킨다') +
      '<div class="wnd-vitsub" style="margin-top:3px;">② 사정 결과 — 삼출물 <b>' + esc(S.exAmtLabel) + '·' + esc(S.exColLabel) + '</b> · 욕창 단계 <b>' + esc(S.stage) + '</b> · 알레르기 ' + (S.tapeAllergy ? '<b>접착제</b>' : '없음') + ' — 알맞은 드레싱을 고르세요.</div>' +
      '<div class="wnd-optrow wnd-row3">' +
      DRESS_OPTS.map(function (o) {
        var cls = dr.pick === o[0] ? (dr.pickOk ? ' on' : ' bad') : '';
        return optbtn('wnd-dress-pick', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      '<div class="wnd-note">부적합 드레싱 −2! · 건조·소량 삼출·상피화 → 하이드로콜로이드 · 중간~많은 삼출·3기 욕창 → 폼 · 많은 삼출·농성·괴사 → 알지네이트 · 접착제 알레르기 → 실리콘(비접착).</div></div>';
    return h;
  }
  function applyCardHTML() {
    var ap = S.apply;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-apcard"><div class="t">🩹 멸균 드레싱 적용 · 고정 · 교체 일시·서명</div>' +
      '<div class="wnd-tuberes"><span>적용</span><b>' + esc(S.dressLabel) + ' · ' + esc(S.loc) + ' ' + fmtCm(S.w) + '×' + fmtCm(S.h) + '×' + fmtCm(S.d) + ' cm</b></div>' +
      APPLY_ROWS.map(function (r) { return lrow('wnd-apply-row', r[0], ap.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="wnd-dangerbtn wnd-cardbtn" data-act="wnd-apply-touch">드레싱을 만진 멸균 장갑으로 상처 면을 직접 만진다</button>' +
      '<div class="wnd-note">상처 면 손 접촉 −2! · 사방 2~3cm 여유·주름 없이 밀착 적용하고, 방수 테이프는 피부 장력을 주지 않게 고정합니다 · 교체 날짜·시간·서명을 기재합니다.</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fr = finRows();
    var hyDone = S.hygList.fin.count > 0;
    var h = '<div class="wnd-card wnd-stepcard wnd-linecard" id="wnd-fncard"><div class="t">🗑 폐기물 분리배출 · 체위 변경 교육 · 마무리 손위생</div>' +
      fr.map(function (r) { return lrow('wnd-fin-row', r[0], !!S.finish.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="wnd-dangerbtn wnd-cardbtn" data-act="wnd-fin-trash">오염 거즈를 일반 쓰레기통에 버린다</button>' +
      '<button type="button" class="wnd-cta wnd-cardbtn' + (hyDone ? ' done' : '') + '" data-act="wnd-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="wnd-note">오염 거즈·헌 드레싱은 의료폐기물통(감염성)에! 일반 쓰레기통 오분리 −2! · 2시간마다 체위 변경·압력 완화를 교육하고 마무리 손위생(6단계)을 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="wnd-card wnd-stepcard wnd-recstep" id="wnd-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="wnd-vitsub">주호소(c.c)·상처 부위/크기/욕창 단계·삼출물 양/색/냄새·소독/세척액·적용 드레싱·감염 보고·통증/대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="wnd-cta wnd-cardbtn" data-act="wnd-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'protect') return suppliesScene();
    if (id === 'remove') return dressingScene();
    if (id === 'assess') return assessScene();
    if (id === 'set') return suppliesScene();
    if (id === 'clean') return cleanScene();
    if (id === 'dress') return dressingScene();
    if (id === 'apply') return dressingScene();
    if (id === 'finish') return suppliesScene();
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
      h += '<div class="wnd-card wnd-rxcard" id="wnd-rxcard">' +
        '<div class="t">📋 처방 · <span class="wnd-rxtp">WND</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">멸균 드레싱 세트·멸균 장갑·청결 장갑·멸균 생리식염수·소독액·멸균 거즈/면봉·하이드로콜로이드/폼·방수 테이프·측정 자·방수포·의료폐기물통·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="wnd-chip wnd-countchip">🧺 담은 물품 <b id="wnd-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="wnd-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = CHECK_ROWS.every(function (r) { return S.check.rows[r[0]]; });
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '대상자 확인 ✓' : '대상자 확인') + ' · ' + (ckDone ? '설명·사정 ✓' : '설명·사정') + '</div>';
    } else if (id === 'protect') {
      h += protectCardHTML();
      var prd = PROTECT_ROWS.filter(function (r) { return S.protect.rows[r[0]]; }).length;
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">보호·준비 ' + prd + '/4</div>';
    } else if (id === 'remove') {
      h += removeCardHTML();
      var rmd = REMOVE_ROWS.filter(function (r) { return S.remove.rows[r[0]]; }).length;
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">' + (S.remove.dirOk ? '제거 방향 ✓' : '제거 방향') + ' · 제거 ' + rmd + '/4' + (S.remove.bare ? ' · 맨손 제거!' : '') + '</div>';
    } else if (id === 'assess') {
      h += assessCardHTML();
      var a = S.assess;
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">' + (a.stageOk ? esc(S.stage) + ' ✓' : '단계 사정') + ' · ' + (a.amtOk && a.colOk && a.odorOk ? '삼출물 ✓' : '삼출물') + (S.infection ? (a.reported ? ' · 감염 보고 ✓' : ' · 감염 보고 필요') : ' · 감염 없음') + '</div>';
    } else if (id === 'set') {
      h += setCardHTML();
      var std = SET_ROWS.filter(function (r) { return S.set.rows[r[0]]; }).length;
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.mid.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · 세트·장갑 ' + std + '/3' + (S.set.touchSterile ? ' · 멸균 영역 터치!' : '') + '</div>';
    } else if (id === 'clean') {
      h += cleanCardHTML();
      var cld = CLEAN_ROWS.filter(function (r) { return S.clean.rows[r[0]]; }).length;
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">' + (S.clean.dirOk ? '청결→오염 ✓' : '방향 선택') + ' · 세척 ' + cld + '/4' + (S.clean.reused ? ' · 재사용!' : '') + '</div>';
    } else if (id === 'dress') {
      h += dressCardHTML();
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">' + (S.dress.dry ? '건조 ✓' : '건조 전') + ' · ' + (S.dress.pickOk ? esc(S.dressLabel) + ' ✓' : '드레싱 선택') + '</div>';
    } else if (id === 'apply') {
      h += applyCardHTML();
      var apd = APPLY_ROWS.filter(function (r) { return S.apply.rows[r[0]]; }).length;
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">적용·고정 ' + apd + '/4' + (S.apply.woundTouch ? ' · 상처 면 접촉!' : '') + '</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      var frd = finRows().filter(function (r) { return !!S.finish.rows[r[0]]; }).length;
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">폐기·교육 ' + frd + '/' + finRows().length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="wnd-chip wnd-bpchip" style="left:auto;right:2%;top:2%;">' + esc(S.loc) + ' · ' + fmtCm(S.w) + '×' + fmtCm(S.h) + '×' + fmtCm(S.d) + ' cm · ' + esc(S.stage) + ' · ' + esc(S.dressLabel) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.wnd-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.wnd-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function paintTray() {
    if (!M) return;
    var id = curStep().id;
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
    return S.hygList.main.count > 0 && c.askOk && (!evType() || c.evOk) && CHECK_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function protectReady() {
    return PROTECT_ROWS.every(function (r) { return S.protect.rows[r[0]]; });
  }
  function removeReady() {
    var r = S.remove;
    return r.dirOk && REMOVE_ROWS.every(function (x) { return r.rows[x[0]]; });
  }
  function setReady() {
    return S.hygList.mid.count > 0 && SET_ROWS.every(function (r) { return S.set.rows[r[0]]; });
  }
  function cleanReady() {
    var c = S.clean;
    return c.dirOk && CLEAN_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function dressReady() {
    return S.dress.dry && S.dress.pickOk;
  }
  function applyReady() {
    return APPLY_ROWS.every(function (r) { return S.apply.rows[r[0]]; });
  }
  function finishReady() {
    return FIN_ROWS.every(function (r) { return !!S.finish.rows[r[0]]; }) && S.hygList.fin.count > 0;
  }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="wnd-cta sub" data-act="wnd-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="wnd-cta" data-act="wnd-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="wnd-cta' + (checkReady() ? '' : ' alt') + '" data-act="wnd-check-done">확인 완료 →</button>';
    else if (id === 'protect') h = '<button type="button" class="wnd-cta' + (protectReady() ? '' : ' alt') + '" data-act="wnd-protect-done">확인 완료 →</button>';
    else if (id === 'remove') h = '<button type="button" class="wnd-cta' + (removeReady() ? '' : ' alt') + '" data-act="wnd-remove-done">확인 완료 →</button>';
    else if (id === 'assess') h = '<button type="button" class="wnd-cta' + (assessReady() ? '' : ' alt') + '" data-act="wnd-as-done">확인 완료 →</button>';
    else if (id === 'set') h = '<button type="button" class="wnd-cta' + (setReady() ? '' : ' alt') + '" data-act="wnd-set-done">확인 완료 →</button>';
    else if (id === 'clean') h = '<button type="button" class="wnd-cta' + (cleanReady() ? '' : ' alt') + '" data-act="wnd-clean-done">확인 완료 →</button>';
    else if (id === 'dress') h = '<button type="button" class="wnd-cta' + (dressReady() ? '' : ' alt') + '" data-act="wnd-dress-done">확인 완료 →</button>';
    else if (id === 'apply') h = '<button type="button" class="wnd-cta' + (applyReady() ? '' : ' alt') + '" data-act="wnd-apply-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="wnd-cta' + (finishReady() ? '' : ' alt') + '" data-act="wnd-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="wnd-cta" data-act="wnd-open-record">간호기록지 작성 →</button>';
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
        '<div class="wnd-hyg-frame" id="wnd-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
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

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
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
    if (t.closest && t.closest('.wnd-tray-item')) return;
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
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
    if (S.drag) S.drag = null;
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
        else { if (S.prep.sel.length >= S.items.filter(function (it) { return it.ok; }).length) { toast('카트 선반이 가득 찼어요', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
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
      if (id === 'finish') openHyg('fin', mth);
      else if (id === 'set') openHyg('mid', mth);
      else openHyg('main', mth);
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
    /* ── 2/11 손위생·대상자 확인·설명·사정 ── */
    if (act === 'wnd-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-ev-opt') {
      if (id !== 'check') return;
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
    if (act === 'wnd-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (evType() && !S.check.evOk) { addErr('check-ev', (evType() === 'tape' ? '접착제 알레르기 대응 누락 — 실리콘·비접착 드레싱으로 변경하고 보고해야 합니다' : '통증·거부 대응 누락 — 진통제 시점 확인·설명으로 통증을 줄이고 동의를 얻어야 합니다') + ' (−2)', 'check-ev', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '대상자 확인·설명·사정 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·설명·사정 완료'); return;
    }
    /* ── 3/11 프라이버시·체위·방수포·청결 장갑 ── */
    if (act === 'wnd-protect-row') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k'); S.protect.rows[pk] = !S.protect.rows[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-protect-done') {
      if (id !== 'protect') return;
      var missPr = PROTECT_ROWS.filter(function (r) { return !S.protect.rows[r[0]]; });
      if (missPr.length) { addErr('protect-rows', '프라이버시·체위·방수포·청결 장갑 누락 — ' + missPr[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'protect-rows-' + missPr[0][0], 2); return; }
      completeStep('프라이버시 보호·편안한 체위·방수포·청결 장갑 완료'); return;
    }
    /* ── 4/11 헌 드레싱 제거·청결 장갑 벗기 ── */
    if (act === 'wnd-dir-opt') {
      if (id !== 'remove') return;
      var dk = el.getAttribute('data-k'); S.remove.dir = dk;
      if (dk === 'outer') { S.remove.dirOk = true; fx('tap'); toast('안쪽→바깥쪽 · 털 나는 방향 · 피부와 수평 제거 ✓', 'ok'); }
      else if (dk === 'inward') { S.remove.dirOk = false; addErr('dir-inward', '바깥→안쪽으로 밀어 떼기 — 오염된 표면을 상처 안으로 밀게 됩니다. 가장자리부터 안쪽→바깥쪽으로 말아 떼어냅니다 (−2)', 'dir-wrong', 2); }
      else { S.remove.dirOk = false; addErr('dir-yank', '건조한 채 세게 잡아당겨 떼기 — 피부 손상·출혈·통증이 커집니다. (유착 시) 생리식염수로 적셔 부드럽게 제거합니다 (−2)', 'dir-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-remove-row') {
      if (id !== 'remove') return;
      var rk0 = el.getAttribute('data-k'); S.remove.rows[rk0] = !S.remove.rows[rk0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-remove-bare') {
      if (id !== 'remove') return;
      S.remove.bare = true;
      addErr('remove-bare', '맨손으로 헌 드레싱 제거 — 맨손으로 떼면 감염 전파 위험이 큽니다. 청결 장갑을 착용하고 제거합니다 (−2)', 'remove-bare', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-remove-done') {
      if (id !== 'remove') return;
      if (!S.remove.dirOk) {
        if (S.remove.dir) addErr('remove-dir-miss', '헌 드레싱 제거 방향 오류 — 상처 안쪽→바깥쪽·털 나는 방향·피부와 수평으로 떼어야 합니다 (−2)', 'remove-dir-miss', 2);
        else addErr('remove-dir-none', '헌 드레싱 제거 방향 선택 누락 — 안쪽→바깥쪽·수평으로 떼어야 합니다 (−2)', 'remove-dir-none', 2);
        return;
      }
      var missRm = REMOVE_ROWS.filter(function (r) { return !S.remove.rows[r[0]]; });
      if (missRm.length) { addErr('remove-rows', '헌 드레싱 제거·청결 장갑 벗기 누락 — ' + missRm[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'remove-rows-' + missRm[0][0], 2); return; }
      completeStep('헌 드레싱 제거·청결 장갑 벗기 완료'); return;
    }
    /* ── 5/11 상처·욕창 사정 ── */
    if (act === 'wnd-as-size') {
      if (id !== 'assess') return;
      var sk = el.getAttribute('data-k'); S.assess[sk] = !S.assess[sk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-stage') {
      if (id !== 'assess') return;
      var stk = el.getAttribute('data-k'); S.assess.stage = stk;
      if (stk === S.stage) { S.assess.stageOk = true; fx('tap'); toast('욕창 단계 ' + S.stage + ' ✓', 'ok'); }
      else { S.assess.stageOk = false; addErr('stage-wrong', '욕창 단계 판정 오류 — 상처 바닥과 깊이(피부 손실 범위)를 기준으로 다시 판정합니다. ' + (stk === '미분류' ? '괴사·부육이 덮어 단계를 판정할 수 없을 때만 미분류입니다' : (stk === '해당 없음' ? '이 상처는 욕창입니다 — 절개창·외상·화상만 해당 없음입니다' : '근육·뼈 노출은 4기, 피하조직 노출은 3기, 부분층은 2기입니다')) + ' (−2)', 'stage-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-amt' || act === 'wnd-as-col' || act === 'wnd-as-odor' || act === 'wnd-as-tissue' || act === 'wnd-as-surround') {
      if (id !== 'assess') return;
      var fld = act === 'wnd-as-amt' ? 'amt' : act === 'wnd-as-col' ? 'col' : act === 'wnd-as-odor' ? 'odor' : act === 'wnd-as-tissue' ? 'tissue' : 'surround';
      var fk2 = el.getAttribute('data-k'); S.assess[fld] = fk2;
      var truth = fld === 'amt' ? S.exAmt : (fld === 'col' ? S.exCol : S[fld]);
      if (fk2 === truth) { S.assess[fld + 'Ok'] = true; fx('tap'); toast((fld === 'amt' ? '삼출물 양 ' : fld === 'col' ? '삼출물 색 ' : fld === 'odor' ? '냄새 ' : fld === 'tissue' ? '조직 상태 ' : '주변 피부 ') + '✓', 'ok'); }
      else {
        S.assess[fld + 'Ok'] = false;
        var names = { amt: '삼출물 양', col: '삼출물 색', odor: '삼출물 냄새', tissue: '조직 상태', surround: '주변 피부' };
        addErr('as-' + fld + '-wrong', names[fld] + ' 사정 오류 — 상처를 다시 관찰해 정확히 사정·기록합니다 (−2)', 'as-' + fld + '-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-report') {
      if (id !== 'assess' || !S.infection) return;
      S.assess.reported = true; S.times.reported = hhmmNow(); fx('ok');
      toast('감염 징후 담당 의사에게 즉시 보고 ✓ — 배양·항생제·처방 변경 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-noreport') {
      if (id !== 'assess' || !S.infection) return;
      S.assess.dRisk = true;
      addErr('assess-noreport', '감염 징후 미보고 — 농성 삼출·악취·발적·열감·압통은 욕창 감염 징후입니다. 보고 없이 덮으면 패혈증으로 진행할 수 있습니다. 담당 의사에게 즉시 보고합니다 (−2)', 'assess-noreport', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-as-done') {
      if (id !== 'assess') return;
      var a0 = S.assess;
      if (!a0.w) { addErr('as-size-w', '상처 크기(가로) 측정 누락 — 상처 측정 자(cm)로 가로를 측정·기록해야 합니다 (−2)', 'as-size-w', 2); return; }
      if (!a0.h) { addErr('as-size-h', '상처 크기(세로) 측정 누락 — 상처 측정 자(cm)로 세로를 측정·기록해야 합니다 (−2)', 'as-size-h', 2); return; }
      if (!a0.d) { addErr('as-size-d', '상처 깊이 측정 누락 — 상처 깊이를 측정·기록해야 합니다 (−2)', 'as-size-d', 2); return; }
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
    if (act === 'wnd-set-row') {
      if (id !== 'set') return;
      var stk2 = el.getAttribute('data-k'); S.set.rows[stk2] = !S.set.rows[stk2]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-set-touch') {
      if (id !== 'set') return;
      S.set.touchSterile = true;
      addErr('set-touch', '멸균 영역 외부 터치 — 멸균 드레싱 세트 가장자리 2.5cm 안쪽은 멸균 영역입니다. 손으로 만지면 오염됩니다. 가장자리 바깥만 잡고 멸균 장갑으로 다룹니다 (−2)', 'set-touch', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-set-done') {
      if (id !== 'set') return;
      if (S.hygList.mid.count < 1) { addErr('set-hyg', '손위생 누락 — 멸균 세트를 열기 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'set-hyg', 2); return; }
      var missSet = SET_ROWS.filter(function (r) { return !S.set.rows[r[0]]; });
      if (missSet.length) { addErr('set-rows', '멸균 세트·장갑·붓기 누락 — ' + missSet[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'set-rows-' + missSet[0][0], 2); return; }
      completeStep('손위생 후 멸균 세트 개봉·멸균 장갑·생리식염수/소독액 붓기 완료'); return;
    }
    /* ── 7/11 상처 세척·소독 ── */
    if (act === 'wnd-clean-dir') {
      if (id !== 'clean') return;
      var cdk = el.getAttribute('data-k'); S.clean.dir = cdk;
      if (cdk === 'c2d') { S.clean.dirOk = true; fx('tap'); toast('청결→오염(상처 안쪽→바깥쪽) 세척 ✓', 'ok'); }
      else { S.clean.dirOk = false; addErr('clean-dir', '바깥→안쪽(오염→청결) 세척 — 주변 피부의 오염물을 상처 안으로 옮기게 됩니다. 상처 안쪽(절개선)→바깥쪽으로 닦아야 합니다 (−2)', 'clean-dir', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-clean-row') {
      if (id !== 'clean') return;
      var crk = el.getAttribute('data-k'); S.clean.rows[crk] = !S.clean.rows[crk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-clean-reuse') {
      if (id !== 'clean') return;
      S.clean.reused = true;
      addErr('clean-reuse', '면봉·거즈 재사용 — 오염된 거즈를 다시 상처에 대면 무균 원칙 위반입니다. 거즈·면봉은 1회 1개만 사용하고 교체합니다 (−2)', 'clean-reuse', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-clean-done') {
      if (id !== 'clean') return;
      if (!S.clean.dirOk) {
        if (S.clean.dir) addErr('clean-dir-miss', '세척 방향 오류 — 상처 안쪽→바깥쪽(청결→오염)으로 닦아야 합니다 (−2)', 'clean-dir-miss', 2);
        else addErr('clean-dir-none', '세척 방향 선택 누락 — 청결→오염(상처 안쪽→바깥쪽)을 선택해야 합니다 (−2)', 'clean-dir-none', 2);
        return;
      }
      var missCl = CLEAN_ROWS.filter(function (r) { return !S.clean.rows[r[0]]; });
      if (missCl.length) { addErr('clean-rows', '상처 세척·소독 누락 — ' + missCl[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'clean-rows-' + missCl[0][0], 2); return; }
      completeStep('상처 세척·소독 완료'); return;
    }
    /* ── 8/11 주변 피부 건조·드레싱 종류 선택 ── */
    if (act === 'wnd-dress-dry') {
      if (id !== 'dress') return;
      S.dress.dry = !S.dress.dry; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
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
    if (act === 'wnd-apply-row') {
      if (id !== 'apply') return;
      var apk = el.getAttribute('data-k'); S.apply.rows[apk] = !S.apply.rows[apk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-apply-touch') {
      if (id !== 'apply') return;
      S.apply.woundTouch = true;
      addErr('apply-touch', '상처 면 손 접촉 — 드레싱을 만지던 장갑으로 상처 면을 직접 만지면 오염·조직 손상 위험이 있습니다. 상처 면은 멸균 겸자·새 멸균 장갑으로만 다룹니다 (−2)', 'apply-touch', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-apply-done') {
      if (id !== 'apply') return;
      var missAp = APPLY_ROWS.filter(function (r) { return !S.apply.rows[r[0]]; });
      if (missAp.length) { addErr('apply-rows', '드레싱 적용·고정 누락 — ' + missAp[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'apply-rows-' + missAp[0][0], 2); return; }
      completeStep('드레싱 적용·고정·교체 일시·서명 완료'); return;
    }
    /* ── 10/11 폐기물 분리배출·체위 변경 교육·마무리 손위생 ── */
    if (act === 'wnd-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-fin-trash') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '오염 거즈 일반 쓰레기통 오분리 — 오염 거즈·헌 드레싱은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'wnd-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'wnd-finish-done') {
      if (id !== 'finish') return;
      var missFr = finRows().filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) { addErr('fin-rows', '폐기·교육 누락 — ' + missFr[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'fin-rows-' + missFr[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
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
  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function hygSum() {
    var hl = S.hygList;
    return { main: hl.main.count, mid: hl.mid.count, fin: hl.fin.count };
  }
  function finRowsState() {
    var o = {};
    finRows().forEach(function (r) { o[r[0]] = !!S.finish.rows[r[0]]; });
    return o;
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, pt = S.protect, rm = S.remove, a = S.assess, st = S.set, cl = S.clean, dr = S.dress, ap = S.apply;
    return {
      engine: 'wndsim2', version: VERSION, id: 23, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      loc: S.loc, locLabel: S.locLabel, stage: S.stage, stageLabel: S.stageLabel, w: S.w, h: S.h, d: S.d,
      exAmt: S.exAmt, exAmtLabel: S.exAmtLabel, exCol: S.exCol, exColLabel: S.exColLabel, odor: S.odor, odorLabel: S.odorLabel,
      tissue: S.tissue, tissueLabel: S.tissueLabel, surround: S.surround, surroundLabel: S.surroundLabel,
      infection: !!S.infection, dressing: S.dressing, dressLabel: S.dressLabel,
      pain: !!S.pain, tapeAllergy: !!S.tapeAllergy, refuse: !!S.refuse, peds: !!S.peds, fever: !!S.fever, evType: evType(),
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ev: c.ev, evOk: !!c.evOk, evType: evType(), ready: checkReady() },
      protect: { rows: Object.assign({}, pt.rows), ready: protectReady() },
      remove: { dir: rm.dir, dirOk: !!rm.dirOk, rows: Object.assign({}, rm.rows), bare: !!rm.bare, ready: removeReady() },
      assess: { w: !!a.w, h: !!a.h, d: !!a.d, stage: a.stage, stageOk: !!a.stageOk, amt: a.amt, amtOk: !!a.amtOk, col: a.col, colOk: !!a.colOk, odor: a.odor, odorOk: !!a.odorOk, tissue: a.tissue, tissueOk: !!a.tissueOk, surround: a.surround, surroundOk: !!a.surroundOk, reported: !!a.reported, dRisk: !!a.dRisk, ready: assessReady() },
      set: { rows: Object.assign({}, st.rows), touchSterile: !!st.touchSterile, ready: setReady() },
      clean: { dir: cl.dir, dirOk: !!cl.dirOk, rows: Object.assign({}, cl.rows), reused: !!cl.reused, ready: cleanReady() },
      dress: { dry: !!dr.dry, pick: dr.pick, pickOk: !!dr.pickOk, correct: S.dressing, correctLabel: S.dressLabel, ready: dressReady() },
      apply: { rows: Object.assign({}, ap.rows), woundTouch: !!ap.woundTouch, ready: applyReady() },
      finish: { rows: finRowsState(), rowKeys: finRows().map(function (r) { return r[0]; }), trash: !!S.finish.trash, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, pain: true, allergy: true, prevdress: true }, ev: evType() ? evGood() : '', evOk: !!evType() };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      S.protect = { rows: { privacy: true, position: true, towel: true, gloves: true } };
    }
    if (n >= 3) {
      S.remove = { dir: 'outer', dirOk: true, rows: { moisten: true, fold: true, discard: true, glovesOff: true }, bare: false };
    }
    if (n >= 4) {
      S.assess = { w: true, h: true, d: true, stage: S.stage, stageOk: true, amt: S.exAmt, amtOk: true, col: S.exCol, colOk: true, odor: S.odor, odorOk: true, tissue: S.tissue, tissueOk: true, surround: S.surround, surroundOk: true, reported: !!S.infection, dRisk: false };
      if (!S.times.measured) S.times.measured = hhmmNow();
      if (S.infection && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 5) {
      S.hygList.mid.count = Math.max(1, S.hygList.mid.count);
      S.set = { rows: { open: true, gloves: true, pour: true }, touchSterile: false };
    }
    if (n >= 6) {
      S.clean = { dir: 'c2d', dirOk: true, rows: { inner: true, swap: true, outer: true, discard: true }, reused: false };
    }
    if (n >= 7) {
      S.dress = { dry: true, pick: S.dressing, pickOk: true };
    }
    if (n >= 8) {
      S.apply = { rows: { margin: true, wrinkle: true, tape: true, label: true }, woundTouch: false };
    }
    if (n >= 9) {
      S.finish = { rows: {}, trash: false };
      finRows().forEach(function (r) { S.finish.rows[r[0]] = true; });
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hygList = { main: newHyg(), mid: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.protect = newProtect(); S.remove = newRemove(); S.assess = newAssess(); S.set = newSet(); S.clean = newClean(); S.dress = newDress(); S.apply = newApply(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    prefillThrough(i);
    paintAll();
  }
  function prefillAll() {
    S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.mid.count = Math.max(1, S.hygList.mid.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    prefillThrough(9);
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
      open: function (key, method) { openHyg(key || 'fin', method || 'soap'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        prefillAll();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
