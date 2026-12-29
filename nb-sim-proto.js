/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.54.1 — 28번 신생아 기본 간호 「2D 벡터 황금 엔진」(NS_NBSIM) — 직접 조작형 전면 개편
   ─ 01~27번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 복사 온열기(방사 보온기)·따뜻한 수건/담요·신생아 모자·신생아 체중계·줄자·액와 체온계·소아용 청진기·멸균 거즈/소독 면봉·신생아 팔찌(ID 밴드)·기저귀·손소독제·간호기록지 + 함정: 차가운 금속·젖은 수건 방치·비멸균 거즈·성인용 귀 체온계, −2)
      → 2) 손위생(물과 비누 6단계 문지름) · 개방형/폐쇄형 질문 핫스팟(폐쇄형 −2) · 신생아 팔찌→대조 구역 드래그 · 목적·절차 설명·출생 정보·모체 위험 요인/알레르기·처방 확인 핫스팟 · 분기(초산모 불안 → 손위생 필요성 설명·시범·함께 씻기, 오답 −2)
      → 3) 보온 — [복사 온열기]→아기 구역 드래그 · [드래프트 차단] 핫스팟 · 구역 안 문지르기(마른 수건으로 양수 닦기) · [마른 수건]→아기 드래그(젖은 수건 교체) · [모자]→머리 드래그 · 함정(차가운 금속·젖은 수건 방치 −2) · 분기(미숙아 저체온 → 보온·체온/혈당/호흡 확인·보고, 오답 −2)
      → 4) APGAR — 5항목(외관·맥박·반사·근긴장·호흡) 핫스팟 → 1분 합계 슬라이더(0~10) → 5분 합계 슬라이더(0~10) → 판별 핫스팟(정상 7점 이상·저APGAR·“10점만 정상” 함정 −2) · 분기(미숙아 경계 APGAR → 관찰 강화·담당 보고, 오답 −2)
      → 5) 활력징후 — [액와 체온계]→겨드랑이 드래그 → [액와 체온 유지] 1초 홀드 → 체온 슬라이더(35.0~38.5℃) · [소아용 청진기]→좌측 흉부 드래그 → [1분간 심박 청진] 1초 홀드 → 심박수 슬라이더(80~200) · [호흡수 1분간 관찰] 핫스팟 → 호흡수 슬라이더(20~100) · [SpO₂ 센서]→발 드래그 · 피부색·청색증/근긴장도·활동성 핫스팟 · 함정(구강·직장·귀 체온계 −2) · 분기(빈호흡·호흡곤란 → 기도 확보·산소·보온·즉시 보고, 오답 −2)
      → 6) 신체 계측 — [신생아 체중계]→계측 구역 드래그 → 체중 슬라이더(1.00~5.00kg) → 구역 안 문지르기(줄자로 신장·두위·흉위) → 신장·두위·흉위 슬라이더 → 감별 핫스팟(정상·저출생체중·거대아·두위/흉위 비율 이상) · 분기(거대아 → 조기 수유·혈당 확인·담당 보고·관찰, 오답 −2)
      → 7) 제대 관리 — [혈관 수 확인]·[클램프 상태 확인]·[출혈·감염 징후 사정] 핫스팟 · 구역 안 문지르기(멸균 소독솜·생리식염수로 청결) · [기저귀]→제대 아래로 접기 드래그 · 함정(물에 담그기·클램프 세게 조임 −2) · 분기(제대 출혈/제대염/소독제 접촉 피부염/제대 약간 붉고 축축, 오답 −2)
      → 8) 예방 처치 — [처방 안연고]→양쪽 눈 드래그 · [비타민 K 1mg]→대퇴부 외측광근 드래그 · 함정(둔부·삼각근·복부 근주 −2) · [식별 팔찌 재확인]·[보안 태그·팔찌 고정]·[발도장 채취·대조] 핫스팟
      → 9) 관찰 — [조기 수유·피부 대 피부 접촉]·[첫 태변·첫 소변]·[황달 범위 사정]·[감염 예방·팔찌/보안 태그] 핫스팟 · [채혈침]→발뒤꿈치 가쪽(외측) 드래그 · 함정(엄지발가락 끝·발바닥 안쪽 채혈 −2) · 혈당 슬라이더(20~120mg/dL) · 분기(수유 후 사래·청색증/저혈당/황달, 오답 −2)
      → 10) 마무리 — [포대기]→아기 구역 드래그 · [앙와위(똑바로 눕히기 — SIDS 예방)]·[보호자 교육 — 체온·수유·제대·배설]·[보호자 교육 — 위험 신호] 핫스팟 · 함정(옆으로·엎드려 재우기·베개/두꺼운 담요/배 조이기 −2) · 분기(초산모 불안 → 머리·목 지지·손위생 시범·재시범, 오답 −2) · 마무리 손위생 6단계 문지름
      → 11) 간호기록지(출생 정보·APGAR 1/5분·V/S·신체 계측·제대 상태·예방 처치·ID 대조·수유/배설/황달·보고 여부·보호자 반응·9체크) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .nb-root 하위 스코프 격리 · html[data-nbsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.54.1';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var HOLD_DUR = 1.0;                                                  /* 액와 체온 유지·1분간 심박 청진 홀드 */
  var TEMP_MIN = 350, TEMP_MAX = 385, TEMP_TOL = 1;                    /* 액와 체온 ×10 (35.0~38.5℃) */
  var HR_MIN = 80, HR_MAX = 200, HR_TOL = 2;                           /* 심박수(회/분) */
  var RR_MIN = 20, RR_MAX = 100, RR_TOL = 1;                           /* 호흡수(회/분) */
  var APG_MIN = 0, APG_MAX = 10;                                       /* APGAR 합계(0~10) */
  var WT_MIN = 100, WT_MAX = 500, WT_TOL = 4;                          /* 체중 ×100 (1.00~5.00kg) */
  var LEN_MIN = 35, LEN_MAX = 60, LEN_TOL = 0;                         /* 신장(cm) */
  var HEAD_MIN = 25, HEAD_MAX = 42, HEAD_TOL = 0;                      /* 두위(cm) */
  var CHEST_MIN = 25, CHEST_MAX = 42, CHEST_TOL = 0;                   /* 흉위(cm) */
  var GLU_MIN = 20, GLU_MAX = 120, GLU_TOL = 1;                        /* 혈당(mg/dL) */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·신원 대조(엄마↔아기)·출생 정보·위험 요인' },
    { id: 'warm', tag: '복사 온열기·드래프트 차단·마른 수건·모자로 보온' },
    { id: 'apgar', tag: 'APGAR 1분·5분 사정(외관·맥박·반사·근긴장·호흡)·판별' },
    { id: 'vitals', tag: '활력징후(액와 체온·심박수·호흡수·SpO₂)·이상 분기' },
    { id: 'measure', tag: '신체 계측(체중·신장·두위·흉위)·저출생/거대아 감별' },
    { id: 'cord', tag: '제대 관리(혈관·클램프·감염 징후·청결·건조)' },
    { id: 'prevent', tag: '예방 처치(안연고·비타민 K)·식별 팔찌·발도장' },
    { id: 'observe', tag: '조기 수유·배설·황달·저혈당·발뒤꿈치 채혈' },
    { id: 'finish', tag: '포대기·앙와위 안정·보호자 교육·마무리 손위생' },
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
  /* ── STEP 2 확인 ── */
  var CHECK_HOTS = [
    ['explain', '설명·수신호', '목적·절차 설명 · 불편하면 손 들기', '📢'],
    ['history', '출생 정보', '재태 주수·출생체중·분만 형태·출생 시 상태', '📋'],
    ['risk', '위험 요인', '모체 위험(임신성 당뇨·고혈압·B형간염)·알레르기', '🩺'],
    ['rx', '처방 확인', '신생아 기본 간호·예방 처치 처방', '📑']
  ];
  /* 보호자 불안(손위생 설명) — STEP 2 분기 (newborn-parent-anxious) */
  var CHECK_ANX_OPTS = [
    ['hygok', '설명·시범·함께 씻기', '손위생이 신생아 감염을 막는 가장 중요한 방법임을 설명하고 물과 비누로 6단계 손 씻기를 시범 보여 함께 하도록 한다'],
    ['skip', '그냥 만지게 두기', '바쁘니 이번에는 손을 씻지 않고 만지게 한다 — 신생아 감염 위험 (−2)'],
    ['block', '만지지 못하게', '아기를 만지지 못하게 한다 — 보호자 협조를 막음 (−2)'],
    ['later', '“알아서 하세요”', '“알아서 하세요”라고 말하고 지나간다 — 교육·지지 필요 (−2)']
  ];
  /* ── STEP 3 보온 ── */
  /* 저체온(미숙아) — STEP 3 분기 (newborn-preterm-cold) */
  var COLD_OPTS = [
    ['coldok', '보온·혈당확인·보고', '방사 보온대·모자·담요·피부 접촉(캥거루 케어)으로 보온하고 체온·혈당·호흡을 확인해 담당에게 보고한다'],
    ['naked', '알몸으로 관찰', '알몸으로 두고 관찰한다 — 저체온이 악화 (−2)'],
    ['coldwater', '찬 물로 씻기', '찬 물로 씻긴다 — 체온이 더 떨어짐 (−2)'],
    ['stopfeed', '수유 중단', '수유를 중단하고 다음 라운드까지 둔다 — 보온·혈당 확인이 우선 (−2)']
  ];
  /* ── STEP 4 APGAR ── */
  var APGAR_COMPS = [
    ['appearance', '외관', '외관(Appearance) 피부색 — 분홍(2)·몸통 분홍/사지 청색(1)·전신 청색(0)', '🎨'],
    ['pulse', '맥박', '맥박(Pulse) 심박수 — 100회/분 이상(2)·100 미만(1)·무맥(0)', '💗'],
    ['grimace', '반사', '반사(Grimace) 자극에 울음·재채기·찡그림(2)·찡그림만(1)·무반응(0)', '😣'],
    ['activity', '근긴장', '근긴장도(Activity) 사지 굴곡·활발한 움직임(2)·약간 굴곡(1)·축 처짐(0)', '💪'],
    ['respiration', '호흡', '호흡(Respiration) 강한 울음·호흡 40~60회(2)·느리고 불규칙(1)·무호흡(0)', '🌬']
  ];
  var APG_CLS_OPTS = [
    ['normal', '정상(7점 이상)', '7점 이상 — 경과 관찰·기록', '✅'],
    ['low', '저APGAR(7점 미만)', '4~6점 중등도·3점 이하 심한 질식 — 즉시 보고·응급 소생 준비', '🚨'],
    ['ten', '“10점만 정상”', '10점이 아니면 모두 비정상? — 함정 −2 (7점 이상은 정상)', '🚫']
  ];
  /* 경계 APGAR(1분 7점) — STEP 4 분기 (newborn-preterm-cold) */
  var APG_LOW7_OPTS = [
    ['apgok', '경계 — 관찰·보고', '1분 7점·5분 8점으로 7점 이상이지만 경계 소견 — 보온을 유지하고 호흡·피부색·근긴장도를 관찰하며 담당에게 보고한다'],
    ['wait', '정상이라 그냥 둠', '5분 점수가 8점이니 정상이라며 아무것도 하지 않는다 — 관찰·보고 필요 (−2)'],
    ['rescue', '바로 응급 소생', '10점이 되지 않으니 응급 소생(양압환기·흉부압박)을 바로 시작한다 — 7점 이상은 정상, 과잉 처치 (−2)'],
    ['silent', '기록만·보고 없음', '기록만 하고 보고하지 않는다 — 미숙아 경계 소견 보고 필요 (−2)']
  ];
  /* ── STEP 5 활력징후 ── */
  /* 빈호흡·호흡곤란 — STEP 5 분기 (newborn-tachypnea) */
  var TACHYPNEA_OPTS = [
    ['tachyok', '기도·산소·보온·보고', '호흡곤란으로 판단해 기도 확보·산소·보온을 하고 즉시 담당에게 보고한다'],
    ['normal', '정상이라 기록만', '정상이라며 기록만 한다 — 호흡곤란 소견 (−2)'],
    ['feed', '수유 더 주기', '수유를 더 준다 — 흡인·악화 위험 (−2)'],
    ['coolair', '찬 공기 쐬기', '찬 공기로 안정시킨다 — 저체온·악화 위험 (−2)']
  ];
  /* ── STEP 6 신체 계측 ── */
  var MEASURE_OPTS = [
    ['normal', '정상', '재태 주수에 적합한 정상 범위 — 기록한다 (체중 2.5~4.0kg · 두위가 흉위보다 1~2cm 큼)', '✅'],
    ['lowbw', '저출생체중', '출생체중 2.5kg 미만 — 보온·수유 강화·혈당 관찰·보고', '⬇'],
    ['bigbaby', '거대아', '출생체중 4.0kg 초과 — 저혈당·분만손상 관찰 강화·보고', '⬆'],
    ['ratio', '비율 이상', '두위/흉위 비율 이상(3cm 이상 차이·역전) — 수두증·소두증 의심, 보고', '🚫']
  ];
  /* 거대아(4.0kg 초과) — STEP 6 분기 (newborn-hypoglycemia) */
  var BIGBABY_OPTS = [
    ['bigok', '조기수유·혈당·보고', '출생체중 4.0kg 초과(거대아)·당뇨모체아 — 저혈당 위험으로 조기 수유·혈당 확인·담당에게 보고하고 경과를 관찰한다'],
    ['normal', '관찰 없이 기록만', '몸집이 큰 것은 좋은 일이라며 특별한 관찰 없이 기록만 한다 — 거대아 저혈당·분만손상 위험 (−2)'],
    ['stopfeed', '수유 중단', '저혈당을 막기 위해 수유를 중단한다 — 조기 수유가 저혈당 예방 (−2)'],
    ['sugar', '임의 포도당 투여', '간호사가 임의로 포도당 수액을 정맥 투여한다 — 처방·보고 필요 (−2)']
  ];
  /* ── STEP 7 제대 관리 ── */
  /* 제대 주변 약간 붉고 축축 — STEP 7 분기 (newborn-routine) */
  var CORDQ_OPTS = [
    ['cordqok', '청결·건조·징후보고', '제대를 청결·건조하게 유지하고 발적·악취·농성 분비물이 있으면 제대염으로 보고한다'],
    ['water', '물에 담가 씻기', '배꼽을 물에 담가 씻긴다 — 건조 유지가 원칙 (−2)'],
    ['overdiaper', '기저귀 위로 덮기', '기저귀를 제대 위까지 올린다 — 제대를 덮어 습기 유발 (−2)'],
    ['tightclamp', '클램프 세게 조임', '클램프를 더 세게 조인다 — 상처·출혈 위험 (−2)']
  ];
  /* 제대염 — STEP 7 분기 (newborn-omphalitis) */
  var OMPH_OPTS = [
    ['omphok', '즉시보고·배양준비', '제대염·패혈증을 의심해 즉시 보고하고 배양·항생제 처방을 준비하며 보온·활력징후를 관찰한다'],
    ['only', '소독만·보고 없음', '소독만 하고 보고하지 않는다 — 전신 감염 위험, 즉시 보고 (−2)'],
    ['water', '물로 불리기', '제대를 물로 불린다 — 건조 유지가 원칙 (−2)'],
    ['undress', '옷 벗겨 두기', '체온이 높으니 옷을 벗겨 둔다 — 신생아 저체온·불안정 위험 (−2)']
  ];
  /* 소독제 접촉 피부염 — STEP 7 분기 (newborn-gel-allergy) */
  var GELALLERGY_OPTS = [
    ['allergyok', '세척·보고·대체확인', '자극·알레르기를 의심해 순한 생리식염수로 닦고 보고하며 대체 소독제를 담당에게 확인한다'],
    ['repeat', '같은 소독제 반복', '같은 소독제를 여러 번 바른다 — 자극이 악화 (−2)'],
    ['rub', '문지르고 방치', '문지르고 그대로 둔다 — 피부 손상이 심해짐 (−2)'],
    ['noreport', '보고하지 않음', '보고하지 않는다 — 피부 상태 기록·보고 필요 (−2)']
  ];
  /* 제대 출혈 — STEP 7 분기 (newborn-cord-bleed) */
  var CORDBLEED_OPTS = [
    ['bleedok', '거즈 압박·즉시보고', '멸균 거즈로 직접 압박하고 활력징후·출혈량을 확인해 담당에게 즉시 보고한다'],
    ['removeclamp', '클램프 떼고 관찰', '클램프를 임의로 떼고 지켜본다 — 출혈이 계속될 수 있음 (−2)'],
    ['wash', '물로 씻기', '물로 씻어 낸다 — 감염·출혈 악화 위험 (−2)'],
    ['later', '다음에 보고', '다음 라운드에 보고한다 — 즉시 압박·보고 필요 (−2)']
  ];
  /* ── STEP 9 관찰 ── */
  /* 황달 — STEP 9 분기 (newborn-jaundice) */
  var JAUNDICE_OPTS = [
    ['jaundiceok', '보고·빌리루빈준비', '황달 범위·수유·배설을 사정해 담당에게 즉시 보고하고 빌리루빈 측정·광선요법을 준비한다'],
    ['normal', '정상이라 안심', '정상 황달이라며 안심시킨다 — 범위·수유 저하는 병적 황달을 시사 (−2)'],
    ['sun', '햇빛 노출', '햇빛에 오래 노출시킨다 — 화상·탈수 위험 (−2)'],
    ['stopfeed', '수유 중단', '수유를 중단한다 — 수유·수분 유지가 중요 (−2)']
  ];
  /* 저혈당 — STEP 9 분기 (newborn-hypoglycemia) */
  var HYPO_OPTS = [
    ['hypook', '수유·포도당·보고', '즉시 수유·정맥 포도당 처방 준비를 하고 담당에게 보고하며 혈당·체온·호흡을 재확인한다'],
    ['wait', '다음 수유까지 대기', '정상이라며 다음 수유까지 기다린다 — 저혈당은 뇌손상 위험 (−2)'],
    ['water', '물만 먹이기', '물만 먹인다 — 당질·포도당 보충 필요 (−2)'],
    ['temponly', '체온만 재기', '체온만 재고 끝낸다 — 혈당 재확인·보고 필요 (−2)']
  ];
  /* 수유 후 사래·청색증 — STEP 9 분기 (newborn-choking-feeding) */
  var CHOKING_OPTS = [
    ['chokeok', '수유중단·측위·호출', '즉시 수유를 멈추고 옆으로 눕혀 기도 분비물을 배출시키며 산소·흡인 준비 후 담당을 호출한다'],
    ['continue', '계속 수유', '계속 수유를 시킨다 — 흡인·질식 위험 (−2)'],
    ['sleep', '눕혀 재우기', '바로 눕혀 잠들게 한다 — 기도 확보가 먼저 (−2)'],
    ['hitback', '등 세게 때리기', '등을 세게 때린다 — 손상 위험, 지침에 따름 (−2)']
  ];
  /* ── STEP 10 마무리 ── */
  /* 보호자 불안·교육 거부 — STEP 10 분기 (newborn-parent-anxious) */
  var ANXIOUS_OPTS = [
    ['anxiousok', '시범·재시범·확인', '안전하게 머리·목을 지지하는 방법과 손위생을 시범 보이고 보호자가 직접 해보도록 확인한다'],
    ['dismiss', '“알아서 하세요”', '“알아서 하세요”라고 말한다 — 교육·지지 필요 (−2)'],
    ['nomtouch', '만지지 못하게', '아기를 만지지 못하게 한다 — 협조를 막음 (−2)'],
    ['handover', '교육없이 건네기', '교육 없이 아기를 건넨다 — 낙상·손상 위험 (−2)']
  ];
  var RECORD_RESPS_UI = [
    '신생아 상태·관찰 결과(체온·제대·배설·수유)를 어머니에게 설명하고 이상 시 즉시 알리도록 교육함',
    '포대기로 안정하고 앙와위(똑바로 눕히기)로 눕혀 보온을 유지함',
    '마무리 손위생(6단계)을 시행하고 사용한 물품을 정리함',
    '보호자의 불안·질문에 시범·재시범으로 응대하고 손위생을 교육함'
  ];
  var APGAR_LABEL = { normal: '7점 이상 정상', low: '7점 미만 저APGAR', ten: '10점만 정상(오답)' };
  var MEASURE_LABEL = { normal: '정상 범위', lowbw: '저출생체중아(<2.5kg)', bigbaby: '거대아(>4.0kg)', ratio: '두위/흉위 비율 이상' };

  /* ── v2.54.1 직접 조작형 좌표(POS) ──────────────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.nb-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소(핫스팟·드래그 아이템)는 x ≥ 0.37에 둔다.
     핫스팟 박스는 가로 0.10·세로 0.164 비율이므로 중심 간격 ≥ 0.14(가로)·0.18(세로). */
  var POS = {
    /* 2/11 check — nb_supplies */
    askOpen: { x: 0.42, y: 0.085 }, askClosed: { x: 0.56, y: 0.085 },
    ckExplain: { x: 0.70, y: 0.085 }, ckHistory: { x: 0.84, y: 0.085 },
    ckRisk: { x: 0.70, y: 0.30 }, ckRx: { x: 0.84, y: 0.30 },
    bandItem: { x: 0.42, y: 0.30 }, rxZone: { x: 0.872, y: 0.812, rx: 0.058, ry: 0.118 },   /* v2.54.1 — 우하단 실제 처방지 클립보드(81.4~93% × 69.4~93%) 위로 */
    evA: { x: 0.44, y: 0.64 }, evB: { x: 0.62, y: 0.64 }, evC: { x: 0.44, y: 0.86 }, evD: { x: 0.62, y: 0.86 },
    /* 3/11 warm — nb_apgar_temp */
    wDraft: { x: 0.42, y: 0.085 }, wTrap: { x: 0.56, y: 0.085 },
    warmerItem: { x: 0.88, y: 0.24 }, towelItem: { x: 0.88, y: 0.44 }, hatItem: { x: 0.88, y: 0.64 },
    warmerZone: { x: 0.64, y: 0.26, rx: 0.12, ry: 0.135 },
    headZone: { x: 0.48, y: 0.33, rx: 0.07, ry: 0.07 },
    bodyZone: { x: 0.52, y: 0.56, rx: 0.13, ry: 0.13 },
    /* 4/11 apgar — nb_apgar_temp */
    apg1: { x: 0.42, y: 0.085 }, apg2: { x: 0.56, y: 0.085 }, apg3: { x: 0.70, y: 0.085 }, apg4: { x: 0.84, y: 0.085 }, apg5: { x: 0.42, y: 0.30 },
    acNormal: { x: 0.42, y: 0.085 }, acLow: { x: 0.56, y: 0.085 }, acTen: { x: 0.70, y: 0.085 },
    /* 5/11 vitals — nb_apgar_temp */
    obsRr: { x: 0.42, y: 0.085 }, colorHot: { x: 0.56, y: 0.085 }, toneHot: { x: 0.70, y: 0.085 }, trapTemp: { x: 0.42, y: 0.30 },
    thermoItem: { x: 0.88, y: 0.24 }, stethItem: { x: 0.88, y: 0.42 }, spo2Item: { x: 0.88, y: 0.60 },
    axillaZone: { x: 0.42, y: 0.56, rx: 0.07, ry: 0.06 }, chestZone: { x: 0.48, y: 0.62, rx: 0.07, ry: 0.065 }, footZone: { x: 0.61, y: 0.70, rx: 0.07, ry: 0.06 },
    /* 6/11 measure — nb_measure */
    scaleItem: { x: 0.88, y: 0.26 }, measZone: { x: 0.74, y: 0.27, rx: 0.13, ry: 0.11 },
    /* v2.54.1 — 체중계 드롭존을 우상단 신장 패널(measZone, 문지름 전용)에서 좌상단 실제 전자 체중계 위로 분리.
       좌단은 GSA 카드 우단(28.2%) 밖(28.5%)에서 시작해 두 뷰포트 모두 겹침 0. */
    measDropZone: { x: 0.352, y: 0.45, rx: 0.065, ry: 0.085 },
    mNormal: { x: 0.42, y: 0.085 }, mLow: { x: 0.56, y: 0.085 }, mBig: { x: 0.70, y: 0.085 }, mRatio: { x: 0.84, y: 0.085 },
    /* 7/11 cord — nb_cord */
    cordVessels: { x: 0.42, y: 0.085 }, cordClamp: { x: 0.56, y: 0.085 }, cordSign: { x: 0.70, y: 0.085 },
    cordWater: { x: 0.42, y: 0.30 }, cordTight: { x: 0.56, y: 0.30 },
    cordZone: { x: 0.64, y: 0.50, rx: 0.12, ry: 0.13 },
    diaperItem: { x: 0.88, y: 0.30 }, diaperZone: { x: 0.84, y: 0.74, rx: 0.10, ry: 0.12 },
    /* 8/11 prevent — nb_supplies */
    pvBand: { x: 0.42, y: 0.085 }, pvTag: { x: 0.56, y: 0.085 }, pvFoot: { x: 0.70, y: 0.085 },
    pvGluteal: { x: 0.42, y: 0.30 }, pvDeltoid: { x: 0.56, y: 0.30 }, pvAbdomen: { x: 0.70, y: 0.30 },
    eyeItem: { x: 0.88, y: 0.26 }, vitkItem: { x: 0.88, y: 0.44 },
    eyeZone: { x: 0.50, y: 0.58, rx: 0.08, ry: 0.075 }, vitkZone: { x: 0.72, y: 0.68, rx: 0.085, ry: 0.085 },
    /* 9/11 observe — nb_measure */
    obFeed: { x: 0.42, y: 0.085 }, obStool: { x: 0.56, y: 0.085 }, obJaundice: { x: 0.70, y: 0.085 }, obSafety: { x: 0.84, y: 0.085 },
    obToe: { x: 0.42, y: 0.30 }, obMedial: { x: 0.56, y: 0.30 },
    lancetItem: { x: 0.88, y: 0.28 }, heelZone: { x: 0.78, y: 0.36, rx: 0.075, ry: 0.07 },
    /* 10/11 finish — nb_apgar_temp */
    fiSupine: { x: 0.42, y: 0.085 }, fiEdu1: { x: 0.56, y: 0.085 }, fiEdu2: { x: 0.70, y: 0.085 },
    fiProne: { x: 0.84, y: 0.085 }, fiBundle: { x: 0.42, y: 0.30 },
    swaddleItem: { x: 0.88, y: 0.44 }, swaddleZone: { x: 0.52, y: 0.56, rx: 0.13, ry: 0.14 }
  };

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
      case 'ointment': return '<svg viewBox="0 0 48 48"><rect x="8" y="20" width="22" height="14" rx="3" ' + f('#ffffff') + o + '/><path d="M30 24 l8 -4 v12 l-8 -4 z" ' + f('#eaf6ff') + o + '/><path d="M12 26 h14" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><circle cx="41.5" cy="29" r="2.2" ' + f('#bfe0f6') + o + '/></svg>';
      case 'vitk': return '<svg viewBox="0 0 48 48"><rect x="20" y="6" width="8" height="20" rx="2" ' + f('#eaf6ff') + o + '/><rect x="18" y="24" width="12" height="6" rx="2" ' + f('#cfe9fb') + o + '/><path d="M24 30 v8" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/><path d="M24 38 l-3 6 h6 z" ' + f('#9db6c9') + o + '/></svg>';
      case 'lancet': return '<svg viewBox="0 0 48 48"><rect x="14" y="10" width="12" height="22" rx="4" ' + f('#eaf6ff') + o + '/><path d="M20 32 v8 M17 40 h6" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="34" cy="30" r="5" ' + f('#f7c9d3') + o + '/></svg>';
      case 'spo2': return '<svg viewBox="0 0 48 48"><path d="M10 18 h28 a5 5 0 0 1 5 5 v6 a5 5 0 0 1 -5 5 h-28 a5 5 0 0 1 -5 -5 v-6 a5 5 0 0 1 5 -5 z" ' + f('#eaf6ff') + o + '/><rect x="18" y="22" width="12" height="7" rx="2" ' + f('#f7c9d3') + o + '/><path d="M43 26 c3 2 3 6 0 8" fill="none" ' + o + '/></svg>';
      case 'swaddle': return '<svg viewBox="0 0 48 48"><path d="M10 18 c4 -8 24 -8 28 0 l-4 22 h-20 z" ' + f('#fbf4ea') + o + '/><circle cx="24" cy="16" r="6" ' + f('#f8d7c2') + o + '/><path d="M14 28 h20 M18 22 l10 12" stroke="#d9c6a8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'handwarm': return '<svg viewBox="0 0 48 48"><path d="M15 30 V18 a3 3 0 0 1 6 0 v-6 a3 3 0 0 1 6 0 v6 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#f8d7c2') + o + '/></svg>';
      case 'timer': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="27" r="14" ' + f('#ffffff') + o + '/><path d="M24 27 V18 M24 27 L30 31" fill="none" ' + o + '/><path d="M20 7 h8 M24 7 v6" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'leftlie': return '<svg viewBox="0 0 48 48"><rect x="6" y="26" width="36" height="10" rx="3" ' + f('#eef5fb') + o + '/><path d="M12 26 c0 -8 6 -14 14 -14 c6 0 10 4 10 10 v4 z" ' + f('#f8d7c2') + o + '/></svg>';
      case 'phone': return '<svg viewBox="0 0 48 48"><path d="M14 8 l6 6 -3 5 c2 5 5 8 10 10 l5 -3 6 6 -4 6 c-12 -1 -25 -14 -26 -26 z" ' + f('#eaf6ff') + o + '/></svg>';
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
  function dragIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'warmer') return 'warmer';
    if (k === 'towel') return 'towel';
    if (k === 'hat') return 'hat';
    if (k === 'thermo') return 'thermo';
    if (k === 'steth') return 'steth';
    if (k === 'spo2') return 'spo2';
    if (k === 'scale') return 'scale';
    if (k === 'diaper') return 'diaper';
    if (k === 'eye') return 'ointment';
    if (k === 'vitk') return 'vitk';
    if (k === 'lancet') return 'lancet';
    if (k === 'swaddle') return 'swaddle';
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
  function newHygList() { return { main: newHyg(), mid: newHyg(), fin: newHyg() }; }
  /* v2.54.1 — 직접 조작형 단계 상태 */
  function newCheck() { return { ask: '', askOk: false, wri: false, explain: false, history: false, risk: false, rx: false, ev: '', evOk: false }; }
  function newWarm() { return { warmer: false, draft: false, towel: false, replace: false, hat: false, scrub: 0, rubKey: false, trap: false, ev: '', evOk: false }; }
  function newApgar() { return { comps: { appearance: false, pulse: false, grimace: false, activity: false, respiration: false }, sub: 'comp', a1: 5, a1Set: false, a1Ok: false, a5: 5, a5Set: false, a5Ok: false, cls: '', clsOk: false, ev: '', evOk: false }; }
  function newVitals() { return { therm: false, tempHold: 0, tempDone: false, tempVal: 355, tempSet: false, tempOk: false, steth: false, hrHold: 0, hrDone: false, hrVal: 110, hrSet: false, hrOk: false, rrObs: false, rrVal: 40, rrSet: false, rrOk: false, spo2: false, color: false, tone: false, trap: false, ev: '', evOk: false }; }
  function newMeasure() { return { weigh: false, scrub: 0, rubKey: false, sub: 'wt', wt: 200, wtSet: false, wtOk: false, len: 45, lenSet: false, lenOk: false, head: 32, headSet: false, headOk: false, chest: 32, chestSet: false, chestOk: false, cls: '', clsOk: false, ev: '', evOk: false }; }
  function newCord() { return { vessels: false, clamp: false, sign: false, clean: 0, cleaned: false, dry: false, trapWater: false, trapTight: false, ev: '', evOk: false }; }
  function newPrevent() { return { eye: false, vitk: false, band: false, tag: false, foot: false, trapGluteal: false, trapDeltoid: false, trapAbdomen: false }; }
  function newObserve() { return { feed: false, stool: false, jaundice: false, safety: false, heel: false, gluVal: 60, gluSet: false, gluOk: false, trapToe: false, trapMedial: false, ev: '', evOk: false }; }
  function newFinish() { return { swaddle: false, supine: false, edu1: false, edu2: false, trapProne: false, trapBundle: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── STEP 2 분기: 초산모 불안(손위생 설명) ── */
  function checkEvType() { if (!S) return ''; if (S.anxious) return 'anxious'; return ''; }
  function checkEvOpts() { return checkEvType() === 'anxious' ? CHECK_ANX_OPTS : []; }
  function checkEvGood() { return 'hygok'; }
  function checkEvRevealed() { return !!(S && checkEvType() && S.check.explain); }
  function checkEvTitle() {
    if (checkEvType() === 'anxious') return '어머니: “아기 안아 보는 것도 무섭고 손 씻으라고 해서…” — 손위생을 안내하자 초산모가 부담스러워합니다!';
    return '';
  }
  /* ── STEP 3 분기: 저체온(미숙아) ── */
  function warmEvType() { if (!S) return ''; if (S.cold) return 'cold'; return ''; }
  function warmEvOpts() { return warmEvType() === 'cold' ? COLD_OPTS : []; }
  function warmEvGood() { return 'coldok'; }
  function warmEvRevealed() { return !!(S && warmEvType() && S.warm.warmer && S.warm.towel && S.warm.replace && S.warm.hat); }
  function warmEvTitle() {
    if (warmEvType() === 'cold') return '미숙아(재태 ' + S.gest + '주 · ' + Number(S.bw).toFixed(1) + 'kg) — 복사 온열기 아래에서도 피부가 냉하고 축 처지며 체온 ' + Number(S.temp).toFixed(1) + '℃입니다(저체온)!';
    return '';
  }
  /* ── STEP 4 APGAR ── */
  function apgarEvType() { if (!S) return ''; if (S.apgar1 <= 7) return 'low7'; return ''; }
  function apgarEvOpts() { return apgarEvType() === 'low7' ? APG_LOW7_OPTS : []; }
  function apgarEvGood() { return 'apgok'; }
  function apgarEvRevealed() { return !!(S && apgarEvType() && S.apgar.a5Ok && S.apgar.clsOk); }
  function apgarEvTitle() {
    if (apgarEvType() === 'low7') return '1분 APGAR ' + S.apgar1 + '점 · 5분 ' + S.apgar5 + '점(재태 ' + S.gest + '주 미숙아) — 7점 이상이지만 경계 소견입니다!';
    return '';
  }
  function apgarCorrectCls() { return S.apgar5 >= 7 ? 'normal' : 'low'; }
  /* ── STEP 5 분기: 빈호흡·호흡곤란 ── */
  function vitalsEvType() { if (!S) return ''; if (S.tachypnea) return 'tachypnea'; return ''; }
  function vitalsEvOpts() { return vitalsEvType() === 'tachypnea' ? TACHYPNEA_OPTS : []; }
  function vitalsEvGood() { return 'tachyok'; }
  function vitalsEvRevealed() { var v = S && S.vitals; return !!(v && vitalsEvType() && v.tempOk && v.hrOk && v.rrOk && v.spo2 && v.color && v.tone); }
  function vitalsEvTitle() {
    if (vitalsEvType() === 'tachypnea') return '호흡수 ' + S.rr + '회/분(정상 30~60회/분)이고 늑간 함몰·콧날개 벌림이 보입니다 — 빈호흡·호흡곤란입니다!';
    return '';
  }
  /* ── STEP 6 신체 계측 ── */
  function measureCorrect() {
    if (!S) return 'normal';
    if (S.bigBaby) return 'bigbaby';
    if (S.lowWeight) return 'lowbw';
    if (S.ratioAbn) return 'ratio';
    return 'normal';
  }
  function measureEvType() { if (!S) return ''; if (S.bigBaby) return 'bigbaby'; return ''; }
  function measureEvOpts() { return measureEvType() === 'bigbaby' ? BIGBABY_OPTS : []; }
  function measureEvGood() { return 'bigok'; }
  function measureEvRevealed() { return !!(S && measureEvType() && S.measure.clsOk); }
  function measureEvTitle() {
    if (measureEvType() === 'bigbaby') return '출생체중 ' + Number(S.bw).toFixed(1) + 'kg(4.0kg 초과 거대아) · 모체 위험 ' + S.risk + ' — 저혈당·분만손상 위험이 큽니다!';
    return '';
  }
  /* ── STEP 7 제대 관리 ── */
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
  function cordEvRevealed() { return !!(S && cordEvType() && S.cord.sign && S.cord.cleaned && S.cord.dry); }
  function cordEvTitle() {
    var k = cordEvType();
    if (k === 'cordBleed') return '제대 잔단 클램프 옆에서 선홍색 피가 계속 배어 나와 옷에 혈흔이 있습니다 — 제대 출혈입니다!';
    if (k === 'omphalitis') return '제대 주변이 발적·부종되고 누런 분비물과 악취가 나며 체온 ' + Number(S.temp).toFixed(1) + '℃입니다 — 제대염이 의심됩니다!';
    if (k === 'gelAllergy') return '제대 주변이 붉어지고 발진이 생겼습니다 — 소독제 접촉 피부염(알레르기)이 의심됩니다!';
    if (k === 'routine') return '제대 주변이 약간 붉고 축축해 보입니다 — 청결·건조 유지와 제대염 징후 사정이 필요합니다!';
    return '';
  }
  /* ── STEP 9 관찰 ── */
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
  function observeEvRevealed() { var o = S && S.observe; return !!(o && observeEvType() && o.feed && o.stool && o.jaundice && o.safety && o.heel && o.gluOk); }
  function observeEvTitle() {
    var k = observeEvType();
    if (k === 'choking') return '수유 직후 아기 얼굴이 파랗게 변하고 숨이 힘들어합니다(SpO₂ ' + S.spo2 + '%) — 수유 후 사래·청색증입니다!';
    if (k === 'hypoglycemia') return '혈당이 ' + S.glucose + 'mg/dL(정상 40 이상)이고 아기가 축 처져 잘 빨지 못합니다 — 신생아 저혈당입니다!';
    if (k === 'jaundice') return '생후 2일 아기의 황달이 얼굴·가슴에서 배까지 번지고 잘 먹지 않습니다 — 황달이 진행 중입니다!';
    return '';
  }
  /* ── STEP 10 분기: 보호자 불안·교육 거부 ── */
  function finishEvType() { if (!S) return ''; if (S.anxious) return 'anxious'; return ''; }
  function finishEvOpts() { return finishEvType() === 'anxious' ? ANXIOUS_OPTS : []; }
  function finishEvGood() { return 'anxiousok'; }
  function finishEvRevealed() { return !!(S && finishEvType() && S.finish.swaddle && S.finish.edu1 && S.finish.edu2); }
  function finishEvTitle() {
    if (finishEvType() === 'anxious') return '보호자: “아기 목을 어떻게 잡아야 하나요?” — 초산모가 안아 보는 것도 무섭고 손 씻으라고 해서 부담스러워합니다!';
    return '';
  }

  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && !!c.askOk && !!c.wri && !!c.explain && !!c.history && !!c.risk && !!c.rx && (!checkEvType() || !!c.evOk);
  }
  function warmReady() {
    var w = S.warm;
    if (!w.warmer || !w.draft || !w.towel || !w.replace || !w.hat) return false;
    if (warmEvType() && !w.evOk) return false;
    return true;
  }
  function apgarReady() {
    var a = S.apgar;
    if (!APGAR_COMPS.every(function (x) { return !!a.comps[x[0]]; })) return false;
    if (!a.a1Ok || !a.a5Ok || !a.clsOk) return false;
    if (apgarEvType() && !a.evOk) return false;
    return true;
  }
  function vitalsReady() {
    var v = S.vitals;
    if (!v.tempOk || !v.hrOk || !v.rrOk || !v.spo2 || !v.color || !v.tone) return false;
    if (vitalsEvType() && !v.evOk) return false;
    return true;
  }
  function measureReady() {
    var m = S.measure;
    if (!m.wtOk || !m.lenOk || !m.headOk || !m.chestOk || !m.clsOk) return false;
    if (measureEvType() && !m.evOk) return false;
    return true;
  }
  function cordReady() {
    var c = S.cord;
    if (!c.vessels || !c.clamp || !c.sign || !c.cleaned || !c.dry) return false;
    if (cordEvType() && !c.evOk) return false;
    return true;
  }
  function preventReady() {
    var p = S.prevent;
    return !!(p.eye && p.vitk && p.band && p.tag && p.foot);
  }
  function observeReady() {
    var o = S.observe;
    if (!o.feed || !o.stool || !o.jaundice || !o.safety || !o.heel || !o.gluOk) return false;
    if (observeEvType() && !o.evOk) return false;
    return true;
  }
  function finishReady() {
    var f = S.finish;
    if (!f.swaddle || !f.supine || !f.edu1 || !f.edu2) return false;
    if (S.hygList.fin.count < 1) return false;
    if (finishEvType() && !f.evOk) return false;
    return true;
  }
  function recordChecks() {
    var c1 = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 어머니 성함을 확인해 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름)를 어머니 팔찌·기록과 대조했으며 출생 정보·재태 주수·출생력·알레르기·위험 요인을 사정했다';
    var c2 = '복사 온열기(방사 보온기)를 예열하고 드래프트를 차단한 뒤 마른 따뜻한 수건으로 양수·분비물을 닦아 증발성 열 손실을 예방하고 젖은 수건을 즉시 교체·모자를 씌웠다';
    var c3 = 'APGAR 점수(1분·5분 — 외관·맥박·반사·근긴장·호흡 0~10점)를 사정하고 7점 이상 정상·저/경계 APGAR 시 보고·소생 준비를 시행했다';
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
      hygList: newHygList(),
      check: newCheck(), warm: newWarm(), apgar: newApgar(), vitals: newVitals(), measure: newMeasure(), cord: newCord(), prevent: newPrevent(), observe: newObserve(), finish: newFinish(), record: newRecord(),
      armed: null, drag: null, hold: null, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
     v2.54.1 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 슬라이더 · 문지름/홀드)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="nb-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="nb-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="nb-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="nb-scrubzone ' + (cls || '') + '" id="nb-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function bubInner(icn, title, sub) { return '<span class="nb-bic">' + icn + '</span><span class="nb-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="nb-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="nb-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (APGAR · 체온 · 심박수 · 호흡수 · 체중/신장/두위/흉위 · 혈당) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="nb-vslider"><div class="nb-vtrack" id="nb-' + id + 'track"><div class="nb-vfill" id="nb-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="nb-vknob" id="nb-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }
  /* 홀드 버튼 (액와 체온 유지 · 1분간 심박 청진) */
  function holdBtnHTML(key, b, small, pct, idSuffix) {
    var suf = idSuffix || key;
    return '<button type="button" class="nb-holdbtn" data-hold="' + key + '" id="nb-hold-' + suf + '"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="nb-hold-' + suf + '-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  /* 분기 선택지 핫스팟 4개 (evA~evD) */
  function evHotHTML(act, opts, good, cur, ok, posArr) {
    var h = '';
    opts.forEach(function (o, k) {
      var goodOne = o[0] === good, chosen = cur === o[0];
      var cls = 'nb-bub' + (goodOne ? '' : ' nb-bub-bad') + (chosen && ok ? ' on' : '') + (chosen && !ok ? ' bad' : '');
      h += dhot(act, o[0], posArr[k].x, posArr[k].y, bubInner(goodOne ? (ok ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    return h;
  }
  function evPos() { return [POS.evA, POS.evB, POS.evC, POS.evD]; }
  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — assets/nb/*.webp + assets/iv/cart_scene.webp)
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
        '<div class="nb-ttl"><small>확장 임상 술기 28 · 신생아 기본 간호</small><b>신생아 기본 간호 · 체온 유지·APGAR·활력징후·계측·제대·예방 처치</b></div>' +
        '<div class="nb-hudsp"></div>' +
        '<div class="nb-hudright">' +
          '<button type="button" class="nb-pill" id="nb-hyg-soap" data-act="nb-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="nb-pill" id="nb-hyg-gel" data-act="nb-hyg" data-m="gel"><span class="ic">' + ic('sanitizer') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="nb-clock">⏱ <span id="nb-elapsed">00:00</span><em>/ 10:00</em></div>' +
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
          '<div class="nb-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="nb-traytitle">필요한 물품</span></b><small id="nb-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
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
    var sessionKey = '27nb|' + (isOsceNow ? 'osce' : 'practice');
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
     페인트 (HUD · 단계바 · 안내 · 씬 · 오버레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); syncModals();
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
  function compsLeft() { var a = S.apgar.comps; return APGAR_COMPS.filter(function (x) { return !a[x[0]]; }); }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 눌러 카트에 담으세요 — 차가운 금속·젖은 수건, 비멸균 거즈, 성인용 귀 체온계는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.askOk) return '어머니 확인 — 개방형 질문 핫스팟(“성함이 어떻게 되세요?”)을 누르세요. 폐쇄형 질문 −2!';
      if (!c.wri) return '[신생아 팔찌] 아이템을 대조 구역(점선)으로 끌어다 어머니 팔찌·기록과 성명·성별·출생일시·체중·어머니 이름을 대조하세요.';
      if (!c.explain) return '어머니에게 신생아 기본 간호의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속하는 핫스팟을 누르세요.';
      if (!c.history) return '출생 정보(재태 주수·출생체중·분만 형태·출생 시 상태)를 확인하는 핫스팟을 누르세요.';
      if (!c.risk) return '모체 위험 요인(임신성 당뇨·고혈압·B형간염)·신생아 알레르기·위험 요인을 사정하는 핫스팟을 누르세요.';
      if (!c.rx) return '처방(신생아 기본 간호·예방 처치)과 이전 관찰 결과를 확인하는 핫스팟을 누르세요.';
      if (checkEvType() && checkEvRevealed() && !c.evOk) return '⚠ ' + esc(checkEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '손위생·신원 대조·출생 정보·위험 요인 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'warm') {
      var w = S.warm;
      if (!w.warmer) return '[복사 온열기] 아이템을 무대의 보온 구역(점선)으로 끌어다 아기 아래에 두세요(예열).';
      if (!w.draft) return '[드래프트 차단] 핫스팟을 눌러 문·창문을 닫고 찬 공기 흐름을 막으세요.';
      if (!w.towel) return '무대의 구역 안을 문질러 마른 따뜻한 수건으로 양수·분비물을 닦아 증발성 열 손실을 막으세요.';
      if (!w.replace) return '[마른 수건] 아이템을 무대로 끌어다 젖은 수건을 즉시 마른 따뜻한 수건으로 교체하세요.';
      if (!w.hat) return '[신생아 모자] 아이템을 머리 구역(점선)으로 끌어다 씌우세요.';
      if (warmEvType() && warmEvRevealed() && !w.evOk) return '⚠ ' + esc(warmEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '복사 온열기·드래프트 차단·마른 수건·교체·모자 보온 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'apgar') {
      var a = S.apgar;
      var left = compsLeft();
      if (left.length) return 'APGAR 5항목 핫스팟을 눌러 사정하세요 — 남은 항목: ' + left.map(function (x) { return x[1]; }).join(' · ') + ' (' + (5 - left.length) + '/5).';
      if (a.a1Set && !a.a1Ok) return '1분 APGAR 합계가 아직 맞지 않습니다 — 슬라이더를 조정해 1분 점수를 맞추세요 (현재 ' + a.a1 + '점).';
      if (!a.a1Set) return '슬라이더를 움직여 1분 APGAR 합계(0~10점)를 맞추세요 (태어난 직후 1분에 사정).';
      if (a.a5Set && !a.a5Ok) return '5분 APGAR 합계가 아직 맞지 않습니다 — 슬라이더를 조정해 5분 점수를 맞추세요 (현재 ' + a.a5 + '점).';
      if (!a.a5Set) return '슬라이더를 움직여 5분 APGAR 합계(0~10점)를 맞추세요.';
      if (!a.clsOk) return '판별 핫스팟을 고르세요 — 7점 이상 정상 · 7점 미만 저APGAR(즉시 보고·응급 소생) · “10점만 정상” 함정 −2!';
      if (apgarEvType() && apgarEvRevealed() && !a.evOk) return '⚠ ' + esc(apgarEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return 'APGAR(외관·맥박·반사·근긴장·호흡 · 1분/5분 · 판별) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vitals') {
      var v = S.vitals;
      if (!v.therm) return '[액와 체온계] 아이템을 겨드랑이 구역(점선)으로 끌어다 대세요.';
      if (!v.tempDone) return '카드의 [액와 체온 유지] 버튼을 1초 이상 꾹 누르고 있어 체온을 측정하세요.';
      if (!v.tempOk) return '슬라이더를 움직여 표시된 액와 체온에 맞추세요 (현재 ' + (v.tempVal / 10).toFixed(1) + '℃).';
      if (!v.steth) return '[소아용 청진기] 아이템을 심장(좌측 흉부) 구역(점선)으로 끌어다 대세요.';
      if (!v.hrDone) return '카드의 [1분간 심박 청진] 버튼을 1초 이상 꾹 누르고 있어 심박수를 측정하세요.';
      if (!v.hrOk) return '슬라이더를 움직여 청진한 심박수에 맞추세요 (현재 ' + v.hrVal + '회/분).';
      if (!v.rrObs) return '[호흡수 1분간 관찰] 핫스팟을 눌러 호흡수와 늑간·흉골 함몰, 콧날개 벌림을 보세요.';
      if (!v.rrOk) return '슬라이더를 움직여 1분간 센 호흡수에 맞추세요 (현재 ' + v.rrVal + '회/분).';
      if (!v.spo2) return '[SpO₂ 센서] 아이템을 발 구역(점선)으로 끌어다 SpO₂를 측정하세요.';
      if (!v.color) return '[피부색·청색증 사정] 핫스팟을 누르세요.';
      if (!v.tone) return '[근긴장도·활동성 사정] 핫스팟을 누르세요.';
      if (vitalsEvType() && vitalsEvRevealed() && !v.evOk) return '⚠ ' + esc(vitalsEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '활력징후(액와 체온·심박수·호흡수·SpO₂·피부색·근긴장도) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'measure') {
      var m = S.measure;
      if (!m.weigh) return '[신생아 체중계] 아이템을 무대의 계측 구역(점선)으로 끌어다 놓으세요.';
      if (!m.wtSet) return '슬라이더를 움직여 체중(kg)을 맞추세요 (현재 ' + (m.wt / 100).toFixed(2) + 'kg).';
      if (m.wtSet && !m.wtOk) return '체중이 아직 맞지 않습니다 — 슬라이더를 다시 맞추세요 (현재 ' + (m.wt / 100).toFixed(2) + 'kg).';
      if (!m.rubKey && !m.lenSet) return '무대의 구역 안을 문질러 줄자로 신장(머리→발뒤꿈치)을 측정하세요.';
      if (!m.lenOk) return '슬라이더를 움직여 신장(cm)을 맞추세요 (현재 ' + m.len + 'cm).';
      if (!m.headOk) return '슬라이더를 움직여 두위(cm — 눈썹 위·뒤통수 가장 넓은 부위)를 맞추세요 (현재 ' + m.head + 'cm).';
      if (!m.chestOk) return '슬라이더를 움직여 흉위(cm — 젖꼭지 높이)를 맞추세요 (현재 ' + m.chest + 'cm).';
      if (!m.clsOk) return '감별 핫스팟을 고르세요 — 정상 / 저출생체중(2.5kg 미만) / 거대아(4.0kg 초과) / 두위·흉위 비율 이상.';
      if (measureEvType() && measureEvRevealed() && !m.evOk) return '⚠ ' + esc(measureEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '신체 계측(체중·신장·두위·흉위)과 감별 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'cord') {
      var cd = S.cord;
      if (!cd.vessels) return '[혈관 수 확인] 핫스팟을 눌러 제대 잔단의 동맥 2개·정맥 1개를 확인하세요.';
      if (!cd.clamp) return '[클램프 상태 확인] 핫스팟을 눌러 단단히 고정되었는지 확인하세요.';
      if (!cd.sign) return '[출혈·감염 징후 사정] 핫스팟을 눌러 출혈·발적·부종·악취·삼출을 확인하세요.';
      if (!cd.cleaned) return '무대의 구역 안을 문질러 멸균 소독솜·생리식염수로 제대 주변을 청결히 닦으세요.';
      if (!cd.dry) return '[기저귀] 아이템을 무대로 끌어다 제대(배꼽) 아래로 접어 통풍을 유지하세요.';
      if (cordEvType() && cordEvRevealed() && !cd.evOk) return '⚠ ' + esc(cordEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '제대 관리(혈관·클램프·징후·청결·건조) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'prevent') {
      var pv = S.prevent;
      if (!pv.eye) return '[처방 안연고] 아이템을 양쪽 눈 구역(점선)으로 끌어다 적용하세요(안쪽→가쪽).';
      if (!pv.vitk) return '[비타민 K 1mg] 아이템을 대퇴부 외측광근 구역(점선)으로 끌어다 근주하세요 — 둔부·삼각근·복부는 함정 −2!';
      if (!pv.band) return '[식별 팔찌 재확인] 핫스팟을 눌러 어머니↔아기 대조를 다시 확인하세요.';
      if (!pv.tag) return '[보안 태그·팔찌 고정] 핫스팟을 눌러 헐거움·조임을 확인하세요.';
      if (!pv.foot) return '[발도장 채취·대조] 핫스팟을 눌러 발도장을 채취해 어머니 기록과 대조하세요.';
      return '예방 처치(안연고·비타민 K·식별 팔찌·보안 태그·발도장) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'observe') {
      var ob = S.observe;
      if (!ob.feed) return '[조기 수유·피부 대 피부 접촉] 핫스팟을 눌러 권장하고 수유·구토·흡인·트림을 관찰하세요.';
      if (!ob.stool) return '[첫 태변·첫 소변 확인] 핫스팟을 눌러 양·색·횟수를 확인하세요(태변 24~48시간·소변 24시간 이내).';
      if (!ob.jaundice) return '[황달 범위 사정] 핫스팟을 눌러 피부·공막의 노란기 범위(머리→가슴→배→사지)를 확인하세요.';
      if (!ob.safety) return '[감염 예방·팔찌/보안 태그] 핫스팟을 눌러 손위생·장갑·기구 멸균과 고정을 확인하세요.';
      if (!ob.heel) return '[채혈침] 아이템을 발뒤꿈치 가쪽(외측) 구역(점선)으로 끌어다 채혈하세요 — 엄지발가락·발바닥 중앙·내측은 함정 −2!';
      if (!ob.gluOk) return '슬라이더를 움직여 혈당계에 표시된 혈당(mg/dL)을 맞추세요 (현재 ' + ob.gluVal + 'mg/dL).';
      if (observeEvType() && observeEvRevealed() && !ob.evOk) return '⚠ ' + esc(observeEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '조기 수유·배설·황달·안전·발뒤꿈치 채혈 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!fi.swaddle) return '[포대기] 아이템을 아기 구역(점선)으로 끌어다 안전하게 감싸세요.';
      if (!fi.supine) return '[앙와위(똑바로 눕히기 — SIDS 예방)] 핫스팟을 누르세요 — 옆으로·엎드려 재우기 −2!';
      if (!fi.edu1) return '[보호자 교육 — 체온·수유·제대·배설] 핫스팟을 누르세요.';
      if (!fi.edu2) return '[보호자 교육 — 위험 신호] 황달·저체온·호흡곤란·청색증·축 처짐·수유 거부·경련·제대 감염 시 즉시 보고하도록 교육하는 핫스팟을 누르세요.';
      if (finishEvType() && finishEvRevealed() && !fi.evOk) return '⚠ ' + esc(finishEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '포대기·앙와위 안정·보호자 교육·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 출생 정보·APGAR 1/5분·V/S·신체 계측·제대 상태·예방 처치·ID 대조·수유/배설/황달·이상 소견 보고 여부·보호자 반응을 기록하세요.';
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
  function instRefresh() {
    if (!M || !S || S.complete) return;
    /* curInstruction()에는 <b> 태그가 섞여 있으므로 HTML로 넣는다 */
    M.refs.instTx.innerHTML = curInstruction();
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'prevent' || id === 'recordstep') return suppliesScene();
    if (id === 'warm' || id === 'apgar' || id === 'vitals' || id === 'finish') return apgarTempScene();
    if (id === 'measure' || id === 'observe') return measureScene();
    if (id === 'cord') return cordScene();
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
      h += '<div class="nb-card nb-rxcard" id="nb-rxcard">' +
        '<div class="t">📋 처방 · <span class="nb-rxtp">신생아 기본 간호</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(sexTxt()) + ') · ' + esc(S.ageTxt) + ' · 재태 ' + S.gest + '주 · ' + Number(S.bw).toFixed(1) + 'kg · ' + esc(S.patient.room) + '</div>' +
        '<div class="rxsub rxneed">복사 온열기·따뜻한 수건/담요·모자·신생아 체중계·줄자·액와 체온계·소아용 청진기·멸균 거즈/소독 면봉·신생아 팔찌(ID)·기저귀·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="nb-chip nb-countchip">🧺 담은 물품 <b id="nb-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="nb-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'warm') h += overlayWarm();
    else if (id === 'apgar') h += overlayApgar();
    else if (id === 'vitals') h += overlayVitals();
    else if (id === 'measure') h += overlayMeasure();
    else if (id === 'cord') h += overlayCord();
    else if (id === 'prevent') h += overlayPrevent();
    else if (id === 'observe') h += overlayObserve();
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="nb-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="nb-cta sub" data-act="nb-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="nb-cta" data-act="nb-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="nb-cta' + (checkReady() ? '' : ' alt') + '" data-act="nb-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'warm') h = '<button type="button" class="nb-cta' + (warmReady() ? '' : ' alt') + '" data-act="nb-warm-done">확인 완료 →</button>';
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

  /* ── 2/11 손위생·신원 대조·출생 정보·위험 요인 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var st = (S.hygList.main.count > 0 ? '✓' : '○') + '손위생 ' + (c.askOk ? '✓' : '○') + '개방형 ' + (c.wri ? '✓' : '○') + '팔찌대조 ' + (c.explain ? '✓' : '○') + '설명 ' + (c.history ? '✓' : '○') + '출생정보 ' + (c.risk ? '✓' : '○') + '위험요인 ' + (c.rx ? '✓' : '○') + '처방확인' + (checkEvType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-ckcard">' +
      '<div class="t">🩺 손위생 · 신원 대조 · 출생 정보·위험 요인</div>' +
      '<div class="nb-vitsub"><b>' + esc(p.name) + '</b> (' + esc(sexTxt()) + ') · ' + esc(p.regNo) + ' · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '<div class="nb-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="nb-vitsub">신생아 팔찌: <b>' + esc(bandText()) + '</b> · 어머니 <b>' + esc(S.mother) + '</b> 님</div>' +
      '<div class="nb-vitsub">손위생(6단계) → <b>개방형 질문</b> → <b>신생아 팔찌↔어머니 팔찌·기록 대조</b> → 설명·수신호 → 출생 정보 → 모체 위험·알레르기 → 처방 확인.</div>' +
      '<div class="nb-vitsub"><b>신생아</b> ' + esc(p.cc) + ' · ' + esc(S.ageTxt) + ' · 재태 ' + S.gest + '주 · ' + Number(S.bw).toFixed(1) + 'kg · ' + esc(S.birthType) + ' · ' + esc(S.bornAt) + ' 출생</div>';
    if (checkEvType() && checkEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(checkEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 신생아 팔찌(이름·성별·출생일시·체중·어머니 이름)를 어머니 팔찌·기록과 2가지 이상 대조하세요. 출생 정보·모체 위험 요인(임신성 당뇨·고혈압·B형간염)·알레르기를 빠뜨리지 마세요.</div></div>';
    h += dhot('nb-ask', 'open', POS.askOpen.x, POS.askOpen.y, bubInner(c.ask === 'open' && c.askOk ? '✓' : '💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'nb-bub' + (c.ask === 'open' && c.askOk ? ' on' : ''), '개방형 질문 — 어머니 성함을 확인');
    h += dhot('nb-ask', 'closed', POS.askClosed.x, POS.askClosed.y, bubInner(c.ask === 'closed' ? '✗' : '🚫', '폐쇄형 질문', '“OO님 맞으시죠?” · 함정 −2'), 'nb-bub nb-bub-bad' + (c.ask === 'closed' ? ' bad' : ''), '폐쇄형 질문 — 함정');
    var ckPos = { explain: POS.ckExplain, history: POS.ckHistory, risk: POS.ckRisk, rx: POS.ckRx };
    CHECK_HOTS.forEach(function (o) {
      var pz = ckPos[o[0]];
      h += dhot('nb-ck', o[0], pz.x, pz.y, bubInner(c[o[0]] ? '✓' : o[3], o[1], o[2]), 'nb-bub' + (c[o[0]] ? ' on' : ''), o[1] + ' — ' + o[2]);
    });
    if (!c.wri) {
      h += dzone(POS.rxZone.x, POS.rxZone.y, POS.rxZone.rx, POS.rxZone.ry, '팔찌·기록 대조', 'nb-zone-rx');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('band'), '신생아 팔찌', 'nb-di-band');
    } else {
      h += placedMark(POS.rxZone.x, POS.rxZone.y, 'band');
    }
    if (checkEvType() && checkEvRevealed() && !c.evOk) {
      h += evHotHTML('nb-ck-ev', checkEvOpts(), checkEvGood(), c.ev, c.evOk, evPos());
    }
    return h;
  }

  /* ── 3/11 복사 온열기·드래프트 차단·마른 수건·모자 보온 ── */
  function overlayWarm() {
    var w = S.warm, h = '';
    var st = (w.warmer ? '✓' : '○') + '온열기 ' + (w.draft ? '✓' : '○') + '드래프트 ' + (w.towel ? '✓' : '○') + '양수 닦기 ' + (w.replace ? '✓' : '○') + '수건 교체 ' + (w.hat ? '✓' : '○') + '모자' + (warmEvType() ? ' ' + (w.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-wmcard"><div class="t">🔥 복사 온열기·드래프트 차단·마른 수건·모자</div>' +
      '<div class="nb-wdisp"><small>보온</small><b>' + (w.warmer ? '복사 온열기 ✓' : '—') + '</b><span>' + (w.hat ? '모자·수건 교체 ✓' : '예열 → 차단 → 닦기 → 교체 → 모자') + '</span></div>' +
      '<div class="nb-vitsub">[복사 온열기]→아기 구역 → [드래프트 차단] → 구역 안 문지르기(마른 수건으로 양수 닦기) → [마른 수건]→아기 → [모자]→머리.</div>';
    if (warmEvType() && warmEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(warmEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (warmReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">신생아는 체표면적이 커 열 손실이 빠릅니다 — 전도(차가운 금속·체중계)·증발(젖은 피부·수건)·대류(드래프트)·복사(찬 벽) 열 손실을 막습니다. 복사 온열기는 미리 예열하고, 젖은 수건은 즉시 마른 따뜻한 수건으로 교체합니다.</div></div>';
    if (!w.draft) {
      h += dhot('nb-warm', 'draft', POS.wDraft.x, POS.wDraft.y, bubInner('🚪', '드래프트 차단', '문·창문 닫기 · 찬 공기 차단'), 'nb-bub', '문·창문을 닫고 드래프트를 차단');
    } else {
      h += placedMark(POS.wDraft.x, POS.wDraft.y, 'draftchk');
    }
    h += dhot('nb-warm-trap', 'cold', POS.wTrap.x, POS.wTrap.y, bubInner('🚫', '젖은 수건 방치', '차가운 금속·젖은 수건 방치 — 함정 −2 (전도·증발 열 손실)'), 'nb-bub nb-bub-bad' + (w.trap ? ' bad' : ''), '차가운 금속 기구·젖은 수건을 그대로 둠 — 함정');
    if (!w.warmer) {
      h += dzone(POS.warmerZone.x, POS.warmerZone.y, POS.warmerZone.rx, POS.warmerZone.ry, '복사 온열기', 'nb-zone-warmer');
      h += ditem('data-drag', 'warmer', POS.warmerItem.x, POS.warmerItem.y, ic('warmer'), '복사 온열기', 'nb-di-warmer');
    } else {
      h += placedMark(POS.warmerZone.x, POS.warmerZone.y, 'warmer');
    }
    if (w.warmer && !w.towel) {
      var pc = Math.round(clamp((w.scrub || 0) / 0.25, 0, 1) * 100);
      h += dscrub('warm', POS.bodyZone.x, POS.bodyZone.y, POS.bodyZone.rx, POS.bodyZone.ry, '<span id="nb-rubspan-warm">마른 따뜻한 수건으로 양수·분비물 닦기 ' + pc + '%</span>', 'nb-zone-body');
    } else if (w.towel && !w.replace) {
      h += dzone(POS.bodyZone.x, POS.bodyZone.y, POS.bodyZone.rx, POS.bodyZone.ry, '수건 교체', 'nb-zone-body');
      h += ditem('data-drag', 'towel', POS.towelItem.x, POS.towelItem.y, ic('towel'), '마른 수건', 'nb-di-towel');
    } else if (w.replace && !w.hat) {
      h += dzone(POS.headZone.x, POS.headZone.y, POS.headZone.rx, POS.headZone.ry, '머리', 'nb-zone-head');
      h += ditem('data-drag', 'hat', POS.hatItem.x, POS.hatItem.y, ic('hat'), '신생아 모자', 'nb-di-hat');
    } else if (w.hat) {
      if (!(warmEvType() && warmEvRevealed())) {
        h += placedMark(POS.bodyZone.x, POS.bodyZone.y, 'towel');
        h += placedMark(POS.headZone.x, POS.headZone.y, 'hat');
      }
    }
    if (warmEvType() && warmEvRevealed() && !w.evOk) {
      h += evHotHTML('nb-warm-ev', warmEvOpts(), warmEvGood(), w.ev, w.evOk, evPos());
    }
    return h;
  }

  /* ── 4/11 APGAR 1분·5분 사정 ── */
  function overlayApgar() {
    var a = S.apgar, h = '';
    var doneC = 5 - compsLeft().length;
    var st = '항목 ' + doneC + '/5 ' + (a.a1Ok ? '✓' : '○') + '1분 ' + (a.a5Ok ? '✓' : '○') + '5분 ' + (a.clsOk ? '✓' : '○') + '판별' + (apgarEvType() ? ' ' + (a.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-apcard"><div class="t">🧮 APGAR 사정 — 외관·맥박·반사·근긴장·호흡 (0~10점)</div>' +
      '<div class="nb-wdisp"><small>APGAR</small><b id="nb-apgarval">' + (a.a1Ok ? '1분 ' + a.a1 + '점' : '1분 —') + ' / ' + (a.a5Ok ? '5분 ' + a.a5 + '점' : '5분 —') + '</b><span>' + (a.clsOk ? esc(APGAR_LABEL[a.cls || apgarCorrectCls()] || '') : '1분·5분 각 5항목 0~2점') + '</span></div>';
    if (a.sub === 'comp') {
      h += '<div class="nb-vitsub">무대의 <b>5항목 핫스팟</b>을 눌러 각 항목을 사정하세요 — 외관·맥박·반사·근긴장·호흡 (0~2점).</div>';
    } else if (a.sub === 'a1') {
      h += sliderHTML('apg1', APG_MIN, APG_MAX, a.a1, '1분 APGAR 합계 슬라이더') +
        '<div class="nb-vticks"><span>0</span><span>5</span><span>10점</span></div>' +
        '<div class="nb-vitsub">슬라이더로 <b>1분 APGAR 합계</b>를 맞추세요 — 현재 <b id="nb-apg1cur">' + a.a1 + '점</b>.</div>';
    } else if (a.sub === 'a5') {
      h += sliderHTML('apg5', APG_MIN, APG_MAX, a.a5, '5분 APGAR 합계 슬라이더') +
        '<div class="nb-vticks"><span>0</span><span>7</span><span>10점</span></div>' +
        '<div class="nb-vitsub">슬라이더로 <b>5분 APGAR 합계</b>를 맞추세요 — 현재 <b id="nb-apg5cur">' + a.a5 + '점</b>.</div>';
    } else if (a.sub === 'cls') {
      h += '<div class="nb-vitsub">무대의 <b>판별 핫스팟</b>을 고르세요 — 7점 이상 정상 · 7점 미만 저APGAR(즉시 보고·응급 소생) · “10점만 정상” 은 함정!</div>';
    } else {
      h += '<div class="nb-vitsub">APGAR 판별 완료 — 7점 이상은 정상, 4~6점 중등도·3점 이하 심한 질식은 즉시 보고·응급 소생 준비.</div>';
    }
    if (apgarEvType() && apgarEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(apgarEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (apgarReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">외관(피부색)·맥박(심박 100 이상)·반사(자극에 울음·찡그림)·근긴장도(사지 굴곡)·호흡(울음·호흡수)을 각 0~2점으로 1분·5분에 사정합니다. 7점 이상 정상, 저APGAR(&lt;7점)는 즉시 담당·소아과·소생팀 보고·응급 소생 준비.</div></div>';
    if (a.sub === 'comp') {
      var cpos = { appearance: POS.apg1, pulse: POS.apg2, grimace: POS.apg3, activity: POS.apg4, respiration: POS.apg5 };
      APGAR_COMPS.forEach(function (o) {
        var pz = cpos[o[0]], on = !!a.comps[o[0]];
        h += dhot('nb-apg', o[0], pz.x, pz.y, bubInner(on ? '✓' : o[3], o[1], o[2]), 'nb-bub' + (on ? ' on' : ''), o[1] + ' — ' + o[2]);
      });
    } else if (a.sub === 'cls') {
      var clpos = { normal: POS.acNormal, low: POS.acLow, ten: POS.acTen };
      var ccorr = apgarCorrectCls();
      APG_CLS_OPTS.forEach(function (o) {
        var pz = clpos[o[0]], good = o[0] === ccorr, chosen = a.cls === o[0];
        var cls = 'nb-bub' + (good ? '' : ' nb-bub-bad') + (chosen && a.clsOk ? ' on' : '') + (chosen && !a.clsOk ? ' bad' : '');
        h += dhot('nb-apg-cls', o[0], pz.x, pz.y, bubInner(good ? (a.clsOk ? '✓' : o[3]) : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (apgarEvType() && apgarEvRevealed() && !a.evOk) {
      h += evHotHTML('nb-apg-ev', apgarEvOpts(), apgarEvGood(), a.ev, a.evOk, evPos());
    }
    return h;
  }

  /* ── 5/11 활력징후(액와 체온·심박수·호흡수·SpO₂·피부색·근긴장도) ── */
  function overlayVitals() {
    var v = S.vitals, h = '';
    var st = (v.tempOk ? '✓' : '○') + '체온 ' + (v.hrOk ? '✓' : '○') + '심박 ' + (v.rrOk ? '✓' : '○') + '호흡 ' + (v.spo2 ? '✓' : '○') + 'SpO₂ ' + (v.color ? '✓' : '○') + '피부색 ' + (v.tone ? '✓' : '○') + '근긴장' + (vitalsEvType() ? ' ' + (v.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-vtcard"><div class="t">🌡 활력징후 — 액와 체온·심박수·호흡수·SpO₂</div>' +
      '<div class="nb-wdisp"><small>V/S</small><b id="nb-vsval">' + (v.tempOk ? (v.tempVal / 10).toFixed(1) + '℃' : '—') + ' · ' + (v.hrOk ? v.hrVal + '' : '—') + ' · ' + (v.rrOk ? v.rrVal + '' : '—') + '</b><span>BT · HR · RR' + (v.spo2 ? ' · SpO₂ ' + S.spo2 + '%' : '') + '</span></div>';
    if (!v.therm) h += '<div class="nb-vitsub">[액와 체온계] 아이템을 <b>겨드랑이</b> 구역으로 끌어다 대세요.</div>';
    else if (!v.tempDone) h += holdBtnHTML('temp', '액와 체온 유지', '꾹 누르고 있어야 측정돼요', v.tempHold / HOLD_DUR, 'temp');
    else if (!v.tempOk) h += sliderHTML('temp', TEMP_MIN, TEMP_MAX, v.tempVal, '액와 체온 슬라이더') +
      '<div class="nb-vticks"><span>35.0</span><span>36.5</span><span>37.5</span><span>38.5℃</span></div>' +
      '<div class="nb-vitsub">슬라이더로 액와 체온을 맞추세요 — 현재 <b id="nb-tempcur">' + (v.tempVal / 10).toFixed(1) + '℃</b>.</div>';
    else if (!v.steth) h += '<div class="nb-vitsub">액와 체온 <b>' + (v.tempVal / 10).toFixed(1) + '℃</b> ✓ — [소아용 청진기]를 <b>심장(좌측 흉부)</b> 구역으로 끌어다 대세요.</div>';
    else if (!v.hrDone) h += holdBtnHTML('hr', '1분간 심박 청진', '꾹 누르고 있어야 심박수를 셉니다', v.hrHold / HOLD_DUR, 'hr');
    else if (!v.hrOk) h += sliderHTML('hr', HR_MIN, HR_MAX, v.hrVal, '심박수 슬라이더') +
      '<div class="nb-vticks"><span>80</span><span>110</span><span>160</span><span>200회/분</span></div>' +
      '<div class="nb-vitsub">슬라이더로 청진한 심박수를 맞추세요 — 현재 <b id="nb-hrcur">' + v.hrVal + '회/분</b>.</div>';
    else if (!v.rrObs) h += '<div class="nb-vitsub">심박수 <b>' + v.hrVal + '회/분</b> ✓ — 무대의 <b>[호흡수 1분간 관찰]</b> 핫스팟을 누르세요.</div>';
    else if (!v.rrOk) h += sliderHTML('rr', RR_MIN, RR_MAX, v.rrVal, '호흡수 슬라이더') +
      '<div class="nb-vticks"><span>20</span><span>30</span><span>60</span><span>100회/분</span></div>' +
      '<div class="nb-vitsub">슬라이더로 1분간 센 호흡수를 맞추세요 — 현재 <b id="nb-rrcur">' + v.rrVal + '회/분</b>.</div>';
    else if (!v.spo2) h += '<div class="nb-vitsub">호흡수 <b>' + v.rrVal + '회/분</b> ✓ — [SpO₂ 센서]를 <b>발</b> 구역으로 끌어다 대세요.</div>';
    else h += '<div class="nb-vitsub">활력징후 측정 완료 — 무대의 <b>[피부색·청색증 사정]</b>·<b>[근긴장도·활동성 사정]</b> 핫스팟을 누르세요.</div>';
    if (vitalsEvType() && vitalsEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(vitalsEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (vitalsReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">정상 — 액와 체온 36.5~37.5℃ · 심박수 110~160회/분 · 호흡수 30~60회/분 · SpO₂ · 피부색(청색증)·근긴장도·활동성. 저체온·빈호흡(60회/분 초과)·늑간 함몰·청색증 시 기도 확보·산소·보온 후 즉시 보고합니다.</div></div>';
    if (!v.therm) {
      h += dzone(POS.axillaZone.x, POS.axillaZone.y, POS.axillaZone.rx, POS.axillaZone.ry, '겨드랑이', 'nb-zone-axilla');
      h += ditem('data-drag', 'thermo', POS.thermoItem.x, POS.thermoItem.y, ic('thermo'), '액와 체온계', 'nb-di-thermo');
    } else { h += placedMark(POS.axillaZone.x, POS.axillaZone.y, 'thermo'); }
    if (v.tempOk && !v.steth) {
      h += dzone(POS.chestZone.x, POS.chestZone.y, POS.chestZone.rx, POS.chestZone.ry, '좌측 흉부', 'nb-zone-chest');
      h += ditem('data-drag', 'steth', POS.stethItem.x, POS.stethItem.y, ic('steth'), '소아용 청진기', 'nb-di-steth');
    } else if (v.steth) { h += placedMark(POS.chestZone.x, POS.chestZone.y, 'steth'); }
    if (v.rrOk && !v.spo2) {
      h += dzone(POS.footZone.x, POS.footZone.y, POS.footZone.rx, POS.footZone.ry, '발', 'nb-zone-foot');
      h += ditem('data-drag', 'spo2', POS.spo2Item.x, POS.spo2Item.y, ic('spo2'), 'SpO₂ 센서', 'nb-di-spo2');
    } else if (v.spo2) { h += placedMark(POS.footZone.x, POS.footZone.y, 'spo2'); }
    if (v.therm && !v.tempOk) {
      h += dhot('nb-vt-trap', 'oral', POS.trapTemp.x, POS.trapTemp.y, bubInner('🚫', '구강·직장 체온', '구강·직장·귀 체온 측정 — 함정 −2 (신생아는 액와 체온)'), 'nb-bub nb-bub-bad' + (v.trap ? ' bad' : ''), '구강·직장·귀 체온계로 측정 — 함정');
    }
    if (!v.rrObs)
      h += dhot('nb-vt', 'rr', POS.obsRr.x, POS.obsRr.y, bubInner('🫁', '호흡수 관찰', '호흡수 1분간 관찰 — 흉부 상승·늑간 함몰·콧날개 벌림'), 'nb-bub', '호흡수를 1분간 관찰하고 늑간·흉골 함몰, 콧날개 벌림을 확인');
    else h += placedMark(POS.obsRr.x, POS.obsRr.y, 'timer');
    if (v.rrOk && !v.color)
      h += dhot('nb-vt', 'color', POS.colorHot.x, POS.colorHot.y, bubInner('🎨', '피부색·청색증', '피부색 사정 — 중심 청색증·말초 청색증·창백'), 'nb-bub', '피부색과 청색증을 사정');
    else if (v.color) h += placedMark(POS.colorHot.x, POS.colorHot.y, 'draftchk');
    if (v.color && !v.tone)
      h += dhot('nb-vt', 'tone', POS.toneHot.x, POS.toneHot.y, bubInner('💪', '근긴장·활동', '근긴장도·활동성 사정 — 사지 굴곡·움직임·울음'), 'nb-bub', '근긴장도와 활동성을 사정');
    else if (v.tone) h += placedMark(POS.toneHot.x, POS.toneHot.y, 'draftchk');
    if (vitalsEvType() && vitalsEvRevealed() && !v.evOk) {
      h += evHotHTML('nb-vt-ev', vitalsEvOpts(), vitalsEvGood(), v.ev, v.evOk, evPos());
    }
    return h;
  }

  /* ── 6/11 신체 계측(체중·신장·두위·흉위) ── */
  function overlayMeasure() {
    var m = S.measure, h = '';
    var st = (m.wtOk ? '✓' : '○') + '체중 ' + (m.lenOk ? '✓' : '○') + '신장 ' + (m.headOk ? '✓' : '○') + '두위 ' + (m.chestOk ? '✓' : '○') + '흉위 ' + (m.clsOk ? '✓' : '○') + '감별' + (measureEvType() ? ' ' + (m.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-mscard"><div class="t">📏 신체 계측 — 체중·신장·두위·흉위</div>' +
      '<div class="nb-wdisp"><small>계측</small><b id="nb-msval">' + (m.wtOk ? (m.wt / 100).toFixed(1) + 'kg' : '—') + ' · ' + (m.lenOk ? m.len + 'cm' : '—') + ' · ' + (m.headOk ? m.head + '' : '—') + ' · ' + (m.chestOk ? m.chest + '' : '—') + '</b><span>체중 · 신장 · 두위 · 흉위</span></div>';
    if (!m.weigh) h += '<div class="nb-vitsub">[신생아 체중계] 아이템을 무대의 <b>계측 구역</b>으로 끌어다 아기를 안전하게 눕히세요.</div>';
    else if (m.sub === 'wt') h += sliderHTML('wt', WT_MIN, WT_MAX, m.wt, '체중 슬라이더') +
      '<div class="nb-vticks"><span>1.0</span><span>2.5</span><span>4.0</span><span>5.0kg</span></div>' +
      '<div class="nb-vitsub">슬라이더로 <b>체중</b>을 맞추세요 — 현재 <b id="nb-wtcur">' + (m.wt / 100).toFixed(2) + 'kg</b>.</div>';
    else if (m.sub === 'scrub') h += '<div class="nb-vitsub">체중 <b>' + (m.wt / 100).toFixed(1) + 'kg</b> ✓ — 무대의 구역 안을 문질러 <b>줄자로 신장·두위·흉위</b>를 재세요.</div>';
    else if (m.sub === 'len') h += sliderHTML('len', LEN_MIN, LEN_MAX, m.len, '신장 슬라이더') +
      '<div class="nb-vticks"><span>35</span><span>45</span><span>60cm</span></div>' +
      '<div class="nb-vitsub">슬라이더로 <b>신장(머리→발뒤꿈치)</b>을 맞추세요 — 현재 <b id="nb-lencur">' + m.len + 'cm</b>.</div>';
    else if (m.sub === 'head') h += sliderHTML('head', HEAD_MIN, HEAD_MAX, m.head, '두위 슬라이더') +
      '<div class="nb-vticks"><span>25</span><span>34</span><span>42cm</span></div>' +
      '<div class="nb-vitsub">슬라이더로 <b>두위(눈썹 위·뒤통수 가장 넓은 부위)</b>를 맞추세요 — 현재 <b id="nb-headcur">' + m.head + 'cm</b>.</div>';
    else if (m.sub === 'chest') h += sliderHTML('chest', CHEST_MIN, CHEST_MAX, m.chest, '흉위 슬라이더') +
      '<div class="nb-vticks"><span>25</span><span>32</span><span>42cm</span></div>' +
      '<div class="nb-vitsub">슬라이더로 <b>흉위(젖꼭지 높이)</b>를 맞추세요 — 현재 <b id="nb-chestcur">' + m.chest + 'cm</b>.</div>';
    else if (m.sub === 'cls') h += '<div class="nb-vitsub">무대의 <b>감별 핫스팟</b>을 고르세요 — 정상 · 저출생체중(2.5kg 미만) · 거대아(4.0kg 초과) · 두위/흉위 비율 이상.</div>';
    else h += '<div class="nb-vitsub">계측·감별 완료 — 두위는 흉위보다 1~2cm 큰 것이 정상입니다.</div>';
    if (measureEvType() && measureEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(measureEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (measureReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">출생 체중 2.5~4.0kg 정상 · 2.5kg 미만 저출생체중아(보온·수유 강화·혈당 관찰·보고) · 4.0kg 초과 거대아(저혈당·분만손상 관찰·보고) · 두위는 흉위보다 1~2cm 큰 것이 정상, 3cm 이상 차이·역전 시 수두증·소두증 의심 보고.</div></div>';
    if (!m.weigh) {
      h += dzone(POS.measDropZone.x, POS.measDropZone.y, POS.measDropZone.rx, POS.measDropZone.ry, '체중계', 'nb-zone-meas');
      h += ditem('data-drag', 'scale', POS.scaleItem.x, POS.scaleItem.y, ic('scale'), '신생아 체중계', 'nb-di-scale');
    } else if (m.sub === 'scrub') {
      var pc = Math.round(clamp((m.scrub || 0) / 0.25, 0, 1) * 100);
      h += dscrub('meas', POS.measZone.x, POS.measZone.y, POS.measZone.rx, POS.measZone.ry, '<span id="nb-rubspan-meas">줄자로 신장·두위·흉위 재기 ' + pc + '%</span>', 'nb-zone-meas');
    } else if (m.weigh) {
      h += placedMark(POS.measDropZone.x, POS.measDropZone.y, 'scale');
    }
    if (m.sub === 'cls') {
      var mpos = { normal: POS.mNormal, lowbw: POS.mLow, bigbaby: POS.mBig, ratio: POS.mRatio };
      var mcorr = measureCorrect();
      MEASURE_OPTS.forEach(function (o) {
        var pz = mpos[o[0]], good = o[0] === mcorr, chosen = m.cls === o[0];
        var cls = 'nb-bub' + (good ? '' : ' nb-bub-bad') + (chosen && m.clsOk ? ' on' : '') + (chosen && !m.clsOk ? ' bad' : '');
        h += dhot('nb-ms-cls', o[0], pz.x, pz.y, bubInner(good ? (m.clsOk ? '✓' : o[3]) : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (measureEvType() && measureEvRevealed() && !m.evOk) {
      h += evHotHTML('nb-ms-ev', measureEvOpts(), measureEvGood(), m.ev, m.evOk, evPos());
    }
    return h;
  }

  /* ── 7/11 제대 관리 ── */
  function overlayCord() {
    var c = S.cord, h = '';
    var st = (c.vessels ? '✓' : '○') + '혈관 ' + (c.clamp ? '✓' : '○') + '클램프 ' + (c.sign ? '✓' : '○') + '징후사정 ' + (c.cleaned ? '✓' : '○') + '청결 ' + (c.dry ? '✓' : '○') + '건조(기저귀)' + (cordEvType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-cdcard"><div class="t">🪢 제대 관리 — 혈관·클램프·감염 징후·청결·건조</div>' +
      '<div class="nb-vitsub">[혈관 수 확인] · [클램프 상태 확인] · [출혈·감염 징후 사정] → 구역 안 문지르기(멸균 소독솜·생리식염수로 청결) → [기저귀]→제대 아래로 접기.</div>';
    if (cordEvType() && cordEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(cordEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (cordReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">제대 잔단: 동맥 2개·정맥 1개(백색 젤리 모양) · 클램프는 임의로 세게 조이지 않습니다 · 출혈·발적·부종·악취·삼출물(감염 징후) 확인·보고 · 멸균 소독솜과 생리식염수로 닦아 청결·건조 유지 · 알코올·연고 임의 도포 주의 · 기저귀는 제대 아래로 접어 통풍.</div></div>';
    if (!c.vessels) h += dhot('nb-cord', 'vessels', POS.cordVessels.x, POS.cordVessels.y, bubInner('🩸', '혈관 수', '혈관 수 확인 — 동맥 2개 · 정맥 1개'), 'nb-bub', '제대 잔단의 혈관 수(동맥 2개·정맥 1개) 확인');
    else h += placedMark(POS.cordVessels.x, POS.cordVessels.y, 'draftchk');
    if (!c.clamp) h += dhot('nb-cord', 'clamp', POS.cordClamp.x, POS.cordClamp.y, bubInner('📎', '클램프', '클램프 상태 확인 — 단단히 고정(느슨하면 보고)'), 'nb-bub', '제대 클램프 고정 상태 확인');
    else h += placedMark(POS.cordClamp.x, POS.cordClamp.y, 'draftchk');
    if (!c.sign) h += dhot('nb-cord', 'sign', POS.cordSign.x, POS.cordSign.y, bubInner('🔍', '감염 징후', '출혈·발적·부종·악취·삼출 사정'), 'nb-bub', '출혈·발적·부종·악취·삼출물(감염 징후) 사정');
    else h += placedMark(POS.cordSign.x, POS.cordSign.y, 'draftchk');
    h += dhot('nb-cord-trap', 'water', POS.cordWater.x, POS.cordWater.y, bubInner('🚫', '물에 담그기', '배꼽을 물에 담가 씻기 — 함정 −2 (건조 유지가 원칙)'), 'nb-bub nb-bub-bad' + (c.trapWater ? ' bad' : ''), '배꼽을 물에 담가 씻기 — 함정');
    h += dhot('nb-cord-trap', 'tight', POS.cordTight.x, POS.cordTight.y, bubInner('🚫', '클램프 세게', '클램프를 더 세게 조임 — 함정 −2 (상처·출혈 위험)'), 'nb-bub nb-bub-bad' + (c.trapTight ? ' bad' : ''), '클램프를 더 세게 조이기 — 함정');
    if (c.sign && !c.cleaned) {
      var pc = Math.round(clamp((c.clean || 0) / 0.25, 0, 1) * 100);
      h += dscrub('cord', POS.cordZone.x, POS.cordZone.y, POS.cordZone.rx, POS.cordZone.ry, '<span id="nb-rubspan-cord">제대 주변 청결 — 문지르기 ' + pc + '%</span>', 'nb-zone-cord');
    } else if (c.cleaned && !c.dry) {
      h += dzone(POS.diaperZone.x, POS.diaperZone.y, POS.diaperZone.rx, POS.diaperZone.ry, '기저귀 접기', 'nb-zone-diaper');
      h += ditem('data-drag', 'diaper', POS.diaperItem.x, POS.diaperItem.y, ic('diaper'), '기저귀', 'nb-di-diaper');
    } else if (c.cleaned && c.dry) {
      h += placedMark(POS.diaperZone.x, POS.diaperZone.y, 'diaper');
    }
    if (cordEvType() && cordEvRevealed() && !c.evOk) {
      h += evHotHTML('nb-cord-ev', cordEvOpts(), cordEvGood(), c.ev, c.evOk, evPos());
    }
    return h;
  }

  /* ── 8/11 예방 처치(안연고·비타민 K·식별 팔찌·보안 태그·발도장) ── */
  function overlayPrevent() {
    var p = S.prevent, h = '';
    var st = (p.eye ? '✓' : '○') + '안연고 ' + (p.vitk ? '✓' : '○') + '비타민K ' + (p.band ? '✓' : '○') + '팔찌 ' + (p.tag ? '✓' : '○') + '보안태그 ' + (p.foot ? '✓' : '○') + '발도장';
    h += '<div class="nb-card nb-icard" id="nb-pvcard"><div class="t">💉 예방 처치 — 안연고·비타민 K·식별 팔찌·발도장</div>' +
      '<div class="nb-vitsub">[처방 안연고]→양쪽 눈 구역 · [비타민 K 1mg]→대퇴부 외측광근 구역 · [식별 팔찌 재확인] · [보안 태그·고정] · [발도장 채취·대조].</div>' +
      '<div class="nb-brph' + (preventReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">처방 안연고(에리스로마이신)는 양쪽 아래 눈꺼풀 결막낭에 안쪽→가쪽으로, 튜브 끝이 눈에 닿지 않게 적용합니다 · 비타민 K 1mg(26~27G)은 대퇴부 외측광근에 근주하며 둔부(좌골신경 손상)·삼각근·복부는 금기입니다 · 팔찌·보안 태그가 단단히 고정되었는지 확인하고 발도장을 어머니 기록과 대조합니다.</div></div>';
    if (!p.eye) {
      h += dzone(POS.eyeZone.x, POS.eyeZone.y, POS.eyeZone.rx, POS.eyeZone.ry, '양쪽 눈', 'nb-zone-eye');
      h += ditem('data-drag', 'eye', POS.eyeItem.x, POS.eyeItem.y, ic('ointment'), '처방 안연고', 'nb-di-eye');
    } else h += placedMark(POS.eyeZone.x, POS.eyeZone.y, 'ointment');
    if (!p.vitk) {
      h += dzone(POS.vitkZone.x, POS.vitkZone.y, POS.vitkZone.rx, POS.vitkZone.ry, '대퇴 외측광근', 'nb-zone-vitk');
      h += ditem('data-drag', 'vitk', POS.vitkItem.x, POS.vitkItem.y, ic('vitk'), '비타민 K 1mg', 'nb-di-vitk');
    } else h += placedMark(POS.vitkZone.x, POS.vitkZone.y, 'vitk');
    h += dhot('nb-pv-trap', 'gluteal', POS.pvGluteal.x, POS.pvGluteal.y, bubInner('🚫', '둔부 근주', '둔부(엉덩이) 근주 — 함정 −2 (좌골신경 손상 금기)'), 'nb-bub nb-bub-bad' + (p.trapGluteal ? ' bad' : ''), '둔부에 근주 — 함정');
    h += dhot('nb-pv-trap', 'deltoid', POS.pvDeltoid.x, POS.pvDeltoid.y, bubInner('🚫', '삼각근 근주', '상완 삼각근 근주 — 함정 −2 (신생아 근육량 부족)'), 'nb-bub nb-bub-bad' + (p.trapDeltoid ? ' bad' : ''), '상완 삼각근에 근주 — 함정');
    h += dhot('nb-pv-trap', 'abdomen', POS.pvAbdomen.x, POS.pvAbdomen.y, bubInner('🚫', '복부 피하', '복부 피하주사 — 함정 −2 (근주 부위·경로 오류)'), 'nb-bub nb-bub-bad' + (p.trapAbdomen ? ' bad' : ''), '복부에 피하주사 — 함정');
    if (!p.band) h += dhot('nb-pv', 'band', POS.pvBand.x, POS.pvBand.y, bubInner('🏷', '식별 팔찌', '식별 팔찌 재확인 — 엄마↔아기 대조 일치'), 'nb-bub', '신생아 식별 팔찌를 어머니 팔찌·기록과 다시 대조');
    else h += placedMark(POS.pvBand.x, POS.pvBand.y, 'band');
    if (!p.tag) h += dhot('nb-pv', 'tag', POS.pvTag.x, POS.pvTag.y, bubInner('🔒', '보안 태그', '보안 태그·팔찌 고정 — 헐거움·조임 확인'), 'nb-bub', '팔찌·보안 태그가 단단히 고정되었는지 확인');
    else h += placedMark(POS.pvTag.x, POS.pvTag.y, 'draftchk');
    if (!p.foot) h += dhot('nb-pv', 'foot', POS.pvFoot.x, POS.pvFoot.y, bubInner('👣', '발도장', '발도장 채취·어머니 기록과 대조'), 'nb-bub', '발도장을 채취해 어머니 기록과 대조');
    else h += placedMark(POS.pvFoot.x, POS.pvFoot.y, 'record');
    return h;
  }

  /* ── 9/11 조기 수유·배설·황달·저혈당·발뒤꿈치 채혈 ── */
  function overlayObserve() {
    var o = S.observe, h = '';
    var st = (o.feed ? '✓' : '○') + '수유 ' + (o.stool ? '✓' : '○') + '배설 ' + (o.jaundice ? '✓' : '○') + '황달 ' + (o.safety ? '✓' : '○') + '안전 ' + (o.heel ? '✓' : '○') + '채혈 ' + (o.gluOk ? '✓' : '○') + '혈당' + (observeEvType() ? ' ' + (o.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-obcard"><div class="t">👶 조기 수유·배설·황달·저혈당·발뒤꿈치 채혈</div>' +
      '<div class="nb-wdisp"><small>혈당</small><b id="nb-gluv">' + (o.gluOk ? o.gluVal + ' mg/dL' : '—') + '</b><span>' + (o.gluOk ? (o.gluVal < 40 ? '⚠ 40 미만 — 저혈당!' : '정상 40 이상') : '발뒤꿈치 가쪽 채혈 후 측정') + '</span></div>';
    if (o.heel && !o.gluOk) h += sliderHTML('glu', GLU_MIN, GLU_MAX, o.gluVal, '혈당 슬라이더') +
      '<div class="nb-vticks"><span>20</span><span>40</span><span>60</span><span>120mg/dL</span></div>' +
      '<div class="nb-vitsub">슬라이더로 혈당계에 표시된 혈당을 맞추세요 — 현재 <b id="nb-glucur">' + o.gluVal + ' mg/dL</b>.</div>';
    else h += '<div class="nb-vitsub">[조기 수유·피부 대 피부 접촉] · [첫 태변·첫 소변 확인] · [황달 범위 사정] · [감염 예방·팔찌/보안 태그] → [채혈침]→발뒤꿈치 가쪽(외측) → 혈당 슬라이더.</div>';
    if (observeEvType() && observeEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(observeEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (observeReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">조기 수유(생후 30분~1시간 이내)·피부 대 피부 접촉(캥거루 케어) 권장 · 첫 태변 24~48시간·첫 소변 24시간 이내 · 황달 범위(머리→가슴→배→사지), 생후 24시간 이내 황달·진행·수유 저하 시 즉시 보고 · 발뒤꿈치 가쪽(외측) 채혈 — 엄지발가락 끝·발바닥 중앙·내측은 골막·신경 손상 위험으로 금지 · 혈당 &lt;40mg/dL는 저혈당으로 즉시 보고·수유·포도당 처방 준비.</div></div>';
    if (!o.feed) h += dhot('nb-ob', 'feed', POS.obFeed.x, POS.obFeed.y, bubInner('🍼', '조기 수유', '조기 수유·피부 대 피부 접촉 — 수유·구토·흡인·트림 관찰'), 'nb-bub', '조기 수유와 피부 대 피부 접촉을 권장하고 수유·구토·흡인·트림 관찰');
    else h += placedMark(POS.obFeed.x, POS.obFeed.y, 'draftchk');
    if (!o.stool) h += dhot('nb-ob', 'stool', POS.obStool.x, POS.obStool.y, bubInner('🚼', '태변·소변', '첫 태변(24~48h)·첫 소변(24h 이내) 확인'), 'nb-bub', '첫 태변과 첫 소변의 양·색·횟수 확인');
    else h += placedMark(POS.obStool.x, POS.obStool.y, 'draftchk');
    if (!o.jaundice) h += dhot('nb-ob', 'jaundice', POS.obJaundice.x, POS.obJaundice.y, bubInner('🟡', '황달 범위', '황달 범위 사정 — 머리→가슴→배→사지'), 'nb-bub', '피부·공막의 황달 범위 사정');
    else h += placedMark(POS.obJaundice.x, POS.obJaundice.y, 'draftchk');
    if (!o.safety) h += dhot('nb-ob', 'safety', POS.obSafety.x, POS.obSafety.y, bubInner('🧼', '감염 예방', '손위생·기구 멸균·팔찌/보안 태그 고정 확인'), 'nb-bub', '손위생·장갑·기구 멸균 등 감염 예방 수칙과 팔찌·보안 태그 고정 확인');
    else h += placedMark(POS.obSafety.x, POS.obSafety.y, 'draftchk');
    h += dhot('nb-ob-trap', 'toe', POS.obToe.x, POS.obToe.y, bubInner('🚫', '엄지발가락·중앙', '엄지발가락 끝·발뒤꿈치 중앙 채혈 — 함정 −2 (골수염·신경 손상)'), 'nb-bub nb-bub-bad' + (o.trapToe ? ' bad' : ''), '엄지발가락 끝으로 채혈 — 함정');
    h += dhot('nb-ob-trap', 'medial', POS.obMedial.x, POS.obMedial.y, bubInner('🚫', '발바닥 내측', '발바닥 안쪽(내측) 채혈 — 함정 −2 (내측 신경 위험)'), 'nb-bub nb-bub-bad' + (o.trapMedial ? ' bad' : ''), '발바닥 안쪽으로 채혈 — 함정');
    if (!o.heel) {
      h += dzone(POS.heelZone.x, POS.heelZone.y, POS.heelZone.rx, POS.heelZone.ry, '발뒤꿈치 가쪽', 'nb-zone-heel');
      h += ditem('data-drag', 'lancet', POS.lancetItem.x, POS.lancetItem.y, ic('lancet'), '채혈침', 'nb-di-lancet');
    } else h += placedMark(POS.heelZone.x, POS.heelZone.y, 'lancet');
    if (observeEvType() && observeEvRevealed() && !o.evOk) {
      h += evHotHTML('nb-ob-ev', observeEvOpts(), observeEvGood(), o.ev, o.evOk, evPos());
    }
    return h;
  }

  /* ── 10/11 포대기·앙와위 안정·보호자 교육·마무리 손위생 ── */
  function overlayFinish() {
    var f = S.finish, h = '';
    var st = (f.swaddle ? '✓' : '○') + '포대기 ' + (f.supine ? '✓' : '○') + '앙와위 ' + (f.edu1 ? '✓' : '○') + '교육1 ' + (f.edu2 ? '✓' : '○') + '교육2 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생' + (finishEvType() ? ' ' + (f.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="nb-card nb-icard" id="nb-fncard"><div class="t">🛏 포대기·앙와위 안정·보호자 교육·마무리 손위생</div>' +
      '<div class="nb-vitsub">[포대기]→아기 구역 → [앙와위(똑바로 눕히기 — SIDS 예방)] → [보호자 교육 — 체온·수유·제대·배설] → [보호자 교육 — 위험 신호] → 마무리 손위생(6단계).</div>' +
      '<button type="button" class="nb-cta nb-cardbtn' + (S.hygList.fin.count > 0 ? ' done' : '') + '" data-act="nb-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>';
    if (finishEvType() && finishEvRevealed()) {
      h += '<div class="nb-vitsub nb-warnline"><b>⚠ ' + esc(finishEvTitle()) + '</b></div>';
    }
    h += '<div class="nb-brph' + (finishReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="nb-note">신생아는 포대기로 안전하게 감싸 <b>앙와위(똑바로 눕히기 — SIDS 예방)</b>로 눕힙니다(엎드려·옆으로 재우기 금지) · 보호자에게 체온 유지·수유(조기 수유·수유 후 트림)·배변/배뇨·제대 관리(청결·건조, 기저귀 제대 아래로)·위험 신호(체온 저하·호흡곤란·청색증·축 처짐·수유 거부·경련·제대 감염 징후) 시 즉시 보고를 교육합니다 · 마무리 손위생 6단계.</div></div>';
    if (!f.swaddle) {
      h += dzone(POS.swaddleZone.x, POS.swaddleZone.y, POS.swaddleZone.rx, POS.swaddleZone.ry, '포대기로 감싸기', 'nb-zone-swaddle');
      h += ditem('data-drag', 'swaddle', POS.swaddleItem.x, POS.swaddleItem.y, ic('swaddle'), '포대기', 'nb-di-swaddle');
    } else h += placedMark(POS.swaddleZone.x, POS.swaddleZone.y, 'swaddle');
    if (!f.supine) h += dhot('nb-fin', 'supine', POS.fiSupine.x, POS.fiSupine.y, bubInner('🛏', '앙와위', '앙와위(똑바로 눕히기) — SIDS 예방'), 'nb-bub', '앙와위(똑바로 눕히기)로 눕히기');
    else h += placedMark(POS.fiSupine.x, POS.fiSupine.y, 'leftlie');
    if (!f.edu1) h += dhot('nb-fin', 'edu1', POS.fiEdu1.x, POS.fiEdu1.y, bubInner('📢', '돌봄 교육', '체온 유지·수유(트림)·제대 관리(청결·건조)·배변/배뇨'), 'nb-bub', '보호자에게 체온 유지·수유·배변/배뇨·제대 관리 교육');
    else h += placedMark(POS.fiEdu1.x, POS.fiEdu1.y, 'draftchk');
    if (!f.edu2) h += dhot('nb-fin', 'edu2', POS.fiEdu2.x, POS.fiEdu2.y, bubInner('⚠', '위험신호 교육', '황달·저체온·호흡곤란·청색증·축 처짐·수유 거부·경련·제대 감염 → 즉시 보고'), 'nb-bub', '황달·위험 신호 시 즉시 보고하도록 교육');
    else h += placedMark(POS.fiEdu2.x, POS.fiEdu2.y, 'phone');
    h += dhot('nb-fin-trap', 'prone', POS.fiProne.x, POS.fiProne.y, bubInner('🚫', '엎드려 재우기', '옆으로·엎드려 재우기 — 함정 −2 (SIDS 위험)'), 'nb-bub nb-bub-bad' + (f.trapProne ? ' bad' : ''), '옆으로·엎드려 재우기 — 함정');
    h += dhot('nb-fin-trap', 'bundle', POS.fiBundle.x, POS.fiBundle.y, bubInner('🚫', '베개·과잉포대', '베개·두꺼운 담요·배 조이기 — 함정 −2 (질식·저체온 위험)'), 'nb-bub nb-bub-bad' + (f.trapBundle ? ' bad' : ''), '베개·두꺼운 담요로 덮거나 배를 조이기 — 함정');
    if (finishEvType() && finishEvRevealed() && !f.evOk) {
      h += evHotHTML('nb-fin-ev', finishEvOpts(), finishEvGood(), f.ev, f.evOk, evPos());
    }
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="nb-card nb-icard nb-recstep" id="nb-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="nb-vitsub">출생 정보·APGAR 1/5분·활력징후·신체 계측·제대 상태·예방 처치·ID 대조·수유/배설/황달·이상 소견 보고 여부·보호자 반응을 기록하세요.</div>' +
      '<button type="button" class="nb-cta nb-cardbtn" data-act="nb-open-record">간호기록지 작성 →</button></div>';
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.54.1 — 슬라이더(APGAR·액와 체온·심박수·호흡수·체중/신장/두위/흉위·혈당) · 홀드(체온 유지·1분 심박 청진) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('nb-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = clamp((cx - r.left) / r.width, 0, 1);
    var kn = document.getElementById('nb-' + kind + 'knob'); if (kn) kn.style.left = (f * 100).toFixed(1) + '%';
    var fl = document.getElementById('nb-' + kind + 'fill'); if (fl) fl.style.width = (f * 100).toFixed(1) + '%';
    if (kind === 'apg1') {
      var v1 = Math.round(APG_MIN + f * (APG_MAX - APG_MIN));
      S.apgar.a1 = v1; S.apgar.a1Set = true;
      var e1 = document.getElementById('nb-apg1cur'); if (e1) e1.textContent = v1 + '점';
    } else if (kind === 'apg5') {
      var v2 = Math.round(APG_MIN + f * (APG_MAX - APG_MIN));
      S.apgar.a5 = v2; S.apgar.a5Set = true;
      var e2 = document.getElementById('nb-apg5cur'); if (e2) e2.textContent = v2 + '점';
    } else if (kind === 'temp') {
      var v3 = Math.round(TEMP_MIN + f * (TEMP_MAX - TEMP_MIN));
      S.vitals.tempVal = v3; S.vitals.tempSet = true;
      var e3 = document.getElementById('nb-tempcur'); if (e3) e3.textContent = (v3 / 10).toFixed(1) + '℃';
    } else if (kind === 'hr') {
      var v4 = Math.round(HR_MIN + f * (HR_MAX - HR_MIN));
      S.vitals.hrVal = v4; S.vitals.hrSet = true;
      var e4 = document.getElementById('nb-hrcur'); if (e4) e4.textContent = v4 + '회/분';
    } else if (kind === 'rr') {
      var v5 = Math.round(RR_MIN + f * (RR_MAX - RR_MIN));
      S.vitals.rrVal = v5; S.vitals.rrSet = true;
      var e5 = document.getElementById('nb-rrcur'); if (e5) e5.textContent = v5 + '회/분';
    } else if (kind === 'wt') {
      var v6 = Math.round(WT_MIN + f * (WT_MAX - WT_MIN));
      S.measure.wt = v6; S.measure.wtSet = true;
      var e6 = document.getElementById('nb-wtcur'); if (e6) e6.textContent = (v6 / 100).toFixed(2) + 'kg';
    } else if (kind === 'len') {
      var v7 = Math.round(LEN_MIN + f * (LEN_MAX - LEN_MIN));
      S.measure.len = v7; S.measure.lenSet = true;
      var e7 = document.getElementById('nb-lencur'); if (e7) e7.textContent = v7 + 'cm';
    } else if (kind === 'head') {
      var v8 = Math.round(HEAD_MIN + f * (HEAD_MAX - HEAD_MIN));
      S.measure.head = v8; S.measure.headSet = true;
      var e8 = document.getElementById('nb-headcur'); if (e8) e8.textContent = v8 + 'cm';
    } else if (kind === 'chest') {
      var v9 = Math.round(CHEST_MIN + f * (CHEST_MAX - CHEST_MIN));
      S.measure.chest = v9; S.measure.chestSet = true;
      var e9 = document.getElementById('nb-chestcur'); if (e9) e9.textContent = v9 + 'cm';
    } else if (kind === 'glu') {
      var v10 = Math.round(GLU_MIN + f * (GLU_MAX - GLU_MIN));
      S.observe.gluVal = v10; S.observe.gluSet = true;
      var e10 = document.getElementById('nb-glucur'); if (e10) e10.textContent = v10 + ' mg/dL';
    }
  }
  function sliderCheck(kind) {
    if (!S) return;
    if (kind === 'apg1') {
      var a = S.apgar; if (!a.a1Set) return;
      var ok1 = Number(a.a1) === Number(S.apgar1);
      a.a1Ok = ok1;
      if (ok1) { fx('tap'); toast('1분 APGAR ' + a.a1 + '점 ✓ — 이제 5분 APGAR를 사정하세요', 'ok'); a.sub = 'a5'; }
      else { fx('warn'); toast('1분 APGAR 합계가 다릅니다 — 각 항목 점수를 다시 더해 보세요 (현재 ' + a.a1 + '점)', 'info'); }
    } else if (kind === 'apg5') {
      var a2 = S.apgar; if (!a2.a5Set) return;
      var ok2 = Number(a2.a5) === Number(S.apgar5);
      a2.a5Ok = ok2;
      if (ok2) { fx('tap'); toast('5분 APGAR ' + a2.a5 + '점 ✓ — 정상/저APGAR를 판별하세요', 'ok'); a2.sub = 'cls'; }
      else { fx('warn'); toast('5분 APGAR 합계가 다릅니다 — 다시 사정해 맞추세요 (현재 ' + a2.a5 + '점)', 'info'); }
    } else if (kind === 'temp') {
      var v = S.vitals; if (!v.tempSet) return;
      var ok3 = Math.abs(Number(v.tempVal) - Number(S.temp) * 10) <= TEMP_TOL;
      v.tempOk = ok3;
      if (ok3) { fx('tap'); toast('액와 체온 ' + (v.tempVal / 10).toFixed(1) + '℃ ✓ — 이제 소아용 청진기로 심박수를 청진하세요', 'ok'); }
      else { fx('warn'); toast('표시된 액와 체온과 다릅니다 — 슬라이더를 다시 맞추세요 (현재 ' + (v.tempVal / 10).toFixed(1) + '℃)', 'info'); }
    } else if (kind === 'hr') {
      var h = S.vitals; if (!h.hrSet) return;
      var ok4 = Math.abs(Number(h.hrVal) - Number(S.hr)) <= HR_TOL;
      h.hrOk = ok4;
      if (ok4) { fx('tap'); toast('심박수 ' + h.hrVal + '회/분 ✓ — 이제 호흡수를 1분간 관찰하세요', 'ok'); }
      else { fx('warn'); toast('청진한 심박수와 다릅니다 — 다시 세어 맞추세요 (현재 ' + h.hrVal + '회/분)', 'info'); }
    } else if (kind === 'rr') {
      var r2 = S.vitals; if (!r2.rrSet) return;
      var ok5 = Math.abs(Number(r2.rrVal) - Number(S.rr)) <= RR_TOL;
      r2.rrOk = ok5;
      if (ok5) { fx('tap'); toast('호흡수 ' + r2.rrVal + '회/분 ✓ — 이제 SpO₂ 센서를 발에 대세요', 'ok'); }
      else { fx('warn'); toast('관찰한 호흡수와 다릅니다 — 다시 세어 맞추세요 (현재 ' + r2.rrVal + '회/분)', 'info'); }
    } else if (kind === 'wt') {
      var m = S.measure; if (!m.wtSet) return;
      var ok6 = Math.abs(Number(m.wt) - Number(S.bw) * 100) <= WT_TOL;
      m.wtOk = ok6;
      if (ok6) { fx('tap'); toast('체중 ' + (m.wt / 100).toFixed(1) + 'kg ✓ — 이제 무대에서 줄자로 신장·두위·흉위를 재세요', 'ok'); m.sub = 'scrub'; }
      else { fx('warn'); toast('체중계 표시와 다릅니다 — 슬라이더를 다시 맞추세요 (현재 ' + (m.wt / 100).toFixed(2) + 'kg)', 'info'); }
    } else if (kind === 'len') {
      var m2 = S.measure; if (!m2.lenSet) return;
      var ok7 = Number(m2.len) === Number(S.len);
      m2.lenOk = ok7;
      if (ok7) { fx('tap'); toast('신장 ' + m2.len + 'cm ✓ — 이제 두위를 측정하세요', 'ok'); m2.sub = 'head'; }
      else { fx('warn'); toast('신장이 다릅니다 — 다시 측정해 맞추세요 (현재 ' + m2.len + 'cm)', 'info'); }
    } else if (kind === 'head') {
      var m3 = S.measure; if (!m3.headSet) return;
      var ok8 = Number(m3.head) === Number(S.head);
      m3.headOk = ok8;
      if (ok8) { fx('tap'); toast('두위 ' + m3.head + 'cm ✓ — 이제 흉위를 측정하세요', 'ok'); m3.sub = 'chest'; }
      else { fx('warn'); toast('두위가 다릅니다 — 다시 측정해 맞추세요 (현재 ' + m3.head + 'cm)', 'info'); }
    } else if (kind === 'chest') {
      var m4 = S.measure; if (!m4.chestSet) return;
      var ok9 = Number(m4.chest) === Number(S.chest);
      m4.chestOk = ok9;
      if (ok9) { fx('tap'); toast('흉위 ' + m4.chest + 'cm ✓ — 이제 계측 소견을 감별하세요', 'ok'); m4.sub = 'cls'; }
      else { fx('warn'); toast('흉위가 다릅니다 — 다시 측정해 맞추세요 (현재 ' + m4.chest + 'cm)', 'info'); }
    } else if (kind === 'glu') {
      var o = S.observe; if (!o.gluSet) return;
      var ok10 = Math.abs(Number(o.gluVal) - Number(S.glucose)) <= GLU_TOL;
      o.gluOk = ok10;
      if (ok10) { fx('tap'); toast('혈당 ' + o.gluVal + 'mg/dL ✓' + (o.gluVal < 40 ? ' — ⚠ 40 미만 저혈당!' : ' — 정상 범위(40 이상)'), o.gluVal < 40 ? 'warn' : 'ok'); }
      else { fx('warn'); toast('혈당계 표시와 다릅니다 — 슬라이더를 다시 맞추세요 (현재 ' + o.gluVal + 'mg/dL)', 'info'); }
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false;
    if (hk === 'temp' && S.vitals && !S.vitals.tempDone) { S.vitals.tempHold = 0; reset = true; if (!silent) toast('꾹 누르고 있어야 액와 체온이 측정돼요 — 1초 이상 유지', 'info'); }
    if (hk === 'hr' && S.vitals && !S.vitals.hrDone) { S.vitals.hrHold = 0; reset = true; if (!silent) toast('꾹 누르고 있어야 1분간 심박 청진이 진행돼요 — 1초 이상 유지', 'info'); }
    var hb = document.querySelector('.nb-holdbtn.holding'); if (hb) hb.classList.remove('holding');
    if (reset) { paintOverlay(); instRefresh(); }
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k, sid = STEPS[curStepIdx()].id;
    if (hk === 'temp') {
      if (sid !== 'vitals' || S.vitals.tempDone) { S.hold = null; return; }
      S.vitals.tempHold = Math.min(HOLD_DUR, (S.vitals.tempHold || 0) + dt);
      var b1 = document.getElementById('nb-hold-temp-bar'); if (b1) b1.style.width = Math.round(S.vitals.tempHold / HOLD_DUR * 100) + '%';
      if (S.vitals.tempHold >= HOLD_DUR) {
        S.hold = null; S.vitals.tempDone = true; fx('tap');
        toast('액와 체온 측정 완료 ✓ — 슬라이더로 표시된 체온을 맞추세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    } else if (hk === 'hr') {
      if (sid !== 'vitals' || S.vitals.hrDone) { S.hold = null; return; }
      S.vitals.hrHold = Math.min(HOLD_DUR, (S.vitals.hrHold || 0) + dt);
      var b2 = document.getElementById('nb-hold-hr-bar'); if (b2) b2.style.width = Math.round(S.vitals.hrHold / HOLD_DUR * 100) + '%';
      if (S.vitals.hrHold >= HOLD_DUR) {
        S.hold = null; S.vitals.hrDone = true; fx('tap');
        toast('1분간 심박 청진 완료 ✓ — 청진한 심박수를 슬라이더로 맞추세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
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
        '<div class="nb-hyg-frame" id="nb-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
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

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.emrOpen = false; S.complete = null;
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(28, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: '',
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
    if (S.done) return;
    if (t.closest && t.closest('.nb-tray-item')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.nb-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 문지름 구역 (보온·계측·제대) ── */
    var scz = t.closest && t.closest('.nb-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      var okScrub = (sk === 'warm' && S.warm.warmer && !S.warm.towel) || (sk === 'meas' && S.measure.sub === 'scrub') || (sk === 'cord' && S.cord.sign && !S.cord.cleaned);
      if (okScrub) {
        var uvS0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: sk, lu: uvS0 ? uvS0.u : null, lv: uvS0 ? uvS0.v : null };
        try { e.preventDefault(); } catch (erS) {}
      }
      return;
    }
    /* ── 홀드 버튼 (액와 체온 유지 · 1분간 심박 청진) ── */
    var hb = t.closest && t.closest('.nb-holdbtn, .nb-dhot[data-hold]');
    if (hb) {
      if (S.complete) return;
      S.hold = { k: hb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 슬라이더 (APGAR · 체온 · 심박수 · 호흡수 · 계측 · 혈당) ── */
    var slEl = t.closest && t.closest('.nb-vknob, .nb-vtrack');
    if (slEl) {
      var m0 = /^nb-([a-z0-9]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      var allow = false;
      if (kind === 'apg1') allow = id === 'apgar' && S.apgar.sub === 'a1' && !S.apgar.a1Ok;
      else if (kind === 'apg5') allow = id === 'apgar' && S.apgar.sub === 'a5' && !S.apgar.a5Ok;
      else if (kind === 'temp') allow = id === 'vitals' && S.vitals.tempDone && !S.vitals.tempOk;
      else if (kind === 'hr') allow = id === 'vitals' && S.vitals.hrDone && !S.vitals.hrOk;
      else if (kind === 'rr') allow = id === 'vitals' && S.vitals.rrObs && !S.vitals.rrOk;
      else if (kind === 'wt') allow = id === 'measure' && S.measure.weigh && S.measure.sub === 'wt' && !S.measure.wtOk;
      else if (kind === 'len') allow = id === 'measure' && S.measure.sub === 'len' && !S.measure.lenOk;
      else if (kind === 'head') allow = id === 'measure' && S.measure.sub === 'head' && !S.measure.headOk;
      else if (kind === 'chest') allow = id === 'measure' && S.measure.sub === 'chest' && !S.measure.chestOk;
      else if (kind === 'glu') allow = id === 'observe' && S.observe.heel && !S.observe.gluOk;
      if (allow) {
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN) {}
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
  function scrubMove(uv) {
    var d = S && S.drag; if (!d || d.kind == null) return;
    var kind = d.kind, need = 0.25, cur = 0, z = null;
    if (kind === 'warm') { if (S.warm.towel) return; z = POS.bodyZone; cur = S.warm.scrub || 0; }
    else if (kind === 'meas') { if (S.measure.sub !== 'scrub') return; z = POS.measZone; cur = S.measure.scrub || 0; }
    else if (kind === 'cord') { if (S.cord.cleaned) return; z = POS.cordZone; cur = S.cord.clean || 0; }
    if (!z) return;
    if (!inZone(uv.u, uv.v, z)) { d.lu = null; return; }
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dist = Math.hypot(uv.u - d.lu, uv.v - d.lv);
    d.lu = uv.u; d.lv = uv.v;
    if (dist < 0.002) return;
    cur = Math.min(need, cur + dist);
    var pc = Math.round(clamp(cur / need, 0, 1) * 100);
    var bar = document.getElementById('nb-rubspan-' + kind);
    if (kind === 'warm') {
      S.warm.scrub = cur;
      if (bar) bar.textContent = '마른 따뜻한 수건으로 양수·분비물 닦기 ' + pc + '%';
      if (cur >= need - 1e-6) {
        S.warm.towel = true; S.warm.scrub = 0; fx('hyg_scrub');
        toast('양수·분비물 닦기 ✓ — 젖은 수건은 즉시 마른 따뜻한 수건으로 교체하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    } else if (kind === 'meas') {
      S.measure.scrub = cur;
      if (bar) bar.textContent = '줄자로 신장·두위·흉위 측정 — 구역 안 문지르기 ' + pc + '%';
      if (cur >= need - 1e-6) {
        S.measure.scrub = 0; S.measure.rubKey = false; S.measure.sub = 'len'; fx('hyg_scrub');
        toast('줄자로 신장·두위·흉위 측정 준비 ✓ — 슬라이더로 신장을 맞추세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    } else if (kind === 'cord') {
      S.cord.clean = cur;
      if (bar) bar.textContent = '멸균 소독솜·생리식염수로 제대 주변 청결 — 문지르기 ' + pc + '%';
      if (cur >= need - 1e-6) {
        S.cord.cleaned = true; S.cord.clean = 0; fx('hyg_scrub');
        toast('제대 주변 청결 ✓ — 이제 기저귀를 제대 아래로 접어 통풍을 유지하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (S.drag && S.drag.mode === 'sl') { sliderFromClient(S.drag.kind, e.clientX); return; }
    if (S.drag && S.drag.mode === 'scrub') {
      var uvS = uvFromClient(e.clientX, e.clientY); if (!uvS) return;
      scrubMove(uvS);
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
    if (S.hold) {
      if (e.type === 'pointercancel' || S.hold.id == null || e.pointerId === S.hold.id) holdRelease(false);
    }
    var d = S.drag; if (!d) return;
    if (d.mode === 'sl') { S.drag = null; sliderCheck(d.kind); return; }
    if (d.mode === 'scrub') { S.drag = null; return; }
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
    if (act === 'nb-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'nb-exit-stay') { stayInSim(); return; }
    if (act === 'nb-exit-leave') { exitToHome(); return; }
    if (act === 'nb-count-skip') { skipCountdown(); return; }
    if (act === 'nb-retry') { retry(); return; }
    if (act === 'nb-exit') { exitToHome(); return; }
    if (act === 'nb-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'finish') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'nb-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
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
    /* ── 2/11 손위생·신원 대조·출생 정보·위험 요인 ── */
    if (act === 'nb-ask') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·산모 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'explain') toast('목적·절차·손 들기 수신호 약속 ✓ — 불편하면 손을 들도록 안내', 'ok');
      else if (ck === 'history') toast('출생 정보 ✓ — 재태 ' + S.gest + '주 · ' + Number(S.bw).toFixed(1) + 'kg · ' + S.birthType + ' · ' + S.ageTxt, 'ok');
      else if (ck === 'risk') { if (S.risk && S.risk !== '없음') toast('⚠ 모체 위험 요인: ' + S.risk + ' — 관찰 강화·보고 기준 확인', 'warn'); else toast('모체 위험 요인·알레르기 없음 ✓', 'ok'); }
      else if (ck === 'rx') toast('처방 확인 ✓ — 신생아 기본 간호 · 예방 처치(안연고·비타민 K)', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-ck-ev') {
      if (id !== 'check' || !checkEvType()) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (!checkEvRevealed()) return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      if (ek === checkEvGood()) { S.check.evOk = true; fx('ok'); toast('손위생 필요성 설명 · 시범 · 함께 손 씻기 ✓', 'ok'); }
      else {
        S.check.evOk = false;
        var emsg;
        if (ek === 'skip') emsg = '손을 씻지 않고 만지게 함 — 신생아는 면역이 약해 감염 위험이 큽니다. 손위생 필요성을 설명하고 시범 보여 함께 손을 씻습니다 (−2)';
        else if (ek === 'block') emsg = '아기를 만지지 못하게 함 — 보호자 협조를 막습니다. 필요성을 설명하고 시범·재시범으로 함께 합니다 (−2)';
        else emsg = '“알아서 하세요”라고 말하고 지나감 — 초산모 불안을 키웁니다. 필요성 설명·시범·지지가 필요합니다 (−2)';
        addErr('check-ev-wrong', emsg, 'check-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 신원 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '어머니 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 신생아 팔찌를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!S.check.wri) { addErr('check-band', '신생아 팔찌↔어머니 팔찌·기록 대조 누락 — 신생아 팔찌를 대조 구역으로 끌어다 확인해야 합니다 (−2)', 'check-band', 2); return; }
      var cmiss = [];
      if (!S.check.explain) cmiss.push('목적·절차 설명'); if (!S.check.history) cmiss.push('출생 정보 확인');
      if (!S.check.risk) cmiss.push('모체 위험 요인·알레르기'); if (!S.check.rx) cmiss.push('처방·이전 관찰 확인');
      if (cmiss.length) { addErr('check-miss', '설명·사정 누락 — ' + cmiss.join(' · ') + ' (−2)', 'check-miss', 2); return; }
      if (checkEvType() && !S.check.evOk) { addErr('check-ev', '보호자 불안 대응 누락 — 손위생 필요성을 설명하고 시범 보여 함께 하도록 해야 합니다 (−2)', 'check-ev', 2); return; }
      completeStep('손위생·신원 대조·출생 정보·위험 요인 사정 완료'); return;
    }
    /* ── 3/11 보온 ── */
    if (act === 'nb-warm') {
      if (id !== 'warm') return;
      if (el.getAttribute('data-k') !== 'draft' || S.warm.draft) return;
      S.warm.draft = true; fx('tap'); toast('드래프트 차단 ✓ — 문·창문을 닫아 대류 열 손실을 막음', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-warm-trap') {
      if (id !== 'warm') return;
      S.warm.trap = true;
      addErr('warm-trap', '차가운 금속 기구·젖은 수건 방치 — 전도·증발 열 손실로 저체온이 악화됩니다. 예열한 따뜻한 기구와 마른 따뜻한 수건을 사용합니다 (−2)', 'warm-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-warm-ev') {
      if (id !== 'warm' || !warmEvType() || !warmEvRevealed()) return;
      var wek = el.getAttribute('data-k'); S.warm.ev = wek;
      if (wek === warmEvGood()) { S.warm.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('저체온 — 방사 보온대·모자·담요·피부 접촉 보온·체온/혈당/호흡 확인·담당 보고 ✓', 'ok'); }
      else {
        S.warm.evOk = false;
        var wmsg;
        if (wek === 'naked') wmsg = '알몸으로 두고 관찰 — 저체온이 악화됩니다. 방사 보온대·모자·담요·피부 접촉으로 보온합니다 (−2)';
        else if (wek === 'coldwater') wmsg = '찬 물로 씻김 — 체온이 더 떨어집니다. 보온·체온/혈당/호흡 확인·보고 (−2)';
        else wmsg = '수유를 중단하고 다음 라운드까지 둠 — 보온·혈당 확인이 우선입니다. 조기 수유를 권장합니다 (−2)';
        addErr('warm-ev-wrong', wmsg, 'warm-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-warm-done') {
      if (id !== 'warm') return;
      var wm = [];
      if (!S.warm.warmer) wm.push('복사 온열기'); if (!S.warm.draft) wm.push('드래프트 차단'); if (!S.warm.towel) wm.push('마른 수건으로 양수 닦기');
      if (!S.warm.replace) wm.push('젖은 수건 교체'); if (!S.warm.hat) wm.push('모자');
      if (wm.length) { addErr('warm-miss', '보온 누락 — ' + wm.join(' · ') + ' (−2)', 'warm-miss', 2); return; }
      if (warmEvType() && !S.warm.evOk) { addErr('warm-ev-miss', '저체온 대응 누락 — 방사 보온대·모자·담요·피부 접촉 보온·체온/혈당/호흡 확인·담당 보고가 필요합니다 (−2)', 'warm-ev-miss', 2); return; }
      completeStep('보온(복사 온열기·드래프트 차단·마른 수건·교체·모자) 완료'); return;
    }
    /* ── 4/11 APGAR ── */
    if (act === 'nb-apg') {
      if (id !== 'apgar' || S.apgar.sub !== 'comp') return;
      var akp = el.getAttribute('data-k');
      if (S.apgar.comps[akp]) return;
      S.apgar.comps[akp] = true; fx('tap');
      var cnm = ''; APGAR_COMPS.forEach(function (o) { if (o[0] === akp) cnm = o[1]; });
      toast(cnm + ' 사정 ✓', 'ok');
      if (compsLeft().length === 0) { S.apgar.sub = 'a1'; toast('5항목 사정 완료 ✓ — 슬라이더로 1분 APGAR 합계를 맞추세요', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-apg-cls') {
      if (id !== 'apgar' || S.apgar.sub !== 'cls') return;
      var ack = el.getAttribute('data-k'); S.apgar.cls = ack;
      if (ack === apgarCorrectCls()) {
        S.apgar.clsOk = true; S.apgar.sub = 'done'; fx('tap');
        toast('APGAR 판별 ✓ — ' + (ack === 'normal' ? '7점 이상 정상' : '7점 미만 저APGAR: 즉시 보고·응급 소생'), ack === 'normal' ? 'ok' : 'warn');
      } else {
        S.apgar.clsOk = false;
        var acmsg;
        if (ack === 'ten') acmsg = '“10점이 아니면 모두 비정상” — 7점 이상은 정상입니다. 저APGAR(7점 미만)만 즉시 보고·응급 소생 준비입니다 (−2)';
        else acmsg = '판별 오류 — 1분 ' + S.apgar1 + '점·5분 ' + S.apgar5 + '점은 7점 이상으로 정상입니다 (−2)';
        addErr('apg-cls-wrong', acmsg, 'apg-cls-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-apg-ev') {
      if (id !== 'apgar' || !apgarEvType() || !apgarEvRevealed()) return;
      var aek = el.getAttribute('data-k'); S.apgar.ev = aek;
      if (aek === apgarEvGood()) { S.apgar.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('경계 APGAR — 보온 유지·호흡/피부색/근긴장도 관찰·담당 보고 ✓', 'ok'); }
      else {
        S.apgar.evOk = false;
        var apmsg;
        if (aek === 'wait') apmsg = '5분 점수가 8점이라며 아무것도 하지 않음 — 1분 7점·미숙아는 경계 소견으로 관찰 강화·담당 보고가 필요합니다 (−2)';
        else if (aek === 'rescue') apmsg = '10점이 아니라고 응급 소생을 시작함 — 7점 이상은 정상이므로 과잉 처치입니다. 경계 소견 관찰·보고가 맞습니다 (−2)';
        else apmsg = '기록만 하고 보고하지 않음 — 미숙아 경계 소견은 담당에게 보고합니다 (−2)';
        addErr('apg-ev-wrong', apmsg, 'apg-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-apgar-done') {
      if (id !== 'apgar') return;
      if (compsLeft().length) { addErr('apg-comp', 'APGAR 항목 사정 누락 — 외관·맥박·반사·근긴장·호흡 5항목을 모두 사정해야 합니다 (−2)', 'apg-comp', 2); return; }
      if (!S.apgar.a1Ok) { addErr('apg-a1', '1분 APGAR 합계 미완료 — 각 항목 점수를 합한 1분 점수(' + S.apgar1 + '점)를 슬라이더로 맞춰야 합니다 (−2)', 'apg-a1', 2); return; }
      if (!S.apgar.a5Ok) { addErr('apg-a5', '5분 APGAR 합계 미완료 — 5분 점수(' + S.apgar5 + '점)를 슬라이더로 맞춰야 합니다 (−2)', 'apg-a5', 2); return; }
      if (!S.apgar.clsOk) { addErr('apg-cls', 'APGAR 판별 누락 — 7점 이상 정상·7점 미만 저APGAR를 판별해야 합니다 (−2)', 'apg-cls', 2); return; }
      if (apgarEvType() && !S.apgar.evOk) { addErr('apg-ev-miss', '경계 APGAR 대응 누락 — 보온 유지·관찰 강화·담당 보고가 필요합니다 (−2)', 'apg-ev-miss', 2); return; }
      completeStep('APGAR 1분·5분 사정·판별 완료'); return;
    }
    /* ── 5/11 활력징후 ── */
    if (act === 'nb-vt') {
      if (id !== 'vitals') return;
      var vk = el.getAttribute('data-k'); var vv = S.vitals;
      if (vk === 'rr') {
        if (vv.rrObs) return;
        if (!vv.tempOk || !vv.hrOk) { toast('먼저 액와 체온과 심박수를 측정하세요', 'info'); return; }
        vv.rrObs = true; fx('tap');
        toast('호흡수 관찰 ✓ — ' + (S.tachypnea ? '⚠ 호흡이 빠르고 늑간이 함몰됩니다!' : '복부 호흡 규칙적 · 늑간 함몰 없음'), S.tachypnea ? 'warn' : 'ok');
      } else if (vk === 'color') {
        if (vv.color) return;
        if (!vv.spo2) { toast('먼저 SpO₂ 센서를 발에 대세요', 'info'); return; }
        vv.color = true; fx('tap'); toast('피부색 사정 ✓ — ' + (S.choking ? '⚠ 중심 청색증(얼굴·입술 파람)' : '전신 분홍 · 청색증 없음'), S.choking ? 'warn' : 'ok');
      } else if (vk === 'tone') {
        if (vv.tone) return;
        if (!vv.color) { toast('먼저 피부색을 사정하세요', 'info'); return; }
        vv.tone = true; fx('tap'); toast('근긴장도·활동성 사정 ✓ — ' + (S.hypoglycemia || S.cold ? '⚠ 축 처지고 움직임 적음' : '사지 굴곡·활발한 움직임'), (S.hypoglycemia || S.cold) ? 'warn' : 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-vt-trap') {
      if (id !== 'vitals') return;
      S.vitals.trap = true;
      addErr('vt-trap', '구강·직장·귀 체온계 측정 — 신생아는 예열된 액와 체온계로 겨드랑이 중앙에 밀착해 측정합니다. 직장은 천공·귀는 부적절합니다 (−2)', 'vt-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-vt-ev') {
      if (id !== 'vitals' || !vitalsEvType() || !vitalsEvRevealed()) return;
      var vek = el.getAttribute('data-k'); S.vitals.ev = vek;
      if (vek === vitalsEvGood()) { S.vitals.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('빈호흡·호흡곤란 — 기도 확보·산소·보온·담당 즉시 보고 ✓', 'ok'); }
      else {
        S.vitals.evOk = false;
        var vmsg;
        if (vek === 'normal') vmsg = '정상이라며 기록만 함 — 호흡수 72회/분·늑간 함몰은 호흡곤란입니다. 기도 확보·산소·보온·즉시 보고 (−2)';
        else if (vek === 'feed') vmsg = '수유를 더 줌 — 흡인·악화 위험이 큽니다. 기도 확보·산소·보온·보고 (−2)';
        else vmsg = '찬 공기로 안정시킴 — 저체온·악화 위험이 있습니다. 보온·산소·보고 (−2)';
        addErr('vt-ev-wrong', vmsg, 'vt-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-vitals-done') {
      if (id !== 'vitals') return;
      var vv2 = S.vitals;
      if (!vv2.tempOk) { addErr('vt-temp', '액와 체온 측정 미완료 — 액와 체온계를 겨드랑이에 대고 홀드로 측정해 슬라이더를 맞춰야 합니다 (−2)', 'vt-temp', 2); return; }
      if (!vv2.hrOk) { addErr('vt-hr', '심박수 측정 미완료 — 소아용 청진기로 1분간 청진(홀드)해 슬라이더를 맞춰야 합니다 (−2)', 'vt-hr', 2); return; }
      if (!vv2.rrOk) { addErr('vt-rr', '호흡수 측정 미완료 — 1분간 관찰한 호흡수(' + S.rr + '회/분)를 슬라이더로 맞춰야 합니다 (−2)', 'vt-rr', 2); return; }
      if (!vv2.spo2) { addErr('vt-spo2', 'SpO₂ 측정 누락 — SpO₂ 센서를 발에 대야 합니다 (−2)', 'vt-spo2', 2); return; }
      if (!vv2.color) { addErr('vt-color', '피부색·청색증 사정 누락 — 중심·말초 청색증과 창백을 확인해야 합니다 (−2)', 'vt-color', 2); return; }
      if (!vv2.tone) { addErr('vt-tone', '근긴장도·활동성 사정 누락 — 사지 굴곡·움직임·울음을 확인해야 합니다 (−2)', 'vt-tone', 2); return; }
      if (vitalsEvType() && !vv2.evOk) { addErr('vt-ev-miss', '빈호흡·호흡곤란 대응 누락 — 기도 확보·산소·보온·즉시 보고가 필요합니다 (−2)', 'vt-ev-miss', 2); return; }
      completeStep('활력징후(액와 체온·심박수·호흡수·SpO₂·피부색·근긴장도) 사정 완료'); return;
    }
    /* ── 6/11 신체 계측 ── */
    if (act === 'nb-ms-cls') {
      if (id !== 'measure' || S.measure.sub !== 'cls') return;
      var mck = el.getAttribute('data-k'); S.measure.cls = mck;
      if (mck === measureCorrect()) {
        S.measure.clsOk = true; S.measure.sub = 'done'; fx('tap');
        toast('계측 소견 감별 ✓ — ' + MEASURE_LABEL[mck], mck === 'normal' ? 'ok' : 'warn');
      } else {
        S.measure.clsOk = false;
        addErr('ms-cls-wrong', '계측 소견 감별 오류 — 실제는 "' + MEASURE_LABEL[measureCorrect()] + '"입니다. 체중·두위/흉위를 정확히 판독합니다 (−2)', 'ms-cls-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-ms-ev') {
      if (id !== 'measure' || !measureEvType() || !measureEvRevealed()) return;
      var mek = el.getAttribute('data-k'); S.measure.ev = mek;
      if (mek === measureEvGood()) { S.measure.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('거대아 — 조기 수유·혈당 확인·담당 보고·관찰 ✓', 'ok'); }
      else {
        S.measure.evOk = false;
        var mmsg;
        if (mek === 'normal') mmsg = '특별한 관찰 없이 기록만 함 — 4.0kg 초과 거대아·당뇨모체아는 저혈당·분만손상 위험이 큽니다. 조기 수유·혈당 확인·보고 (−2)';
        else if (mek === 'stopfeed') mmsg = '수유를 중단함 — 저혈당을 막으려면 오히려 조기 수유가 필요합니다. 보고·혈당 확인 (−2)';
        else mmsg = '포도당 수액을 임의로 정맥 투여함 — 처방·보고가 필요합니다. 조기 수유·혈당 확인·담당 보고 (−2)';
        addErr('ms-ev-wrong', mmsg, 'ms-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-measure-done') {
      if (id !== 'measure') return;
      var ms = S.measure;
      if (!ms.wtOk) { addErr('ms-wt', '체중 측정 미완료 — 신생아 체중계로 측정해 슬라이더를 맞춰야 합니다 (−2)', 'ms-wt', 2); return; }
      if (!ms.lenOk) { addErr('ms-len', '신장 측정 미완료 — 줄자로 머리→발뒤꿈치까지 재어 슬라이더를 맞춰야 합니다 (−2)', 'ms-len', 2); return; }
      if (!ms.headOk) { addErr('ms-head', '두위 측정 미완료 — 눈썹 위·뒤통수 가장 넓은 부위를 재어 슬라이더를 맞춰야 합니다 (−2)', 'ms-head', 2); return; }
      if (!ms.chestOk) { addErr('ms-chest', '흉위 측정 미완료 — 젖꼭지 높이에서 흉위를 재어 슬라이더를 맞춰야 합니다 (−2)', 'ms-chest', 2); return; }
      if (!ms.clsOk) { addErr('ms-cls', '계측 소견 감별 누락 — 정상·저출생체중·거대아·비율 이상을 감별해야 합니다 (−2)', 'ms-cls', 2); return; }
      if (measureEvType() && !ms.evOk) { addErr('ms-ev-miss', '거대아 대응 누락 — 조기 수유·혈당 확인·담당 보고·관찰이 필요합니다 (−2)', 'ms-ev-miss', 2); return; }
      completeStep('신체 계측(체중·신장·두위·흉위)·감별 완료'); return;
    }
    /* ── 7/11 제대 관리 ── */
    if (act === 'nb-cord') {
      if (id !== 'cord') return;
      var cdk = el.getAttribute('data-k'); var cdo = S.cord;
      if (cdo[cdk]) return;
      cdo[cdk] = true; fx('tap');
      if (cdk === 'vessels') toast('혈관 수 확인 ✓ — 동맥 2개 · 정맥 1개(백색 젤리 모양)', 'ok');
      else if (cdk === 'clamp') toast('클램프 고정 상태 확인 ✓ — 단단히 고정됨', 'ok');
      else if (cdk === 'sign') {
        var cvt0 = cordEvType();
        if (cvt0 === 'cordBleed') toast('⚠ 제대 잔단 클램프 옆에서 선홍색 피가 계속 배어 나옵니다!', 'warn');
        else if (cvt0 === 'omphalitis') toast('⚠ 제대 주변 발적·부종·누런 분비물·악취 — 제대염 의심!', 'warn');
        else if (cvt0 === 'gelAllergy') toast('⚠ 제대 주변 피부가 붉어지고 발진 — 소독제 접촉 피부염 의심!', 'warn');
        else if (cvt0 === 'routine') toast('제대 주변 약간 붉고 축축 — 청결·건조 유지와 제대염 징후 사정 필요', 'warn');
        else toast('제대 잔단 사정 ✓ — 출혈·발적·부종·악취·삼출 없음', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-cord-trap') {
      if (id !== 'cord') return;
      var ctt = el.getAttribute('data-k');
      if (ctt === 'water') { S.cord.trapWater = true; addErr('cord-trap', '배꼽을 물에 담가 씻김 — 건조 유지가 원칙입니다. 멸균 소독솜·생리식염수로 닦고 말려 청결·건조 유지 (−2)', 'cord-trap', 2); }
      else { S.cord.trapTight = true; addErr('cord-trap2', '클램프를 더 세게 조임 — 제대 잔단 상처·출혈 위험이 있습니다. 느슨하면 재고정·보고 (−2)', 'cord-trap2', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-cord-ev') {
      if (id !== 'cord' || !cordEvType() || !cordEvRevealed()) return;
      var cek = el.getAttribute('data-k'); S.cord.ev = cek;
      var cvt = cordEvType();
      if (cek === cordEvGood()) {
        S.cord.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (cvt === 'cordBleed') toast('제대 출혈 — 멸균 거즈 직접 압박·V/S/출혈량 확인·담당 즉시 보고 ✓', 'ok');
        else if (cvt === 'omphalitis') toast('제대염 — 즉시 보고·배양/항생제 처방 준비·보온/V/S 관찰 ✓', 'ok');
        else if (cvt === 'gelAllergy') toast('소독제 접촉 피부염 — 생리식염수 세척·보고·대체 소독제 확인 ✓', 'ok');
        else toast('제대 약간 붉고 축축 — 청결·건조 유지·제대염 징후 시 보고 ✓', 'ok');
      } else {
        S.cord.evOk = false;
        var cdmsg;
        if (cvt === 'cordBleed') {
          if (cek === 'removeclamp') cdmsg = '클램프를 임의로 떼고 지켜봄 — 출혈이 계속될 수 있습니다. 멸균 거즈로 직접 압박·V/S/출혈량 확인·담당 즉시 보고 (−2)';
          else if (cek === 'wash') cdmsg = '물로 씻어 냄 — 감염·출혈 악화 위험이 있습니다. 멸균 거즈 직접 압박·즉시 보고 (−2)';
          else cdmsg = '다음 라운드에 보고함 — 즉시 압박·보고가 필요합니다 (−2)';
        } else if (cvt === 'omphalitis') {
          if (cek === 'only') cdmsg = '소독만 하고 보고하지 않음 — 전신 감염(패혈증) 위험이 있어 즉시 보고·배양/항생제 준비가 필요합니다 (−2)';
          else if (cek === 'water') cdmsg = '제대를 물로 불림 — 건조 유지가 원칙입니다. 즉시 보고·보온·V/S 관찰 (−2)';
          else cdmsg = '체온이 높으니 옷을 벗겨 둠 — 신생아 저체온·불안정 위험이 있습니다. 보온·V/S 관찰·보고 (−2)';
        } else if (cvt === 'gelAllergy') {
          if (cek === 'repeat') cdmsg = '같은 소독제를 여러 번 바름 — 자극이 악화됩니다. 생리식염수로 세척·보고·대체 소독제 확인 (−2)';
          else if (cek === 'rub') cdmsg = '문지르고 그대로 둠 — 피부 손상이 심해집니다. 생리식염수 세척·보고 (−2)';
          else cdmsg = '보고하지 않음 — 피부 상태 기록·보고가 필요합니다 (−2)';
        } else {
          if (cek === 'water') cdmsg = '배꼽을 물에 담가 씻김 — 건조 유지가 원칙입니다. 청결·건조 유지·제대염 징후 관찰 (−2)';
          else if (cek === 'overdiaper') cdmsg = '기저귀를 제대 위까지 올림 — 소변·대변 오염과 습기를 유발합니다. 제대 아래로 접기 (−2)';
          else cdmsg = '클램프를 더 세게 조임 — 상처·출혈 위험이 있습니다. 청결·건조 유지·관찰 (−2)';
        }
        addErr('cord-ev-wrong', cdmsg, 'cord-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-cord-done') {
      if (id !== 'cord') return;
      var cd = S.cord;
      if (!cd.vessels) { addErr('cord-vessels', '혈관 수 확인 누락 — 제대 잔단의 동맥 2개·정맥 1개를 확인해야 합니다 (−2)', 'cord-vessels', 2); return; }
      if (!cd.clamp) { addErr('cord-clamp', '클램프 상태 확인 누락 — 단단히 고정되었는지 확인해야 합니다 (−2)', 'cord-clamp', 2); return; }
      if (!cd.sign) { addErr('cord-sign', '출혈·감염 징후 사정 누락 — 출혈·발적·부종·악취·삼출물을 확인해야 합니다 (−2)', 'cord-sign', 2); return; }
      if (!cd.cleaned) { addErr('cord-clean', '제대 청결 누락 — 멸균 소독솜·생리식염수로 제대 주변을 닦아야 합니다 (−2)', 'cord-clean', 2); return; }
      if (!cd.dry) { addErr('cord-dry', '건조 유지 누락 — 기저귀를 제대 아래로 접어 통풍을 유지해야 합니다 (−2)', 'cord-dry', 2); return; }
      if (cordEvType() && !cd.evOk) { addErr('cord-ev-miss', '제대 이상 소견 대응 누락 — ' + (cordEvType() === 'cordBleed' ? '멸균 거즈 직접 압박·V/S/출혈량 확인·즉시 보고' : (cordEvType() === 'omphalitis' ? '즉시 보고·배양/항생제 준비·보온/V/S 관찰' : (cordEvType() === 'gelAllergy' ? '생리식염수 세척·보고·대체 소독제 확인' : '청결·건조 유지·제대염 징후 시 보고'))) + '가 필요합니다 (−2)', 'cord-ev-miss', 2); return; }
      completeStep('제대 관리(혈관·클램프·징후·청결·건조) 완료'); return;
    }
    /* ── 8/11 예방 처치 ── */
    if (act === 'nb-pv') {
      if (id !== 'prevent') return;
      var pvk = el.getAttribute('data-k'); var pvo = S.prevent;
      if (pvo[pvk]) return;
      pvo[pvk] = true; fx('tap');
      if (pvk === 'band') toast('식별 팔찌 재확인 ✓ — 엄마↔아기 팔찌·기록 일치', 'ok');
      else if (pvk === 'tag') toast('보안 태그·팔찌 고정 확인 ✓ — 헐거움·조임 없음', 'ok');
      else toast('발도장 채취·어머니 기록 대조 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-pv-trap') {
      if (id !== 'prevent') return;
      var ptk = el.getAttribute('data-k');
      if (ptk === 'gluteal') { S.prevent.trapGluteal = true; addErr('pv-gluteal', '둔부(엉덩이) 근주 — 좌골신경 손상 위험으로 신생아 비타민 K 근주는 금기입니다. 대퇴부 외측광근에 근주합니다 (−2)', 'pv-gluteal', 2); }
      else if (ptk === 'deltoid') { S.prevent.trapDeltoid = true; addErr('pv-deltoid', '상완 삼각근 근주 — 신생아는 근육량이 부족해 부적절합니다. 대퇴부 외측광근에 근주합니다 (−2)', 'pv-deltoid', 2); }
      else { S.prevent.trapAbdomen = true; addErr('pv-abdomen', '복부 피하주사 — 근주 부위·경로 오류입니다. 비타민 K 1mg은 대퇴부 외측광근에 근주합니다 (−2)', 'pv-abdomen', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-prevent-done') {
      if (id !== 'prevent') return;
      var pv = S.prevent, pvm = [];
      if (!pv.eye) pvm.push('처방 안연고 양안'); if (!pv.vitk) pvm.push('비타민 K 대퇴부 외측광근'); if (!pv.band) pvm.push('식별 팔찌 재확인'); if (!pv.tag) pvm.push('보안 태그 고정'); if (!pv.foot) pvm.push('발도장');
      if (pvm.length) { addErr('pv-miss', '예방 처치 누락 — ' + pvm.join(' · ') + ' (−2)', 'pv-miss', 2); return; }
      completeStep('예방 처치(안연고·비타민 K·식별 팔찌·보안 태그·발도장) 완료'); return;
    }
    /* ── 9/11 관찰 ── */
    if (act === 'nb-ob') {
      if (id !== 'observe') return;
      var obk = el.getAttribute('data-k'); var ob = S.observe;
      if (ob[obk]) return;
      ob[obk] = true; fx('tap');
      if (obk === 'feed') toast('조기 수유·피부 대 피부 접촉 권장 ✓ — ' + S.feed, 'ok');
      else if (obk === 'stool') toast('첫 태변·첫 소변 확인 ✓ — ' + S.stool, 'ok');
      else if (obk === 'jaundice') { if (S.jaundice) toast('⚠ 얼굴·가슴에서 배까지 황달이 번지고 잘 먹지 않음!', 'warn'); else toast('황달 범위 사정 ✓ — 얼굴·공막 황달 없음', 'ok'); }
      else toast('감염 예방·팔찌/보안 태그 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-ob-trap') {
      if (id !== 'observe') return;
      var otk = el.getAttribute('data-k');
      if (otk === 'toe') { S.observe.trapToe = true; addErr('ob-toe', '엄지발가락 끝·발뒤꿈치 중앙 채혈 — 골막·골수염·신경 손상 위험이 있습니다. 발뒤꿈치 가쪽(외측)에서 채혈합니다 (−2)', 'ob-toe', 2); }
      else { S.observe.trapMedial = true; addErr('ob-medial', '발바닥 안쪽(내측) 채혈 — 내측 신경 손상 위험이 있습니다. 발뒤꿈치 가쪽(외측)에서 채혈합니다 (−2)', 'ob-medial', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-ob-ev') {
      if (id !== 'observe' || !observeEvType() || !observeEvRevealed()) return;
      var oek = el.getAttribute('data-k'); S.observe.ev = oek;
      var ovt = observeEvType();
      if (oek === observeEvGood()) {
        S.observe.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (ovt === 'choking') toast('수유 후 사래·청색증 — 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출 ✓', 'ok');
        else if (ovt === 'hypoglycemia') toast('저혈당 — 즉시 수유·정맥 포도당 처방 준비·담당 보고·혈당/체온/호흡 재확인 ✓', 'ok');
        else toast('황달 진행 — 범위/수유/배설 사정·담당 즉시 보고·빌리루빈 측정/광선요법 준비 ✓', 'ok');
      } else {
        S.observe.evOk = false;
        var omsg;
        if (ovt === 'choking') {
          if (oek === 'continue') omsg = '계속 수유를 시킴 — 흡인·질식 위험이 큽니다. 즉시 수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출 (−2)';
          else if (oek === 'sleep') omsg = '바로 눕혀 잠들게 함 — 기도 확보가 먼저입니다. 옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출 (−2)';
          else omsg = '등을 세게 때림 — 손상 위험이 있습니다. 지침에 따라 수유 중단·기도 확보·담당 호출 (−2)';
        } else if (ovt === 'hypoglycemia') {
          if (oek === 'wait') omsg = '정상이라며 다음 수유까지 기다림 — 저혈당은 뇌손상 위험이 있습니다. 즉시 수유·포도당 처방 준비·보고 (−2)';
          else if (oek === 'water') omsg = '물만 먹임 — 당질·포도당 보충이 필요합니다. 즉시 수유·정맥 포도당 처방 준비·담당 보고 (−2)';
          else omsg = '체온만 재고 끝냄 — 혈당 재확인·담당 보고가 필요합니다 (−2)';
        } else {
          if (oek === 'normal') omsg = '정상 황달이라며 안심시킴 — 범위 확장·수유 저하는 병적 황달을 시사합니다. 즉시 보고·빌리루빈 측정·광선요법 준비 (−2)';
          else if (oek === 'sun') omsg = '햇빛에 오래 노출시킴 — 화상·탈수 위험이 있습니다. 즉시 보고·광선요법 준비 (−2)';
          else omsg = '수유를 중단함 — 수유·수분 유지가 중요합니다. 즉시 보고·빌리루빈 측정·광선요법 준비 (−2)';
        }
        addErr('ob-ev-wrong', omsg, 'ob-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-observe-done') {
      if (id !== 'observe') return;
      var ob2 = S.observe, om2 = [];
      if (!ob2.feed) om2.push('조기 수유·피부 접촉'); if (!ob2.stool) om2.push('첫 태변·첫 소변'); if (!ob2.jaundice) om2.push('황달 범위'); if (!ob2.safety) om2.push('감염 예방·팔찌 확인'); if (!ob2.heel) om2.push('발뒤꿈치 가쪽 채혈'); if (!ob2.gluOk) om2.push('혈당 측정');
      if (om2.length) { addErr('ob-miss', '관찰 누락 — ' + om2.join(' · ') + ' (−2)', 'ob-miss', 2); return; }
      if (observeEvType() && !ob2.evOk) { addErr('ob-ev-miss', '이상 소견 대응 누락 — ' + (observeEvType() === 'choking' ? '수유 중단·옆으로 눕혀 분비물 배출·산소/흡인 준비·담당 호출' : (observeEvType() === 'hypoglycemia' ? '즉시 수유·정맥 포도당 처방 준비·담당 보고·재확인' : '황달 범위/수유/배설 사정·즉시 보고·빌리루빈/광선요법 준비')) + '가 필요합니다 (−2)', 'ob-ev-miss', 2); return; }
      completeStep('조기 수유·배설·황달·발뒤꿈치 채혈·혈당 확인 완료'); return;
    }
    /* ── 10/11 마무리 ── */
    if (act === 'nb-fin') {
      if (id !== 'finish') return;
      var ffk = el.getAttribute('data-k');
      if (S.finish[ffk]) return;
      S.finish[ffk] = true; fx('tap');
      if (ffk === 'supine') toast('앙와위(똑바로 눕히기) ✓ — SIDS 예방', 'ok');
      else if (ffk === 'edu1') toast('보호자 교육 ✓ — 체온 유지·수유·트림·제대 관리·배변/배뇨', 'ok');
      else if (ffk === 'edu2') { if (finishEvType()) toast('⚠ ' + finishEvTitle(), 'warn'); else toast('보호자 교육 ✓ — 황달·저체온·호흡곤란·청색증·축 처짐·수유 거부·경련·제대 감염 시 즉시 보고', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-fin-trap') {
      if (id !== 'finish') return;
      var ftk = el.getAttribute('data-k');
      if (ftk === 'prone') { S.finish.trapProne = true; addErr('fin-prone', '옆으로·엎드려 재우기 — SIDS(영아돌연사증후군) 위험이 커집니다. 반드시 앙와위(똑바로 눕히기)로 재웁니다 (−2)', 'fin-prone', 2); }
      else { S.finish.trapBundle = true; addErr('fin-bundle', '베개·두꺼운 담요·배 조이기 — 질식·저체온 위험이 있습니다. 포대기로 편안하게 감싸 앙와위로 눕힙니다 (−2)', 'fin-bundle', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-fin-ev') {
      if (id !== 'finish' || !finishEvType() || !finishEvRevealed()) return;
      var fvek = el.getAttribute('data-k'); S.finish.ev = fvek;
      if (fvek === finishEvGood()) { S.finish.evOk = true; fx('ok'); toast('머리·목 지지·손위생 시범·재시범 교육·직접 시행 확인 ✓', 'ok'); }
      else {
        S.finish.evOk = false;
        var fvmsg;
        if (fvek === 'dismiss') fvmsg = '“알아서 하세요”라고 말함 — 초산모 불안이 커집니다. 머리·목 지지·손위생을 시범 보이고 직접 해보도록 확인합니다 (−2)';
        else if (fvek === 'nomtouch') fvmsg = '아기를 만지지 못하게 함 — 보호자 협조를 막습니다. 시범·재시범 교육·확인이 필요합니다 (−2)';
        else fvmsg = '교육 없이 아기를 건넴 — 낙상·손상 위험이 있습니다. 시범·재시범 후 직접 해보도록 확인합니다 (−2)';
        addErr('finish-ev-wrong', fvmsg, 'finish-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'nb-finish-done') {
      if (id !== 'finish') return;
      var fim = [];
      if (!S.finish.swaddle) fim.push('포대기'); if (!S.finish.supine) fim.push('앙와위 안정'); if (!S.finish.edu1) fim.push('보호자 교육(체온·수유·제대·배설)'); if (!S.finish.edu2) fim.push('보호자 교육(위험 신호)');
      if (S.hygList.fin.count < 1) fim.push('마무리 손위생');
      if (fim.length) { addErr('finish-miss', '마무리 누락 — ' + fim.join(' · ') + ' (−2)', 'finish-miss', 2); return; }
      if (finishEvType() && !S.finish.evOk) { addErr('finish-ev-miss', '보호자 불안 대응 누락 — 머리·목 지지·손위생 시범·재시범 교육·직접 시행 확인이 필요합니다 (−2)', 'finish-ev-miss', 2); return; }
      completeStep('포대기·앙와위 안정·보호자 교육·마무리 손위생 완료'); return;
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

  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'band' || S.check.wri) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (inZone(uv.u, uv.v, POS.rxZone)) { S.check.wri = true; fx('drop'); toast('신생아 팔찌 ↔ 어머니 팔찌·기록 대조 ✓ — ' + bandText(), 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('대조 구역(점선)으로 신생아 팔찌를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'warm') {
      var w = S.warm;
      if (k === 'warmer') {
        if (w.warmer) return;
        if (!inZone(uv.u, uv.v, POS.warmerZone)) { toast('복사 온열기 구역(점선)으로 끌어다 놓으세요', 'info'); return; }
        w.warmer = true; fx('drop');
        toast('복사 온열기(방사 보온기) 예열 ✓ — 아기를 온열기 아래에 두었어요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'towel') {
        if (w.replace) return;
        if (!w.towel) { toast('먼저 마른 수건으로 양수·분비물을 닦으세요 (구역 안 문지르기)', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.bodyZone)) { toast('아기 구역(점선)으로 마른 수건을 끌어다 놓으세요', 'info'); return; }
        w.replace = true; fx('drop'); toast('젖은 수건 → 마른 따뜻한 수건으로 교체 ✓', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'hat') {
        if (w.hat) return;
        if (!w.replace) { toast('먼저 젖은 수건을 마른 수건으로 교체하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.headZone)) { toast('머리 구역(점선)으로 모자를 끌어다 놓으세요', 'info'); return; }
        w.hat = true; fx('drop');
        toast('신생아 모자 착용 ✓ — 머리 열 손실을 줄였어요' + (warmEvType() ? ' · ⚠ 체온을 확인하세요!' : ''), warmEvType() ? 'warn' : 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'vitals') {
      var v = S.vitals;
      if (k === 'thermo') {
        if (v.therm) return;
        if (!inZone(uv.u, uv.v, POS.axillaZone)) { toast('겨드랑이 구역(점선)으로 액와 체온계를 끌어다 대세요', 'info'); return; }
        v.therm = true; fx('drop'); toast('액와 체온계를 겨드랑이 중앙에 밀착 ✓ — 카드의 [액와 체온 유지]를 꾹 누르세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'steth') {
        if (v.steth) return;
        if (!v.tempOk) { toast('먼저 액와 체온을 측정하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.chestZone)) { toast('심장(좌측 흉부) 구역(점선)으로 소아용 청진기를 끌어다 대세요', 'info'); return; }
        v.steth = true; fx('drop'); toast('소아용 청진기를 좌측 흉부에 대었어요 ✓ — [1분간 심박 청진]을 꾹 누르세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'spo2') {
        if (v.spo2) return;
        if (!v.rrOk) { toast('먼저 호흡수를 관찰·측정하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.footZone)) { toast('발 구역(점선)으로 SpO₂ 센서를 끌어다 대세요', 'info'); return; }
        v.spo2 = true; fx('drop');
        toast('SpO₂ 센서 부착 ✓ — ' + S.spo2 + '%' + (S.spo2 < 95 ? ' · ⚠ 저산소 의심!' : ''), S.spo2 < 95 ? 'warn' : 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'measure') {
      var m = S.measure;
      if (k === 'scale') {
        if (m.weigh) return;
        if (!inZone(uv.u, uv.v, POS.measDropZone)) { toast('계측 구역(점선)으로 신생아 체중계를 끌어다 놓으세요', 'info'); return; }
        m.weigh = true; fx('drop'); toast('신생아 체중계에 안전하게 눕힘 ✓ — 슬라이더로 체중을 맞추세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'cord') {
      var c = S.cord;
      if (k === 'diaper') {
        if (c.dry) return;
        if (!c.cleaned) { toast('먼저 멸균 소독솜·생리식염수로 제대 주변을 닦으세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.diaperZone)) { toast('기저귀 구역(점선)으로 기저귀를 끌어다 제대 아래로 접으세요', 'info'); return; }
        c.dry = true; fx('drop'); toast('기저귀를 제대(배꼽) 아래로 접어 통풍 유지 ✓', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'prevent') {
      var p = S.prevent;
      if (k === 'eye') {
        if (p.eye) return;
        if (!inZone(uv.u, uv.v, POS.eyeZone)) { toast('양쪽 눈 구역(점선)으로 처방 안연고를 끌어다 적용하세요', 'info'); return; }
        p.eye = true; fx('drop'); toast('처방 안연고(에리스로마이신) 양안 적용 ✓ — 안쪽→가쪽, 튜브 끝이 눈에 닿지 않게', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'vitk') {
        if (p.vitk) return;
        if (!inZone(uv.u, uv.v, POS.vitkZone)) { toast('대퇴부 외측광근 구역(점선)으로 비타민 K를 끌어다 근주하세요 — 둔부·삼각근·복부는 금기!', 'info'); return; }
        p.vitk = true; fx('drop'); toast('비타민 K 1mg 대퇴부 외측광근 근주 ✓', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'observe') {
      var o = S.observe;
      if (k === 'lancet') {
        if (o.heel) return;
        if (!(o.feed && o.stool && o.jaundice && o.safety)) { toast('먼저 조기 수유·배설·황달·안전 확인을 완료하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.heelZone)) { toast('발뒤꿈치 가쪽(외측) 구역(점선)으로 채혈침을 끌어다 채혈하세요', 'info'); return; }
        o.heel = true; fx('drop'); toast('발뒤꿈치 가쪽(외측) 채혈 ✓ — 슬라이더로 혈당계 표시값을 맞추세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'finish') {
      var f = S.finish;
      if (k === 'swaddle') {
        if (f.swaddle) return;
        if (!inZone(uv.u, uv.v, POS.swaddleZone)) { toast('아기 구역(점선)으로 포대기를 끌어다 감싸세요', 'info'); return; }
        f.swaddle = true; fx('drop'); toast('포대기로 안전하게 감쌈 ✓', 'ok');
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
    return { main: hl.main.count, mid: hl.mid.count, fin: hl.fin.count };
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, w = S.warm, a = S.apgar, v = S.vitals, m = S.measure, cd = S.cord, pv = S.prevent, ob = S.observe, fn = S.finish;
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
      evType: checkEvType(), checkEvType: checkEvType(), warmEvType: warmEvType(), apgarEvType: apgarEvType(), vitalsEvType: vitalsEvType(),
      measureEvType: measureEvType(), cordEvType: cordEvType(), observeEvType: observeEvType(), finishEvType: finishEvType(), aborted: S.aborted || '',
      measureCorrect: measureCorrect(), apgarCorrectCls: apgarCorrectCls(),
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: !!c.wri, explain: !!c.explain, history: !!c.history, risk: !!c.risk, rx: !!c.rx, ev: c.ev, evOk: !!c.evOk, evType: checkEvType(), evRevealed: checkEvRevealed(), ready: checkReady() },
      warm: { warmer: !!w.warmer, draft: !!w.draft, towel: !!w.towel, replace: !!w.replace, hat: !!w.hat, scrub: Math.round((w.scrub || 0) * 1000) / 1000, trap: !!w.trap, ev: w.ev, evOk: !!w.evOk, evType: warmEvType(), evRevealed: warmEvRevealed(), ready: warmReady() },
      apgar: { comps: Object.assign({}, a.comps), sub: a.sub, a1: Number(a.a1), a1Set: !!a.a1Set, a1Ok: !!a.a1Ok, a5: Number(a.a5), a5Set: !!a.a5Set, a5Ok: !!a.a5Ok, cls: a.cls, clsOk: !!a.clsOk, correct: apgarCorrectCls(), ev: a.ev, evOk: !!a.evOk, evType: apgarEvType(), evRevealed: apgarEvRevealed(), ready: apgarReady() },
      vitals: { therm: !!v.therm, tempHold: Math.round((v.tempHold || 0) * 100) / 100, tempDone: !!v.tempDone, tempVal: Number(v.tempVal), tempSet: !!v.tempSet, tempOk: !!v.tempOk, steth: !!v.steth, hrHold: Math.round((v.hrHold || 0) * 100) / 100, hrDone: !!v.hrDone, hrVal: Number(v.hrVal), hrSet: !!v.hrSet, hrOk: !!v.hrOk, rrObs: !!v.rrObs, rrVal: Number(v.rrVal), rrSet: !!v.rrSet, rrOk: !!v.rrOk, spo2: !!v.spo2, color: !!v.color, tone: !!v.tone, trap: !!v.trap, ev: v.ev, evOk: !!v.evOk, evType: vitalsEvType(), evRevealed: vitalsEvRevealed(), ready: vitalsReady() },
      measure: { weigh: !!m.weigh, scrub: Math.round((m.scrub || 0) * 1000) / 1000, sub: m.sub, wt: Number(m.wt), wtSet: !!m.wtSet, wtOk: !!m.wtOk, len: Number(m.len), lenSet: !!m.lenSet, lenOk: !!m.lenOk, head: Number(m.head), headSet: !!m.headSet, headOk: !!m.headOk, chest: Number(m.chest), chestSet: !!m.chestSet, chestOk: !!m.chestOk, cls: m.cls, clsOk: !!m.clsOk, correct: measureCorrect(), ev: m.ev, evOk: !!m.evOk, evType: measureEvType(), evRevealed: measureEvRevealed(), ready: measureReady() },
      cord: { vessels: !!cd.vessels, clamp: !!cd.clamp, sign: !!cd.sign, clean: Math.round((cd.clean || 0) * 1000) / 1000, cleaned: !!cd.cleaned, dry: !!cd.dry, trapWater: !!cd.trapWater, trapTight: !!cd.trapTight, ev: cd.ev, evOk: !!cd.evOk, evType: cordEvType(), evRevealed: cordEvRevealed(), ready: cordReady() },
      prevent: { eye: !!pv.eye, vitk: !!pv.vitk, band: !!pv.band, tag: !!pv.tag, foot: !!pv.foot, trapGluteal: !!pv.trapGluteal, trapDeltoid: !!pv.trapDeltoid, trapAbdomen: !!pv.trapAbdomen, ready: preventReady() },
      observe: { feed: !!ob.feed, stool: !!ob.stool, jaundice: !!ob.jaundice, safety: !!ob.safety, heel: !!ob.heel, gluVal: Number(ob.gluVal), gluSet: !!ob.gluSet, gluOk: !!ob.gluOk, trapToe: !!ob.trapToe, trapMedial: !!ob.trapMedial, ev: ob.ev, evOk: !!ob.evOk, evType: observeEvType(), evRevealed: observeEvRevealed(), ready: observeReady() },
      finish: { swaddle: !!fn.swaddle, supine: !!fn.supine, edu1: !!fn.edu1, edu2: !!fn.edu2, trapProne: !!fn.trapProne, trapBundle: !!fn.trapBundle, ev: fn.ev, evOk: !!fn.evOk, evType: finishEvType(), evRevealed: finishEvRevealed(), fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { ask: 'open', askOk: true, wri: true, explain: true, history: true, risk: true, rx: true, ev: checkEvType() ? checkEvGood() : '', evOk: !!checkEvType() }; }
  function warmFull() { return { warmer: true, draft: true, towel: true, replace: true, hat: true, scrub: 0, rubKey: false, trap: false, ev: warmEvType() ? warmEvGood() : '', evOk: !!warmEvType() }; }
  function apgarFull() { return { comps: { appearance: true, pulse: true, grimace: true, activity: true, respiration: true }, sub: 'done', a1: S.apgar1, a1Set: true, a1Ok: true, a5: S.apgar5, a5Set: true, a5Ok: true, cls: apgarCorrectCls(), clsOk: true, ev: apgarEvType() ? apgarEvGood() : '', evOk: !!apgarEvType() }; }
  function vitalsFull() { return { therm: true, tempHold: HOLD_DUR, tempDone: true, tempVal: S.temp * 10, tempSet: true, tempOk: true, steth: true, hrHold: HOLD_DUR, hrDone: true, hrVal: S.hr, hrSet: true, hrOk: true, rrObs: true, rrVal: S.rr, rrSet: true, rrOk: true, spo2: true, color: true, tone: true, trap: false, ev: vitalsEvType() ? vitalsEvGood() : '', evOk: !!vitalsEvType() }; }
  function measureFull() { return { weigh: true, scrub: 0, rubKey: false, sub: 'done', wt: S.bw * 100, wtSet: true, wtOk: true, len: S.len, lenSet: true, lenOk: true, head: S.head, headSet: true, headOk: true, chest: S.chest, chestSet: true, chestOk: true, cls: measureCorrect(), clsOk: true, ev: measureEvType() ? measureEvGood() : '', evOk: !!measureEvType() }; }
  function cordFull() { return { vessels: true, clamp: true, sign: true, clean: 0, cleaned: true, dry: true, trapWater: false, trapTight: false, ev: cordEvType() ? cordEvGood() : '', evOk: !!cordEvType() }; }
  function preventFull() { return { eye: true, vitk: true, band: true, tag: true, foot: true, trapGluteal: false, trapDeltoid: false, trapAbdomen: false }; }
  function observeFull() { return { feed: true, stool: true, jaundice: true, safety: true, heel: true, gluVal: S.glucose, gluSet: true, gluOk: true, trapToe: false, trapMedial: false, ev: observeEvType() ? observeEvGood() : '', evOk: !!observeEvType() }; }
  function finishFull() { return { swaddle: true, supine: true, edu1: true, edu2: true, trapProne: false, trapBundle: false, ev: finishEvType() ? finishEvGood() : '', evOk: !!finishEvType() }; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null; S.aborted = ''; S._once = {};
    S.hygList = newHygList();
    S.check = newCheck(); S.warm = newWarm(); S.apgar = newApgar(); S.vitals = newVitals(); S.measure = newMeasure(); S.cord = newCord(); S.prevent = newPrevent(); S.observe = newObserve(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.check = checkFull(); S.hygList.main.count = Math.max(1, S.hygList.main.count); if (checkEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 3) { S.warm = warmFull(); if (warmEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 4) { S.apgar = apgarFull(); if (apgarEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 5) { S.vitals = vitalsFull(); if (!S.times.measured) S.times.measured = hhmmNow(); if (vitalsEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 6) { S.measure = measureFull(); if (measureEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 7) { S.cord = cordFull(); if (cordEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 8) S.prevent = preventFull();
    if (i >= 9) { S.observe = observeFull(); if (observeEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 10) { S.finish = finishFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); if (!S.times.measured) S.times.measured = hhmmNow(); if (finishEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    paintAll();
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        S.check = checkFull(); S.warm = warmFull(); S.apgar = apgarFull(); S.vitals = vitalsFull(); S.measure = measureFull();
        S.cord = cordFull(); S.prevent = preventFull(); S.observe = observeFull(); S.finish = finishFull();
        if (!S.times.measured) S.times.measured = hhmmNow();
        if ((checkEvType() || warmEvType() || apgarEvType() || vitalsEvType() || measureEvType() || cordEvType() || observeEvType() || finishEvType()) && !S.times.reported) S.times.reported = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
