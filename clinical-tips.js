/* Rnloom — 임상 현장 팁 (이론 vs 실제) 접이식 노트 (v2.37.0)
   배경: 낫이팅게일님(김유라 님) 피드백(2026-12-23) — "내용은 유용하지만 실무 적용성".
   - 대상 10종 × 3카드 = 30카드 (01·02·03·04·05·06·07·09·10·29)
   - 카드 스키마: q(질문형 제목) · theory(교과서엔) · ward(병동에선) · why(왜?) · caution(주의) · source(근거 문서) · label · updated
   - 1차 근거: KABONE 핵심기본간호술 평가항목·프로토콜 제4.1판(2017) — 사이트 데이터와 충돌 0건
   - 2차 근거: 질병관리청 의료관련감염 표준예방지침 · 대한심폐소생협회 2020 한국심폐소생술 가이드라인 ·
     수혈가이드라인(제5판) · 식약처 의약품안전나라 의약품 허가사항 · 대한고혈압학회/대한당뇨병학회 진료지침 ·
     대한결핵및호흡기학회 결핵 진료지침(5판) — 모두 공개 문서만 인용(허위 검수자·비공개 병원 문서 0건)
   - 노출: 술기 화면 #/s/:id (기본 접힘 details) · 10종 시뮬레이터 성적표(1~2개 미리보기 + 바로보기 링크)
   - 비로그인: 1번 팁 미리보기까지 열람, 나머지 팁·도움돼요·오류 제보는 기존 guestLock 정책 유지
   - 저장: localStorage ns.clinical.tips (auth.js STUDY_FIXED 등록 → study_data 동기화)
   ※ 이 파일은 app.js 보다 먼저 로드되고, app.js의 skillHTML()이 foldHTML()을 호출한다. */
