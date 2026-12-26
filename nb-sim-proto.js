/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.37.0 — 28번 신생아 기본 간호 「2D 벡터 황금 엔진」(NS_NBSIM)
   ─ 01~27번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 복사 온열기(방사 보온기)·따뜻한 수건/담요·신생아 모자·신생아 체중계·줄자·액와 체온계·소아용 청진기·멸균 거즈/소독 면봉·신생아 팔찌(ID 밴드)·기저귀·손소독제·간호기록지 + 함정: 차가운 금속/젖은 수건 방치·비멸균 거즈·성인용 귀 체온계, −2)
      → 2) 손위생(물과 비누 6단계) · 개방형 질문으로 산모 성함 확인 · 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름) ↔ 어머니 팔찌·기록 대조 · 목적·절차 설명 · 출생 정보/재태 주수/출생력·알레르기/위험 요인 사정 (폐쇄형 질문 −2 · 미확인 −2)
      → 3) 복사 온열기 예열 · 드래프트 차단 · 마른 따뜻한 수건으로 양수 닦기(증발성 열 손실 예방) · 젖은 수건 즉시 교체 · 모자 착용 (열 손실 방치 −2)
      → 4) APGAR 점수 사정(1분·5분: 외관/맥박/반사/근긴장/호흡 0~10점) 및 저APGAR(<7점) 시 응급 소생 준비·즉시 보고 분기
      → 5) 신생아 활력징후 — 액와 체온 36.5~37.5℃·심박수 110~160회/분·호흡수 30~60회/분·SpO₂·피부색(청색증)·근긴장도·활동성 사정, 저체온/빈호흡·호흡곤란 분기 대응
      → 6) 신체 계측(체중·신장·두위·흉위) — 저출생체중(2.5kg 미만)/거대아(4.0kg 초과)·두위/흉위 비율 이상 감별
      → 7) 제대 관리 — 제대 잔단 혈관 수 확인(동맥 2개·정맥 1개)·클램프 상태·출혈/발적/악취/삼출(감염 징후) 확인·멸균 소독솜과 생리식염수로 청결·건조 유지(기저귀 제대 아래로 접기, 알코올/연고 임의 도포 주의) · 제대 출혈·제대염·소독제 접촉 피부염·약간 붉고 축축한 제대 분기
      → 8) 예방 처치 — 눈 예방(처방 안연고·에리스로마이신) 양안 적용 · 비타민 K 1mg 외측광근 근주 확인 · 신생아 식별 팔찌(엄마↔아기 대조)·보안 태그·발도장 확인
      → 9) 안전·감염 예방 및 저혈당/황달 관찰 — 조기 수유·피부 대 피부 접촉 권장, 첫 태변(24~48시간)·첫 소변(24시간 이내) 확인, 발뒤꿈치 채혈 기준 분기, 황달·저혈당·수유 후 사래/청색증 분기
      → 10) 포대기/앙와위(똑바로 눕히기 — SIDS 예방) 안정 · 보호자 교육(체온·수유·배변/배뇨·제대 관리·황달/위험 신호 시 즉시 보고) · 마무리 손위생 6단계(누락 −2 · 보호자 불안 분기: 시범·재시범 교육)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·출생 정보/재태 주수·APGAR 1/5분·V/S·체중/신장/두위/흉위·제대 상태·예방 처치(안연고·비타민K)·ID 대조·수유/소변/태변·보고 여부·보호자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .nb-root 하위 스코프 격리 · html[data-nbsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.37.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·신원 대조·출생 정보 사정' },
    { id: 'warm', tag: '복사 온열기·마른 수건·모자로 보온' },
    { id: 'apgar', tag: 'APGAR 사정(1분·5분)·저APGAR 대응' },
    { id: 'vitals', tag: '활력징후(액와 체온·HR·RR·SpO₂)·이상 분기' },
    { id: 'measure', tag: '신체 계측(체중·신장·두위·흉위)·감별' },
    { id: 'cord', tag: '제대 관리(혈관·클램프·감염·건조)' },
    { id: 'prevent', tag: '예방 처치(안연고·비타민 K)·식별 팔찌·발도장' },
    { id: 'observe', tag: '안전·감염 예방·저혈당/황달 관찰·발뒤꿈치 채혈' },
    { id: 'finish', tag: '포대기/앙와위 안정·보호자 교육·마무리 손위생' },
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
  /* OSCE 28번 10케이스 — 사이트 osce-extra-data.js 28번 케이스와 상황 일치
     gest=재태 주수 · bw=출생체중(kg) · len=신장 · head=두위 · chest=흉위 · apgar1/apgar5 · temp/hr/rr/spo2 · glucose(mg/dL)
     ageTxt=생후 시기 · bornAt=출생일시 · birthType=분만 형태 · risk=모체 위험 요인 · feed=수유 · stool=배설
     cordQ=제대 약간 붉고 축축 · cold=저체온(미숙아) · tachypnea=빈호흡/호흡곤란 · omphalitis=제대염 · gelAllergy=소독제 접촉 피부염
     hypoglycemia=저혈당 · choking=수유 후 사래·청색증 · jaundice=황달 · cordBleed=제대 출혈 · anxious=보호자 불안·교육 거부 · lowapgar=저APGAR */
  var CASE_MAP = {
    'newborn-routine':         { gest: 39, bw: 3.1, len: 50, head: 34, chest: 32, apgar1: 8, apgar5: 9, temp: 36.8, hr: 138, rr: 44, spo2: 98, glucose: 58, ageTxt: '생후 1일', bornAt: '2026-12-24 09:20', birthType: '자연분만', risk: '없음', feed: '모유 수유 중(흡착 양호)', stool: '첫 태변 1회 · 첫 소변 1회', cordQ: true, note: '정상 신생아·생후 1일 — 제대 주변이 약간 붉고 축축: 청결·건조 유지, 발적·악취·농성 분비물이 있으면 제대염으로 보고' },
    'newborn-preterm-cold':    { gest: 33, bw: 2.1, len: 44, head: 31, chest: 29, apgar1: 7, apgar5: 8, temp: 35.6, hr: 132, rr: 52, spo2: 93, glucose: 44, ageTxt: '생후 3시간', bornAt: '2026-12-25 05:40', birthType: '제왕절개', risk: '조기진통·미숙아', feed: '수유 저하(잘 빨지 못함)', stool: '첫 태변 1회 · 첫 소변 아직 없음', cold: true, note: '미숙아·저체온 — 체온 35.6℃, 무기력·수유 저하: 방사 보온대·모자·담요·피부 접촉으로 보온하고 체온·혈당·호흡을 확인해 보고' },
    'newborn-jaundice':        { gest: 39, bw: 3.2, len: 50, head: 34, chest: 32, apgar1: 9, apgar5: 10, temp: 36.9, hr: 142, rr: 46, spo2: 97, glucose: 55, ageTxt: '생후 2일', bornAt: '2026-12-23 14:10', birthType: '자연분만', risk: '산모 O형', feed: '수유 저하(잘 먹지 않음)', stool: '태변 2회 · 소변 2회', jaundice: true, note: '생후 2일 황달 — 얼굴·가슴에서 배까지 번지고 잘 먹지 않음: 황달 범위·수유·배설 사정, 담당 즉시 보고, 빌리루빈 측정·광선요법 준비' },
    'newborn-omphalitis':      { gest: 40, bw: 3.3, len: 51, head: 35, chest: 33, apgar1: 9, apgar5: 10, temp: 38.1, hr: 146, rr: 46, spo2: 97, glucose: 60, ageTxt: '생후 5일', bornAt: '2026-12-20 11:05', birthType: '자연분만', risk: '없음', feed: '수유 양호', stool: '태변→이행변 · 소변 5회', omphalitis: true, note: '생후 5일·제대염 의심 — 제대 주변 발적·부종·누런 분비물·악취, 체온 38.1℃: 즉시 보고, 배양·항생제 처방 준비, 보온·활력징후 관찰' },
    'newborn-hypoglycemia':    { gest: 38, bw: 4.2, len: 52, head: 35, chest: 34, apgar1: 8, apgar5: 9, temp: 36.5, hr: 134, rr: 48, spo2: 96, glucose: 32, ageTxt: '생후 6시간', bornAt: '2026-12-25 02:00', birthType: '제왕절개', risk: '임신성 당뇨(당뇨모체아)', feed: '수유 저하(축 처짐)', stool: '첫 태변 1회 · 첫 소변 1회', hypoglycemia: true, note: '당뇨모체아·생후 6시간 — 혈당 32mg/dL, 축 처짐·수유 저하: 즉시 수유·정맥 포도당 처방 준비, 담당 보고, 혈당·체온·호흡 재확인' },
    'newborn-choking-feeding': { gest: 39, bw: 3.0, len: 50, head: 34, chest: 32, apgar1: 9, apgar5: 10, temp: 36.8, hr: 126, rr: 58, spo2: 90, glucose: 56, ageTxt: '생후 1일', bornAt: '2026-12-24 17:30', birthType: '자연분만', risk: '없음', feed: '수유 직후 사래·청색증', stool: '첫 태변 1회 · 첫 소변 1회', choking: true, note: '수유 후 사래·청색증 — 얼굴이 파랗고 숨이 힘듦(SpO₂ 90%): 즉시 수유 중단·옆으로 눕혀 기도 분비물 배출·산소/흡인 준비·담당 호출' },
    'newborn-gel-allergy':     { gest: 38, bw: 3.0, len: 50, head: 34, chest: 32, apgar1: 9, apgar5: 10, temp: 36.7, hr: 136, rr: 44, spo2: 98, glucose: 57, ageTxt: '생후 1일', bornAt: '2026-12-24 21:15', birthType: '자연분만', risk: '피부 알레르기 병력', feed: '모유 수유 양호', stool: '첫 태변 1회 · 첫 소변 1회', gelAllergy: true, note: '신생아 피부·소독제 자극 — 제대 주변이 붉고 발진: 순한 생리식염수로 닦고 보고, 대체 소독제를 담당에게 확인' },
    'newborn-parent-anxious':  { gest: 39, bw: 3.2, len: 50, head: 34, chest: 32, apgar1: 9, apgar5: 10, temp: 36.8, hr: 140, rr: 44, spo2: 98, glucose: 58, ageTxt: '생후 1일', bornAt: '2026-12-24 08:05', birthType: '자연분만', risk: '초산모', feed: '모유 수유 중', stool: '첫 태변 1회 · 첫 소변 1회', anxious: true, note: '초산모 불안·교육 요청 — “아기 목을 어떻게 잡아야 하나요?”: 안전하게 머리·목을 지지하는 방법과 손위생을 시범·재시범으로 교육' },
    'newborn-tachypnea':       { gest: 38, bw: 3.0, len: 50, head: 34, chest: 32, apgar1: 8, apgar5: 9, temp: 36.8, hr: 142, rr: 72, spo2: 93, glucose: 55, ageTxt: '생후 2시간', bornAt: '2026-12-25 06:50', birthType: '제왕절개', risk: '당뇨모체아 의심', feed: '수유 전', stool: '첫 태변 1회 · 첫 소변 1회', tachypnea: true, note: '신생아 빈호흡·호흡곤란 — 호흡수 72회/분, 늑간 함몰: 기도 확보·산소·보온을 하고 즉시 담당에게 보고' },
    'newborn-cord-bleed':      { gest: 39, bw: 3.1, len: 50, head: 34, chest: 32, apgar1: 9, apgar5: 10, temp: 36.6, hr: 150, rr: 46, spo2: 97, glucose: 56, ageTxt: '생후 1일', bornAt: '2026-12-24 13:40', birthType: '자연분만', risk: '없음', feed: '모유 수유 양호', stool: '첫 태변 1회 · 첫 소변 1회', cordBleed: true, note: '제대 잔단 출혈 — 선홍색 피가 계속 배어 나옴: 멸균 거즈로 직접 압박, 활력징후·출혈량 확인, 담당 즉시 보고' }
  };
  var PRACTICE_CASE = { gest: 39, bw: 2.9, len: 49, head: 34, chest: 32, apgar1: 8, apgar5: 9, temp: 36.7, hr: 138, rr: 44, spo2: 98, glucose: 56, ageTxt: '생후 1일', bornAt: '2026-12-25 09:10', birthType: '자연분만', risk: '없음', feed: '모유 수유 중', stool: '첫 태변 1회 · 첫 소변 1회', note: '연습 — 분만실 2.9kg 남아(신생아), 출생 직후 기본 간호·제대 관리 · 재태 39주 · 자연분만' };
  var PREP_REQ = ['복사 온열기(방사 보온기)', '따뜻한 수건·담요', '신생아 모자', '신생아 체중계', '줄자', '액와 체온계', '소아용 청진기', '멸균 거즈·소독 면봉', '신생아 팔찌(ID 밴드)', '기저귀', '손소독제', '간호기록지'];
  var PREP_SHORT = ['복사 온열기', '따뜻한 수건·담요', '신생아 모자', '신생아 체중계', '줄자', '액와 체온계', '소아용 청진기', '멸균 거즈·소독 면봉', '신생아 팔찌(ID)', '기저귀', '손소독제', '간호기록지'];
  var PREP_TRAP_SHORT = ['차가운 금속·젖은 수건', '비멸균 거즈', '성인용 귀 체온계'];
  var PREP_TRAPS = [
    ['차가운 금속·젖은 수건', '차가운 금속 기구·젖은 수건은 전도·증발 열 손실을 일으킵니다 — 예열한 따뜻한 기구와 마른 따뜻한 수건을 사용하고 젖은 수건은 즉시 교체합니다 (−2)'],
    ['비멸균 거즈', '제대 간호에는 멸균 거즈·소독 면봉을 사용합니다 — 비멸균 거즈는 제대 감염 위험이 있습니다 (−2)'],
    ['성인용 귀 체온계', '신생아 체온은 액와 체온계로 측정합니다 — 성인용 귀 적외선 체온계는 신생아에게 부적절합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 4 = 12) */
  var PREP_SLOTS = [
    [0.23, 0.250], [0.38, 0.250], [0.53, 0.250], [0.68, 0.250],
    [0.23, 0.468], [0.38, 0.468], [0.53, 0.468], [0.68, 0.468],
    [0.23, 0.680], [0.38, 0.680], [0.53, 0.680], [0.68, 0.680]
  ];
  var ASK_OPTS = [
    ['open', '“성함이 어떻게 되세요?”라고 개방형으로 물어 산모 성함을 확인하고, 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름)를 어머니 팔찌·기록과 함께 대조한다', '정답 — 개방형 질문·엄마↔아기 팔찌 대조'],
    ['closed', '“OOO 님이세요?”라고 폐쇄형으로 물어 확인한다', '함정 −2 (폐쇄형 질문)']
  ];
  var CHECK_ROWS = [
    ['band', '① 산모 입원팔찌·기록과 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름)를 대조해 신원을 확인한다'],
    ['explain', '② 어머니(보호자)에게 간호 목적·절차를 설명하고 수신호를 약속한다'],
    ['history', '③ 출생 정보(재태 주수·출생체중·분만 형태·출생 시 상태)를 확인한다'],
    ['risk', '④ 모체 위험 요인(임신성 당뇨·고혈압·B형간염 등)·신생아 알레르기·위험 요인을 사정한다'],
    ['rx', '⑤ 처방(신생아 기본 간호·예방 처치)과 이전 관찰 결과를 확인한다']
  ];
  var WARM_ROWS = [
    ['warmer', '① 복사 온열기(방사 보온기)를 미리 예열하고 신생아를 그 아래에 둔다'],
    ['draft', '② 문·창문을 닫고 드래프트(찬 공기 흐름)를 차단한다'],
    ['towel', '③ 마른 따뜻한 수건으로 양수·분비물을 즉시 닦아 증발성 열 손실을 예방한다'],
    ['replace', '④ 젖은 수건은 즉시 마른 따뜻한 수건으로 교체한다'],
    ['hat', '⑤ 모자를 씌우고 담요로 감싸 머리·몸의 열 손실을 줄인다']
  ];
  var APGAR_ROWS = [
    ['appearance', '① 외관(Appearance) — 피부색(분홍·청색증)을 사정한다'],
    ['pulse', '② 맥박(Pulse) — 심박수 100회/분 이상인지 확인한다'],
    ['grimace', '③ 반사(Grimace) — 자극에 울음·찡그림 반응이 있는지 확인한다'],
    ['activity', '④ 근긴장도(Activity) — 사지 굴곡·활동성이 있는지 확인한다'],
    ['respiration', '⑤ 호흡(Respiration) — 울음·호흡수가 충분한지 확인한다']
  ];
  var APGAR_OPTS = [
    ['normal', '1분·5분 점수 모두 7점 이상 정상 — 두 점수를 그대로 기록하고 경과를 관찰한다', '7점 이상 — 정상'],
    ['ten', '10점이 아니면 모두 비정상이다', '함정 −2 (7점 이상은 정상)'],
    ['only1', '1분 점수만 확인하면 된다', '함정 −2 (5분 점수도 사정)'],
    ['adjust', '간호사가 사정한 점수를 임의로 조정해 기록한다', '함정 −2 (사정 점수 그대로 기록)']
  ];
  /* 저APGAR(<7점) — STEP 4 분기 */
  var LOWAPGAR_OPTS = [
    ['lowok', '저APGAR(<7점)로 즉시 담당·소아과·신생아 소생팀에 보고하고 응급 소생 준비(기도 확보·양압환기·산소·흉부압박·보온)를 한다', '정답 — 즉시 보고·응급 소생 준비'],
    ['wait', '5분 뒤에 다시 보면 되므로 지켜본다', '함정 −2 (저APGAR는 즉시 소생·보고)'],
    ['wash', '찬 물로 얼굴을 씻겨 깨운다', '함정 −2 (저체온·악화 위험)'],
    ['silent', '기록만 하고 보고하지 않는다', '함정 −2 (즉시 보고 필요)']
  ];
  var TEMP_OPTS = [
    ['axilla', '예열된 액와 체온계로 겨드랑이 중앙에 밀착해 측정하고 36.5~37.5℃ 정상 범위인지 확인한다', '정답 — 액와 체온·정상 36.5~37.5℃'],
    ['oral', '구강 체온계로 입에 물려 측정한다', '함정 −2 (신생아는 액와 측정)'],
    ['rectal', '직장에 체온계를 깊숙이 넣어 측정한다', '함정 −2 (천공 위험 — 액와 측정)'],
    ['wet', '겨드랑이를 젖은 수건으로 닦은 뒤 그대로 측정한다', '함정 −2 (물기가 있으면 낮게 측정)']
  ];
  /* 저체온·미숙아 — STEP 5 분기 */
  var COLD_OPTS = [
    ['coldok', '방사 보온대·모자·담요·피부 접촉으로 보온하고 체온·혈당·호흡을 확인해 담당에게 보고한다', '정답 — 보온·체온/혈당/호흡 확인·보고'],
    ['naked', '알몸으로 두고 관찰한다', '함정 −2 (저체온이 악화)'],
    ['coldwater', '찬 물로 씻긴다', '함정 −2 (체온이 더 떨어짐)'],
    ['stopfeed', '수유를 중단하고 다음 라운드까지 둔다', '함정 −2 (보온·혈당 확인이 우선)']
  ];
  /* 빈호흡·호흡곤란 — STEP 5 분기 */
  var TACHYPNEA_OPTS = [
    ['tachyok', '호흡곤란으로 판단해 기도 확보·산소·보온을 하고 즉시 담당에게 보고한다', '정답 — 기도 확보·산소·보온·즉시 보고'],
    ['normal', '정상이라며 기록만 한다', '함정 −2 (호흡곤란 소견)'],
    ['feed', '수유를 더 준다', '함정 −2 (흡인·악화 위험)'],
    ['coolair', '찬 공기로 안정시킨다', '함정 −2 (저체온·악화 위험)']
  ];
  var VITALS_ROWS = [
    ['temp', '① 액와 체온을 측정해 정상 범위(36.5~37.5℃)인지 확인한다'],
    ['hr', '② 심박수(정상 110~160회/분)를 청진·촉진으로 1분간 측정한다'],
    ['rr', '③ 호흡수(정상 30~60회/분)를 1분간 측정하고 늑간·흉골 함몰, 콧날개 벌림을 확인한다'],
    ['color', '④ 피부색(청색증)·근긴장도·활동성을 사정한다'],
    ['spo2', '⑤ SpO₂를 확인하고 저체온·빈호흡·청색증 등 이상 소견 시 즉시 보고를 준비한다']
  ];
  var MEASURE_OPTS = [
    ['normal', '체중·신장·두위·흉위 모두 재태 주수에 적합한 정상 범위 — 기록한다', '재태 주수에 적합'],
    ['lowbw', '출생체중 2.5kg 미만(저출생체중아) — 보온·수유 강화·혈당 관찰·보고', '2.5kg 미만(저출생체중아)'],
    ['bigbaby', '출생체중 4.0kg 초과(거대아) — 저혈당·분만손상 관찰 강화·보고', '4.0kg 초과(거대아)'],
    ['ratio', '두위·흉위 비율 이상 — 수두증·소두증 의심, 담당에게 보고', '두위/흉위 비율 이상']
  ];
  var MEASURE_ROWS = [
    ['weight', '① 체중을 측정한다(출생체중·현재 체중 확인 — 신생아 체중계에 안전하게 눕힌다)'],
    ['length', '② 신장(키)을 측정한다(머리부터 발뒤꿈치까지)'],
    ['head', '③ 두위(머리둘레)를 측정한다(눈썹 위·뒤통수 가장 넓은 부위)'],
    ['chest', '④ 흉위(가슴둘레)를 측정해 두위와 비교한다(두위가 흉위보다 1~2cm 큰 것이 정상)']
  ];
  var CORD_OPTS = [
    ['clean', '멸균 소독솜과 생리식염수로 제대 주변을 청결히 닦고 건조하게 유지하며 기저귀를 제대 아래로 접는다', '정답 — 청결·건조·기저귀 제대 아래로'],
    ['water', '배꼽을 물에 담가 씻긴다', '함정 −2 (건조 유지가 원칙)'],
    ['overdiaper', '기저귀를 제대 위까지 올려 덮는다', '함정 −2 (소변·대변 오염·습기)'],
    ['tightclamp', '클램프를 더 세게 조인다', '함정 −2 (상처·출혈 위험)']
  ];
  /* 제대 주변 약간 붉고 축축 — STEP 7 분기 (newborn-routine) */
  var CORDQ_OPTS = [
    ['cordqok', '제대를 청결·건조하게 유지하고 발적·악취·농성 분비물이 있으면 제대염으로 보고한다', '정답 — 청결·건조 유지·제대염 징후 시 보고'],
    ['water', '배꼽을 물에 담가 씻긴다', '함정 −2 (건조 유지가 원칙)'],
    ['overdiaper', '기저귀를 제대 위까지 올린다', '함정 −2 (제대를 덮어 습기 유발)'],
    ['tightclamp', '클램프를 더 세게 조인다', '함정 −2 (상처·출혈 위험)']
  ];
  /* 제대염 — STEP 7 분기 */
  var OMPH_OPTS = [
    ['omphok', '제대염·패혈증을 의심해 즉시 보고하고 배양·항생제 처방을 준비하며 보온·활력징후를 관찰한다', '정답 — 즉시 보고·배양/항생제 준비·보온/V/S 관찰'],
    ['only', '소독만 하고 보고하지 않는다', '함정 −2 (전신 감염 위험 — 즉시 보고)'],
    ['water', '제대를 물로 불린다', '함정 −2 (건조 유지가 원칙)'],
    ['undress', '체온이 높으니 옷을 벗겨 둔다', '함정 −2 (신생아 저체온·불안정 위험)']
  ];
  /* 소독제 접촉 피부염 — STEP 7 분기 */
  var GELALLERGY_OPTS = [
    ['allergyok', '자극·알레르기를 의심해 순한 생리식염수로 닦고 보고하며 대체 소독제를 담당에게 확인한다', '정답 — 생리식염수 세척·보고·대체 소독제 확인'],
    ['repeat', '같은 소독제를 여러 번 바른다', '함정 −2 (자극이 악화)'],
    ['rub', '문지르고 그대로 둔다', '함정 −2 (피부 손상이 심해짐)'],
    ['noreport', '보고하지 않는다', '함정 −2 (피부 상태 기록·보고 필요)']
  ];
  /* 제대 출혈 — STEP 7 분기 */
  var CORDBLEED_OPTS = [
    ['bleedok', '멸균 거즈로 직접 압박하고 활력징후·출혈량을 확인해 담당에게 즉시 보고한다', '정답 — 직접 압박·V/S/출혈량 확인·즉시 보고'],
    ['removeclamp', '클램프를 임의로 떼고 지켜본다', '함정 −2 (출혈이 계속될 수 있음)'],
    ['wash', '물로 씻어 낸다', '함정 −2 (감염·출혈 악화 위험)'],
    ['later', '다음 라운드에 보고한다', '함정 −2 (즉시 압박·보고 필요)']
  ];
  var CORD_ROWS = [
    ['vessels', '① 제대 잔단의 혈관 수(동맥 2개·정맥 1개)를 확인한다'],
    ['clamp', '② 제대 클램프가 단단히 고정되어 있는지 확인한다(느슨하면 재고정·보고, 임의로 세게 조이지 않는다)'],
    ['sign', '③ 출혈·발적·부종·악취·삼출물(감염 징후)이 있는지 사정한다'],
    ['clean', '④ 멸균 소독솜과 생리식염수로 제대 주변을 청결히 닦는다'],
    ['dry', '⑤ 건조하게 유지하고 기저귀를 제대(배꼽) 아래로 접어 통풍을 유지한다']
  ];
  var VITK_OPTS = [
    ['vastus', '비타민 K 1mg을 대퇴부 외측광근에 근주한다(처방·용량 확인, 26~27G 주사침)', '정답 — 대퇴부 외측광근 근주'],
    ['gluteal', '둔부(엉덩이)에 근주한다', '함정 −2 (좌골신경 손상 위험 — 금기)'],
    ['deltoid', '상완 삼각근에 근주한다', '함정 −2 (신생아 근육량 부족)'],
    ['abdomen', '복부에 피하주사한다', '함정 −2 (근주 부위·경로 오류)']
  ];
  var PREVENT_ROWS = [
    ['eye', '① 처방을 확인하고 눈 예방(처방 안연고 — 에리스로마이신)을 양쪽 아래 눈꺼풀 결막낭에 안쪽→가쪽으로 적용한다'],
    ['vitk', '② 비타민 K 1mg을 대퇴부 외측광근에 근주한다(처방·용량 확인)'],
    ['band', '③ 신생아 식별 팔찌(엄마↔아기 대조: 이름·성별·출생일시·체중·어머니 이름)가 정확한지 다시 확인한다'],
    ['tag', '④ 팔찌·보안 태그가 단단히 고정되어 있는지(헐거움·조임) 확인한다'],
    ['foot', '⑤ 발도장을 채취해 어머니 기록과 대조한다']
  ];
  var HEEL_OPTS = [
    ['heel', '발뒤꿈치 가쪽(외측)을 채혈하고, 혈당 <40mg/dL(또는 증상 시 <45)이면 저혈당으로 즉시 보고·수유·포도당 처방 준비를 한다', '정답 — 발뒤꿈치 가쪽 채혈·저혈당 기준·보고'],
    ['toe', '엄지발가락 끝을 찔러 채혈한다', '함정 −2 (신경·골수염 위험)'],
    ['center', '발뒤꿈치 중앙을 깊게 찌른다', '함정 −2 (골막·골수염 위험)'],
    ['medial', '발바닥 안쪽(내측)을 찔러 채혈한다', '함정 −2 (내측 신경 위험 — 가쪽 채혈)']
  ];
  /* 황달 — STEP 9 분기 */
  var JAUNDICE_OPTS = [
    ['jaundiceok', '황달 범위·수유·배설을 사정해 담당에게 즉시 보고하고 빌리루빈 측정·광선요법을 준비한다', '정답 — 황달 범위/수유/배설 사정·즉시 보고·빌리루빈/광선요법 준비'],
    ['normal', '정상 황달이라며 안심시킨다', '함정 −2 (범위·수유 저하는 병적 황달을 시사)'],
    ['sun', '햇빛에 오래 노출시킨다', '함정 −2 (화상·탈수 위험)'],
    ['stopfeed', '수유를 중단한다', '함정 −2 (수유·수분 유지가 중요)']
  ];
  /* 저혈당 — STEP 9 분기 */
  var HYPO_OPTS = [
    ['hypook', '즉시 수유·정맥 포도당 처방 준비를 하고 담당에게 보고하며 혈당·체온·호흡을 재확인한다', '정답 — 즉시 수유·포도당 처방 준비·담당 보고·재확인'],
    ['wait', '정상이라며 다음 수유까지 기다린다', '함정 −2 (저혈당은 뇌손상 위험)'],
    ['water', '물만 먹인다', '함정 −2 (당질·포도당 보충 필요)'],
    ['temponly', '체온만 재고 끝낸다', '함정 −2 (혈당 재확인·보고 필요)']
  ];
  /* 수유 후 사래·청색증 — STEP 9 분기 */
  var CHOKING_OPTS = [
    ['chokeok', '즉시 수유를 멈추고 옆으로 눕혀 기도 분비물을 배출시키며 산소·흡인 준비 후 담당을 호출한다', '정답 — 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출'],
    ['continue', '계속 수유를 시킨다', '함정 −2 (흡인·질식 위험)'],
    ['sleep', '바로 눕혀 잠들게 한다', '함정 −2 (기도 확보가 먼저)'],
    ['hitback', '등을 세게 때린다', '함정 −2 (손상 위험 — 지침에 따름)']
  ];
  var OBSERVE_ROWS = [
    ['feed', '① 조기 수유(생후 30분~1시간 이내)·피부 대 피부 접촉(캥거루 케어)을 권장하고 수유·구토·흡인·트림 여부를 관찰한다'],
    ['stool', '② 첫 소변(24시간 이내)·첫 태변(24~48시간 이내)의 양·색·횟수를 확인한다'],
    ['jaundice', '③ 피부·공막의 황달(노란기) 범위를 확인한다(머리→가슴→배→사지)'],
    ['glucose', '④ 저혈당 위험(조산아·거대아·당뇨모체아·저체온)을 확인하고 발뒤꿈치 가쪽 채혈로 혈당을 확인한다(저혈당 <40mg/dL)'],
    ['safety', '⑤ 손위생·장갑·기구 멸균 등 감염 예방 수칙을 지키고 팔찌·보안 태그 고정을 확인한다']
  ];
  var FIN_ROWS = [
    ['swaddle', '① 신생아를 포대기로 안전하게 감싸고 앙와위(똑바로 눕히기 — SIDS 예방)로 편안하게 눕힌다'],
    ['thermoedu', '② 보호자에게 체온 유지(모자·담요·피부 접촉)와 수유(조기 수유·수유 후 트림)를 교육한다'],
    ['boweledu', '③ 배변·배뇨(첫 태변·첫 소변) 관찰과 제대 관리(청결·건조, 기저귀를 제대 아래로)를 교육한다'],
    ['warnedu', '④ 황달·위험 신호(체온저하·호흡곤란·청색증·축 처짐·수유 거부·경련·제대 감염 징후) 시 즉시 보고하도록 교육한다'],
    ['safehold', '⑤ 신생아를 안전하게 지지(머리·목 지지)하고 보온을 유지한 채 상태·관찰 결과를 어머니에게 설명한다']
  ];
  /* 보호자 불안·교육 거부 — STEP 10 분기 */
  var ANXIOUS_OPTS = [
    ['anxiousok', '안전하게 머리·목을 지지하는 방법과 손위생을 시범 보이고 보호자가 직접 해보도록 확인한다', '정답 — 시범·재시범 교육·확인'],
    ['dismiss', '“알아서 하세요”라고 말한다', '함정 −2 (교육·지지 필요)'],
    ['nomtouch', '아기를 만지지 못하게 한다', '함정 −2 (협조를 막음)'],
    ['handover', '교육 없이 아기를 건넨다', '함정 −2 (낙상·손상 위험)']
  ];
  var RECORD_RESPS_UI = [
    '신생아 상태·관찰 결과(체온·제대·배설·수유)를 어머니에게 설명하고 이상 시 즉시 알리도록 교육함',
    '포대기로 안정하고 앙와위(똑바로 눕히기)로 눕혀 보온을 유지함',
    '마무리 손위생(6단계)을 시행하고 사용한 물품을 정리함',
    '보호자의 불안·질문에 시범·재시범으로 응대하고 손위생을 교육함'
  ];
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'warmer': return '<svg viewBox="0 0 48 48"><rect x="9" y="6" width="30" height="11" rx="4" ' + f('#eaf6ff') + o + '/><path d="M15 13 h18" stroke="#e8a23c" stroke-width="3" stroke-linecap="round"/><path d="M14 20 c0 6 4 8 10 8 s10 -2 10 -8" fill="none" ' + o + '/><path d="M10 34 h28 a3 3 0 0 1 3 3 v3 h-34 v-3 a3 3 0 0 1 3 -3 z" ' + f('#f7fbff') + o + '/><path d="M15 40 v3 M33 40 v3" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'towel': return '<svg viewBox="0 0 48 48"><rect x="8" y="13" width="32" height="24" rx="5" ' + f('#fbf4ea') + o + '/><path d="M8 21 h32 M8 29 h32" stroke="#d9c6a8" stroke-width="2.2" stroke-linecap="round"/><path d="M34 13 v24" stroke="#d9c6a8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'hat': return '<svg viewBox="0 0 48 48"><path d="M10 32 c0 -11 6 -18 14 -18 s14 7 14 18 z" ' + f('#f7d9e2') + o + '/><rect x="8" y="30" width="32" height="8" rx="4" ' + f('#fbe9ef') + o + '/><circle cx="24" cy="10" r="4" ' + f('#ffffff') + o + '/></svg>';
      case 'scale': return '<svg viewBox="0 0 48 48"><path d="M7 20 c6 -6 28 -6 34 0 l-3 5 h-28 z" ' + f('#eef5fb') + o + '/><rect x="7" y="25" width="34" height="12" rx="3" ' + f('#ffffff') + o + '/><rect x="17" y="29" width="14" height="5" rx="1.5" ' + f('#cfe9fb') + o + '/><path d="M11 37 v4 M37 37 v4" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><circle cx="19" cy="22" r="11" ' + f('#fbf4ea') + o + '/><circle cx="19" cy="22" r="5" ' + f('#ffffff') + o + '/><path d="M30 22 c7 2 10 8 8 16 M33 25 h5 M35 31 h5 M34 37 h6" fill="none" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'thermo': return '<svg viewBox="0 0 48 48"><path d="M19 8 a5 5 0 0 1 10 0 v20 a9 9 0 1 1 -10 0 z" ' + f('#ffffff') + o + '/><path d="M24 16 v16" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/><circle cx="24" cy="35" r="4.5" ' + f('#f7c9d3') + o + '/><path d="M33 14 h5 M33 20 h4 M33 26 h5" stroke="' + OUT + '" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'steth': return '<svg viewBox="0 0 48 48"><path d="M13 7 v14 c0 8 5 12 11 12 s11 -4 11 -12 V7" fill="none" ' + o + '/><path d="M24 33 v5 c0 4 3 6 7 6 c5 0 8 -4 8 -9" fill="none" ' + o + '/><circle cx="39" cy="31" r="4.2" ' + f('#cfe9fb') + o + '/><path d="M11 7 h4 M33 7 h4" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="12" width="26" height="24" rx="4" ' + f('#ffffff') + o + '/><path d="M13 18 l5 5 M18 18 l-5 5 M20 24 l5 5 M25 24 l-5 5" stroke="#9db6c9" stroke-width="1.8" stroke-linecap="round"/><path d="M36 12 v22" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="36" cy="10" r="3.6" ' + f('#eaf6ff') + o + '/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><path d="M8 20 a5 5 0 0 1 5 -5 h22 a5 5 0 0 1 5 5 v8 a5 5 0 0 1 -5 5 h-22 a5 5 0 0 1 -5 -5 z" ' + f('#f7fbff') + o + '/><rect x="17" y="20" width="14" height="8" rx="2" ' + f('#cfe9fb') + o + '/><circle cx="11.5" cy="21" r="1.6" ' + f('#9db6c9') + '/><circle cx="11.5" cy="27" r="1.6" ' + f('#9db6c9') + '/></svg>';
      case 'diaper': return '<svg viewBox="0 0 48 48"><path d="M9 14 h30 v8 c0 9 -7 16 -15 16 s-15 -7 -15 -16 z" ' + f('#f7fbff') + o + '/><path d="M9 20 h30" stroke="#9db6c9" stroke-width="2" stroke-linecap="round"/><path d="M19 22 c2 4 2 8 0 12 M29 22 c-2 4 -2 8 0 12" fill="none" stroke="#9db6c9" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'sanitizer': return '<svg viewBox="0 0 48 48"><rect x="17" y="19" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="24" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 19 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="14" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'coldmetal': return '<svg viewBox="0 0 48 48"><rect x="10" y="16" width="24" height="18" rx="4" ' + f('#e6f6fb') + o + '/><path d="M14 22 h16 M14 28 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M30 10 c3 4 3 7 0 9 c-3 -2 -3 -5 0 -9 z" ' + f('#9fd0f5') + '/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'dirtygauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="12" width="26" height="24" rx="4" ' + f('#ffe9ee') + o + '/><path d="M13 18 l5 5 M18 18 l-5 5 M20 24 l5 5 M25 24 l-5 5" stroke="#c58a99" stroke-width="1.8" stroke-linecap="round"/><circle cx="27" cy="31" r="2.2" ' + f('#f7c9d3') + '/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'earthermo': return '<svg viewBox="0 0 48 48"><path d="M14 14 c0 -6 5 -9 10 -9 s10 3 10 9 c0 5 -3 8 -6 10 l-2 8 h-9 l-1 -8 c-2 -2 -2 -5 -2 -10 z" ' + f('#ffe9ee') + o + '/><rect x="19" y="30" width="7" height="12" rx="3" ' + f('#ffffff') + o + '/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/차가운|젖은 수건/.test(n) && /금속/.test(n)) return 'coldmetal';
    if (/비멸균/.test(n)) return 'dirtygauze';
    if (/성인용/.test(n)) return 'earthermo';
    if (/복사 온열기|방사 보온기/.test(n)) return 'warmer';
    if (/수건|담요/.test(n)) return 'towel';
    if (/모자/.test(n)) return 'hat';
    if (/체중계/.test(n)) return 'scale';
    if (/줄자/.test(n)) return 'tape';
    if (/체온계/.test(n)) return 'thermo';
    if (/청진기/.test(n)) return 'steth';
    if (/거즈|면봉|소독솜/.test(n)) return 'gauze';
    if (/팔찌|ID/.test(n)) return 'band';
    if (/기저귀/.test(n)) return 'diaper';
    if (/손소독/.test(n)) return 'sanitizer';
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
  var MOTHERS = ['김OO', '박OO', '이OO', '최OO', '정OO'];

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '김OO', sex: '남', age: 0, regNo: '20261225', birth: '2026-12-25', room: '분만실', dx: '신생아 기본 간호 — 체온 유지·제대 관리·신생아 사정', cc: '……(조용히 잠, 모유 수유 중)' };
    var m = /([가-힣A-Za-z]{1,5})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); p.birth = '2026-12-25'; }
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
    p.age = Number(p.age) || 0;
    return p;
  }
  function motherNameOf(pt) {
    var r = String((pt && pt.regNo) || '0');
    var d = r.charCodeAt(r.length - 1) || 0;
    return MOTHERS[d % MOTHERS.length];
  }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '신생아 기본 간호 처방 — 어머니와 신원 확인 후 체온·호흡·제대·배설·수유 상태를 사정하세요.';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function nbLabel() { return 'APGAR ' + S.apgar1 + '/' + S.apgar5 + ' · 재태 ' + S.gest + '주'; }
  function sexTxt() { return S.patient.sex === '여' ? '여아' : '남아'; }
  function vitalsText() {
    return 'BT ' + Number(S.temp).toFixed(1) + '℃ · HR ' + S.hr + '회/분 · RR ' + S.rr + '회/분 · SpO₂ ' + S.spo2 + '%';
  }
  function measureText() {
    return '체중 ' + Number(S.bw).toFixed(1) + 'kg · 신장 ' + S.len + 'cm · 두위 ' + S.head + 'cm · 흉위 ' + S.chest + 'cm';
  }
  function bandText() {
    return S.patient.name + ' · ' + sexTxt() + ' · ' + S.bornAt + ' · ' + Number(S.bw).toFixed(1) + 'kg · 어머니 ' + S.mother;
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, history: false, risk: false, rx: false }, ev: '', evOk: false }; }
  function newWarm() { return { rows: { warmer: false, draft: false, towel: false, replace: false, hat: false }, trap1: false, trap2: false }; }
  function newApgar() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { appearance: false, pulse: false, grimace: false, activity: false, respiration: false } }; }
  function newVitals() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { temp: false, hr: false, rr: false, color: false, spo2: false } }; }
  function newMeasure() { return { opt: '', optOk: false, rows: { weight: false, length: false, head: false, chest: false } }; }
  function newCord() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { vessels: false, clamp: false, sign: false, clean: false, dry: false }, trap: false }; }
  function newPrevent() { return { opt: '', optOk: false, rows: { eye: false, vitk: false, band: false, tag: false, foot: false }, trap: false }; }
  function newObserve() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { feed: false, stool: false, jaundice: false, glucose: false, safety: false } }; }
  function newFinish() { return { rows: {}, trap: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── 분기 판정 ── */
  function apgarEvType() { if (!S) return ''; if (S.lowapgar) return 'lowapgar'; return ''; }
  function apgarEvOpts() { return apgarEvType() === 'lowapgar' ? LOWAPGAR_OPTS : []; }
  function apgarEvGood() { return 'lowok'; }
  function apgarEvTitle() {
    if (apgarEvType() === 'lowapgar') return '1분 APGAR ' + S.apgar1 + '점 · 5분 ' + S.apgar5 + '점 — 7점 미만(저APGAR)입니다. 즉시 보고와 응급 소생 준비가 필요합니다!';
    return '';
  }
  function vitalsEvType() { if (!S) return ''; if (S.cold) return 'cold'; if (S.tachypnea) return 'tachypnea'; return ''; }
  function vitalsEvOpts() {
    var k = vitalsEvType();
    if (k === 'cold') return COLD_OPTS;
    if (k === 'tachypnea') return TACHYPNEA_OPTS;
    return [];
  }
  function vitalsEvGood() { return vitalsEvType() === 'cold' ? 'coldok' : 'tachyok'; }
  function vitalsEvTitle() {
    if (vitalsEvType() === 'cold') return '체온 ' + Number(S.temp).toFixed(1) + '℃ — 정상 범위(36.5~37.5℃) 미만(저체온)이고 무기력·수유 저하가 있습니다!';
    if (vitalsEvType() === 'tachypnea') return '호흡수 ' + S.rr + '회/분(정상 30~60회/분)이고 늑간 함몰·콧날개 벌림이 보입니다 — 빈호흡·호흡곤란입니다!';
    return '';
  }
  function measureCorrect() {
    if (!S) return 'normal';
    if (S.bigBaby) return 'bigbaby';
    if (S.lowWeight) return 'lowbw';
    if (S.ratioAbn) return 'ratio';
    return 'normal';
  }
  function cordEvType() {
    if (!S) return '';
    if (S.cordBleed) return 'cordBleed';
    if (S.omphalitis) return 'omphalitis';
    if (S.gelAllergy) return 'gelAllergy';
    if (S.cordQ) return 'routine';
    return '';
  }
  function cordEvOpts() {
    var k = cordEvType();
    if (k === 'cordBleed') return CORDBLEED_OPTS;
    if (k === 'omphalitis') return OMPH_OPTS;
    if (k === 'gelAllergy') return GELALLERGY_OPTS;
    if (k === 'routine') return CORDQ_OPTS;
    return [];
  }
  function cordEvGood() {
    var k = cordEvType();
    if (k === 'cordBleed') return 'bleedok';
    if (k === 'omphalitis') return 'omphok';
    if (k === 'gelAllergy') return 'allergyok';
    return 'cordqok';
  }
  function cordEvTitle() {
    var k = cordEvType();
    if (k === 'cordBleed') return '제대 잔단 클램프 옆에서 선홍색 피가 계속 배어 나와 옷에 혈흔이 있습니다 — 제대 출혈입니다!';
    if (k === 'omphalitis') return '제대 주변이 발적·부종되고 누런 분비물과 악취가 나며 체온 ' + Number(S.temp).toFixed(1) + '℃입니다 — 제대염이 의심됩니다!';
    if (k === 'gelAllergy') return '제대 주변이 붉어지고 발진이 생겼습니다 — 소독제 접촉 피부염(알레르기)이 의심됩니다!';
    if (k === 'routine') return '제대 주변이 약간 붉고 축축해 보입니다 — 청결·건조 유지와 제대염 징후 사정이 필요합니다!';
    return '';
  }
  function observeEvType() {
    if (!S) return '';
    if (S.choking) return 'choking';
    if (S.hypoglycemia) return 'hypoglycemia';
    if (S.jaundice) return 'jaundice';
    return '';
  }
  function observeEvOpts() {
    var k = observeEvType();
    if (k === 'choking') return CHOKING_OPTS;
    if (k === 'hypoglycemia') return HYPO_OPTS;
    if (k === 'jaundice') return JAUNDICE_OPTS;
    return [];
  }
  function observeEvGood() {
    var k = observeEvType();
    if (k === 'choking') return 'chokeok';
    if (k === 'hypoglycemia') return 'hypook';
    return 'jaundiceok';
  }
  function observeEvTitle() {
    var k = observeEvType();
    if (k === 'choking') return '수유 직후 아기 얼굴이 파랗게 변하고 숨이 힘들어합니다(SpO₂ ' + S.spo2 + '%) — 수유 후 사래·청색증입니다!';
    if (k === 'hypoglycemia') return '혈당이 ' + S.glucose + 'mg/dL이고 아기가 축 처져 잘 빨지 못합니다 — 신생아 저혈당입니다!';
    if (k === 'jaundice') return '생후 2일 아기의 황달이 얼굴·가슴에서 배까지 번지고 잘 먹지 않습니다 — 황달이 진행 중입니다!';
    return '';
  }
  function finishEvType() { if (!S) return ''; if (S.anxious) return 'anxious'; return ''; }
  function finishEvOpts() { return finishEvType() === 'anxious' ? ANXIOUS_OPTS : []; }
  function finishEvGood() { return 'anxiousok'; }
  function finishEvTitle() {
    if (finishEvType() === 'anxious') return '보호자: “아기 목을 어떻게 잡아야 하나요?” — 초산모가 안아 보는 것도 무섭고 손 씻으라고 해서 부담스러워합니다!';
    return '';
  }
  function finRows() { return FIN_ROWS; }

  function checkReady() {
    if (!S) return false;
    var c = S.check;
    return S.hygList.main.count > 0 && c.askOk && CHECK_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function warmReady() {
    if (!S) return false;
    return WARM_ROWS.every(function (r) { return S.warm.rows[r[0]]; });
  }
  function apgarReady() {
    if (!S) return false;
    if (apgarEvType()) { if (!S.apgar.evOk) return false; }
    else if (!S.apgar.optOk) return false;
    return APGAR_ROWS.every(function (r) { return S.apgar.rows[r[0]]; });
  }
  function vitalsReady() {
    if (!S) return false;
    if (vitalsEvType()) { if (!S.vitals.evOk) return false; }
    else if (!S.vitals.optOk) return false;
    return VITALS_ROWS.every(function (r) { return S.vitals.rows[r[0]]; });
  }
  function measureReady() {
    if (!S) return false;
    return S.measure.optOk && MEASURE_ROWS.every(function (r) { return S.measure.rows[r[0]]; });
  }
  function cordReady() {
    if (!S) return false;
    if (cordEvType()) { if (!S.cord.evOk) return false; }
    else if (!S.cord.optOk) return false;
    return CORD_ROWS.every(function (r) { return S.cord.rows[r[0]]; });
  }
  function preventReady() {
    if (!S) return false;
    return S.prevent.optOk && PREVENT_ROWS.every(function (r) { return S.prevent.rows[r[0]]; });
  }
  function observeReady() {
    if (!S) return false;
    if (observeEvType()) { if (!S.observe.evOk) return false; }
    else if (!S.observe.optOk) return false;
    return OBSERVE_ROWS.every(function (r) { return S.observe.rows[r[0]]; });
  }
  function finishReady() {
    if (!S) return false;
    var f = S.finish;
    if (finishEvType() && !f.evOk) return false;
    if (!FIN_ROWS.every(function (r) { return !!f.rows[r[0]]; })) return false;
    if (S.hygList.fin.count < 1) return false;
    return true;
  }
  function recordChecks() {
    var c1 = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 산모 성함을 확인해 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름)를 어머니 팔찌·기록과 대조했으며 출생 정보·재태 주수·출생력·알레르기·위험 요인을 사정했다';
    var c2 = '복사 온열기(방사 보온기)를 예열하고 드래프트를 차단한 뒤 마른 따뜻한 수건으로 양수·분비물을 닦아 증발성 열 손실을 예방하고 젖은 수건을 즉시 교체·모자를 씌웠다';
    var c3 = 'APGAR 점수(1분·5분 — 외관·맥박·반사·근긴장·호흡 0~10점)를 사정하고 저APGAR(<7점) 시 응급 소생 준비·즉시 보고를 시행했다';
    var c4 = '신생아 활력징후 — 액와 체온 36.5~37.5℃·심박수 110~160회/분·호흡수 30~60회/분·SpO₂·피부색(청색증)·근긴장도·활동성을 사정하고 이상 소견 시 보고·대응했다';
    var c5 = '신체 계측(체중·신장·두위·흉위)을 시행하고 저출생체중(2.5kg 미만)·거대아(4.0kg 초과)·두위/흉위 비율 이상을 감별했다';
    var c6 = '제대 관리 — 제대 잔단 혈관 수(동맥 2개·정맥 1개)·클램프 상태·출혈/발적/악취/삼출(감염 징후)을 확인하고 멸균 소독솜과 생리식염수로 청결·건조 유지하며 기저귀를 제대 아래로 접었다';
    var c7 = '예방 처치 — 처방 안연고(에리스로마이신) 양안 적용·비타민 K 1mg 대퇴부 외측광근 근주를 확인하고 신생아 식별 팔찌(엄마↔아기 대조)·보안 태그·발도장을 확인했다';
    var c8 = '안전·감염 예방 및 저혈당/황달 관찰 — 조기 수유·피부 대 피부 접촉 권장, 첫 태변(24~48시간)·첫 소변(24시간 이내) 확인, 발뒤꿈치 가쪽 채혈 기준(<40mg/dL) 확인, 황달 범위 관찰';
    var c9 = '포대기·앙와위(똑바로 눕히기 — SIDS 예방)로 안정하고 보호자 교육(체온·수유·배변/배뇨·제대 관리·황달/위험 신호 시 즉시 보고) 후 마무리 손위생(6단계)을 시행했다';
    return [c1, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(남/0). 분만실 · “조용히 잠, 모유 수유 중”이라고 함. 처방: 신생아 기본 간호 처방 — 어머니와 신원 확인 후 체온·호흡·제대·배설·수유 상태를 사정하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 28, name: '28 신생아 기본 간호', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      gest: cs.gest, bw: cs.bw, len: cs.len, head: cs.head, chest: cs.chest,
      apgar1: cs.apgar1, apgar5: cs.apgar5,
      temp: cs.temp, hr: cs.hr, rr: cs.rr, spo2: cs.spo2, glucose: cs.glucose,
      ageTxt: cs.ageTxt, bornAt: cs.bornAt, birthType: cs.birthType, risk: cs.risk, feed: cs.feed, stool: cs.stool,
      cordQ: !!cs.cordQ, cold: !!cs.cold, tachypnea: !!cs.tachypnea, omphalitis: !!cs.omphalitis, gelAllergy: !!cs.gelAllergy,
      hypoglycemia: !!cs.hypoglycemia, choking: !!cs.choking, jaundice: !!cs.jaundice, cordBleed: !!cs.cordBleed, anxious: !!cs.anxious,
      lowapgar: !!(cs.lowapgar || cs.apgar5 < 7),
      lowWeight: cs.bw < 2.5, bigBaby: cs.bw > 4.0, ratioAbn: (cs.head - cs.chest >= 3) || (cs.head < cs.chest),
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), warm: newWarm(), apgar: newApgar(), vitals: newVitals(), measure: newMeasure(), cord: newCord(), prevent: newPrevent(), observe: newObserve(), finish: newFinish(), record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {}
    };
    st.mother = motherNameOf(pt);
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
    var d = document.createElement('div'); d.className = 'nb-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.nb-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — nb_*.webp + 카트)
     ═══════════════════════════════════════════════════════════════ */
  function nbimg(href, x, y, w, h, fit) {
    return '<image href="assets/nb/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function nbSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + nbimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return nbSceneImg('nb_supplies.webp'); }
  function apgarTempScene() { return nbSceneImg('nb_apgar_temp.webp'); }
  function cordScene() { return nbSceneImg('nb_cord.webp'); }
  function measureScene() { return nbSceneImg('nb_measure.webp'); }
  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="nb-root" id="nb-root">' +
      '<header class="nb-top">' +
        '<button type="button" class="nb-home" data-act="nb-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="nb-ttl"><small>확장 임상 술기 28 · 신생아 기본 간호</small><b>신생아 기본 간호 · 체온 유지 · APGAR · 제대 관리 · 신생아 사정</b></div>' +
        '<div class="nb-hudsp"></div>' +
        '<div class="nb-hudright">' +
          '<button type="button" class="nb-pill" id="nb-hyg-soap" data-act="nb-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="nb-pill" id="nb-hyg-gel" data-act="nb-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="nb-clock">⏱ <span id="nb-elapsed">00:00</span><em>/ 15:00</em></div>' +
          '<div class="nb-score" id="nb-score">100<small>점</small><em id="nb-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="nb-chartbtn" data-act="nb-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="nb-stepbar"><b id="nb-steplabel">1/11 물품 준비</b><button type="button" class="nb-rxchip" id="nb-rxchip" aria-label="현재 처방"></button><div class="nb-prog" id="nb-prog"></div></div>' +
      '<div class="nb-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="nb-inst-tx"></p><div class="nb-ctawrap" id="nb-cta"></div></div>' +
      '<div class="nb-body">' +
        '<main class="nb-stage" id="nb-stage">' +
          '<div class="nb-frame" id="nb-frame">' +
            '<svg class="nb-svg" id="nb-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="nb-ov" id="nb-ov"></div>' +
          '</div>' +
          '<div class="nb-toasts" id="nb-toasts"></div>' +
        '</main>' +
        '<aside class="nb-tray" id="nb-tray">' +
          '<div class="nb-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="nb-traytitle">필요한 물품</span></b><small id="nb-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="nb-tray-list" id="nb-tray-list"></div>' +
          '<div class="nb-tray-ind" id="nb-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="nb-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--nb-vh', h + 'px');
      M.root.style.setProperty('--nb-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#nb-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#nb-elapsed'), score: host.querySelector('#nb-score'), delta: host.querySelector('#nb-delta'),
      hygSoap: host.querySelector('#nb-hyg-soap'), hygGel: host.querySelector('#nb-hyg-gel'),
      steplabel: host.querySelector('#nb-steplabel'), prog: host.querySelector('#nb-prog'), instTx: host.querySelector('#nb-inst-tx'),
      stage: host.querySelector('#nb-stage'), frame: host.querySelector('#nb-frame'), svg: host.querySelector('#nb-svg'), ov: host.querySelector('#nb-ov'),
      cta: host.querySelector('#nb-cta'), toasts: host.querySelector('#nb-toasts'), tray: host.querySelector('#nb-tray'), trayList: host.querySelector('#nb-tray-list'),
      trayInd: host.querySelector('#nb-tray-ind'), trayTitle: host.querySelector('#nb-traytitle'), traySub: host.querySelector('#nb-traysub'), fx: host.querySelector('#nb-fx'),
      rxchip: host.querySelector('#nb-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('nb-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '28nb|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__NBSIM_SESSION && window.__NBSIM_SESSION.key === sessionKey && window.__NBSIM_SESSION.S && !window.__NBSIM_SESSION.S.done) {
      S = window.__NBSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(28);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__NBSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['nb_supplies.webp', 'nb_apgar_temp.webp', 'nb_cord.webp', 'nb_measure.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/nb/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-nbsim', '1');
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
    document.documentElement.removeAttribute('data-nbsim');
    M = null;
    if (!keepSession) { window.__NBSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ nbsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__NBSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-nbsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('nb-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--nb-fw', w + 'px');
    M.root.style.setProperty('--nb-fl', fl + 'px');
    M.root.style.setProperty('--nb-ft', ft + 'px');
    M.root.style.setProperty('--nb-fh', h + 'px');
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
    if (id === 'finish') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'finish') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'nb-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="nb-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('nb-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">신생아</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'nb');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 차가운 금속·젖은 수건 방치·비멸균 거즈·성인용 귀 체온계는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 산모 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 산모 성함을 확인하고 엄마↔아기 팔찌를 대조하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '신원 대조·설명·출생 정보·위험 요인·처방 사정 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '손위생·산모 확인·신원 대조·출생 정보 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'warm') {
      var wr = S.warm;
      var missW = WARM_ROWS.filter(function (r) { return !wr.rows[r[0]]; });
      if (missW.length) return '복사 온열기 예열·드래프트 차단·마른 수건으로 양수 닦기·젖은 수건 교체·모자 착용 ' + (WARM_ROWS.length - missW.length) + '/' + WARM_ROWS.length + ' — ' + missW[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '복사 온열기·마른 수건·모자로 보온 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'apgar') {
      var ap = S.apgar;
      if (apgarEvType() && !ap.evOk) return '⚠ ' + apgarEvTitle() + ' 알맞게 대응하세요.';
      if (!apgarEvType() && !ap.optOk) return ap.opt ? 'APGAR 판정이 올바르지 않습니다 — 7점 이상은 정상, 1분·5분 점수를 모두 사정해 그대로 기록합니다 (−2).' : '① 1분·5분 APGAR 점수 판정을 고르세요 — 7점 이상 정상!';
      var missA = APGAR_ROWS.filter(function (r) { return !ap.rows[r[0]]; });
      if (missA.length) return 'APGAR 5요소(외관·맥박·반사·근긴장·호흡) ' + (APGAR_ROWS.length - missA.length) + '/' + APGAR_ROWS.length + ' — ' + missA[0][1].replace(/^[①②③④⑤]\s*/, '');
      return 'APGAR 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vitals') {
      var vt = S.vitals;
      if (vitalsEvType() && !vt.evOk) return '⚠ ' + vitalsEvTitle() + ' 알맞게 대응하세요.';
      if (!vitalsEvType() && !vt.optOk) return vt.opt ? '체온 측정 방법이 올바르지 않습니다 — 신생아는 액와 체온계로 측정합니다 (36.5~37.5℃) (−2).' : '① 액와 체온 측정 방법을 고르세요 — 36.5~37.5℃ 정상 범위!';
      var missV = VITALS_ROWS.filter(function (r) { return !vt.rows[r[0]]; });
      if (missV.length) return '활력징후(체온·HR·RR·피부색·SpO₂) ' + (VITALS_ROWS.length - missV.length) + '/' + VITALS_ROWS.length + ' — ' + missV[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '신생아 활력징후 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'measure') {
      var ms = S.measure;
      if (!ms.optOk) return ms.opt ? '계측 판정이 올바르지 않습니다 — 저출생체중(2.5kg 미만)·거대아(4.0kg 초과)·두위/흉위 비율 이상을 감별하세요 (−2).' : '① 신체 계측 판정을 고르세요 — 정상 범위·저출생체중·거대아·두위/흉위 비율 이상!';
      var missM = MEASURE_ROWS.filter(function (r) { return !ms.rows[r[0]]; });
      if (missM.length) return '신체 계측(체중·신장·두위·흉위) ' + (MEASURE_ROWS.length - missM.length) + '/' + MEASURE_ROWS.length + ' — ' + missM[0][1].replace(/^[①②③④]\s*/, '');
      return '신체 계측·감별 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'cord') {
      var cd = S.cord;
      if (cordEvType() && !cd.evOk) return '⚠ ' + cordEvTitle() + ' 알맞게 대응하세요.';
      if (!cordEvType() && !cd.optOk) return cd.opt ? '제대 청결·건조 방법이 올바르지 않습니다 — 멸균 소독솜·생리식염수로 청결히 닦고 건조 유지, 기저귀는 제대 아래로 (−2).' : '① 제대 청결·건조 방법을 고르세요 — 청결·건조·기저귀 제대 아래로!';
      var missCd = CORD_ROWS.filter(function (r) { return !cd.rows[r[0]]; });
      if (missCd.length) return '제대 관리(혈관·클램프·감염 징후·청결·건조) ' + (CORD_ROWS.length - missCd.length) + '/' + CORD_ROWS.length + ' — ' + missCd[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '제대 관리 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'prevent') {
      var pv = S.prevent;
      if (!pv.optOk) return pv.opt ? '비타민 K 근주 부위·방법이 올바르지 않습니다 — 대퇴부 외측광근에 1mg 근주합니다 (−2).' : '① 비타민 K 근주 부위·방법을 고르세요 — 대퇴부 외측광근!';
      var missP = PREVENT_ROWS.filter(function (r) { return !pv.rows[r[0]]; });
      if (missP.length) return '예방 처치(안연고·비타민 K·식별 팔찌·보안 태그·발도장) ' + (PREVENT_ROWS.length - missP.length) + '/' + PREVENT_ROWS.length + ' — ' + missP[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '예방 처치·식별 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'observe') {
      var ob = S.observe;
      if (observeEvType() && !ob.evOk) return '⚠ ' + observeEvTitle() + ' 알맞게 대응하세요.';
      if (!observeEvType() && !ob.optOk) return ob.opt ? '발뒤꿈치 채혈 기준이 올바르지 않습니다 — 발뒤꿈치 가쪽(외측) 채혈, 혈당 <40mg/dL이면 저혈당으로 보고합니다 (−2).' : '① 발뒤꿈치 채혈 기준·방법을 고르세요 — 가쪽(외측) 채혈·저혈당 <40mg/dL!';
      var missO = OBSERVE_ROWS.filter(function (r) { return !ob.rows[r[0]]; });
      if (missO.length) return '안전·감염 예방·저혈당/황달 관찰 ' + (OBSERVE_ROWS.length - missO.length) + '/' + OBSERVE_ROWS.length + ' — ' + missO[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '저혈당·황달 관찰 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      if (finishEvType() && !S.finish.evOk) return '⚠ ' + finishEvTitle() + ' 알맞게 대응하세요.';
      var missFr = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) return '포대기/앙와위 안정·보호자 교육 ' + (fr.length - missFr.length) + '/' + fr.length + ' — ' + missFr[0][1].replace(/^[①②③④⑤]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '포대기/앙와위 안정·보호자 교육·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·출생 정보·APGAR(1/5분)·V/S·체중/신장/두위/흉위·제대 상태·예방 처치·ID 대조·수유/소변/태변·보호자 반응·보고 여부를 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="nb-cd-in"><span class="nb-cd-ring"><i id="nb-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="nb-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="nb-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('nb-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('nb-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="nb-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="nb-lrow' + (on ? ' on' : '') + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="nb-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="nb-card nb-rxcard" id="nb-rxcard">' +
      '<div class="t">📋 처방 · <span class="nb-rxtp">신생아</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var h = rxCardHTML() +
      '<div class="nb-card nb-stepcard nb-linecard" id="nb-ckcard"><div class="t">🧼 손위생 · 산모 확인 · 신원 대조 &amp; 출생 정보 사정</div>' +
      '<div class="nb-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="nb-okmark">✓ 완료</b>' : '<b class="nb-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="nb-vitsub" style="margin-top:3px;">② 산모 확인 — 개방형 질문으로 성함을 묻고 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름)를 어머니 팔찌·기록과 대조합니다.</div>' +
      '<div class="nb-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('nb-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    h += CHECK_ROWS.map(function (r) { return lrow('nb-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="nb-tuberes"><span>신생아</span><b>' + esc(S.patient.name) + ' (' + sexTxt() + ') · 재태 ' + S.gest + '주 · ' + esc(S.ageTxt) + ' · ' + esc(S.patient.room) + '</b></div>' +
      '<div class="nb-tuberes"><span>신생아 팔찌</span><b>' + esc(bandText()) + '</b></div>' +
      '<div class="nb-tuberes"><span>출생 정보</span><b>' + Number(S.bw).toFixed(1) + 'kg · ' + esc(S.birthType) + ' · 모체 위험 ' + esc(S.risk) + ' · 알레르기 ' + esc(S.patient.allergy || '없음') + '</b></div>' +
      '<div class="nb-tuberes"><span>V/S · SpO₂</span><b id="nb-vitals-val">' + esc(vitalsText()) + '</b></div>' +
      '<div class="nb-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 산모 성함(개방형)·신생아 팔찌(엄마↔아기 대조)·출생 정보·재태 주수·출생력·알레르기/위험 요인을 꼭 사정하세요.</div></div>';
    return h;
  }
  function warmCardHTML() {
    var w = S.warm;
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-wmcard"><div class="t">🔥 복사 온열기 예열 · 드래프트 차단 · 마른 수건·모자로 보온</div>' +
      '<div class="nb-wdisp"><small>체온</small><b id="nb-warm-val">' + Number(S.temp).toFixed(1) + '<em> ℃</em></b><span>정상 36.5~37.5℃ · 복사 온열기 아래 보온</span></div>' +
      '<div class="nb-vitsub">출생 직후 체온 유지 — <b>따뜻하게 유지·마른 수건·모자</b> 순서로 누르세요 (열 손실 방치 −2!)</div>' +
      WARM_ROWS.map(function (r) { return lrow('nb-warm-row', r[0], w.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="nb-cta nb-cardbtn nb-dangerbtn" data-act="nb-warm-trap1">젖은 수건·차가운 금속 기구를 그대로 둔다</button>' +
      '<button type="button" class="nb-cta nb-cardbtn nb-dangerbtn" data-act="nb-warm-trap2">복사 온열기 밖에서 알몸으로 오래 노출한다</button>' +
      '<div class="nb-note">열 손실 방치 −2! · 신생아는 체표면적이 크고 갈색지방이 적어 저체온 위험이 큽니다 · 복사 온열기(방사 보온기) 예열·드래프트 차단·마른 따뜻한 수건으로 양수 닦기(증발성 열 손실 예방)·젖은 수건 즉시 교체·모자 착용으로 보온합니다.</div></div>';
    return h;
  }
  function apgarCardHTML() {
    var ap = S.apgar, ev = apgarEvType();
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-apcard"><div class="t">🩺 APGAR 점수 사정(1분·5분) — 외관·맥박·반사·근긴장·호흡</div>' +
      '<div class="nb-wdisp"><small>APGAR</small><b id="nb-ap-val">' + S.apgar1 + '<em> / </em>' + S.apgar5 + '<em> 점</em></b><span>1분 ' + S.apgar1 + '점 · 5분 ' + S.apgar5 + '점 · 7점 이상 정상</span></div>';
    if (ev) {
      h += '<div class="nb-tuberes bad"><span>저APGAR(&lt;7점)</span><b>' + esc(apgarEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="nb-optrow">' +
        apgarEvOpts().map(function (o) {
          var cls = ap.ev === o[0] ? (ap.evOk ? ' on' : ' bad') : '';
          return optbtn('nb-apgar-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="nb-vitsub">① 1분·5분 APGAR 점수 판정을 고르세요 — <b>7점 이상 정상</b>!</div>' +
        '<div class="nb-optrow">' +
        APGAR_OPTS.map(function (o) {
          var cls = ap.opt === o[0] ? (ap.optOk ? ' on' : ' bad') : '';
          return optbtn('nb-apgar-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += APGAR_ROWS.map(function (r) { return lrow('nb-apgar-row', r[0], ap.rows[r[0]], r[1]); }).join('') +
      '<div class="nb-note">APGAR는 1분·5분에 각각 사정합니다 — 외관(피부색)·맥박(≥100회/분)·반사(울음·찡그림)·근긴장도(사지 굴곡)·호흡(울음·호흡수) 각 0~2점, 합계 0~10점 · 7점 이상 정상, 4~6점 중등도, 3점 이하 심한 질식 · 7점 미만(저APGAR)이면 즉시 보고·응급 소생 준비!</div></div>';
    return h;
  }
  function vitalsCardHTML() {
    var vt = S.vitals, ev = vitalsEvType();
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-vtcard"><div class="t">🌡 신생아 활력징후 — 액와 체온 · HR · RR · SpO₂ · 피부색</div>' +
      '<div class="nb-wdisp"><small>V/S</small><b id="nb-vt-val">' + Number(S.temp).toFixed(1) + '<em> ℃</em> · ' + S.hr + '<em>회</em> · ' + S.rr + '<em>회</em></b><span>HR 110~160회/분 · RR 30~60회/분 · SpO₂ ' + S.spo2 + '% · 체온 36.5~37.5℃</span></div>';
    if (ev) {
      var lb = ev === 'cold' ? '저체온(미숙아)' : '빈호흡·호흡곤란';
      h += '<div class="nb-tuberes bad"><span>' + lb + '</span><b>' + esc(vitalsEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="nb-optrow">' +
        vitalsEvOpts().map(function (o) {
          var cls = vt.ev === o[0] ? (vt.evOk ? ' on' : ' bad') : '';
          return optbtn('nb-vitals-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="nb-vitsub">① 액와 체온 측정 방법을 고르세요 — <b>액와 체온계로 측정, 정상 36.5~37.5℃</b>!</div>' +
        '<div class="nb-optrow">' +
        TEMP_OPTS.map(function (o) {
          var cls = vt.opt === o[0] ? (vt.optOk ? ' on' : ' bad') : '';
          return optbtn('nb-vitals-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += VITALS_ROWS.map(function (r) { return lrow('nb-vitals-row', r[0], vt.rows[r[0]], r[1]); }).join('') +
      '<div class="nb-note">정상 범위 — 액와 체온 36.5~37.5℃ · 심박수 110~160회/분 · 호흡수 30~60회/분 · SpO₂ 95% 이상 · 저체온(35.6℃)·빈호흡(72회/분)+늑간 함몰·청색증은 즉시 보고·중재! · 간헐적 호흡정지(5~10초)는 정상일 수 있으나 청색증·서맥 동반 시 병적입니다.</div></div>';
    return h;
  }
  function measureCardHTML() {
    var ms = S.measure;
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-mscard"><div class="t">📏 신체 계측 — 체중 · 신장 · 두위 · 흉위</div>' +
      '<div class="nb-wdisp"><small>계측</small><b id="nb-ms-val">' + Number(S.bw).toFixed(1) + '<em> kg</em> · ' + S.len + '<em> cm</em></b><span>두위 ' + S.head + 'cm · 흉위 ' + S.chest + 'cm · 정상 체중 2.5~4.0kg</span></div>' +
      '<div class="nb-vitsub">① 신체 계측 판정을 고르세요 — <b>정상 범위·저출생체중(&lt;2.5kg)·거대아(&gt;4.0kg)·두위/흉위 비율 이상</b>!</div>' +
      '<div class="nb-optrow">' +
      MEASURE_OPTS.map(function (o) {
        var cls = ms.opt === o[0] ? (ms.optOk ? ' on' : ' bad') : '';
        return optbtn('nb-measure-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      MEASURE_ROWS.map(function (r) { return lrow('nb-measure-row', r[0], ms.rows[r[0]], r[1]); }).join('') +
      '<div class="nb-note">출생 체중 2.5~4.0kg가 정상 범위입니다 · 2.5kg 미만은 저출생체중아(보온·수유·혈당 관찰 강화·보고), 4.0kg 초과는 거대아(저혈당·분만손상 관찰 강화·보고) · 신생아 두위는 흉위보다 1~2cm 큰 것이 정상이며 두위가 흉위보다 3cm 이상 크거나 작으면 수두증·소두증을 의심해 보고합니다.</div></div>';
    return h;
  }
  function cordCardHTML() {
    var cd = S.cord, ev = cordEvType();
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-cdcard"><div class="t">🩹 제대(배꼽) 관리 — 혈관 수·클램프·감염 징후·청결·건조</div>' +
      '<div class="nb-wdisp"><small>제대</small><b id="nb-cd-val">' + (cd.optOk || cd.evOk ? '동맥 2 · 정맥 1' : '동맥 2 · 정맥 1 확인') + '</b><span>출혈·발적·악취·삼출 확인 · 건조 유지 · 기저귀 제대 아래로</span></div>';
    if (ev) {
      var lb = ev === 'cordBleed' ? '제대 출혈' : (ev === 'omphalitis' ? '제대염 의심' : (ev === 'gelAllergy' ? '소독제 접촉 피부염' : '제대 약간 붉고 축축'));
      h += '<div class="nb-tuberes bad"><span>' + lb + '</span><b>' + esc(cordEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="nb-optrow">' +
        cordEvOpts().map(function (o) {
          var cls = cd.ev === o[0] ? (cd.evOk ? ' on' : ' bad') : '';
          return optbtn('nb-cord-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="nb-vitsub">① 제대 청결·건조 방법을 고르세요 — <b>멸균 소독솜·생리식염수로 청결히 닦고 건조 유지, 기저귀는 제대 아래로</b>!</div>' +
        '<div class="nb-optrow">' +
        CORD_OPTS.map(function (o) {
          var cls = cd.opt === o[0] ? (cd.optOk ? ' on' : ' bad') : '';
          return optbtn('nb-cord-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CORD_ROWS.map(function (r) { return lrow('nb-cord-row', r[0], cd.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="nb-cta nb-cardbtn nb-dangerbtn" data-act="nb-cord-trap">제대에 알코올·연고를 임의로 도포한다</button>' +
      '<div class="nb-note">혈관 수 확인(동맥 2개·정맥 1개) · 클램프가 느슨하면 재고정·보고(임의로 세게 조이지 않음) · 출혈·발적·악취·삼출물은 감염 징후로 즉시 보고 · 멸균 소독솜과 생리식염수로 청결히 닦고 건조 유지(자극·화상·지연 이탈 위험으로 알코올·연고를 임의로 도포하지 않음) · 기저귀는 제대 아래로 접어 통풍을 유지합니다.</div></div>';
    return h;
  }
  function preventCardHTML() {
    var pv = S.prevent;
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-pvcard"><div class="t">💉 예방 처치 — 눈 안연고 · 비타민 K · 식별 팔찌 · 발도장</div>' +
      '<div class="nb-wdisp"><small>예방</small><b id="nb-pv-val">' + (pv.optOk ? '외측광근 IM' : '비타민 K 부위') + '</b><span>처방 안연고(에리스로마이신) · 비타민 K 1mg IM · 팔찌·보안 태그·발도장</span></div>' +
      '<div class="nb-vitsub">① 비타민 K 근주 부위·방법을 고르세요 — <b>대퇴부 외측광근에 1mg 근주</b>!</div>' +
      '<div class="nb-optrow">' +
      VITK_OPTS.map(function (o) {
        var cls = pv.opt === o[0] ? (pv.optOk ? ' on' : ' bad') : '';
        return optbtn('nb-prevent-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      PREVENT_ROWS.map(function (r) { return lrow('nb-prevent-row', r[0], pv.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="nb-cta nb-cardbtn nb-dangerbtn" data-act="nb-prevent-trap">안연고 튜브 끝이 눈에 닿게 도포한다</button>' +
      '<div class="nb-note">눈 예방 — 처방 안연고(에리스로마이신 등)를 양쪽 아래 눈꺼풀 결막낭에 안쪽→가쪽으로 적용하며 튜브 끝이 눈·속눈썹에 닿지 않게 합니다 · 비타민 K 1mg은 대퇴부 외측광근에 근주합니다(둔부 근주 금지 — 좌골신경 손상 위험) · 신생아 식별 팔찌(이름·성별·출생일시·체중·어머니 이름)를 엄마↔아기 대조하고 보안 태그·발도장을 확인합니다.</div></div>';
    return h;
  }
  function observeCardHTML() {
    var ob = S.observe, ev = observeEvType();
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-obcard"><div class="t">🍼 안전·감염 예방 — 저혈당/황달 관찰 · 발뒤꿈치 채혈 기준</div>' +
      '<div class="nb-wdisp"><small>혈당</small><b id="nb-ob-val">' + S.glucose + '<em> mg/dL</em></b><span>저혈당 &lt;40mg/dL · 첫 태변 24~48시간 · 첫 소변 24시간 이내 · 황달 범위</span></div>';
    if (ev) {
      var lb = ev === 'choking' ? '수유 후 사래·청색증' : (ev === 'hypoglycemia' ? '신생아 저혈당' : '신생아 황달');
      h += '<div class="nb-tuberes bad"><span>' + lb + '</span><b>' + esc(observeEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="nb-optrow">' +
        observeEvOpts().map(function (o) {
          var cls = ob.ev === o[0] ? (ob.evOk ? ' on' : ' bad') : '';
          return optbtn('nb-observe-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="nb-vitsub">① 발뒤꿈치 채혈 기준·방법을 고르세요 — <b>발뒤꿈치 가쪽(외측) 채혈 · 혈당 &lt;40mg/dL이면 저혈당</b>!</div>' +
        '<div class="nb-optrow">' +
        HEEL_OPTS.map(function (o) {
          var cls = ob.opt === o[0] ? (ob.optOk ? ' on' : ' bad') : '';
          return optbtn('nb-observe-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += OBSERVE_ROWS.map(function (r) { return lrow('nb-observe-row', r[0], ob.rows[r[0]], r[1]); }).join('') +
      '<div class="nb-note">조기 수유(생후 30분~1시간 이내)·피부 대 피부 접촉(캥거루 케어)을 권장합니다 · 첫 태변은 24~48시간, 첫 소변은 24시간 이내에 보는 것이 일반적이며 양·색·횟수를 기록합니다 · 생후 24시간 이내 황달·2주 이상 지속·흰 대변은 병적 황달 · 발뒤꿈치 가쪽 채혈(내측·중앙·엄지발가락 금지)로 혈당 확인, 40mg/dL 미만이면 저혈당으로 즉시 보고·수유·포도당 처방 준비!</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fr = finRows();
    var hyDone = S.hygList.fin.count > 0;
    var ev = finishEvType();
    var h = '<div class="nb-card nb-stepcard nb-linecard" id="nb-fncard"><div class="t">🧸 포대기/앙와위 안정 · 보호자 교육 · 마무리 손위생</div>';
    if (ev) {
      h += '<div class="nb-tuberes bad"><span>보호자 불안·교육 거부</span><b>' + esc(finishEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="nb-optrow">' +
        finishEvOpts().map(function (o) {
          var cls = S.finish.ev === o[0] ? (S.finish.evOk ? ' on' : ' bad') : '';
          return optbtn('nb-finish-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += fr.map(function (r) { return lrow('nb-fin-row', r[0], !!S.finish.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="nb-cta nb-cardbtn nb-dangerbtn" data-act="nb-fin-trap">장갑만 벗고 손위생 없이 마무리한다</button>' +
      '<button type="button" class="nb-cta nb-cardbtn' + (hyDone ? ' done' : '') + '" data-act="nb-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="nb-note">마무리 손위생 누락 −2! · 신생아는 포대기로 안전하게 감싸 앙와위(똑바로 눕히기 — SIDS 예방)로 눕힙니다 · 보호자에게 체온 유지·수유·배변/배뇨·제대 관리·황달/위험 신호(체온저하·호흡곤란·청색증·축 처짐·수유 거부·경련·제대 감염 징후) 시 즉시 보고를 교육합니다 · 머리·목을 안전하게 지지한 채 상태를 설명하고 장갑을 벗고 손위생 6단계를 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="nb-card nb-stepcard nb-recstep" id="nb-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="nb-vitsub">출생 정보·APGAR(1/5분)·V/S·체중/신장/두위/흉위·제대 상태·예방 처치(안연고·비타민K)·ID 대조·수유/소변/태변·보호자 반응·보고 여부를 기록하세요.</div>' +
      '<button type="button" class="nb-cta nb-cardbtn" data-act="nb-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'warm') return apgarTempScene();
    if (id === 'apgar') return apgarTempScene();
    if (id === 'vitals') return apgarTempScene();
    if (id === 'measure') return measureScene();
    if (id === 'cord') return cordScene();
    if (id === 'prevent') return measureScene();
    if (id === 'observe') return measureScene();
    if (id === 'finish') return measureScene();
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
      h += '<div class="nb-card nb-rxcard" id="nb-rxcard">' +
        '<div class="t">📋 처방 · <span class="nb-rxtp">신생아</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + sexTxt() + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">복사 온열기(방사 보온기)·따뜻한 수건/담요·모자·체중계·줄자·액와 체온계·소아용 청진기·멸균 거즈/소독 면봉(생리식염수·멸균 장갑 포함)·신생아 팔찌(ID 밴드)·기저귀·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="nb-chip nb-countchip">🧺 담은 물품 <b id="nb-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="nb-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = CHECK_ROWS.every(function (r) { return S.check.rows[r[0]]; });
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '신원 대조 ✓' : '산모 확인') + ' · ' + (ckDone ? '출생 정보 ✓' : '출생 정보 사정') + '</div>';
    } else if (id === 'warm') {
      h += warmCardHTML();
      var wrd = WARM_ROWS.filter(function (r) { return S.warm.rows[r[0]]; }).length;
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">보온 ' + wrd + '/' + WARM_ROWS.length + (S.warm.rows.hat ? ' · 모자 ✓' : '') + '</div>';
    } else if (id === 'apgar') {
      h += apgarCardHTML();
      var apd = APGAR_ROWS.filter(function (r) { return S.apgar.rows[r[0]]; }).length;
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + (apgarEvType() ? (S.apgar.evOk ? '저APGAR 대응 ✓' : '저APGAR!') : (S.apgar.optOk ? '정상(≥7) ✓' : 'APGAR 판정')) + ' · ' + S.apgar1 + '/' + S.apgar5 + '점 · ' + apd + '/5</div>';
    } else if (id === 'vitals') {
      h += vitalsCardHTML();
      var vtd = VITALS_ROWS.filter(function (r) { return S.vitals.rows[r[0]]; }).length;
      var vtLb = vitalsEvType() ? (S.vitals.evOk ? '이상 대응 ✓' : (vitalsEvType() === 'cold' ? '저체온!' : '빈호흡!')) : (S.vitals.optOk ? '액와 체온 ✓' : '활력징후 사정');
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + vtLb + ' · ' + Number(S.temp).toFixed(1) + '℃ · 판정 ' + vtd + '/5</div>';
    } else if (id === 'measure') {
      h += measureCardHTML();
      var msd = MEASURE_ROWS.filter(function (r) { return S.measure.rows[r[0]]; }).length;
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + (S.measure.optOk ? '계측 판정 ✓' : '신체 계측') + ' · ' + Number(S.bw).toFixed(1) + 'kg · ' + msd + '/4</div>';
    } else if (id === 'cord') {
      h += cordCardHTML();
      var cdd_ = CORD_ROWS.filter(function (r) { return S.cord.rows[r[0]]; }).length;
      var cdLb = cordEvType() ? (S.cord.evOk ? '제대 대응 ✓' : ({ cordBleed: '제대 출혈!', omphalitis: '제대염!', gelAllergy: '접촉 피부염!', routine: '제대 축축·붉음' })[cordEvType()]) : (S.cord.optOk ? '청결·건조 ✓' : '제대 관리');
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + cdLb + ' · 확인 ' + cdd_ + '/5</div>';
    } else if (id === 'prevent') {
      h += preventCardHTML();
      var pvd = PREVENT_ROWS.filter(function (r) { return S.prevent.rows[r[0]]; }).length;
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + (S.prevent.optOk ? '외측광근 ✓' : '비타민 K 부위') + ' · ' + (S.prevent.rows.band ? '팔찌 ✓' : '팔찌 대조') + ' · ' + pvd + '/5</div>';
    } else if (id === 'observe') {
      h += observeCardHTML();
      var obd = OBSERVE_ROWS.filter(function (r) { return S.observe.rows[r[0]]; }).length;
      var obLb = observeEvType() ? (S.observe.evOk ? '관찰 대응 ✓' : ({ choking: '사래·청색증!', hypoglycemia: '저혈당!', jaundice: '황달!' })[observeEvType()]) : (S.observe.optOk ? '채혈 기준 ✓' : '저혈당/황달 관찰');
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + obLb + ' · 혈당 ' + S.glucose + ' · ' + obd + '/5</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      var frd = finRows().filter(function (r) { return !!S.finish.rows[r[0]]; }).length;
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + (finishEvType() ? (S.finish.evOk ? '보호자 교육 ✓' : '보호자 불안!') : '안정·교육') + ' · ' + frd + '/' + finRows().length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="nb-chip nb-bpchip" style="left:auto;right:2%;top:2%;">' + esc(nbLabel()) + ' · ' + Number(S.bw).toFixed(1) + 'kg</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.nb-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.nb-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="nb-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="nb-cta sub" data-act="nb-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="nb-cta" data-act="nb-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="nb-cta' + (checkReady() ? '' : ' alt') + '" data-act="nb-check-done">확인 완료 →</button>';
    else if (id === 'warm') h = '<button type="button" class="nb-cta' + (warmReady() ? '' : ' alt') + '" data-act="nb-warm-done">확인 완료 →</button>';
    else if (id === 'apgar') h = '<button type="button" class="nb-cta' + (apgarReady() ? '' : ' alt') + '" data-act="nb-apgar-done">확인 완료 →</button>';
    else if (id === 'vitals') h = '<button type="button" class="nb-cta' + (vitalsReady() ? '' : ' alt') + '" data-act="nb-vitals-done">확인 완료 →</button>';
    else if (id === 'measure') h = '<button type="button" class="nb-cta' + (measureReady() ? '' : ' alt') + '" data-act="nb-measure-done">확인 완료 →</button>';
    else if (id === 'cord') h = '<button type="button" class="nb-cta' + (cordReady() ? '' : ' alt') + '" data-act="nb-cord-done">확인 완료 →</button>';
    else if (id === 'prevent') h = '<button type="button" class="nb-cta' + (preventReady() ? '' : ' alt') + '" data-act="nb-prevent-done">확인 완료 →</button>';
    else if (id === 'observe') h = '<button type="button" class="nb-cta' + (observeReady() ? '' : ' alt') + '" data-act="nb-observe-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="nb-cta' + (finishReady() ? '' : ' alt') + '" data-act="nb-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="nb-cta" data-act="nb-open-record">간호기록지 작성 →</button>';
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
    var f = document.querySelector('.nb-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.nb-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('nb-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="nb-cover" id="nb-hyg-cover"><div class="nb-hygcard">' +
      '<div class="nb-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="nb-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="nb-hyg-body">' +
        '<div class="nb-hyg-frame" id="nb-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="nb-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="nb-hyg-img" id="nb-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="nb-hyg-ring" id="nb-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="nb-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="nb-hyg-step">' + methodName + '</div><div class="nb-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="nb-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="nb-hyg-cta"><button type="button" data-act="nb-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="nb-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="nb-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="nb-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="nb-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="nb-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="nb-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="nb-emr" id="nb-emr"><div class="nb-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="nb-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="nb-emr-sec"><div class="h">대상자</div>' +
        '<div class="nb-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + sexTxt() + ')</b></div>' +
        '<div class="nb-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="nb-emr-row"><span>생년월일</span><b>' + esc(S.bornAt) + ' 출생</b></div>' +
        '<div class="nb-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="nb-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="nb-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="nb-emr-row"><span>출생 정보</span><b>재태 ' + S.gest + '주 · ' + esc(S.ageTxt) + ' · ' + Number(S.bw).toFixed(1) + 'kg · ' + esc(S.birthType) + ' · 모체 위험 ' + esc(S.risk) + '</b></div>' +
        '<div class="nb-emr-row"><span>신생아 팔찌</span><b>' + esc(bandText()) + '</b></div></div>' +
      '<div class="nb-emr-sec"><div class="h">처방 · 신생아 기본 간호 기준</div>' +
        '<div class="nb-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="nb-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="nb-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="nb-emr-row"><span>손위생·산모 확인·신원 대조</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름)를 어머니 팔찌·기록과 대조 → 목적·절차 설명, 수신호 약속, 출생 정보(재태 주수·출생체중·분만 형태·출생 시 상태)·모체 위험 요인·알레르기 사정</b></div>' +
        '<div class="nb-emr-row"><span>물품 준비</span><b>복사 온열기(방사 보온기)·따뜻한 수건/담요·신생아 모자·신생아 체중계·줄자·액와 체온계·소아용 청진기·멸균 거즈/소독 면봉(생리식염수·멸균 장갑 포함)·신생아 팔찌(ID 밴드)·기저귀·손소독제·간호기록지 (함정: 차가운 금속/젖은 수건 방치·비멸균 거즈·성인용 귀 체온계)</b></div>' +
        '<div class="nb-emr-row"><span>보온</span><b>복사 온열기(방사 보온기) 예열 → 드래프트(찬 공기 흐름) 차단 → 마른 따뜻한 수건으로 양수·분비물을 즉시 닦아 증발성 열 손실 예방 → 젖은 수건 즉시 교체 → 모자 착용·담요로 감싸기</b></div>' +
        '<div class="nb-emr-row"><span>APGAR</span><b>1분·5분 사정 — 외관(Appearance)·맥박(Pulse)·반사(Grimace)·근긴장도(Activity)·호흡(Respiration) 각 0~2점, 합계 0~10점 · 7점 이상 정상, 4~6점 중등도, 3점 이하 심한 질식 · 저APGAR(&lt;7점) 시 즉시 담당·소아과·신생아 소생팀 보고·응급 소생 준비(기도 확보·양압환기·산소·흉부압박·보온)</b></div>' +
        '<div class="nb-emr-row"><span>활력징후</span><b>액와 체온 36.5~37.5℃ · 심박수 110~160회/분 · 호흡수 30~60회/분 · SpO₂ · 피부색(청색증)·근긴장도·활동성 · 저체온(36.5℃ 미만)·빈호흡(60회/분 초과)·늑간 함몰·청색증 시 기도 확보·산소·보온 후 즉시 보고</b></div>' +
        '<div class="nb-emr-row"><span>신체 계측</span><b>체중·신장·두위·흉위 측정 · 출생 체중 2.5~4.0kg 정상, 2.5kg 미만 저출생체중아(보온·수유·혈당 관찰 강화·보고), 4.0kg 초과 거대아(저혈당·분만손상 관찰·보고) · 두위는 흉위보다 1~2cm 큰 것이 정상, 두위/흉위 비율 이상(3cm 이상 차이·역전) 시 수두증·소두증 의심 보고</b></div>' +
        '<div class="nb-emr-row"><span>제대 관리</span><b>제대 잔단 혈관 수 확인(동맥 2개·정맥 1개) · 클램프 상태 확인(느슨하면 재고정·보고, 임의로 세게 조이지 않음) · 출혈·발적·부종·악취·삼출물(감염 징후) 확인·보고 · 멸균 소독솜과 생리식염수로 청결히 닦고 건조 유지 · 기저귀는 제대 아래로 접어 통풍 · 알코올·연고 임의 도포 주의 · 제대 출혈 시 멸균 거즈 직접 압박·V/S·출혈량 확인·즉시 보고</b></div>' +
        '<div class="nb-emr-row"><span>예방 처치·식별</span><b>처방 안연고(에리스로마이신) 양쪽 아래 눈꺼풀 결막낭에 안쪽→가쪽 적용(튜브 끝이 눈에 닿지 않게) · 비타민 K 1mg 대퇴부 외측광근 근주(둔부 금지) · 신생아 식별 팔찌(엄마↔아기 대조)·보안 태그·발도장 확인</b></div>' +
        '<div class="nb-emr-row"><span>안전·저혈당/황달 관찰</span><b>조기 수유(생후 30분~1시간 이내)·피부 대 피부 접촉(캥거루 케어) 권장 · 첫 태변(24~48시간)·첫 소변(24시간 이내) 양·색·횟수 확인 · 발뒤꿈치 가쪽(외측) 채혈로 혈당 확인(저혈당 &lt;40mg/dL 즉시 보고·수유·포도당 처방 준비) · 피부·공막 황달 범위 확인(머리→가슴→배→사지), 생후 24시간 이내 황달·진행·수유 저하 시 즉시 보고·빌리루빈 측정·광선요법 준비</b></div>' +
        '<div class="nb-emr-row"><span>마무리</span><b>포대기·앙와위(똑바로 눕히기 — SIDS 예방) 안정 · 보호자 교육(체온 유지·수유·배변/배뇨·제대 관리·황달/위험 신호 시 즉시 보고) · 머리·목 지지 시범·재시범 · 장갑 벗고 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 신생아 기본 간호 시행';
  }
  function apgarDesc() {
    var base = '1분 ' + S.apgar1 + '점 / 5분 ' + S.apgar5 + '점 — ';
    if (S.lowapgar) return base + '7점 미만(저APGAR) — 즉시 담당·소아과·신생아 소생팀 보고·응급 소생 준비(기도 확보·양압환기·산소·흉부압박·보온)';
    return base + '7점 이상 정상 — 경과 관찰';
  }
  function vitalsDesc() {
    var t = vitalsText();
    if (S.cold) return t + ' — 저체온(36.5℃ 미만): 방사 보온대·모자·담요·피부 접촉 보온·체온/혈당/호흡 확인·담당 보고';
    if (S.tachypnea) return t + ' — 빈호흡·호흡곤란(60회/분 초과·늑간 함몰): 기도 확보·산소·보온·즉시 보고';
    return t + ' — 정상 범위(체온 36.5~37.5℃·HR 110~160회/분·RR 30~60회/분)';
  }
  function measureDesc() {
    var k = measureCorrect();
    var m = { normal: '재태 주수에 적합한 정상 범위', lowbw: '출생체중 2.5kg 미만(저출생체중아) — 보온·수유 강화·혈당 관찰·보고', bigbaby: '출생체중 4.0kg 초과(거대아) — 저혈당·분만손상 관찰 강화·보고', ratio: '두위/흉위 비율 이상 — 수두증·소두증 의심 보고' };
    return measureText() + ' — ' + m[k];
  }
  function cordDesc() {
    var base = '제대 잔단 혈관 동맥 2개·정맥 1개 확인 · 클램프 고정 유지 · 출혈·발적·악취·삼출 없음 · 멸균 소독솜·생리식염수로 청결·건조 유지, 기저귀 제대 아래로 접음';
    if (S.cordBleed) return base + ' — 제대 잔단 출혈: 멸균 거즈 직접 압박·V/S/출혈량 확인·담당 즉시 보고';
    if (S.omphalitis) return base + ' — 제대 발적·부종·악취·분비물·발열: 제대염 의심, 즉시 보고·배양/항생제 처방 준비·보온/V/S 관찰';
    if (S.gelAllergy) return base + ' — 제대 주변 발진: 소독제 접촉 피부염 의심, 생리식염수 세척·보고·대체 소독제 확인';
    if (S.cordQ) return base + ' — 제대 주변 약간 붉고 축축: 청결·건조 유지, 제대염 징후 시 보고';
    return base;
  }
  function preventDesc() {
    return '눈 예방 — 처방 안연고(에리스로마이신) 양안 아래 눈꺼풀 결막낭 적용 · 비타민 K 1mg 대퇴부 외측광근 근주 · 발도장 채취';
  }
  function idDesc() {
    return '신생아 팔찌(' + bandText() + ')를 어머니 팔찌·기록과 대조 일치 · 보안 태그·팔찌 고정 확인';
  }
  function feedDesc() {
    var s = '수유 ' + S.feed + ' · 배설 ' + S.stool + ' · 혈당 ' + S.glucose + 'mg/dL';
    if (S.jaundice) return s + ' — 황달 얼굴·가슴→배까지 진행(병적 의심): 즉시 보고·빌리루빈 측정·광선요법 준비';
    if (S.hypoglycemia) return s + ' — 저혈당(<40mg/dL): 즉시 수유·정맥 포도당 처방 준비·담당 보고';
    if (S.choking) return s + ' — 수유 후 사래·청색증(SpO₂ ' + S.spo2 + '%): 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출';
    return s + ' — 첫 태변 24~48시간·첫 소변 24시간 이내 확인, 황달 없음';
  }
  function reportDesc() {
    if (S.choking) return '수유 후 사래·청색증 보고 — 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출';
    if (S.hypoglycemia) return '신생아 저혈당(<40mg/dL) 보고 — 즉시 수유·정맥 포도당 처방 준비·혈당/체온/호흡 재확인';
    if (S.jaundice) return '신생아 황달 진행 보고 — 범위/수유/배설 사정·빌리루빈 측정·광선요법 준비';
    if (S.cold) return '저체온(미숙아) 보고 — 방사 보온대·모자·담요·피부 접촉 보온·체온/혈당/호흡 확인';
    if (S.tachypnea) return '빈호흡·호흡곤란 보고 — 기도 확보·산소·보온·즉시 보고';
    if (S.cordBleed) return '제대 출혈 보고 — 멸균 거즈 직접 압박·활력징후/출혈량 확인·담당 즉시 보고';
    if (S.omphalitis) return '제대염 의심 보고 — 배양·항생제 처방 준비·보온·활력징후 관찰';
    if (S.gelAllergy) return '소독제 접촉 피부염 보고 — 생리식염수 세척·대체 소독제 확인';
    if (S.lowapgar) return '저APGAR(<7점) 보고 — 응급 소생 준비(기도 확보·양압환기·산소·흉부압박·보온)';
    if (S.cordQ) return '제대 주변 약간 붉고 축축 — 청결·건조 유지, 제대염 징후 시 즉시 보고 교육';
    if (S.anxious) return '보호자 불안·교육 요청 — 머리·목 지지·손위생 시범·재시범 교육';
    return '이상 소견 없음 — 보고 사항 없음';
  }
  function respTextOf() {
    if (S.choking) return '수유 후 사래·청색증 — 즉시 수유 중단·옆으로 눕혀 기도 분비물 배출·산소/흡인 준비·담당 호출, 이상 반응 관찰 중';
    if (S.hypoglycemia) return '혈당 ' + S.glucose + 'mg/dL·축 처짐 — 즉시 수유·정맥 포도당 처방 준비·담당 보고·혈당/체온/호흡 재확인, 이상 반응 관찰 중';
    if (S.jaundice) return '생후 2일 황달(얼굴·가슴→배)·수유 저하 — 황달 범위/수유/배설 사정·담당 즉시 보고·빌리루빈 측정/광선요법 준비, 이상 반응 관찰 중';
    if (S.cold) return '미숙아 체온 ' + Number(S.temp).toFixed(1) + '℃·무기력 — 방사 보온대·모자·담요·피부 접촉 보온·체온/혈당/호흡 확인·담당 보고, 이상 반응 관찰 중';
    if (S.tachypnea) return '호흡수 ' + S.rr + '회/분·늑간 함몰 — 기도 확보·산소·보온·담당 즉시 보고, 이상 반응 관찰 중';
    if (S.cordBleed) return '제대 잔단 출혈 — 멸균 거즈 직접 압박·활력징후/출혈량 확인·담당 즉시 보고, 이상 반응 관찰 중';
    if (S.omphalitis) return '제대 발적·부종·악취·분비물·체온 ' + Number(S.temp).toFixed(1) + '℃ — 제대염 의심으로 즉시 보고·배양/항생제 처방 준비·보온/V/S 관찰, 이상 반응 관찰 중';
    if (S.gelAllergy) return '제대 주변 발진·자극 — 생리식염수 세척·보고·대체 소독제 확인, 이상 반응 관찰 중';
    if (S.lowapgar) return '1분 APGAR ' + S.apgar1 + '점·5분 ' + S.apgar5 + '점 — 즉시 보고·응급 소생 준비, 이상 반응 관찰 중';
    if (S.anxious) return '보호자 불안 — 머리·목 지지·손위생 시범·재시범 교육, 보호자 직접 시행 확인';
    if (S.cordQ) return '제대 주변 약간 붉고 축축 — 청결·건조 유지·제대염 징후 시 보고 교육, 이상 반응 없음';
    return '체온 ' + Number(S.temp).toFixed(1) + '℃(정상 36.5~37.5℃)·HR ' + S.hr + '회/분·RR ' + S.rr + '회/분(정상 30~60회/분)·SpO₂ ' + S.spo2 + '% · 재태 ' + S.gest + '주 ' + Number(S.bw).toFixed(1) + 'kg · 이상 반응 없음';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="nb-cover" id="nb-rec-cover"><div class="nb-record">' +
      '<div class="nb-rec-hd"><b>🗒 간호기록지 · 신생아 기본 간호</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="nb-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="nb-rec-body">' +
        '<div class="nb-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(sexTxt()) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="nb-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="nb-rec-sec"><div class="lb">신생아 기본 간호 기록 <em>직접 확인·수행한 내용</em></div><div class="nb-rec-grid">' +
          '<div class="nb-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="nb-rec-field"><span>출생 정보</span><b>재태 ' + S.gest + '주 · ' + esc(S.ageTxt) + ' · ' + Number(S.bw).toFixed(1) + 'kg · ' + esc(S.birthType) + ' · ' + esc(S.bornAt) + ' · 모체 위험 ' + esc(S.risk) + '</b></div>' +
          '<div class="nb-rec-field"><span>시행 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="nb-rec-field"><span>APGAR (1분 / 5분)</span><b>' + esc(apgarDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>V/S · SpO₂</span><b>' + esc(vitalsDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>신체 계측</span><b>' + esc(measureDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>제대 상태</span><b>' + esc(cordDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>예방 처치</span><b>' + esc(preventDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>ID 대조</span><b>' + esc(idDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>수유 · 배설 · 황달</span><b>' + esc(feedDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>보고 여부</span><b>' + esc(reportDesc()) + '</b></div>' +
          '<div class="nb-rec-field"><span>보호자 반응 · 합병증</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="nb-rec-field"><span>마무리</span><b>포대기·앙와위(똑바로 눕히기 — SIDS 예방) 안정 · 보호자 교육(체온·수유·배변/배뇨·제대 관리·황달/위험 신호 시 즉시 보고) · 마무리 손위생(6단계)</b></div>' +
        '</div></div>' +
        '<div class="nb-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="nb-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="nb-rec-check' + (on ? ' on' : '') + '" data-act="nb-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="nb-rec-sec"><div class="lb">보호자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="nb-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="nb-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="nb-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="nb-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="nb-rec-note" id="nb-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="nb-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="nb-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var abortMsg = '';
    var h = '<div class="nb-cover" id="nb-res-cover"><div class="nb-result">' +
      '<div class="nb-res-top">' +
        '<div class="nb-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="nb-res-title"><div class="k">확장 임상 술기 28번 · 신생아 기본 간호</div><h2>28 신생아 기본 간호</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="nb-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="nb-res-body">' + abortMsg +
        '<div class="nb-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="nb-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="nb-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="nb-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="nb-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="nb-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="nb-res-ft"><button type="button" class="retry" data-act="nb-retry">다시 연습하기</button><button type="button" class="exit" data-act="nb-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="nb-cover nb-exitcover" id="nb-exitcover"><div class="nb-exitcard" role="dialog" aria-modal="true" aria-labelledby="nb-exit-title">' +
      '<div class="nb-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="nb-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="nb-exit-actions"><button type="button" class="stay" data-act="nb-exit-stay">계속 연습</button><button type="button" class="leave" data-act="nb-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#nb-hyg-img');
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
    if (id === 'warm') S.warm = newWarm();
    if (id === 'apgar') S.apgar = newApgar();
    if (id === 'vitals') S.vitals = newVitals();
    if (id === 'measure') S.measure = newMeasure();
    if (id === 'cord') S.cord = newCord();
    if (id === 'prevent') S.prevent = newPrevent();
    if (id === 'observe') S.observe = newObserve();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(28, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: '',
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function finishAborted() {
    if (!S || S.done) return;
    if (S.aborted !== 'air') return;
    fx('fanfare');
    S.record.open = false; S.emrOpen = false; S._hygKey = null;
    var elapsed = Math.max(1, Math.floor((Date.now() - S.startAt) / 1000));
    var pass = S.score >= 80;
    var saved = null;
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(28, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: S.aborted,
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(28, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__NBSIM_SESSION = { key: (window.__NBSIM_SESSION && window.__NBSIM_SESSION.key) || '28nb|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.nb-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'nb-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'nb-hyg-cover') { closeHyg(); return; }
    if (t.id === 'nb-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.nb-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.nb-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#nb-fx')) return;
    if (S.complete && t.closest && t.closest('#nb-frame')) return;
    if (t.closest && t.closest('.nb-tray-item')) return;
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
    if (t.id === 'nb-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'nb-exitcover' || (tgtC.classList && tgtC.classList.contains('nb-cover')))) return;
    }
    if (e.target && e.target.id === 'nb-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#nb-emr') && !e.target.closest("[data-act='nb-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#nb-emr') && !e.target.closest("[data-act='nb-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.nb-tray-item');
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

  function measureWrongMsg(mk) {
    var c = measureCorrect();
    if (c === 'lowbw') {
      if (mk === 'normal') return '출생체중 2.5kg 미만(저출생체중아)인데 정상으로 판정함 — 보온·수유 강화·혈당 관찰·보고가 필요합니다 (−2)';
      if (mk === 'bigbaby') return '저출생체중아(2.5kg 미만)를 거대아로 판정함 — 저출생체중아로 보고·보온·수유·혈당 관찰 (−2)';
      return '저출생체중아(2.5kg 미만)를 두위/흉위 비율 이상으로 판정함 — 출생체중 기준으로 감별합니다 (−2)';
    }
    if (c === 'bigbaby') {
      if (mk === 'normal') return '출생체중 4.0kg 초과(거대아)인데 정상으로 판정함 — 저혈당·분만손상 관찰 강화·보고가 필요합니다 (−2)';
      if (mk === 'lowbw') return '거대아(4.0kg 초과)를 저출생체중아로 판정함 — 거대아로 보고·저혈당 관찰 (−2)';
      return '거대아(4.0kg 초과)를 두위/흉위 비율 이상으로 판정함 — 출생체중 기준으로 감별합니다 (−2)';
    }
    if (c === 'ratio') {
      if (mk === 'normal') return '두위/흉위 비율 이상인데 정상으로 판정함 — 수두증·소두증을 의심해 담당에게 보고합니다 (−2)';
      return '두위/흉위 비율 이상을 출생체중 기준으로 판정함 — 두위가 흉위보다 3cm 이상 크거나 작으면 수두증·소두증을 의심해 보고합니다 (−2)';
    }
    if (mk === 'lowbw') return '정상 범위인데 저출생체중아로 판정함 — 출생체중 2.5kg 이상으로 정상 범위입니다 (−2)';
    if (mk === 'bigbaby') return '정상 범위인데 거대아로 판정함 — 출생체중 4.0kg 이하로 정상 범위입니다 (−2)';
    return '정상 범위인데 두위/흉위 비율 이상으로 판정함 — 두위가 흉위보다 1~2cm 큰 정상 비율입니다 (−2)';
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'nb-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'nb-exit-stay') { stayInSim(); return; }
    if (act === 'nb-exit-leave') { exitToHome(); return; }
    if (act === 'nb-count-skip') { skipCountdown(); return; }
    if (act === 'nb-retry') { retry(); return; }
    if (act === 'nb-exit') { exitToHome(); return; }
    if (act === 'nb-abort-done') { finishAborted(); return; }
    if (act === 'nb-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'nb-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'nb-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'nb-hyg-close') { closeHyg(); return; }
    if (act === 'nb-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'nb-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·산모 확인·신원 대조·출생 정보 사정 ── */
    if (act === 'nb-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?” 엄마↔아기 팔찌 대조', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·산모 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인하고 신생아 팔찌를 어머니와 대조합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 산모 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '산모 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 신생아 팔찌를 어머니 팔찌·기록과 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '산모 확인·설명·출생 정보·위험 요인·처방 사정 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·신원 대조·출생 정보 사정 완료'); return;
    }
    /* ── 3/11 복사 온열기·마른 수건·모자로 보온 ── */
    if (act === 'nb-warm-row') {
      if (id !== 'warm') return;
      var wk = el.getAttribute('data-k'); S.warm.rows[wk] = !S.warm.rows[wk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-warm-trap1') {
      if (id !== 'warm') return;
      S.warm.trap1 = true;
      addErr('warm-trap1', '젖은 수건·차가운 금속 방치 — 젖은 수건·차가운 금속 기구는 증발·전도 열 손실을 일으킵니다. 마른 따뜻한 수건으로 즉시 교체하고 기구는 예열합니다 (−2)', 'warm-trap1', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-warm-trap2') {
      if (id !== 'warm') return;
      S.warm.trap2 = true;
      addErr('warm-trap2', '복사 온열기 밖 노출 — 알몸으로 오래 노출하면 저체온·저혈당 위험이 커집니다. 복사 온열기 아래에서 피부 노출을 최소화합니다 (−2)', 'warm-trap2', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-warm-done') {
      if (id !== 'warm') return;
      var missW = WARM_ROWS.filter(function (r) { return !S.warm.rows[r[0]]; });
      if (missW.length) { addErr('warm-rows', '복사 온열기·마른 수건·모자로 보온 누락 — ' + missW[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'warm-rows-' + missW[0][0], 2); return; }
      completeStep('복사 온열기·마른 수건·모자로 보온 완료'); return;
    }
    /* ── 4/11 APGAR 사정(1분·5분)·저APGAR 대응 ── */
    if (act === 'nb-apgar-ev-opt') {
      if (id !== 'apgar') return;
      var apek = el.getAttribute('data-k'); S.apgar.ev = apek;
      if (apek === apgarEvGood()) { S.apgar.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('저APGAR(<7점) — 즉시 보고·응급 소생 준비(기도 확보·양압환기·산소·흉부압박·보온) ✓', 'ok'); }
      else {
        S.apgar.evOk = false;
        var apmsg;
        if (apek === 'wait') apmsg = '5분 뒤에 다시 보면 된다며 지켜봄 — 저APGAR(<7점)는 즉시 보고·응급 소생 준비가 필요합니다 (−2)';
        else if (apek === 'wash') apmsg = '찬 물로 얼굴을 씻겨 깨움 — 저체온·악화 위험이 있습니다. 즉시 보고·응급 소생 준비·보온 (−2)';
        else apmsg = '기록만 하고 보고하지 않음 — 저APGAR는 즉시 보고가 필요합니다 (−2)';
        addErr('apgar-ev-wrong', apmsg, 'apgar-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-apgar-opt') {
      if (id !== 'apgar' || apgarEvType()) return;
      var apok = el.getAttribute('data-k'); S.apgar.opt = apok;
      if (apok === 'normal') { S.apgar.optOk = true; fx('tap'); toast('정상(7점 이상) — 1분·5분 점수 기록·경과 관찰 ✓', 'ok'); }
      else {
        S.apgar.optOk = false;
        var apwm;
        if (apok === 'ten') apwm = '10점이 아니면 모두 비정상이라고 함 — 7점 이상은 정상입니다. 1분·5분 점수를 그대로 기록합니다 (−2)';
        else if (apok === 'only1') apwm = '1분 점수만 확인하면 된다고 함 — 5분 점수도 함께 사정·기록합니다 (−2)';
        else apwm = '사정한 점수를 임의로 조정해 기록함 — 사정한 점수를 그대로 기록합니다 (−2)';
        addErr('apgar-wrong', apwm, 'apgar-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-apgar-row') {
      if (id !== 'apgar') return;
      var aprk = el.getAttribute('data-k'); S.apgar.rows[aprk] = !S.apgar.rows[aprk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-apgar-done') {
      if (id !== 'apgar') return;
      if (apgarEvType() && !S.apgar.evOk) { addErr('apgar-ev-miss', '저APGAR(<7점) 대응 누락 — 즉시 담당·소아과·신생아 소생팀에 보고하고 응급 소생 준비(기도 확보·양압환기·산소·흉부압박·보온)를 해야 합니다 (−2)', 'apgar-ev-miss', 2); return; }
      if (!apgarEvType() && !S.apgar.optOk) {
        if (S.apgar.opt) addErr('apgar-miss', 'APGAR 판정 오류 — 7점 이상은 정상이며 1분·5분 점수를 그대로 기록합니다 (−2)', 'apgar-miss', 2);
        else addErr('apgar-none', 'APGAR 판정 선택 누락 — 7점 이상 정상, 1분·5분 점수 기록 (−2)', 'apgar-none', 2);
        return;
      }
      var missA = APGAR_ROWS.filter(function (r) { return !S.apgar.rows[r[0]]; });
      if (missA.length) { addErr('apgar-rows', 'APGAR 5요소(외관·맥박·반사·근긴장·호흡) 사정 누락 — ' + missA[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'apgar-rows-' + missA[0][0], 2); return; }
      completeStep('APGAR 사정 완료'); return;
    }
    /* ── 5/11 활력징후(액와 체온·HR·RR·SpO₂)·이상 분기 ── */
    if (act === 'nb-vitals-ev-opt') {
      if (id !== 'vitals') return;
      var vtek = el.getAttribute('data-k'); S.vitals.ev = vtek;
      var vet = vitalsEvType();
      if (vtek === vitalsEvGood()) {
        S.vitals.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (vet === 'cold') toast('저체온(미숙아) — 방사 보온대·모자·담요·피부 접촉 보온·체온/혈당/호흡 확인·담당 보고 ✓', 'ok');
        else toast('빈호흡·호흡곤란 — 기도 확보·산소·보온·담당 즉시 보고 ✓', 'ok');
      } else {
        S.vitals.evOk = false;
        var vtmsg;
        if (vet === 'cold') {
          if (vtek === 'naked') vtmsg = '알몸으로 두고 관찰함 — 저체온이 악화됩니다. 방사 보온대·모자·담요·피부 접촉으로 보온하고 체온·혈당·호흡을 확인해 보고합니다 (−2)';
          else if (vtek === 'coldwater') vtmsg = '찬 물로 씻김 — 체온이 더 떨어집니다. 보온·체온·혈당 확인·보고 (−2)';
          else vtmsg = '수유를 중단하고 다음 라운드까지 둠 — 보온·혈당 확인이 우선입니다. 보온 후 혈당·수유 확인·보고 (−2)';
        } else {
          if (vtek === 'normal') vtmsg = '정상이라며 기록만 함 — 호흡수 60회/분 초과·늑간 함몰은 호흡곤란 소견입니다. 기도 확보·산소·보온·즉시 보고 (−2)';
          else if (vtek === 'feed') vtmsg = '수유를 더 줌 — 흡인·악화 위험이 있습니다. 기도 확보·산소·보온·즉시 보고 (−2)';
          else vtmsg = '찬 공기로 안정시킴 — 저체온·악화 위험이 있습니다. 보온·산소·즉시 보고 (−2)';
        }
        addErr('vitals-ev-wrong', vtmsg, 'vitals-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-vitals-opt') {
      if (id !== 'vitals' || vitalsEvType()) return;
      var vtok = el.getAttribute('data-k'); S.vitals.opt = vtok;
      if (vtok === 'axilla') { S.vitals.optOk = true; fx('tap'); toast('액와 체온 측정 — 36.5~37.5℃ 정상 범위 ✓', 'ok'); }
      else {
        S.vitals.optOk = false;
        var vtwm;
        if (vtok === 'oral') vtwm = '구강 체온계로 입에 물려 측정함 — 신생아 체온은 액와(겨드랑이) 체온계로 측정합니다 (−2)';
        else if (vtok === 'rectal') vtwm = '직장에 체온계를 깊숙이 넣어 측정함 — 천공 위험이 있어 신생아는 액와 측정을 합니다 (−2)';
        else vtwm = '겨드랑이를 젖은 수건으로 닦은 채 측정함 — 물기가 있으면 체온이 낮게 측정됩니다. 건조 후 액와 측정 (−2)';
        addErr('vitals-wrong', vtwm, 'vitals-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-vitals-row') {
      if (id !== 'vitals') return;
      var vtrk = el.getAttribute('data-k'); S.vitals.rows[vtrk] = !S.vitals.rows[vtrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-vitals-done') {
      if (id !== 'vitals') return;
      if (vitalsEvType() && !S.vitals.evOk) {
        addErr('vitals-ev-miss', (vitalsEvType() === 'cold' ? '저체온 대응 누락 — 방사 보온대·모자·담요·피부 접촉 보온·체온/혈당/호흡 확인·보고가 필요합니다' : '빈호흡·호흡곤란 대응 누락 — 기도 확보·산소·보온·즉시 보고가 필요합니다') + ' (−2)', 'vitals-ev-miss', 2);
        return;
      }
      if (!vitalsEvType() && !S.vitals.optOk) {
        if (S.vitals.opt) addErr('vitals-miss', '체온 측정 방법 오류 — 신생아는 액와 체온계로 측정해 36.5~37.5℃ 정상 범위인지 확인합니다 (−2)', 'vitals-miss', 2);
        else addErr('vitals-none', '액와 체온 측정 방법 선택 누락 — 정상 36.5~37.5℃ (−2)', 'vitals-none', 2);
        return;
      }
      var missV = VITALS_ROWS.filter(function (r) { return !S.vitals.rows[r[0]]; });
      if (missV.length) { addErr('vitals-rows', '활력징후(체온·HR·RR·피부색·SpO₂) 사정 누락 — ' + missV[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'vitals-rows-' + missV[0][0], 2); return; }
      completeStep('신생아 활력징후 사정 완료'); return;
    }
    /* ── 6/11 신체 계측(체중·신장·두위·흉위)·감별 ── */
    if (act === 'nb-measure-opt') {
      if (id !== 'measure') return;
      var msk = el.getAttribute('data-k'); S.measure.opt = msk;
      if (msk === measureCorrect()) { S.measure.optOk = true; fx('tap'); toast('계측 판정 ✓ — ' + measureText(), 'ok'); }
      else {
        S.measure.optOk = false;
        addErr('measure-wrong', measureWrongMsg(msk), 'measure-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-measure-row') {
      if (id !== 'measure') return;
      var msrk = el.getAttribute('data-k'); S.measure.rows[msrk] = !S.measure.rows[msrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-measure-done') {
      if (id !== 'measure') return;
      if (!S.measure.optOk) {
        if (S.measure.opt) addErr('measure-miss', '신체 계측 판정 오류 — ' + measureWrongMsg(S.measure.opt), 'measure-miss', 2);
        else addErr('measure-none', '신체 계측 판정 선택 누락 — 정상 범위·저출생체중·거대아·두위/흉위 비율 이상 (−2)', 'measure-none', 2);
        return;
      }
      var missM = MEASURE_ROWS.filter(function (r) { return !S.measure.rows[r[0]]; });
      if (missM.length) { addErr('measure-rows', '신체 계측(체중·신장·두위·흉위) 누락 — ' + missM[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'measure-rows-' + missM[0][0], 2); return; }
      completeStep('신체 계측·감별 완료'); return;
    }
    /* ── 7/11 제대 관리(혈관·클램프·감염·건조) ── */
    if (act === 'nb-cord-ev-opt') {
      if (id !== 'cord') return;
      var cdek = el.getAttribute('data-k'); S.cord.ev = cdek;
      var cdt = cordEvType();
      if (cdek === cordEvGood()) {
        S.cord.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (cdt === 'cordBleed') toast('제대 출혈 — 멸균 거즈 직접 압박·활력징후/출혈량 확인·담당 즉시 보고 ✓', 'ok');
        else if (cdt === 'omphalitis') toast('제대염 의심 — 즉시 보고·배양/항생제 처방 준비·보온/V/S 관찰 ✓', 'ok');
        else if (cdt === 'gelAllergy') toast('소독제 접촉 피부염 — 생리식염수 세척·보고·대체 소독제 확인 ✓', 'ok');
        else toast('제대 청결·건조 유지 — 제대염 징후 시 보고 ✓', 'ok');
      } else {
        S.cord.evOk = false;
        var cdmsg;
        if (cdt === 'cordBleed') {
          if (cdek === 'removeclamp') cdmsg = '클램프를 임의로 떼고 지켜봄 — 출혈이 계속될 수 있습니다. 멸균 거즈로 직접 압박하고 활력징후·출혈량을 확인해 즉시 보고합니다 (−2)';
          else if (cdek === 'wash') cdmsg = '물로 씻어 냄 — 감염·출혈 악화 위험이 있습니다. 멸균 거즈 직접 압박·V/S/출혈량 확인·즉시 보고 (−2)';
          else cdmsg = '다음 라운드에 보고함 — 제대 출혈은 즉시 멸균 거즈로 압박하고 담당에게 보고해야 합니다 (−2)';
        } else if (cdt === 'omphalitis') {
          if (cdek === 'only') cdmsg = '소독만 하고 보고하지 않음 — 제대염은 패혈증으로 진행할 수 있어 즉시 보고·배양/항생제 준비가 필요합니다 (−2)';
          else if (cdek === 'water') cdmsg = '제대를 물로 불림 — 건조 유지가 원칙입니다. 제대염 의심 시 즉시 보고·배양/항생제 준비 (−2)';
          else cdmsg = '체온이 높으니 옷을 벗겨 둠 — 신생아 저체온·불안정 위험이 있습니다. 보온·활력징후 관찰·즉시 보고 (−2)';
        } else if (cdt === 'gelAllergy') {
          if (cdek === 'repeat') cdmsg = '같은 소독제를 여러 번 바름 — 자극이 악화됩니다. 순한 생리식염수로 닦고 보고·대체 소독제 확인 (−2)';
          else if (cdek === 'rub') cdmsg = '문지르고 그대로 둠 — 피부 손상이 심해집니다. 생리식염수로 닦고 보고·대체 소독제 확인 (−2)';
          else cdmsg = '보고하지 않음 — 피부 상태 기록·보고와 대체 소독제 확인이 필요합니다 (−2)';
        } else {
          if (cdek === 'water') cdmsg = '배꼽을 물에 담가 씻김 — 건조 유지가 원칙입니다. 멸균 소독솜·생리식염수로 청결히 닦고 건조하게 유지합니다 (−2)';
          else if (cdek === 'overdiaper') cdmsg = '기저귀를 제대 위까지 올림 — 제대를 덮어 습기를 유발합니다. 기저귀는 제대 아래로 접습니다 (−2)';
          else cdmsg = '클램프를 더 세게 조임 — 상처·출혈 위험이 있습니다. 클램프 상태만 확인하고 느슨하면 보고합니다 (−2)';
        }
        addErr('cord-ev-wrong', cdmsg, 'cord-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-cord-opt') {
      if (id !== 'cord' || cordEvType()) return;
      var cdok = el.getAttribute('data-k'); S.cord.opt = cdok;
      if (cdok === 'clean') { S.cord.optOk = true; fx('tap'); toast('멸균 소독솜·생리식염수 청결·건조 유지 · 기저귀 제대 아래로 ✓', 'ok'); }
      else {
        S.cord.optOk = false;
        var cdwm;
        if (cdok === 'water') cdwm = '배꼽을 물에 담가 씻김 — 건조 유지가 원칙입니다. 멸균 소독솜·생리식염수로 청결히 닦고 건조하게 유지합니다 (−2)';
        else if (cdok === 'overdiaper') cdwm = '기저귀를 제대 위까지 올려 덮음 — 소변·대변 오염과 습기로 감염 위험이 커집니다. 기저귀는 제대 아래로 접습니다 (−2)';
        else cdwm = '클램프를 더 세게 조임 — 상처·출혈 위험이 있습니다. 클램프는 상태만 확인하고 느슨하면 보고합니다 (−2)';
        addErr('cord-wrong', cdwm, 'cord-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-cord-row') {
      if (id !== 'cord') return;
      var cdrk = el.getAttribute('data-k'); S.cord.rows[cdrk] = !S.cord.rows[cdrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-cord-trap') {
      if (id !== 'cord') return;
      S.cord.trap = true;
      addErr('cord-trap', '제대에 알코올·연고를 임의로 도포함 — 자극·화상·지연 이탈 위험이 있어 처방 없이 알코올·연고를 임의로 바르지 않습니다. 멸균 소독솜·생리식염수로 청결·건조 유지 (−2)', 'cord-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-cord-done') {
      if (id !== 'cord') return;
      if (cordEvType() && !S.cord.evOk) {
        var cev = cordEvType();
        addErr('cord-ev-miss', (cev === 'cordBleed' ? '제대 출혈 대응 누락 — 멸균 거즈 직접 압박·활력징후/출혈량 확인·담당 즉시 보고가 필요합니다' : (cev === 'omphalitis' ? '제대염 의심 대응 누락 — 즉시 보고·배양/항생제 처방 준비·보온/V/S 관찰이 필요합니다' : (cev === 'gelAllergy' ? '소독제 접촉 피부염 대응 누락 — 생리식염수 세척·보고·대체 소독제 확인이 필요합니다' : '제대 청결·건조 유지 대응 누락 — 발적·악취·농성 분비물 있으면 제대염으로 보고합니다'))) + ' (−2)', 'cord-ev-miss', 2);
        return;
      }
      if (!cordEvType() && !S.cord.optOk) {
        if (S.cord.opt) addErr('cord-miss', '제대 청결·건조 방법 오류 — 멸균 소독솜·생리식염수로 청결히 닦고 건조 유지, 기저귀는 제대 아래로 접습니다 (−2)', 'cord-miss', 2);
        else addErr('cord-none', '제대 청결·건조 방법 선택 누락 — 청결·건조·기저귀 제대 아래로 (−2)', 'cord-none', 2);
        return;
      }
      var missCd = CORD_ROWS.filter(function (r) { return !S.cord.rows[r[0]]; });
      if (missCd.length) { addErr('cord-rows', '제대 관리(혈관·클램프·감염 징후·청결·건조) 누락 — ' + missCd[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'cord-rows-' + missCd[0][0], 2); return; }
      completeStep('제대 관리 완료'); return;
    }
    /* ── 8/11 예방 처치(안연고·비타민 K)·식별 팔찌·발도장 ── */
    if (act === 'nb-prevent-opt') {
      if (id !== 'prevent') return;
      var pvk = el.getAttribute('data-k'); S.prevent.opt = pvk;
      if (pvk === 'vastus') { S.prevent.optOk = true; fx('tap'); toast('비타민 K 1mg — 대퇴부 외측광근 근주 ✓', 'ok'); }
      else {
        S.prevent.optOk = false;
        var pvwm;
        if (pvk === 'gluteal') pvwm = '둔부(엉덩이)에 근주함 — 좌골신경 손상 위험으로 신생아 둔부 근주는 금기입니다. 대퇴부 외측광근에 근주합니다 (−2)';
        else if (pvk === 'deltoid') pvwm = '상완 삼각근에 근주함 — 신생아는 근육량이 부족해 대퇴부 외측광근에 근주합니다 (−2)';
        else pvwm = '복부에 피하주사함 — 비타민 K는 대퇴부 외측광근에 근주합니다 (−2)';
        addErr('prevent-wrong', pvwm, 'prevent-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-prevent-row') {
      if (id !== 'prevent') return;
      var pvrk = el.getAttribute('data-k'); S.prevent.rows[pvrk] = !S.prevent.rows[pvrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-prevent-trap') {
      if (id !== 'prevent') return;
      S.prevent.trap = true;
      addErr('prevent-trap', '안연고 튜브 끝이 눈에 닿게 도포함 — 튜브 끝이 눈·속눈썹에 닿으면 오염·각막 손상 위험이 있어 눈에서 1~2cm 떨어져 도포합니다 (−2)', 'prevent-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-prevent-done') {
      if (id !== 'prevent') return;
      if (!S.prevent.optOk) {
        if (S.prevent.opt) addErr('prevent-miss', '비타민 K 근주 부위·방법 오류 — 대퇴부 외측광근에 1mg 근주합니다 (−2)', 'prevent-miss', 2);
        else addErr('prevent-none', '비타민 K 근주 부위·방법 선택 누락 — 대퇴부 외측광근 (−2)', 'prevent-none', 2);
        return;
      }
      var missP = PREVENT_ROWS.filter(function (r) { return !S.prevent.rows[r[0]]; });
      if (missP.length) { addErr('prevent-rows', '예방 처치(안연고·비타민 K·식별 팔찌·보안 태그·발도장) 누락 — ' + missP[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'prevent-rows-' + missP[0][0], 2); return; }
      completeStep('예방 처치·식별 확인 완료'); return;
    }
    /* ── 9/11 안전·감염 예방·저혈당/황달 관찰·발뒤꿈치 채혈 ── */
    if (act === 'nb-observe-ev-opt') {
      if (id !== 'observe') return;
      var obek = el.getAttribute('data-k'); S.observe.ev = obek;
      var obt = observeEvType();
      if (obek === observeEvGood()) {
        S.observe.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (obt === 'choking') toast('수유 후 사래·청색증 — 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출 ✓', 'ok');
        else if (obt === 'hypoglycemia') toast('신생아 저혈당 — 즉시 수유·정맥 포도당 처방 준비·담당 보고·재확인 ✓', 'ok');
        else toast('신생아 황달 — 범위/수유/배설 사정·담당 즉시 보고·빌리루빈 측정/광선요법 준비 ✓', 'ok');
      } else {
        S.observe.evOk = false;
        var obmsg;
        if (obt === 'choking') {
          if (obek === 'continue') obmsg = '계속 수유를 시킴 — 흡인·질식 위험이 큽니다. 즉시 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출 (−2)';
          else if (obek === 'sleep') obmsg = '바로 눕혀 잠들게 함 — 기도 확보가 먼저입니다. 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출 (−2)';
          else obmsg = '등을 세게 때림 — 손상 위험이 있어 지침에 따른 처치를 합니다. 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출 (−2)';
        } else if (obt === 'hypoglycemia') {
          if (obek === 'wait') obmsg = '정상이라며 다음 수유까지 기다림 — 신생아 저혈당은 뇌손상 위험이 있어 즉시 수유·정맥 포도당 처방 준비·보고가 필요합니다 (−2)';
          else if (obek === 'water') obmsg = '물만 먹임 — 당질·포도당 보충이 필요합니다. 즉시 수유·정맥 포도당 처방 준비·보고 (−2)';
          else obmsg = '체온만 재고 끝냄 — 혈당 재확인·보고가 필요합니다. 즉시 수유·포도당 처방 준비·보고 (−2)';
        } else {
          if (obek === 'normal') obmsg = '정상 황달이라며 안심시킴 — 황달이 얼굴·가슴에서 배까지 번지고 잘 먹지 않으면 병적 황달을 시사합니다. 즉시 보고·빌리루빈 측정·광선요법 준비 (−2)';
          else if (obek === 'sun') obmsg = '햇빛에 오래 노출시킴 — 화상·탈수 위험이 있습니다. 즉시 보고·빌리루빈 측정·광선요법 준비 (−2)';
          else obmsg = '수유를 중단함 — 수유·수분 유지가 중요합니다. 즉시 보고·빌리루빈 측정·광선요법 준비 (−2)';
        }
        addErr('observe-ev-wrong', obmsg, 'observe-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-observe-opt') {
      if (id !== 'observe' || observeEvType()) return;
      var obok = el.getAttribute('data-k'); S.observe.opt = obok;
      if (obok === 'heel') { S.observe.optOk = true; fx('tap'); toast('발뒤꿈치 가쪽 채혈 · 저혈당 <40mg/dL — 즉시 보고·수유·포도당 처방 준비 ✓', 'ok'); }
      else {
        S.observe.optOk = false;
        var obwm;
        if (obok === 'toe') obwm = '엄지발가락 끝을 찔러 채혈함 — 신경·골수염 위험이 있습니다. 발뒤꿈치 가쪽(외측)을 채혈합니다 (−2)';
        else if (obok === 'center') obwm = '발뒤꿈치 중앙을 깊게 찌름 — 골막·골수염 위험이 있습니다. 발뒤꿈치 가쪽(외측)을 채혈합니다 (−2)';
        else obwm = '발바닥 안쪽(내측)을 찔러 채혈함 — 내측 신경 위험이 있어 가쪽(외측)을 채혈합니다 (−2)';
        addErr('observe-wrong', obwm, 'observe-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-observe-row') {
      if (id !== 'observe') return;
      var obrk = el.getAttribute('data-k'); S.observe.rows[obrk] = !S.observe.rows[obrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-observe-done') {
      if (id !== 'observe') return;
      if (observeEvType() && !S.observe.evOk) {
        var oev = observeEvType();
        addErr('observe-ev-miss', (oev === 'choking' ? '수유 후 사래·청색증 대응 누락 — 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출이 필요합니다' : (oev === 'hypoglycemia' ? '신생아 저혈당 대응 누락 — 즉시 수유·정맥 포도당 처방 준비·담당 보고·혈당/체온/호흡 재확인이 필요합니다' : '신생아 황달 대응 누락 — 황달 범위/수유/배설 사정·담당 즉시 보고·빌리루빈 측정/광선요법 준비가 필요합니다')) + ' (−2)', 'observe-ev-miss', 2);
        return;
      }
      if (!observeEvType() && !S.observe.optOk) {
        if (S.observe.opt) addErr('observe-miss', '발뒤꿈치 채혈 기준·방법 오류 — 발뒤꿈치 가쪽(외측) 채혈, 혈당 <40mg/dL이면 저혈당으로 즉시 보고합니다 (−2)', 'observe-miss', 2);
        else addErr('observe-none', '발뒤꿈치 채혈 기준 선택 누락 — 가쪽(외측) 채혈·저혈당 <40mg/dL (−2)', 'observe-none', 2);
        return;
      }
      var missO = OBSERVE_ROWS.filter(function (r) { return !S.observe.rows[r[0]]; });
      if (missO.length) { addErr('observe-rows', '안전·감염 예방·저혈당/황달 관찰 누락 — ' + missO[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'observe-rows-' + missO[0][0], 2); return; }
      completeStep('저혈당·황달 관찰 완료'); return;
    }
    /* ── 10/11 포대기/앙와위 안정·보호자 교육·마무리 손위생 ── */
    if (act === 'nb-finish-ev-opt') {
      if (id !== 'finish') return;
      var fvek = el.getAttribute('data-k'); S.finish.ev = fvek;
      if (fvek === finishEvGood()) { S.finish.evOk = true; fx('ok'); toast('보호자 불안 — 머리·목 지지·손위생 시범·재시범 교육 ✓', 'ok'); }
      else {
        S.finish.evOk = false;
        var fvmsg;
        if (fvek === 'dismiss') fvmsg = '“알아서 하세요”라고 말함 — 보호자에게는 교육·지지가 필요합니다. 머리·목 지지와 손위생을 시범 보이고 직접 해보도록 확인합니다 (−2)';
        else if (fvek === 'nomtouch') fvmsg = '아기를 만지지 못하게 함 — 보호자 협조를 막습니다. 안전하게 머리·목을 지지하는 방법과 손위생을 시범·재시범으로 교육합니다 (−2)';
        else fvmsg = '교육 없이 아기를 건넴 — 낙상·손상 위험이 있습니다. 머리·목 지지와 손위생을 시범 보이고 직접 해보도록 확인합니다 (−2)';
        addErr('finish-ev-wrong', fvmsg, 'finish-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-fin-trap') {
      if (id !== 'finish') return;
      S.finish.trap = true;
      addErr('fin-trap', '장갑만 벗고 손위생 없이 마무리함 — 장갑을 벗고 물과 비누로 손위생 6단계를 시행해야 합니다 (−2)', 'fin-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'nb-finish-done') {
      if (id !== 'finish') return;
      if (finishEvType() && !S.finish.evOk) { addErr('finish-ev-miss', '보호자 불안·교육 거부 대응 누락 — 머리·목 지지·손위생을 시범 보이고 보호자가 직접 해보도록 확인해야 합니다 (−2)', 'finish-ev-miss', 2); return; }
      var missFr = finRows().filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) { addErr('fin-rows', '포대기/앙와위 안정·보호자 교육 누락 — ' + missFr[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'fin-rows-' + missFr[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
      completeStep('포대기/앙와위 안정·보호자 교육·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'nb-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'nb-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'nb-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.nb-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.nb-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'nb-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.nb-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.nb-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'nb-rec-submit') {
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
    var c = S.check, wr = S.warm, ap = S.apgar, vt = S.vitals, ms = S.measure, cd = S.cord, pv = S.prevent, ob = S.observe, fn = S.finish;
    return {
      engine: 'nbsim2', version: VERSION, id: 28, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      gest: S.gest, bw: S.bw, len: S.len, head: S.head, chest: S.chest, apgar1: S.apgar1, apgar5: S.apgar5,
      temp: S.temp, hr: S.hr, rr: S.rr, spo2: S.spo2, glucose: S.glucose, ageTxt: S.ageTxt, bornAt: S.bornAt, birthType: S.birthType, risk: S.risk, feed: S.feed, stool: S.stool, mother: S.mother,
      vitalsText: vitalsText(), measureText: measureText(), bandText: bandText(), nbLabel: nbLabel(),
      cordQ: !!S.cordQ, cold: !!S.cold, tachypnea: !!S.tachypnea, omphalitis: !!S.omphalitis, gelAllergy: !!S.gelAllergy,
      hypoglycemia: !!S.hypoglycemia, choking: !!S.choking, jaundice: !!S.jaundice, cordBleed: !!S.cordBleed, anxious: !!S.anxious,
      lowapgar: !!S.lowapgar, lowWeight: !!S.lowWeight, bigBaby: !!S.bigBaby, ratioAbn: !!S.ratioAbn,
      evType: '', apgarEvType: apgarEvType(), vitalsEvType: vitalsEvType(), cordEvType: cordEvType(), observeEvType: observeEvType(), finishEvType: finishEvType(), aborted: S.aborted || '',
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ready: checkReady() },
      warm: { rows: Object.assign({}, wr.rows), trap1: !!wr.trap1, trap2: !!wr.trap2, ready: warmReady() },
      apgar: { opt: ap.opt, optOk: !!ap.optOk, ev: ap.ev, evOk: !!ap.evOk, evType: apgarEvType(), rows: Object.assign({}, ap.rows), ready: apgarReady() },
      vitals: { opt: vt.opt, optOk: !!vt.optOk, ev: vt.ev, evOk: !!vt.evOk, evType: vitalsEvType(), rows: Object.assign({}, vt.rows), ready: vitalsReady() },
      measure: { opt: ms.opt, optOk: !!ms.optOk, correct: measureCorrect(), rows: Object.assign({}, ms.rows), ready: measureReady() },
      cord: { opt: cd.opt, optOk: !!cd.optOk, ev: cd.ev, evOk: !!cd.evOk, evType: cordEvType(), rows: Object.assign({}, cd.rows), trap: !!cd.trap, ready: cordReady() },
      prevent: { opt: pv.opt, optOk: !!pv.optOk, rows: Object.assign({}, pv.rows), trap: !!pv.trap, ready: preventReady() },
      observe: { opt: ob.opt, optOk: !!ob.optOk, ev: ob.ev, evOk: !!ob.evOk, evType: observeEvType(), rows: Object.assign({}, ob.rows), ready: observeReady() },
      finish: { rows: finRowsState(), rowKeys: finRows().map(function (r) { return r[0]; }), trap: !!fn.trap, ev: fn.ev, evOk: !!fn.evOk, evType: finishEvType(), ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, history: true, risk: true, rx: true }, ev: '', evOk: false };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      S.warm = { rows: { warmer: true, draft: true, towel: true, replace: true, hat: true }, trap1: false, trap2: false };
    }
    if (n >= 3) {
      var aev = apgarEvType();
      S.apgar = { opt: aev ? '' : 'normal', optOk: !aev, ev: aev ? apgarEvGood() : '', evOk: !!aev, rows: { appearance: true, pulse: true, grimace: true, activity: true, respiration: true } };
      if (aev && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 4) {
      var vev = vitalsEvType();
      S.vitals = { opt: vev ? '' : 'axilla', optOk: !vev, ev: vev ? vitalsEvGood() : '', evOk: !!vev, rows: { temp: true, hr: true, rr: true, color: true, spo2: true } };
      if (!S.times.measured) S.times.measured = hhmmNow();
      if (vev && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 5) {
      S.measure = { opt: measureCorrect(), optOk: true, rows: { weight: true, length: true, head: true, chest: true } };
    }
    if (n >= 6) {
      var cev = cordEvType();
      S.cord = { opt: cev ? '' : 'clean', optOk: !cev, ev: cev ? cordEvGood() : '', evOk: !!cev, rows: { vessels: true, clamp: true, sign: true, clean: true, dry: true }, trap: false };
      if (cev && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 7) {
      S.prevent = { opt: 'vastus', optOk: true, rows: { eye: true, vitk: true, band: true, tag: true, foot: true }, trap: false };
    }
    if (n >= 8) {
      var oev = observeEvType();
      S.observe = { opt: oev ? '' : 'heel', optOk: !oev, ev: oev ? observeEvGood() : '', evOk: !!oev, rows: { feed: true, stool: true, jaundice: true, glucose: true, safety: true } };
      if (oev && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 9) {
      S.finish = { rows: {}, trap: false, ev: finishEvType() ? finishEvGood() : '', evOk: !!finishEvType() };
      finRows().forEach(function (r) { S.finish.rows[r[0]] = true; });
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.aborted = '';
    S._once = {};
    S.hygList = { main: newHyg(), mid: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.warm = newWarm(); S.apgar = newApgar(); S.vitals = newVitals(); S.measure = newMeasure(); S.cord = newCord(); S.prevent = newPrevent(); S.observe = newObserve(); S.finish = newFinish(); S.record = newRecord();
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
    S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    prefillThrough(9);
    if (!S.times.measured) S.times.measured = hhmmNow();
  }

  window.NS_NBSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 28; } catch (e) { return false; }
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
