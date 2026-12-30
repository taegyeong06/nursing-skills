/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.62.0 — 25번 중심정맥관(CVC) 드레싱·관리 「2D 벡터 황금 엔진」(NS_CVCSIM) — 직접 조작형 전면 개편
   ─ 01~24번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — CVC 드레싱 세트(무균 키트)·2% CHG-70% 알코올 소독액·멸균 장갑·마스크(시술자·환자)·투명 폴리우레탄 드레싱(Tegaderm)·CHG 젤 패드·멸균 거즈·무균 생리식염수·연결부 소독 캡·소독솜·청결 장갑·의료폐기물통·손소독제·날짜·시간·서명 라벨·간호기록지 + 함정: 비멸균/개봉 방치 드레싱·과산화수소/알코올 단독·수돗물, −2)
      → 2) 손위생(6단계 문지름) · 개방형/폐쇄형 질문 핫스팟 · 입원팔찌→처방 대조 드래그 · 설명·알레르기·감염 징후·카테터 확인 핫스팟 · 클로르헥시딘 알레르기(세척·보고·포비돈 대체)/불안 거부/소아 안정·고정 분기(함정 −2)
      → 3) 마스크 핫스팟 3(시술자·환자 모두, 환자 고개 반대 방향) · 편안한 반좌위·노출 핫스팟 · 커튼·스크린→대상자 드래그 · 방수포 드래그 · 청결 장갑 드래그
      → 4) 헌 드레싱 제거 방법 핫스팟 5(가장자리→중심·평행 / 고령·피부 취약 시 피부 보호제·실리콘 대체 / 세게 당김·알코올·가위 −2) · 문지름 구역에서 가장자리→중심으로 떼기 · 카테터 고정·오염 확인 핫스팟 · 사용한 청결 장갑 뒤집어 벗기 드래그(맨손 −2)
      → 5) 삽입 부위 사정 핫스팟 4(발적·삼출·봉합사·이전 비교) · 노출 길이 자→카테터 드래그 · 노출 길이(cm) 슬라이더 판정(5~40) · CLABSI 의심(혈액배양 2세트·즉시 보고)/카테터 이탈(밀어 넣지 말고 길이 확인·보고) 분기
      → 6) 두 번째 손위생(6단계) · 멸균 키트 개봉 방법 핫스팟 4(가장자리 2.5cm 바깥 정답 · 중앙 찢기·입으로 불기·비소독 침대 −2) · 멸균 장갑→손 드래그(안쪽 면 만지기 −2)
      → 7) 소독액·방법 핫스팟 4(2% CHG-알코올 정답 / 클로르헥시딘 알레르기 시 포비돈 대체 / 알코올 솜 한 번·바깥→중심 −2) · 문지름 구역에서 중심→바깥 30초 이상 마찰 소독 · [자연 건조] 핫스팟(입으로 불기·부채질 −2)
      → 8) 드레싱 종류 핫스팟 4(투명 드레싱 정답 / 삼출·출혈 시 멸균 거즈 48h / 미건조·허브 노출 −2) · CHG 젤 패드(거즈)→삽입 부위 드래그 · 투명 드레싱→드레싱 구역 드래그 · 날짜·시간·서명 라벨→라벨 자리 드래그 · 건조 확인·교환일 기록 핫스팟 · 공기방울 함정 −2
      → 9) 허브 소독 방법 핫스팟 4(15초 이상 scrub the hub 정답 · 한 번 닦기·캡만·물티슈 −2) · 문지름 구역에서 허브 15초 이상 문지르기 · 루멘 확인·교환 주기 핫스팟 · 소독 캡→루멘 연결부 드래그 · 공기색전(clamp·100% 산소·왼쪽 Trendelenburg)/PICC 폐색(강제 flush 금지·보고) 분기
      → 10) 체위 정리·교육·고정/연결부 점검 핫스팟 · 오염 물품·사용한 장갑→의료폐기물통 드래그(일반 쓰레기통 −2) · 마무리 손위생 6단계 문지름
      → 11) 간호기록지(주호소 c.c·카테터 종류·삽입 부위/루멘 수·노출 길이 cm·부위 사정·소독액·드레싱 종류/교환일·감염 보고 여부·대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .cvc-root 하위 스코프 격리 · html[data-cvcsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.62.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var LEN_MIN = 5, LEN_MAX = 40;           /* 노출 길이 슬라이더 5~40 cm (0.5cm 단위) */
  var PEEL_NEED = 0.16;                    /* 헌 드레싱 떼기 문지름(이동 경로) */
  var CLEAN_NEED = 0.95;                   /* 2% CHG-알코올 30초 이상 문지름(이동 경로) */
  var HUB_NEED = 0.42;                     /* Scrub the hub 15초 문지름(이동 경로) */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·알레르기/감염 사정' },
    { id: 'protect', tag: '프라이버시·마스크·체위·방수포·청결 장갑' },
    { id: 'remove', tag: '헌 드레싱 제거·청결 장갑 벗기' },
    { id: 'assess', tag: '삽입 부위 사정·감염/이탈 보고' },
    { id: 'open', tag: '두 번째 손위생·멸균 키트 개봉·멸균 장갑' },
    { id: 'clean', tag: '2% CHG-알코올 소독·완전 건조' },
    { id: 'apply', tag: '드레싱 적용·날짜/시간/서명 라벨' },
    { id: 'hub', tag: '허브 scrub·루멘·고정·교환 주기' },
    { id: 'finish', tag: '분리배출·체위 정리·교육·마무리 손위생' },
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
  /* OSCE 25번 10케이스 — 사이트 osce-extra-data.js 25번 케이스와 상황 일치
     cath=카테터 종류 · site=삽입 부위 · exposed=노출 길이(cm) · lumens=루멘 수
     chgAllergy=클로르헥시딘 알레르기(세척·보고·포비돈 대체) · refuse=불안·드레싱 거부 · peds=소아(보호자 안정·고정)
     clabsi=발열·오한·농성 삼출(CLABSI 의심·배양·보고) · exudate=삼출·출혈(멸균 거즈 드레싱·48h 교체)
     pulled=카테터 2cm 이탈(밀어 넣지 말고 삽입 길이 확인·즉시 보고) · airEmbolism=공기색전(clamp·100% O2·왼쪽 Trendelenburg)
     occlusion=PICC 주입 저항·폐색(강제 flush 금지·보고) · frail=고령·피부 취약(보호제·실리콘 드레싱·평행 제거) */
  var CASE_MAP = {
    'cvc-icu-routine':             { cath: '비터널형 CVC 3루멘', site: '우측 내경정맥', exposed: 12.5, lumens: 3, pulled: true, note: '중환자실 비터널형 CVC 7일째 정기 교환 — 드레싱을 떼던 중 카테터가 2cm 빠져나옴: 다시 밀어 넣지 말고 삽입 길이를 확인해 담당에게 즉시 보고' },
    'cvc-oncology-picc':           { cath: 'PICC 1루멘', site: '좌측 상완', exposed: 38.0, lumens: 1, occlusion: true, note: '혈액암 PICC 삽입 2주·팔 부종·주입 저항 — 혈전·폐색 의심: 강제 flush 금지·담당 보고·초음파/혈전 평가 의뢰' },
    'cvc-peds':                    { cath: '소아 CVC 2루멘', site: '좌측 쇄골하정맥', exposed: 9.5, lumens: 2, peds: true, note: '학령기 소아 CVC 유지·보호자 동반 — 아이가 울며 몸을 움직여 카테터가 당겨짐: 보호자와 함께 안정·고개/몸 고정 후 천천히 무균 교환' },
    'cvc-clabsi-fever':            { cath: '비터널형 CVC 3루멘', site: '우측 내경정맥', exposed: 12.5, lumens: 3, clabsi: true, exudate: true, temp: 38.6, note: 'CVC 유치 10일·발열 38.6℃·오한·발적·농성 삼출 — CLABSI 의심: 혈액배양 2세트 채혈·담당 즉시 보고·항생제/제거 여부 결정' },
    'cvc-air-embolism':            { cath: '비터널형 CVC 2루멘', site: '우측 쇄골하정맥', exposed: 11.0, lumens: 2, airEmbolism: true, note: 'CVC 연결부 개방 직후 흉통·호흡곤란·저혈압 — 공기색전: 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출' },
    'cvc-outpatient-picc-occlusion': { cath: 'PICC 1루멘', site: '우측 상완', exposed: 36.0, lumens: 1, occlusion: true, note: '외래 PICC 주입 저항·역류·통증 — 폐색 의심: 강제 flush 금지·담당 보고·폐색 원인 확인과 처방(tPA 등) 대기' },
    'cvc-chlorhexidine-allergy':   { cath: '비터널형 CVC 3루멘', site: '우측 내경정맥', exposed: 12.0, lumens: 3, chgAllergy: true, note: '클로르헥시딘 접촉 피부염 병력 — 즉시 소독제를 멈추고 생리식염수로 씻어낸 뒤 알레르기를 보고하고 대체 소독제(포비돈 등)를 담당에게 확인' },
    'cvc-anxious-refuse':          { cath: '비터널형 CVC 3루멘', site: '좌측 내경정맥', exposed: 13.0, lumens: 3, refuse: true, note: '불안·드레싱 거부 — 절차를 단계적으로 설명하고 불안을 완화한 뒤 동의를 얻어 시행, 필요 시 담당과 상의' },
    'cvc-hub-scrub-time':          { cath: '비터널형 CVC 3루멘', site: '우측 내경정맥', exposed: 12.5, lumens: 3, note: 'CVC lumen 사용 전 hub 소독 — 클로르헥시딘으로 15초 이상 문질러(scrub the hub) 완전히 건조 후 연결' },
    'cvc-elderly-frail':           { cath: '비터널형 CVC 2루멘', site: '좌측 쇄골하정맥', exposed: 11.5, lumens: 2, frail: true, note: '고령·피부 얇고 피부박탈 위험 — 피부 보호제·실리콘 드레싱으로 대체하고 테이프 제거 방향을 피부에 평행하게' }
  };
  var PRACTICE_CASE = { cath: '비터널형 CVC 3루멘', site: '우측 내경정맥', exposed: 12.5, lumens: 3, note: '연습 — 중환자실 60세 여성 정OO 님, 내경정맥 CVC 유치 중 드레싱 교환 처방 · 노출 길이 12.5 cm · 3루멘 · 투명 드레싱 7일 교체' };
  var PREP_REQ = ['CVC 드레싱 세트(무균 키트)', '2% CHG-70% 알코올 소독액', '멸균 장갑', '마스크(시술자·환자)', '투명 폴리우레탄 드레싱(Tegaderm)', 'CHG 젤 패드', '멸균 거즈', '무균 생리식염수', '연결부 소독 캡', '소독솜·알코올 솜', '청결 장갑', '의료폐기물통', '손소독제', '날짜·시간·서명 라벨', '간호기록지'];
  var PREP_SHORT = ['CVC 드레싱 세트', 'CHG-알코올 소독액', '멸균 장갑', '마스크', '투명 필름 드레싱', 'CHG 젤 패드', '멸균 거즈', '무균 생리식염수', '소독 캡', '소독솜', '청결 장갑', '의료폐기물통', '손소독제', '날짜·서명 라벨', '간호기록지'];
  var PREP_TRAP_SHORT = ['개봉 방치 드레싱', '과산화수소·알코올', '수돗물'];
  var PREP_TRAPS = [
    ['비멸균·개봉 방치 드레싱', '개봉 후 방치되었거나 비멸균인 드레싱은 오염·감염(CLABSI) 위험이 있습니다 — 포장·유효기간을 확인한 멸균 드레싱을 사용합니다 (−2)'],
    ['과산화수소·알코올 단독 소독액', '과산화수소나 알코올 단독은 지속적 항균 효과가 없고 피부 자극이 큽니다 — 2% CHG-70% 알코올 소독액을 사용합니다 (−2)'],
    ['수돗물(생리식염수 대신)', '수돗물은 무균이 아니어서 감염 위험이 있습니다 — 무균 생리식염수를 사용합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 5 + 5 + 5 = 15) */
  var PREP_SLOTS = [
    [0.28, 0.250], [0.39, 0.250], [0.50, 0.250], [0.61, 0.250], [0.72, 0.250],
    [0.28, 0.468], [0.39, 0.468], [0.50, 0.468], [0.61, 0.468], [0.72, 0.468],
    [0.28, 0.680], [0.39, 0.680], [0.50, 0.680], [0.61, 0.680], [0.72, 0.680]
  ];
  var ASK_OPTS = [
    ['open', '“성함이 어떻게 되세요?”라고 개방형으로 물어 대상자 성명을 확인한다', '정답 — 개방형 질문'],
    ['closed', '“OOO 님이세요?”라고 폐쇄형으로 물어 확인한다', '함정 −2 (폐쇄형 질문)']
  ];
  var CHECK_HOTS = [
    ['explain', '목적·절차 설명', '손 들기 수신호 약속', '📢'],
    ['allergy', '알레르기 사정', 'CHG 소독액·테이프 병력', '⚠️'],
    ['infection', '감염 징후 사정', '발열·오한·통증·삼출', '🌡️'],
    ['site', '카테터·노출 확인', '종류·부위·cm·교환일', '📏']
  ];
  /* 클로르헥시딘 알레르기 — STEP 2 분기 (세척·보고·대체 소독제 확인) : [key, 제목, 판정, 전문] */
  var CHG_OPTS = [
    ['povidone', '세척·보고·포비돈 대체', '정답 — 세척·보고·대체', '클로르헥시딘 알레르기 — 즉시 소독제를 멈추고 생리식염수로 씻어낸 뒤 알레르기를 보고하고 대체 소독제(포비돈 등)를 담당에게 확인한다'],
    ['continue', '같은 소독제 계속', '함정 −2 (알레르기·화상 악화)', '같은 소독제를 계속 바른다'],
    ['rub', '문지르고 그냥 드레싱', '함정 −2 (자극이 심해짐)', '문지르고 그냥 드레싱한다'],
    ['skip', '보고 없이 넘어가기', '함정 −2 (보고·대체 필요)', '보고 없이 넘어간다']
  ];
  /* 불안·드레싱 거부 — STEP 2 분기 */
  var REFUSE_OPTS = [
    ['explain', '설명·불안 완화·동의 확인', '정답 — 동의 후 시행', '절차를 단계적으로 설명하고 불안을 완화한 뒤 동의를 얻어 시행하며 필요 시 담당과 상의한다'],
    ['force', '누르고 강제로 시행', '함정 −2 (거부·손상 위험)', '환자를 누르고 강제로 한다'],
    ['silent', '설명 없이 진행', '함정 −2 (불안이 커짐)', '설명 없이 진행한다'],
    ['delay', '교환을 무기한 미룸', '함정 −2 (감염·이탈 위험)', '교환을 무기한 미룬다']
  ];
  /* 소아·움직임 — STEP 2 분기 */
  var PEDS_OPTS = [
    ['soothe', '보호자와 안정·고정 후 교환', '정답 — 천천히 무균 교환', '보호자와 함께 아이를 안정시키고 고개·몸을 고정한 뒤 천천히 무균 교환한다'],
    ['force', '억지로 누르고 빠르게', '함정 −2 (이탈·손상 위험)', '아이를 억지로 누르고 빠르게 끝낸다'],
    ['stop', '울면 그만두고 나중에', '함정 −2 (안정 후 시행해야 함)', '울면 그만두고 나중에 한다'],
    ['loose', '관을 느슨하게 고정', '함정 −2 (이탈 위험)', '관을 느슨하게 고정한다']
  ];
  /* 3/11 마스크 — [key, 제목, 판정] */
  var MASK_OPTS = [
    ['good', '시술자·환자 모두 마스크', '환자 고개 반대 방향', '😷'],
    ['solo', '시술자만 마스크', '함정 −2 (환자 비말)', '🚫'],
    ['none', '마스크 없이 시행', '함정 −2 (감염 위험)', '🚫']
  ];
  /* 4/11 헌 드레싱 제거 방법 — [key, 제목, 판정, 전문] */
  var REMOVE_OPTS = [
    ['parallel', '가장자리→중심·평행 제거', '정답 — 피부와 평행·천천히', '헌 드레싱 가장자리를 잡고 피부와 평행하게(털 나는 방향) 가장자리→중심으로 천천히 떼어낸다 — 카테터 이탈 주의'],
    ['silicone', '보호제·실리콘 대체 제거', '고령·피부 취약 시 정답', '고령·피부 취약 — 피부 보호제를 바르고 실리콘 드레싱으로 대체해 피부와 평행하게 제거한다'],
    ['yank', '위로 세게 잡아당겨 떼기', '함정 −2 (피부박탈·이탈)', '드레싱을 위쪽으로 세게 잡아당겨 한 번에 뗀다'],
    ['alcohol', '알코올로 적셔 문지르기', '함정 −2 (피부 자극·건조)', '알코올로 테이프를 적셔 문지르며 뗀다'],
    ['scissor', '가위로 잘라 제거', '함정 −2 (카테터 손상)', '카테터 옆으로 가위를 넣고 드레싱을 잘라 뗀다']
  ];
  /* 5/11 삽입 부위 사정 — 4개 관찰 핫스팟 */
  var ASSESS_HOTS = [
    ['redness', '발적·종창·열감·압통', '삽입 부위 사정', '🔴'],
    ['drainage', '화농성 삼출·출혈', '체액 누출 확인', '💧'],
    ['suture', '봉합사·노출 길이', '고정 상태 확인', '🧵'],
    ['compare', '이전 기록과 비교', '이동·이탈 여부', '📋']
  ];
  /* CLABSI 의심(발열·오한·발적·농성 삼출) — STEP 5 분기 */
  var CLABSI_OPTS = [
    ['report', '혈액배양 2세트·즉시 보고', '정답 — 배양·보고', 'CLABSI를 의심해 혈액배양 2세트를 채혈하고 담당에게 즉시 보고해 항생제·제거 여부를 결정한다'],
    ['antipyretic', '해열제만 주고 관찰', '함정 −2 (배양·항생제 필요)', '해열제만 주고 관찰한다'],
    ['silent', '드레싱만 갈고 미보고', '함정 −2 (보고·배양 필요)', '드레싱만 갈고 보고하지 않는다'],
    ['remove', '임의 제거하고 귀가', '함정 −2 (의료진 결정 필요)', '카테터를 임의 제거하고 귀가시킨다']
  ];
  /* 카테터 부분 이탈 — STEP 5 분기 */
  var PULLED_OPTS = [
    ['hold', '밀어 넣지 말고 길이 확인·보고', '정답 — 즉시 보고', '카테터를 다시 밀어 넣지 말고 삽입 길이를 확인해 담당에게 즉시 보고한다'],
    ['push', '다시 밀어 넣어 고정', '함정 −2 (감염·공기색전·손상)', '카테터를 다시 밀어 넣어 고정한다'],
    ['cover', '그냥 드레싱만 붙임', '함정 −2 (이탈 보고 필요)', '그냥 드레싱만 붙인다'],
    ['pull', '잡고 세게 당김', '함정 −2 (손상·출혈 위험)', '카테터를 잡고 세게 당긴다']
  ];
  /* 6/11 멸균 키트 개봉 — [key, 제목, 판정, 전문] */
  var OPEN_OPTS = [
    ['edge', '가장자리 2.5cm 바깥 개봉', '정답 — 가장자리 2.5cm 바깥', '멸균 키트 포장의 가장자리 2.5cm 바깥을 잡고 벗겨서 개봉한다'],
    ['tear', '중앙부터 찢어 열기', '함정 −2 (무균술 위반)', '포장을 중앙부터 빠르게 찢어 연다'],
    ['blow', '입으로 불어 열기', '함정 −2 (오염)', '입으로 불어 포장을 연다'],
    ['table', '비소독 침대 위에서 개봉', '함정 −2 (오염)', '키트를 소독하지 않은 침대 위에 올려 개봉한다']
  ];
  /* 7/11 소독액·방법 — [key, 제목, 판정, 전문] */
  var CLEAN_OPTS = [
    ['chg', '2% CHG-알코올 중심→바깥', '정답 — 30초 이상·자연 건조', '2% CHG-70% 알코올로 삽입 부위 중심에서 바깥으로 원형·격자로 30초 이상 충분히 문지른 뒤 완전히 자연 건조한다'],
    ['povidone', '포비돈-요오드 대체', '알레르기 시 정답', '클로르헥시딘 알레르기 — 포비돈-요오드로 대체 소독하고 담당에게 확인한다'],
    ['alcohol', '알코올 솜 한 번 닦기', '함정 −2 (접촉 시간·범위 부족)', '알코올 솜으로 한 번만 살짝 닦는다'],
    ['backward', '바깥→중심으로 문지르기', '함정 −2 (오염 확산)', '바깥(오염)에서 중심으로 문지른다']
  ];
  /* 8/11 드레싱 적용 — [key, 제목, 판정, 전문] */
  var APPLY_OPTS = [
    ['transparent', 'CHG 젤 패드 + 투명 드레싱', '정답 — 허브까지 공기방울 없이', '완전 건조 후 CHG 젤 패드를 삽입 부위에 놓고 투명 폴리우레탄 드레싱을 주름·공기방울 없이 허브까지 밀착한다'],
    ['gauze', '멸균 거즈 드레싱(48시간)', '삼출·출혈 시 정답', '삼출·출혈이 있어 멸균 거즈 드레싱으로 덮고 48시간 이내 교체한다'],
    ['damp', '마르기 전에 바로 덮기', '함정 −2 (미건조 — 자극·감염)', '소독제가 아직 마르지 않았는데 바로 드레싱을 덮는다'],
    ['hubopen', '허브는 노출한 채 덮기', '함정 −2 (허브까지 덮어야 함)', '카테터 허브는 노출한 채 삽입 부위만 덮는다'],
    ['bubble', '공기방울 남은 채 붙이기', '함정 −2 (밀착 불량)', '공기방울이 남은 채 드레싱을 붙인다']
  ];
  /* 9/11 허브 소독 방법 — [key, 제목, 판정, 전문] */
  var HUB_OPTS = [
    ['scrub', '15초 이상 scrub the hub', '정답 — 15초 이상·완전 건조', '클로르헥시딘으로 15초 이상 문질러 소독(Scrub the hub)하고 완전히 건조 후 연결한다'],
    ['once', '한 번 살짝 닦고 연결', '함정 −2 (접촉 시간 부족)', '알코올 솜으로 한 번 살짝 닦고 바로 연결한다'],
    ['caponly', '소독 없이 새 캡만', '함정 −2 (허브 오염)', '소독 없이 새 캡만 끼운다'],
    ['wetwipe', '물티슈로 닦고 연결', '함정 −2 (소독 효과 없음)', '물티슈로 닦고 연결한다']
  ];
  /* 공기색전 — STEP 9 분기 (즉시 clamp·100% 산소·왼쪽 Trendelenburg) */
  var AIR_OPTS = [
    ['clamp', 'clamp·100% 산소·왼쪽 Trendelenburg', '정답 — 응급팀 호출', '즉시 연결부를 clamp하고 100% 산소를 주며 왼쪽 Trendelenburg 자세로 응급팀을 호출한다'],
    ['sit', '환자를 앉혀 숨을 쉬게', '함정 −2 (왼쪽 Trendelenburg 필요)', '환자를 앉혀 숨을 쉬게 한다'],
    ['open', '연결부를 열어 확인', '함정 −2 (공기 유입 증가)', '연결부를 열어 확인한다'],
    ['o2off', '산소를 끄고 관찰', '함정 −2 (100% 산소 필요)', '산소를 끄고 관찰한다']
  ];
  /* PICC 주입 저항·폐색 — STEP 9 분기 */
  var OCCL_OPTS = [
    ['report', '강제 flush 금지·담당 보고', '정답 — 원인 확인·처방', '강제 flush하지 말고 담당에게 보고해 폐색 원인 확인·처방(tPA 등)을 받는다'],
    ['flush', '생리식염수를 힘껏 밀어 넣기', '함정 −2 (혈전 이동·파열)', '생리식염수를 힘껏 밀어 넣는다'],
    ['shake', '카테터를 흔들어 다시 넣기', '함정 −2 (손상·감염 위험)', '카테터를 흔들어 다시 넣는다'],
    ['discard', '그냥 사용 안 하고 버리기', '함정 −2 (의료진 평가 필요)', '그냥 사용하지 말고 버린다']
  ];
  var RECORD_RESPS_UI = [
    'CVC를 임의로 만지거나 당기지 않고 드레싱이 젖지 않게 하며 통증·발열 시 즉시 알리도록 교육함',
    '드레싱 교환 중 통증·출혈·이상 반응 없음 — 체위 편안하게 정리함',
    '삽입 부위 소독 후 피부 자극·알레르기 반응 없음 — 드레싱 밀착 양호',
    '허브 소독 후 루멘 개통·고정 상태 양호, 소독 캡 적용함'
  ];
  var REMOVE_LABEL = { parallel: '가장자리→중심·피부와 평행 제거', silicone: '피부 보호제·실리콘 드레싱 대체 제거', yank: '세게 잡아당김', alcohol: '알코올로 적셔 제거', scissor: '가위로 잘라 제거' };
  var CLEAN_LABEL = { chg: '2% CHG-70% 알코올', povidone: '포비돈-요오드(대체)', alcohol: '알코올 솜 한 번', backward: '바깥→중심' };
  var APPLY_LABEL = { transparent: 'CHG 젤 패드 + 투명 폴리우레탄 드레싱', gauze: '멸균 거즈 드레싱(48시간 교체)', damp: '미건조 드레싱', hubopen: '허브 노출 드레싱', bubble: '공기방울 드레싱' };
  var HUB_LABEL = { scrub: '15초 이상 scrub the hub', once: '한 번 살짝 닦음', caponly: '소독 없이 캡만', wetwipe: '물티슈' };

  /* ── v2.62.0 직접 조작형 좌표(POS) ──────────────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.cvc-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소(핫스팟·드래그 아이템)는 x ≥ 0.37에 둔다.
     핫스팟/아이템 박스는 가로 0.10·세로 0.164 비율이므로 중심 간격 ≥ 0.14(가로)·0.18(세로). */
  var POS = {
    /* 2/11 check — cvc_supplies */
    askOpen: { x: 0.42, y: 0.085 }, askClosed: { x: 0.56, y: 0.085 },
    ckExplain: { x: 0.70, y: 0.085 }, ckAllergy: { x: 0.84, y: 0.085 },
    ckInfection: { x: 0.70, y: 0.30 }, ckSite: { x: 0.84, y: 0.30 },
    bandItem: { x: 0.42, y: 0.30 }, rxZone: { x: 0.872, y: 0.652, rx: 0.09, ry: 0.2 },   /* v2.62.0 — 우측 실제 처방지 클립보드(78.2~96.2% × 45.2~85.2%) 위로 */
    evA: { x: 0.44, y: 0.64 }, evB: { x: 0.62, y: 0.64 }, evC: { x: 0.44, y: 0.86 }, evD: { x: 0.62, y: 0.86 },
    /* 3/11 protect — cvc_supplies */
    maskGood: { x: 0.42, y: 0.085 }, maskSolo: { x: 0.56, y: 0.085 }, maskNone: { x: 0.70, y: 0.085 },
    posHot: { x: 0.84, y: 0.085 },
    curtainItem: { x: 0.90, y: 0.26 }, curtainZone: { x: 0.62, y: 0.36, rx: 0.08, ry: 0.10 },
    padItem: { x: 0.90, y: 0.50 }, padZone: { x: 0.62, y: 0.60, rx: 0.085, ry: 0.10 },
    gloveItem: { x: 0.90, y: 0.80 }, gloveZone: { x: 0.44, y: 0.80, rx: 0.075, ry: 0.085 },
    /* 4/11 remove — cvc_assess */
    rmParallel: { x: 0.42, y: 0.085 }, rmSilicone: { x: 0.56, y: 0.085 }, rmYank: { x: 0.70, y: 0.085 }, rmAlcohol: { x: 0.84, y: 0.085 },
    rmScissor: { x: 0.42, y: 0.30 },
    peel: { x: 0.54, y: 0.48, rx: 0.07, ry: 0.12 },
    guardHot: { x: 0.70, y: 0.30 }, inspectHot: { x: 0.84, y: 0.30 },
    doffZone: { x: 0.64, y: 0.86, rx: 0.07, ry: 0.075 },
    gloveDoffItem: { x: 0.78, y: 0.86 }, bareTrap: { x: 0.42, y: 0.86 },
    /* 5/11 assess — cvc_assess */
    asRedness: { x: 0.42, y: 0.085 }, asDrainage: { x: 0.56, y: 0.085 }, asSuture: { x: 0.70, y: 0.085 }, asCompare: { x: 0.84, y: 0.085 },
    rulerItem: { x: 0.90, y: 0.30 }, lenZone: { x: 0.50, y: 0.57, rx: 0.055, ry: 0.085 },
    /* 6/11 open — cvc_supplies */
    opEdge: { x: 0.42, y: 0.085 }, opTear: { x: 0.56, y: 0.085 }, opBlow: { x: 0.70, y: 0.085 }, opTable: { x: 0.84, y: 0.085 },
    openGloveZone: { x: 0.64, y: 0.44, rx: 0.075, ry: 0.10 },
    sterileGloveItem: { x: 0.90, y: 0.36 }, openTouchTrap: { x: 0.90, y: 0.62 },
    /* 7/11 clean — cvc_clean */
    clChg: { x: 0.42, y: 0.085 }, clPovidone: { x: 0.56, y: 0.085 }, clAlcohol: { x: 0.70, y: 0.085 }, clBackward: { x: 0.84, y: 0.085 },
    clean: { x: 0.50, y: 0.49, rx: 0.135, ry: 0.185 },
    dryHot: { x: 0.84, y: 0.34 }, blowTrap: { x: 0.84, y: 0.58 },
    /* 8/11 apply — cvc_dressing */
    apTransparent: { x: 0.42, y: 0.085 }, apGauze: { x: 0.56, y: 0.085 }, apDamp: { x: 0.70, y: 0.085 }, apHubopen: { x: 0.84, y: 0.085 },
    bubbleTrap: { x: 0.42, y: 0.86 }, recordHot: { x: 0.56, y: 0.86 }, dryCheckHot: { x: 0.70, y: 0.86 },
    siteZone: { x: 0.50, y: 0.50, rx: 0.05, ry: 0.07 },
    filmZone: { x: 0.50, y: 0.46, rx: 0.115, ry: 0.20 },
    labelZone: { x: 0.635, y: 0.665, rx: 0.04, ry: 0.06 },
    applyItem: { x: 0.90, y: 0.34 },
    /* 9/11 hub — cvc_dressing */
    hbScrub: { x: 0.42, y: 0.085 }, hbOnce: { x: 0.56, y: 0.085 }, hbCaponly: { x: 0.70, y: 0.085 }, hbWetwipe: { x: 0.84, y: 0.085 },
    lumenHot: { x: 0.42, y: 0.30 }, freqHot: { x: 0.84, y: 0.30 },
    hubScrub: { x: 0.49, y: 0.56, rx: 0.055, ry: 0.09 },
    capItem: { x: 0.90, y: 0.56 }, capZone: { x: 0.46, y: 0.87, rx: 0.075, ry: 0.07 },
    /* 10/11 finish — cvc_supplies */
    fiPosition: { x: 0.42, y: 0.085 }, fiEdu: { x: 0.56, y: 0.085 }, fiCheck: { x: 0.70, y: 0.085 },
    wasteOldItem: { x: 0.42, y: 0.52 }, wasteGloveItem: { x: 0.42, y: 0.74 },
    finWasteZone: { x: 0.60, y: 0.68, rx: 0.055, ry: 0.08 },
    trashTrap: { x: 0.90, y: 0.86 }
  };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'kit': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="26" rx="5" ' + f('#eef5fb') + o + '/><rect x="11" y="17" width="10" height="16" rx="2.4" ' + f('#ffffff') + o + '/><rect x="24" y="17" width="16" height="6" rx="2" ' + f('#d6ecfb') + o + '/><rect x="24" y="27" width="16" height="6" rx="2" ' + f('#d6ecfb') + o + '/><path d="M13 22 h6 M13 27 h4" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'chg': return '<svg viewBox="0 0 48 48"><rect x="19" y="6" width="10" height="14" rx="2.4" ' + f('#ffffff') + o + '/><path d="M24 20 v8" stroke="' + OUT + '" stroke-width="4.4" stroke-linecap="round"/><rect x="15" y="28" width="18" height="14" rx="4" ' + f('#f7d9a8') + o + '/><path d="M19 35 h10" stroke="#c9811f" stroke-width="2" stroke-linecap="round"/><path d="M35 11 l4 -3 M37 18 l5 -1 M32 6 l2 -4" stroke="#e0b23c" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'peroxide': return '<svg viewBox="0 0 48 48"><rect x="14" y="16" width="16" height="26" rx="4" ' + f('#f7e3b8') + o + '/><rect x="18" y="6" width="8" height="10" rx="2" ' + f('#ffffff') + o + '/><path d="M18 26 h8 M18 32 h8" stroke="#c9811f" stroke-width="2" stroke-linecap="round"/><path d="M8 9 L40 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'tapwater': return '<svg viewBox="0 0 48 48"><path d="M10 20 h16 v10 a6 6 0 0 1 -6 6 h-4 a6 6 0 0 1 -6 -6 z" ' + f('#e3f4fb') + o + '/><path d="M26 24 h8 v-8 h6" fill="none" ' + o + '/><path d="M33 22 c-2 3 -2 5 0 6 c2 -1 2 -3 0 -6 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.4"/><path d="M8 9 L40 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'opendress': return '<svg viewBox="0 0 48 48"><rect x="9" y="13" width="28" height="24" rx="4" ' + f('#ffe9ee') + o + '/><path d="M15 20 h16 M15 26 h16" stroke="#c58a99" stroke-width="2" stroke-linecap="round"/><path d="M37 11 L45 19 L41 22 L35 16" ' + f('#ffffff') + o + '/><path d="M8 9 L40 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'sgloves': return '<svg viewBox="0 0 48 48"><path d="M13 31 V17 a3 3 0 0 1 6 0 v5 V12 a3 3 0 0 1 6 0 v9 V11 a3 3 0 0 1 6 0 v12 V18 a3 3 0 0 1 6 0 v12 c0 9 -5 13 -12 13 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#9fd0f5') + o + '/><path d="M11 31 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/><path d="M19 37 h10" stroke="#3d7fb0" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'mask': return '<svg viewBox="0 0 48 48"><path d="M13 16 C18 13 30 13 35 16 V30 C30 35 18 35 13 30 Z" ' + f('#cfe9fb') + o + '/><path d="M13 19 C8 18 6 22 8 26 M35 19 C40 18 42 22 40 26" fill="none" ' + o + '/><path d="M17 21 h14 M17 25 h14 M17 29 h14" stroke="#7fb4e0" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'film': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="6" ' + f('#dff2fb') + o + '/><rect x="14" y="16" width="20" height="16" rx="4" ' + f('#ffffff') + o + '/><path d="M18 22 h12 M18 26 h8" stroke="#9fc1de" stroke-width="1.8" stroke-linecap="round"/><path d="M36 30 l5 5 l-4 3 l-4 -4" ' + f('#ffffff') + o + '/></svg>';
      case 'chgpad': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" ' + f('#f7e3b8') + o + '/><circle cx="24" cy="24" r="8" ' + f('#ffffff') + o + '/><path d="M24 19 v10 M19 24 h10" stroke="#c9811f" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><path d="M10 15 L34 10 L40 32 L16 38 Z" ' + f('#ffffff') + o + '/><path d="M15 22 L35 18 M17 29 L37 25" stroke="#9fc1de" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="15" y="16" width="14" height="26" rx="5" ' + f('#eaf6ff') + o + '/><rect x="19" y="7" width="6" height="9" rx="2" ' + f('#ffffff') + o + '/><rect x="18" y="23" width="8" height="9" rx="2" ' + f('#d6ecfb') + o + '/><circle cx="37" cy="30" r="5" ' + f('#ffffff') + o + '/><path d="M36 34 c-2 3 -2 5 0 6 c2 -1 2 -3 0 -6 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.4"/></svg>';
      case 'cap': return '<svg viewBox="0 0 48 48"><rect x="14" y="18" width="20" height="16" rx="5" ' + f('#9fd0f5') + o + '/><rect x="18" y="10" width="12" height="8" rx="2.4" ' + f('#ffffff') + o + '/><path d="M19 26 h10" stroke="#3d7fb0" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><path d="M12 36 L30 12" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="10" r="5" ' + f('#ffffff') + o + '/><path d="M20 40 L38 16" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="14" r="5" ' + f('#ffffff') + o + '/></svg>';
      case 'biowaste': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="9" y="9" width="30" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M19 23 L29 33 M29 23 L19 33" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'label': return '<svg viewBox="0 0 48 48"><path d="M10 16 h28 v18 h-20 l-8 -9 z" ' + f('#fff7d9') + o + '/><path d="M18 22 h14 M18 27 h10" stroke="#c9a93e" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'catheter': return '<svg viewBox="0 0 48 48"><path d="M10 38 C16 30 18 20 28 16 C34 13 40 15 40 20" fill="none" stroke="' + OUT + '" stroke-width="4.4" stroke-linecap="round"/><path d="M10 38 C16 30 18 20 28 16 C34 13 40 15 40 20" fill="none" stroke="#cfe9fb" stroke-width="2" stroke-linecap="round"/><rect x="30" y="26" width="12" height="8" rx="2.4" ' + f('#9fd0f5') + o + '/><path d="M33 36 l4 6 M37 34 l2 7" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'curtain': return '<svg viewBox="0 0 48 48"><path d="M7 8 h34" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/><path d="M10 8 C12 22 8 34 14 42 L20 42 C18 32 20 20 18 8 Z" ' + f('#bfe0f6') + o + '/><path d="M24 8 C26 22 22 34 28 42 L34 42 C32 32 34 20 32 8 Z" ' + f('#9fc8e8') + o + '/><path d="M38 8 C40 18 38 26 42 34" fill="none" ' + o + '/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="5" y="17" width="38" height="14" rx="4" ' + f('#e8f6ff') + o + '/><rect x="14" y="21" width="20" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M18 24 h12" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="24" r="2" fill="#5ea8e8"/></svg>';
      case 'pad': return '<svg viewBox="0 0 48 48"><path d="M9 16 L37 12 L41 32 L13 37 Z" ' + f('#bfe0f6') + o + '/><path d="M15 23 L35 20 M17 30 L33 28" stroke="#7fb4e0" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'ruler': return '<svg viewBox="0 0 48 48"><rect x="5" y="16" width="38" height="16" rx="3" ' + f('#ffffff') + o + '/><path d="M12 16 v6 M18 16 v8 M24 16 v6 M30 16 v8 M36 16 v6" stroke="#2f79bf" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'olddress': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="6" ' + f('#e8d2ae') + o + '/><rect x="15" y="16" width="18" height="16" rx="3" ' + f('#c99e6a') + o + '/><path d="M15 30 L33 16" stroke="#8f6a42" stroke-width="2" stroke-dasharray="3 3"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/개봉|비멸균|방치/.test(n)) return 'opendress';
    if (/과산화수소/.test(n)) return 'peroxide';
    if (/수돗물/.test(n)) return 'tapwater';
    if (/CHG.*알코올|클로르헥시딘/.test(n)) return 'chg';
    if (/드레싱 세트|키트/.test(n)) return 'kit';
    if (/CHG 젤|젤 패드/.test(n)) return 'chgpad';
    if (/멸균 장갑/.test(n)) return 'sgloves';
    if (/청결 장갑/.test(n)) return 'gloves';
    if (/마스크/.test(n)) return 'mask';
    if (/투명/.test(n)) return 'film';
    if (/거즈/.test(n)) return 'gauze';
    if (/생리식염수/.test(n)) return 'saline';
    if (/캡/.test(n)) return 'cap';
    if (/소독솜|알코올 솜|솜/.test(n)) return 'swab';
    if (/폐기물통/.test(n)) return 'biowaste';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/라벨/.test(n)) return 'label';
    if (/기록지/.test(n)) return 'record';
    if (/CVC|PICC|카테터/.test(n)) return 'catheter';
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
    var p = { name: '김OO', sex: '여', age: 60, regNo: '20261225', birth: '1966-05-14', room: '중환자실', dx: '중심정맥관(CVC) 유치 — 드레싱 교환', cc: '팔에 관이 있는 게 조금 불편해요' };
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
    if (!ord) ord = '중심정맥관(CVC) 드레싱 교환 처방 — 2% CHG-알코올 소독 후 투명 폴리우레탄 드레싱으로 교환하고 날짜·시간·서명을 표시하세요.';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtCm(v) { return (Math.round(Number(v) * 10) / 10).toFixed(1); }
  function cathLabel() { return '중심정맥관(' + S.cath + ')'; }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygList() { return { main: newHyg(), mid: newHyg(), fin: newHyg() }; }
  /* v2.62.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { ask: '', askOk: false, wri: false, explain: false, allergy: false, infection: false, site: false, ev: '', evOk: false }; }
  function newProtect() { return { mask: '', maskOk: false, position: false, curtain: false, pad: false, glove: false }; }
  function newRemove() { return { opt: '', optOk: false, peelProg: 0, peeled: false, guard: false, inspect: false, glove: false, bare: false }; }
  function newAssess() { return { rows: { redness: false, drainage: false, suture: false, compare: false }, lenChecked: false, lenVal: LEN_MIN, lenSet: false, lenOk: false, ev: '', evOk: false }; }
  function newOpen() { return { opt: '', optOk: false, glove: false, touch: false }; }
  function newClean() { return { opt: '', optOk: false, prog: 0, scrubbed: false, dry: false, blew: false }; }
  function newApply() { return { opt: '', optOk: false, gel: false, film: false, label: false, dry: false, record: false, bubble: false }; }
  function newHub() { return { ev: '', evOk: false, opt: '', optOk: false, prog: 0, scrubbed: false, lumen: false, cap: false, freq: false }; }
  function newFinish() { return { position: false, edu: false, check: false, waste: false, tidy: false, trash: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  function evType() { if (!S) return ''; if (S.chgAllergy) return 'chg'; if (S.refuse) return 'refuse'; if (S.peds) return 'peds'; return ''; }
  function evOpts() { var k = evType(); return k === 'chg' ? CHG_OPTS : (k === 'refuse' ? REFUSE_OPTS : (k === 'peds' ? PEDS_OPTS : [])); }
  function evGood() { var k = evType(); return k === 'chg' ? 'povidone' : (k === 'refuse' ? 'explain' : 'soothe'); }
  function evRevealed() {
    if (!S || !evType()) return false;
    if (evType() === 'chg') return !!S.check.allergy;
    if (evType() === 'refuse') return !!(S.check.explain && S.check.allergy);
    return !!S.check.explain;
  }
  function evTitle() {
    if (evType() === 'chg') return '클로르헥시딘 알레르기 — 대상자: “소독약 바른 부위가 빨갛고 가려워요.” 클로르헥시딘 접촉 피부염 병력이 있습니다!';
    if (evType() === 'refuse') return '불안·드레싱 거부 — 대상자: “관이 빠질까 봐 무서워서 만지지도 못해요…”';
    if (evType() === 'peds') return '소아 — 대상자(보호자 동반): “아이가 관을 만지려고 하고 울며 몸을 움직여요…”';
    return '';
  }
  function assessEvType() { if (!S) return ''; if (S.clabsi) return 'clabsi'; if (S.pulled) return 'pulled'; return ''; }
  function assessEvOpts() { return assessEvType() === 'clabsi' ? CLABSI_OPTS : (assessEvType() === 'pulled' ? PULLED_OPTS : []); }
  function assessEvGood() { return assessEvType() === 'clabsi' ? 'report' : 'hold'; }
  function assessEvRevealed() {
    if (!S || !assessEvType()) return false;
    if (assessEvType() === 'clabsi') return !!(S.assess.rows.redness && S.assess.rows.drainage);
    return !!(S.assess.rows.suture || S.assess.lenChecked);
  }
  function assessEvTitle() {
    if (assessEvType() === 'clabsi') return '발열 38.6℃·오한·삽입 부위 발적·농성 삼출 — CLABSI(카테터 관련 혈류감염)가 의심됩니다!';
    if (assessEvType() === 'pulled') return '드레싱을 떼던 중 카테터가 2cm 빠져나와 보입니다 — 카테터가 부분 이탈했습니다!';
    return '';
  }
  function hubEvType() { if (!S) return ''; if (S.airEmbolism) return 'air'; if (S.occlusion) return 'occl'; return ''; }
  function hubEvOpts() { return hubEvType() === 'air' ? AIR_OPTS : (hubEvType() === 'occl' ? OCCL_OPTS : []); }
  function hubEvGood() { return hubEvType() === 'air' ? 'clamp' : 'report'; }
  function hubEvTitle() {
    if (hubEvType() === 'air') return '연결부를 여는 순간 환자가 갑자기 흉통·호흡곤란·저혈압을 호소합니다 — 공기색전이 의심됩니다!';
    if (hubEvType() === 'occl') return '생리식염수 주입 시 저항이 있고 통증이 있습니다 — PICC 폐색이 의심됩니다!';
    return '';
  }
  function removeCorrect() { return S && S.frail ? 'silicone' : 'parallel'; }
  function cleanCorrect() { return S && S.chgAllergy ? 'povidone' : 'chg'; }
  function applyCorrect() { return S && S.exudate ? 'gauze' : 'transparent'; }
  function recordChecks() {
    var head = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다';
    var c2 = '중심정맥관 드레싱 교환의 목적·절차를 설명하고 손 들기 수신호를 약속했으며 클로르헥시딘·테이프 알레르기와 감염 징후·노출 길이를 사정했다';
    var c3 = '프라이버시를 보호하고 시술자·환자 모두 마스크를 착용(환자는 고개 반대 방향)하게 하며 방수포·청결 장갑을 준비했다';
    var c4 = '헌 드레싱을 가장자리→중심·털 나는 방향으로 피부와 평행하게 천천히 제거하고 카테터 이탈을 방지했으며 청결 장갑을 뒤집어 벗었다 — 노출 길이 ' + fmtCm(S.exposed) + ' cm';
    var c5 = '삽입 부위의 발적·종창·열감·압통·삼출물·봉합사와 노출 길이를 사정하고 이전 기록과 비교했다';
    var c6 = '두 번째 손위생 후 멸균 키트를 가장자리 2.5cm 바깥을 잡아 개봉하고 멸균 장갑을 무균적으로 착용했다';
    var c7 = (S.clean.optOk ? CLEAN_LABEL[S.clean.opt] : '2% CHG-70% 알코올') + '로 삽입 부위 중심에서 바깥으로 30초 이상 마찰 소독하고 완전히 자연 건조했다';
    var c8 = (S.apply.optOk ? APPLY_LABEL[S.apply.opt] : 'CHG 젤 패드 + 투명 폴리우레탄 드레싱') + '으로 허브까지 공기방울 없이 밀착하고 날짜·시간·서명 라벨을 붙여 교환일을 기록했다';
    var c9 = '허브를 15초 이상 scrub the hub 후 소독 캡을 적용하고 루멘 개통·고정 상태를 확인했으며 분리배출·체위 정리·교육·마무리 손위생(6단계)을 시행했다';
    return [head, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '정OO(여/60). 중환자실 입원 중 “팔에 관이 있는 게 조금 불편해요”라고 함. 처방: 중심정맥관(CVC) 드레싱 교환 — 2% CHG-알코올 소독 후 투명 폴리우레탄 드레싱으로 교환하고 날짜·시간·서명을 표시하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 25, name: '25 중심정맥관(CVC) 드레싱·관리', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      cath: cs.cath, site: cs.site, exposed: cs.exposed, lumens: cs.lumens || 3,
      chgAllergy: !!cs.chgAllergy, refuse: !!cs.refuse, peds: !!cs.peds, clabsi: !!cs.clabsi, exudate: !!cs.exudate,
      pulled: !!cs.pulled, airEmbolism: !!cs.airEmbolism, occlusion: !!cs.occlusion, frail: !!cs.frail, temp: cs.temp || 0,
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: newHygList(),
      check: newCheck(), protect: newProtect(), remove: newRemove(), assess: newAssess(), open: newOpen(), clean: newClean(), apply: newApply(), hub: newHub(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'cvc-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.cvc-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — assets/cvc/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function cvcimg(href, x, y, w, h, fit) {
    return '<image href="assets/cvc/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function cvcSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#f5f1e8"/>' + cvcimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return cvcSceneImg('cvc_supplies.webp'); }
  function assessScene() { return cvcSceneImg('cvc_assess.webp'); }
  function cleanScene() { return cvcSceneImg('cvc_clean.webp'); }
  function dressingScene() { return cvcSceneImg('cvc_dressing.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="cvc-root" id="cvc-root">' +
      '<header class="cvc-top">' +
        '<button type="button" class="cvc-home" data-act="cvc-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="cvc-ttl"><small>확장 임상 술기 25 · 중심정맥관(CVC) 드레싱·관리</small><b>중심정맥관(CVC) 드레싱·관리 · 삽입 부위 사정 · 2% CHG 소독 · 투명 드레싱</b></div>' +
        '<div class="cvc-hudsp"></div>' +
        '<div class="cvc-hudright">' +
          '<button type="button" class="cvc-pill" id="cvc-hyg-soap" data-act="cvc-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="cvc-pill" id="cvc-hyg-gel" data-act="cvc-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="cvc-clock">⏱ <span id="cvc-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="cvc-score" id="cvc-score">100<small>점</small><em id="cvc-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="cvc-chartbtn" data-act="cvc-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="cvc-stepbar"><b id="cvc-steplabel">1/11 물품 준비</b><button type="button" class="cvc-rxchip" id="cvc-rxchip" aria-label="현재 처방"></button><div class="cvc-prog" id="cvc-prog"></div></div>' +
      '<div class="cvc-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="cvc-inst-tx"></p><div class="cvc-ctawrap" id="cvc-cta"></div></div>' +
      '<div class="cvc-body">' +
        '<main class="cvc-stage" id="cvc-stage">' +
          '<div class="cvc-frame" id="cvc-frame">' +
            '<svg class="cvc-svg" id="cvc-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="cvc-ov" id="cvc-ov"></div>' +
          '</div>' +
          '<div class="cvc-toasts" id="cvc-toasts"></div>' +
        '</main>' +
        '<aside class="cvc-tray" id="cvc-tray">' +
          '<div class="cvc-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="cvc-traytitle">필요한 물품</span></b><small id="cvc-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="cvc-tray-list" id="cvc-tray-list"></div>' +
          '<div class="cvc-tray-ind" id="cvc-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="cvc-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--cvc-vh', h + 'px');
      M.root.style.setProperty('--cvc-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#cvc-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#cvc-elapsed'), score: host.querySelector('#cvc-score'), delta: host.querySelector('#cvc-delta'),
      hygSoap: host.querySelector('#cvc-hyg-soap'), hygGel: host.querySelector('#cvc-hyg-gel'),
      steplabel: host.querySelector('#cvc-steplabel'), prog: host.querySelector('#cvc-prog'), instTx: host.querySelector('#cvc-inst-tx'),
      stage: host.querySelector('#cvc-stage'), frame: host.querySelector('#cvc-frame'), svg: host.querySelector('#cvc-svg'), ov: host.querySelector('#cvc-ov'),
      cta: host.querySelector('#cvc-cta'), toasts: host.querySelector('#cvc-toasts'), tray: host.querySelector('#cvc-tray'), trayList: host.querySelector('#cvc-tray-list'),
      trayInd: host.querySelector('#cvc-tray-ind'), trayTitle: host.querySelector('#cvc-traytitle'), traySub: host.querySelector('#cvc-traysub'), fx: host.querySelector('#cvc-fx'),
      rxchip: host.querySelector('#cvc-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('cvc-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '25cvc|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__CVCSIM_SESSION && window.__CVCSIM_SESSION.key === sessionKey && window.__CVCSIM_SESSION.S && !window.__CVCSIM_SESSION.S.done) {
      S = window.__CVCSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(25);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__CVCSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['cvc_supplies.webp', 'cvc_assess.webp', 'cvc_clean.webp', 'cvc_dressing.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/cvc/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-cvcsim', '1');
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
    document.documentElement.removeAttribute('data-cvcsim');
    M = null;
    if (!keepSession) { window.__CVCSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ cvcsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__CVCSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-cvcsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('cvc-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--cvc-fw', w + 'px');
    M.root.style.setProperty('--cvc-fl', fl + 'px');
    M.root.style.setProperty('--cvc-ft', ft + 'px');
    M.root.style.setProperty('--cvc-fh', h + 'px');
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
    if (id === 'open') return S.hygList.mid.count > 0 ? '' : 'mid';
    if (id === 'finish') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'open') return S.hygList.mid.count > 0;
    if (id === 'finish') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'cvc-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="cvc-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('cvc-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">CVC</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'cvc');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 눌러 카트에 담으세요 — 비멸균·개봉 방치 드레싱, 과산화수소·알코올 단독, 수돗물은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.askOk) return '대상자 확인 — 개방형 질문 핫스팟(“성함이 어떻게 되세요?”)을 누르세요. 폐쇄형 질문 −2!';
      if (!c.wri) return '입원팔찌 아이템을 처방 대조 구역(점선)으로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!c.explain) return '대상자에게 드레싱 교환의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속하는 핫스팟을 누르세요.';
      if (!c.allergy) return '클로르헥시딘 소독액·접착 테이프 알레르기 병력 사정 핫스팟을 누르세요.';
      if (!c.infection) return '발열·오한·삽입 부위 통증·삼출 등 감염 징후 사정 핫스팟을 누르세요.';
      if (!c.site) return '카테터 종류·삽입 부위·노출 길이(cm)·교환 예정일 확인 핫스팟을 누르세요.';
      if (evType() && evRevealed() && !c.evOk) return '⚠ ' + esc(evTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '손위생·대상자 확인·설명·알레르기/감염 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var p = S.protect;
      if (!p.maskOk) return '마스크 핫스팟 3개 중 올바른 방법을 누르세요 — 시술자·환자 모두 마스크를 착용하고 환자는 고개를 반대 방향으로!';
      if (!p.position) return '편안한 체위(등받이를 올린 반좌위)로 하고 삽입 부위를 노출하는 핫스팟을 누르세요.';
      if (!p.curtain) return '[커튼·스크린] 아이템을 대상자(점선 구역)로 끌어다 프라이버시를 보호하세요.';
      if (!p.pad) return '[방수포] 아이템을 삽입 부위 아래(점선 구역)로 끌어다 까세요.';
      if (!p.glove) return '[청결 장갑] 아이템을 간호사 손(점선 구역)으로 끌어다 착용하세요.';
      return '프라이버시·마스크·체위·방수포·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove;
      if (!rm.optOk) return rm.opt ? '제거 방법이 올바르지 않습니다 — ' + (S.frail ? '고령·피부 취약: 피부 보호제·실리콘 드레싱 대체 후 평행 제거!' : '가장자리→중심·피부와 평행하게 천천히 제거하세요') + ' (−2).' : '헌 드레싱 제거 방법 핫스팟을 고르세요 — ' + (S.frail ? '고령·피부 취약: 피부 보호제·실리콘 드레싱 대체!' : '가장자리→중심·피부와 평행하게 천천히!');
      if (!rm.peeled) return '문지름 구역에서 헌 드레싱을 가장자리→중심으로 천천히 떼어내세요 (' + pctBar(rm.peelProg, PEEL_NEED) + ').';
      if (!rm.guard) return '한 손으로 카테터를 피부에 고정해 이탈을 막는 핫스팟을 누르세요.';
      if (!rm.inspect) return '헌 드레싱의 오염·삼출물·날짜 표시를 확인하는 핫스팟을 누르세요.';
      if (!rm.glove) return '[사용한 청결 장갑] 아이템을 점선 구역으로 끌어다 손목에서 안쪽→바깥으로 뒤집어 벗기세요 (맨손 −2!).';
      return '헌 드레싱 제거·청결 장갑 벗기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'assess') {
      var as = S.assess;
      var missA = ['redness', 'drainage', 'suture', 'compare'].filter(function (k) { return !as.rows[k]; });
      if (missA.length) {
        var hts = ASSESS_HOTS.filter(function (o) { return o[0] === missA[0]; })[0];
        return '삽입 부위 사정 ' + (4 - missA.length) + '/4 — ' + esc(hts[1]) + ' 핫스팟을 누르세요.';
      }
      if (!as.lenChecked) return '[노출 길이 자] 아이템을 노출된 카테터(점선 구역)로 끌어다 대고, 카드의 슬라이더로 노출 길이(cm)를 맞추세요.';
      if (!as.lenOk) return '슬라이더로 측정한 노출 길이(cm)를 맞추세요 — 현재 ' + fmtCm(as.lenVal) + ' cm.';
      if (assessEvType() && assessEvRevealed() && !as.evOk) return '⚠ ' + esc(assessEvTitle()) + ' — 무대의 대응 핫스팟에서 올바르게 대응하세요 (함정 −2!).';
      return '삽입 부위 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'open') {
      var op = S.open;
      if (S.hygList.mid.count < 1) return '두 번째 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제] 또는 카드의 [두 번째 손위생 →] (6단계 문지르기, 누락 −2!).';
      if (!op.optOk) return op.opt ? '개봉 방법이 올바르지 않습니다 — 포장 가장자리 2.5cm 바깥을 잡고 개봉하세요 (−2).' : '멸균 키트 개봉 방법 핫스팟을 고르세요 — 가장자리 2.5cm 바깥을 잡고 개봉!';
      if (!op.glove) return '[멸균 장갑] 아이템을 간호사 손(점선 구역)으로 끌어다 앞면만 만지며 무균적으로 착용하세요 (안쪽 면 만지기 −2!).';
      return '두 번째 손위생·멸균 키트 개봉·멸균 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'clean') {
      var cl = S.clean;
      if (!cl.optOk) return cl.opt ? '소독 방법이 올바르지 않습니다 — ' + (S.chgAllergy ? '포비돈-요오드로 대체 소독하세요' : '2% CHG-알코올로 중심→바깥 30초 이상 문지르고 자연 건조하세요') + ' (−2).' : '소독액과 방법 핫스팟을 고르세요 — ' + (S.chgAllergy ? '클로르헥시딘 알레르기: 포비돈-요오드 대체!' : '2% CHG-70% 알코올로 중심→바깥 마찰 소독!');
      if (!cl.scrubbed) return '문지름 구역에서 삽입 부위 중심→바깥으로 원형·격자로 30초 이상 충분히 문지르세요 (' + pctBar(cl.prog, CLEAN_NEED) + ').';
      if (!cl.dry) return '소독제가 완전히 자연 건조되도록 두는 [자연 건조] 핫스팟을 누르세요 — 입으로 불거나 부채질 −2!';
      return '중심→바깥 마찰 소독·완전 자연 건조 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'apply') {
      var ap = S.apply;
      if (!ap.optOk) return ap.opt ? '드레싱 선택이 올바르지 않습니다 — ' + (S.exudate ? '삼출·출혈 시 멸균 거즈 드레싱(48시간 교체)' : '완전 건조 후 CHG 젤 패드·투명 드레싱 밀착') + ' (−2).' : '드레싱 종류 핫스팟을 고르세요 — ' + (S.exudate ? '삼출·출혈 시 멸균 거즈 드레싱!' : '완전 건조 후 CHG 젤 패드·투명 드레싱!');
      if (!ap.gel) return '[' + (S.exudate ? '멸균 거즈 드레싱' : 'CHG 젤 패드') + '] 아이템을 삽입 부위(점선 구역)로 끌어다 놓으세요.';
      if (!ap.film) return '[투명 폴리우레탄 드레싱] 아이템을 드레싱 구역(점선)으로 끌어다 허브까지 주름·공기방울 없이 밀착하세요.';
      if (!ap.dry) return '드레싱 덮기 전에 소독제가 완전히 건조되었는지 확인하는 핫스팟을 누르세요 (미건조 드레싱 −2!).';
      if (!ap.label) return '[날짜·시간·서명 라벨] 아이템을 라벨 자리(점선 구역)로 끌어다 붙이세요.';
      if (!ap.record) return '드레싱 종류와 교환일(투명 7일·거즈 2일)을 기록하는 핫스팟을 누르세요.';
      return '드레싱 적용·날짜/시간/서명 라벨 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'hub') {
      var hb = S.hub;
      if (S.airEmbolism && !hb.evOk) return '⚠ ' + esc(hubEvTitle()) + ' 무대 핫스팟에서 즉시 대응하세요 — 함정 −2!';
      if (S.occlusion && !hb.evOk) return '⚠ ' + esc(hubEvTitle()) + ' 무대 핫스팟에서 올바르게 대응하세요 — 함정 −2!';
      if (!hb.optOk) return hb.opt ? 'hub 소독 방법이 올바르지 않습니다 — 15초 이상 scrub the hub 후 완전 건조하세요 (−2).' : '연결부(허브) 소독 방법 핫스팟을 고르세요 — 15초 이상 scrub the hub·완전 건조!';
      if (!hb.scrubbed) return '문지름 구역에서 허브를 15초 이상 문질러 소독하세요 (' + pctBar(hb.prog, HUB_NEED) + ').';
      if (!hb.lumen) return '각 루멘의 clamp 상태와 개통(역류·저항)을 확인하는 핫스팟을 누르세요.';
      if (!hb.cap) return '[소독 캡] 아이템을 루멘 연결부(점선 구역)로 끌어다 적용하세요.';
      if (!hb.freq) return '드레싱 교환 주기(투명 7일·거즈 2일) 안내 핫스팟을 누르세요.';
      return '허브 scrub·루멘·고정·교환 주기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!fi.position) return '체위를 편안하게 정리하고 주변을 정돈하는 핫스팟을 누르세요.';
      if (!fi.edu) return 'CVC를 임의로 만지거나 당기지 않기·드레싱이 젖지 않게 하기·통증·발열 시 즉시 알리기 교육 핫스팟을 누르세요.';
      if (!fi.check) return '고정 상태·삽입 길이 표시·연결부가 느슨하지 않은지 점검하는 핫스팟을 누르세요.';
      if (!fi.waste) return '[오염 물품] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요 — 일반 쓰레기통 −2!';
      if (!fi.tidy) return '[사용한 장갑] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '분리배출·체위 정리·교육·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·카테터 종류·삽입 부위/루멘 수·노출 길이 cm·부위 사정·소독액·드레싱 종류/교환일·감염 보고 여부·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="cvc-cd-in"><span class="cvc-cd-ring"><i id="cvc-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="cvc-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="cvc-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('cvc-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('cvc-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() {
    if (!M || !S || S.complete) return;
    /* curInstruction()에는 <b> 태그가 섞여 있으므로 HTML로 넣는다 */
    M.refs.instTx.innerHTML = curInstruction();
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.62.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 문지름 구역 · 슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="cvc-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="cvc-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="cvc-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="cvc-scrubzone ' + (cls || '') + '" id="cvc-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function bubInner(icn, title, sub) { return '<span class="cvc-bic">' + icn + '</span><span class="cvc-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="cvc-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="cvc-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (노출 길이 cm) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="cvc-vslider"><div class="cvc-vtrack" id="cvc-' + id + 'track"><div class="cvc-vfill" id="cvc-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="cvc-vknob" id="cvc-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }

  /* ── 2/11 손위생·대상자 확인·설명·알레르기/감염 사정 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var st = (S.hygList.main.count > 0 ? '✓' : '○') + '손위생 ' + (c.askOk ? '✓' : '○') + '개방형 ' + (c.wri ? '✓' : '○') + '팔찌대조 ' + (c.explain ? '✓' : '○') + '설명 ' + (c.allergy ? '✓' : '○') + '알레르기 ' + (c.infection ? '✓' : '○') + '감염사정 ' + (c.site ? '✓' : '○') + '카테터' + (evType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="cvc-card cvc-icard" id="cvc-ckcard">' +
      '<div class="t">🩺 손위생 · 대상자 확인 · 설명·알레르기/감염 사정</div>' +
      '<div class="cvc-vitsub"><b>' + esc(p.name) + '</b> (' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + ') · ' + esc(p.dx) + '</div>' +
      '<div class="cvc-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="cvc-vitsub">손위생(6단계) → <b>개방형 질문</b> → <b>입원팔찌↔처방 대조</b> → 설명·수신호 → 알레르기 → 감염 징후 → 카테터 확인.</div>' +
      '<div class="cvc-vitsub"><b>대상자</b> ' + esc(p.cc) + ' 호소 · ' + esc(S.cath) + ' · ' + esc(S.site) + ' · 노출 ' + fmtCm(S.exposed) + ' cm</div>';
    if (evType() && evRevealed()) {
      h += '<div class="cvc-vitsub cvc-warnline"><b>⚠ ' + esc(evTitle()) + '</b></div>';
    }
    h += '<div class="cvc-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 클로르헥시딘·테이프 알레르기와 발열·오한·삼출 등 감염 징후를 빠뜨리지 마세요. 알레르기 시 세척·보고 후 포비돈 대체, 테이프 알레르기·피부 취약 시 실리콘 대체입니다.</div></div>';
    h += dhot('cvc-ask', 'open', POS.askOpen.x, POS.askOpen.y, bubInner(c.ask === 'open' && c.askOk ? '✓' : '💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'cvc-bub' + (c.ask === 'open' && c.askOk ? ' on' : ''), '개방형 질문 — 성함을 확인');
    h += dhot('cvc-ask', 'closed', POS.askClosed.x, POS.askClosed.y, bubInner(c.ask === 'closed' ? '✗' : '🚫', '폐쇄형 질문', '“OO님 맞으시죠?” · 함정 −2'), 'cvc-bub cvc-bub-bad' + (c.ask === 'closed' ? ' bad' : ''), '폐쇄형 질문 — 함정');
    var ckPos = { explain: POS.ckExplain, allergy: POS.ckAllergy, infection: POS.ckInfection, site: POS.ckSite };
    CHECK_HOTS.forEach(function (o) {
      var pz = ckPos[o[0]];
      h += dhot('cvc-ck', o[0], pz.x, pz.y, bubInner(c[o[0]] ? '✓' : o[3], o[1], o[2]), 'cvc-bub' + (c[o[0]] ? ' on' : ''), o[1] + ' — ' + o[2]);
    });
    if (!c.wri) {
      h += dzone(POS.rxZone.x, POS.rxZone.y, POS.rxZone.rx, POS.rxZone.ry, '처방 대조 — 입원팔찌를 끌어다 놓기', 'cvc-zone-rx');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('band'), '입원팔찌', 'cvc-di-band');
    } else {
      h += placedMark(POS.rxZone.x, POS.rxZone.y, 'band');
    }
    if (evType() && evRevealed()) {
      var eo = evOpts(), eg = evGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg;
        var chosen = c.ev === o[0];
        var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && c.evOk ? ' on' : '') + (chosen && !c.evOk ? ' bad' : '');
        h += dhot('cvc-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (c.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    return h;
  }

  /* ── 3/11 프라이버시(커튼)·마스크·체위·방수포·청결 장갑 ── */
  function overlayProtect() {
    var p = S.protect, h = '';
    var st = (p.maskOk ? '✓' : '○') + '마스크 ' + (p.position ? '✓' : '○') + '체위 ' + (p.curtain ? '✓' : '○') + '프라이버시 ' + (p.pad ? '✓' : '○') + '방수포 ' + (p.glove ? '✓' : '○') + '청결 장갑';
    h += '<div class="cvc-card cvc-icard" id="cvc-prcard"><div class="t">🛏 프라이버시 · 마스크 · 체위 · 방수포 · 청결 장갑</div>' +
      '<div class="cvc-vitsub">마스크 핫스팟(시술자·환자 모두, 환자 고개 반대 방향) → [편안한 반좌위·노출] 핫스팟 → [커튼·스크린]을 대상자(점선)로 → [방수포]를 삽입 부위 아래로 → [청결 장갑]을 손으로.</div>' +
      '<div class="cvc-brph' + (protectReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">시술자만 마스크·마스크 없이 시행 −2 (비말 감염)! · 시술자와 환자 모두 마스크를 착용하고 환자는 고개를 반대 방향으로 돌립니다 · 편안한 반좌위로 삽입 부위를 노출하고 방수포를 깐 뒤 청결 장갑을 착용합니다.</div></div>';
    MASK_OPTS.forEach(function (o, k) {
      var pz = k === 0 ? POS.maskGood : (k === 1 ? POS.maskSolo : POS.maskNone);
      var good = o[0] === 'good';
      var chosen = p.mask === o[0];
      var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && p.maskOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('cvc-mask', o[0], pz.x, pz.y, bubInner(good ? (p.maskOk ? '✓' : o[3]) : o[3], o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    h += dhot('cvc-pos', 'position', POS.posHot.x, POS.posHot.y, bubInner(p.position ? '✓' : '🛏', '편안한 반좌위', '등받이 올리고 삽입 부위 노출'), 'cvc-bub' + (p.position ? ' on' : ''), '편안한 반좌위로 삽입 부위를 노출');
    if (!p.curtain) {
      h += dzone(POS.curtainZone.x, POS.curtainZone.y, POS.curtainZone.rx, POS.curtainZone.ry, '커튼·스크린 — 프라이버시 보호', 'cvc-zone-curtain');
      h += ditem('data-drag', 'curtain', POS.curtainItem.x, POS.curtainItem.y, ic('curtain'), '커튼·스크린', 'cvc-di-curtain');
    } else h += placedMark(POS.curtainZone.x, POS.curtainZone.y, 'curtain');
    if (p.curtain && p.position) {
      if (!p.pad) {
        h += dzone(POS.padZone.x, POS.padZone.y, POS.padZone.rx, POS.padZone.ry, '방수포 — 삽입 부위 아래', 'cvc-zone-pad');
        h += ditem('data-drag', 'pad', POS.padItem.x, POS.padItem.y, ic('pad'), '방수포', 'cvc-di-pad');
      } else h += placedMark(POS.padZone.x, POS.padZone.y, 'pad');
    }
    if (p.pad) {
      if (!p.glove) {
        h += dzone(POS.gloveZone.x, POS.gloveZone.y, POS.gloveZone.rx, POS.gloveZone.ry, '청결 장갑 — 간호사 손', 'cvc-zone-hand');
        h += ditem('data-drag', 'cleangloves', POS.gloveItem.x, POS.gloveItem.y, ic('gloves'), '청결 장갑', 'cvc-di-cglove');
      } else h += placedMark(POS.gloveZone.x, POS.gloveZone.y, 'gloves');
    }
    return h;
  }

  /* ── 4/11 헌 드레싱 제거(문지름 구역)·카테터 고정·오염 확인·청결 장갑 벗기 ── */
  function overlayRemove() {
    var rm = S.remove, h = '';
    var st = (rm.optOk ? '✓' : '○') + '제거 방법 ' + (rm.peeled ? '✓' : '○') + '드레싱 제거 ' + (rm.guard ? '✓' : '○') + '카테터 고정 ' + (rm.inspect ? '✓' : '○') + '오염 확인 ' + (rm.glove ? '✓' : '○') + '장갑 벗기';
    h += '<div class="cvc-card cvc-icard" id="cvc-rmcard"><div class="t">🩹 헌 드레싱 제거 · 청결 장갑 벗기</div>' +
      '<div class="cvc-tuberes"><span>카테터</span><b>' + esc(cathLabel()) + ' · ' + esc(S.site) + ' · 노출 ' + fmtCm(S.exposed) + ' cm</b></div>' +
      '<div class="cvc-vitsub">제거 방법 핫스팟 선택 → 문지름 구역에서 헌 드레싱을 <b>가장자리→중심</b>으로 천천히 떼기 → 카테터 고정·오염 확인 핫스팟 → [사용한 청결 장갑]을 점선 구역으로 끌어다 뒤집어 벗기.</div>';
    if (rm.optOk && !rm.peeled) {
      h += '<div class="cvc-dialhead">헌 드레싱 떼기 — <b id="cvc-peelval">' + pctBar(rm.peelProg, PEEL_NEED) + '</b></div><div class="cvc-hyg-bar"><i id="cvc-peel-bar" style="width:' + pctBar(rm.peelProg, PEEL_NEED) + '%;"></i></div>';
    }
    h += '<div class="cvc-brph' + (removeReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">세게 잡아당김·알코올로 문지름·가위 사용 −2! · 가장자리→중심·털 나는 방향으로 피부와 평행하게 천천히 제거하며 한 손으로 카테터를 고정해 이탈을 막습니다 · 청결 장갑은 손목에서 안쪽→바깥으로 뒤집어 벗습니다(맨손 −2) · 고령·피부 취약 시 피부 보호제·실리콘 드레싱 대체.</div></div>';
    var rcorr = removeCorrect();
    var rpos = { parallel: POS.rmParallel, silicone: POS.rmSilicone, yank: POS.rmYank, alcohol: POS.rmAlcohol, scissor: POS.rmScissor };
    REMOVE_OPTS.forEach(function (o) {
      var pz = rpos[o[0]], good = o[0] === rcorr, chosen = rm.opt === o[0];
      var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && rm.optOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('cvc-rm-opt', o[0], pz.x, pz.y, bubInner(good ? (rm.optOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    if (rm.optOk) {
      if (!rm.peeled) {
        h += dscrub('peel', POS.peel.x, POS.peel.y, POS.peel.rx, POS.peel.ry, '<span>가장자리→중심으로 천천히 떼어내기</span>', 'cvc-zone-peel-scrub');
      } else {
        h += placedMark(POS.peel.x, POS.peel.y, 'olddress');
      }
      h += dhot('cvc-rm', 'guard', POS.guardHot.x, POS.guardHot.y, bubInner(rm.guard ? '✓' : '✋', '카테터 고정', '한 손으로 피부에 고정·이탈 방지'), 'cvc-bub' + (rm.guard ? ' on' : ''), '한 손으로 카테터를 고정해 이탈 방지');
      h += dhot('cvc-rm', 'inspect', POS.inspectHot.x, POS.inspectHot.y, bubInner(rm.inspect ? '✓' : '👁', '오염·삼출·날짜 확인', '헌 드레싱 상태'), 'cvc-bub' + (rm.inspect ? ' on' : ''), '헌 드레싱의 오염·삼출물·날짜 표시 확인');
    }
    if (rm.peeled) {
      if (!rm.glove) {
        h += dzone(POS.doffZone.x, POS.doffZone.y, POS.doffZone.rx, POS.doffZone.ry, '청결 장갑 — 뒤집어 벗기', 'cvc-zone-doff');
        h += ditem('data-drag', 'dirtygloves', POS.gloveDoffItem.x, POS.gloveDoffItem.y, ic('gloves'), '사용한 청결 장갑', 'cvc-di-dglove');
      } else h += placedMark(POS.doffZone.x, POS.doffZone.y, 'gloves');
    }
    h += dhot('cvc-rm-trap', 'bare', POS.bareTrap.x, POS.bareTrap.y, bubInner('🚫', '맨손으로 잡아당겨 벗기', '함정 −2 (오염)'), 'cvc-bub cvc-bub-bad' + (rm.bare ? ' bad' : ''), '청결 장갑을 맨손으로 잡아당겨 벗기 — 함정');
    return h;
  }

  /* ── 5/11 삽입 부위 사정(핫스팟 4 + 노출 길이 자 드래그 + 슬라이더 + 감염/이탈 분기) ── */
  function overlayAssess() {
    var m = S.assess, h = '';
    var st = (m.rows.redness ? '✓' : '○') + '발적 ' + (m.rows.drainage ? '✓' : '○') + '삼출 ' + (m.rows.suture ? '✓' : '○') + '봉합사 ' + (m.rows.compare ? '✓' : '○') + '이전 비교 ' + (m.lenOk ? '✓' : '○') + '노출 ' + fmtCm(S.exposed) + ' cm' + (assessEvType() ? ' ' + (m.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="cvc-card cvc-icard" id="cvc-ascard"><div class="t">🔍 삽입 부위 사정 · 감염/이탈 보고</div>' +
      '<div class="cvc-wdisp"><small>노출 길이</small><b id="cvc-exp-val">' + (m.lenOk ? fmtCm(S.exposed) : '—') + '<em> cm</em></b><span>' + esc(S.site) + ' · ' + S.lumens + '루멘</span></div>' +
      '<div class="cvc-vitsub">발적·삼출·봉합사·이전 기록 핫스팟 4 → [노출 길이 자]를 카테터(점선)로 끌어다 대고 <b>슬라이더로 노출 길이(cm)</b> 맞추기.</div>';
    if (m.lenChecked && !m.lenOk) {
      h += '<div class="cvc-dialhead">자로 잰 노출 길이 — <b id="cvc-lenval">' + fmtCm(m.lenVal) + '</b> cm</div>' + sliderHTML('len', LEN_MIN, LEN_MAX, m.lenVal, '노출 길이 슬라이더') +
        '<div class="cvc-vticks"><span>5</span><span>20</span><span>40 cm</span></div>';
    }
    if (assessEvType() && assessEvRevealed()) {
      h += '<div class="cvc-vitsub cvc-warnline"><b>⚠ ' + esc(assessEvTitle()) + ' — 무대 핫스팟에서 올바르게 대응하세요!</b></div>';
    }
    h += '<div class="cvc-brph' + (assessReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">감염 의심 시 즉시 보고 −2! · 발적·농성 삼출·발열·오한은 CLABSI를 의심해 혈액배양 2세트·담당 즉시 보고 · 카테터가 빠져나오면 다시 밀어 넣지 말고 삽입 길이 확인 후 즉시 보고합니다.</div></div>';
    var apos = { redness: POS.asRedness, drainage: POS.asDrainage, suture: POS.asSuture, compare: POS.asCompare };
    ASSESS_HOTS.forEach(function (o) {
      var pz = apos[o[0]];
      h += dhot('cvc-as', o[0], pz.x, pz.y, bubInner(m.rows[o[0]] ? '✓' : o[3], o[1], o[2]), 'cvc-bub' + (m.rows[o[0]] ? ' on' : ''), o[1] + ' — ' + o[2]);
    });
    if (!m.lenChecked) {
      h += dzone(POS.lenZone.x, POS.lenZone.y, POS.lenZone.rx, POS.lenZone.ry, '노출된 카테터 — 자를 대고 길이 재기', 'cvc-zone-len');
      h += ditem('data-drag', 'assruler', POS.rulerItem.x, POS.rulerItem.y, ic('ruler'), '노출 길이 자', 'cvc-di-assruler');
    } else {
      h += placedMark(POS.lenZone.x, POS.lenZone.y, 'ruler');
    }
    if (assessEvType() && assessEvRevealed()) {
      var eo = assessEvOpts(), eg = assessEvGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg, chosen = m.ev === o[0];
        var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && m.evOk ? ' on' : '') + (chosen && !m.evOk ? ' bad' : '');
        h += dhot('cvc-as-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (m.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    return h;
  }

  /* ── 6/11 두 번째 손위생·멸균 키트 개봉·멸균 장갑 ── */
  function overlayOpen() {
    var op = S.open, h = '';
    var hyDone = S.hygList.mid.count > 0;
    var st = (hyDone ? '✓' : '○') + '두 번째 손위생 ' + (op.optOk ? '✓' : '○') + '개봉 ' + (op.glove ? '✓' : '○') + '멸균 장갑';
    h += '<div class="cvc-card cvc-icard" id="cvc-opcard"><div class="t">🧤 두 번째 손위생 · 멸균 키트 개봉 · 멸균 장갑</div>' +
      '<div class="cvc-vitsub">① 두 번째 <b>손위생 6단계</b> → ② 멸균 키트 개봉 방법 핫스팟(가장자리 2.5cm 바깥) → ③ [멸균 장갑]을 간호사 손(점선)으로 끌어다 앞면만 만지며 착용.</div>' +
      '<button type="button" class="cvc-cta cvc-cardbtn' + (hyDone ? ' done' : '') + '" data-act="cvc-hyg-mid" style="margin-top:4px;width:100%;justify-content:center;">' + (hyDone ? '두 번째 손위생 완료 ✓' : '두 번째 손위생 → (물과 비누 6단계)') + '</button>' +
      '<div class="cvc-brph' + (openReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">중앙을 찢거나 입으로 불거나 비소독 침대 위에 올리면 −2! · 포장 가장자리 2.5cm 바깥을 잡아 멸균 부위를 만지지 않고 개봉하고 멸균 장갑을 앞면만 만지며 착용합니다(안쪽 면 만지기 −2).</div></div>';
    var opos = { edge: POS.opEdge, tear: POS.opTear, blow: POS.opBlow, table: POS.opTable };
    OPEN_OPTS.forEach(function (o) {
      var pz = opos[o[0]], good = o[0] === 'edge', chosen = op.opt === o[0];
      var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && op.optOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('cvc-op-opt', o[0], pz.x, pz.y, bubInner(good ? (op.optOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    h += dhot('cvc-op-trap', 'touch', POS.openTouchTrap.x, POS.openTouchTrap.y, bubInner('🚫', '장갑 안쪽 면 만지기', '함정 −2 (오염)'), 'cvc-bub cvc-bub-bad' + (op.touch ? ' bad' : ''), '멸균 장갑 안쪽 면을 만짐 — 함정');
    if (op.optOk) {
      if (!op.glove) {
        h += dzone(POS.openGloveZone.x, POS.openGloveZone.y, POS.openGloveZone.rx, POS.openGloveZone.ry, '간호사 손 — 멸균 장갑 앞면만 잡기', 'cvc-zone-sglove');
        h += ditem('data-drag', 'sterilegloves', POS.sterileGloveItem.x, POS.sterileGloveItem.y, ic('sgloves'), '멸균 장갑', 'cvc-di-sglove');
      } else h += placedMark(POS.openGloveZone.x, POS.openGloveZone.y, 'sgloves');
    }
    return h;
  }

  /* ── 7/11 2% CHG-알코올 소독(문지름 구역)·완전 자연 건조 ── */
  function overlayClean() {
    var cl = S.clean, h = '';
    var st = (cl.optOk ? '✓' : '○') + '소독액·방법 ' + (cl.scrubbed ? '✓' : '○') + '30초 이상 마찰 소독 ' + (cl.dry ? '✓' : '○') + '자연 건조';
    h += '<div class="cvc-card cvc-icard" id="cvc-clcard"><div class="t">🧪 2% CHG-알코올 소독 · 완전 자연 건조</div>' +
      '<div class="cvc-wdisp"><small>소독액</small><b id="cvc-clean-val">' + (cl.optOk ? (cl.opt === 'povidone' ? '포비돈' : 'CHG') : '—') + '</b><span>' + (cl.optOk && cl.opt === 'povidone' ? '클로르헥시딘 알레르기 대체' : '2% CHG-70% 알코올 · 중심→바깥 30초↑') + '</span></div>' +
      '<div class="cvc-vitsub">소독액·방법 핫스팟 선택 → 문지름 구역에서 <b>중심→바깥</b>으로 30초 이상 문지르기 → [자연 건조] 핫스팟.</div>';
    if (cl.optOk && !cl.scrubbed) {
      h += '<div class="cvc-dialhead">마찰 소독 — <b id="cvc-cleanval">' + pctBar(cl.prog, CLEAN_NEED) + '</b></div><div class="cvc-hyg-bar"><i id="cvc-clean-bar" style="width:' + pctBar(cl.prog, CLEAN_NEED) + '%;"></i></div>';
    }
    h += '<div class="cvc-brph' + (cleanReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">입으로 불기/부채질 −2! · 오염→청결 방향 −2! · 2% CHG-알코올로 삽입 부위 중심→바깥으로 30초 이상 충분히 마찰 소독하고 완전히 자연 건조합니다(알코올 솜 한 번 닦기 금지). 클로르헥시딘 알레르기 시 포비돈-요오드 대체.</div></div>';
    var cpos = { chg: POS.clChg, povidone: POS.clPovidone, alcohol: POS.clAlcohol, backward: POS.clBackward };
    var ccorr = cleanCorrect();
    CLEAN_OPTS.forEach(function (o) {
      var pz = cpos[o[0]], good = o[0] === ccorr, chosen = cl.opt === o[0];
      var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && cl.optOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('cvc-cl-opt', o[0], pz.x, pz.y, bubInner(good ? (cl.optOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    h += dhot('cvc-cl-trap', 'blew', POS.blowTrap.x, POS.blowTrap.y, bubInner('🚫', '입으로 불거나 부채질', '함정 −2 (오염·자극)'), 'cvc-bub cvc-bub-bad' + (cl.blew ? ' bad' : ''), '입으로 불거나 부채질해 빨리 말림 — 함정');
    if (cl.optOk && !cl.scrubbed) {
      h += dscrub('clean', POS.clean.x, POS.clean.y, POS.clean.rx, POS.clean.ry, '<span>중심→바깥으로 원형·격자로 30초 이상 문지르기</span>', 'cvc-zone-clean-scrub');
    } else if (cl.scrubbed) {
      h += placedMark(POS.clean.x, POS.clean.y, 'swab');
    }
    if (cl.scrubbed) {
      h += dhot('cvc-cl', 'dry', POS.dryHot.x, POS.dryHot.y, bubInner(cl.dry ? '✓' : '⏳', '자연 건조', '완전히 말리기'), 'cvc-bub' + (cl.dry ? ' on' : ''), '소독제가 완전히 자연 건조되도록 기다리기');
    }
    return h;
  }

  /* ── 8/11 드레싱 적용(CHG 젤 패드·투명 드레싱·라벨 드래그)·교환일 기록 ── */
  function overlayApply() {
    var ap = S.apply, h = '';
    var st = (ap.optOk ? '✓' : '○') + '드레싱 선택 ' + (ap.gel ? '✓' : '○') + (S.exudate ? '거즈' : 'CHG 젤 패드') + ' ' + (ap.film ? '✓' : '○') + '드레싱 밀착 ' + (ap.dry ? '✓' : '○') + '건조 확인 ' + (ap.label ? '✓' : '○') + '라벨 ' + (ap.record ? '✓' : '○') + '교환일 기록';
    h += '<div class="cvc-card cvc-icard" id="cvc-apcard"><div class="t">🩹 드레싱 적용 · 날짜/시간/서명 라벨</div>' +
      '<div class="cvc-wdisp"><small>드레싱</small><b id="cvc-apply-val">' + (ap.optOk ? (ap.opt === 'gauze' ? '거즈 2일' : '투명 7일') : '—') + '</b><span>' + (S.exudate ? '삼출·출혈 → 멸균 거즈 드레싱 48시간' : 'CHG 젤 패드 + 투명 폴리우레탄 7일') + '</span></div>' +
      '<div class="cvc-vitsub">드레싱 종류 핫스팟 → [' + (S.exudate ? '멸균 거즈 드레싱' : 'CHG 젤 패드') + ']를 삽입 부위(점선)로' + (S.exudate ? ' → ' : ' → [투명 드레싱]을 드레싱 구역으로 → ') + '[날짜·시간·서명 라벨]을 라벨 자리로 → 건조 확인·교환일 기록 핫스팟.</div>';
    h += '<div class="cvc-brph' + (applyReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">미건조·허브 노출·공기방울 −2! · 완전 건조 후 CHG 젤 패드를 삽입 부위에 놓고 투명 폴리우레탄 드레싱을 주름·공기방울 없이 허브까지 밀착합니다 · 삼출·출혈 시 멸균 거즈 드레싱으로 전환해 48시간 내 교체 · 날짜·시간·서명 라벨 부착.</div></div>';
    var apos = { transparent: POS.apTransparent, gauze: POS.apGauze, damp: POS.apDamp, hubopen: POS.apHubopen };
    var acorr = applyCorrect();
    APPLY_OPTS.forEach(function (o) {
      if (o[0] === 'bubble') return;
      var pz = apos[o[0]], good = o[0] === acorr, chosen = ap.opt === o[0];
      var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && ap.optOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('cvc-ap-opt', o[0], pz.x, pz.y, bubInner(good ? (ap.optOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    h += dhot('cvc-ap-trap', 'bubble', POS.bubbleTrap.x, POS.bubbleTrap.y, bubInner('🚫', '공기방울 남은 채 붙이기', '함정 −2 (밀착 불량)'), 'cvc-bub cvc-bub-bad' + (ap.bubble ? ' bad' : ''), '공기방울이 남은 채 드레싱을 붙임 — 함정');
    h += dhot('cvc-ap', 'record', POS.recordHot.x, POS.recordHot.y, bubInner(ap.record ? '✓' : '🗒', '교환일 기록', '투명 7일·거즈 2일'), 'cvc-bub' + (ap.record ? ' on' : ''), '드레싱 종류와 교환일 기록');
    h += dhot('cvc-ap', 'dry', POS.dryCheckHot.x, POS.dryCheckHot.y, bubInner(ap.dry ? '✓' : '🌬', '건조 확인', '미건조 드레싱 금지'), 'cvc-bub' + (ap.dry ? ' on' : ''), '소독제가 완전히 자연 건조되었는지 확인');
    if (ap.optOk) {
      if (!ap.gel) {
        if (S.exudate) {
          h += dzone(POS.siteZone.x, POS.siteZone.y, POS.siteZone.rx, POS.siteZone.ry, '삽입 부위 — 멸균 거즈 드레싱', 'cvc-zone-site');
          h += ditem('data-drag', 'gauzedress', POS.applyItem.x, POS.applyItem.y, ic('gauze'), '멸균 거즈 드레싱', 'cvc-di-gauze');
        } else {
          h += dzone(POS.siteZone.x, POS.siteZone.y, POS.siteZone.rx, POS.siteZone.ry, '삽입 부위 — CHG 젤 패드', 'cvc-zone-site');
          h += ditem('data-drag', 'chgpaditem', POS.applyItem.x, POS.applyItem.y, ic('chgpad'), 'CHG 젤 패드', 'cvc-di-chgpad');
        }
      } else {
        h += placedMark(POS.siteZone.x, POS.siteZone.y, S.exudate ? 'gauze' : 'chgpad');
        if (S.exudate) {
          h += placedMark(POS.filmZone.x, POS.filmZone.y, 'gauze');
        } else if (!ap.film) {
          h += dzone(POS.filmZone.x, POS.filmZone.y, POS.filmZone.rx, POS.filmZone.ry, '투명 폴리우레탄 드레싱 — 허브까지 공기방울 없이', 'cvc-zone-film');
          h += ditem('data-drag', 'dressfilm', POS.applyItem.x, POS.applyItem.y, ic('film'), '투명 폴리우레탄 드레싱', 'cvc-di-film');
        } else {
          h += placedMark(POS.filmZone.x, POS.filmZone.y, 'film');
        }
        if (ap.film && !ap.label) {
          h += dzone(POS.labelZone.x, POS.labelZone.y, POS.labelZone.rx, POS.labelZone.ry, '라벨 자리 — 날짜·시간·서명', 'cvc-zone-label');
          h += ditem('data-drag', 'datelabel', POS.applyItem.x, POS.applyItem.y, ic('label'), '날짜·시간·서명 라벨', 'cvc-di-label');
        } else if (ap.label) {
          h += placedMark(POS.labelZone.x, POS.labelZone.y, 'label');
        }
      }
    }
    return h;
  }

  /* ── 9/11 허브 scrub(문지름 구역)·루멘·소독 캡·교환 주기 (+ 공기색전/폐색 분기) ── */
  function overlayHub() {
    var hb = S.hub, h = '', ev = hubEvType();
    if (ev === 'air' && !hb.evOk) {
      h += '<div class="cvc-card cvc-icard" id="cvc-hbcard"><div class="t">🔗 허브·연결부 관리 — 공기색전 응급</div>' +
        '<div class="cvc-vitsub cvc-warnline"><b>⚠ ' + esc(hubEvTitle()) + ' 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출!</b></div>' +
        '<div class="cvc-brph' + (hb.evOk ? ' ok' : '') + '">○ 공기색전 대응 필요</div>' +
        '<div class="cvc-note">공기색전 의심 시 즉시 연결부를 잠그고 100% 산소·왼쪽 Trendelenburg 자세로 응급팀을 호출합니다 · 앉히거나 연결부를 열어 확인하지 않습니다 · 공기 유입을 막는 것이 최우선입니다.</div></div>';
      var airPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      AIR_OPTS.forEach(function (o, k) {
        var good = o[0] === 'clamp', chosen = hb.ev === o[0];
        var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && hb.evOk ? ' on' : '') + (chosen && !hb.evOk ? ' bad' : '');
        h += dhot('cvc-hb-ev', o[0], airPos[k].x, airPos[k].y, bubInner(good ? (hb.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
      return h;
    }
    if (ev === 'occl' && !hb.evOk) {
      h += '<div class="cvc-card cvc-icard" id="cvc-hbcard"><div class="t">🔗 허브·연결부 관리 — PICC 폐색</div>' +
        '<div class="cvc-vitsub cvc-warnline"><b>⚠ ' + esc(hubEvTitle()) + ' 강제 flush 금지·담당에게 보고!</b></div>' +
        '<div class="cvc-brph">○ PICC 폐색 대응 필요</div>' +
        '<div class="cvc-note">주입 저항·통증 시 강제 flush 금지! · 강제 flush는 혈전 이동·카테터 파열을 일으킵니다. 담당에게 보고해 원인 확인·처방(tPA 등)을 받습니다.</div></div>';
      var ocPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      OCCL_OPTS.forEach(function (o, k) {
        var good = o[0] === 'report', chosen = hb.ev === o[0];
        var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && hb.evOk ? ' on' : '') + (chosen && !hb.evOk ? ' bad' : '');
        h += dhot('cvc-hb-ev', o[0], ocPos[k].x, ocPos[k].y, bubInner(good ? (hb.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
      return h;
    }
    var st = (hb.optOk ? '✓' : '○') + 'hub 소독 방법 ' + (hb.scrubbed ? '✓' : '○') + '15초 이상 scrub ' + (hb.lumen ? '✓' : '○') + '루멘 확인 ' + (hb.cap ? '✓' : '○') + '소독 캡 ' + (hb.freq ? '✓' : '○') + '교환 주기' + (ev ? ' ✓ ' + (ev === 'air' ? '공기색전' : '폐색') + ' 대응' : '');
    h += '<div class="cvc-card cvc-icard" id="cvc-hbcard"><div class="t">🔗 허브·연결부 관리 — Scrub the hub 15초</div>' +
      '<div class="cvc-tuberes"><span>루멘</span><b>' + esc(cathLabel()) + ' · ' + S.lumens + '루멘 · ' + esc(S.site) + ' · 노출 ' + fmtCm(S.exposed) + ' cm</b></div>' +
      '<div class="cvc-vitsub">허브 소독 방법 핫스팟 → 문지름 구역에서 허브를 <b>15초 이상</b> 문질러 소독 → 루멘 확인·교환 주기 핫스팟 → [소독 캡]을 루멘 연결부(점선)로.</div>';
    if (hb.optOk && !hb.scrubbed) {
      h += '<div class="cvc-dialhead">Scrub the hub — <b id="cvc-hubval">' + pctBar(hb.prog, HUB_NEED) + '</b></div><div class="cvc-hyg-bar"><i id="cvc-hub-bar" style="width:' + pctBar(hb.prog, HUB_NEED) + '%;"></i></div>';
    }
    h += '<div class="cvc-brph' + (hubReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">한 번 살짝 닦기·소독 없이 캡만·물티슈 −2! · 클로르헥시딘으로 15초 이상 문질러 소독(Scrub the hub)하고 완전히 건조 후 연결합니다 · 모든 루멘 clamp·개통 확인·소독 캡 적용 · 교환 주기(투명 7일·거즈 2일) 안내.</div></div>';
    var hpos = { scrub: POS.hbScrub, once: POS.hbOnce, caponly: POS.hbCaponly, wetwipe: POS.hbWetwipe };
    HUB_OPTS.forEach(function (o) {
      var pz = hpos[o[0]], good = o[0] === 'scrub', chosen = hb.opt === o[0];
      var cls = 'cvc-bub' + (good ? '' : ' cvc-bub-bad') + (chosen && hb.optOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('cvc-hb-opt', o[0], pz.x, pz.y, bubInner(good ? (hb.optOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    h += dhot('cvc-hb', 'lumen', POS.lumenHot.x, POS.lumenHot.y, bubInner(hb.lumen ? '✓' : '🔗', '루멘 clamp·개통 확인', '역류·저항 확인'), 'cvc-bub' + (hb.lumen ? ' on' : ''), '각 루멘의 clamp 상태와 개통 확인');
    h += dhot('cvc-hb', 'freq', POS.freqHot.x, POS.freqHot.y, bubInner(hb.freq ? '✓' : '🗓', '교환 주기 안내', '투명 7일·거즈 2일'), 'cvc-bub' + (hb.freq ? ' on' : ''), '드레싱 교환 주기와 날짜·시간·서명 표시 확인·안내');
    if (hb.optOk && !hb.scrubbed) {
      h += dscrub('hub', POS.hubScrub.x, POS.hubScrub.y, POS.hubScrub.rx, POS.hubScrub.ry, '<span>허브를 15초 이상 문질러 소독</span>', 'cvc-zone-hub-scrub');
    } else if (hb.scrubbed) {
      h += placedMark(POS.hubScrub.x, POS.hubScrub.y, 'chg');
    }
    if (hb.scrubbed) {
      if (!hb.cap) {
        h += dzone(POS.capZone.x, POS.capZone.y, POS.capZone.rx, POS.capZone.ry, '루멘 연결부 — 소독 캡 적용', 'cvc-zone-cap');
        h += ditem('data-drag', 'cap', POS.capItem.x, POS.capItem.y, ic('cap'), '소독 캡', 'cvc-di-cap');
      } else h += placedMark(POS.capZone.x, POS.capZone.y, 'cap');
    }
    return h;
  }

  /* ── 10/11 체위 정리·교육·점검·분리배출·마무리 손위생 ── */
  function overlayFinish() {
    var fi = S.finish, h = '';
    var st = (fi.position ? '✓' : '○') + '체위 정리 ' + (fi.edu ? '✓' : '○') + '교육 ' + (fi.check ? '✓' : '○') + '고정·연결부 점검 ' + (fi.waste ? '✓' : '○') + '오염 물품 ' + (fi.tidy ? '✓' : '○') + '사용한 장갑 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생';
    h += '<div class="cvc-card cvc-icard" id="cvc-fncard"><div class="t">🗑 분리배출 · 체위 정리 · 교육 · 마무리 손위생</div>' +
      '<div class="cvc-vitsub">체위 정리·교육·점검 핫스팟 → [오염 물품]·[사용한 장갑]을 의료폐기물통(점선)으로 → 마무리 손위생(6단계).</div>' +
      '<button type="button" class="cvc-cta cvc-cardbtn' + (S.hygList.fin.count > 0 ? ' done' : '') + '" data-act="cvc-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>' +
      '<div class="cvc-brph' + (finishReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="cvc-note">일반 쓰레기통 오분리 −2! · 오염 물품은 의료폐기물통에 분리배출합니다 · 체위를 편안하게 정리하고 CVC를 임의로 만지거나 당기지 않기·드레싱이 젖지 않게 하기·통증·발열 시 즉시 알리기를 교육합니다 · 고정 상태·삽입 길이 표시·연결부 점검 후 마무리 손위생(6단계)을 시행합니다.</div></div>';
    h += dhot('cvc-fin', 'position', POS.fiPosition.x, POS.fiPosition.y, bubInner(fi.position ? '✓' : '🛏', '체위 정리', '편안하게·주변 정돈'), 'cvc-bub' + (fi.position ? ' on' : ''), '체위를 편안하게 정리하고 주변을 정돈');
    h += dhot('cvc-fin', 'edu', POS.fiEdu.x, POS.fiEdu.y, bubInner(fi.edu ? '✓' : '📢', '교육', '당기지 않기·젖지 않게·보고'), 'cvc-bub' + (fi.edu ? ' on' : ''), 'CVC 임의로 만지거나 당기지 않기·젖지 않게 하기·통증·발열 시 보고 교육');
    h += dhot('cvc-fin', 'check', POS.fiCheck.x, POS.fiCheck.y, bubInner(fi.check ? '✓' : '🔎', '고정·연결부 점검', '삽입 길이 표시·루멘'), 'cvc-bub' + (fi.check ? ' on' : ''), '카테터 고정 상태·삽입 길이 표시·연결부 점검');
    if (!fi.waste || !fi.tidy) {
      h += dzone(POS.finWasteZone.x, POS.finWasteZone.y, POS.finWasteZone.rx, POS.finWasteZone.ry, '의료폐기물통 — 분리배출', 'cvc-zone-mwaste');
      if (!fi.waste) h += ditem('data-drag', 'wasteold', POS.wasteOldItem.x, POS.wasteOldItem.y, ic('olddress'), '오염 물품', 'cvc-di-wold');
      if (!fi.tidy) h += ditem('data-drag', 'wasteglove', POS.wasteGloveItem.x, POS.wasteGloveItem.y, ic('gloves'), '사용한 장갑', 'cvc-di-wglove');
    } else h += placedMark(POS.finWasteZone.x, POS.finWasteZone.y, 'biowaste');
    h += dhot('cvc-fin-trap', 'trash', POS.trashTrap.x, POS.trashTrap.y, bubInner('🚫', '일반 쓰레기통에 버리기', '함정 −2'), 'cvc-bub cvc-bub-bad' + (fi.trash ? ' bad' : ''), '오염 물품을 일반 쓰레기통에 버리기 — 함정');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="cvc-card cvc-icard cvc-recstep" id="cvc-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="cvc-vitsub">주호소(c.c)·카테터 종류·삽입 부위/루멘 수·노출 길이 cm·부위 사정·소독액·드레싱 종류/교환일·감염 보고 여부·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="cvc-cta cvc-cardbtn" data-act="cvc-open-record">간호기록지 작성 →</button></div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'protect' || id === 'open' || id === 'finish' || id === 'recordstep') return suppliesScene();
    if (id === 'remove' || id === 'assess') return assessScene();
    if (id === 'clean') return cleanScene();
    if (id === 'apply' || id === 'hub') return dressingScene();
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
      h += '<div class="cvc-card cvc-rxcard" id="cvc-rxcard">' +
        '<div class="t">📋 처방 · <span class="cvc-rxtp">CVC</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">CVC 드레싱 세트·2% CHG-70% 알코올·멸균 장갑·마스크·투명 필름 드레싱·CHG 젤 패드·멸균 거즈·무균 생리식염수·소독 캡·소독솜·청결 장갑·의료폐기물통·손소독제·라벨·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="cvc-chip cvc-countchip">🧺 담은 물품 <b id="cvc-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="cvc-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'protect') h += overlayProtect();
    else if (id === 'remove') h += overlayRemove();
    else if (id === 'assess') h += overlayAssess();
    else if (id === 'open') h += overlayOpen();
    else if (id === 'clean') h += overlayClean();
    else if (id === 'apply') h += overlayApply();
    else if (id === 'hub') h += overlayHub();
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="cvc-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && !!c.askOk && !!c.wri && !!c.explain && !!c.allergy && !!c.infection && !!c.site && (!evType() || !!c.evOk);
  }
  function protectReady() { var p = S.protect; return !!p.maskOk && !!p.position && !!p.curtain && !!p.pad && !!p.glove; }
  function removeReady() { var r = S.remove; return !!r.optOk && !!r.peeled && !!r.guard && !!r.inspect && !!r.glove; }
  function assessReady() {
    var m = S.assess;
    if (!(m.rows.redness && m.rows.drainage && m.rows.suture && m.rows.compare)) return false;
    if (!m.lenOk) return false;
    if (assessEvType() && !m.evOk) return false;
    return true;
  }
  function openReady() { var o = S.open; return S.hygList.mid.count > 0 && !!o.optOk && !!o.glove; }
  function cleanReady() { var c = S.clean; return !!c.optOk && !!c.scrubbed && !!c.dry; }
  function applyReady() { var a = S.apply; return !!a.optOk && !!a.gel && !!a.film && !!a.label && !!a.dry && !!a.record; }
  function hubReady() {
    var h = S.hub;
    if (S.airEmbolism) return !!h.evOk;
    if (S.occlusion && !h.evOk) return false;
    return !!h.optOk && !!h.scrubbed && !!h.lumen && !!h.cap && !!h.freq;
  }
  function finishReady() {
    var f = S.finish;
    if (!f.position || !f.edu || !f.check || !f.waste || !f.tidy) return false;
    if (S.hygList.fin.count < 1) return false;
    return true;
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="cvc-cta sub" data-act="cvc-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="cvc-cta" data-act="cvc-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="cvc-cta' + (checkReady() ? '' : ' alt') + '" data-act="cvc-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'protect') h = '<button type="button" class="cvc-cta' + (protectReady() ? '' : ' alt') + '" data-act="cvc-protect-done">확인 완료 →</button>';
    else if (id === 'remove') h = '<button type="button" class="cvc-cta' + (removeReady() ? '' : ' alt') + '" data-act="cvc-remove-done">확인 완료 →</button>';
    else if (id === 'assess') h = '<button type="button" class="cvc-cta' + (assessReady() ? '' : ' alt') + '" data-act="cvc-assess-done">확인 완료 →</button>';
    else if (id === 'open') h = '<button type="button" class="cvc-cta' + (openReady() ? '' : ' alt') + '" data-act="cvc-open-done">확인 완료 →</button>';
    else if (id === 'clean') h = '<button type="button" class="cvc-cta' + (cleanReady() ? '' : ' alt') + '" data-act="cvc-clean-done">확인 완료 →</button>';
    else if (id === 'apply') h = '<button type="button" class="cvc-cta' + (applyReady() ? '' : ' alt') + '" data-act="cvc-apply-done">확인 완료 →</button>';
    else if (id === 'hub') h = S.aborted === 'air' ? '<button type="button" class="cvc-cta" data-act="cvc-abort-done">보고 완료 →</button>' : '<button type="button" class="cvc-cta' + (hubReady() ? '' : ' alt') + '" data-act="cvc-hub-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="cvc-cta' + (finishReady() ? '' : ' alt') + '" data-act="cvc-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="cvc-cta" data-act="cvc-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.62.0 — 슬라이더(노출 길이 cm) · 문지름 구역(헌 드레싱 떼기·CHG 소독·hub scrub) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('cvc-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    if (kind === 'len') {
      var val = Math.round((LEN_MIN + f * (LEN_MAX - LEN_MIN)) * 2) / 2;
      val = Math.max(LEN_MIN, Math.min(LEN_MAX, val));
      S.assess.lenVal = val; S.assess.lenSet = true;
      var lv = document.getElementById('cvc-lenval'); if (lv) lv.textContent = fmtCm(val);
      var pct = ((val - LEN_MIN) / (LEN_MAX - LEN_MIN)) * 100;
      var kn = document.getElementById('cvc-lenknob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
      var fl = document.getElementById('cvc-lenfill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
    }
  }
  function lenCheck() {
    if (!S || !S.assess || !S.assess.lenSet) return;
    var m = S.assess;
    var ok = Math.abs(Number(m.lenVal) - Number(S.exposed)) <= 0.25 + 1e-9;
    m.lenOk = ok;
    if (ok) { fx('tap'); toast('노출 길이 ' + fmtCm(S.exposed) + ' cm ✓ — 이전 기록과 동일, 카테터 이동 없음', 'ok'); }
    else { fx('warn'); toast('자로 잰 노출 길이와 다릅니다 — 슬라이더를 측정값에 맞추세요 (현재 ' + fmtCm(m.lenVal) + ' cm)', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function scrubPath(uv, d) {
    if (!d.last) { d.last = { u: uv.u, v: uv.v }; return 0; }
    var dist = Math.sqrt(Math.pow(uv.u - d.last.u, 2) + Math.pow(uv.v - d.last.v, 2));
    d.last = { u: uv.u, v: uv.v };
    return dist;
  }
  function scrubMove(uv) {
    var d = S && S.drag;
    if (!d || d.mode !== 'scrub') return;
    var kind = d.kind;
    if (kind === 'peel') {
      var rm = S.remove;
      if (rm.peeled || !rm.optOk) return;
      if (!inZone(uv.u, uv.v, POS.peel)) { d.last = null; return; }
      var dist = scrubPath(uv, d);
      if (dist <= 0) return;
      rm.peelProg = Math.min(PEEL_NEED, (rm.peelProg || 0) + dist);
      var bar = document.getElementById('cvc-peel-bar'); if (bar) bar.style.width = pctBar(rm.peelProg, PEEL_NEED);
      var val = document.getElementById('cvc-peelval'); if (val) val.textContent = pctBar(rm.peelProg, PEEL_NEED);
      if (rm.peelProg >= PEEL_NEED - 1e-6) {
        rm.peeled = true; fx('ok');
        toast('헌 드레싱 제거 ✓ — 가장자리→중심·피부와 평행하게 천천히', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
    if (kind === 'clean') {
      var cl = S.clean;
      if (cl.scrubbed || !cl.optOk) return;
      if (!inZone(uv.u, uv.v, POS.clean)) { d.last = null; return; }
      var dist2 = scrubPath(uv, d);
      if (dist2 <= 0) return;
      cl.prog = Math.min(CLEAN_NEED, (cl.prog || 0) + dist2);
      var bar2 = document.getElementById('cvc-clean-bar'); if (bar2) bar2.style.width = pctBar(cl.prog, CLEAN_NEED);
      var val2 = document.getElementById('cvc-cleanval'); if (val2) val2.textContent = pctBar(cl.prog, CLEAN_NEED);
      if (cl.prog >= CLEAN_NEED - 1e-6) {
        cl.scrubbed = true; fx('ok');
        toast('중심→바깥 30초 이상 마찰 소독 완료 ✓ — 완전히 자연 건조하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
    if (kind === 'hub') {
      var hb = S.hub;
      if (hb.scrubbed || !hb.optOk) return;
      if (!inZone(uv.u, uv.v, POS.hubScrub)) { d.last = null; return; }
      var dist3 = scrubPath(uv, d);
      if (dist3 <= 0) return;
      hb.prog = Math.min(HUB_NEED, (hb.prog || 0) + dist3);
      var bar3 = document.getElementById('cvc-hub-bar'); if (bar3) bar3.style.width = pctBar(hb.prog, HUB_NEED);
      var val3 = document.getElementById('cvc-hubval'); if (val3) val3.textContent = pctBar(hb.prog, HUB_NEED);
      if (hb.prog >= HUB_NEED - 1e-6) {
        hb.scrubbed = true; fx('ok');
        toast('15초 이상 Scrub the hub 완료 ✓ — 완전히 건조 후 연결·소독 캡', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
  }
  function scrubEnd() { /* 진행률은 prog에 유지 */ }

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
    var f = document.querySelector('.cvc-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.cvc-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('cvc-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var msg = key === 'fin' ? '마무리 손위생 완료 ✓' : (key === 'mid' ? '두 번째 손위생 완료 ✓ (6단계)' : '손위생 완료 ✓ (6단계)');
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
    var h = '<div class="cvc-cover" id="cvc-hyg-cover"><div class="cvc-hygcard">' +
      '<div class="cvc-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="cvc-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="cvc-hyg-body">' +
        '<div class="cvc-hyg-frame" id="cvc-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
          '<svg class="cvc-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="cvc-hyg-img" id="cvc-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="cvc-hyg-ring" id="cvc-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="cvc-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="cvc-hyg-step">' + methodName + '</div><div class="cvc-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="cvc-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="cvc-hyg-cta"><button type="button" data-act="cvc-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="cvc-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="cvc-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="cvc-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="cvc-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="cvc-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="cvc-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="cvc-emr" id="cvc-emr"><div class="cvc-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="cvc-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="cvc-emr-sec"><div class="h">대상자</div>' +
        '<div class="cvc-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="cvc-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="cvc-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="cvc-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="cvc-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="cvc-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="cvc-emr-sec"><div class="h">처방 · 중심정맥관(CVC) 드레싱·관리 기준</div>' +
        '<div class="cvc-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="cvc-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="cvc-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="cvc-emr-row"><span>손위생·대상자 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 손 들기 수신호 약속, 클로르헥시딘·테이프 알레르기, 발열·오한·삼출 등 감염 징후 사정 (클로르헥시딘 알레르기 시 세척·보고·포비돈 대체)</b></div>' +
        '<div class="cvc-emr-row"><span>물품 준비</span><b>CVC 드레싱 세트(무균 키트)·2% CHG-70% 알코올 소독액·멸균 장갑·마스크(시술자·환자)·투명 폴리우레탄 드레싱(Tegaderm)·CHG 젤 패드·멸균 거즈·무균 생리식염수·연결부 소독 캡·소독솜·청결 장갑·의료폐기물통·손소독제·날짜·시간·서명 라벨·간호기록지 (함정: 비멸균/개봉 방치 드레싱·과산화수소/알코올 단독·수돗물)</b></div>' +
        '<div class="cvc-emr-row"><span>보호·준비</span><b>프라이버시 보호(커튼·스크린) · 시술자·환자 모두 마스크 착용(환자는 고개 반대 방향) · 편안한 반좌위로 삽입 부위 노출 · 방수포 · 청결 장갑</b></div>' +
        '<div class="cvc-emr-row"><span>헌 드레싱 제거</span><b>장갑 낀 손으로 가장자리→중심·털 나는 방향으로 피부와 평행하게 천천히 제거(위로 세게 잡아당김·알코올로 문지름·가위 금지) · 한 손으로 카테터 고정해 이탈 방지 · 고령·피부 취약 시 피부 보호제·실리콘 드레싱 대체 · 청결 장갑은 손목에서 안쪽→바깥으로 뒤집어 벗기(맨손 금지)</b></div>' +
        '<div class="cvc-emr-row"><span>삽입 부위 사정</span><b>발적·종창·열감·압통·화농성 삼출물·출혈·봉합사·카테터 노출 길이(cm) 확인, 이전 기록과 비교 · 발열·오한·농성 삼출 시 CLABSI 의심 — 혈액배양 2세트 채혈·담당 즉시 보고·항생제/제거 결정 · 카테터 부분 이탈 시 다시 밀어 넣지 말고 삽입 길이 확인 후 즉시 보고</b></div>' +
        '<div class="cvc-emr-row"><span>두 번째 손위생·개봉</span><b>두 번째 손위생 6단계 → 멸균 키트 포장 가장자리 2.5cm 바깥을 잡아 개봉(중앙 찢기·입으로 불기·비소독 침대 위 금지) → 멸균 장갑 무균적으로 착용(앞면만 만지기)</b></div>' +
        '<div class="cvc-emr-row"><span>소독</span><b>2% CHG-70% 알코올로 삽입 부위 중심→바깥으로 충분히 넓게(지름 10cm 이상) 원형·격자 마찰 소독, 허브까지 포함, 30초 이상 문지른 뒤 완전히 자연 건조(입으로 불기·부채질 금지, 오염→청결 방향 금지) · 클로르헥시딘 알레르기 시 생리식염수로 씻어내고 포비돈-요오드 대체·담당 확인</b></div>' +
        '<div class="cvc-emr-row"><span>드레싱 적용</span><b>완전 건조 후 CHG 젤 패드를 삽입 부위에 놓고 투명 폴리우레탄 드레싱을 주름·공기방울 없이 허브까지 밀착 · 삼출·출혈 시 멸균 거즈 드레싱으로 전환해 48시간 내 교체 · 날짜·시간·서명 라벨 부착 · 교환 주기: 투명 7일·거즈 2일</b></div>' +
        '<div class="cvc-emr-row"><span>허브·연결부</span><b>모든 루멘 연결부(허브)를 클로르헥시딘으로 15초 이상 문질러 소독(Scrub the hub)하고 완전히 건조 후 연결 · 각 루멘 clamp 상태·개통(역류·저항) 확인 · 소독 캡 적용 · 연결부를 여는 순간 흉통·호흡곤란·저혈압 시 공기색전 — 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 · 주입 저항·통증 시 강제 flush 금지·담당 보고·처방(tPA 등)</b></div>' +
        '<div class="cvc-emr-row"><span>마무리</span><b>오염 물품 의료폐기물통 분리배출(일반 쓰레기통 금지) · 체위 정리 · CVC 임의로 만지거나 당기지 않기·드레싱이 젖지 않게 하기·통증·발열 시 즉시 알리기 교육 · 고정 상태·삽입 길이 표시·연결부 점검 · 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 중심정맥관(CVC) 드레싱 교환 시행';
  }
  function siteDesc() {
    if (S.clabsi) return '발열 ' + (S.temp || 38.6).toFixed(1) + '℃·오한, 삽입 부위 발적·농성 삼출물 — CLABSI 의심';
    if (S.pulled) return '드레싱 제거 중 카테터 2cm 이탈 확인 — 노출 길이 재확인, 밀어 넣지 않음';
    if (S.frail) return '고령·피부 취약 — 표피 박탈 위험, 발적·삼출 없음. 피부 보호제·실리콘 드레싱 대체';
    if (S.chgAllergy) return '삽입 부위 발적·삼출 없음 — 클로르헥시딘 접촉 피부염 병력 확인';
    return '발적·종창·열감·압통·화농성 삼출·출혈 없음, 봉합사 고정 양호';
  }
  function cleanDesc() {
    var l = S.clean.optOk ? CLEAN_LABEL[S.clean.opt] : '2% CHG-70% 알코올';
    if (S.chgAllergy) return '클로르헥시딘 알레르기 — 생리식염수로 씻어낸 뒤 ' + l + '로 대체 소독·중심→바깥 30초 이상·완전 자연 건조';
    return l + ' — 삽입 부위 중심→바깥 충분히 넓게 30초 이상 마찰 소독, 완전 자연 건조';
  }
  function dressDesc() {
    var l = S.apply.optOk ? APPLY_LABEL[S.apply.opt] : (S.exudate ? '멸균 거즈 드레싱(48시간 교체)' : 'CHG 젤 패드 + 투명 폴리우레탄 드레싱');
    return l + ' — 허브까지 공기방울 없이 밀착, 날짜·시간·서명 라벨 부착 · 교환 주기 ' + (S.exudate ? '2일' : '7일');
  }
  function hubDesc() {
    var s = '허브 15초 이상 scrub the hub 후 소독 캡 적용 · ' + S.lumens + '루멘 clamp·개통 확인 · 고정 상태 양호, 노출 ' + fmtCm(S.exposed) + ' cm 표시';
    if (S.occlusion) s += ' · PICC 주입 저항 — 강제 flush 금지·담당 보고';
    if (S.airEmbolism) s += ' · 공기색전 의심 — 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출';
    return s;
  }
  function reportDesc() {
    if (S.clabsi) return 'CLABSI 의심 보고 — 혈액배양 2세트 채혈 후 담당에게 즉시 보고함';
    if (S.pulled) return '카테터 부분 이탈 보고 — 삽입 길이 확인 후 담당에게 즉시 보고함';
    if (S.chgAllergy) return '클로르헥시딘 알레르기 보고 — 대체 소독제(포비돈) 담당 확인';
    if (S.airEmbolism) return '공기색전 응급 보고 — 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출';
    if (S.occlusion) return 'PICC 폐색 의심 보고 — 강제 flush 금지·담당 보고·처방 대기';
    return '감염 징후 없음 — 보고 사항 없음';
  }
  function respTextOf() {
    if (S.aborted === 'air' || S.airEmbolism) return '연결부 개방 후 흉통·호흡곤란·저혈압 — 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출, 담당에게 보고';
    if (S.clabsi) return 'CLABSI 의심(발열 ' + (S.temp || 38.6).toFixed(1) + '℃·오한·발적·농성 삼출) — 혈액배양 2세트 채혈·담당 즉시 보고, 멸균 거즈 드레싱으로 교환';
    if (S.pulled) return '카테터 2cm 이탈 확인 — 다시 밀어 넣지 않고 삽입 길이 확인 후 담당 즉시 보고, 고정 유지·투명 드레싱 교환';
    if (S.chgAllergy) return '클로르헥시딘 알레르기 확인 — 즉시 소독제를 멈추고 생리식염수로 씻어낸 뒤 보고·포비돈 대체 소독, 이상 반응 없음';
    if (S.frail) return '고령·피부 취약 — 피부 보호제·실리콘 드레싱으로 대체, 피부와 평행하게 제거 후 표피 손상 최소화, 이상 반응 없음';
    if (S.peds) return '소아 — 보호자와 함께 안정시키고 고개·몸을 고정한 뒤 천천히 무균 교환, 이상 반응 없음';
    if (S.refuse) return '불안·드레싱 거부 — 절차 설명·불안 완화 후 동의 하에 교환, 이상 반응 없음';
    if (S.occlusion) return 'PICC 주입 저항·통증 — 강제 flush 금지, 담당에게 보고해 폐색 원인 확인·처방 대기, 이상 반응 없음';
    return cathLabel() + ' ' + S.site + ' · 노출 ' + fmtCm(S.exposed) + ' cm · 삽입 부위 사정 특이소견 없음 — 드레싱 교환 중 통증·이상 반응 없음';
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
    var h = '<div class="cvc-cover" id="cvc-rec-cover"><div class="cvc-record">' +
      '<div class="cvc-rec-hd"><b>🗒 간호기록지 · 중심정맥관(CVC) 드레싱·관리</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="cvc-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="cvc-rec-body">' +
        '<div class="cvc-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="cvc-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="cvc-rec-sec"><div class="lb">중심정맥관(CVC) 드레싱·관리 기록 <em>직접 확인·수행한 내용</em></div><div class="cvc-rec-grid">' +
          '<div class="cvc-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="cvc-rec-field"><span>시행 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="cvc-rec-field"><span>카테터 종류</span><b>' + esc(cathLabel()) + '</b></div>' +
          '<div class="cvc-rec-field"><span>삽입 부위 · 루멘 수</span><b>' + esc(S.site) + ' · ' + S.lumens + '루멘</b></div>' +
          '<div class="cvc-rec-field"><span>노출 길이 (cm)</span><b>' + fmtCm(S.exposed) + ' cm</b></div>' +
          '<div class="cvc-rec-field"><span>삽입 부위 사정</span><b>' + esc(siteDesc()) + '</b></div>' +
          '<div class="cvc-rec-field"><span>소독액</span><b>' + esc(cleanDesc()) + '</b></div>' +
          '<div class="cvc-rec-field"><span>드레싱 종류 · 교환일</span><b>' + esc(dressDesc()) + '</b></div>' +
          '<div class="cvc-rec-field"><span>고정 · 허브</span><b>' + esc(hubDesc()) + '</b></div>' +
          '<div class="cvc-rec-field"><span>감염 보고 여부</span><b>' + esc(reportDesc()) + '</b></div>' +
          '<div class="cvc-rec-field"><span>대상자 반응 · 합병증</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="cvc-rec-field"><span>마무리</span><b>오염 물품 의료폐기물통 분리배출 · 체위 정리 · CVC 임의로 만지거나 당기지 않기·젖지 않게 하기·통증/발열 시 즉시 알리기 교육 · 마무리 손위생(6단계)</b></div>' +
        '</div></div>' +
        '<div class="cvc-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="cvc-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="cvc-rec-check' + (on ? ' on' : '') + '" data-act="cvc-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="cvc-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="cvc-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="cvc-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="cvc-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="cvc-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="cvc-rec-note" id="cvc-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="cvc-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="cvc-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var abortMsg = '';
    if (R.aborted === 'air') abortMsg = '<div class="cvc-tuberes bad"><span>공기색전</span><b>연결부 개방 후 흉통·호흡곤란 — 공기색전 의심: 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 후 담당에게 보고했습니다.</b></div>';
    var h = '<div class="cvc-cover" id="cvc-res-cover"><div class="cvc-result">' +
      '<div class="cvc-res-top">' +
        '<div class="cvc-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="cvc-res-title"><div class="k">확장 임상 술기 25번 · 중심정맥관(CVC) 드레싱·관리</div><h2>25 중심정맥관(CVC) 드레싱·관리</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="cvc-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="cvc-res-body">' + abortMsg +
        '<div class="cvc-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="cvc-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="cvc-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="cvc-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="cvc-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="cvc-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="cvc-res-ft"><button type="button" class="retry" data-act="cvc-retry">다시 연습하기</button><button type="button" class="exit" data-act="cvc-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="cvc-cover cvc-exitcover" id="cvc-exitcover"><div class="cvc-exitcard" role="dialog" aria-modal="true" aria-labelledby="cvc-exit-title">' +
      '<div class="cvc-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="cvc-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="cvc-exit-actions"><button type="button" class="stay" data-act="cvc-exit-stay">계속 연습</button><button type="button" class="leave" data-act="cvc-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#cvc-hyg-img');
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
    if (id === 'open') S.open = newOpen();
    if (id === 'clean') S.clean = newClean();
    if (id === 'apply') S.apply = newApply();
    if (id === 'hub') S.hub = newHub();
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
    if (i === 3 && !S.times.measured) S.times.measured = hhmmNow();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(25, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(25, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: S.aborted,
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(25, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__CVCSIM_SESSION = { key: (window.__CVCSIM_SESSION && window.__CVCSIM_SESSION.key) || '25cvc|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.cvc-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'cvc-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function dragIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'curtain') return 'curtain';
    if (k === 'pad') return 'pad';
    if (k === 'cleangloves' || k === 'dirtygloves' || k === 'wasteglove') return 'gloves';
    if (k === 'sterilegloves') return 'sgloves';
    if (k === 'assruler') return 'ruler';
    if (k === 'wasteold') return 'olddress';
    if (k === 'chgpaditem') return 'chgpad';
    if (k === 'gauzedress') return 'gauze';
    if (k === 'dressfilm') return 'film';
    if (k === 'datelabel') return 'label';
    if (k === 'cap') return 'cap';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'cvc-hyg-cover') { closeHyg(); return; }
    if (t.id === 'cvc-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.cvc-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.cvc-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#cvc-fx')) return;
    if (S.complete && t.closest && t.closest('#cvc-frame')) return;
    if (S.done) return;
    if (t.closest && t.closest('.cvc-tray-item')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.cvc-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 슬라이더 (노출 길이 cm) ── */
    var slEl = t.closest && t.closest('.cvc-vknob, .cvc-vtrack');
    if (slEl) {
      var m0 = /^cvc-([a-z]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      if (kind === 'len') {
        if (id !== 'assess' || !S.assess.lenChecked || S.assess.lenOk) return;
        S.drag = { mode: 'len' };
        sliderFromClient('len', e.clientX);
        try { e.preventDefault(); } catch (erN) {}
        return;
      }
    }
    /* ── 문지름 구역 (헌 드레싱 떼기 · CHG 소독 · hub scrub) ── */
    var scz = t.closest && t.closest('.cvc-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      var uvS0 = uvFromClient(e.clientX, e.clientY);
      var okS = false;
      if (sk === 'peel') {
        if (id !== 'remove') return;
        if (!S.remove.optOk) { toast('먼저 헌 드레싱 제거 방법 핫스팟을 고르세요', 'info'); return; }
        if (S.remove.peeled) return;
        okS = true;
      } else if (sk === 'clean') {
        if (id !== 'clean') return;
        if (!S.clean.optOk) { toast('먼저 소독액·방법 핫스팟을 고르세요', 'info'); return; }
        if (S.clean.scrubbed) return;
        okS = true;
      } else if (sk === 'hub') {
        if (id !== 'hub') return;
        if (!S.hub.optOk) { toast('먼저 hub 소독 방법 핫스팟을 고르세요', 'info'); return; }
        if (S.hub.scrubbed) return;
        okS = true;
      }
      if (okS) {
        S.drag = { mode: 'scrub', kind: sk, last: uvS0 ? { u: uvS0.u, v: uvS0.v } : null };
        try { e.preventDefault(); } catch (erS) {}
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
    if (S.drag && S.drag.mode === 'len') { sliderFromClient('len', e.clientX); return; }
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
    var d = S.drag; if (!d) return;
    if (d.mode === 'len') { S.drag = null; lenCheck(); return; }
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
    if (t.id === 'cvc-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'cvc-exitcover' || (tgtC.classList && tgtC.classList.contains('cvc-cover')))) return;
    }
    if (e.target && e.target.id === 'cvc-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#cvc-emr') && !e.target.closest("[data-act='cvc-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#cvc-emr') && !e.target.closest("[data-act='cvc-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.cvc-tray-item');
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
    if (act === 'cvc-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'cvc-exit-stay') { stayInSim(); return; }
    if (act === 'cvc-exit-leave') { exitToHome(); return; }
    if (act === 'cvc-count-skip') { skipCountdown(); return; }
    if (act === 'cvc-retry') { retry(); return; }
    if (act === 'cvc-exit') { exitToHome(); return; }
    if (act === 'cvc-abort-done') { finishAborted(); return; }
    if (act === 'cvc-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'open') openHyg('mid', mth);
      else if (id === 'finish') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'cvc-hyg-mid') { if (id !== 'open') return; openHyg('mid', 'soap'); return; }
    if (act === 'cvc-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'cvc-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'cvc-hyg-close') { closeHyg(); return; }
    if (act === 'cvc-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'cvc-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·알레르기/감염 사정 ── */
    if (act === 'cvc-ask') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'explain') toast('목적·절차·손 들기 수신호 약속 ✓ — 불편하면 손을 들도록 안내', 'ok');
      else if (ck === 'allergy') {
        if (S.chgAllergy) toast('⚠ 클로르헥시딘 소독액 알레르기 병력 확인 — 즉시 멈추고 세척·보고, 포비돈 대체!', 'warn');
        else toast('클로르헥시딘 소독액·테이프 알레르기 없음 ✓', 'ok');
      } else if (ck === 'infection') {
        if (S.clabsi) toast('⚠ 발열 ' + (S.temp || 38.6).toFixed(1) + '℃·오한·발적·농성 삼출 — CLABSI 의심 징후!', 'warn');
        else toast('발열·오한·삽입 부위 통증·삼출 등 감염 징후 없음 ✓', 'ok');
      } else if (ck === 'site') toast('카테터 확인 ✓ — ' + S.cath + ' · ' + S.site + ' · 노출 ' + fmtCm(S.exposed) + ' cm', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-ev') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (!evRevealed()) return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      var et = evType();
      if (ek === evGood()) {
        S.check.evOk = true; fx('ok');
        if (et === 'chg') toast('클로르헥시딘 알레르기 — 세척·보고·대체 소독제(포비돈) 확인 ✓', 'ok');
        else if (et === 'refuse') toast('설명·불안 완화·동의 확인 ✓', 'ok');
        else toast('보호자와 안정·고정 후 천천히 무균 교환 ✓', 'ok');
      } else {
        S.check.evOk = false;
        var emsg;
        if (et === 'chg') {
          if (ek === 'continue') emsg = '같은 소독제를 계속 바름 — 알레르기·화상이 악화됩니다. 즉시 소독제를 멈추고 생리식염수로 씻어낸 뒤 보고·대체 소독제(포비돈)를 담당에게 확인합니다 (−2)';
          else if (ek === 'rub') emsg = '문지르고 그냥 드레싱함 — 자극이 심해집니다. 즉시 소독제를 멈추고 세척·보고·대체 소독제를 확인합니다 (−2)';
          else emsg = '보고 없이 넘어감 — 알레르기 보고와 대체 소독제 확인이 필요합니다 (−2)';
        } else if (et === 'refuse') {
          if (ek === 'force') emsg = '환자를 누르고 강제로 함 — 거부·손상 위험이 큽니다. 절차를 단계적으로 설명하고 불안을 완화한 뒤 동의를 얻습니다 (−2)';
          else if (ek === 'silent') emsg = '설명 없이 진행 — 불안이 커집니다. 절차를 설명하고 동의를 확인합니다 (−2)';
          else emsg = '교환을 무기한 미룸 — 감염·이탈 위험이 커집니다. 설명·동의 후 시행하거나 담당과 상의합니다 (−2)';
        } else {
          if (ek === 'force') emsg = '아이를 억지로 누르고 빠르게 끝냄 — 이탈·손상 위험이 큽니다. 보호자와 함께 안정시키고 고개·몸을 고정한 뒤 천천히 무균 교환합니다 (−2)';
          else if (ek === 'stop') emsg = '울면 그만두고 나중에 함 — 안정 후 시행해야 합니다. 보호자와 함께 안정시키고 고정 후 교환합니다 (−2)';
          else emsg = '관을 느슨하게 고정함 — 이탈 위험이 큽니다. 보호자와 함께 안정·고정 후 천천히 무균 교환합니다 (−2)';
        }
        addErr('ev-wrong', emsg, 'ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      var cmiss = [];
      if (!S.check.askOk) cmiss.push('개방형 질문'); if (!S.check.wri) cmiss.push('입원팔찌↔처방 대조');
      if (!S.check.explain) cmiss.push('설명·수신호'); if (!S.check.allergy) cmiss.push('알레르기 사정');
      if (!S.check.infection) cmiss.push('감염 징후 사정'); if (!S.check.site) cmiss.push('카테터·노출 확인');
      if (cmiss.length) { addErr('check-miss', '대상자 확인·사정 누락 — ' + cmiss.join(' · ') + ' (−2)', 'check-miss', 2); return; }
      if (evType() && !S.check.evOk) { addErr('check-ev', (evType() === 'chg' ? '클로르헥시딘 알레르기 대응 누락 — 세척·보고·대체 소독제(포비돈) 확인이 필요합니다' : (evType() === 'refuse' ? '불안·드레싱 거부 대응 누락 — 설명·불안 완화·동의 확인이 필요합니다' : '소아 대응 누락 — 보호자와 안정·고정 후 천천히 무균 교환이 필요합니다')) + ' (−2)', 'check-ev', 2); return; }
      completeStep('손위생·대상자 확인·설명·알레르기/감염 사정 완료'); return;
    }
    /* ── 3/11 프라이버시·마스크·체위·방수포·청결 장갑 ── */
    if (act === 'cvc-mask') {
      if (id !== 'protect') return;
      var mk = el.getAttribute('data-k'); S.protect.mask = mk;
      if (mk === 'good') { S.protect.maskOk = true; fx('tap'); toast('시술자·환자 모두 마스크 ✓ — 환자는 고개를 반대 방향으로', 'ok'); }
      else if (mk === 'solo') { S.protect.maskOk = false; addErr('mask-solo', '시술자만 마스크 착용 — 환자 비말·분비물로 삽입 부위가 오염됩니다. 시술자·환자 모두 마스크를 착용하고 환자는 고개를 반대 방향으로 돌립니다 (−2)', 'mask-solo', 2); }
      else { S.protect.maskOk = false; addErr('mask-none', '마스크 없이 시행 — 대화·비말로 삽입 부위가 오염됩니다. 시술자·환자 모두 마스크를 착용합니다 (−2)', 'mask-none', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-pos') {
      if (id !== 'protect') return;
      if (!S.protect.maskOk) { toast('먼저 마스크 핫스팟에서 올바른 방법을 고르세요', 'info'); return; }
      if (S.protect.position) return;
      S.protect.position = true; fx('tap'); toast('편안한 반좌위 · 삽입 부위 노출 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-protect-done') {
      if (id !== 'protect') return;
      var pm = [];
      if (!S.protect.maskOk) pm.push('마스크(시술자·환자)'); if (!S.protect.position) pm.push('편안한 반좌위·노출');
      if (!S.protect.curtain) pm.push('프라이버시(커튼·스크린)'); if (!S.protect.pad) pm.push('방수포'); if (!S.protect.glove) pm.push('청결 장갑');
      if (pm.length) { addErr('protect-miss', '프라이버시·마스크·체위·방수포·청결 장갑 누락 — ' + pm.join(' · ') + ' (−2)', 'protect-miss', 2); return; }
      completeStep('프라이버시·마스크·체위·방수포·청결 장갑 완료'); return;
    }
    /* ── 4/11 헌 드레싱 제거·청결 장갑 벗기 ── */
    if (act === 'cvc-rm-opt') {
      if (id !== 'remove') return;
      var rk = el.getAttribute('data-k'); S.remove.opt = rk;
      var rcorr = removeCorrect();
      if (rk === rcorr) { S.remove.optOk = true; fx('tap'); toast(rcorr === 'silicone' ? '고령·피부 취약 — 피부 보호제·실리콘 드레싱 대체 제거 ✓' : '가장자리→중심·피부와 평행 제거 ✓', 'ok'); }
      else {
        S.remove.optOk = false;
        var rmsg;
        if (S.frail && rk === 'parallel') rmsg = '고령·피부 취약 — 표피가 함께 벗겨집니다. 피부 보호제·실리콘 드레싱으로 대체해 피부와 평행하게 제거합니다 (−2)';
        else if (!S.frail && rk === 'silicone') rmsg = '피부 취약 소견이 없어 실리콘 대체는 적절하지 않습니다. 가장자리→중심·피부와 평행하게 제거합니다 (−2)';
        else if (rk === 'yank') rmsg = '드레싱을 위쪽으로 세게 잡아당김 — 피부박탈·카테터 이탈 위험이 큽니다. 가장자리→중심·피부와 평행하게 천천히 제거합니다 (−2)';
        else if (rk === 'alcohol') rmsg = '알코올로 테이프를 적셔 문지름 — 피부 자극·건조가 심해집니다. 피부와 평행하게 천천히 제거합니다 (−2)';
        else rmsg = '카테터 옆으로 가위를 넣어 잘라 뗌 — 카테터 손상 위험이 큽니다. 손으로 피부와 평행하게 제거합니다 (−2)';
        addErr('remove-wrong', rmsg, 'remove-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-rm') {
      if (id !== 'remove') return;
      var rkk = el.getAttribute('data-k');
      if (!S.remove.peeled) { toast('먼저 문지름 구역에서 헌 드레싱을 떼어내세요', 'info'); return; }
      if (S.remove[rkk]) return;
      S.remove[rkk] = true; fx('tap');
      toast(rkk === 'guard' ? '한 손으로 카테터 고정 ✓ — 이탈 방지' : '헌 드레싱 오염·삼출물·날짜 표시 확인 ✓ — 의료폐기물로 배출', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-rm-trap') {
      if (id !== 'remove') return;
      S.remove.bare = true;
      addErr('remove-bare', '청결 장갑을 맨손으로 잡아당겨 벗음 — 맨손으로 장갑 표면을 만지면 오염됩니다. 손목에서 안쪽→바깥으로 뒤집어 벗깁니다 (−2)', 'remove-bare', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-remove-done') {
      if (id !== 'remove') return;
      if (!S.remove.optOk) {
        if (S.remove.opt) addErr('remove-miss', '헌 드레싱 제거 방법 오류 — ' + (S.frail ? '피부 보호제·실리콘 드레싱 대체 후 평행 제거' : '가장자리→중심·피부와 평행하게 천천히 제거') + '해야 합니다 (−2)', 'remove-miss', 2);
        else addErr('remove-miss', '헌 드레싱 제거 방법 선택 누락 — 가장자리→중심·피부와 평행하게 제거해야 합니다 (−2)', 'remove-miss', 2);
        return;
      }
      var rmm = [];
      if (!S.remove.peeled) rmm.push('헌 드레싱 떼기(문지름)'); if (!S.remove.guard) rmm.push('카테터 고정'); if (!S.remove.inspect) rmm.push('오염·날짜 확인'); if (!S.remove.glove) rmm.push('청결 장갑 뒤집어 벗기');
      if (rmm.length) { addErr('remove-rows', '헌 드레싱 제거·청결 장갑 벗기 누락 — ' + rmm.join(' · ') + ' (−2)', 'remove-rows', 2); return; }
      completeStep('헌 드레싱 제거·청결 장갑 벗기 완료'); return;
    }
    /* ── 5/11 삽입 부위 사정·감염/이탈 보고 ── */
    if (act === 'cvc-as') {
      if (id !== 'assess') return;
      var ask2 = el.getAttribute('data-k');
      if (S.assess.rows[ask2]) return;
      S.assess.rows[ask2] = true; fx('tap');
      if (ask2 === 'redness') { if (S.clabsi) toast('⚠ 발적·종창·열감·압통 — 삽입 부위 염증 소견!', 'warn'); else toast('발적·종창·열감·압통 없음 ✓', 'ok'); }
      else if (ask2 === 'drainage') { if (S.clabsi) toast('⚠ 화농성 삼출물 — CLABSI 의심!', 'warn'); else toast('화농성 삼출·출혈·체액 누출 없음 ✓', 'ok'); }
      else if (ask2 === 'suture') { if (S.pulled) toast('⚠ 카테터가 2cm 빠져나옴 — 봉합사 고정 확인, 노출 길이 재측정 필요!', 'warn'); else if (S.frail) toast('봉합사 고정 양호 · 고령·피부 취약(표피 박탈 위험) 확인', 'warn'); else toast('봉합사 고정 양호 · 노출 길이 ' + fmtCm(S.exposed) + ' cm 확인', 'ok'); }
      else { if (S.pulled) toast('⚠ 이전 기록과 비교 — 노출 길이 2cm 이탈!', 'warn'); else toast('이전 기록과 비교 ✓ — 카테터 이동·이탈 없음', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-as-ev') {
      if (id !== 'assess' || !assessEvType()) return;
      if (!assessEvRevealed()) return;
      var aev = el.getAttribute('data-k'); S.assess.ev = aev;
      var aet = assessEvType();
      if (aev === assessEvGood()) {
        S.assess.evOk = true; fx('ok');
        if (aet === 'clabsi') { S.times.reported = hhmmNow(); toast('CLABSI 의심 — 혈액배양 2세트 채혈·담당 즉시 보고 ✓', 'ok'); }
        else { S.times.reported = hhmmNow(); toast('카테터 이탈 — 다시 밀어 넣지 않고 삽입 길이 확인·담당 즉시 보고 ✓', 'ok'); }
      } else {
        S.assess.evOk = false;
        var amsg;
        if (aet === 'clabsi') {
          if (aev === 'antipyretic') amsg = '해열제만 주고 관찰 — 배양·항생제가 필요한 응급입니다. 혈액배양 2세트 채혈·담당 즉시 보고 (−2)';
          else if (aev === 'silent') amsg = '드레싱만 갈고 보고하지 않음 — CLABSI 의심: 보고·배양이 필요합니다 (−2)';
          else amsg = '카테터를 임의 제거하고 귀가시킴 — 의료진 결정이 필요합니다. 보고 후 결정합니다 (−2)';
        } else {
          if (aev === 'push') amsg = '카테터를 다시 밀어 넣어 고정 — 감염·공기색전·손상 위험이 큽니다. 다시 밀어 넣지 말고 삽입 길이를 확인해 담당에게 즉시 보고합니다 (−2)';
          else if (aev === 'cover') amsg = '그냥 드레싱만 붙임 — 이탈 보고가 필요합니다. 삽입 길이를 확인해 담당에게 즉시 보고합니다 (−2)';
          else amsg = '카테터를 잡고 세게 당김 — 손상·출혈 위험이 있습니다. 밀거나 당기지 말고 삽입 길이를 확인해 보고합니다 (−2)';
        }
        addErr('assess-ev-wrong', amsg, 'assess-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-assess-done') {
      if (id !== 'assess') return;
      var asm = S.assess;
      var missAs = ['redness', 'drainage', 'suture', 'compare'].filter(function (k) { return !asm.rows[k]; });
      if (missAs.length) { addErr('assess-rows', '삽입 부위 사정 누락 — 발적·삼출·봉합사·이전 비교 핫스팟을 모두 확인해야 합니다 (−2)', 'assess-rows', 2); return; }
      if (!asm.lenChecked) { addErr('assess-len', '노출 길이 확인 누락 — [노출 길이 자]를 카테터에 대고 노출 길이(cm)를 재어 슬라이더로 맞춰야 합니다 (−2)', 'assess-len', 2); return; }
      if (!asm.lenOk) { addErr('assess-len-ok', '노출 길이 판정 오류 — 자로 잰 노출 길이와 슬라이더 값이 다릅니다 (−2)', 'assess-len-ok', 2); return; }
      if (assessEvType() && !asm.evOk) { addErr('assess-ev-miss', (assessEvType() === 'clabsi' ? 'CLABSI 의심 대응 누락 — 혈액배양 2세트 채혈·담당 즉시 보고가 필요합니다' : '카테터 이탈 대응 누락 — 다시 밀어 넣지 말고 삽입 길이 확인·담당 즉시 보고가 필요합니다') + ' (−2)', 'assess-ev-miss', 2); return; }
      completeStep('삽입 부위 사정 완료'); return;
    }
    /* ── 6/11 두 번째 손위생·멸균 키트 개봉·멸균 장갑 ── */
    if (act === 'cvc-op-opt') {
      if (id !== 'open') return;
      var ok2 = el.getAttribute('data-k'); S.open.opt = ok2;
      if (ok2 === 'edge') { S.open.optOk = true; fx('tap'); toast('가장자리 2.5cm 바깥을 잡고 개봉 ✓', 'ok'); }
      else {
        S.open.optOk = false;
        if (ok2 === 'tear') addErr('open-tear', '포장을 중앙부터 찢어 염 — 무균술 위반입니다. 가장자리 2.5cm 바깥을 잡고 개봉합니다 (−2)', 'open-wrong', 2);
        else if (ok2 === 'blow') addErr('open-blow', '입으로 불어 포장을 염 — 오염됩니다. 가장자리 2.5cm 바깥을 잡고 개봉합니다 (−2)', 'open-wrong', 2);
        else addErr('open-table', '소독하지 않은 침대 위에 올려 개봉 — 오염됩니다. 가장자리 2.5cm 바깥을 잡고 개봉합니다 (−2)', 'open-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-op-trap') {
      if (id !== 'open') return;
      S.open.touch = true;
      addErr('open-touch', '멸균 장갑 안쪽 면을 맨손으로 만짐 — 장갑이 오염됩니다. 장갑은 앞면(접힌 면)만 만지며 무균적으로 착용합니다 (−2)', 'open-touch', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-open-done') {
      if (id !== 'open') return;
      if (S.hygList.mid.count < 1) { addErr('open-hyg', '두 번째 손위생 누락 — 멸균 키트 개봉 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'open-hyg', 2); return; }
      if (!S.open.optOk) {
        if (S.open.opt) addErr('open-miss', '멸균 키트 개봉 방법 오류 — 가장자리 2.5cm 바깥을 잡고 개봉해야 합니다 (−2)', 'open-miss', 2);
        else addErr('open-none', '멸균 키트 개봉 방법 선택 누락 — 가장자리 2.5cm 바깥을 잡고 개봉해야 합니다 (−2)', 'open-none', 2);
        return;
      }
      if (!S.open.glove) { addErr('open-glove', '멸균 장갑 착용 누락 — [멸균 장갑]을 간호사 손으로 끌어다 앞면만 만지며 착용해야 합니다 (−2)', 'open-glove', 2); return; }
      completeStep('두 번째 손위생·멸균 키트 개봉·멸균 장갑 완료'); return;
    }
    /* ── 7/11 2% CHG-알코올 소독·완전 건조 ── */
    if (act === 'cvc-cl-opt') {
      if (id !== 'clean') return;
      var clk = el.getAttribute('data-k'); S.clean.opt = clk;
      var ccorr = cleanCorrect();
      if (clk === ccorr) { S.clean.optOk = true; fx('tap'); toast(ccorr === 'povidone' ? '클로르헥시딘 알레르기 — 포비돈-요오드 대체 소독 ✓' : '2% CHG-70% 알코올 중심→바깥 소독 ✓', 'ok'); }
      else {
        S.clean.optOk = false;
        var cmsg;
        if (S.chgAllergy && clk === 'chg') cmsg = '클로르헥시딘 알레르기 — 같은 소독제를 계속 바르면 알레르기·화상이 악화됩니다. 생리식염수로 씻어낸 뒤 포비돈-요오드로 대체 소독합니다 (−2)';
        else if (!S.chgAllergy && clk === 'povidone') cmsg = '알레르기 병력이 없어 포비돈 대체는 적절하지 않습니다. 2% CHG-70% 알코올로 소독합니다 (−2)';
        else if (clk === 'alcohol') cmsg = '알코올 솜으로 한 번만 살짝 닦음 — 접촉 시간·범위가 부족합니다. 2% CHG-알코올로 중심→바깥 30초 이상 문지릅니다 (−2)';
        else cmsg = '바깥(오염)에서 중심으로 문지름 — 오염이 확산됩니다. 중심→바깥으로 문지릅니다 (−2)';
        addErr('clean-wrong', cmsg, 'clean-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-cl-trap') {
      if (id !== 'clean') return;
      S.clean.blew = true;
      addErr('clean-blow', '입으로 불거나 부채질해 빨리 말림 — 오염·자극 위험이 있습니다. 완전히 자연 건조합니다 (−2)', 'clean-blow', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-cl') {
      if (id !== 'clean') return;
      if (!S.clean.scrubbed) { toast('먼저 문지름 구역에서 중심→바깥으로 30초 이상 문지르세요', 'info'); return; }
      if (S.clean.dry) return;
      S.clean.dry = true; fx('tap'); toast('완전히 자연 건조 확인 ✓ — 마를 때까지 기다림', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-clean-done') {
      if (id !== 'clean') return;
      if (!S.clean.optOk) {
        if (S.clean.opt) addErr('clean-miss', '소독 방법 오류 — ' + (S.chgAllergy ? '포비돈-요오드로 대체 소독해야 합니다' : '2% CHG-알코올로 중심→바깥 30초 이상 문지르고 자연 건조해야 합니다') + ' (−2)', 'clean-miss', 2);
        else addErr('clean-miss', '소독액·방법 선택 누락 — 2% CHG-알코올로 중심→바깥 마찰 소독해야 합니다 (−2)', 'clean-miss', 2);
        return;
      }
      if (!S.clean.scrubbed) { addErr('clean-scrub', '마찰 소독 누락 — 문지름 구역에서 중심→바깥으로 30초 이상 문질러야 합니다 (−2)', 'clean-scrub', 2); return; }
      if (!S.clean.dry) { addErr('clean-dry', '자연 건조 누락 — 소독제가 완전히 마른 뒤 드레싱을 적용해야 합니다 (−2)', 'clean-dry', 2); return; }
      completeStep(cleanCorrect() === 'povidone' ? '포비돈-요오드 대체 소독·완전 자연 건조 완료' : '2% CHG-알코올 소독·완전 자연 건조 완료'); return;
    }
    /* ── 8/11 드레싱 적용·날짜/시간/서명 라벨 ── */
    if (act === 'cvc-ap-opt') {
      if (id !== 'apply') return;
      var apk = el.getAttribute('data-k'); S.apply.opt = apk;
      var acorr = applyCorrect();
      if (apk === acorr) { S.apply.optOk = true; fx('tap'); toast(acorr === 'gauze' ? '삼출·출혈 — 멸균 거즈 드레싱·48시간 교체 ✓' : 'CHG 젤 패드 + 투명 폴리우레탄 드레싱 밀착 ✓', 'ok'); }
      else {
        S.apply.optOk = false;
        var apmsg;
        if (S.exudate && apk === 'transparent') apmsg = '삼출·출혈이 있어 투명 드레싱으로는 밀착·관찰이 어렵습니다. 멸균 거즈 드레싱으로 전환해 48시간 내 교체합니다 (−2)';
        else if (!S.exudate && apk === 'gauze') apmsg = '삼출·출혈이 없어 거즈 드레싱은 적절하지 않습니다. CHG 젤 패드·투명 폴리우레탄 드레싱을 밀착합니다 (−2)';
        else if (apk === 'damp') apmsg = '아직 마르지 않은 소독제 위에 드레싱을 덮음 — 미건조: 피부 자극·감염 예방 효과가 떨어집니다. 완전히 자연 건조 후 적용합니다 (−2)';
        else apmsg = '카테터 허브를 노출한 채 삽입 부위만 덮음 — 허브까지 덮어야 오염을 막습니다 (−2)';
        addErr('apply-wrong', apmsg, 'apply-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-ap-trap') {
      if (id !== 'apply') return;
      S.apply.bubble = true;
      addErr('apply-bubble', '공기방울이 남은 채 드레싱을 붙임 — 밀착 불량으로 오염·박탈 위험이 커집니다. 주름·공기방울 없이 밀착합니다 (−2)', 'apply-bubble', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-ap') {
      if (id !== 'apply') return;
      var apk2 = el.getAttribute('data-k');
      if (apk2 === 'record') {
        if (!S.apply.label) { toast('먼저 드레싱을 붙이고 라벨을 부착하세요', 'info'); return; }
        if (S.apply.record) return;
        S.apply.record = true; fx('tap'); toast('드레싱 종류·교환일 기록 ✓ — ' + (S.exudate ? '멸균 거즈 48시간(2일)' : '투명 폴리우레탄 7일'), 'ok');
      } else {
        if (!S.apply.film) { toast('먼저 드레싱을 적용하세요', 'info'); return; }
        if (S.apply.dry) return;
        S.apply.dry = true; fx('tap'); toast('소독제 완전 건조 확인 ✓ — 미건조 드레싱 금지', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-apply-done') {
      if (id !== 'apply') return;
      if (!S.apply.optOk) {
        if (S.apply.opt) addErr('apply-miss', '드레싱 선택 오류 — ' + (S.exudate ? '멸균 거즈 드레싱(48시간 교체)' : 'CHG 젤 패드·투명 폴리우레탄 드레싱 밀착') + ' (−2)', 'apply-miss', 2);
        else addErr('apply-miss', '드레싱 선택 누락 — 드레싱 종류를 골라야 합니다 (−2)', 'apply-miss', 2);
        return;
      }
      var apm = [];
      if (!S.apply.gel) apm.push(S.exudate ? '멸균 거즈 드레싱' : 'CHG 젤 패드'); if (!S.apply.film) apm.push('드레싱 밀착');
      if (!S.apply.label) apm.push('날짜·시간·서명 라벨'); if (!S.apply.dry) apm.push('건조 확인'); if (!S.apply.record) apm.push('교환일 기록');
      if (apm.length) { addErr('apply-rows', '드레싱 적용·라벨 누락 — ' + apm.join(' · ') + ' (−2)', 'apply-rows', 2); return; }
      completeStep('드레싱 적용·날짜/시간/서명 라벨 완료'); return;
    }
    /* ── 9/11 허브·연결부 관리 ── */
    if (act === 'cvc-hb-ev') {
      if (id !== 'hub' || !hubEvType()) return;
      var hev = el.getAttribute('data-k'); S.hub.ev = hev;
      var het = hubEvType();
      if (hev === hubEvGood()) {
        S.hub.evOk = true; fx('ok');
        if (het === 'air') { S.aborted = 'air'; S.times.reported = hhmmNow(); toast('공기색전 — clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 ✓', 'ok'); }
        else { S.times.reported = hhmmNow(); toast('PICC 폐색 — 강제 flush 금지·담당 보고·처방 ✓', 'ok'); }
      } else {
        S.hub.evOk = false;
        var hmsg;
        if (het === 'air') {
          if (hev === 'sit') hmsg = '환자를 앉혀 숨을 쉬게 함 — 공기색전 시 왼쪽 Trendelenburg가 필요합니다. 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 (−2)';
          else if (hev === 'open') hmsg = '연결부를 열어 확인 — 공기 유입이 늘어납니다. 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 (−2)';
          else hmsg = '산소를 끄고 관찰 — 100% 산소가 필요합니다. 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 (−2)';
        } else {
          if (hev === 'flush') hmsg = '생리식염수를 힘껏 밀어 넣음 — 혈전 이동·카테터 파열 위험이 큽니다. 강제 flush 금지·담당 보고·처방 (−2)';
          else if (hev === 'shake') hmsg = '카테터를 흔들어 다시 넣음 — 손상·감염 위험이 있습니다. 강제 flush 금지·담당 보고 (−2)';
          else hmsg = '그냥 사용하지 말고 버림 — 의료진 평가가 필요합니다. 담당에게 보고해 원인 확인·처방을 받습니다 (−2)';
        }
        addErr('hub-ev-wrong', hmsg, 'hub-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-hb-opt') {
      if (id !== 'hub') return;
      if (S.airEmbolism && !S.hub.evOk) return;
      if (S.occlusion && !S.hub.evOk) return;
      var hk = el.getAttribute('data-k'); S.hub.opt = hk;
      if (hk === 'scrub') { S.hub.optOk = true; fx('tap'); toast('15초 이상 scrub the hub·완전 건조 ✓', 'ok'); }
      else {
        S.hub.optOk = false;
        if (hk === 'once') addErr('hub-once', '알코올 솜으로 한 번 살짝 닦고 연결 — 접촉 시간이 부족합니다. 클로르헥시딘으로 15초 이상 scrub the hub 후 완전 건조합니다 (−2)', 'hub-wrong', 2);
        else if (hk === 'caponly') addErr('hub-caponly', '소독 없이 새 캡만 낌 — 오염된 허브가 감염을 일으킵니다. 15초 이상 scrub the hub 후 소독 캡을 적용합니다 (−2)', 'hub-wrong', 2);
        else addErr('hub-wetwipe', '물티슈로 닦고 연결 — 소독 효과가 없습니다. 클로르헥시딘으로 15초 이상 scrub the hub (−2)', 'hub-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-hb') {
      if (id !== 'hub') return;
      if (S.airEmbolism && !S.hub.evOk) return;
      if (S.occlusion && !S.hub.evOk) return;
      var hkk = el.getAttribute('data-k');
      if (S.hub[hkk]) return;
      S.hub[hkk] = true; fx('tap');
      toast(hkk === 'lumen' ? '각 루멘 clamp·개통 확인 ✓ — 역류·저항 없음' : '교환 주기 안내 ✓ — 투명 7일·거즈 2일', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-hub-done') {
      if (id !== 'hub') return;
      if (S.airEmbolism && !S.hub.evOk) { addErr('hub-ev-miss', '공기색전 대응 누락 — 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출이 필요합니다 (−2)', 'hub-ev-miss', 2); return; }
      if (S.occlusion && !S.hub.evOk) { addErr('hub-ev-miss', 'PICC 폐색 대응 누락 — 강제 flush 금지·담당 보고·처방이 필요합니다 (−2)', 'hub-ev-miss', 2); return; }
      if (!S.hub.optOk) {
        if (S.hub.opt) addErr('hub-miss', 'hub 소독 방법 오류 — 15초 이상 scrub the hub 후 완전 건조해야 합니다 (−2)', 'hub-miss', 2);
        else addErr('hub-miss', 'hub 소독 방법 선택 누락 — 15초 이상 scrub the hub가 필요합니다 (−2)', 'hub-miss', 2);
        return;
      }
      if (!S.hub.scrubbed) { addErr('hub-scrub', '허브 소독 누락 — 문지름 구역에서 15초 이상 scrub the hub 해야 합니다 (−2)', 'hub-scrub', 2); return; }
      var hbm = [];
      if (!S.hub.lumen) hbm.push('루멘 clamp·개통 확인'); if (!S.hub.cap) hbm.push('소독 캡 적용'); if (!S.hub.freq) hbm.push('교환 주기 안내');
      if (hbm.length) { addErr('hub-rows', '허브·루멘·소독 캡·교환 주기 누락 — ' + hbm.join(' · ') + ' (−2)', 'hub-rows', 2); return; }
      completeStep('허브 scrub·루멘·고정·교환 주기 완료'); return;
    }
    /* ── 10/11 분리배출·체위 정리·교육·마무리 손위생 ── */
    if (act === 'cvc-fin') {
      if (id !== 'finish') return;
      var ffk = el.getAttribute('data-k');
      if (S.finish[ffk]) return;
      S.finish[ffk] = true; fx('tap');
      toast(ffk === 'position' ? '체위 편안하게 정리·주변 정돈 ✓' : (ffk === 'edu' ? 'CVC 임의로 만지거나 당기지 않기·드레싱이 젖지 않게 하기·통증·발열 시 즉시 알리기 교육 ✓' : '고정 상태·삽입 길이 표시·연결부 점검 ✓'), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-fin-trap') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '일반 쓰레기통 오분리 — 사용한 장갑·헌 드레싱은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'cvc-finish-done') {
      if (id !== 'finish') return;
      var fim = [];
      if (!S.finish.position) fim.push('체위 정리'); if (!S.finish.edu) fim.push('교육'); if (!S.finish.check) fim.push('고정·연결부 점검');
      if (!S.finish.waste) fim.push('오염 물품 분리배출'); if (!S.finish.tidy) fim.push('사용한 장갑 분리배출');
      if (S.hygList.fin.count < 1) fim.push('마무리 손위생');
      if (fim.length) { addErr('finish-miss', '체위 정리·교육·분리배출·마무리 누락 — ' + fim.join(' · ') + ' (−2)', 'finish-miss', 2); return; }
      completeStep('분리배출·체위 정리·교육·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'cvc-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'cvc-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'cvc-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.cvc-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.cvc-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'cvc-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.cvc-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.cvc-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'cvc-rec-submit') {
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
        if (!p.position) { toast('먼저 편안한 반좌위·노출 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.padZone)) { toast('방수포는 삽입 부위 아래(점선 구역)로 끌어다 까세요', 'info'); return; }
        p.pad = true; fx('drop'); toast('방수포 깔기 ✓ — 삽입 부위 아래', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'cleangloves') {
        if (p.glove) return;
        if (!p.pad) { toast('먼저 방수포를 까세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.gloveZone)) { toast('청결 장갑은 간호사 손(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        p.glove = true; fx('drop'); toast('청결 장갑 착용 ✓ — 헌 드레싱 제거 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'remove') {
      var rm = S.remove;
      if (k === 'dirtygloves') {
        if (rm.glove) return;
        if (!rm.peeled) { toast('먼저 문지름 구역에서 헌 드레싱을 떼어내세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.doffZone)) { toast('사용한 청결 장갑을 점선 구역으로 끌어다 손목에서 안쪽→바깥으로 뒤집어 벗기세요', 'info'); return; }
        rm.glove = true; fx('drop'); toast('청결 장갑 뒤집어 벗기 ✓ — 손목에서 안쪽→바깥으로', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'assess') {
      var m = S.assess;
      if (k === 'assruler') {
        if (m.lenChecked) return;
        if (!inZone(uv.u, uv.v, POS.lenZone)) { toast('노출 길이 자를 노출된 카테터(점선 구역)로 끌어다 대세요', 'info'); return; }
        m.lenChecked = true; fx('drop'); toast('노출 길이 자 대기 ✓ — 카드의 슬라이더로 잰 길이(cm)를 맞추세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'open') {
      var o = S.open;
      if (k === 'sterilegloves') {
        if (o.glove) return;
        if (!o.optOk) { toast('먼저 멸균 키트 개봉 방법 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.openGloveZone)) { toast('멸균 장갑을 간호사 손(점선 구역)으로 끌어다 앞면만 만지며 착용하세요', 'info'); return; }
        o.glove = true; fx('drop'); toast('멸균 장갑 착용 ✓ — 앞면만 만지며 무균적으로', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'apply') {
      var a = S.apply;
      if (k === 'chgpaditem') {
        if (a.gel) return;
        if (!a.optOk) { toast('먼저 드레싱 종류 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.siteZone)) { toast('CHG 젤 패드를 삽입 부위(점선 구역)로 끌어다 놓으세요', 'info'); return; }
        a.gel = true; fx('drop'); toast('CHG 젤 패드 배치 ✓ — 삽입 부위 중심', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'gauzedress') {
        if (a.gel) return;
        if (!a.optOk) { toast('먼저 드레싱 종류 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.siteZone)) { toast('멸균 거즈 드레싱을 삽입 부위(점선 구역)로 끌어다 놓으세요', 'info'); return; }
        a.gel = true; a.film = true; fx('drop'); toast('멸균 거즈 드레싱 적용 ✓ — 48시간 이내 교체', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'dressfilm') {
        if (a.film) return;
        if (!a.gel) { toast('먼저 CHG 젤 패드를 삽입 부위에 놓으세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.filmZone)) { toast('투명 폴리우레탄 드레싱을 드레싱 구역(점선)으로 끌어다 허브까지 밀착하세요', 'info'); return; }
        a.film = true; fx('drop'); toast('투명 폴리우레탄 드레싱 밀착 ✓ — 허브까지 공기방울 없이', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'datelabel') {
        if (a.label) return;
        if (!a.film) { toast('먼저 드레싱을 적용하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.labelZone)) { toast('날짜·시간·서명 라벨을 라벨 자리(점선 구역)로 끌어다 붙이세요', 'info'); return; }
        a.label = true; fx('snap'); toast('날짜·시간·서명 라벨 부착 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'hub') {
      var hb = S.hub;
      if (S.airEmbolism && !hb.evOk) return;
      if (S.occlusion && !hb.evOk) return;
      if (k === 'cap') {
        if (hb.cap) return;
        if (!hb.scrubbed) { toast('먼저 문지름 구역에서 허브를 15초 이상 문질러 소독하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.capZone)) { toast('소독 캡을 루멘 연결부(점선 구역)로 끌어다 적용하세요', 'info'); return; }
        hb.cap = true; fx('drop'); toast('소독 캡 적용 ✓ — 모든 루멘 연결부', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'finish') {
      var fi = S.finish;
      if (k === 'wasteold') {
        if (fi.waste) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('오염 물품은 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        fi.waste = true; fx('drop'); toast('오염 물품 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'wasteglove') {
        if (fi.tidy) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('사용한 장갑은 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요', 'info'); return; }
        fi.tidy = true; fx('drop'); toast('사용한 장갑 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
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
    var c = S.check, pt = S.protect, rm = S.remove, as = S.assess, op = S.open, cl = S.clean, ap = S.apply, hb = S.hub, fn = S.finish;
    return {
      engine: 'cvcsim2', version: VERSION, id: 25, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      cath: S.cath, cathLabel: cathLabel(), site: S.site, exposed: S.exposed, lumens: S.lumens,
      chgAllergy: !!S.chgAllergy, refuse: !!S.refuse, peds: !!S.peds, clabsi: !!S.clabsi, exudate: !!S.exudate,
      pulled: !!S.pulled, airEmbolism: !!S.airEmbolism, occlusion: !!S.occlusion, frail: !!S.frail, temp: S.temp || 0,
      evType: evType(), assessEvType: assessEvType(), hubEvType: hubEvType(), aborted: S.aborted || '',
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, key: S._hygKey || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: !!c.wri, explain: !!c.explain, allergy: !!c.allergy, infection: !!c.infection, site: !!c.site, ev: c.ev, evOk: !!c.evOk, evType: evType(), evRevealed: evRevealed(), ready: checkReady() },
      protect: { mask: pt.mask, maskOk: !!pt.maskOk, position: !!pt.position, curtain: !!pt.curtain, pad: !!pt.pad, glove: !!pt.glove, ready: protectReady() },
      remove: { opt: rm.opt, optOk: !!rm.optOk, correct: removeCorrect(), peelProg: Math.round((rm.peelProg || 0) * 1000) / 1000, peeled: !!rm.peeled, guard: !!rm.guard, inspect: !!rm.inspect, glove: !!rm.glove, bare: !!rm.bare, ready: removeReady() },
      assess: { rows: Object.assign({}, as.rows), lenChecked: !!as.lenChecked, lenVal: Number(as.lenVal), lenSet: !!as.lenSet, lenOk: !!as.lenOk, ev: as.ev, evOk: !!as.evOk, evType: assessEvType(), evRevealed: assessEvRevealed(), ready: assessReady() },
      open: { opt: op.opt, optOk: !!op.optOk, glove: !!op.glove, touch: !!op.touch, ready: openReady() },
      clean: { opt: cl.opt, optOk: !!cl.optOk, correct: cleanCorrect(), prog: Math.round((cl.prog || 0) * 1000) / 1000, scrubbed: !!cl.scrubbed, dry: !!cl.dry, blew: !!cl.blew, ready: cleanReady() },
      apply: { opt: ap.opt, optOk: !!ap.optOk, correct: applyCorrect(), gel: !!ap.gel, film: !!ap.film, label: !!ap.label, dry: !!ap.dry, record: !!ap.record, bubble: !!ap.bubble, ready: applyReady() },
      hub: { ev: hb.ev, evOk: !!hb.evOk, evType: hubEvType(), opt: hb.opt, optOk: !!hb.optOk, prog: Math.round((hb.prog || 0) * 1000) / 1000, scrubbed: !!hb.scrubbed, lumen: !!hb.lumen, cap: !!hb.cap, freq: !!hb.freq, ready: hubReady() },
      finish: { position: !!fn.position, edu: !!fn.edu, check: !!fn.check, waste: !!fn.waste, tidy: !!fn.tidy, trash: !!fn.trash, fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { ask: 'open', askOk: true, wri: true, explain: true, allergy: true, infection: true, site: true, ev: evType() ? evGood() : '', evOk: !!evType() }; }
  function protectFull() { return { mask: 'good', maskOk: true, position: true, curtain: true, pad: true, glove: true }; }
  function removeFull() { return { opt: removeCorrect(), optOk: true, peelProg: PEEL_NEED, peeled: true, guard: true, inspect: true, glove: true, bare: false }; }
  function assessFull() { return { rows: { redness: true, drainage: true, suture: true, compare: true }, lenChecked: true, lenVal: S.exposed, lenSet: true, lenOk: true, ev: assessEvType() ? assessEvGood() : '', evOk: !!assessEvType() }; }
  function openFull() { return { opt: 'edge', optOk: true, glove: true, touch: false }; }
  function cleanFull() { return { opt: cleanCorrect(), optOk: true, prog: CLEAN_NEED, scrubbed: true, dry: true, blew: false }; }
  function applyFull() { return { opt: applyCorrect(), optOk: true, gel: true, film: true, label: true, dry: true, record: true, bubble: false }; }
  function hubFull() { return { ev: hubEvType() ? hubEvGood() : '', evOk: !!hubEvType(), opt: 'scrub', optOk: true, prog: HUB_NEED, scrubbed: true, lumen: true, cap: true, freq: true }; }
  function finishFull() { return { position: true, edu: true, check: true, waste: true, tidy: true, trash: false }; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null; S.aborted = '';
    S.hygList = newHygList();
    S.check = newCheck(); S.protect = newProtect(); S.remove = newRemove(); S.assess = newAssess(); S.open = newOpen(); S.clean = newClean(); S.apply = newApply(); S.hub = newHub(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.check = checkFull(); S.hygList.main.count = Math.max(1, S.hygList.main.count); }
    if (i >= 3) S.protect = protectFull();
    if (i >= 4) { S.remove = removeFull(); if (!S.times.measured) S.times.measured = hhmmNow(); }
    if (i >= 5) { S.assess = assessFull(); if (assessEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 6) { S.open = openFull(); S.hygList.mid.count = Math.max(1, S.hygList.mid.count); }
    if (i >= 7) S.clean = cleanFull();
    if (i >= 8) S.apply = applyFull();
    if (i >= 9) { S.hub = hubFull(); if (S.airEmbolism) { S.aborted = 'air'; if (!S.times.reported) S.times.reported = hhmmNow(); } }
    if (i >= 10) { S.finish = finishFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); }
    paintAll();
  }

  window.NS_CVCSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 25; } catch (e) { return false; }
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.mid.count = Math.max(1, S.hygList.mid.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        S.check = checkFull(); S.protect = protectFull(); S.remove = removeFull(); S.assess = assessFull();
        S.open = openFull(); S.clean = cleanFull(); S.apply = applyFull(); S.hub = hubFull(); S.finish = finishFull();
        if (!S.times.measured) S.times.measured = hhmmNow();
        if ((assessEvType() || S.airEmbolism) && !S.times.reported) S.times.reported = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