(function () {
  'use strict';

  var VERSION = '2.37.0';
  var UPDATED = '2026-12-26';
  var STORE_KEY = 'ns.clinical.tips';
  var CAUTION_BASE = '병원·부서별 지침이 우선이며, 교육용 참고 자료입니다.';
  var DISCLAIMER = '교육용 참고 자료입니다. 실제 시술 시 소속 기관·병동 지침을 우선 따르세요.';

  var LABELS = { compare: '이론·실무 비교', ref: '임상 참고' };
  var SRC = {
    kabone: 'KABONE 핵심기본간호술 제4.1판',
    kdca: '질병관리청 의료관련감염 표준예방지침',
    kacpr: '대한심폐소생협회 2020 한국심폐소생술 가이드라인',
    mfds: '식약처 의약품안전나라 의약품 허가사항',
    blood: '수혈가이드라인 제5판(국립장기조직혈액관리원·대한수혈학회)',
    htn: '대한고혈압학회 고혈압 진료지침',
    dm: '대한당뇨병학회 당뇨병 진료지침',
    tb: '대한결핵및호흡기학회 결핵 진료지침 제5판'
  };

  function c(specific) { return specific ? (specific + ' ' + CAUTION_BASE) : CAUTION_BASE; }

  /* ───────────────────────── 데이터 (10종 × 3 = 30카드) ───────────────────────── */
  var RAW = [
    {
      skillId: 1, items: [
        {
          id: '1-1', label: LABELS.compare,
          q: '처음 입원한 환자, 맥박·호흡은 30초만 재도 될까?',
          theory: '처음 입원 시에는 맥박·호흡 모두 1분간 측정한다. 입원 중 규칙적임이 확인된 뒤에만 맥박은 30초 측정×2, 호흡은 30초 측정×2를 적용한다.',
          ward: '병동에서도 신규 입원·전동·수술 직후·활력징후가 흔들렸던 환자는 1분간 측정한다. 안정된 장기 입원 환자에서 30초 측정 후 2배로 기록하는 흐름이 흔하고, 모니터 수치를 그대로 옮기지 않고 직접 확인한 값을 기록한다.',
          why: '부정맥·호흡 불규칙은 30초 안에 놓칠 수 있다. 또 환자가 호흡을 의식하면 호흡수가 변하므로 맥박 보던 손을 그대로 둔 채 호흡을 잰다.',
          caution: c('맥박 60~100회/분, 호흡 12~20회/분을 벗어나면 1분간 다시 측정하고 보고한다.'),
          source: SRC.kabone, updated: UPDATED
        },
        {
          id: '1-2', label: LABELS.compare,
          q: '혈압 커프, 손가락 하나만 들어가면 다 똑같을까?',
          theory: '커프는 팔오금 2~3cm 위, 팔을 심장과 같은 높이에 두고 손가락 하나가 들어갈 여유로 감는다. 커프 폭은 상완 둘레의 약 40%가 기준이다.',
          ward: '팔이 굵은 환자에게 표준 커프를 그대로 쓰면 큰 커프(대형 커프)로 바꿔 측정한다. 양팔 혈압 차이가 있으면 높은 쪽 팔을 기준으로 잡고, 정맥주입·동정맥루·림프부종·유방절제 쪽 팔은 피한다.',
          why: '커프 폭이 상완 둘레 40% 미만이면 혈압이 실제보다 높게, 40%를 넘으면 낮게 나온다. 팔이 심장보다 높으면 낮게 측정된다.',
          caution: c('커프 크기와 측정 부위를 기록하고, 안정된 상태에서 다시 측정한다.'),
          source: SRC.kabone + ' · ' + SRC.htn, updated: UPDATED
        },
        {
          id: '1-3', label: LABELS.ref,
          q: '열이 나는 환자, 체온 숫자만 보면 될까?',
          theory: '액와 체온은 구강·직장보다 0.3~0.6℃ 낮다. 성인 정상은 36.0~37.5℃이고, 38.0℃ 이상을 발열로 본다.',
          ward: '병동에서는 액와 전자체온계와 고막 체온계를 함께 쓴다. 고막 체온은 외이도 방향·귀지에 영향을 받는다. 발열이 있으면 해열제 복용만 확인하고 넘기지 않고 오한·의식·호흡수·맥박·혈압·SpO2·소변량을 함께 사정한다.',
          why: '발열은 감염의 신호라 체온 숫자만 보면 패혈증 초기(저혈압·빈맥·의식 변화)를 놓칠 수 있다.',
          caution: c('오한이 있을 때 해열제 투여보다 혈액배양 등 처방 확인이 먼저일 수 있다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        }
      ]
    },
    {
      skillId: 2, items: [
        {
          id: '2-1', label: LABELS.compare,
          q: '삼키기 힘드니 잘라서 달라는 수면제·장용정, 줘도 될까?',
          theory: '경구투약은 5 Rights를 확인하고 앉거나 파울러 체위(앉는 것이 금기면 측위)에서 한 번에 한 알씩 투여한다. 장용정·서방정·캡슐은 분할·분쇄하지 않는다.',
          ward: '연하곤란이 있는 환자에게 가루약·분쇄약으로 바꿔 조제하는 경우가 있지만, 서방정·장용정은 쪼개면 약물이 한꺼번에 방출될 수 있어 약사·처방과 쪼개도 되는 제형인지 확인하고 대체 제형을 요청한다.',
          why: '서방정·장용정은 제형 자체가 약물 방출과 위 보호를 만든다. 분쇄하면 서방 효과와 장용 차단이 깨진다.',
          caution: c('허가사항에 쪼개서 복용 가능 표기가 없는 제제는 분할하지 않는다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        },
        {
          id: '2-2', label: LABELS.ref,
          q: '약을 먹었는지 자신이 없을 때, 드셨죠라고 물으면 될까?',
          theory: '약물을 다 삼킬 때까지 대상자 옆에 있으면서 복용 여부를 확인하고, 확인이 어려우면 말을 시켜보거나 입을 벌려보도록 한다.',
          ward: '병동에서는 드셨어요라는 말로 받지 않고 입안·베개·침대 옆을 직접 확인하고 말을 걸어 삼킴을 확인한다. 거부하면 억지로 넣지 않고 거부 사유·의식·연하 상태를 확인해 보고·기록한다.',
          why: '침상에 숨겨 두었다가 나중에 먹거나 식사와 겹쳐 복용 시각이 어긋나는 일을 막아야 한다. 복용 확인은 5 Rights의 마지막 확인 절차다.',
          caution: c('구역·구토 직후 또는 위 배출 지연 환자의 재투여는 임의로 결정하지 않고 담당에게 보고한다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        },
        {
          id: '2-3', label: LABELS.compare,
          q: '연하곤란 환자, 물 한 모금으로 먼저 확인한 뒤 투약할까?',
          theory: '구강건조·연하곤란 여부를 확인하기 위해 침을 삼켜보거나 물을 한 모금 마셔보도록 하고, 앉거나 파울러 체위(금기 시 측위)에서 투약한다.',
          ward: '뇌졸중·치매 환자는 기침 없이 조용히 흡인하는 경우가 있어, 병동에서는 침 삼킴·목소리(젖은 목소리)·의식 상태를 먼저 본다. 흡인 고위험·의식 저하 환자는 경구투약을 보류하고 경로 변경을 의료진에게 요청한다.',
          why: '흡인성 폐렴은 재원 기간과 사망률을 높인다. 물 한 모금에서 사레가 들리면 경구투약이 위험하다.',
          caution: c('의식 저하·심한 연하곤란 환자는 경구투약을 하지 않고 경로 변경을 의뢰한다.'),
          source: SRC.kabone, updated: UPDATED
        }
      ]
    },
    {
      skillId: 3, items: [
        {
          id: '3-1', label: LABELS.compare,
          q: '둔부 근육주사, 아래·안쪽은 왜 절대 안 될까?',
          theory: 'KABONE 4.1은 둔부 배면·둔부 복면·대퇴부·삼각근 등을 주사부위로 두고, 바늘을 90°로 유지해 근육에 찌른다.',
          ward: '병동에서는 성인 근육주사의 기본을 복전둔부(ventrogluteal)로 잡는 경우가 많다. 항응고제 복용·출혈 경향 환자는 주사 후 압박 시간을 충분히 잡고, 같은 부위를 반복하지 않고 매번 교대·기록한다.',
          why: '둔부 아래 1/3·한가운데·안쪽은 좌골신경과 상둔동맥이 지나 큰 신경·혈관 손상 위험이 있다. 복전둔부는 좌골신경에서 떨어져 있다.',
          caution: c('피부 감염·경결·흉터·마비 부위에는 주사하지 않는다.'),
          source: SRC.kabone, updated: UPDATED
        },
        {
          id: '3-2', label: LABELS.compare,
          q: '바늘을 넣고 내관을 뒤로 당겨보는 확인, 꼭 해야 하나?',
          theory: 'KABONE 4.1: 주사기 내관을 살짝 뒤로 당겨 혈액이 나오지 않으면 약물을 주입한다. 혈액이 보이면 주사기를 빼서 버리고 처음부터 다시 준비한다.',
          ward: '병동에서도 혈관을 피해야 하는 약물은 당겨보기 확인을 하지만, 통증·조직 손상을 줄이려 지침에 따라 당기지 않고 주입하는 기관도 있다. 어느 쪽이든 소속 기관 지침과 약품 허가사항을 확인한다.',
          why: '약물이 혈관으로 들어가면 의도하지 않은 전신 작용이 생길 수 있고, 당기는 동안 바늘 끝이 움직이면 조직을 자극할 수 있다.',
          caution: c('당겨보기 여부와 주입 방법은 병원 지침·약품 허가사항을 따른다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        },
        {
          id: '3-3', label: LABELS.ref,
          q: 'Z-track 기법, 교과서엔 있는데 병동에서도 다 쓸까?',
          theory: 'KABONE 4.1 근육주사 절차에는 Z-track이 명시되어 있지 않고, 흡인 후 주입·소독솜으로 누르며 바늘을 빼는 순서로 기재되어 있다.',
          ward: '철분제·일부 항정신병약처럼 조직 자극이 큰 약물은 병동에서 Z-track(피부를 옆으로 당겨 주입 후 놓기)으로 약물 누출·피부 착색을 줄인다. 주사 후에는 마사지하지 않고 부위를 교대한다.',
          why: '약물이 피하조직·피부로 새어 나오면 통증·염증·착색을 일으킨다. 피부를 당겨 두면 경로가 어긋나 자가 봉합 효과가 생긴다.',
          caution: c('자극성 약물의 Z-track 적용은 약품 허가사항·병원 지침을 확인한다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        }
      ]
    },
    {
      skillId: 4, items: [
        {
          id: '4-1', label: LABELS.compare,
          q: '인슐린 주사, 매번 같은 배에 놓으면 편한데 왜 안 될까?',
          theory: '인슐린 주사부위 기록지(그림표)로 부위를 교대하고, 타박상·부종·경결·변색 부위는 피한다. 바늘은 45°~90°로 삽입하고 주입 후 주사부위를 마사지하지 않는다.',
          ward: '병동에서는 복부·허벅지·상완 뒤쪽·엉덩이를 번갈아, 주사 간격을 두고 배꼽 주변·흉터·방사선 조사 부위는 피한다. 인슐린 펜은 새 바늘로 공기를 빼고 쓴다. 저혈당(70mg/dL 미만) 때는 인슐린부터 넣지 않고 보고한다.',
          why: '같은 부위 반복은 지방비대·경결을 만들어 흡수가 불규칙해진다. 마사지는 흡수 속도를 바꾸고 멍을 만든다.',
          caution: c('저혈당(70mg/dL 미만) 중에는 인슐린 투여를 보류하고 처방을 확인한다.'),
          source: SRC.kabone + ' · ' + SRC.dm, updated: UPDATED
        },
        {
          id: '4-2', label: LABELS.ref,
          q: '채혈은 손가락 가운데가 아니라 옆면인 이유?',
          theory: '손가락 끝부분의 측면에 채혈기를 놓고 순간적으로 천자한 뒤, 혈액이 자연스럽게 흘러나오게 해 검사지에 묻힌다.',
          ward: '병동에서는 천자 전 손을 따뜻하게 하거나 씻어 말리고, 소독솜으로 닦은 뒤 말라서 천자한다. 같은 손가락 반복 천자·부종·청색증 손은 피하고, 채혈 후 소독솜으로 눌러준다.',
          why: '손끝 중앙은 신경 말단이 많아 통증이 크고 옆면은 혈류가 풍부하다. 손을 짜면 조직액이 섞여 혈당이 낮게 나올 수 있다.',
          caution: c('채혈침·검사지는 1회용만 사용하고 측정치는 즉시 기록한다.'),
          source: SRC.kabone + ' · ' + SRC.dm, updated: UPDATED
        },
        {
          id: '4-3', label: LABELS.ref,
          q: '혈당 58mg/dL, 측정만 하고 기록하면 될까?',
          theory: '혈당 측정치를 확인하고 R-I Scale에 따라 투약할 인슐린 양을 확정한다. 저혈당 경계는 70mg/dL 미만이다.',
          ward: '병동에서는 70mg/dL 미만이면 인슐린과 별개로 즉시 15g 당질을 주고 15분 뒤 재측정한다. 의식 저하·경련이 있으면 입으로 먹이지 않고 정맥 포도당·글루카곤을 준비하고 보고한다.',
          why: '저혈당은 뇌에 에너지가 떨어져 의식 저하·경련으로 이어질 수 있고, 재측정 없이 넘기면 재발을 놓친다.',
          caution: c('경구 당질은 의식이 명확할 때만 주고, 의식 저하 시 즉시 보고한다.'),
          source: SRC.dm + ' · ' + SRC.kabone, updated: UPDATED
        }
      ]
    },
    {
      skillId: 5, items: [
        {
          id: '5-1', label: LABELS.compare,
          q: '피내주사, 5~6mm 피부낭포가 안 생기면 어떻게 해야 할까?',
          theory: '전완 내측면에 10~15°, 사면이 위로 오게 진피층까지 삽입해 0.1mL를 서서히 주입하고, 직경 5~6mm의 피부낭포를 만든다. 15분 후 판독한다.',
          ward: '병동에서는 주사 후 낭포 둘레를 펜으로 표시하고 약명·시간을 적는다. 항생제 알레르기 검사는 15분 판독 동안 전신 반응(두드러기·호흡곤란)도 함께 관찰한다.',
          why: '피부낭포는 약물이 진피층에 정확히 들어갔다는 표시다. 피하로 들어가면 판독 결과를 믿을 수 없다.',
          caution: c('낭포가 없으면 임의로 다시 시행하지 말고 담당에게 보고한다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        },
        {
          id: '5-2', label: LABELS.compare,
          q: 'PPD 판독은 15분이 아니라 48~72시간인 이유?',
          theory: 'KABONE 4.1 피내주사는 15분 후 판독으로 기재되어 있다(약물 알레르기 피부반응 검사 기준). 결핵 PPD 피부반응검사는 48~72시간 후 경결(mm)을 측정한다.',
          ward: '병동에서는 PPD 판독 시 경계를 따라 표시하고 경결의 가로 지름만 잰다(발적·홍반은 제외). 48~72시간 창을 놓치면 재검사가 원칙이고, 판독 시각과 재방문 일정을 기록·안내한다.',
          why: 'PPD 반응은 늦게 나타나는 지연형 과민반응이라 48~72시간에 가장 뚜렷하다. 홍반이 아니라 경결을 읽어야 한다.',
          caution: c('면역억제 치료·고령 환자는 위음성 가능성을 고려해 담당에게 알린다.'),
          source: SRC.kabone + ' · ' + SRC.tb, updated: UPDATED
        },
        {
          id: '5-3', label: LABELS.ref,
          q: '1g 바이알을 2mg/mL로, 희석은 한 번이면 될까?',
          theory: '1g 바이알에 증류수 5mL를 넣으면 200mg/mL다. 0.1mL를 총량 1mL로 희석(20mg/mL)하고, 다시 0.9mL를 버린 뒤 0.1mL를 총량 1mL로 희석해 2mg/mL를 만든다.',
          ward: '병동에서는 희석 단계마다 주사기 눈금을 확인하고, 남은 약에는 약명·희석 농도·시간을 라벨로 붙인다. 알레르기 검사는 농도를 잘못 계산하면 판정이 왜곡되어 2인 확인이 흔하다.',
          why: '희석 농도가 틀리면 피부에 들어가는 약물 양이 달라져 위음성·과량 반응을 만든다.',
          caution: c('희석 농도·용량은 약품 허가사항과 병원 지침을 확인한다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        }
      ]
    },
    {
      skillId: 6, items: [
        {
          id: '6-1', label: LABELS.compare,
          q: '수액이 안 들어갈 때 주먹 쥐게 하면 될까?',
          theory: '지혈대는 천자 부위 12~15cm 위에 묶고 1분 이내에 풀며, 카테터를 15°~30°로 혈류 방향을 따라 삽입해 혈액 역류를 확인한다.',
          ward: '병동에서는 주먹을 꽉 쥐게 하기보다 손을 아래로 늘어뜨리거나 따뜻한 수건으로 정맥을 확장한다. 천자에 실패하면 같은 부위를 반복하지 않고 새 카테터·새 부위로 시도한다.',
          why: '주먹을 꽉 쥐거나 반복 천자는 정맥 파열·혈종·정맥염을 늘리고, 지혈대를 오래 묶으면 혈액 정체가 생긴다.',
          caution: c('부종·통증 같은 침윤·정맥염 징후가 보이면 즉시 카테터를 제거하고 보고한다.'),
          source: SRC.kabone + ' · ' + SRC.kdca, updated: UPDATED
        },
        {
          id: '6-2', label: LABELS.ref,
          q: '점적통은 왜 절반만 채울까?',
          theory: '수액세트를 연결해 점적통의 1/2 정도를 수액으로 채우고, 튜브 안 공기를 완전히 빼낸 다음 조절기를 잠근다. 수액백에는 날짜·등록번호·이름·수액명·용량·속도를 라벨로 붙인다.',
          ward: '병동에서는 수액백 라벨에 시작 시각·속도·서명을 함께 적고 교체일을 표시한다. 인퓨전 펌프를 쓰더라도 자유낙하·알람·주입 부위 사정은 중력식과 똑같이 확인한다.',
          why: '점적통이 비면 공기가 튜브로 들어가 공기색전 위험이 있고, 너무 많으면 점적 수를 셀 수 없다.',
          caution: c('펌프 알람을 끄고 방치하지 않고 원인을 확인한다.'),
          source: SRC.kabone + ' · ' + SRC.kdca, updated: UPDATED
        },
        {
          id: '6-3', label: LABELS.compare,
          q: '수액 부위가 아프고 빨개졌을 때 그냥 두면?',
          theory: '수액 주입 중 정맥천자 부위의 부종·통증 같은 침윤 증상을 관찰하고, 고정 드레싱에 카테터 삽입 날짜·시간·크기를 기입한다.',
          ward: '병동에서는 투명 드레싱으로 부위를 매 교대 관찰한다. 침윤이면 수액·카테터를 중단·제거하고 새 부위로 잡으며, 정맥염(발적·온기·통증·정맥 주행 발적)은 등급을 기록·보고한다.',
          why: '침윤은 약물이 조직으로 새는 것, 정맥염은 염증·감염이다. 초기 발적·통증을 놓치면 조직 손상·혈류감염으로 커진다.',
          caution: c('발적·통증·부종이 생기면 즉시 수액을 멈추고 보고한다.'),
          source: SRC.kdca + ' · ' + SRC.kabone, updated: UPDATED
        }
      ]
    },
    {
      skillId: 7, items: [
        {
          id: '7-1', label: LABELS.compare,
          q: '수혈 2인 확인, 같은 간호사가 두 번 봐도 될까?',
          theory: '의료인 2인이 직접 혈액원 스티커와 본원 스티커의 대상자 이름·등록번호·혈액제제·혈액고유번호·혈액형·유효기간 등을 대조하고, 대상자에게 혈액형을 말하게 해 확인한다.',
          ward: '병동에서는 침대 옆에서 두 사람이 혈액백을 들고 함께 읽는다. 같은 간호사가 혼자 두 번 보는 것은 2인 확인이 아니다. 침상·팔찌·투약카드와 혈액백을 모두 대조하고 확인 서명·시각을 남긴다.',
          why: 'ABO 불일치 수혈은 급성 용혈 반응으로 치명적이다. 확인 단계가 환자를 지키는 마지막 관문이다.',
          caution: c('2인 확인을 마치기 전에는 절대 수혈을 시작하지 않는다.'),
          source: SRC.blood + ' · ' + SRC.kabone, updated: UPDATED
        },
        {
          id: '7-2', label: LABELS.compare,
          q: '수혈 첫 15분은 왜 느리게 시작할까?',
          theory: '첫 15분 동안 15~20gtt/분으로 주입하고, 수혈 직후 15분간 주의 깊게 관찰한다. 수혈 전·중·후 활력징후를 확인하고 수혈 반응 증상을 설명한다.',
          ward: '병동에서는 첫 15분에 가능하면 침대 옆에 있으면서 체온·오한·두드러기·호흡곤란·요통을 본다. 반응이 생기면 수혈을 중단하고 0.9% 생리식염수로 관을 유지한 채 보고하며, 혈액백과 세트를 버리지 않는다. 해열제·항히스타민제를 임의로 투여하지 않는다.',
          why: '급성 용혈·아나필락시스 반응은 소량이라도 초기에 드러난다. 혈액백을 버리면 원인 검사가 어렵다.',
          caution: c('수혈 전 처방 약물(해열제·항히스타민제)은 병원 지침대로만 투여한다.'),
          source: SRC.blood + ' · ' + SRC.kabone, updated: UPDATED
        },
        {
          id: '7-3', label: LABELS.ref,
          q: '수혈 중 다른 수액, 링거액으로 바꿔도 될까?',
          theory: '수혈 세트는 생리식염수 주입 라인의 3-way stopcock에 연결하고, 다른 수액이 주입되지 않도록 조절기를 돌린다. 수혈은 4시간 이내에 완료한다.',
          ward: '병동에서는 수혈 중 0.9% 생리식염수만 함께 주입하며 포도당·링거액·약물을 수혈 세트에 섞지 않는다. 혈액은 받은 뒤 가능한 빨리 시작하고 실온에 오래 두지 않는다.',
          why: '포도당·칼슘 함유액은 혈액 응고·용혈을 일으키고, 약물을 섞으면 안정성·필터 막힘이 문제되고 4시간 초과는 세균 증식 위험이 있다.',
          caution: c('수혈 중 약물 병용은 의료진·병원 지침을 확인한다.'),
          source: SRC.blood, updated: UPDATED
        }
      ]
    },
    {
      skillId: 9, items: [
        {
          id: '9-1', label: LABELS.compare,
          q: '소변이 나왔다고 바로 카테터를 빼면 될까?',
          theory: '여성은 요도 후상방으로 5~8cm, 남성은 12~18cm 삽입한다. 소변이 흘러나오기 시작하면 2~4cm 더 삽입해 소변이 곡반 속으로 흘러나오게 한다. 도뇨관은 여 6~7#, 남 7~8#를 쓴다.',
          ward: '병동에서도 소변이 나왔다고 바로 빼지 않고 2~4cm 더 넣어 방광 쪽까지 위치시킨다. 저항이 있으면 힘으로 밀지 않고 멈춰 자세를 바꾸거나 윤활을 보충하고 담당에게 보고한다.',
          why: '소변이 나온 순간 카테터 끝이 아직 요도 안일 수 있어, 더 밀어야 방광이 비고 요도 점막을 긁지 않는다.',
          caution: c('삽입 중 저항·심한 통증·출혈이 있으면 즉시 멈추고 보고한다.'),
          source: SRC.kabone, updated: UPDATED
        },
        {
          id: '9-2', label: LABELS.ref,
          q: '회음부 소독, 한 솜으로 쓱쓱 닦으면 될까?',
          theory: '소독솜은 한 번 닦을 때마다 새 솜을 쓴다. 양편 대음순 → 양편 소음순 → 요도구 순으로 위에서 아래로 닦고, 남성은 요도구에서 바깥쪽으로 둥글게 닦는다.',
          ward: '병동에서는 항문 쪽에서 요도 쪽으로 닦지 않고, 한 손으로 음순을 벌린 채 다른 손으로 닦는다. 무균 장갑·세트가 오염됐다고 판단되면 새 세트로 다시 줄비한다.',
          why: '항문 쪽 세균이 요도로 들어가면 요로감염이 생긴다. 오염된 장갑·솜은 세균을 방광에 직접 옮긴다.',
          caution: c('무균 술기가 오염되면 즉시 새 세트로 다시 시행한다.'),
          source: SRC.kabone + ' · ' + SRC.kdca, updated: UPDATED
        },
        {
          id: '9-3', label: LABELS.ref,
          q: '단순도뇨로 소변이 1,000mL 넘게 나오면 다 빼도 될까?',
          theory: '소변량을 측정해 시간·날짜·이유·도뇨관 크기·소변의 양·색을 기록한다. 성인 1회 소변량은 보통 300~400mL이고 잔뇨는 50mL 미만이다.',
          ward: '병동에서는 1,000mL 넘게 나오면 급속 감압 후 저혈압·혈뇨·방광 경련을 우려해 분할 배액 여부를 담당에게 확인한다. 소변 색(혈성·콜라색·혼탁)·악취를 기록하고, 검체가 필요하면 새 용기에 채취한다.',
          why: '오래 요정체된 방광을 갑자기 비우면 방광 내압이 급격히 떨어져 출혈·어지럼을 부를 수 있고, 소변색은 감염·출혈의 신호다.',
          caution: c('1,000mL 이상 배액 또는 혈성 소변은 즉시 보고한다.'),
          source: SRC.kabone + ' · ' + SRC.kdca, updated: UPDATED
        }
      ]
    },
    {
      skillId: 10, items: [
        {
          id: '10-1', label: LABELS.compare,
          q: '풍선 팽창, 물은 생리식염수? 멸균증류수?',
          theory: '유치도뇨관의 풍선 주입구에 멸균증류수(10mL 멸균 주사기)를 넣는다. 삽입 전에 풍선을 팽창·흡인해 확인하고, 소변이 나오면 2~4cm 더 삽입한 뒤 풍선을 부풀린다.',
          ward: '병동에서는 멸균증류수를 쓰고 생리식염수는 결정화로 풍선을 빼기 어려울 수 있어 피한다. 풍선 팽창 후 부드럽게 당겨 저항으로 방광 안 위치를 확인하고, 주입량은 카테터에 표시된 용량을 따른다.',
          why: '생리식염수는 시간이 지나며 결정이 생겨 풍선 수축·제거가 어려워질 수 있다. 요도 안에서 풍선을 부풀리면 요도가 손상된다.',
          caution: c('팽창 후 저항이 없거나 소변이 나오지 않으면 즉시 흡인하고 보고한다.'),
          source: SRC.kabone + ' · ' + SRC.mfds, updated: UPDATED
        },
        {
          id: '10-2', label: LABELS.compare,
          q: '소변주머니, 침대 옆에 걸면 어디가 좋을까?',
          theory: '소변주머니 조절기(clamp)를 잠근 뒤 연결하고, 소변수집주머니 상단 조절기를 열어 소변이 잘 나오는지 확인한다. 침상 아래 부분에 고정하되 바닥에 닿지 않게 한다.',
          ward: '병동에서는 방광보다 낮게, 바닥·소변통에 닿지 않게 달고 배액관이 꺾이지 않게 둔다. 이동할 때 주머니를 방광보다 높이 들지 않고, 비울 때도 밀폐 회로를 유지한다.',
          why: '소변이 역류하면 세균이 방광으로 올라가 유치도뇨관 관련 감염이 생긴다. 바닥에 닿으면 오염·배액 불량이 생긴다.',
          caution: c('주머니 세척·연결 분리를 최소화하고 밀폐 상태를 유지한다.'),
          source: SRC.kdca + ' · ' + SRC.kabone, updated: UPDATED
        },
        {
          id: '10-3', label: LABELS.compare,
          q: '유치도뇨관, 매일 교체하는 게 맞을까?',
          theory: 'KABONE 4.1 절차에는 교체 기간이 정해져 있지 않고, 사이트 임상 심화에는 보통 2~4주(실리콘은 4~12주), 막힘·감염 시 교체로 기재되어 있다.',
          ward: '병동에서는 정해진 날짜마다 무조건 바꾸기보다 카테터 적응증을 매일 점검해 필요 없으면 가능한 한 빨리 제거한다. 탁한 소변·악취·발열·혼동·상복부 통증이 새로 생기면 감염을 의심해 배양 의뢰·보고한다.',
          why: '카테터는 하루하루 감염 위험을 쌓는다. 적응증이 사라졌을 때 빨리 빼는 것이 가장 강력한 예방이다.',
          caution: c('교체 주기와 유지 여부는 병원 지침·처방으로 재평가한다.'),
          source: SRC.kdca + ' · ' + SRC.kabone, updated: UPDATED
        }
      ]
    },
    {
      skillId: 29, items: [
        {
          id: '29-1', label: LABELS.compare,
          q: '가슴압박 5~6cm, 갈비뼈 소리가 나도 계속 눌러야 할까?',
          theory: '성인 가슴압박은 깊이 5~6cm, 속도 100~120회/분으로 강하고 빠르게, 완전히 이완하며 30:2로 시행한다. 2인 구조자는 2분마다 교대한다.',
          ward: '병동에서는 압박 질을 유지하려고 압박자 손의 피드백 장치·EtCO2(10mmHg 이상)·압박 스티커를 함께 본다. 갈비뼈 골절 소리가 나도 압박을 멈추지 않고, 압박 중단은 10초 이내로 줄인다.',
          why: '깊이·속도·완전 이완이 관상관류압을 만들고, 중단이 길어지면 관류가 급격히 떨어진다. 골절보다 뇌·심장 관류가 우선이다.',
          caution: c('생리적 징후가 보이면 압박을 멈추고 맥박·호흡을 확인한다.'),
          source: SRC.kacpr, updated: UPDATED
        },
        {
          id: '29-2', label: LABELS.ref,
          q: '제세동 전 모두 떨어지세요, 산소는 어떻게 할까?',
          theory: '리듬 분석 전 가슴압박을 멈추고 모두 떨어지세요를 구령해 아무도 접촉하지 않게 한다. 제세동 전 산소 공급을 중단하고 흉부 건조를 확인하며, 패드는 우측 쇄골 아래·좌측 겨드랑이 아래 외측에 붙인다. 방전 직후 즉시 압박을 재개한다.',
          ward: '병동에서는 제세동기 위치·배터리·패드 유효기간을 정해진 점검표로 매일 확인한다. 실제 상황에서는 구령 후 손을 뗐는지 눈으로 확인하고, 젖은 가슴·약물 패치·심박조율기·금속도 확인한다.',
          why: '충전된 전류는 접촉한 사람·산소·젖은 피부로 새어 나가 화상·쇼크 효과 저하를 일으킨다.',
          caution: c('제세동 에너지는 제조사 기준과 병원 지침을 따른다.'),
          source: SRC.kacpr, updated: UPDATED
        },
        {
          id: '29-3', label: LABELS.ref,
          q: 'ROSC 확인 후 산소를 100%로 계속 줄까?',
          theory: 'ROSC 후에는 SpO2 92~98%·EtCO2 35~45mmHg를 목표로 산소를 조절하고, 수축기 혈압 90~100, 평균동맥압 65mmHg 이상을 유지한다. 12유도 심전도·ABGA·신경학적 사정을 시행한다.',
          ward: '병동에서는 ROSC 직후 100% 산소를 유지하다가 SpO2 92~98%에 맞춰 조절하고, 저혈압·저산소·고탄산·저탄산·저혈당·고체온을 교정한다. 원인(5H5T)을 확인하고 중환자실·시술 가능 병원으로 인계한다.',
          why: 'ROSC 후 고산소혈증은 재관류 손상을 악화시킬 수 있고, 저혈압·저산소는 뇌 손상을 다시 키운다.',
          caution: c('ROSC 후 목표 수치는 병원 지침과 담당 의료진 지시를 우선한다.'),
          source: SRC.kacpr, updated: UPDATED
        }
      ]
    }
  ];

  /* ───────────────────────── 색인 ───────────────────────── */
  var SKILL_IDS = RAW.map(function (g) { return g.skillId; });
  var BY_SKILL = {};
  var ALL = [];
  var SKILL_NAME = {};
  try { (window.NS_SKILLS || []).forEach(function (s) { SKILL_NAME[s.id] = s.name; }); } catch (e) {}
  RAW.forEach(function (g) {
    BY_SKILL[g.skillId] = g.items.map(function (it) { return it; });
    g.items.forEach(function (it) { ALL.push(it); });
  });

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ───────────────────────── 저장소 (localStorage ns.clinical.tips) ───────────────────────── */
  function emptyStore() { return { v: 1, helpful: {} }; }
  function readStore() {
    var o = null;
    try { var raw = localStorage.getItem(STORE_KEY); o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    if (!o || typeof o !== 'object' || Array.isArray(o)) o = emptyStore();
    if (!o.helpful || typeof o.helpful !== 'object' || Array.isArray(o.helpful)) o.helpful = {};
    return o;
  }
  function writeStore(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
    try { if (window.NS_AUTH && NS_AUTH.isStudyKey && NS_AUTH.isStudyKey('clinical.tips') && NS_AUTH.scheduleSync) NS_AUTH.scheduleSync(); } catch (e) {}
  }
  function helpfulOf(id) {
    var st = readStore(), rec = st.helpful[id];
    if (!rec || typeof rec !== 'object') return { on: false, count: 0 };
    return { on: !!rec.on, count: Number(rec.count) || 0 };
  }
  function toggleHelpful(id) {
    var st = readStore();
    var cur = helpfulOf(id);
    var next = !cur.on;
    var rec = { on: next, count: next ? 1 : 0, at: Date.now() };
    st.helpful[id] = rec;
    writeStore(st);
    return next;
  }
  function isGuestNow() { try { return !!(window.NS_AUTH && NS_AUTH.isAuthed && !NS_AUTH.isAuthed()); } catch (e) { return false; } }

  /* ───────────────────────── 술기 화면 (#/s/:id) 접이식 노트 ───────────────────────── */
  function row(ko, cls, txt) {
    return '<div class="ctip-row ' + cls + '"><span class="ctip-badge">' + ko + '</span><p class="ctip-row-tx">' + esc(txt) + '</p></div>';
  }
  function cardHTML(skillId, t, no, guest) {
    var st = helpfulOf(t.id);
    var gl = guest ? ' data-guest-lock="임상 현장 팁 도움돼요"' : '';
    var gl2 = guest ? ' data-guest-lock="임상 현장 팁 오류·수정 제보"' : '';
    var sname = SKILL_NAME[skillId] || '';
    var h = '<article class="ctip-card" id="ct-tip-' + t.id + '" data-tip="' + t.id + '">' +
      '<div class="ctip-card-top"><span class="ctip-no">TIP ' + no + '</span><span class="ctip-label">' + esc(t.label) + '</span></div>' +
      '<h3 class="ctip-q">' + esc(t.q) + '</h3>' +
      '<div class="ctip-rows">' +
        row('교과서엔', 'theory', t.theory) +
        row('병동에선', 'ward', t.ward) +
        row('왜?', 'why', t.why) +
        row('주의', 'caution', t.caution) +
      '</div>' +
      '<p class="ctip-source"><b>근거</b> ' + esc(t.source) + ' · ' + esc(t.updated) + '</p>' +
      '<div class="ctip-actions">' +
        '<button type="button" class="ctip-btn ctip-helpful' + (st.on ? ' on' : '') + '" id="ct-helpful-' + t.id + '" data-act="ct-helpful" data-tip="' + t.id + '" aria-pressed="' + (st.on ? 'true' : 'false') + '"' + gl + '>👍 도움돼요 <span class="ctip-help-n" id="ct-help-n-' + t.id + '">' + (st.count || 0) + '</span></button>' +
        '<button type="button" class="ctip-btn ctip-report" id="ct-report-' + t.id + '" data-act="ct-report" data-tip="' + t.id + '" aria-expanded="false"' + gl2 + '>⚠ 오류·수정 제보</button>' +
      '</div>' +
      (guest ? '' : '<div class="ctip-report-note" id="ct-report-note-' + t.id + '" hidden>이 팁에 오류가 있거나 최신 지침과 다른 점이 있나요? <a class="ctip-report-link" href="#/feedback" id="ct-report-link-' + t.id + '">건의 탭</a>의 <b>불편·버그</b>에 술기명(' + esc(sname) + ')과 질문을 함께 적어 주세요.</div>') +
      '</article>';
    return h;
  }

  function foldHTML(skillId, guest) {
    var items = BY_SKILL[skillId];
    if (!items || !items.length) return '';
    if (guest === undefined) guest = isGuestNow();
    var forceOpen = (pendingOpen === skillId) || !!(keepOpen && keepOpen.skill === skillId && keepOpen.hash === (location.hash || ''));
    if (pendingOpen === skillId) pendingOpen = 0;
    var h = '<details class="card fold ctip-fold" id="clinical-tips-fold" data-skill="' + skillId + '"' + (forceOpen ? ' open' : '') + '>' +
      '<summary id="clinical-tips-summary">' +
        '<span class="ctip-sum-tx"><b id="clinical-tips-title">🩺 임상 현장 팁 · 이론 vs 실제 (' + items.length + ')</b>' +
        '<small>교과서와 병동이 다른 포인트 · 질문 ' + items.length + '개</small></span>' +
      '</summary>' +
      '<div class="fold-body ctip-body">';
    if (guest) h += '<p class="ctip-guest-note" id="ct-guest-note">🔓 비로그인 상태에서는 <b>첫 번째 팁 1개</b>만 미리 볼 수 있어요. 나머지 ' + (items.length - 1) + '개는 로그인 후 볼 수 있어요.</p>';
    h += '<div class="ctip-list">';
    var show = guest ? 1 : items.length;
    for (var i = 0; i < show; i++) h += cardHTML(skillId, items[i], i + 1, guest);
    if (guest && items.length > 1) {
      h += '<div class="ctip-card ctip-locked" id="ct-locked-card">' +
        '<div class="ctip-locked-tx"><b>🔒 나머지 임상 현장 팁 ' + (items.length - 1) + '개는 로그인 후 볼 수 있어요</b><small>이론 vs 실제 비교 · 도움돼요 · 오류 제보</small></div>' +
        '<button type="button" class="ctip-locked-btn" id="ct-locked-cta" data-guest-lock="임상 현장 팁 전체 보기">로그인하고 보기</button>' +
        '</div>';
    }
    h += '</div><p class="ctip-disclaimer" id="ct-disclaimer">' + DISCLAIMER + '</p></div></details>';
    return h;
  }

  /* ───────────────────────── 시뮬레이터 성적표 미리보기 (1~2개 + 바로보기 링크) ───────────────────────── */
  function simResultHTML(skillId) {
    var items = BY_SKILL[skillId];
    if (!items || !items.length) return '';
    var a = items[0], b = items[1] || items[0];
    var target = '#/s/' + skillId + '/tasks';
    return '<div class="ctip-res" id="ct-res-block" data-skill="' + skillId + '">' +
      '<div class="ctip-res-h"><span class="ctip-res-ic" aria-hidden="true">🩺</span><b>병동에서 챙길 임상 현장 팁</b><span class="ctip-res-n">' + items.length + '개</span></div>' +
      '<a class="ctip-res-item" href="' + target + '" data-act="ct-open" data-skill="' + skillId + '" id="ct-sim-tip-1"><span class="ctip-res-k">' + esc(a.label) + '</span><span class="ctip-res-q">' + esc(a.q) + '</span><span class="ctip-res-go" aria-hidden="true">›</span></a>' +
      '<a class="ctip-res-item" href="' + target + '" data-act="ct-open" data-skill="' + skillId + '" id="ct-sim-tip-2"><span class="ctip-res-k">' + esc(b.label) + '</span><span class="ctip-res-q">' + esc(b.q) + '</span><span class="ctip-res-go" aria-hidden="true">›</span></a>' +
      '<a class="ctip-res-more" href="' + target + '" data-act="ct-open" data-skill="' + skillId + '" id="ct-sim-more">임상 현장 팁 ' + items.length + '개 바로보기 →</a>' +
      '</div>';
  }

  /* ───────────────────────── 액션 ───────────────────────── */
  var pendingOpen = 0;
  /* v2.37.0 — 같은 술기 화면 안에서 다시 그려져도(lock 모달·진도 갱신) 펼침 상태를 유지한다.
     다른 화면으로 이동하면 닫힌 기본값으로 돌아간다. */
  var keepOpen = null;
  try {
    document.addEventListener('toggle', function (e) {
      var el = e.target;
      if (!el || !el.id || el.id !== 'clinical-tips-fold') return;
      keepOpen = el.open ? { skill: parseInt(el.getAttribute('data-skill'), 10), hash: (location.hash || '') } : null;
    }, true);
    window.addEventListener('hashchange', function () {
      if (!keepOpen) return;
      var m = (location.hash || '').match(/^#\/s\/(\d+)/);
      if (!m || parseInt(m[1], 10) !== keepOpen.skill) keepOpen = null;
    });
  } catch (e) {}
  function handleAction(act, t, e, ctx) {
    var rerender = (ctx && ctx.rerender) || function () {};
    if (act === 'ct-helpful') {
      var id = t.getAttribute('data-tip');
      if (!id) return true;
      var on = toggleHelpful(id);
      var st = helpfulOf(id);
      var btn = document.getElementById('ct-helpful-' + id);
      if (btn) {
        if (on) btn.classList.add('on'); else btn.classList.remove('on');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      var n = document.getElementById('ct-help-n-' + id);
      if (n) n.textContent = String(st.count || 0);
      return true;
    }
    if (act === 'ct-report') {
      var id2 = t.getAttribute('data-tip');
      var note = document.getElementById('ct-report-note-' + id2);
      if (note) {
        var openNow = note.hasAttribute('hidden');
        if (openNow) note.removeAttribute('hidden'); else note.setAttribute('hidden', '');
        t.setAttribute('aria-expanded', openNow ? 'true' : 'false');
      }
      return true;
    }
    if (act === 'ct-open') {
      var sid = parseInt(t.getAttribute('data-skill'), 10);
      if (!BY_SKILL[sid]) return true;
      pendingOpen = sid;
      var target = '#/s/' + sid + '/tasks';
      if ((location.hash || '') === target) { rerender(); window.scrollTo(0, 0); }
      else location.hash = target;
      return true;
    }
    return true;
  }

  window.NS_CLINICAL_TIPS = {
    version: VERSION,
    updated: UPDATED,
    skillIds: SKILL_IDS,
    all: ALL,
    bySkill: BY_SKILL,
    labels: LABELS,
    sources: SRC,
    cautionBase: CAUTION_BASE,
    disclaimer: DISCLAIMER,
    storeKey: STORE_KEY,
    foldHTML: foldHTML,
    simResultHTML: simResultHTML,
    handleAction: handleAction,
    helpful: helpfulOf,
    debug: function () {
      var st = readStore();
      return { version: VERSION, updated: UPDATED, skillIds: SKILL_IDS.slice(), count: ALL.length, bySkill: SKILL_IDS.reduce(function (o, id) { o[id] = (BY_SKILL[id] || []).length; return o; }, {}), helpful: st.helpful };
    }
  };
})();
