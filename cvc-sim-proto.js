/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.35.1 — 25번 중심정맥관(CVC) 드레싱·관리 「2D 벡터 황금 엔진」(NS_CVCSIM)
   ─ 01~24번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — CVC 드레싱 세트(무균 키트)·2% CHG-70% 알코올 소독액·멸균 장갑·마스크(시술자·환자)·투명 폴리우레탄 드레싱(Tegaderm)·CHG 젤 패드·멸균 거즈·무균 생리식염수·연결부 소독 캡·소독솜·청결 장갑·의료폐기물통·손소독제·날짜·시간·서명 라벨·간호기록지 + 함정: 비멸균/개봉 방치 드레싱·과산화수소/알코올 단독·수돗물, −2)
      → 2) 손위생(물과 비누 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명·손 들기 수신호 + 클로르헥시딘/테이프 알레르기·감염 징후 사정 (폐쇄형 질문 −2 · 클로르헥시딘 알레르기 시 세척·보고·포비돈 대체 분기 · 불안·거부 응대 · 소아 안정·고정 분기)
      → 3) 프라이버시 보호 · 마스크(시술자 + 환자 고개 반대 방향) · 편안한 반좌위 · 방수포 · 청결 장갑
      → 4) 헌 드레싱 제거(가장자리→중심·털 나는 방향·피부와 평행하게 천천히, 카테터 이탈 주의 · 고령 피부 취약 시 보호제·실리콘 드레싱 대체) · 청결 장갑 벗기(맨손 −2, 잡아당김 −2)
      → 5) 삽입 부위 사정(발적·종창·열감·압통·화농성 삼출·봉합사·노출 길이 cm·이전 기록 비교) · CLABSI 의심 시 혈액배양 2세트·즉시 보고 분기(미보고 −2) · 카테터 부분 이탈 시 밀어 넣지 말고 즉시 보고 분기
      → 6) 두 번째 손위생 후 멸균 키트 개봉(가장자리 2.5cm 바깥) · 멸균 장갑 착용(무균술 위반 −2)
      → 7) 2% CHG(클로르헥시딘)-알코올 소독(중심→바깥 마찰 소독 30초 이상~완전 자연 건조 · 입으로 불거나 부채질 −2 · 오염→청결 −2 · 클로르헥시딘 알레르기 시 포비돈 대체)
      → 8) 드레싱 적용(완전 건조 후 CHG 젤 패드/투명 폴리우레탄 드레싱 허브까지 공기방울 없이 밀착 — 삼출·출혈 시 멸균 거즈 드레싱 전환 48h 교체 · 부적합 드레싱/미건조 −2 · 날짜·시간·서명 라벨)
      → 9) 허브·연결부 관리(Scrub the hub 15초·완전 건조 · 루멘 clamp/개통·역류 · 소독 캡 · 교환 주기 안내: 투명 7일·거즈 2일 · 공기색전 분기: clamp·100% O2·왼쪽 Trendelenburg · PICC 폐색 분기: 강제 flush 금지·보고)
      → 10) 오염물 분리배출(일반 쓰레기통 −2) · 체위 정리 · 환자 교육(감염 징후·젖음/이탈 시 보고·손 대지 않기) · 고정·삽입 길이 표시·연결부 점검 · 마무리 손위생 6단계(누락 −2)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·카테터 종류·삽입 부위/루멘 수·노출 길이 cm·부위 사정·소독액·드레싱 종류/교환일·감염 보고 여부·대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .cvc-root 하위 스코프 격리 · html[data-cvcsim]은 마운트 중에만 존재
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
  var CHECK_ROWS = [
    ['band', '① 처방지와 입원팔찌·등록번호를 대조해 대상자를 확인한다'],
    ['explain', '② 드레싱 교환의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속한다'],
    ['allergy', '③ 클로르헥시딘 소독액·접착 테이프 알레르기 병력을 확인한다'],
    ['infection', '④ 발열·오한·삽입 부위 통증·삼출 등 감염 징후를 사정한다'],
    ['site', '⑤ 카테터 종류·삽입 부위·노출 길이(cm)·교환 예정일을 확인한다']
  ];
  /* 클로르헥시딘 알레르기 병력 — STEP 2 분기 (세척·보고·대체 소독제 확인) */
  var CHG_OPTS = [
    ['povidone', '클로르헥시딘 알레르기 — 즉시 소독제를 멈추고 생리식염수로 씻어낸 뒤 알레르기를 보고하고 대체 소독제(포비돈 등)를 담당에게 확인한다', '정답 — 세척·보고·대체 소독제(포비돈) 확인'],
    ['continue', '같은 소독제를 계속 바른다', '함정 −2 (알레르기·화상 악화)'],
    ['rub', '문지르고 그냥 드레싱한다', '함정 −2 (자극이 심해짐)'],
    ['skip', '보고 없이 넘어간다', '함정 −2 (보고·대체가 필요)']
  ];
  /* 불안·드레싱 거부 — STEP 2 분기 */
  var REFUSE_OPTS = [
    ['explain', '절차를 단계적으로 설명하고 불안을 완화한 뒤 동의를 얻어 시행하며 필요 시 담당과 상의한다', '정답 — 설명·불안 완화·동의 확인'],
    ['force', '환자를 누르고 강제로 한다', '함정 −2 (거부·손상 위험)'],
    ['silent', '설명 없이 진행한다', '함정 −2 (불안이 커집니다)'],
    ['delay', '교환을 무기한 미룬다', '함정 −2 (감염·이탈 위험)']
  ];
  /* 소아·움직임 — STEP 2 분기 */
  var PEDS_OPTS = [
    ['soothe', '보호자와 함께 아이를 안정시키고 고개·몸을 고정한 뒤 천천히 무균 교환한다', '정답 — 보호자와 안정·고정 후 천천히 무균 교환'],
    ['force', '아이를 억지로 누르고 빠르게 끝낸다', '함정 −2 (이탈·손상 위험)'],
    ['stop', '울면 그만두고 나중에 한다', '함정 −2 (안정 후 시행해야 함)'],
    ['loose', '관을 느슨하게 고정한다', '함정 −2 (이탈 위험)']
  ];
  var PROTECT_ROWS = [
    ['privacy', '① 커튼·스크린으로 프라이버시를 보호한다'],
    ['mask', '② 시술자와 환자 모두 마스크를 착용하고 환자는 고개를 반대 방향으로 돌린다'],
    ['position', '③ 편안한 체위(등받이를 올린 반좌위)로 하고 삽입 부위를 노출한다'],
    ['pad', '④ 방수포를 삽입 부위 아래에 깐다'],
    ['gloves', '⑤ 청결 장갑을 착용한다']
  ];
  var REMOVE_OPTS = [
    ['parallel', '헌 드레싱 가장자리를 잡고 피부와 평행하게(털 나는 방향) 가장자리→중심으로 천천히 떼어낸다 — 카테터 이탈 주의', '정답 — 가장자리→중심·피부와 평행·천천히'],
    ['silicone', '고령·피부 취약 — 피부 보호제를 바르고 실리콘 드레싱으로 대체해 피부와 평행하게 제거한다', '피부 취약 시 정답 — 피부 보호제·실리콘 드레싱 대체'],
    ['yank', '드레싱을 위쪽으로 세게 잡아당겨 한 번에 뗀다', '함정 −2 (피부박탈·카테터 이탈)'],
    ['alcohol', '알코올로 테이프를 적셔 문지르며 뗀다', '함정 −2 (피부 자극·건조)'],
    ['scissor', '카테터 옆으로 가위를 넣고 드레싱을 잘라 뗀다', '함정 −2 (카테터 손상)']
  ];
  var REMOVE_ROWS = [
    ['direction', '① 헌 드레싱을 가장자리→중심·털 나는 방향으로 피부와 평행하게 천천히 제거한다'],
    ['guard', '② 한 손으로 카테터를 피부에 고정하고 카테터가 당겨지지 않게 한다'],
    ['inspect', '③ 헌 드레싱의 오염·삼출물·날짜 표시를 확인하고 의료폐기물통에 버린다'],
    ['doff', '④ 청결 장갑을 손목에서 안쪽→바깥으로 뒤집어 벗는다']
  ];
  var ASSESS_ROWS = [
    ['redness', '① 발적·종창·열감·압통을 관찰한다'],
    ['drainage', '② 화농성 삼출물·출혈·체액 누출을 확인한다'],
    ['suture', '③ 봉합사 고정 상태와 카테터 노출 길이(cm)를 확인한다'],
    ['compare', '④ 이전 기록의 노출 길이와 비교해 카테터 이동·이탈 여부를 확인한다']
  ];
  /* CLABSI 의심(발열·오한·발적·농성 삼출) — STEP 5 분기 */
  var CLABSI_OPTS = [
    ['report', 'CLABSI를 의심해 혈액배양 2세트를 채혈하고 담당에게 즉시 보고해 항생제·제거 여부를 결정한다', '정답 — 혈액배양 2세트·담당 즉시 보고'],
    ['antipyretic', '해열제만 주고 관찰한다', '함정 −2 (배양·항생제가 필요한 응급)'],
    ['silent', '드레싱만 갈고 보고하지 않는다', '함정 −2 (보고·배양이 필요)'],
    ['remove', '카테터를 임의 제거하고 귀가시킨다', '함정 −2 (의료진 결정이 필요)']
  ];
  /* 카테터 부분 이탈 — STEP 5 분기 */
  var PULLED_OPTS = [
    ['hold', '카테터를 다시 밀어 넣지 말고 삽입 길이를 확인해 담당에게 즉시 보고한다', '정답 — 밀어 넣지 말고 삽입 길이 확인·즉시 보고'],
    ['push', '카테터를 다시 밀어 넣어 고정한다', '함정 −2 (감염·공기색전·손상 위험)'],
    ['cover', '그냥 드레싱만 붙인다', '함정 −2 (이탈 보고가 필요)'],
    ['pull', '카테터를 잡고 세게 당긴다', '함정 −2 (손상·출혈 위험)']
  ];
  var OPEN_OPTS = [
    ['edge', '멸균 키트 포장의 가장자리 2.5cm 바깥을 잡고 벗겨서 개봉한다', '정답 — 가장자리 2.5cm 바깥을 잡고 개봉'],
    ['tear', '포장을 중앙부터 빠르게 찢어 연다', '함정 −2 (무균술 위반)'],
    ['blow', '입으로 불어 포장을 연다', '함정 −2 (오염)'],
    ['table', '키트를 소독하지 않은 침대 위에 올려 개봉한다', '함정 −2 (오염)']
  ];
  var OPEN_ROWS = [
    ['hyg', '① 두 번째 손위생(물과 비누 6단계)을 시행한다'],
    ['outer', '② 포장 가장자리 2.5cm 바깥을 잡아 멸균 부위를 만지지 않고 개봉한다'],
    ['gloves', '③ 멸균 장갑을 앞면만 만지며 무균적으로 착용한다']
  ];
  var CLEAN_OPTS = [
    ['chg', '2% CHG-70% 알코올로 삽입 부위 중심에서 바깥으로 원형·격자로 30초 이상 충분히 문지른 뒤 완전히 자연 건조한다', '정답 — 2% CHG-알코올 중심→바깥 30초 이상·자연 건조'],
    ['povidone', '클로르헥시딘 알레르기 — 포비돈-요오드로 대체 소독하고 담당에게 확인한다', '클로르헥시딘 알레르기 시 정답 — 포비돈 대체 소독'],
    ['alcohol', '알코올 솜으로 한 번만 살짝 닦는다', '함정 −2 (접촉 시간·범위 부족)'],
    ['backward', '바깥(오염)에서 중심으로 문지른다', '함정 −2 (오염 확산)']
  ];
  var CLEAN_ROWS = [
    ['center', '① 삽입 부위 중심에서 바깥으로 충분히 넓게(지름 10cm 이상) 마찰 소독한다'],
    ['area', '② 카테터 허브·연결부까지 소독 범위에 포함한다'],
    ['dry', '③ 30초 이상 마찰 후 완전히 자연 건조한다']
  ];
  var APPLY_OPTS = [
    ['transparent', '완전 건조 후 CHG 젤 패드를 삽입 부위에 놓고 투명 폴리우레탄 드레싱을 주름·공기방울 없이 허브까지 밀착한다', '정답 — CHG 젤 패드·투명 드레싱 허브까지 밀착'],
    ['gauze', '삼출·출혈이 있어 멸균 거즈 드레싱으로 덮고 48시간 이내 교체한다', '삼출·출혈 시 정답 — 멸균 거즈 드레싱·48시간 교체'],
    ['damp', '소독제가 아직 마르지 않았는데 바로 드레싱을 덮는다', '함정 −2 (미건조 — 자극·감염 예방 효과 저하)'],
    ['hubopen', '카테터 허브는 노출한 채 삽입 부위만 덮는다', '함정 −2 (허브까지 덮어야 함)'],
    ['bubble', '공기방울이 남은 채 드레싱을 붙인다', '함정 −2 (밀착 불량)']
  ];
  var APPLY_ROWS = [
    ['dry', '① 소독제가 완전히 자연 건조되었는지 확인한다'],
    ['film', '② CHG 젤 패드(거즈)를 삽입 부위에 놓고 투명 드레싱을 허브까지 공기방울 없이 밀착한다'],
    ['label', '③ 드레싱에 날짜·시간·서명 라벨을 붙인다'],
    ['record', '④ 드레싱 종류와 교환일(투명 7일·거즈 2일)을 기록한다']
  ];
  var HUB_OPTS = [
    ['scrub', '클로르헥시딘으로 15초 이상 문질러 소독(Scrub the hub)하고 완전히 건조 후 연결한다', '정답 — 15초 이상 scrub the hub·완전 건조'],
    ['once', '알코올 솜으로 한 번 살짝 닦고 바로 연결한다', '함정 −2 (접촉 시간 부족)'],
    ['caponly', '소독 없이 새 캡만 끼운다', '함정 −2 (오염된 허브가 감염을 일으킴)'],
    ['wetwipe', '물티슈로 닦고 연결한다', '함정 −2 (소독 효과 없음)']
  ];
  var HUB_ROWS = [
    ['scrub', '① 모든 루멘 연결부(허브)를 2% CHG-알코올로 15초 이상 문질러 소독하고 완전히 건조한다'],
    ['lumen', '② 각 루멘의 clamp 상태와 개통(역류·저항)을 확인한다'],
    ['cap', '③ 모든 루멘에 소독 캡을 적용하고 연결부가 느슨하지 않은지 확인한다'],
    ['freq', '④ 드레싱 교환 주기(투명 7일·거즈 2일)와 날짜·시간·서명 표시를 확인·안내한다']
  ];
  /* 공기색전 — STEP 9 분기 (즉시 clamp·100% 산소·왼쪽 Trendelenburg) */
  var AIR_OPTS = [
    ['clamp', '즉시 연결부를 clamp하고 100% 산소를 주며 왼쪽 Trendelenburg 자세로 응급팀을 호출한다', '정답 — clamp·100% 산소·왼쪽 Trendelenburg·응급 호출'],
    ['sit', '환자를 앉혀 숨을 쉬게 한다', '함정 −2 (왼쪽 Trendelenburg가 필요)'],
    ['open', '연결부를 열어 확인한다', '함정 −2 (공기 유입이 늘어남)'],
    ['o2off', '산소를 끄고 관찰한다', '함정 −2 (100% 산소가 필요)']
  ];
  /* PICC 주입 저항·폐색 — STEP 9 분기 */
  var OCCL_OPTS = [
    ['report', '강제 flush하지 말고 담당에게 보고해 폐색 원인 확인·처방(tPA 등)을 받는다', '정답 — 강제 flush 금지·담당 보고·처방'],
    ['flush', '생리식염수를 힘껏 밀어 넣는다', '함정 −2 (혈전 이동·카테터 파열)'],
    ['shake', '카테터를 흔들어 다시 넣는다', '함정 −2 (손상·감염 위험)'],
    ['discard', '그냥 사용하지 말고 버린다', '함정 −2 (의료진 평가가 필요)']
  ];
  var FIN_ROWS = [
    ['waste', '① 헌 드레싱·장갑 등 오염 물품을 의료폐기물통에 분리배출한다'],
    ['tidy', '② 체위를 편안하게 정리하고 주변을 정돈한다'],
    ['edu', '③ CVC를 임의로 만지거나 당기지 않기·드레싱이 젖지 않게 하기·통증·발열 시 즉시 알리기를 교육한다'],
    ['check', '④ 드레싱 교환 후 카테터 고정 상태·삽입 길이 표시·연결부가 느슨하지 않은지 점검한다']
  ];
  var RECORD_RESPS_UI = [
    'CVC를 임의로 만지거나 당기지 않고 드레싱이 젖지 않게 하며 통증·발열 시 즉시 알리도록 교육함',
    '드레싱 교환 중 통증·출혈·이상 반응 없음 — 체위 편안하게 정리함',
    '삽입 부위 소독 후 피부 자극·알레르기 반응 없음 — 드레싱 밀착 양호',
    '허브 소독 후 루멘 개통·고정 상태 양호, 소독 캡 적용함'
  ];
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
  var REMOVE_LABEL = { parallel: '가장자리→중심·피부와 평행 제거', silicone: '피부 보호제·실리콘 드레싱 대체 제거', yank: '세게 잡아당김', alcohol: '알코올로 적셔 제거', scissor: '가위로 잘라 제거' };
  var CLEAN_LABEL = { chg: '2% CHG-70% 알코올', povidone: '포비돈-요오드(대체)', alcohol: '알코올 솜 한 번', backward: '바깥→중심' };
  var APPLY_LABEL = { transparent: 'CHG 젤 패드 + 투명 폴리우레탄 드레싱', gauze: '멸균 거즈 드레싱(48시간 교체)', damp: '미건조 드레싱', hubopen: '허브 노출 드레싱', bubble: '공기방울 드레싱' };
  var HUB_LABEL = { scrub: '15초 이상 scrub the hub', once: '한 번 살짝 닦음', caponly: '소독 없이 캡만', wetwipe: '물티슈' };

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
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, allergy: false, infection: false, site: false }, ev: '', evOk: false }; }
  function newProtect() { return { rows: { privacy: false, mask: false, position: false, pad: false, gloves: false } }; }
  function newRemove() { return { opt: '', optOk: false, rows: { direction: false, guard: false, inspect: false, doff: false }, bare: false }; }
  function newAssess() { return { rows: { redness: false, drainage: false, suture: false, compare: false }, ev: '', evOk: false }; }
  function newOpen() { return { opt: '', optOk: false, rows: { hyg: false, outer: false, gloves: false } }; }
  function newClean() { return { opt: '', optOk: false, rows: { center: false, area: false, dry: false }, blew: false }; }
  function newApply() { return { opt: '', optOk: false, rows: { dry: false, film: false, label: false, record: false } }; }
  function newHub() { return { opt: '', optOk: false, rows: { scrub: false, lumen: false, cap: false, freq: false }, ev: '', evOk: false }; }
  function newFinish() { return { rows: {}, trash: false, branch: '', branchOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function evType() { if (!S) return ''; if (S.chgAllergy) return 'chg'; if (S.refuse) return 'refuse'; if (S.peds) return 'peds'; return ''; }
  function evOpts() { var k = evType(); return k === 'chg' ? CHG_OPTS : (k === 'refuse' ? REFUSE_OPTS : (k === 'peds' ? PEDS_OPTS : [])); }
  function evGood() { var k = evType(); return k === 'chg' ? 'povidone' : (k === 'refuse' ? 'explain' : 'soothe'); }
  function evTitle() {
    if (evType() === 'chg') return '클로르헥시딘 알레르기 — 대상자: “소독약 바른 부위가 빨갛고 가려워요.” 클로르헥시딘 접촉 피부염 병력이 있습니다!';
    if (evType() === 'refuse') return '불안·드레싱 거부 — 대상자: “관이 빠질까 봐 무서워서 만지지도 못해요…”';
    if (evType() === 'peds') return '소아 — 대상자(보호자 동반): “아이가 관을 만지려고 하고 울며 몸을 움직여요…”';
    return '';
  }
  function assessEvType() { if (!S) return ''; if (S.clabsi) return 'clabsi'; if (S.pulled) return 'pulled'; return ''; }
  function assessEvOpts() { return assessEvType() === 'clabsi' ? CLABSI_OPTS : (assessEvType() === 'pulled' ? PULLED_OPTS : []); }
  function assessEvGood() { return assessEvType() === 'clabsi' ? 'report' : 'hold'; }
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
  function finRows() { return FIN_ROWS; }
  function checkReady() {
    if (!S) return false;
    var c = S.check;
    return S.hygList.main.count > 0 && c.askOk && (!evType() || c.evOk) && CHECK_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function protectReady() { return !!S && PROTECT_ROWS.every(function (r) { return S.protect.rows[r[0]]; }); }
  function removeReady() { return !!S && S.remove.optOk && REMOVE_ROWS.every(function (r) { return S.remove.rows[r[0]]; }); }
  function assessReady() {
    if (!S) return false;
    if (assessEvType() && !S.assess.evOk) return false;
    return ASSESS_ROWS.every(function (r) { return S.assess.rows[r[0]]; });
  }
  function openReady() { return !!S && S.hygList.mid.count > 0 && S.open.optOk && OPEN_ROWS.every(function (r) { return S.open.rows[r[0]]; }); }
  function cleanReady() { return !!S && S.clean.optOk && CLEAN_ROWS.every(function (r) { return S.clean.rows[r[0]]; }); }
  function applyReady() { return !!S && S.apply.optOk && APPLY_ROWS.every(function (r) { return S.apply.rows[r[0]]; }); }
  function hubReady() {
    if (!S) return false;
    var h = S.hub;
    if (S.airEmbolism) return h.evOk;
    if (S.occlusion && !h.evOk) return false;
    return h.optOk && HUB_ROWS.every(function (r) { return h.rows[r[0]]; });
  }
  function finishReady() {
    if (!S) return false;
    var f = S.finish;
    if (!FIN_ROWS.every(function (r) { return !!f.rows[r[0]]; })) return false;
    if (S.hygList.fin.count < 1) return false;
    return true;
  }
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
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), protect: newProtect(), remove: newRemove(), assess: newAssess(), open: newOpen(), clean: newClean(), apply: newApply(), hub: newHub(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'cvc-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.cvc-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — cvc_*.webp + 카트)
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
          '<div class="cvc-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="cvc-traytitle">필요한 물품</span></b><small id="cvc-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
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
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 개봉 방치 드레싱·과산화수소/알코올 단독·수돗물은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 대상자 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 대상자 성명을 확인하세요.';
      if (evType() && !c.evOk) return evTitle() + ' 알맞게 응대하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '대상자 확인·설명·사정 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '손위생·대상자 확인·설명·알레르기/감염 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var pr2 = S.protect;
      var missPr = PROTECT_ROWS.filter(function (r) { return !pr2.rows[r[0]]; });
      if (missPr.length) return '프라이버시·마스크·체위·방수포·청결 장갑 ' + (PROTECT_ROWS.length - missPr.length) + '/' + PROTECT_ROWS.length + ' — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '프라이버시·마스크·체위·방수포·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove;
      if (!rm.optOk) return rm.opt ? '제거 방법이 올바르지 않습니다 — 가장자리→중심·피부와 평행하게 천천히 제거하세요 (−2).' : '① 헌 드레싱 제거 방법을 고르세요 — 가장자리→중심·피부와 평행하게 천천히!';
      var missR = REMOVE_ROWS.filter(function (r) { return !rm.rows[r[0]]; });
      if (missR.length) return '헌 드레싱 제거·청결 장갑 벗기 ' + (REMOVE_ROWS.length - missR.length) + '/' + REMOVE_ROWS.length + ' — ' + missR[0][1].replace(/^[①②③④]\s*/, '');
      return '헌 드레싱 제거·청결 장갑 벗기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'assess') {
      var as = S.assess;
      if (assessEvType() && !as.evOk) return '⚠ ' + assessEvTitle() + ' 알맞게 대응하세요.';
      var missA0 = ASSESS_ROWS.filter(function (r) { return !as.rows[r[0]]; });
      if (missA0.length) return '삽입 부위 사정 ' + (ASSESS_ROWS.length - missA0.length) + '/' + ASSESS_ROWS.length + ' — ' + missA0[0][1].replace(/^[①②③④]\s*/, '');
      return '삽입 부위 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'open') {
      var op = S.open;
      if (S.hygList.mid.count < 1) return '① 두 번째 손위생(물과 비누 6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!op.optOk) return op.opt ? '개봉 방법이 올바르지 않습니다 — 포장 가장자리 2.5cm 바깥을 잡고 개봉하세요 (−2).' : '② 멸균 키트 개봉 방법을 고르세요 — 가장자리 2.5cm 바깥을 잡고 개봉!';
      var missO = OPEN_ROWS.filter(function (r) { return !op.rows[r[0]]; });
      if (missO.length) return '멸균 키트 개봉·멸균 장갑 ' + (OPEN_ROWS.length - missO.length) + '/' + OPEN_ROWS.length + ' — ' + missO[0][1].replace(/^[①②③]\s*/, '');
      return '두 번째 손위생·멸균 키트 개봉·멸균 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'clean') {
      var cl = S.clean;
      if (!cl.optOk) return cl.opt ? '소독 방법이 올바르지 않습니다 — ' + (S.chgAllergy ? '포비돈-요오드로 대체 소독하세요' : '2% CHG-알코올로 중심→바깥 30초 이상 문지르고 자연 건조하세요') + ' (−2).' : '① 소독액과 방법을 고르세요 — ' + (S.chgAllergy ? '클로르헥시딘 알레르기: 포비돈-요오드 대체!' : '2% CHG-70% 알코올로 중심→바깥 마찰 소독!');
      var missCl = CLEAN_ROWS.filter(function (r) { return !cl.rows[r[0]]; });
      if (missCl.length) return '2% CHG-알코올 소독·자연 건조 ' + (CLEAN_ROWS.length - missCl.length) + '/' + CLEAN_ROWS.length + ' — ' + missCl[0][1].replace(/^[①②③]\s*/, '');
      return '중심→바깥 마찰 소독·완전 자연 건조 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'apply') {
      var ap = S.apply;
      if (!ap.optOk) return ap.opt ? '드레싱 선택이 올바르지 않습니다 — ' + (S.exudate ? '삼출·출혈 시 멸균 거즈 드레싱(48시간 교체)' : '완전 건조 후 CHG 젤 패드·투명 드레싱 밀착') + ' (−2).' : '① 드레싱 종류를 고르세요 — 완전 건조 후 CHG 젤 패드/투명 필름 밀착!';
      var missAp = APPLY_ROWS.filter(function (r) { return !ap.rows[r[0]]; });
      if (missAp.length) return '드레싱 적용·라벨 ' + (APPLY_ROWS.length - missAp.length) + '/' + APPLY_ROWS.length + ' — ' + missAp[0][1].replace(/^[①②③④]\s*/, '');
      return '드레싱 적용·날짜/시간/서명 라벨 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'hub') {
      var hb = S.hub;
      if (S.airEmbolism && !hb.evOk) return '⚠ 연결부를 여는 순간 흉통·호흡곤란·저혈압 — 공기색전 의심! 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출!';
      if (S.aborted === 'air') return '공기색전 의심 — 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 후 담당에게 보고했습니다. [보고 완료 →]를 누르세요.';
      if (S.occlusion && !hb.evOk) return '⚠ 생리식염수 주입 시 저항·통증 — PICC 폐색 의심! 강제 flush 금지·담당에게 보고하세요.';
      if (!hb.optOk) return hb.opt ? 'hub 소독 방법이 올바르지 않습니다 — 15초 이상 scrub the hub 후 완전 건조하세요 (−2).' : '① 연결부(허브) 소독 방법을 고르세요 — 15초 이상 scrub the hub·완전 건조!';
      var missH = HUB_ROWS.filter(function (r) { return !hb.rows[r[0]]; });
      if (missH.length) return '허브·루멘·소독 캡·교환 주기 ' + (HUB_ROWS.length - missH.length) + '/' + HUB_ROWS.length + ' — ' + missH[0][1].replace(/^[①②③④]\s*/, '');
      return '허브 scrub·루멘·고정·교환 주기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      var missFr = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) return '분리배출·체위 정리·교육·점검 ' + (fr.length - missFr.length) + '/' + fr.length + ' — ' + missFr[0][1].replace(/^[①②③④]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '분리배출·체위 정리·교육·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·삽입 부위/루멘 수·노출 길이 cm·부위 사정·소독액·드레싱 종류/교체일·감염 보고 여부·대상자 반응을 기록하세요.';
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
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="cvc-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="cvc-lrow' + (on ? ' on' : '') + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="cvc-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="cvc-card cvc-rxcard" id="cvc-rxcard">' +
      '<div class="t">📋 처방 · <span class="cvc-rxtp">CVC</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var ev = evType();
    var h = rxCardHTML() +
      '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 설명 &amp; 알레르기/감염 사정</div>' +
      '<div class="cvc-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="cvc-okmark">✓ 완료</b>' : '<b class="cvc-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="cvc-vitsub" style="margin-top:3px;">② 대상자 확인 — 개방형 질문으로 성함을 묻고 입원팔찌·등록번호를 처방지와 대조합니다.</div>' +
      '<div class="cvc-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('cvc-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    if (ev) {
      h += '<div class="cvc-tuberes bad"><span>' + (ev === 'chg' ? '클로르헥시딘 알레르기' : (ev === 'refuse' ? '불안·거부' : '소아')) + '</span><b>' + esc(evTitle()) + ' — 알맞게 응대하세요!</b></div>' +
        '<div class="cvc-optrow">' +
        evOpts().map(function (o) {
          var cls = c.ev === o[0] ? (c.evOk ? ' on' : ' bad') : '';
          return optbtn('cvc-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CHECK_ROWS.map(function (r) { return lrow('cvc-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="cvc-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.cc) + '</b></div>' +
      '<div class="cvc-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 클로르헥시딘·테이프 알레르기와 발열·오한·삼출 등 감염 징후를 빠뜨리지 마세요. 알레르기 시 세척·보고 후 포비돈 대체, 테이프 알레르기·피부 취약 시 실리콘 대체입니다.</div></div>';
    return h;
  }
  function protectCardHTML() {
    var p = S.protect;
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-ptcard"><div class="t">🛏 프라이버시 · 마스크 · 체위 · 방수포 · 청결 장갑</div>' +
      '<div class="cvc-vitsub">드레싱 교환 전 대상자를 안전하게 준비합니다 — 순서대로 누르세요.</div>' +
      PROTECT_ROWS.map(function (r) { return lrow('cvc-protect-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="cvc-note">시술자·환자 모두 마스크를 착용하고 환자는 고개를 반대 방향으로 돌립니다 · 편안한 반좌위로 삽입 부위를 노출하고 방수포를 깐 뒤 청결 장갑을 착용합니다.</div></div>';
    return h;
  }
  function removeCardHTML() {
    var rm = S.remove;
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-rmcard"><div class="t">🩹 헌 드레싱 제거 · 청결 장갑 벗기</div>' +
      '<div class="cvc-tuberes"><span>카테터</span><b>' + esc(cathLabel()) + ' · ' + esc(S.site) + ' · 노출 ' + fmtCm(S.exposed) + ' cm</b></div>' +
      '<div class="cvc-vitsub">① 헌 드레싱 제거 방법을 고르세요 — <b>가장자리→중심, 피부와 평행하게 천천히</b>!</div>' +
      '<div class="cvc-optrow">' +
      REMOVE_OPTS.map(function (o) {
        var cls = rm.opt === o[0] ? (rm.optOk ? ' on' : ' bad') : '';
        return optbtn('cvc-remove-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      REMOVE_ROWS.map(function (r) { return lrow('cvc-remove-row', r[0], rm.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="cvc-cta cvc-cardbtn cvc-dangerbtn" data-act="cvc-remove-bare">청결 장갑을 맨손으로 잡아당겨 벗는다</button>' +
      '<div class="cvc-note">세게 잡아당김·알코올로 문지름·가위 사용 −2! · 가장자리→중심·털 나는 방향으로 피부와 평행하게 천천히 제거하며 한 손으로 카테터를 고정해 이탈을 막습니다 · 청결 장갑은 손목에서 안쪽→바깥으로 뒤집어 벗습니다(맨손 −2).</div></div>';
    return h;
  }
  function assessCardHTML() {
    var as = S.assess;
    var ev = assessEvType();
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-ascard"><div class="t">🔍 삽입 부위 사정 · 감염/이탈 보고</div>' +
      '<div class="cvc-wdisp"><small>노출 길이</small><b id="cvc-exp-val">' + fmtCm(S.exposed) + '<em> cm</em></b><span>' + esc(S.site) + ' · ' + S.lumens + '루멘</span></div>';
    if (ev) {
      h += '<div class="cvc-tuberes bad"><span>' + (ev === 'clabsi' ? 'CLABSI 의심' : '카테터 이탈') + '</span><b>' + esc(assessEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="cvc-optrow">' +
        assessEvOpts().map(function (o) {
          var cls = as.ev === o[0] ? (as.evOk ? ' on' : ' bad') : '';
          return optbtn('cvc-assess-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += '<div class="cvc-vitsub">① 삽입 부위를 사정하세요 — <b>발적·종창·열감·압통·화농성 삼출·봉합사·노출 길이(cm)</b>!</div>' +
      ASSESS_ROWS.map(function (r) { return lrow('cvc-assess-row', r[0], as.rows[r[0]], r[1]); }).join('') +
      '<div class="cvc-note">감염 의심 시 즉시 보고 −2! · 발적·농성 삼출·발열·오한은 CLABSI를 의심해 혈액배양 2세트·담당 즉시 보고 · 카테터가 빠져나오면 다시 밀어 넣지 말고 삽입 길이 확인 후 즉시 보고합니다.</div></div>';
    return h;
  }
  function openCardHTML() {
    var op = S.open, hyDone = S.hygList.mid.count > 0;
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-opcard"><div class="t">🧤 두 번째 손위생 · 멸균 키트 개봉 · 멸균 장갑</div>' +
      '<div class="cvc-vitsub">① 두 번째 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hyDone ? '<b class="cvc-okmark">✓ 완료</b>' : '<b class="cvc-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="cvc-vitsub">② 멸균 키트 개봉 방법을 고르세요 — <b>가장자리 2.5cm 바깥을 잡고 개봉</b>!</div>' +
      '<div class="cvc-optrow">' +
      OPEN_OPTS.map(function (o) {
        var cls = op.opt === o[0] ? (op.optOk ? ' on' : ' bad') : '';
        return optbtn('cvc-open-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      OPEN_ROWS.map(function (r) { return lrow('cvc-open-row', r[0], op.rows[r[0]], r[1]); }).join('') +
      '<div class="cvc-note">중앙을 찢거나 입으로 불거나 비소독 침대 위에 올리면 −2! · 포장 가장자리 2.5cm 바깥을 잡아 멸균 부위를 만지지 않고 개봉하고 멸균 장갑을 앞면만 만지며 착용합니다.</div></div>';
    return h;
  }
  function cleanCardHTML() {
    var cl = S.clean;
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-clcard"><div class="t">🧪 2% CHG-알코올 소독 · 완전 자연 건조</div>' +
      '<div class="cvc-wdisp"><small>소독액</small><b id="cvc-clean-val">' + (cl.optOk ? (cl.opt === 'povidone' ? '포비돈' : 'CHG') : '—') + '</b><span>' + (cl.optOk && cl.opt === 'povidone' ? '클로르헥시딘 알레르기 대체' : '2% CHG-70% 알코올 · 중심→바깥 30초↑') + '</span></div>' +
      '<div class="cvc-vitsub">① 소독액과 방법을 고르세요 — <b>' + (S.chgAllergy ? '클로르헥시딘 알레르기: 포비돈-요오드 대체' : '2% CHG-70% 알코올 중심→바깥 마찰 소독') + '</b>!</div>' +
      '<div class="cvc-optrow">' +
      CLEAN_OPTS.map(function (o) {
        var cls = cl.opt === o[0] ? (cl.optOk ? ' on' : ' bad') : '';
        return optbtn('cvc-clean-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      CLEAN_ROWS.map(function (r) { return lrow('cvc-clean-row', r[0], cl.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="cvc-cta cvc-cardbtn cvc-dangerbtn" data-act="cvc-clean-blow">입으로 불거나 부채질해 빨리 말린다</button>' +
      '<div class="cvc-note">입으로 불기/부채질 −2! · 오염→청결 방향 −2! · 2% CHG-알코올로 삽입 부위 중심→바깥으로 30초 이상 충분히 마찰 소독하고 완전히 자연 건조합니다(소독제 1회용 · 알코올 솜 한 번 닦기 금지).</div></div>';
    return h;
  }
  function applyCardHTML() {
    var ap = S.apply;
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-apcard"><div class="t">🩹 드레싱 적용 · 날짜/시간/서명 라벨</div>' +
      '<div class="cvc-wdisp"><small>드레싱</small><b id="cvc-apply-val">' + (ap.optOk ? (ap.opt === 'gauze' ? '거즈 2일' : '투명 7일') : '—') + '</b><span>' + (S.exudate ? '삼출·출혈 → 멸균 거즈 드레싱 48시간' : 'CHG 젤 패드 + 투명 폴리우레탄 7일') + '</span></div>' +
      '<div class="cvc-vitsub">① 드레싱과 적용 방법을 고르세요 — <b>' + (S.exudate ? '삼출·출혈 시 멸균 거즈 드레싱(48시간 교체)' : '완전 건조 후 CHG 젤 패드·투명 필름 밀착') + '</b>!</div>' +
      '<div class="cvc-optrow">' +
      APPLY_OPTS.map(function (o) {
        var cls = ap.opt === o[0] ? (ap.optOk ? ' on' : ' bad') : '';
        return optbtn('cvc-apply-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      APPLY_ROWS.map(function (r) { return lrow('cvc-apply-row', r[0], ap.rows[r[0]], r[1]); }).join('') +
      '<div class="cvc-note">미건조·허브 노출·공기방울 −2! · 완전 건조 후 CHG 젤 패드를 삽입 부위에 놓고 투명 폴리우레탄 드레싱을 주름·공기방울 없이 허브까지 밀착합니다 · 삼출·출혈 시 멸균 거즈 드레싱으로 전환해 48시간 내 교체합니다 · 날짜·시간·서명 라벨 부착.</div></div>';
    return h;
  }
  function hubCardHTML() {
    var hb = S.hub;
    var ev = hubEvType();
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-hbcard"><div class="t">🔗 허브·연결부 관리 — Scrub the hub 15초</div>';
    if (ev === 'air') {
      h += '<div class="cvc-tuberes bad"><span>공기색전</span><b>' + esc(hubEvTitle()) + ' 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출!</b></div>' +
        '<div class="cvc-optrow">' +
        AIR_OPTS.map(function (o) {
          var cls = hb.ev === o[0] ? (hb.evOk ? ' on' : ' bad') : '';
          return optbtn('cvc-hub-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
      if (hb.evOk) h += '<div class="cvc-tuberes ok"><span>대응</span><b>즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출 후 담당에게 보고 ✓</b></div>';
      h += '<div class="cvc-note">공기색전 의심 시 즉시 연결부를 잠그고 100% 산소·왼쪽 Trendelenburg 자세로 응급팀을 호출합니다 · 앉히거나 연결부를 열어 확인하지 않습니다.</div></div>';
      return h;
    }
    if (ev === 'occl' && !hb.evOk) {
      h += '<div class="cvc-tuberes bad"><span>PICC 폐색</span><b>' + esc(hubEvTitle()) + '</b></div>' +
        '<div class="cvc-optrow">' +
        OCCL_OPTS.map(function (o) {
          var cls = hb.ev === o[0] ? (hb.evOk ? ' on' : ' bad') : '';
          return optbtn('cvc-hub-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>' +
        '<div class="cvc-note">주입 저항·통증 시 강제 flush 금지! · 강제 flush는 혈전 이동·카테터 파열을 일으킵니다. 담당에게 보고해 원인 확인·처방(tPA 등)을 받습니다.</div></div>';
      return h;
    }
    h += '<div class="cvc-tuberes"><span>루멘</span><b>' + esc(cathLabel()) + ' · ' + S.lumens + '루멘 · ' + esc(S.site) + ' · 노출 ' + fmtCm(S.exposed) + ' cm</b></div>' +
      '<div class="cvc-vitsub">① 연결부(허브) 소독 방법을 고르세요 — <b>15초 이상 scrub the hub 후 완전 건조</b>!</div>' +
      '<div class="cvc-optrow">' +
      HUB_OPTS.map(function (o) {
        var cls = hb.opt === o[0] ? (hb.optOk ? ' on' : ' bad') : '';
        return optbtn('cvc-hub-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      HUB_ROWS.map(function (r) { return lrow('cvc-hub-row', r[0], hb.rows[r[0]], r[1]); }).join('') +
      '<div class="cvc-note">한 번 살짝 닦기·소독 없이 캡만·물티슈 −2! · 클로르헥시딘으로 15초 이상 문질러 소독(Scrub the hub)하고 완전히 건조 후 연결합니다 · 모든 루멘 clamp·개통 확인·소독 캡 적용 · 교환 주기(투명 7일·거즈 2일) 안내.</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fr = finRows();
    var hyDone = S.hygList.fin.count > 0;
    var h = '<div class="cvc-card cvc-stepcard cvc-linecard" id="cvc-fncard"><div class="t">🧹 분리배출 · 체위 정리 · 교육 · 마무리 손위생</div>' +
      fr.map(function (r) { return lrow('cvc-fin-row', r[0], !!S.finish.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="cvc-cta cvc-cardbtn cvc-dangerbtn" data-act="cvc-fin-trash">사용한 장갑·헌 드레싱을 일반 쓰레기통에 버린다</button>' +
      '<button type="button" class="cvc-cta cvc-cardbtn' + (hyDone ? ' done' : '') + '" data-act="cvc-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="cvc-note">일반 쓰레기통 오분리 −2! · 오염 물품은 의료폐기물통에 분리배출합니다 · 체위를 편안하게 정리하고 CVC를 임의로 만지거나 당기지 않기·드레싱이 젖지 않게 하기·통증·발열 시 즉시 알리기를 교육합니다 · 고정 상태·삽입 길이 표시·연결부 점검 후 마무리 손위생(6단계)을 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="cvc-card cvc-stepcard cvc-recstep" id="cvc-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="cvc-vitsub">주호소(c.c)·삽입 부위/루멘 수·노출 길이 cm·부위 사정·소독액·드레싱 종류/교체일·감염 보고 여부·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="cvc-cta cvc-cardbtn" data-act="cvc-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'protect') return suppliesScene();
    if (id === 'remove') return assessScene();
    if (id === 'assess') return assessScene();
    if (id === 'open') return suppliesScene();
    if (id === 'clean') return cleanScene();
    if (id === 'apply') return dressingScene();
    if (id === 'hub') return dressingScene();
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
      h += '<div class="cvc-card cvc-rxcard" id="cvc-rxcard">' +
        '<div class="t">📋 처방 · <span class="cvc-rxtp">CVC</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">CVC 드레싱 세트·2% CHG-70% 알코올·멸균 장갑·마스크·투명 필름 드레싱·CHG 젤 패드·멸균 거즈·무균 생리식염수·소독 캡·소독솜·청결 장갑·의료폐기물통·손소독제·라벨·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="cvc-chip cvc-countchip">🧺 담은 물품 <b id="cvc-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="cvc-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = CHECK_ROWS.every(function (r) { return S.check.rows[r[0]]; });
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '대상자 확인 ✓' : '대상자 확인') + ' · ' + (ckDone ? '설명·사정 ✓' : '설명·사정') + (evType() && S.check.evOk ? ' · 분기 대응 ✓' : '') + '</div>';
    } else if (id === 'protect') {
      h += protectCardHTML();
      var prd = PROTECT_ROWS.filter(function (r) { return S.protect.rows[r[0]]; }).length;
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">보호·준비 ' + prd + '/5</div>';
    } else if (id === 'remove') {
      h += removeCardHTML();
      var rmd = REMOVE_ROWS.filter(function (r) { return S.remove.rows[r[0]]; }).length;
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.remove.optOk ? esc(REMOVE_LABEL[S.remove.opt].split(' ')[0]) + ' ✓' : '제거 방법') + ' · 제거 ' + rmd + '/4' + (S.remove.bare ? ' · 맨손!' : '') + '</div>';
    } else if (id === 'assess') {
      h += assessCardHTML();
      var asd = ASSESS_ROWS.filter(function (r) { return S.assess.rows[r[0]]; }).length;
      var asch = assessEvType() ? (S.assess.evOk ? '보고 대응 ✓' : (assessEvType() === 'clabsi' ? 'CLABSI 의심!' : '카테터 이탈!')) : '사정';
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + asch + ' · ' + asd + '/4 · 노출 ' + fmtCm(S.exposed) + ' cm</div>';
    } else if (id === 'open') {
      h += openCardHTML();
      var opd = OPEN_ROWS.filter(function (r) { return S.open.rows[r[0]]; }).length;
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.mid.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.open.optOk ? '개봉 ✓' : '개봉 방법') + ' · 멸균 장갑 ' + opd + '/3</div>';
    } else if (id === 'clean') {
      h += cleanCardHTML();
      var cld = CLEAN_ROWS.filter(function (r) { return S.clean.rows[r[0]]; }).length;
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.clean.optOk ? (S.clean.opt === 'povidone' ? '포비돈 ✓' : 'CHG ✓') : '소독액') + ' · 소독 ' + cld + '/3' + (S.clean.blew ? ' · 입으로 불기!' : '') + '</div>';
    } else if (id === 'apply') {
      h += applyCardHTML();
      var apd = APPLY_ROWS.filter(function (r) { return S.apply.rows[r[0]]; }).length;
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.apply.optOk ? (S.apply.opt === 'gauze' ? '거즈 드레싱 ✓' : '투명 드레싱 ✓') : '드레싱') + ' · 적용 ' + apd + '/4' + (S.apply.rows.label ? ' · 라벨 ✓' : '') + '</div>';
    } else if (id === 'hub') {
      h += hubCardHTML();
      var hbd = HUB_ROWS.filter(function (r) { return S.hub.rows[r[0]]; }).length;
      var hbch = S.airEmbolism ? (S.hub.evOk ? '공기색전 대응 ✓' : '공기색전 의심!') : (S.occlusion && !S.hub.evOk ? 'PICC 폐색!' : (S.hub.optOk ? 'scrub ✓' : 'hub 소독') + ' · 허브 ' + hbd + '/4');
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + hbch + '</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      var frd = finRows().filter(function (r) { return !!S.finish.rows[r[0]]; }).length;
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">분리배출·교육 ' + frd + '/' + finRows().length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="cvc-chip cvc-bpchip" style="left:auto;right:2%;top:2%;">' + esc(cathLabel()) + ' · ' + esc(S.site) + ' · ' + fmtCm(S.exposed) + ' cm</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.cvc-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.cvc-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="cvc-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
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
      h = '<button type="button" class="cvc-cta sub" data-act="cvc-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="cvc-cta" data-act="cvc-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="cvc-cta' + (checkReady() ? '' : ' alt') + '" data-act="cvc-check-done">확인 완료 →</button>';
    else if (id === 'protect') h = '<button type="button" class="cvc-cta' + (protectReady() ? '' : ' alt') + '" data-act="cvc-protect-done">확인 완료 →</button>';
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
    var h = '<div class="cvc-cover" id="cvc-hyg-cover"><div class="cvc-hygcard">' +
      '<div class="cvc-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="cvc-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="cvc-hyg-body">' +
        '<div class="cvc-hyg-frame" id="cvc-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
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

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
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
    if (t.closest && t.closest('.cvc-tray-item')) return;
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
        else { if (S.prep.sel.length >= S.items.filter(function (it) { return it.ok; }).length) { toast('카트 선반이 가득 찼어요', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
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
      if (id === 'finish') openHyg('fin', mth);
      else if (id === 'open') openHyg('mid', mth);
      else openHyg('main', mth);
      return;
    }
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
    if (act === 'cvc-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-ev-opt') {
      if (id !== 'check') return;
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
    if (act === 'cvc-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (evType() && !S.check.evOk) { addErr('check-ev', (evType() === 'chg' ? '클로르헥시딘 알레르기 대응 누락 — 세척·보고·대체 소독제(포비돈) 확인이 필요합니다' : (evType() === 'refuse' ? '불안·드레싱 거부 대응 누락 — 설명·불안 완화·동의 확인이 필요합니다' : '소아 대응 누락 — 보호자와 안정·고정 후 천천히 무균 교환이 필요합니다')) + ' (−2)', 'check-ev', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '대상자 확인·설명·사정 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·설명·알레르기/감염 사정 완료'); return;
    }
    /* ── 3/11 프라이버시·마스크·체위·방수포·청결 장갑 ── */
    if (act === 'cvc-protect-row') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k'); S.protect.rows[pk] = !S.protect.rows[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-protect-done') {
      if (id !== 'protect') return;
      var missPr = PROTECT_ROWS.filter(function (r) { return !S.protect.rows[r[0]]; });
      if (missPr.length) { addErr('protect-rows', '프라이버시·마스크·체위·방수포·청결 장갑 누락 — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'protect-rows-' + missPr[0][0], 2); return; }
      completeStep('프라이버시·마스크·체위·방수포·청결 장갑 완료'); return;
    }
    /* ── 4/11 헌 드레싱 제거·청결 장갑 벗기 ── */
    if (act === 'cvc-remove-opt') {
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
    if (act === 'cvc-remove-row') {
      if (id !== 'remove') return;
      var rrk = el.getAttribute('data-k'); S.remove.rows[rrk] = !S.remove.rows[rrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-remove-bare') {
      if (id !== 'remove') return;
      S.remove.bare = true;
      addErr('remove-bare', '청결 장갑을 맨손으로 잡아당겨 벗음 — 맨손으로 장갑 표면을 만지면 오염됩니다. 손목에서 안쪽→바깥으로 뒤집어 벗깁니다 (−2)', 'remove-bare', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-remove-done') {
      if (id !== 'remove') return;
      if (!S.remove.optOk) {
        if (S.remove.opt) addErr('remove-miss', '헌 드레싱 제거 방법 오류 — 가장자리→중심·피부와 평행하게 천천히 제거해야 합니다 (−2)', 'remove-miss', 2);
        else addErr('remove-none', '헌 드레싱 제거 방법 선택 누락 — 가장자리→중심·피부와 평행하게 제거해야 합니다 (−2)', 'remove-none', 2);
        return;
      }
      var missR = REMOVE_ROWS.filter(function (r) { return !S.remove.rows[r[0]]; });
      if (missR.length) { addErr('remove-rows', '헌 드레싱 제거·청결 장갑 벗기 누락 — ' + missR[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'remove-rows-' + missR[0][0], 2); return; }
      completeStep('헌 드레싱 제거·청결 장갑 벗기 완료'); return;
    }
    /* ── 5/11 삽입 부위 사정·감염/이탈 보고 ── */
    if (act === 'cvc-assess-ev-opt') {
      if (id !== 'assess') return;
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
    if (act === 'cvc-assess-row') {
      if (id !== 'assess') return;
      var ark = el.getAttribute('data-k'); S.assess.rows[ark] = !S.assess.rows[ark]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-assess-done') {
      if (id !== 'assess') return;
      if (assessEvType() && !S.assess.evOk) {
        addErr('assess-ev-miss', (assessEvType() === 'clabsi' ? 'CLABSI 의심 대응 누락 — 혈액배양 2세트 채혈·담당 즉시 보고가 필요합니다' : '카테터 이탈 대응 누락 — 다시 밀어 넣지 말고 삽입 길이 확인·담당 즉시 보고가 필요합니다') + ' (−2)', 'assess-ev-miss', 2);
        return;
      }
      var missAs = ASSESS_ROWS.filter(function (r) { return !S.assess.rows[r[0]]; });
      if (missAs.length) { addErr('assess-rows', '삽입 부위 사정 누락 — ' + missAs[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'assess-rows-' + missAs[0][0], 2); return; }
      completeStep('삽입 부위 사정 완료'); return;
    }
    /* ── 6/11 두 번째 손위생·멸균 키트 개봉·멸균 장갑 ── */
    if (act === 'cvc-open-opt') {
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
    if (act === 'cvc-open-row') {
      if (id !== 'open') return;
      var ork = el.getAttribute('data-k'); S.open.rows[ork] = !S.open.rows[ork]; fx('tap');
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
      var missO = OPEN_ROWS.filter(function (r) { return !S.open.rows[r[0]]; });
      if (missO.length) { addErr('open-rows', '멸균 키트 개봉·멸균 장갑 누락 — ' + missO[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'open-rows-' + missO[0][0], 2); return; }
      completeStep('두 번째 손위생·멸균 키트 개봉·멸균 장갑 완료'); return;
    }
    /* ── 7/11 2% CHG-알코올 소독·완전 건조 ── */
    if (act === 'cvc-clean-opt') {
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
    if (act === 'cvc-clean-row') {
      if (id !== 'clean') return;
      var clrk = el.getAttribute('data-k'); S.clean.rows[clrk] = !S.clean.rows[clrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-clean-blow') {
      if (id !== 'clean') return;
      S.clean.blew = true;
      addErr('clean-blow', '입으로 불거나 부채질해 빨리 말림 — 오염·자극 위험이 있습니다. 완전히 자연 건조합니다 (−2)', 'clean-blow', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-clean-done') {
      if (id !== 'clean') return;
      if (!S.clean.optOk) {
        if (S.clean.opt) addErr('clean-miss', '소독 방법 오류 — ' + (S.chgAllergy ? '포비돈-요오드로 대체 소독해야 합니다' : '2% CHG-알코올로 중심→바깥 30초 이상 문지르고 자연 건조해야 합니다') + ' (−2)', 'clean-miss', 2);
        else addErr('clean-none', '소독액·방법 선택 누락 — 2% CHG-알코올로 중심→바깥 마찰 소독해야 합니다 (−2)', 'clean-none', 2);
        return;
      }
      var missCl = CLEAN_ROWS.filter(function (r) { return !S.clean.rows[r[0]]; });
      if (missCl.length) { addErr('clean-rows', '2% CHG-알코올 소독·자연 건조 누락 — ' + missCl[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'clean-rows-' + missCl[0][0], 2); return; }
      completeStep('2% CHG-알코올 소독·완전 자연 건조 완료'); return;
    }
    /* ── 8/11 드레싱 적용·날짜/시간/서명 라벨 ── */
    if (act === 'cvc-apply-opt') {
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
        else if (apk === 'hubopen') apmsg = '카테터 허브를 노출한 채 삽입 부위만 덮음 — 허브까지 덮어야 오염을 막습니다 (−2)';
        else apmsg = '공기방울이 남은 채 드레싱을 붙임 — 밀착 불량으로 오염·박탈 위험이 커집니다. 주름·공기방울 없이 밀착합니다 (−2)';
        addErr('apply-wrong', apmsg, 'apply-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-apply-row') {
      if (id !== 'apply') return;
      var aprk = el.getAttribute('data-k'); S.apply.rows[aprk] = !S.apply.rows[aprk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-apply-done') {
      if (id !== 'apply') return;
      if (!S.apply.optOk) {
        if (S.apply.opt) addErr('apply-miss', '드레싱 선택 오류 — ' + (S.exudate ? '멸균 거즈 드레싱(48시간 교체)' : 'CHG 젤 패드·투명 폴리우레탄 드레싱 밀착') + ' (−2)', 'apply-miss', 2);
        else addErr('apply-none', '드레싱 선택 누락 — 드레싱 종류를 골라야 합니다 (−2)', 'apply-none', 2);
        return;
      }
      var missAp = APPLY_ROWS.filter(function (r) { return !S.apply.rows[r[0]]; });
      if (missAp.length) { addErr('apply-rows', '드레싱 적용·라벨 누락 — ' + missAp[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'apply-rows-' + missAp[0][0], 2); return; }
      completeStep('드레싱 적용·날짜/시간/서명 라벨 완료'); return;
    }
    /* ── 9/11 허브·연결부 관리 ── */
    if (act === 'cvc-hub-ev-opt') {
      if (id !== 'hub') return;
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
    if (act === 'cvc-hub-opt') {
      if (id !== 'hub') return;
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
    if (act === 'cvc-hub-row') {
      if (id !== 'hub') return;
      var hrk = el.getAttribute('data-k'); S.hub.rows[hrk] = !S.hub.rows[hrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-hub-done') {
      if (id !== 'hub') return;
      if (S.airEmbolism && !S.hub.evOk) { addErr('hub-ev-miss', '공기색전 대응 누락 — 즉시 clamp·100% 산소·왼쪽 Trendelenburg·응급팀 호출이 필요합니다 (−2)', 'hub-ev-miss', 2); return; }
      if (S.occlusion && !S.hub.evOk) { addErr('hub-ev-miss', 'PICC 폐색 대응 누락 — 강제 flush 금지·담당 보고·처방이 필요합니다 (−2)', 'hub-ev-miss', 2); return; }
      if (!S.hub.optOk) {
        if (S.hub.opt) addErr('hub-miss', 'hub 소독 방법 오류 — 15초 이상 scrub the hub 후 완전 건조해야 합니다 (−2)', 'hub-miss', 2);
        else addErr('hub-none', 'hub 소독 방법 선택 누락 — 15초 이상 scrub the hub가 필요합니다 (−2)', 'hub-none', 2);
        return;
      }
      var missH = HUB_ROWS.filter(function (r) { return !S.hub.rows[r[0]]; });
      if (missH.length) { addErr('hub-rows', '허브·루멘·소독 캡·교환 주기 누락 — ' + missH[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'hub-rows-' + missH[0][0], 2); return; }
      completeStep('허브 scrub·루멘·고정·교환 주기 완료'); return;
    }
    /* ── 10/11 분리배출·체위 정리·교육·마무리 손위생 ── */
    if (act === 'cvc-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-fin-trash') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '일반 쓰레기통 오분리 — 사용한 장갑·헌 드레싱은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cvc-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'cvc-finish-done') {
      if (id !== 'finish') return;
      var missFr = finRows().filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) { addErr('fin-rows', '분리배출·체위 정리·교육·점검 누락 — ' + missFr[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'fin-rows-' + missFr[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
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
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ev: c.ev, evOk: !!c.evOk, evType: evType(), ready: checkReady() },
      protect: { rows: Object.assign({}, pt.rows), ready: protectReady() },
      remove: { opt: rm.opt, optOk: !!rm.optOk, correct: removeCorrect(), rows: Object.assign({}, rm.rows), bare: !!rm.bare, ready: removeReady() },
      assess: { rows: Object.assign({}, as.rows), ev: as.ev, evOk: !!as.evOk, evType: assessEvType(), ready: assessReady() },
      open: { opt: op.opt, optOk: !!op.optOk, rows: Object.assign({}, op.rows), ready: openReady() },
      clean: { opt: cl.opt, optOk: !!cl.optOk, correct: cleanCorrect(), rows: Object.assign({}, cl.rows), blew: !!cl.blew, ready: cleanReady() },
      apply: { opt: ap.opt, optOk: !!ap.optOk, correct: applyCorrect(), rows: Object.assign({}, ap.rows), ready: applyReady() },
      hub: { opt: hb.opt, optOk: !!hb.optOk, rows: Object.assign({}, hb.rows), ev: hb.ev, evOk: !!hb.evOk, evType: hubEvType(), ready: hubReady() },
      finish: { rows: finRowsState(), rowKeys: finRows().map(function (r) { return r[0]; }), trash: !!fn.trash, branch: fn.branch, branchOk: !!fn.branchOk, branchType: '', ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, allergy: true, infection: true, site: true }, ev: evType() ? evGood() : '', evOk: !!evType() };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      S.protect = { rows: { privacy: true, mask: true, position: true, pad: true, gloves: true } };
    }
    if (n >= 3) {
      S.remove = { opt: removeCorrect(), optOk: true, rows: { direction: true, guard: true, inspect: true, doff: true }, bare: false };
      if (!S.times.measured) S.times.measured = hhmmNow();
    }
    if (n >= 4) {
      S.assess = { rows: { redness: true, drainage: true, suture: true, compare: true }, ev: assessEvType() ? assessEvGood() : '', evOk: !!assessEvType() };
      if (assessEvType() && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 5) {
      S.open = { opt: 'edge', optOk: true, rows: { hyg: true, outer: true, gloves: true } };
      S.hygList.mid.count = Math.max(1, S.hygList.mid.count);
    }
    if (n >= 6) {
      S.clean = { opt: cleanCorrect(), optOk: true, rows: { center: true, area: true, dry: true }, blew: false };
    }
    if (n >= 7) {
      S.apply = { opt: applyCorrect(), optOk: true, rows: { dry: true, film: true, label: true, record: true } };
    }
    if (n >= 8) {
      S.hub = { opt: 'scrub', optOk: true, rows: { scrub: true, lumen: true, cap: true, freq: true }, ev: hubEvType() ? hubEvGood() : '', evOk: !!hubEvType() };
      if (S.airEmbolism) { S.aborted = 'air'; if (!S.times.reported) S.times.reported = hhmmNow(); }
    }
    if (n >= 9) {
      S.finish = { rows: {}, trash: false, branch: '', branchOk: false };
      finRows().forEach(function (r) { S.finish.rows[r[0]] = true; });
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.aborted = '';
    S.hygList = { main: newHyg(), mid: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.protect = newProtect(); S.remove = newRemove(); S.assess = newAssess(); S.open = newOpen(); S.clean = newClean(); S.apply = newApply(); S.hub = newHub(); S.finish = newFinish(); S.record = newRecord();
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
