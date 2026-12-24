/* Rnloom v2.5.1 — Three.js 3D 하이브리드 시뮬레이터 데이터 (NS_SIM24_DATA)
   · 기존 술기 데이터(NS_LAB · NS_GFX · NS_SIM23 · NS_MED)는 그대로 활용하고,
     새 3D 엔진(sim3d-engine.js)이 3D 오브젝트·무대 배치·환자 기본값을 만드는 데 쓰는 메타만 담습니다. */
(function () {
  'use strict';

  var DATA = {
    version: '2.24.0',

    /* ── 3D 의료 물품 모델 매핑: 물품 이름의 키워드 → 3D 모델 종류 ── */
    itemModels: [
      { kind: 'syringe', re: '주사기|주사침|주사바늘|바늘|인슐린 펜|펜 주사바늘|주사용 바이알|주사액|앰플' },
      { kind: 'ivbag', re: '수액|수액백|혈액|혈액제제|농축적혈구|PRC|생리식염수|5% DW|하트만|포도당|영양액' },
      { kind: 'swab', re: '알코올 솜|소독솜|소독솜|알코올|포비돈|베타딘|클로르헥시딘 소독솜|솜' },
      { kind: 'tourniquet', re: '지혈대|토니켓|고무밴드' },
      { kind: 'catheter', re: '카테터|도뇨관|튜브|비위관|직장튜브|흡인 카테터|L-tube' },
      { kind: 'dressing', re: '투명.*드레싱|투명 필름|폴리우레탄|드레싱' },
      { kind: 'gloves', re: '장갑' },
      { kind: 'bottle', re: '약병|약통|바이알|약물|약컵|유리병|소독제|소독 캡' },
      { kind: 'chart', re: '간호기록지|기록지|차트|기록' },
      { kind: 'card', re: '투약카드|처방|카드|라벨' },
      { kind: 'gauze', re: '거즈' },
      { kind: 'dropper', re: '스포이드|점적기|유리 스포이드' },
      { kind: 'thermometer', re: '체온계' },
      { kind: 'cuff', re: '커프|혈압계|벌브' },
      { kind: 'stethoscope', re: '청진기' },
      { kind: 'scissors', re: '가위|핀셋|겸자|제모기' },
      { kind: 'bottle', re: '용기|수집|배액통|주머니|집' },
      { kind: 'gloves', re: '보호장구|마스크|캡|고글|가운|치료복|에이프런' },
      { kind: 'tubing', re: '튜브|수액세트|점적통|연장관|조절기|세트' },
      { kind: 'syringe', re: '풍선|멸균증류수|생리식염수' },
      { kind: 'bottle', re: '약물|인슐린|항생제|진통제|해열제|산소|습윤병|유량계|음압|흡인기' },
      { kind: 'card', re: '시계|타이머|시험지|pH|검사지' },
      { kind: 'cup', re: '물컵|컵' },
      { kind: 'gelbottle', re: '손소독제|소독제|겔|거품|비누|로션' },
      { kind: 'tissue', re: '휴지|티슈|화장지' },
      { kind: 'tubing', re: '기도기|OPA|비강|산소포화|유지기|고정' }
    ],

    /* 물품별 3D 모델 기본색 (hex) */
    itemColors: {
      syringe: 0xbfe4f6, ivbag: 0x9bd4ef, swab: 0xf3e6c8, tourniquet: 0x3d6fb6, catheter: 0xf4c542,
      dressing: 0xd6f0ea, gloves: 0x7fb8e6, bottle: 0xc4a6f0, card: 0xffffff, gauze: 0xf7f4ec,
      dropper: 0xe7f4ff, thermometer: 0xdfe7ee, cuff: 0x6f9ac4, stethoscope: 0x3a4a5a, scissors: 0xcfd8e0, tubing: 0xd0e8f7
    },

    /* ── 무대 장면별 3D 도구 고정 위치(정규화 0~1, x,y) ── */
    anchors: {
      glute: [0.62, 0.52], deltoid: [0.52, 0.44], abdomen: [0.56, 0.54], abdomen_leopold: [0.62, 0.42],
      forearm_id: [0.54, 0.5], arm_veins: [0.52, 0.5], arm_ruler: [0.5, 0.5], radial: [0.52, 0.5],
      perineum: [0.5, 0.55], cath_anatomy: [0.5, 0.55], cpr_hands: [0.5, 0.48], chest: [0.5, 0.45],
      face: [0.5, 0.42], newborn: [0.5, 0.52], bed: [0.5, 0.56], bed_fowler: [0.5, 0.56],
      skin_layers: [0.55, 0.52], bp_arm: [0.54, 0.52], bp_gauge: [0.5, 0.5], thermo_axilla: [0.5, 0.5],
      o2_setup: [0.54, 0.48], suction_setup: [0.52, 0.5], iv_drip: [0.52, 0.48], feeding_tube: [0.52, 0.5],
      balloon_syringe: [0.5, 0.5], hemovac: [0.5, 0.5], chest_drain: [0.52, 0.5], wound_sacrum: [0.52, 0.52],
      cvc_site: [0.52, 0.48], ecg_chest: [0.5, 0.46], ecg_limb: [0.5, 0.5], aed: [0.5, 0.46],
      fetal_doppler: [0.54, 0.48], enema_set: [0.52, 0.5], sims: [0.5, 0.5], ppe: [0.5, 0.5], med_tray: [0.5, 0.5]
    },

    /* 주사 모드별 삽입 부위 위치(정규화) */
    angleAnchors: { im: [0.62, 0.52], sc: [0.56, 0.55], id: [0.55, 0.52], iv: [0.54, 0.5], cath: [0.5, 0.56] },

    /* ── 연습 모드(비-OSCE) 기본 환자 정보: 술기별 진단명과 표준 바이탈 ── */
    patientDefaults: {
      1: { dx: '활력징후 측정 (정기 사정)', vitals: { sys: 118, dia: 76, hr: 72, rr: 16, bt: 36.7, spo2: 98 } },
      2: { dx: '경구약 복용 (고혈압·당뇨 관리)', vitals: { sys: 122, dia: 78, hr: 76, rr: 18, bt: 36.6, spo2: 98 } },
      3: { dx: '근육주사 (진통·항염 처방)', vitals: { sys: 120, dia: 76, hr: 78, rr: 18, bt: 36.8, spo2: 98 } },
      4: { dx: '피하주사·간이 혈당 (당뇨)', vitals: { sys: 126, dia: 80, hr: 80, rr: 18, bt: 36.7, spo2: 98 } },
      5: { dx: '피내주사 (PPD 검사)', vitals: { sys: 116, dia: 74, hr: 70, rr: 16, bt: 36.5, spo2: 99 } },
      6: { dx: '정맥주사 (수액 요법)', vitals: { sys: 112, dia: 70, hr: 84, rr: 18, bt: 36.9, spo2: 97 } },
      7: { dx: '수혈 (빈혈 교정)', vitals: { sys: 104, dia: 66, hr: 96, rr: 20, bt: 36.8, spo2: 97 } },
      8: { dx: '위관영양 (연하곤란)', vitals: { sys: 118, dia: 74, hr: 78, rr: 18, bt: 36.7, spo2: 97 } },
      9: { dx: '단순도뇨 (방광 감압)', vitals: { sys: 120, dia: 76, hr: 80, rr: 18, bt: 36.6, spo2: 98 } },
      10: { dx: '유치도뇨 (수술 후 배뇨곤란)', vitals: { sys: 122, dia: 78, hr: 82, rr: 18, bt: 36.8, spo2: 97 } },
      11: { dx: '배출관장 (변비)', vitals: { sys: 118, dia: 76, hr: 76, rr: 18, bt: 36.5, spo2: 98 } },
      12: { dx: '수술 전 간호 (호흡법 교육)', vitals: { sys: 124, dia: 78, hr: 80, rr: 18, bt: 36.7, spo2: 98 } },
      13: { dx: 'PCA·배액관 관리', vitals: { sys: 116, dia: 72, hr: 86, rr: 18, bt: 36.9, spo2: 97 } },
      14: { dx: '낙상 예방·입원관리', vitals: { sys: 128, dia: 82, hr: 78, rr: 18, bt: 36.6, spo2: 97 } },
      15: { dx: '보호장구(PPE) 격리 간호', vitals: { sys: 120, dia: 76, hr: 80, rr: 18, bt: 37.4, spo2: 97 } },
      16: { dx: 'SpO2·EKG 모니터링', vitals: { sys: 114, dia: 70, hr: 88, rr: 20, bt: 36.8, spo2: 95 } },
      17: { dx: '산소요법 (저산소증)', vitals: { sys: 118, dia: 72, hr: 92, rr: 22, bt: 36.9, spo2: 92 } },
      18: { dx: '기관 내 흡인 (분비물潴留)', vitals: { sys: 126, dia: 78, hr: 96, rr: 24, bt: 37.0, spo2: 93 } },
      19: { dx: '기관절개관 관리', vitals: { sys: 120, dia: 76, hr: 84, rr: 20, bt: 36.8, spo2: 96 } },
      20: { dx: '심정지 · 심폐소생술(CPR)', vitals: { sys: 0, dia: 0, hr: 0, rr: 0, bt: 36.2, spo2: 82 } },
      21: { dx: '12유도 심전도 검사', vitals: { sys: 122, dia: 76, hr: 82, rr: 18, bt: 36.7, spo2: 98 } },
      22: { dx: '혈당 측정 · 인슐린 펜 주사', vitals: { sys: 130, dia: 82, hr: 84, rr: 18, bt: 36.7, spo2: 98 } },
      23: { dx: '욕창 드레싱 (천골부)', vitals: { sys: 118, dia: 72, hr: 86, rr: 18, bt: 37.1, spo2: 96 } },
      24: { dx: '비위관 삽입', vitals: { sys: 120, dia: 76, hr: 82, rr: 18, bt: 36.7, spo2: 97 } },
      25: { dx: 'CVC 드레싱 · 중심정맥관 관리', vitals: { sys: 116, dia: 72, hr: 84, rr: 18, bt: 36.8, spo2: 97 } },
      26: { dx: '흉관 관리 (흉강 배액)', vitals: { sys: 114, dia: 70, hr: 88, rr: 20, bt: 36.9, spo2: 96 } },
      27: { dx: '태아심음 청진 (임신 38주)', vitals: { sys: 110, dia: 68, hr: 82, rr: 18, bt: 36.6, spo2: 99 } },
      28: { dx: '신생아 기본 간호', vitals: { sys: 64, dia: 40, hr: 140, rr: 44, bt: 36.8, spo2: 97 } },
      29: { dx: '팀 심폐소생술 (BLS)', vitals: { sys: 0, dia: 0, hr: 0, rr: 0, bt: 36.1, spo2: 80 } },
      30: { dx: '말초정맥관(PIV) 삽입', vitals: { sys: 118, dia: 74, hr: 82, rr: 18, bt: 36.7, spo2: 98 } }
    },

    /* ── 손위생 3D 도구 규칙 ── */
    hygiene: {
      steps: [
        '손바닥과 손바닥을 마주 대고 문지르기',
        '손등과 손바닥을 마주 대고 문지르기',
        '손바닥을 마주 대고 손깍지 끼고 문지르기',
        '손가락을 마주 잡고 문지르기',
        '엄지손가락을 다른 편 손바닥으로 돌려주며 문지르기',
        '손가락 끝을 반대편 손바닥에 놓고 문지르기'
      ],
      gelPumps: 1,
      gelRubNeed: 380,
      soapRubNeed: 420,
      soapRinseMs: 2200,
      /* 3D 간호사 손 일러스트(handwash_hands.webp 990×605) 위 6단계 문지름 부위 — 이미지 정규화 좌표 [cx, cy, rx, ry] */
      image: 'handwash_hands',
      imageAspect: 990 / 605,
      regions: [
        [[0.555, 0.630, 0.135, 0.175]],                     /* ① 손바닥과 손바닥 마주 대고 */
        [[0.715, 0.510, 0.090, 0.125]],                     /* ② 손등과 손바닥 */
        [[0.545, 0.430, 0.110, 0.120]],                     /* ③ 손깍지 끼고 손가락 사이 */
        [[0.520, 0.360, 0.095, 0.085]],                     /* ④ 두 손 모아 손가락 등 */
        [[0.370, 0.590, 0.060, 0.085], [0.695, 0.405, 0.055, 0.075]],  /* ⑤ 엄지손가락 돌려 닦기 */
        [[0.485, 0.490, 0.075, 0.095]]                      /* ⑥ 손톱 밑·손끝 손바닥에 */
      ],
      faucet: [0.49, 0.27],
      dispenser: [0.885, 0.26]
    },

    /* 5 Rights 대조 라벨 (대상자·약물·용량·경로·시간 + 등록번호) */
    rights: ['대상자 확인', '대상자 확인', '약물 확인', '용량 확인', '투여경로 확인', '투여 시간 확인'],

    /* 단계 유형별 3D 도구 설명 */
    toolSpecs: {
      vitals_thermo: { label: '전자 체온계', hold: '누르고 있어 체온 측정' },
      gauge_bp: { label: '아네로이드 혈압계', hold: '벌브를 눌러 측정 시작' },
      disinfect: { label: '소독 거즈', hold: '피부 위를 원을 그리며 문지르기' },
      angle: { label: '주사기', hold: '드래그해 각도·깊이 조절' },
      drape: { label: '멸균 포', hold: '귀퉁이를 무균 순서로 펼치기' },
      waste: { label: '폐기물 분리배출', hold: '물품을 알맞은 용기로' },
      rx: { label: 'EMR 태블릿', hold: '5 Rights 항목을 눌러 대조' }
    }
  };

  window.NS_SIM24_DATA = DATA;
})();
