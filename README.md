# Rnloom — Nursing Skills & OSCE Studio (v2.22.0)

간호학과 학생·간호조무사 준비생이 한국간호교육평가원(KABONE) **핵심기본간호술 평가항목 프로토콜 제4.1판(2017)** 의 공식 20종 술기와 **3·4학년 확장 임상 술기 10종**을 연습하고, **간호조무사 국가시험**·**OSCE 실전 모의시험(300개 임상 케이스)**·**이수시간 트래커**까지 한 화면에서 대비할 수 있는 프론트엔드(HTML/CSS/JS) 웹앱입니다. 빌드 도구·서버·외부 CDN 없이 정적 파일만으로 동작하며, 로그인·회원가입과 학습기록 동기화만 Supabase(공개 publishable 키, HTTPS)를 사용합니다.

> **버전 표기 규칙**: 모든 화면·문서·주석 표기는 **v2.22.0** 로 통일합니다. (v2.1.1: 병원 공고 `지원하기 ↗` 로그인 잠금 / v2.1.0: 지역별 병원 채용공고 · 관심 지역 공고 알람 / v2.0.1: 핵심기본간호술 1~20번 + OSCE 공통 가이드 2분 핵심 영상 21편 — 술기·모의시험 탭의 🎬 버튼과 9:16 재생 팝업)

## 2026-12-24 💎 v2.22.0 — 17번 비강 캐뉼라를 이용한 산소요법 「2D 벡터 황금 엔진」(NS_O2SIM) 제작
- **독립 황금 모듈**: `o2-sim-proto.js` / `o2-sim-proto.css` 신설. 모든 선택자를 `.o2-root`·`html[data-o2sim]` 하위로 스코프 격리(keyframe `o2*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 17`일 때만 `NS_O2SIM.mount`(연습 `#/s/17/sim` + OSCE 17번), `render()`·`exitOsce()`·`goScenario()`·`labJump()`·`labInfo()` 연결, `handles()`는 skillId 17일 때만 true.
- **전용 일러스트(`assets/o2/`, 4종 · 990×605 webp)**: `o2_supplies.webp`(비강 캐뉼라·산소 유량계(Flowmeter)·멸균 증류수 습윤병·연결 튜브·SpO₂ 측정기·청진기·‘금연·산소 사용 중’ 표지판·거즈·손소독제·간호기록지) · `o2_humidifier.webp`(Wall O2 유량계 + 멸균 증류수 습윤병 결합·눈금 1~6 L/min 구슬 정중앙 클로즈업) · `o2_cannula_fit.webp`(반좌위 대상자 코에 비강 캐뉼라 갈래 아래쪽 삽입 → 귀 뒤 → 턱 아래 고정 완성 씬) · `o2_safety_sign.webp`(‘금연·화기 엄금’ 안전 표지판 + 귀 뒤·콧속 피부 확인 씬).
- **11단계 풀 임상 시퀀스(`data-4.js` 17번 평가항목·OSCE 17번 10케이스 일치)**:
  ①**물품 준비**(카트 — 필수 10: 비강 캐뉼라·산소 유량계(Flowmeter)·멸균 증류수 습윤병·산소 연결 튜브·SpO₂ 측정기·청진기(호흡음·V/S)·‘금연·산소 사용 중’ 표지판·거즈(귀 뒤 보호용)·손소독제·간호기록지 + 함정 3: **생리식염수 −2**, **수돗물 −2**, **바셀린(유성 연고) −2**)
  → ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 산소 처방 확인 & 호흡 상태·SpO₂ 사정** — **폐쇄형 질문 −2**
  → ③**체위 취하기(반좌위/좌위) & 비공 개통성 확인** — 분비물·폐색 확인 (**평평한 앙와위 방치 −2**)
  → ④**습윤병 준비 & 유량계 연결** — **멸균 증류수**를 표시선까지(**생리식염수·수돗물 −2**), Wall O2 연결·기포/누출 확인
  → ⑤**처방 산소 유량 조절(슬라이더·구슬 눈금)** — 비강 캐뉼라 표준 **1~6 L/min**(COPD는 **1~2 L/min 저유량**, **6 L/min 초과 과다 유량 −2**, **COPD 고유량 −2**), 눈높이 확인·**손등에 산소 흐름 확인**
  → ⑥**비강 캐뉼라 적용** — 갈래를 **코 안쪽 곡선 따라 아래로** 삽입(**위쪽/거꾸로 −2**) → 양쪽 귀 뒤 → 턱 아래 조절기로 **편안하게 고정**(**너무 꽉 조임 −2**)
  → ⑦**귀 뒤·콧속 피부 보호 & 거즈 완충** — **바셀린/유성 연고 금지(화재 위험 −2!)**, 거즈 완충·수용성 젤리
  → ⑧**산소 안전 교육** — **‘금연·화기 엄금’ 표지판 부착(누락 −2!)**, 라이터·가스·정전기·유성 연고 금지
  → ⑨**산소요법 효과 재평가** — SpO₂·호흡수·호흡양상·피부색·구강 호흡 확인 → 케이스별 **COPD CO₂ 저류(졸림·의식 저하) · SpO₂ 미회복 · 코 건조/코피 · 튜브 빠짐** 분기 → **즉시 보고·대응**(미보고 −2)
  → ⑩**대상자 교육(입 다물고 코로 호흡·임의 유량 조절 금지·호출벨) · 정리 · 마무리 손위생**
  → ⑪**간호기록지** — 주호소(c.c)·`~을 호소함`·본명 0건·산소 유량(L/min)·전달 기구(비강 캐뉼라)·습윤병 여부·전/후 SpO₂ & RR·대상자 반응·`scrollTop` 보존 → 성적표
- **OSCE 17번 분기(10케이스)**: `o2-pneumonia`(SpO₂ 미회복) · `o2-copd`·`o2-copd-elderly-target`(COPD CO₂ 저류) · `o2-peds-pneumonia`(튜브 빠짐) · `o2-postop-atelectasis`·`o2-heart-failure`·`o2-child-asthma`(SpO₂ 미회복) · `o2-outpatient-mild`(코 건조·코피) · `o2-pregnant-pneumonia`·`o2-palliative`(정상 반응) — 처방 유량은 `rxText`/EMR 오더에서 파싱, COPD는 1~2 L/min 저유량·목표 SpO₂ 88~92%.
- **NS_SFX 기본 연동**: 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼, `ns-sfx.js`에 `.o2-root .ns-sfx-btn` 규칙 추가.
- **GSA 844×390 · 다크**: `.o2-floater` `--o2-floater-b: 12px`, 토스트 우상단 고정(상태 칩 아래·좌측 카드 겹침 0), 트레이 아이콘 44×44 고정 박스, 카트 타일 밝은 배경+짙은 네이비 글자(대비 ≥7), 완료 체크 행 다크 대비 ≥4.5, 3초 카운트다운+`바로 다음 →`.
- **검증**: `tests/rnloom_v2220_o2.py` 325/325 PASS — 정적 25 · 데스크톱 클린 100점+NS_SFX 스파이 37 · 부정 37 · OSCE 랜덤 3+강제 10케이스+4분기 140 · 나가기 데스크톱/GSA 18(잔여 0) · GSA 844×390 다크 터치 클린 100점 48 · 라우팅 회귀(1~16·18·20) 20 · 3호스트 sha256 일치.
- **버전·캐시**: `2.22.0` 통일 — `index.html` `?v=2.22.0`·meta, `o2-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.22.0-2026-12-24-o2-golden'`(+ `./o2-sim-proto.js`, `./o2-sim-proto.css` 앱셸 캐시). 원격 전용 4파일(`scripts/jobs_collector.py` · `.github/workflows/jobs-cron.yml` · `jobs-data.json` · `audio-manifest.json`) 보존, `SIM_MAINT.on = true` 유지.

## 2026-12-24 💎 v2.21.0 — 16번 말초산소포화도 측정과 심전도 모니터 적용 「2D 벡터 황금 엔진」(NS_EKGSIM) 제작
- **독립 황금 모듈**: `ekg-sim-proto.js` / `ekg-sim-proto.css` 신설. 모든 선택자를 `.ekg-root`·`html[data-ekgsim]` 하위로 스코프 격리(keyframe `ekg*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 16`일 때만 `NS_EKGSIM.mount`(연습 `#/s/16/sim` + OSCE 16번), `render()`·`exitOsce()`·`goScenario()`·`labJump()`·`labInfo()` 연결, `handles()`는 skillId 16일 때만 true.
- **전용 일러스트(`assets/ekg/`, 4종 · 990×605 webp)**: `ekg_supplies.webp`(Pulse oximeter 본체·손가락 센서·EKG 모니터·3/5리드 케이블(흰·검·빨·초·갈)·일회용 전극 패드·알코올 스왑·마른 거즈·아세톤·손소독제·간호기록지) · `ekg_spo2_sensor.webp`(혈압 커프·IV 반대쪽 손가락 끝 SpO₂ 센서 부착 클로즈업) · `ekg_electrodes.webp`(흉부 전극 부착 도식 — RA 흰색·LA 검정·LL 빨강, RL/V 안내) · `ekg_monitor_lead2.webp`(Lead II 정상 동율동 파형 + SpO₂ 98·PR 78·알람 버튼 씬).
- **11단계 풀 임상 시퀀스(`data-4.js` 16번 평가항목·OSCE 16번 10케이스 일치)**:
  ①**물품 준비**(카트 — 필수 9: 맥박산소측정기(본체·케이블·센서)·심전도 모니터 본체·EKG 케이블(3/5리드)·일회용 전극 패드·알코올 스왑·마른 거즈·아세톤(매니큐어 제거용)·손소독제·간호기록지 + 함정 3: **젖은·재사용 전극 패드 −2**, **Foley 카테터 −2**, **일반 면도날 −2**)
  → ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명 & 커튼(프라이버시) 닫기** — **폐쇄형 질문 −2**, 대조·설명·커튼 누락 −2
  → ③**SpO₂ 측정 부위 점검·준비** — **혈압 커프·IV 없는 반대쪽 손(오른손)**, 매니큐어·인조손톱은 **아세톤으로 제거**, 말초 순환(색·온도·모세혈관 재충전)·부종·손가락 움직임 확인 (**커프 있는 왼손 −2**, **매니큐어 방치 −2**)
  → ④**SpO₂ 센서 부착 & 수치·파형(Pleth) 확인** — 전원·센서 발광 확인 → **손가락 끝** 부착 → Pleth 파형·SpO₂·PR 표시 (**손목·헐거운 부착 −2**) → **SpO₂ < 94% 저산소 분기: 기도 개방·반좌위·산소 공급 준비·담당 의사 보고** (미대응 −2, "정상"이라 넘김 −2) + 주의점 3가지(팔 움직임·강한 빛·통증/습기 시 보고) 설명
  → ⑤**심전도 전극 부위 피부 준비** — 피부 상태 확인 → **알코올 스왑으로 피지·땀 닦기 → 마른 거즈로 완전히 건조** → 털 많은 부위 **클리퍼(전기면도기)** 정리 (**젖은 피부 부착 −2**, **일반 면도날 −2**)
  → ⑥**전극 위치 부착(직접 배치!)** — 오른쪽 트레이에서 RA(흰색)·LA(검정)·LL(빨강) 전극을 골라 흉부 도식의 정확한 지점을 탭: **RA 우측 쇄골 하방 · LA 좌측 쇄골 하방 · LL 좌측 5번째 늑간 중심액와선(좌측 하부 늑골)** (**위치 바뀜·색상 혼동 −2**, **좌측 유방 위·흉골 뼈 돌출부·V 유도 자리 부착 −2**)
  → ⑦**리드 케이블 연결 & 모니터 전원·파형 설정** — RA(흰색)·LA(검정)·LL(빨강) 연결 → 전원 → **Lead II 설정**(Lead I/III·V1 −2) → **잡음(노이즈) 시 전극 접촉·대상자 움직임 점검**(그대로 진행 −2)
  → ⑧**EKG 파형 판독 & HR·리듬 확인** — 합성 Lead II 파형 + HR 선택(3지선다) + 리듬 판독 6종(**정상 동율동(NSR)·동성 빈맥·동성 서맥·심방세동·ST분절 상승·심실세동**), 부정맥/ST 분기 → **즉시 의식·맥박 사정·담당 의사 보고·지속 관찰**(**알람 끄고 무시 −2**, 미보고 −2)
  → ⑨**알람 범위 설정** — HR 상한 120·하한 50회/분, SpO₂ 하한 90%(COPD 88~92% 목표), **알람 ON 유지**, 경고음 시 간호사 확인 설명 (**알람 OFF/음소거 방치 −2**, 설정 누락 −2)
  → ⑩**정리·대상자 안전·이상 증상 교육·마무리 손위생** — 케이블 정리·환의 정리·**흉통/호흡곤란/어지럼/전극 부착부 가려움·발진 시 즉시 보고 교육**·침상 낮추기·호출벨 + **마무리 손위생(6단계)** (누락 각 −2)
  → ⑪**간호기록지** — 주호소(c.c)·`~을 호소함`·본명 0건·SpO₂ %/부위(오른손 손가락 끝)·RA/LA/LL 위치·색·Lead II·HR/리듬·알람 설정·피부 준비·이상 증상 교육·9체크·대상자 반응·`scrollTop` 보존 → 성적표(다시 연습하기·확인·나가기)
- **OSCE 16번 분기(10케이스)**: `monitor-pneumonia`·`monitor-postop-brady`·`mon-peds-asthma`·`mon-copd-elderly`·`mon-postop-hypoxia`·`mon-chest-pain`(ST분절 상승)·`mon-pregnant-dyspnea`·`mon-isolation-covid`·`mon-elderly-afib`(심방세동)·`mon-routine-ward` — 실제 vitals의 HR·SpO₂로 리듬(동성 빈맥/서맥/심방세동/ST 상승/NSR)과 저산소(<94%) 분기를 계산.
- **NS_SFX 기본 연동**: 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼, `ns-sfx.js`에 `.ekg-root .ns-sfx-btn` 규칙 추가.
- **GSA 844×390 · 다크**: `.ekg-floater` `--ekg-floater-b: 12px`, 토스트 우상단 고정(상태 칩 아래·좌측 카드 겹침 0), 6/11 전극 단계 GSA 좌측 카드 28%로 축소(RA 부착 지점 미가림), 트레이 아이콘 44×44 고정 박스, 카트 타일 밝은 배경+짙은 네이비 글자(대비 ≥7), 완료 체크 행 다크 대비 ≥4.5, 3초 카운트다운+`바로 다음 →`.
- **검증**: `tests/rnloom_v2210_ekg.py` 303/303 PASS — 정적 25 · 데스크톱 클린 100점+NS_SFX 스파이 44 · 부정 41(감점 20종+) · OSCE 랜덤 3+강제 10케이스+저산소/부정맥 분기+클린 2회 96 · 나가기 데스크톱/GSA 18(잔여 0) · GSA 844×390 다크 터치 클린 100점 56 · 라우팅 회귀(1~15·17·20 + 체크리스트·OSCE·비관리자 SIM_MAINT 모달) 23 · 3호스트 sha256 일치.
- **버전·캐시**: `2.21.0` 통일 — `index.html` `?v=2.21.0`·meta, `ekg-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.21.0-2026-12-24-ekg-golden'`(+ `./ekg-sim-proto.js`, `./ekg-sim-proto.css` 앱셸 캐시). 원격 전용 4파일(`scripts/jobs_collector.py` · `.github/workflows/jobs-cron.yml` · `jobs-data.json` · `audio-manifest.json`) 보존, `SIM_MAINT.on = true` 유지.

## 2026-12-24 💎 v2.20.0 — 15번 보호 장구 착용 및 폐기물관리 「2D 벡터 황금 엔진」(NS_PPESIM) 제작 + 14번 3/11 힌트 크기 보정
- **독립 황금 모듈**: `ppe-sim-proto.js` / `ppe-sim-proto.css` 신설. 모든 선택자를 `.ppe-root`·`html[data-ppesim]` 하위로 스코프 격리(keyframe `ppe*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 15`일 때만 `NS_PPESIM.mount`(연습 `#/s/15/sim` + OSCE 15번 케이스), `render()`·`exitOsce()`·`goScenario()`·`labJump()`·`labInfo()` 연결, `handles()`는 skillId 15일 때만 true.
- **전용 일러스트(`assets/ppe/`, 4종 · 990×605 webp)**: `ppe_supplies.webp`(멸균 가운·멸균 장갑·수술용/N95 마스크·보안경·페이스쉴드·모자·격리용 가운·손소독제·손상성 전용용기·격리의료폐기물 용기·일반 의료폐기물·일반 쓰레기통·간호기록지) · `ppe_donning.webp`(멸균 가운 안쪽 잡기·소매 구멍·등/허리끈 보조·폐쇄식 장갑) · `ppe_doffing.webp`(오염 가운 안쪽으로 말아 벗기·장갑 겉→안·격리의료폐기물 용기) · `ppe_waste_bins.webp`(손상성·격리의료폐기물·일반 의료폐기물·일반 쓰레기 4색 분류).
- **11단계 풀 임상 시퀀스(`data-3.js` 15번 평가항목·OSCE 15번 10케이스 일치)**:
  ①**물품 준비**(카트 — 필수 14: 멸균 가운·멸균 장갑(수술용)·수술용 마스크·N95 호흡기·보안경·페이스쉴드·수술용 모자·격리용 가운(일회용)·손소독제·격리의료폐기물 전용용기·손상성 전용용기(바늘통)·일반 의료폐기물 용기·일반 쓰레기통·간호기록지 + 함정 4: **찢어진·젖은 멸균 가운 −2**, **일반 비닐봉투(바늘 폐기용) −2**, 면 마스크·사용한 장갑 −2)
  → ②**손위생(파란 원 6단계) + 격리 주의 유형 확인(표준·접촉·비말·공기) + 장신구/시계·손톱·상처 점검**(잘못된 격리 유형 −2)
  → ③**보호 장구 착용 순서(Donning)** — 손위생 → 가운 → 마스크/호흡기(**밀착 검사!** 공기주의는 N95 필수, 그 외 수술용 마스크) → 보안경/페이스쉴드 → 장갑 (**순서 위반 −2 · 마스크 미밀착 −2**)
  → ④**멸균 가운 착용** — 가운 **안쪽(목둘레 아래 5~7cm)만 잡기**(바깥쪽 멸균면 맨손 접촉 −2)·소매 구멍 양손 동시·손이 소매 밖으로 나오지 않게·**등/허리끈 보조 요청**
  → ⑤**폐쇄식 장갑 착용(Closed gloving)** — 양손 소매 안에서 착용(**맨손이 장갑 바깥면 접촉 −2**)·5단계·**멸균 구역(허리~어깨 앞쪽만) 유지**
  → ⑥**오염 시 대처·격리실 주의** — 케이스별 **가운 젖음 / 장갑 찢어짐 / N95 밀착 해제 / 혈액 튐** 분기 → **즉시 교체·재착용**(그대로 진행 −2) + 격리실 문 닫기·전용 기구·이동 시 마스크
  → ⑦**보호 장구 탈의 순서(Doffing)** — **장갑(겉→안 말아 벗기) → 손위생 → 가운(목/허리끈 풀고 안쪽으로 말아 벗기, 겉면 접촉 금지!) → 보안경/고글 → 마스크(끈만 잡기!) → 손위생** (**순서 위반 −2 · 겉면 접촉 −2 · 마스크 앞면 접촉 −2**)
  → ⑧**중간·단계별 손위생 확인** — 장갑 벗은 뒤·전부 벗은 뒤(방 안 손소독제)·방 밖 물과 비누 6단계 (C. difficile 포자는 비누와 물 강조, 누락 −2)
  → ⑨**의료폐기물 분류 실습(핵심!)** — **주사바늘·메스·유리앰플 → 손상성 전용용기(바늘통, 리캐핑 금지!)**, **혈액·체액 오염 거즈·장갑·격리 환자 가운·마스크 → 격리의료폐기물**, **겉포장·종이·비오염 포장 비닐 → 일반 쓰레기** (**오분류 −2 · 바늘 리캐핑 −2**)
  → ⑩**폐기물 용기 밀봉 기준(3/4·75~80% 이하 확인!)** + 라벨·뚜껑·새 용기 교체 (**85% 넘은 용기 방치 −2**) + **마무리 손위생**
  → ⑪**간호기록지** — 주호소(c.c)·`~을 호소함`·본명 0건·격리 유형·착용 보호장구·착용/탈의 순서·손위생 5시점·오염 사고 유무·의료폐기물 분류·용기 밀봉 기준·9체크·`scrollTop` 보존 → 성적표.
- **OSCE 15번 분기(10케이스)**: `isolation-contact`·`isolation-droplet`(비말주의) · `iso-peds-rsv` · `iso-mrsa` · `iso-cdiff`(C. difficile 비누와 물) · `iso-tb`(**공기주의·N95·밀착 검사·오염 분기 N95 밀착 해제**) · `iso-shingles` · `iso-scabies` · `iso-vre-icu` · `iso-postop-mrsa`(혈액 튐) — 접촉/비말/공기 주의·마스크 종류·오염 사고 4분기가 케이스별로 갈립니다.
- **NS_SFX 기본 연동**: 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼, `ns-sfx.js`에 `.ppe-root .ns-sfx-btn` 규칙 추가.
- **14번 3/11 카드 하단 힌트 보정**: `adm-sim-proto.css`에 `.adm-note { font-size: 11px; line-height: 1.35 }` 규칙 추가(짧은 화면 7.4px 유지) — `미보고 −2!`까지 카드 안에서 잘림 0 확인.
- **검증**: `tests/rnloom_v2200_ppe.py` 216/216 PASS — 정적 23 · 데스크톱 클린 100점+NS_SFX 스파이 37 · 부정 21(감점 13종+) · OSCE 랜덤 3+강제 6+공기주의 클린 42 · 나가기 데스크톱/GSA 18 · 14번 3/11 힌트 잘림 0 회귀 5 · GSA 844×390 다크 터치 클린 100점 48 · 라우팅 회귀(1~14·16·20) 22 · 라이브 스모크 54/54 PASS · 3호스트 sha256 일치.
- **버전·캐시**: `2.20.0` 통일 — `index.html` `?v=2.20.0`·meta, `ppe-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.20.0-2026-12-24-ppe-golden'`(+ `./ppe-sim-proto.js`, `./ppe-sim-proto.css` 앱셸 캐시). 원격 전용 4파일(`scripts/jobs_collector.py` · `.github/workflows/jobs-cron.yml` · `jobs-data.json` · `audio-manifest.json`) 보존, `SIM_MAINT.on = true` 유지.

## 2026-12-24 💎 v2.19.0 — 14번 입원관리하기 「2D 벡터 황금 엔진」(NS_ADMSIM) 제작
- **독립 황금 모듈**: `adm-sim-proto.js` / `adm-sim-proto.css` 신설. 모든 선택자를 `.adm-root`·`html[data-admsim]` 하위로 스코프 격리(keyframe `adm*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 14`일 때만 `NS_ADMSIM.mount`(연습 `#/s/14/sim` + OSCE 14번 케이스), `handles()`는 skillId 14일 때만 true.
- **전용 일러스트(`assets/adm/`, 4종 · 990×605 webp)**: `adm_supplies.webp`(입원팔찌·혈압계·체온계·청진기·SpO₂ 측정기·신장/체중계·간호정보조사지·입원 안내서·호출벨·손소독제·환의) · `adm_room_orient.webp`(병실 환경 안내 — 호출벨·침대 난간/바퀴 잠금·화장실·비상벨) · `adm_assessment.webp`(신장/체중·V/S·피부(욕창)·낙상 위험도 사정 씬) · `adm_braden_morse.webp`(NRS 통증·Braden·Morse 사정 및 입원팔찌·붉은 알레르기 밴드 부착 완성 씬).
- **11단계 풀 임상 시퀀스(사이트 `data-3.js` 14번 평가항목·OSCE 14번 10케이스 일치)**:
  ①**물품 준비**(카트 — 필수 14: 입원팔찌(환자 이름표)·알레르기 표시 밴드·스티커·입원생활 안내서·입원 간호정보조사지·혈압계·체온계·청진기·SpO₂ 측정기·신장·체중계·환의·호출벨·손소독제·간호기록지·병실·침대 이름표 + 함정 4: Foley 유치도뇨관(처방 없음)·일반 일회용 면도날·제모크림(제모제)·JP drain 배액관(처방 없음) — −2)
  ②**손위생(파란 원 6단계) + 병상 안내 + 대상자 확인(개방형 질문·입원팔찌↔입원지시서 대조) + 입원팔찌 부착** — 폐쇄형 질문 −2 · 입원팔찌 부착 누락 −2
  ③**신장·체중 측정·BMI + 기저 활력징후(BT·PR·RR·BP·SpO₂) 사정** — **이상 V/S(발열·고혈압·저혈압·빈맥·서맥·빈호흡·호흡저하·SpO₂ <95%) 케이스 → 담당 의사 보고 분기**(미보고 −2)
  ④**입원 간호정보조사**(주호소·과거력·복용약·수술력·흡연/음주·배변/수면) — 누락 −2
  ⑤**알레르기 사정(약물·음식·조영제·라텍스)** — **알레르기 있는 케이스 → 붉은 알레르기 밴드/스티커 부착·EMR 등록·담당 의사 보고**(누락 −2)
  ⑥**통증 사정(NRS 0~10·부위·양상·빈도·악화/완화요인)** — 누락 −2
  ⑦**욕창 위험도 사정(Braden 척도 — 감각·습기·활동·기동·영양·마찰/전단력 1~4점)** + **고위험(≤12점) 시 2시간마다 체위변경·피부 관찰·마찰 최소화·욕창 예방 교육 안내**(누락 −2)
  ⑧**낙상 위험도 사정(Morse 척도)** + **고위험(≥45점) 시 침대 최하단·양쪽 난간 올리기·바퀴 잠금·호출벨 손 닿는 곳·미끄럼 방지 안내**(누락 −2)
  ⑨**병실 환경·입원 생활 안내** — 호출벨 작동 시범, 침대 조작법, 화장실/비상구/식사/면회/회진, 낙상·감염 예방, 귀중품 보관, **환자의 권리와 의무**, 입원생활 안내문 제공·준비 물품(누락 −2)
  ⑩**입원 마무리 점검 · 침대 최하단·양쪽 난간·바퀴 잠금·호출벨·바닥 환경 · 마무리 손위생**
  ⑪**간호기록지** — 주호소(c.c)·`~을 호소함`·본명 0건·입원 경로/시각·V/S·신장/체중·BMI·알레르기·NRS·Braden·Morse 점수·교육 내용·9체크·`scrollTop` 보존 → 성적표
- **OSCE 14번 매핑**(10케이스): `admission-fall`·`admission-fall-female`(낙상 고위험·휘청) · `admission-peds`(소아·보호자 동반) · `admission-pregnant-preterm`(복부 뭉침) · `admission-elderly-pneumonia`(발열·저산소·휘청) · `admission-postop-transfer`(전동 후 호흡곤란) · `admission-psych`(불안·병동 규칙) · `admission-copd`(SpO₂ 저하) · `admission-hyperglycemia`(고혈당·어지럼) · `admission-observe`(창백·식은땀) · 환자 알레르기 38% 분기(페니실린·아스피린·요오드 조영제·라텍스 → 붉은 밴드·EMR·보고).
- **NS_SFX 기본 연동**: 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼, `ns-sfx.js`에 `.adm-root .ns-sfx-btn` 규칙 추가.
- **버전·캐시**: `2.19.0` 통일 — `index.html` `?v=2.19.0`·meta, `adm-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.19.0-2026-12-24-adm-golden'`(+ `./adm-sim-proto.js`, `./adm-sim-proto.css` 앱셸 캐시).

## 2026-12-24 💎 v2.18.0 — 13번 수술 후 간호 「2D 벡터 황금 엔진」(NS_POSTOPSIM) 제작
- **독립 황금 모듈**: `postop-sim-proto.js` / `postop-sim-proto.css` 신설. 모든 선택자를 `.postop-root`·`html[data-postopsim]` 하위로 스코프 격리(keyframe `postop*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 13`일 때만 `NS_POSTOPSIM.mount`(연습 `#/s/13/sim` + OSCE 13번 케이스), `handles()`는 skillId 13일 때만 true.
- **전용 일러스트(`assets/postop/`, 4종 · 990×605 webp)**: `postop_supplies.webp`(JP 벌브 드레인·Hemovac 원형 아코디언 배액통·눈금 계량컵·소독솜/알코올 스왑·1회용 장갑·IV PCA 펌프·간호기록지) · `postop_jp_drain.webp`(수술 부위 아래로 고정된 JP 벌브 음압 압착 완성 씬) · `postop_hemovac.webp`(Hemovac 아코디언 압착(음압 유지)·마개 닫기·계량컵 완성 씬) · `postop_pca_pump.webp`(침상 옆 IV PCA 자가통증조절장치 + 버튼 설명 교육 씬).
- **11단계 풀 임상 시퀀스(사이트 `data-3.js` 13번 평가항목·OSCE 13번 10케이스 일치)**:
  ①**물품 준비**(카트 — 필수 14: JP drain(배액관)·Hemovac 배액통·배액 측정컵(눈금 계량컵)·소독솜(알코올 스왑)·일회용 장갑·IV PCA 펌프·IV PCA 안내서·간호기록지·손소독제·거즈·반창고·청진기·V/S 기구·곡반·쟁반·의료폐기물 용기·겸자(kelly) + 함정 4: 일반 일회용 면도날·Foley 유치도뇨관(처방 없음)·인센티브 스파이로미터·제모크림 — −2)
  ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 의식 명료 확인·기저 활력징후(V/S) 측정·통증(NRS) 사정·수술 후 간호 설명** — 폐쇄형 질문 −2 · 의식·V/S·NRS·설명 누락 −2
  ③**수술 부위 드레싱 및 배액관 개통성 확인** — 출혈·삼출물·부종·발적, 꺾임·접힘·당김·막힘, 고정 상태 · **선홍색 출혈 과다 케이스 → 즉시 담당 의료진 보고 분기**(미보고 −2)
  ④**JP/Hemovac 배액관 비우기 준비** — 1회용 장갑 착용 · 배액관 위쪽 잠금(clamp) · 눈금 계량컵 아래 배치 · 배출구·마개 알코올 소독솜 소독 (소독 누락 −2 · 마개 바닥 닿음 −2)
  ⑤**배액물 측정·양상(색·냄새·양) 관찰** — 장액성/장액혈성/혈성 구분 · 눈금 계량컵으로 정확한 mL 측정 · 시간당 배액량 계산 · **선홍색 다량 출혈(≥100mL/h) 케이스 → 즉시 담당 의료진 보고 분기**(미보고 −2)
  ⑥**JP 벌브·Hemovac 음압 재설정(압착!) & 마개 닫기** — 완전 압착(공기 제거) 상태에서 마개 닫기(공기 가득 찬 채 닫기(음압 소실) −2) · 배출구 알코올 재소독 · 잠금(clamp) 해제 후 배액 확인 · **수술 부위보다 낮은 위치 고정**(높은 위치 −2)
  ⑦**IV PCA 장치 점검** — 처방 대조(약명·기저 1mL/h·bolus) · 잠금시간(10~15분) · 잔여량 · 연결 라인·삽입부위 · 펌프 작동(잠금시간 없는 설정 −2)
  ⑧**IV PCA 대상자 교육** — 통증이 심해지기 전에 본인만 직접 버튼(보호자·가족 대리 버튼 −2!) · 잠금시간 동안 연속 눌러도 중복 주입 없음 · 사용법 · 과다 진정·호흡억제(RR<12)·오심·구토·어지럼 시 즉시 알리기 · 이해도 확인
  ⑨**PCA 부작용·이상 반응 모니터링 & 대처** — 진정도·호흡수·SpO₂·오심·혈압·삽입부위 확인 · **호흡억제(RR 저하)·저혈압·심한 오심/구토·과다진정 케이스 → 즉시 PCA 중단/잠금·산소·기도 확인·3초 이내 의사 보고**(미중단 −2)
  ⑩**폐기물 분리배출(오분리 −2) · 체위/낙상 예방(침대 난간·호출벨) · 마무리 손위생**
  ⑪**간호기록지** — 주호소(c.c)·`~을 호소함`·본명 0건·JP/Hemovac 배액량/색/음압 유지·PCA 처방/잔여량/교육·V/S·NRS 통증·9체크·`scrollTop` 보존 → 성적표
- **OSCE 13번 매핑**(10케이스): `postop-heamovac`·`postop-hip-replacement`(선홍색 다량 출혈 ≥100mL/h → 즉시 보고) · `postop-appendectomy`·`postop-peds-appendectomy`(PCA 후 RR 10회/분 호흡억제 → PCA 중단·산소·보고) · `postop-gastric`·`postop-cesarean`(심한 오심·구토 → PCA 잠금·중단·보고) · `postop-cardiac-icu`(저혈압·어지럼 → PCA 중단·보고) · `postop-spinal`(과다 진정 → PCA 중단·보고) · `postop-peds-appendectomy`(소아·보호자) · `postop-thyroidectomy`·`postop-mastectomy`(이상 반응 없음 경로).
- **NS_SFX 기본 연동**: 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼, `ns-sfx.js`에 `.postop-root .ns-sfx-btn` 규칙 추가.
- **버전·캐시**: `2.18.0` 통일 — `index.html` `?v=2.18.0`·meta, `postop-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.18.0-2026-12-24-postop-golden'`(+ `./postop-sim-proto.js`, `./postop-sim-proto.css` 앱셸 캐시).

## 2026-12-24 💎 v2.17.0 — 12번 수술 전 간호 「2D 벡터 황금 엔진」(NS_PREOPSIM) 제작
- **독립 황금 모듈**: `preop-sim-proto.js` / `preop-sim-proto.css` 신설. 모든 선택자를 `.preop-root`·`html[data-preopsim]` 하위로 스코프 격리(keyframe `preop*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 12`일 때만 `NS_PREOPSIM.mount`(연습 `#/s/12/sim` + OSCE 12번 케이스), `handles()`는 skillId 12일 때만 true.
- **전용 일러스트(`assets/preop/`, 4종)**: `preop_supplies.webp`(인센티브 스파이로미터·전기 클리퍼·제모크림·항균 비누·수술 전 체크리스트·수술복·탄력 압박스타킹·혈압계·체온계·면도날 함정) · `preop_skin_prep.webp`(수술 부위 피부 준비 — 누운 자세 복부 노출·제모제 스파툴라 도포·수술 부위 마킹 점선·손목 안쪽 패치 테스트 인셋) · `preop_spirometer.webp`(반좌위 환자 인센티브 스파이로미터 들숨 교육 + 베개 지지 + 간호사 지표 안내) · `preop_checklist.webp`(팔찌·체크리스트 확인 + 의치컵·보청기·안경·반지·매니큐어 리무버·탄력스타킹).
- **11단계 풀 임상 시퀀스(사이트 `data-3.js` 12번 평가항목·OSCE 12번 10케이스 일치)**:
  ①**물품 준비**(카트 — 필수 14개: 인센티브 스파이로미터·전기 클리퍼·제모크림(제모제)·항균 비누·소독액·수술 전 체크리스트·수술복·손소독제·간호기록지·일회용 장갑·거즈·휴지·종이수건·담요·베개·스크린(커튼)·탄력 압박스타킹 + 함정 5: 일반 일회용 면도날·지용성 바셀린·Foley 유치도뇨관·수술 후 배액관(JP·Hemovac)·PCA 진통펌프 — −2)
  ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 수술 동의서·수술 부위 마킹·수술 이해/불안 사정** — 폐쇄형 −2 · 동의서/마킹 누락 −2
  ③**금식(NPO)·알레르기·과거력 확인** — 전날 의사 지시 시간부터 물 포함 경구섭취 금지·장준비 교육 · **금식 위반(물 섭취) 케이스 → 즉시 수술실·담당 의사 보고·일정 재확인 분기**(미보고 −2)
  ④**기저 활력징후(V/S)·임상 검사 확인** — BT/PR/RR/BP/SpO₂ 기준값 기록 · CBC·혈당·응고검사·흉부 X선 · **발열 케이스 → 담당 의사 보고·일정 재확인 분기**
  ⑤**수술 전 제거 물품 점검** — 의치(틀니)·보청기·안경·콘택트렌즈·장신구(반지·목걸이·피어싱)·매니큐어(네일아트)·가발·속옷·화장 제거 + 흔들리는 치아 + 귀중품 보관 (방치 시 화상·기도폐쇄·SpO₂ 오차 −2 · 매니큐어 아세톤 없이 방치 −2)
  ⑥**수술 부위 피부 준비** — 제모제(손목 안쪽 패치 테스트) 또는 전기 클리퍼(일반 면도날 −2) · 문지르지 않고 도포(문지르기 −2) · 제품 설명서 시간 엄수 후 제거(조기 −2) · 항균 비누·소독액 세정(주름·배꼽 포함) · 손위생
  ⑦**심호흡·기침·체위변경·다리운동 교육** — 복식호흡 · 수술 부위 지지(Splinting)하며 기침 · 2시간마다 체위변경·조기이상 · 발목 펌핑 · 대상자 시범·이해도 확인
  ⑧**인센티브 스파이로미터 교육** — 최대한 내쉬기 → 호스를 물고 천천히 깊게 들이마시기(들숨, **불기 −2**) → 지표 기준선 3~5초 유지(1초·10초 이상 −2) → 천천히 내쉬기 · 5~10회 반복·매회 휴지기·1시간에 10분 · 대상자 시범·최대 흡식량 indicator 표시
  ⑨**배뇨·정맥로·항생제·전투약·수술복** — 수술 전 자연배뇨 안내(누락 −2) · 정맥로 확인 · 예방적 항생제·전투약 확인 · 수술복 착용
  ⑩**최종 체크리스트·낙상 예방·폐기물·마무리 손위생** — 체크리스트 최종 확인(누락 −2) · 침대 난간 올리기·바퀴 고정(누락 −2) · 폐기물 분리배출(오분리 −2) · 마무리 손위생 · 이불 정리·호출벨
  ⑪**간호기록지** — 주호소(c.c)·교육 내용·이해도·피부 준비 수행 내용·수술 부위 상태·NPO 시작 시각·제거 물품·V/S·대상자 반응(`~을 호소함`)·9체크·`scrollTop` 보존 → 성적표
- **OSCE 12번 매핑**(10케이스): `preop-gallbladder`·`preop-appendicitis`(금식 위반 → 즉시 보고·일정 재확인) · `preop-appendicitis`(발열 37.5℃ 이상 → 담당 의사 보고) · `preop-tonsillectomy-child`(소아·보호자 동반) · `preop-anxiety`·`preop-mastectomy`·`preop-thyroid`·`preop-cardiac-elderly`·`preop-cesarean`·`preop-ortho-elderly`·`preop-prostate`(불안·수술 전 교육).
- **NS_SFX 기본 연동**: 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼, `ns-sfx.js`에 `.preop-root .ns-sfx-btn` 규칙 추가.
- **버전·캐시**: `2.17.0` 통일 — `index.html` `?v=2.17.0`·meta, `preop-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.17.0-2026-12-24-preop-golden'`(+ `./preop-sim-proto.js`, `./preop-sim-proto.css` 앱셸 캐시).

## 2026-12-24 💎 v2.16.0 — 11번 배출관장 「2D 벡터 황금 엔진」(NS_ENSIM) 제작
- **독립 황금 모듈**: `en-sim-proto.js` / `en-sim-proto.css` 신설. 모든 선택자를 `.en-root`·`html[data-ensim]` 하위로 스코프 격리(keyframe `en*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 11`일 때만 `NS_ENSIM.mount`(연습 `#/s/11/sim` + OSCE 11번), `handles()`는 skillId 11일 때만 true.
- **전용 일러스트(`assets/en/`, 4종)**: `en_supplies.webp`(글리세린·온수·50mL 관장용 주사기·직장튜브·수용성 윤활제·방수포·대변기·검온계·휴지·장갑·곡반·기록지) · `en_sims_pos.webp`(좌측위 Left Sims' 프라이버시 드레이프 씬) · `en_rectal_inset.webp`(배꼽 방향 5~10cm 삽입·깊이 구간 교육 단면 도식) · `en_hold_bedpan.webp`(참기 안내·변기 대기·결과 확인 씬).
- **11단계 풀 임상 시퀀스(사이트 `data-3.js` 11번 평가항목·OSCE 11번 10케이스 일치)**:
  ①**물품 준비**(카트 — 필수 14개: 글리세린·온수(37.7~40.5℃)·관장용 주사기(50mL)·직장튜브(14~20Fr)·수용성 윤활제·방수포·1회용 장갑·휴지·대변기·검온계·곡반·쟁반·손소독제·간호기록지 + 함정 5: 차가운 물·뜨거운 물(43℃ 이상)·지용성 바셀린·Foley 카테터·글리세린 원액)
  ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 설명 + 커튼(프라이버시)** — 폐쇄형 질문 −2 · 커튼 누락 −2
  ③**관장액 준비·온도·비율** — 글리세린:온수 = 1:1(25mL+25mL, 총 50mL) · 온도 슬라이더(30~50℃)로 37.7~40.5℃ 맞추고 검온계 확인 — 저온 경련/과온(43℃ 이상) 화상 −2
  ④**좌측위(Left Sims')·방수포·노출 최소화** — 왼쪽으로 눕고 오른쪽 무릎 굽힘, 방수포 드래그 — 우측위·앙와위 −2 · 편마비 케이스는 베개 지지
  ⑤**1회용 장갑 · 관장액 흡인 · 공기 빼기** — 내관을 빼고 앞부분을 막은 채 25mL+25mL 붓기 → 내관 꽂기 → 공기 빼기(공기 미제거 −2 · 내관 꽂은 채 붓기 −2)
  ⑥**직장관 연결·윤활** — 직장튜브 14~20Fr 또는 카테터 10Fr(Foley −2) · 수용성 윤활제 끝 10~15cm(누락·길이·바셀린 −2)
  ⑦**직장관 삽입** — “아~ 숨을 크게 내쉬세요” 이완 → 배꼽 방향(머리·아래 방향 −2) → 5~10cm 슬라이더(과삽입 −2) → 저항·통증 시 즉시 중단·사정·보고
  ⑧**관장액 천천히 주입** — 피스톤 드래그로 50mL(급속 주입 −2) · 불편감·팽만감 확인 설명 · 주입 중 복통/미주신경 반응 시 즉시 중단·활력징후·보고
  ⑨**직장관 발침·참기 안내** — 휴지로 항문 막으며 부드럽게 발침 → 장갑으로 감싸 곡반 → 나머지 장갑 벗기 → **10~15분 참기·대변 결과 알리기·방수포 1시간 유지 안내**(“바로 화장실” −2)
  ⑩**배변 확인·회음부 세척·원상복귀·폐기물** — 배변 양·색·양상 확인 · 앞→뒤 세척(뒤→앞 −2) · 커튼 열기·호출벨·원상복귀 · 분리배출(오분리 −2) · 마무리 손위생 · 배변 후 어지럼 케이스 대응
  ⑪**간호기록지** — 주호소(c.c)·관장액 비율/온도/용량·삽입 방향·깊이·직장관·참기 안내·배변 결과·대상자 반응(`~을 호소함`)·폐기물·V/S·9체크·`scrollTop` 보존 → 성적표
- **OSCE 11번 매핑**: `enema-elderly-impaction`(삽입 저항 → 즉시 중단·보고 / 주입 중 복통) · `enema-3d`·`enema-peds`(주입 중 복통) · `enema-icu`(맥박 46·창백 미주신경 반응) · `enema-bedridden`(편마비 베개 지지) · `enema-5d`·`enema-postpartum`(배변 후 어지럼) · `enema-preop`(장정결 양호 변).
- **NS_SFX 기본 연동**: 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼, `ns-sfx.js`에 `.en-root .ns-sfx-btn` 규칙 추가.
- **버전·캐시**: `2.16.0` 통일 — `index.html` `?v=2.16.0`·meta, `en-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.16.0-2026-12-24-en-golden'`(+ `./en-sim-proto.js`, `./en-sim-proto.css` 앱셸 캐시).

## 2026-12-24 💎 v2.15.0 — 10번 유치도뇨 「2D 벡터 황금 엔진」(NS_FCSIM) 제작 + 09번 GSA 토스트 위치 보정
- **독립 황금 모듈**: `fc-sim-proto.js` / `fc-sim-proto.css` 신설. 모든 선택자를 `.fc-root`·`html[data-fcsim]` 하위로 스코프 격리(keyframe `fc*`만 사용, 전역 충돌 0). `app.js`는 `__simIdNow === 10`일 때만 `NS_FCSIM.mount`(연습 `#/s/10/sim` + OSCE 10번 케이스), `render()`·`goScenario()`·`exitOsce()`에서 언마운트·`__FC2_SESSION`·`data-fcsim` 제거, `labJump`/`labInfo` 연결(`handles()`는 skillId 10일 때만 true).
- **전용 일러스트(`assets/fc/`, 4종)**: `fc_foley_kit.webp`(유치도뇨 세트·양방향 Foley 카테터·증류수 10mL 주사기·폐쇄배액 소변주머니) · `fc_balloon_inset.webp`(방광 내 풍선 팽창 단면 교육 도식 — 멸균증류수 10mL) · `fc_drain_bag.webp`(소변주머니를 방광보다 낮은 침대 프레임에 고정한 완성 씬) · `fc_anchor_thigh.webp`(대퇴 테이프 고정 + 여유 루프, 남성 하복부 고정 인셋). 배횡와위·모형 삽입 단면은 `assets/stc/` 재사용. 전부 `read_file` 눈 검수 완료.
- **11단계 풀 임상 시퀀스(사이트 `data-2.js` 10번 평가항목·OSCE 10번 일치)**:
  ①**물품 준비**(카트 — 필수 14개: 유치도뇨 세트·Foley 카테터·증류수 10mL 주사기·폐쇄배액 소변주머니·멸균장갑·소독솜·소독액(베타딘)·수용성 윤활제·공포(hole towel)·방수포·반창고(고정용)·곡반·손소독제·간호기록지 / 함정 5개: **생리식염수 주사기(풍선 결정화 −2)**·**단순도뇨 넬라톤 카테터 −2**·지용성 바셀린 −2·비멸균 일반장갑 −2·투약카드 −2)
  ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문·폐쇄형 −2·입원팔찌↔처방지 대조) + 설명 + 커튼(프라이버시) 닫기**
  ③**체위 취하기·노출 최소화** — 여성 배횡와위(무릎 굽혀 다리 벌리기) / 남성 앙와위 + 윗이불 접어 회음부만 최소 노출 + 커튼 확인
  ④**방수포·멸균 세트 무균 개봉 + 풍선 팽창 사전 점검** — 방수포 드래그 → 세트 펼치기 → 먼 쪽 → 양옆 → 내 몸 쪽 날개(순서 위반·가로지르기 −2) → 소독액 붓기 → **멸균증류수 10mL로 풍선 팽창 확인 후 다시 주사기로 흡인**(생리식염수 −2 결정화·공기 −2·흡인 누락 −2)
  ⑤**멸균장갑 착용 · Foley 카테터(여 14~16Fr·남 16~18Fr, 소아 8~10Fr) · 윤활 · 폐쇄배액 연결** — 커프 안쪽만(맨손 −2) → 카테터 선택(넬라톤·22Fr −2) → 소변 출구 겸자 잠금 → 수용성 윤활제 끝단 5cm(4~6cm 밖 −2·바셀린 −2) → 소변주머니 하단 조절기 잠금 확인 후 무균 연결(열어 둔 채·개방 배액 −2)
  ⑥**공포 덮기 · 회음부 소독** — 공포 드래그 → 비우세손 고정(비우세손으로 소독솜 −2) → 양편 대음순 → 양편 소음순 → 요도(위→아래, 솜 1회씩 교체·재사용/아래→위/왕복 −2)
  ⑦**Foley 카테터 삽입** — 이완 안내 → 여 5~8cm/남 12~18cm(소아 8~12cm) 슬라이더 → 소변 확인 후 **2~4cm 더 삽입** → 여성 일부 케이스 질 오삽입 시 즉시 폐기·새 카테터 교체(더 밀기·재사용 −2)
  ⑧**풍선 팽창 · 고정 확인** — 멸균증류수 10mL 선택(생리식염수·공기 −2) → 주입 → **팽창 시 통증 호소 시 즉시 흡인·1~2cm 더 삽입 후 재주입**(참고 계속·관찰 −2) → 부드럽게 당겨 고정 확인
  ⑨**피부 고정 · 소변주머니 걸기** — 여 대퇴/남 하복부(+오류 −2) · 여유 루프(팽팽 −2) · 출구 겸자 제거 → 소변주머니를 **침대 프레임(방광보다 낮은 위치, 바닥에 닿지 않게)** 고정(**침대 난간 −2·방광보다 높은 위치 −2·바닥/튜브 꺾임 −2**) → 소변 배액량·색 자동 누적
  ⑩**원상복귀 · 소변 확인 · 폐기물 분리배출 · 마무리 손위생** — 공포 치우기·이불·호출벨·커튼 열기·소변주머니 관리 설명(누락 −2) → 소변량·색 확인 → 폐기물 분리배출(벗은 장갑·소독솜 → 의료폐기물, 세트 겉포장 → 일반, 오분리 −2) → 마무리 손위생
  ⑪**간호기록지 작성** — 주호소(c.c)·삽입 시각·양방향 Foley Fr·삽입 깊이+추가·풍선 멸균증류수 10mL·배액 소변량/색·고정 부위·소변주머니 위치·V/S·대상자 반응(`~을 호소함`)·9체크·`scrollTop` 보존 → 성적표(다시 연습하기·확인·나가기)
- **OSCE 10번 랜덤 10케이스 매핑**: `indwelling-old`·`postop`·`postpartum`·`prostate`·`icu-elderly`·`peds`·`female-uti`·`neuro-bladder`·`preop-cardiac`·`palliative` — 환자·바이탈 `NS_APP_SIM.boot(10)` 일치. 분기: `indwelling-prostate`(팽창 시 통증 → 즉시 흡인·더 삽입 후 재주입) · `indwelling-postpartum`·`indwelling-female-uti`(여성 질 오삽입 → 즉시 폐기·교체) · `indwelling-icu-elderly`(소변 15mL 적은 양 → 시간당 소변량 확인·보고) · `indwelling-peds`(소아 8~10Fr) · 여성 14~16Fr/남성 16~18Fr.
- **NS_SFX 연동**: 상단 기록지 왼쪽 `sfxBtn()` · `fx()` 래퍼로 `pick/tap/snap/swab/ok/pour/waste/deduct/countdown/fanfare/hyg_pump/hyg_scrub` 연동, `ns-sfx.js`에 `.fc-root .ns-sfx-btn` 규칙 추가.
- **09번 단순도뇨 GSA 844×390 토스트 위치 보정**: `stc-sim-proto.css`에 `.stc-root .stc-toasts`를 **우상단 고정**(`right: calc(var(--stc-fl) + 12px)`, `left: auto`, `max-width: min(260px, 44%)`)·**상태 칩 아래**(`top: calc(var(--stc-ft) + var(--stc-fh)*0.02 + 25px + 8px)`, GSA `+17px + 8px`)로 덮어써 4/11·8/11 토스트가 좌측 카드(개봉 카드·배액 수치 카드)를 덮지 않게 수정(겹침 0 자동 assert·눈 검수).
- **검증**: `tests/rnloom_v2150_fc.py`(정적 + 데스크톱 1024×768 클린 100점 11단계 + NS_SFX 스파이 + 부정 10종+ + OSCE 10번 랜덤 5케이스·강제 5케이스 분기 + 나가기 데스크톱/GSA + GSA 844×390 다크 터치 클린 100점·다크 대비·토스트 칩 아래/좌측 카드 겹침 0 + 09번 GSA 4/11·8/11 토스트 회귀 + 라우팅 회귀 1~9·10·11·20) · 라이브 스모크 `tests/rnloom_v2150_fc_live.py` + 3호스트 sha256 일치 · 스크린샷 `browser/rnloom-v2150/`.
- **버전·캐시**: `2.15.0` 통일 — `index.html` `?v=2.15.0`·meta, `fc-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.15.0-2026-12-24-fc-golden'`(+ `./fc-sim-proto.js`, `./fc-sim-proto.css` 앱 셸), `ns-sfx.js`, `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po/vs/bt/ng/stc-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존. `SIM_MAINT.on = true` 유지.

## 2026-12-24 💎 v2.14.0 — 09번 단순도뇨 「2D 벡터 황금 엔진」(NS_STCSIM) 제작·검수·배포
- **독립 황금 모듈**: `stc-sim-proto.js` / `stc-sim-proto.css` 신설. 모든 선택자를 `.stc-root`·`html[data-stcsim]` 하위로 스코프 격리(keyframe `stc*`만 사용, 전역 충돌 0), `html[data-theme="dark"] .stc-root` 다크 보정, `@media (max-height:480px)` GSA 보정, `.stc-root.stc-floater { --stc-floater-b: 12px; }`. `app.js`에서 `__simIdNow === 9`(연습 `#/s/9/sim` + OSCE 9번 케이스)일 때만 `NS_STCSIM.mount` — `render()`·`exitOsce()`·`goScenario()`에서 `unmount(false)`·`__STC2_SESSION=null`·`data-stcsim` 제거, `NS_DEBUG.labJump/labInfo` 최우선 연결(`handles()`는 skillId 9일 때만 true). `SIM_MAINT.on = true` 유지.
- **전용 일러스트(`assets/stc/`, 5종)**: `stc_kit_open.webp`(멸균 도뇨 세트 개봉·멸균 영역 배치) · `stc_drape_prep.webp`(배횡와위·커튼 프라이버시 드레이프) · `stc_model_insert.webp`(임상 시뮬레이션 모형 기반 무균 소독·넬라톤 카테터 삽입 단면 교육 일러스트) · `stc_drain_tray.webp`(멸균 곡반으로 맑은 호박색 소변 배액) · `stc_nelaton.webp`(일회용 넬라톤 카테터·수용성 윤활제·곡반 물품). 카트·손위생·폐기물함·소독솜 등은 `assets/iv/`·`assets/vs/` 재사용. 전부 `read_file`로 직접 눈 검수.
- **11단계 풀 임상 시퀀스(사이트 `data-2.js` 9번 평가항목·KABONE 4.1판·OSCE 9번 일치)**:
  ①**물품 준비**(카트 — 필수 13개: 멸균 도뇨 세트·단순도뇨관(넬라톤 카테터)·멸균장갑·소독솜·소독액(베타딘)·수용성 윤활제·멸균 곡반·방수포·공포(hole towel)·무균 소변검체통·손소독제·간호기록지·소변기(측정용) / 함정 6개: **유치도뇨관(Foley 14~16Fr)·증류수 주사기·소변주머니(유치용)·지용성 바셀린·비멸균 일반장갑·투약카드** — 불필요 −2)
  ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문 “성함이 어떻게 되세요?” — 폐쇄형 −2 · 입원팔찌↔처방지 대조) + 설명 + 커튼(스크린) 닫기**(누락 −2)
  ③**체위 취하기·노출 최소화** — 여성 배횡와위(무릎 굽혀 다리 벌리기·약 60cm) / 남성 앙와위(회음부만 노출) + 윗이불 끝을 접어 올려 회음부만 최소 노출 + 커튼 확인
  ④**방수포 깔기 + 멸균 도뇨 세트 무균 개봉** — 방수포를 둔부 밑에 드래그 → 세트 펼치기 → **먼 쪽 날개 → 양옆 날개 → 내 몸 쪽 날개** 순서(내 몸 쪽부터 열거나 멸균 영역 가로질러 손 뻗기 −2 오염) → 종지에 소독액 붓기
  ⑤**멸균장갑 무균 착용·카테터 윤활** — 커프 안쪽만 잡고 착용(맨손 바깥면 접촉 −2) → **단순도뇨관(넬라톤) 여 6~7Fr·남 7~8Fr** 선택(Foley·18Fr −2) → **수용성 윤활제를 카테터 끝단 3~5cm(여)/12~15cm(남)** 도포(누락·과다 −2, 지용성 바셀린 −2)
  ⑥**공포(hole towel) 덮기·회음부 소독** — 공포를 외음부 위에 드래그 → 비우세손으로 음순 벌려 고정(비우세손으로 소독솜 잡기 −2) → **양편 대음순 → 양편 소음순 → 요도** 순으로 위에서 아래로, **솜 1회씩 새로 교체**(재사용·아래→위·왕복 −2)
  ⑦**카테터 삽입** — “숨을 크게 내쉬세요” 이완 안내 → **요도 후상방으로 여 5~8cm / 남 12~18cm** 삽입 → 소변 확인 후 **2~4cm 더 삽입** → 여성 일부 케이스는 **질 오삽입 → 즉시 폐기·새 카테터 교체** 분기(더 밀기·재사용 −2)
  ⑧**소변 배액·검체 채취** — 곡반으로 자연 배액(자동 진행·mL 누적) → **1,000mL 이상 급속 배액 시 카테터로 눌러 일시 중단·활력징후 확인·의사에게 3초 보고**(계속 배액 −2) → 처방 시 중간 소변을 무균 검체통에 채취(곡반 소변 붓기 −2)
  ⑨**카테터 발침·회음부 건조** — “숨을 내쉬세요” 호흡에 맞춰 천천히 회전하며 빼기(세게 당기기 −2) → 새 마른 거즈로 요도구 주위를 닦아 건조(사용한 소독솜 재사용 −2)
  ⑩**원상복귀·측정·정리** — 공포 치우기·장갑 벗기·이불 덮기·호출벨 제공·커튼 열기(누락 −2) → 1회용 장갑 착용 후 소변기로 옮겨 소변량 측정 → 폐기물 분리배출(도뇨관·멸균장갑·소독솜 → 의료폐기물, 세트 겉포장 → 일반, 오분리 −2) → 마무리 손위생
  ⑪**간호기록지 작성** — 주호소(c.c)·삽입 시각·카테터 6~7Fr/7~8Fr·삽입 깊이·소변량/색/양상·검체 채취 여부·과다 배액 대응·체위/프라이버시·V/S·대상자 반응(`~을 호소함`)·9체크·`scrollTop` 보존 → 성적표(다시 연습하기·확인·나가기)
- **OSCE 9번 랜덤 케이스(10종)**: 환자·바이탈을 `NS_APP_SIM.boot(9)`과 100% 일치. 질 오삽입 분기 `straight-postpartum`·`straight-elderly-female`(여성), 1,000mL 이상 과다 배액 `straight-postop`(1,050mL)·`straight-retention-old`(1,150mL), 중간 소변 검체 채취 `straight-uti-female`·`straight-peds-urine`, 남성 케이스는 7~8Fr·12~18cm·윤활 12~15cm.
- **NS_SFX 연동**: 상단 기록지 버튼 왼쪽 `sfxBtn()` · `fx()` 래퍼로 `pick/tap/snap/swab/ok/pour/waste/deduct/countdown/fanfare/hyg_pump/hyg_scrub/warn` 연동, `ns-sfx.js`에 `.stc-root .ns-sfx-btn` 색상 규칙 추가(다크 12.8:1).
- **검증**: `tests/rnloom_v2140_stc.py` — 정적 + 데스크톱 1024×768 클린 100점 완주 + NS_SFX 스파이 + 부정 10종+ + OSCE 5케이스·강제 4케이스 분기 + 844×390 GSA 다크 터치 클린 100점 + 나가기(2초 잔여 0) + 라우팅 회귀(1~8·10·11·20). 라이브 스모크 `tests/rnloom_v2140_stc_live.py` + 3호스트 sha256 일치.
- **버전·캐시**: `2.14.0` 통일 — `index.html` `?v=2.14.0`·meta, `stc-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.14.0-2026-12-24-stc-golden'`(+ `./stc-sim-proto.js`, `./stc-sim-proto.css` 앱 셸), `ns-sfx.js`, `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po/vs/bt/ng-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 💎 v2.13.0 — 08번 간헐적 위관영양 「2D 벡터 황금 엔진」(NS_NGSIM) 제작·검수·배포 + 07번 GSA 폴리시 3건
- **독립 황금 모듈**: `ng-sim-proto.js` / `ng-sim-proto.css` 신설. 모든 선택자를 `.ng-root`·`html[data-ngsim]` 하위로 스코프 격리(keyframe `ng*`만 사용, 전역 충돌 0), `html[data-theme="dark"] .ng-root` 다크 보정, `@media (max-height:480px)` GSA 보정, `.ng-root.ng-floater { --ng-floater-b: 12px; }`. `app.js`에서 `__simIdNow === 8`(연습 `#/s/8/sim` + OSCE 8번 케이스)일 때만 `NS_NGSIM.mount` — `render()`·`exitOsce()`·`goScenario()`에서 `unmount(false)`·`__NG2_SESSION=null`·`data-ngsim` 제거, `NS_DEBUG.labJump/labInfo` 최우선 연결(`handles()`는 skillId 8일 때만 true). `SIM_MAINT.on = true` 유지.
- **전용 일러스트(`assets/ng/`, 5종)**: `ng_bed_30_45.webp`(반좌위 30~45° 침상 + 수건 깔린 완성 씬) · `ng_bed_flat.webp`(평평한 0° 함정 비교 씬) · `ng_tube_verify.webp`(위관 + 50mL 주사기 흡인 + pH 시험지 대조 씬) · `ng_feed_gravity.webp`(걸대에 매단 영양액 백 중력 점적 주입 씬) · `ng_formula.webp`(처방 영양액 캔·백). 카트·손위생·폐기물함·소독솜 등은 `assets/iv/`·`assets/vs/` 재사용. 전부 `read_file`로 직접 눈 검수.
- **11단계 풀 임상 시퀀스(평가항목 8번 데이터 일치)**:
  ①**물품 준비**(카트 — 필수 13개: 처방 영양액·미온수(관류용)·50mL 관장용 주사기·영양액 주입세트·pH 시험지·청진기·청결장갑·수건·방수포·손소독제·간호기록지·쟁반·걸대·곡반 / 함정 6개: **차가운 냉장 영양액·뜨거운 물·정맥수액세트**·채혈침·도뇨세트·투약카드 — 불필요 −2, 냉장은 설사·뜨거운 물은 화상 경고)
  ②**손위생(파란 원 6단계) + 대상자 확인(개방형 질문 “성함이 어떻게 되세요?” — 폐쇄형 −2 · 입원팔찌↔처방지 대조) + 설명**
  ③**반좌위 30~45° 자세** — 침상 머리 각도 슬라이더(0~90°, +5°/−5° 버튼, 30~45° 구간에서 반좌위 씬 전환) + 수건·방수포를 가슴 위로 드래그. **평평한 0° 상태로 [자세 완료] → 흡인 위험 −2 차단**
  ④**영양액 확인·온도 점검** — 종류·유효기간·대상자 일치 3항목 + 온도(체온 정도 미온 정답 / 냉장·뜨거움 −2)
  ⑤**위관 위치 확인** — 청결장갑 → 위관 끝 꺾어 공기 유입 차단(꺾기 누락 시 −2) → 50mL 주사기 연결 → 위 내용물 흡인 → pH 시험지 대조(pH ≤5.0 정상 · **pH ≥6.0이면 폐·장 오삽입 의심 → 주입 보류·의사에게 3초 보고**)
  ⑥**위 잔여량(GRV) 측정·판단** — 250mL 미만은 **다시 위로 재주입 후 주입 진행** · **250mL 이상은 주입 보류·의사에게 3초 보고** (오판 −2)
  ⑦**주입 전 관류** — 위관 꺾은 채 미온수 15~30mL 슬라이더 조절·주입(꺾기 누락 공기 유입 −2 · 과다 −2)
  ⑧**처방 영양액 중력 주입** — 걸대 높이 15~30cm · 주입 시간 30~60분 슬라이더 + 불편감(구역·복부팽만·기침) 확인 → 중력 점적(너무 높은 높이·급속 주입 −2)
  ⑨**주입 후 관류·위관 잠금** — 미온수 30~60mL 관류 후 공기 유입 없이 마개로 잠금
  ⑩**자세 유지·정리** — 30~60분간 반좌위(30~45°) 유지 안내(바로 눕히기 −2) · 폐기물 분리배출(주사기·주입세트 → 의료폐기물, 빈 캔·포장재 → 일반, 오분리 −2) · 마무리 손위생
  ⑪**간호기록지 작성** — 주호소(c.c)·위관 위치·pH·잔여량·영양액 종류/용량·관류량·높이/시간·자세·V/S·반응(`~을 호소함`)·9체크·`scrollTop` 보존 → 성적표(다시 연습하기·확인·나가기)
- **OSCE 8번 랜덤 케이스(10종)**: 환자·바이탈을 `NS_APP_SIM.boot(8)`과 100% 일치. pH 이상 매핑 `ng-stroke`(7.2)·`ng-head-injury`(7.4) → 주입 보류·의사 보고, 잔여량 과다 매핑 `ng-elderly-stroke`(280mL)·`ng-parkinson`(285mL) → 보류·보고, 나머지 정상(GRV 60~160mL·pH 4.0).
- **NS_SFX 연동**: 상단 기록지 버튼 왼쪽 `sfxBtn()` · `fx()` 래퍼로 `pick/tap/snap/swab/ok/pour/drip/waste/deduct/countdown/fanfare/hyg_pump/hyg_scrub/warn` 연동, `ns-sfx.js`에 `.ng-root .ns-sfx-btn` 색상 규칙 추가(다크 12.8:1).
- **07번 수혈요법 GSA 844×390 보너스 폴리시 3건**(`bt-sim-proto.css`·`.js`): ① 슬라이더 노브 위 `18` 배지가 `18 gtt/min` 값과 겹치지 않게 GSA에서 `.bt-rateknob .lbl` 숨김 ② 9/11 판단 카드가 환자 얼굴을 가리지 않도록 슬림화(`width:40%; max-width:142px` + 소형 폰트) ③ 연결 후 필터 챔버 빨간 타원을 `y_set.webp` 챔버 각도에 맞춰 `rotate(-25 617 407)`·`cy 407`·`opacity .82`.
- **검증**: `tests/rnloom_v2130_ng.py` — 정적(CSS 스코프·keyframe `ng*`·버전 `2.13.0` 통일·sw·app 연결·SIM_MAINT·README·개인정보 0·보너스 3건) + 데스크톱 1024×768 클린 100점 완주 + NS_SFX 스파이 + 부정 10종+ + OSCE 5케이스·강제 pH 이상/GRV 과다/정상 분기 + 844×390 GSA 다크 터치 클린 100점 + 나가기(2초 잔여 0) + 라우팅 회귀(1~7·9·11·20). 라이브 스모크 `tests/rnloom_v2130_ng_live.py` + 3호스트 sha256 일치.
- **버전·캐시**: `2.13.0` 통일 — `index.html` `?v=2.13.0`·meta, `ng-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.13.0-2026-12-23-ng-golden'`(+ `./ng-sim-proto.js`, `./ng-sim-proto.css` 앱 셸), `ns-sfx.js`, `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po/vs/bt-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 💎 v2.12.0 — 07번 수혈요법 「2D 벡터 황금 엔진」(NS_BTSIM) 제작·검수·배포
- **독립 황금 모듈**: `bt-sim-proto.js` / `bt-sim-proto.css` 신설. 모든 선택자를 `.bt-root`·`html[data-btsim]` 하위로 스코프 격리(keyframe `bt*`만 사용, 전역 충돌 0), `html[data-theme="dark"] .bt-root` 다크 보정, `@media (max-height:480px)` GSA 보정. `app.js`에서 `__simIdNow === 7`(연습 `#/s/7/sim` + OSCE 7번 케이스)일 때만 `NS_BTSIM.mount` — `render()`·`exitOsce()`·`goScenario()`에서 `unmount(false)`·`__BT2_SESSION=null`·`data-btsim` 제거, `NS_DEBUG.labJump/labInfo` 최우선 연결(`handles()`는 skillId 7일 때만 true). `SIM_MAINT.on = true` 유지.
- **전용 일러스트(`assets/bt/`, 5종)**: `blood_bag.webp`(농축적혈구 PRBC 혈액백 + ABO/Rh·바코드 라벨) · `y_set.webp`(수혈용 Y자 세트 + 필터 챔버 + 클램프) · `blood_verify.webp`(혈액백↔수혈처방전↔환자 팔찌 대조 씬) · `bt_infuse.webp`(생리식염수+PRBC 병렬 걸린 폴대 & 팔 정맥라인 연결 완성 씬) · `bt_react.webp`(수혈 시작 15분 관찰·부작용 확인 병상 완성 씬). 카트·손위생·폐기물함·소독솜 등은 `assets/iv/`·`assets/vs/` 재사용. 전부 `read_file`로 직접 눈 검수.
- **11단계 풀 임상 시퀀스(객관식 0건·직접 실습·드래그, 평가항목 7번 데이터 일치)**:
  ①물품 준비(카트 — 필수 14개: 혈액제제 백(PRBC)·수혈세트(필터)·0.9% NS 500mL·3-way stopcock·수혈 동의서·수혈 라벨·혈압계·체온계·청진기·소독솜·손소독제·청결장갑·간호기록지·쟁반 / 함정 7개: **5% 포도당액(5% DW)·하트만 용액·일반 수액세트**·투약카드·도뇨세트·채혈침·신생아 모자·담요 — 불필요 −2, 5% DW는 용혈·하트만은 칼슘 응고 경고)
  ②**수혈 전 혈액·동의서 확인(의료인 2인 대조)** — 수혈 처방·동의서 확인 + 대상자 이름·등록번호 / ABO·Rh 혈액형 / 교차적합시험 / 혈액고유번호·유효기간 / Irradiation 유무 / 육안 점검(공기방울·혼탁·변색) 6항목 + 2인 서명. OSCE 불일치 케이스(`transfusion-postop` 이름 / `transfusion-gi-bleed` 등록번호)는 라벨 불일치를 확인해 **수혈 보류·2인 재확인** 분기를 수행(불일치 무시한 2인 서명 −2)
  ③**손위생(파란 원 6단계)** + 대상자 확인(개방형 질문 “성함이 어떻게 되세요?” — 폐쇄형 −2, 입원팔찌↔혈액백↔EMR 3중 대조·대상자가 말한 혈액형 확인) + 과거 수혈·부작용 경험 확인 + 설명
  ④**기저 활력징후(BT·PR·RR·BP)** 4항목 측정·기록(수혈 직전 기준값 — [측정 없이 진행] 시 −2 차단)
  ⑤**0.9% NS 라인 연결·프라이밍** — 수액 선택(5% DW·하트만 −2 차단) → 3-way 보호덮개 열고 소독솜 소독 → 수혈세트 클램프 완전히 잠금 → Y자 세트 스파이크를 NS 백에 연결 → **필터 챔버 2/3~3/4(66~80%) 누르고 있어 채우기**(미달 리셋·과충전 −2) → 클램프 열고 공기 빼기(프라이밍)
  ⑥**혈액백 연결·정맥 라인 개통** — 18G 굵은 카테터 확인(24G −2) → 혈액백을 Y자 스파이크로 **드래그** → Y자 클램프 조작(NS 잠금·혈액 개방·3-way 혈액; 잘못하면 −2씩 차단)
  ⑦**수혈 시작·초기 속도 조절** — 수혈 시작 시각 기록 → 속도 슬라이더/버튼(−5·−1·+1·+5)으로 **첫 15분 15~20 gtt/min** 저속 조절(초기값=처방 유지 속도, 급속·과저속 −2 차단) → 수혈 시작
  ⑧**초기 15분 관찰·활력징후 재측정** — 3초 압축 관찰(이상 반응 케이스는 대상자 호소 카드 표시) → 15분 후 BT·PR·RR·BP 재측정(반응 케이스는 BT·PR 상승)
  ⑨**수혈 부작용 판단·증속/중단** — 관찰 증상 칩 선택(오판 −2) → 반응 케이스: **즉시 수혈 중단·0.9% NS 유지** → **의사에게 보고 3초 누르기**(증속 시 −2) / 정상 케이스: **처방 유지 속도로 증속**(처방 속도 ±2 gtt/min; 그대로 저속 −2)
  ⑩**수혈 종료·정리** — 0.9% NS 라인 플러싱 → 수혈 후 활력징후 측정 → 폐기물 분리배출(혈액백·수혈세트·소독솜 → 의료폐기물(혈액오염), 포장재 → 일반 폐기물함, 오분리 −2) → 마무리 손위생
  ⑪**간호기록지 작성** — 주호소(c.c)·혈액제제·혈액형·Irradiation·혈액고유번호·시작/종료 시각·속도·**전/중/후 V/S**·반응(`~을 호소함`)·9체크·`scrollTop` 보존 → 성적표(다시 연습하기·확인·나가기)
- **공용 효과음(NS_SFX) 연동**: 상단 기록지 버튼 왼쪽에 `NS_SFX.buttonHTML()`(`sfxBtn()`), `fx()` 래퍼로 `pick`·`tap`·`drop`(혈액백 연결)·`snap`(스파이크)·`swab`·`drip`(프라이밍)·`beep_temp`·`pulse_tick`·`korotkoff`·`click_sharp`(클램프)·`waste`·`deduct`·`countdown`·`ok`·`hyg_pump`/`hyg_scrub`·`fanfare`·`warn` 연동. `ns-sfx.js`에 `.bt-root .ns-sfx-btn` 색상 규칙 추가(다크 대비 12.8:1).
- **OSCE 7번 랜덤 케이스(10종)**: 환자·바이탈을 `NS_APP_SIM.boot(7).vitals`와 100% 일치. 반응 매핑 `transfusion-anemia`(오한·호흡곤란·두드러기) · `pph`/`peds-anemia`(오한·발열) · `chemo`(요통·오심) · `ckd`(두드러기) · `er-rapid`(오한), 불일치 매핑 `postop`(이름)/`gi-bleed`(등록번호), 정상 `preop-anemia`/`allergy-history`.
- **검증**: `tests/rnloom_v2120_bt.py` — 정적(CSS 스코프·keyframe `bt*`·버전 `2.12.0` 통일·sw·app 연결·SIM_MAINT·README·개인정보 0) + 데스크톱 1024×768 클린 100점 완주 + 부정 10종+(5% DW·하트만·일반 수액세트·2인 대조 누락·폐쇄형 질문·기저 V/S 누락·챔버 미달/과충전·24G·클램프/3-way·급속·과저속·오판·저속 유지·부작용 증속·폐기물 오분리) + OSCE 5케이스 + 강제 불일치 2종·반응 1종·정상 1종 분기 + NS_SFX 스파이 + 844×390 GSA 다크 터치 클린 100점(다크 대비 12.8:1/14.9:1/11.2:1/10.0:1·트레이 44×44·플로터 12px·토스트 무대 안쪽·기록지 scrollTop) + 나가기(홈·뒤로가기·성적표·OSCE 7번 2초 잔여 0) + 라우팅 회귀(1~6·8·11·20번). 라이브 스모크 `tests/rnloom_v2120_bt_live.py` + 3호스트 sha256 일치. 스크린샷 `browser/rnloom-v2120/`.
- **버전·캐시**: `2.12.0` 통일 — `index.html` `?v=2.12.0`·meta, `bt-sim-proto.js/.css` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.12.0-2026-12-23-bt-golden'`(+ `./bt-sim-proto.js`, `./bt-sim-proto.css` 앱 셸), `ns-sfx.js`, `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po/vs-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 🔊 v2.11.1 — 전 술기 공용 효과음 모듈(NS_SFX) 신설 · 01~06 황금 모듈 전체 적용
- **공용 모듈 `ns-sfx.js` 신설(Web Audio API 즉시 합성)**: 외부 MP3/오디오 파일 0 · 용량 초경량 · 저지연 · 오프라인/PWA 100% 동작. `index.html`에서 **모든 `*-sim-proto.js`보다 먼저** `<script src="ns-sfx.js?v=2.11.1">` 로드, `sw.js` `SW_VERSION='rnloom-pwa-v2.11.1-2026-12-23-sfx'` + 앱 셸 `./ns-sfx.js`.
- **iOS Safari / Google iOS 앱(`GSA/`) 정책 대응**: 첫 `pointerdown`·`touchstart`·`mousedown`·`keydown`·`click`(capture)에서 `AudioContext` 생성 + `resume()` 자동 언락. 미지원/차단 환경에서도 예외·콘솔 에러 없이 조용히 무시.
- **음소거 토글**: `localStorage` 키 `ns.sfx.muted`(`'1'`/`'0'`)로 영속 저장, 기본값 켜짐(`false`). `NS_SFX.muted()` · `NS_SFX.toggle()` · `NS_SFX.setMuted(bool)` · `NS_SFX.unlock()` · `NS_SFX.audioState()` · `NS_SFX.stats()`(호출 카운터) · `document` `'ns-sfx'` CustomEvent. 한 번 끄면 전 술기·재방문까지 공통으로 꺼짐(탭 간 `storage` 동기화).
- **상단 헤더 스피커 버튼**: `NS_SFX.buttonHTML()` 이 반환하는 `<button class="ns-sfx-btn" aria-label="효과음 켜기/끄기" aria-pressed>`(스피커 ON/OFF SVG 아이콘, `currentColor`)를 `01~06` 모든 황금 모듈 상단 바의 기록지(EMR) 버튼 바로 왼쪽에 배치. 자체 `<style id="ns-sfx-style">` 주입(별도 CSS 파일 없음) · 라이트/다크 모두 대비 ≥7:1(`--*-ink` on `--*-panel`, 실측 ≈11:1) · `html[data-ns-sfx="on|off"]` 로 아이콘 전환 · `@media (max-height:480px)` 30×30px.
- **임상 맞춤 효과음 프리셋 22종(`NS_SFX.play(name, opts)`)**: `tap` · `pick` · `drop` · `ok` · `warn` · `deduct` · `countdown` · `fanfare` · `hyg_scrub` · `hyg_pump` · `swab` · `beep_temp`(체온계·혈당측정기 삐-삐-삐-) · `korotkoff`(혈압 수축기~이완기 실시간 툭-) · `pulse_tick`(맥박·호흡 측정 틱) · `snap`(앰플 스냅·스파이크·지혈대·커프 벨크로) · `click_sharp`(밸브 잠금·필터 니들·바늘 교체) · `drip`(수액 방울) · `syringe_pull` / `syringe_push`(흡인/주입) · `pour`(시럽 따르기) · `pill`(알약 떨어짐) · `waste`(폐기물함). `opts = { volume, delay }`.
- **01~06 황금 모듈 전부 연동**:
  - `vs-sim-proto.js`(01 활력징후): 카트 pick/tap · 손위생 pump/scrub · 체온계 `beep_temp` · 맥박·호흡 `pulse_tick` · 소독 `swab` · 커프 배치 drop/벨크로 `snap` · 청진기 배치 drop · 밸브 `click_sharp` · 펌프 `hyg_pump` · 감압 중 코로트코프음 `korotkoff`(수축기~이완기 구간 심박 간격 실시간) · 정리 tap · 판단 `ok` · 폐기물 `waste` · 성적표 `fanfare`.
  - `po-sim-proto.js`(02 경구투약): 카트 · 시럽 `pour`(라벨 위로+손잡이 이동 스로틀) · 흔들기/기포 tap · 정제 `pill` · 물컵 · 침상 낮춤 drop · 완료/감점/폐기물/성적표.
  - `im-sim-proto.js`(03 근육주사): 앰플 소독 `swab` · 스냅 `snap` · 필터 니들 `click_sharp` · 흡인 `syringe_pull` · 피부 소독 `swab` · 천자 drop · 주입 `syringe_push` · 발침 tap · 완료/폐기물/성적표.
  - `sc-sim-proto.js`(04 피하주사): 간이 혈당 측정 완료 `beep_temp` · 란셋 `click_sharp` · 바이알 소독 `swab` · 흡인 `syringe_pull` · 주입 `syringe_push` · 완료/폐기물/성적표.
  - `id-sim-proto.js`(05 피내주사): 앰플 소독 `swab` · 스냅 `snap` · 흡인 `syringe_pull` · 피부 소독 `swab` · 천자 drop · 주입 `syringe_push` · 마킹/판독 tap · 완료/폐기물/성적표.
  - `iv-sim-proto.js`(06 정맥 수액): 카트 · 스파이크 `snap` · 클램프/라벨 tap · 프라이밍 `drip` · 지혈대 `snap` · 소독 `swab` · 천자 drop · 지혈대 해제 `snap` · 연결/드레싱 drop · 방울 낙하 `drip` · 조절 탭 · 완료/폐기물/성적표.
- **표준 훅 규칙(공통)**: `addErr` → `fx('deduct')` · `completeStep` → `fx('ok')` · `updateCountdownUI` 숫자 변경 시 1회 → `fx('countdown')` · `finish()`(성적표) → `fx('fanfare')` · `hygStart`(gel→`hyg_pump` / soap→`tap`) · 손위생 문지름 단계 완료 → `fx('hyg_scrub')` · `finishHyg` → `fx('ok')` · 물품 담기/빼기 → `fx('pick')`/`fx('tap')` · 트레이 도구 선택 → `fx('tap')` · 폐기물 분리배출 성공 → `fx('waste')`.
- **07~30번 황금 모듈 제작 규칙(동일 API만 호출하면 즉시 동작)**:
  1. 모듈 상단에 래퍼 2개를 둔다 — `function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }` · `function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }`.
  2. `rootHTML()`의 상단 바 `.hudright`에서 기록지(`*-chartbtn`) 버튼 문자열 바로 앞에 `sfxBtn() +` 를 넣는다(모듈 CSS 수정 불필요 — 버튼 스타일은 `ns-sfx.js`가 주입).
  3. 사용자 조작에 맞춰 `fx('preset')`만 호출한다(임의 효과음 추가 금지, 위 22종 프리셋 재사용). 감점·단계 완료·카운트다운·성적표·손위생·폐기물·소독은 위 `표준 훅 규칙`을 그대로 따른다. `try/catch`는 `fx` 래퍼 안에 있으므로 모듈 쪽에서는 `fx(...)` 한 줄만 쓰면 된다.
  4. `NS_SFX.play` 호출은 음소거 상태여도 `NS_SFX.stats().calls` 호출 카운터와 `document` `'ns-sfx'` 이벤트에 기록된다(테스트 스파이용).
- **검증**: `tests/rnloom_v2111_sfx.py` — 정적(`ns-sfx.js` 문법·로드 순서·전 모듈 연동·22종 프리셋·버전 `2.11.1` 통일·`SIM_MAINT.on=true` 유지) + 로컬 런타임(01~06 각각 마운트·음소거 버튼 대비 ≥7:1·토글 `localStorage` 공유·`NS_SFX.play()` 예외/콘솔 에러 0·핵심 효과음 실제 사용자 동작 호출 스파이: 01 `beep_temp`·`korotkoff`, 02 `pour`·`pill`, 03 `snap`, 06 `snap`·`drip` 등·GSA 844×390 다크 상단 바 겹침 0) + **5/11 호흡수 관찰 토스트를 `흉곽 오르내림 관찰` 칩(top 14%) 아래(칩 높이+8px)로 내려 겹침 0**(데스크톱·GSA) + 라이브 스모크 + 3호스트 sha256 일치. 스크린샷 `browser/rnloom-v2111/`.
- **버전·캐시**: `2.11.1` 통일 — `index.html` `?v=2.11.1`·meta, `ns-sfx.js` 신규, `sw.js` `SW_VERSION='rnloom-pwa-v2.11.1-2026-12-23-sfx'`(+ `./ns-sfx.js` 앱 셸), `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po/vs-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 💎 v2.11.0 — 01번 활력징후 측정 「2D 벡터 황금 엔진」(NS_VSSIM) 제작·검수·배포
- **독립 황금 모듈**: `vs-sim-proto.js` / `vs-sim-proto.css` 신설. 모든 선택자를 `.vs-root`·`html[data-vssim]` 하위로 스코프 격리(keyframe `vs*`만 사용, 전역 충돌 0), `html[data-theme="dark"] .vs-root` 다크 보정(완료 문구 `--vs-ok #5fe3b8`·보조 `--vs-blue-dk #8ec8f5`), `@media (max-height:480px)` GSA 보정. `app.js`에서 `__simIdNow === 1`(연습 `#/s/1/sim` + OSCE 1번 케이스)일 때만 `NS_VSSIM.mount` — `render()`·`exitOsce()`·`goScenario()`에서 `unmount(false)`·`__VS2_SESSION=null`·`data-vssim` 제거, `NS_DEBUG.labJump/labInfo` 최우선 연결. `SIM_MAINT.on = true` 유지.
- **전용 일러스트(`assets/vs/`, 12종)**: `bed_axilla.webp`(팔을 들어 겨드랑이를 드러낸 반좌위 환자) · `wrist_pulse.webp`(손목 요골동맥 클로즈업) · `bed_resp.webp`(앙와위 흉곽 관찰) · `arm_bp.webp`(소매를 걷은 맨팔) · **`arm_bp_cuffed.webp`**(블루 커프를 상완에 입체적으로 감은 완성 씬 — 고무 튜브 2개가 우하단으로 빠짐) · **`arm_bp_cuff_stetho.webp`**(커프 + 은색 청진기 다이어프램이 커프 아래 팔오금 안쪽 상완동맥 위에 납작하게 밀착, 청진기 튜브는 오른쪽·아래 화면 밖으로 — 귀꽂이 없음) · `prep_tray.webp`(물품 준비 트레이) · 스프라이트 `thermo.webp` · `cuff.webp` · `stetho.webp`(7/11 소독 전 트레이 위 상태) · `bulb.webp` · `swab.webp`. 카트·손위생·폐기물함은 `assets/iv/` 재사용. 6/11 배치 완료 → `arm_bp_cuffed` · 7/11 배치 완료 → `arm_bp_cuff_stetho` · 9/11 커프 제거 → `arm_bp`로 씬이 자연스럽게 전환(작은 통짜 청진기/커프 스티커 제거).
- **11단계 임상 시퀀스(객관식 0건·직접 실습·드래그, 평가항목 1번 데이터 100% 일치)**: ①물품 준비(카트 — 필수 9개: 전자 체온계·1회용 탐침 덮개·아네로이드 혈압계·청진기·초침 시계·소독솜·손소독제·간호기록지·쟁반 / 함정 6개: 수은 체온계 포함 · 불필요 −2) ②손위생(파란 원 문지름 6단계) + 입원팔찌↔EMR(성명·등록번호·생년월일) 3항목 대조 + 측정 전 안정 확인(운동·흡연·카페인 후 15~30분 경과) + 설명(손위생 전 완료 차단 −2) ③**액와 체온(BT)** — 체온계 전원 → 소독솜으로 탐침 끝 소독 → 1회용 탐침 덮개 → 겨드랑이 중앙에 드래그 삽입 → 3초 지지 대기 → 판독 ④**요골동맥 맥박(PR)** — 검지·중지 손가락을 요골동맥에 드래그(엄지로 짚으면 −2) → 1분(압축) 측정 → 숫자판으로 분당 맥박수 입력(오입력 거부) ⑤**호흡수(RR)** — 맥박을 짚은 척하며 흉곽 오르내림 관찰(“호흡 재겠습니다” 발언 −2 · 손 떼지 않음) → 30초 관찰 ×2 입력(오입력 거부) ⑥**혈압 커프** — 소매 걷고 팔 심장 높이 → 상완동맥 촉진 → 커프를 팔오금 2~3cm 위 밴드로 드래그(옷 위·너무 아래·너무 위 거부 −2) → 여유 슬라이더(손가락 1개 구간 62~80%만 통과, 헐거움·꽉 조임 −2) ⑦**청진기 소독·배치** — 소독솜으로 귀꽂이·판 소독(미소독 −2) → 커프 아래 팔오금 안쪽 상완동맥 위로 드래그(커프 안 −2) ⑧**혈압 측정** — 조절 밸브 잠금 → 펌프 가압(수축기 추정 138 + 30 = 168 mmHg 이상 · 210 초과 −2 · 미달 개방 −2) → 조절 밸브 천천히 감압(2~3 mmHg/초 기준 · 급속 배출 −2) → **첫 코로트코프음 [수축기 포착] → 소리 소실 [이완기 포착]**(±4 mmHg 이내 스냅 · 구간을 놓치면 자동 리셋 후 재가압) ⑨**정리·편안한 체위** — 공기 완전 배출 → 커프 제거 → 체온계 전원 끄기 → 소독솜으로 청진기·체온계 재소독 → 침상 난간·의복 정돈·편안한 자세(순서 위반 차단) ⑩**비정상 수치 판단·보고** — 측정값(BT·PR·RR·BP)을 정상 범위와 비교해 이상 소견 칩(발열·저체온·빈맥·서맥·빈호흡·서호흡·고혈압·저혈압·정상)을 현재 환자 수치에 맞게 선택(오판 −2) → 이상 소견이면 “담당 간호사에게 보고”, 정상이면 “3초 관찰 확인”을 **3초 이상 누르기** ⑪**폐기물 분리**(알코올 솜·탐침 덮개→의료폐기물 전용 용기, 포장재(봉지)→일반 폐기물함, 오분리 −2) → 마무리 손위생 → 간호기록지(주호소(c.c)·측정 결과 4항목·9체크·4반응(`~을 호소함`)·`scrollTop` 보존) → 성적표(완주·다시 연습하기·확인·나가기).
- **공통 UX**: 전 단계 3초 카운트다운(`3→2→1` + `바로 다음 →` 스킵), 상단 안내 바 인라인 CTA(하단 모서리 비움), GSA `--vs-floater-b: 12px`, **토스트는 흰 무대(`.vs-frame`) 안쪽 정렬**(`right: calc(var(--vs-fl)+10px)` · `max-width: min(340px, calc(var(--vs-fw)−20px))` · bp/aftercare/observe는 우상단 상태 칩 아래 +50px〔GSA +33px〕에서 시작 · 새 토스트가 뜨면 페이드아웃 중인 이전 토스트는 즉시 제거), 트레이 아이콘 44×44 고정 박스(GSA 포함 `overflow:hidden; object-fit:contain`), 카트 타일 라이트/다크 모두 밝은 타일+짙은 네이비 글자(대비 ≥7:1), 다크 모드 [홈]/[기록지] `#e9f3fa`(대비 ≥12:1)·완료 체크 문구 ≥4.5:1, 토스트 우상단 최대 2줄, `#/s/1/sim`·`#/osce` 나가기(홈→나가기 / 뒤로가기→나가기 / 완료→성적표 [확인·나가기] / 다시 연습하기) 2초 뒤 잔여 0건.
- **OSCE 1번 랜덤 케이스**: 10개 템플릿(발열·저혈압·소아 발열·외래·임신 후기·수술 후 발열·COPD·인지저하·갑상선항진·영유아)의 환자·바이탈(BT·PR·RR·BP)을 `NS_APP_SIM.boot(1).vitals`와 100% 일치시키고, 이상 소견 판정은 OSCE `computeFlags` 기준(≥37.5℃ 발열·>100 빈맥·>20 빈호흡·≥140/90 고혈압 등)과 동일하게 계산한다.
- **검증**: `tests/rnloom_v2110_vs.py` — 정적 CSS 스코프·버전 통일 + 1024×768 데스크톱 완주(부정 감점) + 클린 100점 + 부정 12종+ + OSCE 5케이스 수치 일치·완료/다시 연습 + 나가기 데스크톱/GSA + 844×390 GSA 다크 터치(대비 자동 assert·트레이 44×44·플로터 12px) + 2·3·4·5·6·7·11·20번 라우팅 회귀 + 비관리자 SIM_MAINT. 라이브 스모크 `tests/rnloom_v2110_vs_live.py` + 3호스트 sha256 일치. 스크린샷 `browser/rnloom-v2110/`.
- **버전·캐시**: `2.11.0` 통일 — `index.html` `?v=2.11.0`·meta, `sw.js` `SW_VERSION='rnloom-pwa-v2.11.0-2026-12-23-vs-golden'`(+ vs-sim-proto 앱 셸), `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po-sim-proto.js`, `vs-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 🚨 v2.10.2 — 전 술기 정맥 수액 오연결 긴급 수정 (긴급 핫픽스)
- **증상**: 무슨 술기를 눌러도 06번 정맥 수액(`NS_IVSIM`)이 시작되는 버그. 1번·7~30번 연습(`#/s/:id/sim`)과 OSCE 목록에서 2·3·4·5·6번 외 술기를 눌러도 `#v2-root`(정맥 수액)가 떴다.
- **원인**: `iv-sim-proto.js`의 `NS_IVSIM.handles()`가 v2.5.5 프로토타입 당시 `return true;`인 채로 남아, `app.js`의 마운트 분기(`else if (... NS_IVSIM.handles())`)가 2·3·4·5번을 제외한 모든 술기에서 참이 돼 `NS_IVSIM.mount`로 떨어졌다.
- **수정**: ①`app.js` — `NS_IVSIM` 마운트 조건에 `__simIdNow === 6`을 명시(`else if (__s3dHost && !ui.exitConfirm && __simIdNow === 6 && window.NS_IVSIM && window.NS_IVSIM.handles && window.NS_IVSIM.handles() && window.NS_APP_SIM)`). ②`iv-sim-proto.js` — `handles()`가 `NS_APP_SIM.skillId() === 6`일 때만 true(예외 시 false)로 이중 방어. ③2·3·4·5·6번 외 술기(1, 7~30번)는 기존 `NS_SIM2D`(PixiJS 2D)로 정상 분기.
- **검증**: `tests/rnloom_v2102_route.py` — 로컬(127.0.0.1:8998)·라이브(`https://rnloom.pages.dev`)에서 연습 `#/s/:id/sim` + OSCE 목록 클릭 진입으로 1·2·3·4·5·6·7·11·15·20번 라우팅 전수 확인(2→`NS_POSIM` #po-root, 3→`NS_IMSIM` #im-root, 4→`NS_SCSIM` #sc-root, 5→`NS_IDSIM` #id-root, 6→`NS_IVSIM` #v2-root, 1·7·11·15·20→`NS_SIM2D` 고유 화면 · `#v2-root` 0 · `data-ivsim` 없음) + 비관리자 `SIM_MAINT.on=true` 안내 모달 + 3호스트 sha256 일치.
- **버전·캐시**: `2.10.2` 통일 — `index.html` `?v=2.10.2`·meta, `sw.js` `SW_VERSION='rnloom-pwa-v2.10.2-2026-12-23-iv-guard'`, `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 🛠️ v2.10.1 — 02번 경구투약: 각도별 완성 침상 씬 · 다크 대비 · 정제/시럽/복합 처방 전 과정 일치
- **침상·환자 일러스트 완성 씬 4종**: 분리 회전(`patient_upper.webp` 회전)을 버리고 같은 환자·병실·침대 화풍의 각도별 완성 장면 `bed_20.webp`(낮은 반좌위 20°) · `bed_45.webp`(45°) · `bed_65.webp`(65°) · `bed_85.webp`(좌위 85°)를 신설. 머리→목→어깨→몸통→골반(침대 꺾임)→허벅지→무릎→정강이→발끝이 이불 아래로 연속되고, 등받이·베개·상체·이불·다리가 한 덩어리로 연동한다. 등받이 각도는 가장 가까운 씬으로 구간 스냅(+`poBedIn` 페이드), 입 좌표는 각 씬에서 실측(`bed_20` 317,219 · `bed_45` 318,217 · `bed_65` 355,178 · `bed_85` 381,165)해 8/11·9/11 입 타겟과 구강 확인이 현재 씬의 입 위에 정확히(오차 ≤2px) 놓인다.
- **다크 모드 가독성·아이콘 규격**: ①트레이 `.tic`·카트 슬롯 `.ic`·드래그 고스트를 `position:relative; overflow:hidden` + 이미지 `position:absolute; inset:0; max-width/height:100%; object-fit:contain`으로 고정해 시럽 약병 등 세로 에셋이 글자·타일을 침범하지 못한다. ②카트 슬롯 타일은 라이트/다크 모두 흰 타일 + 진한 네이비 글자(`#0e2638` on `#f7fbff`, 대비 14.9:1)로 고정. ③다크 모드에서 `--po-ok`(밝은 민트)·`--po-blue-dk`(밝은 하늘)로 끌어올리고 완료 체크 행(`관찰·교육` 등) 텍스트·✓·카드 제목 대비 ≥8:1(측정 8.05~10.01:1), 미완료 '확인' 배지 대비도 보정.
- **처방 유형(정제/시럽/복합) 전 과정 100% 일치 + 직접 확인해 챙기기**: 1/11 상단 처방 배지(`처방 · 정제/시럽/복합`)와 처방 확인 카드(`rxcard`: 약명·제형·용량·경로·시간)를 표시하고, **물품 보관함에는 정제 PTP(처방약+다른 약 함정)·시럽 약병 2종(처방약+다른 시럽 함정)·약컵(정제용)·시럽 계량컵을 항상 함께** 배치한다. 학생이 처방을 읽고 맞는 약·도구만 담으며, 오제형(시럽 처방에 PTP·약컵 / 정제 처방에 시럽 약병·시럽컵) 선택은 `−2점` + "처방은 시럽이에요 — 처방에 맞는 약을 챙기세요" / "처방은 정제예요 — 처방에 맞는 약을 챙기세요", 다른 약 선택은 "처방 약과 다른 약이에요"로 차단하고 카트에 담지 않는다. 필수 물품은 정제 단일 8개·시럽 단일 8개·복합 10개. 3/11~11/11(정제 PTP·약컵, 시럽 흔들기·메니스커스, 재확인, 8/11 컵 구성·복용 순서, 11/11 분리배출 도구·기록지 9체크·성적표 단계명)이 처방 제형에 100% 분기하며, 정제 `2정` 처방(OSCE 루틴)은 정제 2정으로 표시·이동한다.
- **연습 모드 처방 유형 선택**: `#/s/2/sim`의 처방 확인 카드에서 `연습 처방 [정제][시럽][복합]`을 눌러 두 과정을 모두 체험(상단 처방 배지를 눌러 순환도 가능). OSCE 2번은 `rxFields(약명·용량)`에서 자동 판별된 처방 유형 그대로(전환 버튼 없음) 10개 랜덤 케이스 + 시나리오 패치(아목시실린 250mg 등) 전수 일치.
- **폴리시 2건**: ①8/11 빠른 연속 조작 시 토스트를 우측 상단으로 옮기고 **최대 2줄**로 제한해 환자 얼굴을 가리지 않음(9/11 좌측 상단, 6·7·10/11 상단 여백). ②8/11 컵 하단 라벨을 17px·흰 테두리·공통 기준선(하단 여백 18.8 무대 px = GSA 8.5px)으로 키우고 `약컵(1정)`로 줄여 844×390에서도 겹치지 않게 정리.
- **검증**: `tests/rnloom_v2101_po.py` — 정적(스코프·버전·씬·에셋) + 1024×768 데스크톱 복합 88점 완주(함정·손 접촉·체위·오분리 감점) + 오제형 부정 케이스(시럽 처방에 정제 −2 / 정제 처방에 시럽 −2 / 다른 약 −2 / 재선택 중복 0) + 시럽 단일·정제 단일 클린 100점 완주 + 침상 4씬 스냅·입 좌표 ≤2px 스윕 + 부정 스위트 + 844×390 GSA 다크 터치(대비·아이콘 박스·컵 라벨·3가지 처방 유형 100점 완주) + 나가기(데스크톱·GSA·OSCE 2번) + 06/05/04/03 회귀 + 비관리자 SIM_MAINT — 결과 `tests/rnloom_v2101_po_result.json`, 스크린샷 `browser/rnloom-v2101/`.
- **버전·캐시**: `2.10.1` 통일 — `index.html` `?v=2.10.1`·meta, `sw.js` `SW_VERSION='rnloom-pwa-v2.10.1-2026-12-23-po-polish'`, `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`, `iv/im/sc/id/po-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 💎 v2.10.0 — 02번 경구투약 「2D 벡터 황금 엔진」(NS_POSIM) + 04·03 약물 흡입 토스트 겹침 폴리시
- **독립 황금 모듈**: `po-sim-proto.js` / `po-sim-proto.css` 신설. 모든 선택자를 `.po-root`·`html[data-posim]` 하위로 스코프 격리(전역 충돌 0, keyframe `po*` 접두), `html[data-theme="dark"] .po-root` 다크 보정, `@media (max-height:480px)` GSA 보정. `app.js`에서 `skillId===2`(연습 `#/s/2/sim` + OSCE 2번 케이스)일 때 `NS_POSIM.mount`, 이탈/종료(`exitOsce`·`goScenario`·`render`) 시 완전 정리(`unmount(false)`·`__PO2_SESSION=null`·`data-posim` 제거). `SIM_MAINT.on = true` 유지.
- **처방 유형 자동 판별**: 연습 모드(평가항목 2번 시나리오 — 65세 여성 이OO/김OO, Amlodipine 5mg 1정 + 코프시럽 5.0 mL)는 정제+시럽 복합. OSCE 2번 10개 랜덤 케이스는 `rxFields(약명·용량)`에서 **정제 단일 / 시럽 단일 / 복합**을 판별해 `Amlodipine` 등 처방에 없는 약을 지어내지 않는다(시럽 단일 케이스는 3/11 '정제 해당 없음' → [시럽 계량으로 →], 정제 단일은 4/11 '시럽 해당 없음' → [재확인으로 →], 컵·폐기물·기록 문구도 처방에 맞춰 분기 — 11단계 골격 유지).
- **전용 일러스트(`assets/po/`, 13종)**: `prep_tray.webp`(스텐 트레이) · `ptp_blister.webp`(PTP 약포지·정제) · `tablet.webp` · `med_cup.webp`(약컵) · `water_cup.webp` · `syrup_bottle.webp`(시럽 병) · `syrup_cup.webp`(눈금 시럽컵) · `med_pouch.webp`(약포지) · `tissue.webp` · `bed_side.webp`(반좌위 침상 측면) · `patient_upper.webp`(상체 — 등받이 각도에 따라 실시간 회전) · `mouth_check.webp`(구강 확인 인셋) · `waste_po.webp`(일반 폐기물함·의료폐기물 전용 용기). 공용 카트·손위생은 `assets/iv/` 재사용.
- **11단계 임상 시퀀스(객관식 0건·직접 드래그)**: ①물품 준비(카트 — 필수 8개·함정 6개·불필요 −2) ②손위생(파란 원 문지름·6단계) → 5 Rights 5항목 + 입원팔찌↔EMR(성명·등록번호·생년월일) 대조 + 설명(손위생 전 완료 차단 −2) ③**정제 준비** — PTP 육안 점검(유통기한·포장) → 약컵을 직접 끌어 PTP로 옮기기(정제 손 터치 −2) ④**액상 시럽 계량** — 시럽 병 3회 흔들기(탭·좌우 드래그) → 라벨 위로 → 손잡이를 위로 끌어 **눈높이 메니스커스 5.0 mL**(±0.25 밖 과다·부족은 거부·초기화) ⑤투약 직전 재확인(약·용량·침상/이름 3항목) ⑥**체위·연하 사정** — 등받이 손잡이를 위로 끌어 **반좌위 45~90°**(45° 미만 완료 시도 −2·상한 90° 클램프) + 오심·연하곤란·구강 점막 3항목 ⑦대상자 곁 손위생(물과 비누)·투약 설명(효능·부작용·주의 — 손위생 전 차단 −2) ⑧**투약 실행** — 물 한 모금 → 정제 1정 → 시럽 → 물 한 모금 더, 각 컵을 대상자 입 타겟으로 드래그(순서 위반·입 밖 드롭 차단, 입 좌표는 각도 따라 실시간 이동) ⑨구강 확인(입 벌림 인셋)·티슈로 입가 닦기·등받이 15~35° 편안한 체위 ⑩관찰·교육(부작용·낙상·흡인 3항목 + [불편감 확인] **3초 이상 누르기**) ⑪폐기물 분리(약포지·PTP→일반 폐기물함, 일회용 투약컵→의료폐기물 전용 용기, 오분리 −2)·마무리 손위생·간호기록지(9체크·4반응·주호소(c.c)·`~을 호소함`·`scrollTop` 보존)·성적표(다시 연습하기 / 확인 · 나가기).
- **공통 UX**: 전 단계 3초 카운트다운(`3→2→1` + `바로 다음 →` 스킵), 상단 안내 바 인라인 CTA(하단 모서리 비움), GSA `--po-floater-b: 12px`, 다크 모드 [홈]/[기록지] 아이콘 `#e9f3fa`(대비 ≥12:1), `#/osce`·`#/s/2/sim` 나가기(홈→나가기 / 뒤로가기→나가기 / 완료→확인·나가기) 2초 뒤 잔여 0건, 터치 지연 합성 click 차단, 좌우 추적 침상 각도 트랙(데스크톱 우측면·GSA 좌측면, aftercare에서는 우측면) · 손 접촉·계량·체위·폐기물 감점은 1회만 반영(중복 감점 없음).
- **04·03 폴리시**: ①04번 4/11(`insulin` draw·bubble)·03번 2/11(`prepare` draw·bubble)에서 초록 토스트가 3줄 쌓이며 우측 `약물 흡입` 카드 왼쪽 끝을 가리던 문제 → SC/IM `paintOverlay`가 현재 서브스텝을 `data-sub`로 노출, 해당 서브스텝에서 토스트를 **좌측 상단 정렬·폭 `min(46%, 340px)`**로 옮기고 **최대 2줄**로 제한해 카드와 겹침 0(데스크톱·GSA 터치 모두 검증).
- **검증**: `tests/rnloom_v2100_po.py` (정적 CSS 스코프·버전 통일 + 1024×768 데스크톱 90점 완주·클린 100점 + 부정 12종(불필요 물품·손위생 누락·5 Rights 미완료·정제 손 접촉·시럽 과다/부족·체위 미조정·순서 위반·입 밖 드롭·3초 미달·폐기물 오분리·기록 누락) + 나가기 데스크톱/GSA(`#/s/2/sim`·`#/osce` 2번) + 844×390 GSA 다크 터치 완주·클린 + `scrollTop` 보존 + 04·03 토스트 겹침 해소 + 06/05/04/03/OSCE 회귀 + 비관리자 SIM_MAINT) — 결과 `tests/rnloom_v2100_po_result.json`, 스크린샷 `browser/rnloom-v2100/`.
- **버전·캐시**: `2.10.0` 통일 — `index.html` `?v=2.10.0`·meta, `sw.js` `SW_VERSION='rnloom-pwa-v2.10.0-2026-12-23-po-golden'`(+ po-sim-proto 앱 셸), `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`(`NS_APP.version`), `iv/im/sc/id/po-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`. `scripts/jobs_collector.py`·`.github/workflows/jobs-cron.yml`·`jobs-data.json`·`audio-manifest.json` 원격 최신본 보존.

## 2026-12-23 💎 v2.9.0 — 05번 피내주사(AST 피부반응검사) 「2D 벡터 황금 엔진」(NS_IDSIM) + 04·05·03 주입/삽입 실기기 피드백 반영
- **독립 황금 모듈**: `id-sim-proto.js` / `id-sim-proto.css` 신설. 모든 선택자를 `.id-root`·`html[data-idsim]` 하위로 스코프 격리(전역 충돌 0, keyframe `id*` 접두), `html[data-theme="dark"] .id-root` 다크 보정, `@media (max-height:480px)` GSA 보정. `app.js`에서 `skillId===5`(연습 `#/s/5/sim` + OSCE 5번 케이스)일 때 `NS_IDSIM.mount`, 이탈/종료(`exitOsce`·`goScenario`·`render`) 시 완전 정리(`unmount(false)`·`__ID2_SESSION=null`·`data-idsim` 제거). `SIM_MAINT.on = true` 유지.
- **전용 일러스트(`assets/id/`, 12종)**: `forearm_scene.webp`(전완 안쪽 — 정맥류·털·혈관·흉터·안전 부위) · `forearm_field.webp` · `inset_id_layers.webp`(얇은 진피층 강조 단면: 표피→진피→피하조직→근육층) · `prep_id_scene.webp` · `syringe_id.webp`(1mL 튜버쿨린) · `plunger_id.webp` · `ast_vial.webp` · `ast_ampoule.webp` · `pen.webp` · `ruler.webp`(판독용 자 mm) · `bleb.webp`(수포) · `reaction.webp`(팽진 9.9mm·발적 26.0mm). 공용 카트·손위생·폐기물함·검지는 `assets/iv/` 재사용.
- **11단계 임상 시퀀스**: ①물품 준비(카트 10개·불필요 −2) ②손위생(파란 원 문지름)·입원팔찌↔EMR 3항목 대조·설명 ③AST 약물 준비 — 5 Rights → 시약 바이알·생리식염수 앰플 육안 점검 → **앰플 목 소독솜 소독 → 거즈 감싸 꺾기(스냅) → 필터 니들(5μm, 유리 파편 여과) 장착 → 주사기를 직접 끌어 앰플 입구에 꽂기(꽂힌 상태에서만 흡입 가능) → 피스톤 당겨 0.1 mL 정확히 흡입 → 일반 주사바늘(ID) 교체 → 기포 3회 제거** ④주사 부위 선정(전완 내측 중앙부 — 정맥류·털·혈관·흉터 −2씩) ⑤피부 소독(소독솜 `armed` 게이트·32칸 2회·3초 자연 건조) ⑥왼손 검지로 피부 팽팽히 당겨 0.8초 유지 ⑦**5~15° 피내 천자** — 좌상단 `옆에서 본 모습` 실시간 단면 인셋(표피/진피 ✓/피하조직 ⚠/근육층 ⚠, 사면 ↑ 위) + 패드 `↕ 각도 · → 깊이`, 15° 초과 피하 침범 −3점, 3~5mm 진피 도달 확정 ⑧**0.1 mL 천천히 주입 → 3~6mm 창백한 수포(bleb) 실시간 생성**(흡인 생략) ⑨발침(수포 누르면 −2점)·볼펜으로 수포 둘레 마킹·시각/약물명 기재 ⑩**15분 후 판독** — 판독용 자(mm) 캘리퍼로 팽진 9.9mm·발적 26.0mm 측정→양성(팽진 ≥10mm 또는 발적 ≥15mm)→의사 보고·투약 보류 ⑪폐기물 분리(바늘→손상성, 소독솜→의료폐기물, 오분리 −2)·마무리 손위생·간호기록지(9항목·`scrollTop` 보존)·성적표.
- **실기기 피드백 반영(04·05·03)**: ①04번 9/11·05번 8/11 주입 — 조작 핸들이 **천자 확정 각도(θ)로 회전한 주사기 위 실제 플런저 T자 손잡이를 1:1 추적**(기하학 변환, 오차 ≤0.2px)하고 드래그는 **주사기 축 방향 내적(dot product)**으로 환산. 저용량 시각 스트로크 확대(04: 1U=7px, 8U=56px / 05: 0.1mL=50px)로 피스톤·약액 수위가 0→50→100% 분명히 내려감. ②**04번 바이알**: 고무마개 소독 후 주사기를 끌어 꽂은(거꾸로 든 바이알+바늘 위) 상태에서만 8 U 흡입. ③**05번·03번 앰플**: 소독 → 거즈 스냅 → 필터 니들(유리 파편 여과 배지) → 앰플 입구 삽입(꽂힘 게이트) → 흡입 → 일반 주사바늘 교체 → 기포 제거.
- **검증**: `tests/rnloom_v290_id.py` **306/306** (정적 CSS 스코프 + 1024×768 데스크톱 87점 완주·클린 100점 + 부정 12종 + 나가기 데스크톱/GSA + 844×390 GSA 다크 터치 완주·클린 + 06/04/03/OSCE 회귀 + 비관리자 SIM_MAINT) · `tests/rnloom_v290_steering.py` **111/111** (04번 45°/65°/90°·GSA 65°, 05번 8°/12°/15°·GSA 15° 좌표 오차 ≤4px·모션·축 드래그 + 바이알/앰플 삽입 흐름 — 스크린샷 `browser/rnloom-v290/steer_*.png`) · 버전 2.9.0 통일 · `sw.js` `rnloom-pwa-v2.9.0-2026-12-23-id-golden` · 원격 전용(`jobs-data.json`·`jobs-cron.yml`·`audio-manifest.json`·`.gitkeep`) 보존.
- **버전·캐시**: `2.9.0` 통일 — `index.html` `?v=2.9.0`·meta, `sw.js` `SW_VERSION='rnloom-pwa-v2.9.0-2026-12-23-id-golden'`(+ id-sim-proto 앱 셸), `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`(`NS_APP.version`), `iv/im/sc/id-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`, `scripts/jobs_collector.py`.

## 2026-12-23 🛠️ v2.8.1 — 계산기 공식 줄바꿈 · 차팅 표현 개선(c.c 헤더·~을 호소함·약물 오더 완성) · 본명 노출 제거
- **계산기 공식 가독성(`nurse.js`·`app.js`·`styles.css`)**: 수액 속도 계산 · mL/hr→gtt/min 변환 · 소아 체중별 용량 · 홈 퀵 도구 수액 속도 계산기의 공식을 `·` 한 줄 나열에서 항목별 줄바꿈으로 분리(`ncalc-formula-row`)하고 라벨(`mL/hr`, `gtt/min`, `1일 총용량`…) 강조·행간·라운드 박스(라이트/다크) 적용. 계산 로직·숫자·기존 기능은 변경 없음.
- **차팅 연습 표현 개선(`charting-data.js`·`charting.js`·`styles.css`)**: ① 간호기록 본문의 `c/o`를 자연스러운 병원 전산 말투 `~을 호소함`으로 정리(약어 사전 정의는 유지, 빠른 삽입에 `호소함` 추가) ② 간호기록지 헤더에 `주호소(c.c)` 항목 추가(쓰기 15케이스 + 읽기 18세트) ③ 주진단명에 이미 적힌 `r/o pneumonia`·`r/o 급성 신손상` 중복 표기 제거 ④ 투약 오더·모범답안·예시를 `acetaminophen 1T 650mg PO PRN`, `chlorpheniramine 1A 4mg IV stat`, `nifedipine 1C 10mg PO stat`, `furosemide 1A 20mg IV stat`, `metoclopramide 1A 10mg IV stat`, `haloperidol 1A 0.5mg IM stat`처럼 제형·수량·투여 간격까지 완성. 약어 학습 항목(ABBREV)에 `T`·`C`·`A` 추가.
- **본명 노출 제거**: 차팅 읽기 세트 담당간호사(18곳)·작성 서명 기본값(4곳)에 박혀 있던 개인 본명을 `김간호`(서명 `RN 김간호`)로, 예시 환자명 5곳을 `김OO`로 교체하고 서명 placeholder를 `예: 홍길동 RN`으로 정리. 문서의 개인 이메일·저장소 주소 표기도 제거. (기능상 필수인 GitHub Pages 호스트 URL 허용목록과 관리자 판별 상수만 유지)
- **버전·캐시**: `2.8.1` 통일 — `index.html` `?v=2.8.1`·meta, `sw.js` `SW_VERSION='rnloom-pwa-v2.8.1-2026-12-23-calc-charting'`, `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`(`NS_APP.version`), `iv/im/sc-sim-proto.js`, `sim-v240/v252-data.js`, `scripts/jobs_collector.py`.
- **검증**: `tests/rnloom_v281_calc_chart.py`(계산기 공식 줄바꿈·라이트/다크×PC/모바일 세로·가로 실렌더 + 차팅 c.c·~을 호소함·약물 오더·본명 미노출·읽기/쓰기 화면) + 라이브 3호스트 sha256 일치 + 라이브 스크린샷 `browser/rnloom-v281/`.

## 2026-12-23 💎 v2.8.0 — 04번 피하주사(간이 혈당측정 포함) 「2D 벡터 황금 엔진」(NS_SCSIM) 단독 제작 + 03번 폴리시 2곳
- **독립 황금 모듈**: `sc-sim-proto.js` / `sc-sim-proto.css` 신설. 모든 선택자를 `.sc-root`·`html[data-scsim]` 하위로 스코프 격리(전역 충돌 0, keyframe `sc*` 접두), `html[data-scsim]`은 마운트 중에만 존재. `app.js`에서 `skillId === 4`(연습 `#/s/4/sim` + OSCE 4번 케이스)이면 `NS_SCSIM.mount(host, NS_APP_SIM)` — 06번 `NS_IVSIM`·03번 `NS_IMSIM` 그대로.
- **전용 일러스트(`assets/sc/`)**: `finger_scene.webp`(손가락 끝 **측면 살** 천자·채혈 씬 — 손톱 아님) · `abdomen_scene.webp`(복부 윤번 부위 선정) · `abdomen_field.webp`(주사 부위 피부 클로즈업) · `prep_sc_scene.webp`(인슐린 바이알 처치대) · `inset_sc_layers.webp`(표피·진피·두꺼운 피하조직(노란 지방)·근육층 단면) · 투명 파츠 `glucometer.webp` · `lancet.webp` · `insulin_vial.webp` · `syringe_sc.webp`(반투명 배럴) · `plunger_sc.webp`. 손위생·카트·폐기물함·검지는 `assets/iv/` 재사용.
- **11단계 임상 시퀀스**: ①물품 준비(카트) ②손위생(파란 원 문지름)·입원팔찌↔EMR 대조·설명 → 소독솜 게이트 손가락 끝 측면 살 32칸 소독·3초 자연 건조 ③간이 혈당 측정 — 란셋 꾹 눌러(0.3초) 천자 → 혈액 방울 → 혈당측정기(검사지 끝) 직접 끌어 묻히기 → 실시간 카운트 → `248 mg/dL` ④R-I Scale 확인(201–250 → 8 U)·5 Rights → 알코올 솜 게이트 바이알 고무마개 소독 → 피스톤 직접 드래그로 **8 U** 정확히 흡입(기포 3회 탭 제거) ⑤복부 윤번 부위 선정 — 배꼽 반경 5cm 이내 −4점, 전 주사 부위 −2점, 우하복부 안전 부위 선택 ⑥피부 소독(소독솜 미선택 0% 차단·32칸 2회)·3초 자연 건조 ⑦왼손으로 피부 집어 올리기 0.8초 유지 ⑧좌상단 실시간 단면 인셋 + 패드 ↕각도(45~90°)·→깊이(피하조직) → 손을 떼면 확정 — 45° 미만 −3점·근육층 침범 −3점 ⑨약물 천천히 주입(인슐린 피하주사는 **흡인 생략**) 0→100% + 3초 흡수 대기 ⑩거즈/소독솜 게이트 발침 → 1.2초 부드러운 압박(문지르면 인슐린 흡수 변동 경고 −2점) ⑪폐기물 분리(채혈침·바늘→손상성, 검사지·소독솜·거즈→의료폐기물) → 마무리 손위생 → 간호기록지(`scrollTop` 보존) → 성적표(`다시 연습하기` / `확인 · 나가기`).
- **공통 UX**: 전 단계 3초 카운트다운(`3→2→1` + `바로 다음 →` 스킵), 상단 안내 바 인라인 CTA(하단 모서리 비움), GSA `--sc-floater-b: 12px`, 다크 모드 [홈]/[기록지] 아이콘 `#e9f3fa`(대비 ≥12:1), `#/osce`·`#/s/4/sim` 나가기(홈→나가기 / 뒤로가기→나가기 / 완료→확인·나가기) 2초 뒤 잔여 0건, 터치 지연 합성 click 차단.
- **03번 폴리시 2곳**: ①4/11 주사 부위 선정 — V 삼각형 완성 토스트가 뒤쪽 어두운 안내 배지와 겹치던 것 → 장면 힌트 배지 숨김(`.im-root[data-step="site"] .im-hint`) ②8/11 흡인 확인 — `0.40 mL 당김`이 두 줄로 깨지던 것 → `.im-stepcard .v span` 인라인 보정 + `white-space: nowrap` + 카드 최소 너비 200px로 한 줄 표시.
- **검증**: `tests/rnloom_v280_sc.py` **266/266** (정적 CSS 스코프 + 1024×768 데스크톱 + 844×390 GSA 다크 터치 완주 100점 + 부정 9종 + 나가기 데스크톱/터치 + 기록지 `scrollTop` 보존 + 03번 2곳 수정 + 06번·홈·OSCE 회귀). 라이브 3호스트 sha256 일치.
- **버전·캐시**: `index.html` `?v=2.8.0`·meta 2.8.0, `sw.js` `SW_VERSION='rnloom-pwa-v2.8.0-2026-12-23-sc-golden'`(+ sc-sim-proto 앱 셸), `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `app.js`(`NS_APP.version`), `iv-sim-proto.js`, `im-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`, `scripts/jobs_collector.py` 모두 2.8.1 통일. `SIM_MAINT.on = true` 유지.

## 2026-12-22 💎 v2.7.0 — 03번 근육주사 「2D 벡터 황금 엔진」(NS_IMSIM) 단독 제작
- **독립 황금 모듈**: `im-sim-proto.js` / `im-sim-proto.css` 신설. 모든 선택자를 `.im-root`·`html[data-imsim]` 하위로 스코프 격리(전역 충돌 0), `html[data-imsim]`은 마운트 중에만 존재. `app.js`에서 `skillId === 3`(연습 `#/s/3/sim` + OSCE 3번 케이스)이면 `NS_IMSIM.mount(host, NS_APP_SIM)` — 06번은 기존 `NS_IVSIM` 그대로.
- **전용 일러스트(`assets/im/`)**: `prep_scene.webp`(앰플·바이알·주사기 처치대) · `site_scene.webp`(측위 환자 둔부 창) · `site_zoom.webp`(V자 부위 선정 확대) · `field_scene.webp`(주사 부위 피부 클로즈업) · `inset_layers.webp`(표피·진피·피하·혈관·근육층 단면) · 투명 파츠 `syringe_im.webp`(반투명 배럴) · `plunger_im.webp` · `ampoule_im.webp`. 손위생·카트·폐기물함은 `assets/iv/` 재사용.
- **11단계 임상 시퀀스**: ①물품 준비(카트) ②투약 준비(앰플 육안 점검 → 알코올 솜 게이트 앰플 목 소독 → 피스톤 직접 드래그로 2.0 mL 정확히 흡입 → 기포 3회 탭 제거) ③손위생(파란 원 안 문지름만 인정)·입원팔찌↔EMR 대조·설명 ④주사 부위 선정(V자 방법: 대전자·전상장골극·장골능 3기준점 → V 삼각형 안전 부위, 좌골신경·내측 위험 클릭 시 −4점) ⑤피부 소독·자연 건조(소독솜 미선택 0% 차단 + 트레이 펄스 → 32칸 2회씩 → 3초 자연 건조) ⑥피부 고정(0.8초 유지 게이지) ⑦90° 근육 천자(좌상단 '옆에서 본 모습' 실시간 단면 인셋, 패드 ↕각도 85~95° 권장·45°는 피하층 차단 −3점, →밀기) ⑧흡인 확인(피스톤 ↑뒤로 드래그 → 혈액 역류 없음) ⑨약물 천천히 주입(피스톤 ↓ 드래그, 1.4 mL/s 초과 시 통증 경고 −2점, 0→100%) ⑩발침·거즈 지혈(거즈/소독솜 미선택 차단 → 주사기 ↑ 드래그 발침 → 1.2초 가볍게 압박, 문지르면 −2점) ⑪폐기물 분리(바늘 → 손상성, 뚜껑 재씌우지 않기) → 마무리 손위생 → 간호기록지(체크 9 · `scrollTop` 보존) → 성적표(확인 · 나가기 / 다시 연습하기).
- **공통 UX**: 전 단계 3초 카운트다운(`3→2→1` + `바로 다음 →` 스킵), 상단 안내 바 인라인 CTA(하단 모서리 비움), GSA `--im-floater-b: 12px`, 다크 모드 [홈]/[기록지] 아이콘 `#e9f3fa`(대비 ≥12:1), `#/osce`·`#/s/3/sim` 나가기(홈→나가기 / 뒤로가기→나가기 / 완료→확인·나가기) 2초 뒤 잔여 0건, 터치 지연 합성 click 차단.
- **검증**: `tests/rnloom_v270_im.py` **218/218** (정적 CSS 스코프 + 1024×768 데스크톱 100점 완주 + 844×390 GSA 다크 터치 100점 완주 + 부정 8종 + `#/osce`·`#/s/3/sim` 나가기 데스크톱/터치 + 기록지 `scrollTop` 보존 + 06번·홈·OSCE 회귀). 라이브 3호스트 sha256 일치.
- **버전·캐시**: `index.html` `?v=2.7.0`·meta 2.7.0, `sw.js` `SW_VERSION='rnloom-pwa-v2.7.0-2026-12-22-im-golden'`(+ im-sim-proto 앱 셸), `pwa.js`, `manifest.webmanifest`, `site-footer.js`, `brand-links.js`, `auth.js`, `app.js`(`NS_APP.version`), `iv-sim-proto.js`, `sim-pixi.js`, `sim-v240/250/252-data.js`, `functions/api/jobs.js`, `scripts/jobs_collector.py` 모두 2.7.0 통일. `SIM_MAINT.on = true` 유지.

## 2026-12-22 🛠️ v2.6.5 — 06번 마지막 3가지 폴리시 + 전반 페이싱(3초 카운트다운 · 직접 실습 3동작 · 임상 세부 확인)
- **클램프 정렬**: `clamp_vec.webp`를 수액 줄 곡선 방향(위→아래 오른쪽, `\`)에 정확히 맞춰 SVG 회전각을 음수로 보정 — 2/11 중심 `(326.1,497)`·`-7.5°`·`28×84`, 10/11 중심 `(277.5,483)`·`-7.0°`·`28×84`(줄 중심선 편차 ≤3px). 롤러 손잡이(`#v2-knob`)도 같은 범위로 이동, 10/11 클램프 드래그 매핑을 새 클램프 세로 범위에 맞추고 목표(20~22 gtt/min) 부근 마그넷 스냅(18~24→21).
- **4/11 지혈대 미선택 차단**: 트레이에서 지혈대를 먼저 선택(`armed==='tourniquet'`)하지 않으면 무대 탭/드래그로 결찰되지 않음 — `"먼저 오른쪽에서 지혈대를 선택하세요"` 토스트 + 트레이 지혈대 버튼 강조 펄스(`v2Nudge`). 선택 후 무대 탭 결찰·트레이에서 팔로 드래그(`dropAt`) 모두 정상.
- **8/11 직접 실습 3동작(상단 버튼 제거)**: `지혈대 풀기`/`카테터 전진`/`바늘 빼기` CTA 버튼·`data-act=v2-th-*` 완전 제거. ① 파란 지혈대의 **흰색 버클**을 직접 탭(또는 16px 이상 바깥으로 당김) → 해제(풀기 전 허브를 밀면 기존과 동일하게 혈종 경고 −2점) ② **파란 카테터 허브(날개)**를 오른쪽으로 **100px** 드래그 → 카테터 본체가 정맥 점선 방향으로 실시간 전진(진행률 카드 %, 실제 본체 이동) ③ **뒤쪽 탐침(스타일렛) 마개**를 왼쪽으로 **100px** 드래그 → 탐침이 빠져나오며 `noStylet`(파란 허브+맑은 튜브) 전환. 각 동작은 0.9초 확인 잠금, 체크 칩 3개는 진행 상태 유지 + 현재 항목 `.now` 강조, 무대 위 버클/허브/탐침 가이드 펄스. 마우스·터치(`touch-action:none`) 모두 동작.
- **3초 카운트다운 전환(전 단계 공통)**: 단계 완료 시 바로 넘기지 않고 안내 바에 `✓ … — 다음 단계까지 3…2…1초…` + 진행 바 + 우측 **`바로 다음 →`** 스킵 버튼을 표시한 뒤 자동 전환. 11/11 기록지 제출은 성적표로 바로 이동. 소단계(2/11 육안점검→라벨→스파이크→프라이밍, 8/11 3동작) 사이는 0.8~0.9초 확인 잠금.
- **2/11 수액 준비 보강**: 라벨 부착 전 **수액백 유통기한·혼탁/부유물 육안 점검**(탭 확인 타겟) 추가. 점적통 채우기 `0.42→0.26/s`, 프라이밍 `2.2→4.5초`로 천천히 차오르고 줄로 내려가는 감각.
- **5/11 피부 소독**: 브러시 반경 `19→13px`, 칸당 **2회 문지름(0.3초 간격)** 이어야 완전 소독(1회 옅은 파랑→2회 진한 파랑) — 한 번 쓱 그으면 끝나지 않음. 소독 완료 후 **자연 건조 3초 카운트다운**(카드 `3초 건조`·안내 바) 동안 무대를 만지면 `"아직 자연 건조 중이에요"` 안내.
- **6/11 피부 고정**: 정맥 아래를 누른 채 **0.8초 유지**(유지 게이지 `#v2-holdtag`) 뒤 놓아야 고정 · 일찍 놓으면 안내.
- **7/11 정맥 천자**: 패드 민감도 완화(각도 `0.35→0.46h/55°`, 깊이 `0.30→0.42w/150`)로 각도·삽입을 더 세밀하게.
- **9/11 드레싱 밀착**: `0.24→0.55 × frameW`(2.3배) — 여러 번 쓸어야 기포가 하나씩 사라지며 100%.
- **10/11 점적 속도 조절**: 목표 부근 마그넷 스냅 + **2.5초 안정화 유지**(카드에 남은 시간 표시) 후 확정, `속도 적용` 버튼 제거. 부위 확인 문구를 `발적·부종·통증(침윤) 확인`으로.
- **검증**: `tests/rnloom_v265_polish.py` **144/144**(데스크톱 1024×768 + GSA 844×390 터치), 완주 `tmp/v265/walk_test.py` **50/50 × 2**, `rnloom_v264_osce_exit.py`(버전 허용만 2.6.5로 확장, lib264→lib265 래퍼) **320/0**, 회귀 `rnloom_v263_cta_position` **142/142** · `layout` **590/590**, 라이브 3호스트 sha256 일치.
- **버전·캐시**: `index.html` `?v=2.6.5`(74곳)·meta 2.6.5, `sw.js` `SW_VERSION='rnloom-pwa-v2.6.5-2026-12-22-pacing-practice'`, `pwa.js` `sw.js?v=2.6.5`, `manifest.webmanifest` 2.6.5, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`iv-sim-proto.js`·`sim-pixi.js`·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py` 모두 2.6.5 통일. `SIM_MAINT.on = true` 유지.

## 2026-12-22 🛠️ v2.6.4 — 긴급: `#/osce`(OSCE 모의시험) 경로 `확인·나가기` / `[홈]→나가기` / 뒤로가기→나가기 / 성적표 `확인·나가기` 시 `06번` 즉시 재시작 버그 수정
- **원인**: `iv-sim-proto.js`의 `exitToHome()`이 OSCE(`br.isOsce()`)일 때 `br.exit()` → `app.js`의 `NS_APP_SIM.exit()`가 `requestExit('osce', {})`를 불러 앱 이탈 확인 모달을 띄우고 `render()`를 실행. 그런데 `osce.stage`가 아직 `'sim'`이라 `render()`가 `NS_IVSIM.mount()`를 즉시 다시 호출해 **06번이 1/11 · 100점 · 00:00으로 재시작**되고, 기존 `#exit-modal`은 `#v2-root`(z-index 900) 뒤에 가려졌다. (v2.6.2/2.6.3 테스트는 전부 `#/s/6/sim` 연습 모드만 돌려 `#/osce` 경로를 놓침.)
- **수정 ① `iv-sim-proto.js` `exitToHome()`**: OSCE 경로에서 `이탈 보기는 시뮬레이터 자체 확인 모달 · 성적표 [확인 · 나가기]`로 확정되면 `requestExit('osce')`를 부르지 않고 `br.exit(true)`(강제 종료)로 바로 OSCE 세션을 종료한다.
- **수정 ② `app.js` `NS_APP_SIM.exit(force)` + 전용 `exitOsce(nextHash)`**: `force===true && route().view==='osce'`이면 `exitOsce('#/osce')` 실행 — `ui.exitConfirm=null`, `NS_IVSIM.unmount(false)`, `resetOngoingExam('osce')`(`osce=null` OSCE 초기 목록 · `lab=null` · `stopOsceTicker()`), `window.__IV2_SESSION=null`, `data-ivsim`/`data-sim2d` 제거, `lastKey=''` → `render()`로 **`#/osce` OSCE 술기 목록**으로 즉시 복귀(기존 `confirmExitAction('osce')`와 동일한 정리).
- **수정 ③ 이중 안전망(render 가드)**: `render()`에서 `ui.exitConfirm`(앱 이탈 확인 모달)이 열려 있는 동안에는 `NS_IVSIM.mount()`(및 `NS_SIM2D.mount()`)를 다시 호출하지 않는다 — 앱 확인 모달이 `#v2-root` 뒤에 가려지거나 그 render로 06번이 재시작되는 일 차단, `[계속 풀기]` 시 세션 재개(`resumed: true`, 3/11 유지).
- **유지**: OSCE 경로에서 `다시 연습하기`(`v2-retry`)만 명시적으로 1/11 · 100점 · 00:00 재시작(가드 재무장) · 재진입 시에는 무조건 새 세션 1/11 · 100점 · 00:00.
- **검증** (`tests/rnloom_v264_osce_exit.py`, 데스크톱 1024×768 + GSA 844×390 터치): **146/146** — `#/osce` 06번 진입 → ① `[홈]→계속 연습`(3/11 유지) ② `[홈]→나가기` → 2초 대기 후 `#/osce` 목록 · `#v2-root` 0건 · 재시작 0건 ③ 브라우저 뒤로가기 → 확인 모달 → `나가기` → 2초 대기 후 재시작 0건 ④ 11/11 완주 → 기록지 → 성적표 → `확인 · 나가기` → 2초 대기 후 재시작 0건 ⑤ 다시 `#/osce`에서 06번 재진입 → 무조건 1/11 · 100점 · 00:00 ⑥ OSCE `다시 연습하기`만 1/11 · 100점 · 00:00 재시작 ⑦ `ui.exitConfirm` 중 재마운트 차단 + `계속 풀기` 세션 재개. `#/s/6/sim` 연습 모드도 동일 통과(전수 완주 82/82 `rnloom_v264_practice_walk_result.json` · v2.6.3 exit 회귀 30/30).
- **버전·캐시**: `index.html` `?v=2.6.4`(74곳)·meta 2.6.4, `sw.js` `SW_VERSION='rnloom-pwa-v2.6.4-2026-12-22-osce-exit'`, `pwa.js` `sw.js?v=2.6.4`, `manifest.webmanifest` 2.6.4, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`iv-sim-proto.js`·`sim-pixi.js`·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py` 모두 2.6.4 통일. `SIM_MAINT.on = true` 유지.

## 2026-12-22 🛠️ v2.6.3 — Google iOS 앱 하단 간격 축소 · 다크 아이콘 · 소독솜 선택 · 수액 연결/스타일렛 · 드레싱 밀착 표현 · 손위생 판정 · 이탈/스크롤 버그
- **Google iOS 앱(GSA/ UA) 하단 데드 스페이스 제거**: 구글 앱 자체가 하단 툴바만큼 웹뷰를 이미 줄여 주는데 `.v2-root.v2-floater`가 76px을 추가 예약해 화면 아래 25%가 비던 문제 — `--v2-floater-b: 76px → 12px`(safe-area와 합산만, 이중 합산 없음). stage·tray가 화면 하단 20px까지 꽉 차고 트레이 끝까지 스크롤 시 마지막 물품이 잘리지 않음. CTA·배지 상단 배치·로직은 그대로.
- **다크 모드 아이콘 대비**: `html[data-theme="dark"] .v2-root .v2-home svg, .v2-root .v2-chartbtn svg { stroke: var(--v2-ink) }`(#e9f3fa, 대비 12.8:1) — 어두워 안 보이던 좌상단 [홈]·우상단 [기록지] 아이콘 선명하게. 라이트(#1c3f5c, 11.0:1) 유지.
- **5/11 피부 소독 — 알코올 솜 선택 필수**: 트레이에서 소독솜(`swab`)을 선택(탭→armed)하거나 팔 위로 드래그하기 전에는 문질러도 소독 0%. 만지면 `"먼저 오른쪽에서 알코올 솜을 선택하세요"` 토스트 + 소독솜 버튼 강조 펄스(`v2Nudge`)만. 선택 후 기존 32칸 소독 → 자연 건조 → 6/11 정상 진행. 안내문도 미선택 시 선택을 먼저 안내.
- **8/11 바늘 분리 후·9/11 카테터/수액 줄 임상 오류 수정**: 스타일렛(뒷마개·플래시 챔버·금속 바늘)을 제거하고 카테터 허브(플랜지+날개+파란 포트)만 남김(`catheterInner noStylet` — cath_vec px 0~297 컷 + 카테터 튜브 안 바늘을 맑은 튜브로 덮음 + 허브 뒤쪽 루어락 포트 구멍). 수액 줄·루어락 커넥터는 앞쪽(천자 방향)이 아니라 **뒤쪽(왼쪽) 허브 포트**에 연결(`cathGeom`/`cathPortPoint` px 318,88 → 프레임 ≈(419,272)). 줄은 화면 오른쪽 아래 → 손목 왼편을 돌아 커넥터 꽁무니로. 드롭 허용 영역은 허브 포트~천자 부위 카테터 선분(`catheterDist`, 기존 드롭 위치도 호환).
- **9/11 투명 필름 드레싱 밀착 전/중/후 표현**: `dressingSVG(smooth)`를 `#v2-dressingg`로 매 프레임 갱신 — 0%: 들뜬 점선 테두리 + 말린 모서리 + 그림자 + 반투명 흰 기포 11개·주름 3개, 문지르는 중: 진행률에 따라 기포·주름·그림자가 하나씩 사라짐, 100%: 기포·점선·그림자 0 + 고정 테두리 + 얇은 광택 하이라이트 + 초록 ✓ 배지, 카드 "밀착 완료 ✓", 안내문 "가장자리를 쓸어…" → 부위 라벨 안내.
- **손위생 6단계 판정 엄격화 + 게이지 속도 하향**: 매 pointermove마다 현재 포인터가 보이는 파란 원(타원: 프레임 30%×48%) 내부일 때만 이동 거리 누적(원 밖은 0% + `"파란 원(현재 부위) 안을 문지르세요"` 안내). 필요 이동량 `0.30 → 0.75 × frameW`(약 2.5배, ≈325~335px)로 하향.
- **이탈/완료 버튼 버그**: ① [홈] 탭 뒤 지연 합성 click이 새 모달 배경에 떨어져 `stayInSim()`으로 팝업만 닫히던 문제 — 배경은 직접 눌렀다 뗀 경우만 닫히게(`_exitBgAt`), 터치 pointerup 처리 탭의 지연 click은 같은 좌표면 무조건 차단(`_lastTap` → 이중 동작도 방지). ② `exitToHome()`: `_exiting` 선점 → popstate/beforeunload 리스너 제거 → `unmount(false)`·`__IV2_SESSION=null`·`data-ivsim/data-sim2d` 제거 → `location.replace('#/')` + `NS_APP.goHome()` 강제 보정. 성적표·기록지 [확인·나가기] 후 재시작 0건, [다시 연습하기]만 1/11·100점·00:00 재시작.
- **간호기록지 체크박스 스크롤 점프 수정**: `v2-rec-check`/`v2-rec-resp` 재렌더 시 `.v2-rec-body` scrollTop 저장→복원(|Δ| ≤ 2px, 맨 아래에서도 유지).
- **검증**: `tests/rnloom_v263_floater.py` 117/117 · `rnloom_v263_swab_gate.py` 36/36 · `rnloom_v263_secure.py` 50/50 · `rnloom_v263_hygiene.py` 26/26 · `rnloom_v263_exit.py` 30/30 · `rnloom_v263_record_scroll.py` 24/24 · `rnloom_v263_walk.py` 82/82(11단계 완주→기록지→성적표→확인·나가기→2초 후 홈, 데스크톱+터치) · 회귀 `rnloom_v262_cta_position` 192/192 · `layout` 590/590 · `rnloom_v261_css_scope` PASS · 라이브 3호스트 sha256 일치.
- **버전·캐시**: `index.html` `?v=2.6.3`·meta 2.6.3, `sw.js` `SW_VERSION='rnloom-pwa-v2.6.3-2026-12-22-gsa-gap-icon'`, `pwa.js` `sw.js?v=2.6.3`, `manifest.webmanifest` 2.6.3, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`iv-sim-proto.js`·`sim-pixi.js`·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py` 모두 2.6.3 통일. `SIM_MAINT.on = true` 유지.

## 2026-12-22 🛠️ v2.6.2 — 06번 정맥 수액 주입 실사용 버그 7건 + 뒤로가기 가드 수정·전수 재검토
- **① 좌상단 [홈] 버튼**: 전용 클릭 리스너로 즉시 반응. 진행 중이면 커스텀 확인 모달(실습을 나갈까요? / 계속 연습 · 나가기), 성적표에서는 바로 `#/`(홈)로 이동. 나가기 시 `html[data-ivsim]` 해제·DOM 언마운트·타이머·리스너 정리.
- **② 재진입 초기화**: 경로를 벗어나면 `__IV2_SESSION`·`S`를 완전히 폐기해 다시 `06번`을 열면 무조건 1/11 · 100점 · 00:00 · 빈 카트로 새로 시작(같은 경로 내부 재렌더만 세션 유지).
- **③ 손위생 일러스트·꾹 누르기 차단**: `handsHygSVG`가 `<svg>` 래퍼 없이 들어가 안 보이던 문제 수정 + `assets/iv/hyg_scene.webp` 일러스트 적용(로드 실패 시 벡터 폴백). 꾹 누르기만으로 진행되지 않고 파란 원 안에서 실제 문지름 이동거리(프레임 폭 30%)를 채워야 단계 완료. 물과 비누·손소독제 둘 다 동일.
- **④ Google iOS 앱(GSA/ UA) 하단 플로팅 바 대응**: GSA UA에서만 `.v2-root.v2-floater`(하단 76px, 짧은 화면 54px 예약)로 CTA·담은 물품·트레이·단계 카드가 가리지 않게 함. Safari·PC·태블릿은 기존 꽉 찬 화면 유지. `visualViewport` 높이 동기화 + `env(safe-area-inset-*)` 패딩 적용.
- **하단 모서리 버튼·배지 전면 이전(추가 긴급)**: Google iOS 앱 플로팅 바가 모든 단계의 우하단 CTA·좌하단 `담은 물품` 배지와 겹치던 문제 — 모든 단계의 CTA(`준비 완료 →`·`확인 완료 →`·`속도 적용`·`카테터 전진`·`지혈대 풀기`·`마무리 손위생`·`간호기록지 작성` 등)를 상단 안내 바(`.v2-inst`) 오른쪽 끝으로, `담은 물품 n/10` 배지는 프레임 좌상단으로, 단계 체크리스트(`v2-steps2`)는 우측 상단(thread·secure)으로, 힌트(`v2-hint`)는 상단 중앙으로 이동. 1~11단계 어디에도 하단 모서리 핵심 버튼/배지 없음(GSA 72px 바 시뮬레이션 겹침 0).
- **⑤ 스파이크 연결 안내**: 2/11 스파이크 서브스텝에서 수액백 주입구(고무마개)·스파이크 끝에 깜박이는 하이라이트 링 + 라벨/화살표 표시, 링을 눌러 바로 연결 가능.
- **⑥ 프라이밍 좌표 재보정**: `prep_scene.webp` 실제 픽셀을 측정해 수액 줄 경로 `PRIME_PATH`(수직 구간·아래로 빠졌다 재진입하는 아치·오른쪽 끝까지 ±1~2px), 점적통 액면, 방울, 롤러클램프(14° 기울여 수액 줄 위에) 재배치. `infuse_scene.webp`의 라벨·점적통·클램프(13.5°)도 실측 보정.
- **⑦ 3/11 입원팔찌 대조 겹침**: 처방·대상자 카드와 입원팔찌↔EMR 대조 카드를 단일 `v2-verifypanel`(세로 흐름, 내부 스크롤)로 통합해 겹침 0. EMR·토스트·CTA와 safe-area/플로팅 바 여백 분리.
- **⑧ 뒤로가기 이탈 방지 팝업**: `history.pushState` 가드 + `popstate`·`beforeunload`. 브라우저 뒤로가기·[홈] 버튼 모두 커스텀 확인 모달을 띄우고, 계속 연습은 가드를 다시 넣어 상태 유지, 나가기는 완전 정리 후 `#/`로 이동. 성적표에서는 확인 없이 바로 나가기.
- **검증**: `tests/rnloom_v262_*.py` — 홈 버튼/뒤로가기 가드·재진입 리셋·손위생 꾹 누르기 차단과 문지름 통과·safe-area/플로팅 바 겹침 0·스파이크 하이라이트·프라이밍 좌표 crop·팔찌 대조 겹침 0·11단계 전수 완주(포인터·터치)·레이아웃 감사·라이브 3호스트 sha256 일치.
- **버전·캐시**: `index.html` `?v=2.6.2`·meta 2.6.2, `sw.js` `SW_VERSION='rnloom-pwa-v2.6.2-2026-12-22-iv-7fix-guard'`, `pwa.js` `sw.js?v=2.6.2`, `manifest.webmanifest` 2.6.2, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`iv-sim-proto.js`·`sim-pixi.js`·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py` 모두 2.6.2 통일. `SIM_MAINT.on = true` 유지.

## 2026-12-22 🛠️ v2.6.1 — 긴급: `.v2-home` 전역 CSS 오염(홈 대시보드 36px 원형 붕괴) 수정
- **원인**: `iv-sim-proto.css`(06번 시뮬레이터 전용)의 `.v2-home { width:36px; height:36px; border-radius:50%; ... }` 규칙이 전역으로 로드돼, Rnloom 홈 대시보드의 컨테이너(`#home-page`·`#nurse-page`의 `.v2-home`, `styles.css`)을 36px 원형으로 찌그러뜨림(인스타 인앱 가로 브라우저에서 확인됨).
- **수정**: `iv-sim-proto.css`의 모든 400개 선택자를 `.v2-root` 하위로 스코프(`.v2-root .v2-home`, `.v2-root .v2-home svg`, `html[data-theme="dark"] .v2-root .v2-*`, `@media` 내부 포함). `html[data-ivsim]`으로 게이트되는 6개 페이지 규칙(시뮬레이터 활성 중에만 body 스크롤 잠금·상단/하단 내비 숨김)과 `.v2-root` 변수 규칙, `@keyframes v2*`(충돌 0)는 유지. `.v2-ghost`(드래그 고스트)도 `document.body` 대신 `#v2-root` 안에 붙이도록 `iv-sim-proto.js` 수정.
- **충돌 전수 검사**: `tests/rnloom_v261_css_scope.py` — 진입 클래스 기준 `iv-sim-proto.css vs styles.css` 충돌 `['v2-home']` → **0건**, `@keyframes` 충돌 0, 미스코프 v2 선택자 384 → **0**.
- **검증**: 홈 대시보드 20매트릭스(비로그인·관리자 × 라이트·다크 × 390×844·844×390·932×430·1024×768·1280×800) + 주요 26개 라우트 회귀 + 06번 시뮬레이터 4뷰포트×라이트/다크(홈 버튼 36px 원형·7/11 정맥 천자·10/11 점적속도 조절) + 설정창·06번 완주 회귀. `SIM_MAINT.on = true` 유지.
- **버전·캐시**: `index.html` `?v=2.6.1`·meta 2.6.1, `sw.js` `SW_VERSION='rnloom-pwa-v2.6.1-2026-12-22-v2home-scope-fix'`, `pwa.js` `sw.js?v=2.6.1`, `manifest.webmanifest` 2.6.1, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`sim-pixi.js`·`iv-sim-proto.js`·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py` 모두 2.6.1 통일.

## 2026-12-22 💎 v2.6.0 — 06번 정맥 수액 주입 '2D 일러스트 황금 엔진' (11단계 풀 시퀀스) + 설정창 클래스 충돌 수정
- **06번 전면 재구축(11단계)**: ① 물품 준비(처치실 카트) → ② 수액 준비(라벨 부착·스파이크 연결·점적통 1/3~1/2 채우기·프라이밍) → ③ 손위생(6단계)·환자 확인(팔찌↔EMR 3항목)·설명 → ④ 지혈대 결찰(손목 위 12~15cm)·정맥 선정 → ⑤ 피부 소독(32칸 원형)·자연 건조 → ⑥ 왼손 검지 피부 고정 → ⑦ 정맥 천자(오른손 패드 ↕ 각도 · → 넣기, 좌상단 '옆에서 본 모습' 실시간 인셋, 역혈 → 15° 이하로 낮춰 2~3mm 전진) → ⑧ 지혈대 해제·카테터 전진·바늘 분리 → ⑨ 수액 연결·투명 필름 드레싱 밀착·부위 라벨 → ⑩ 롤러클램프 점적속도(21 gtt/min)·부종/침윤 확인 → ⑪ 폐기물 분리(손상성/의료폐기물)·마무리 손위생·간호기록지·성적표.
- **통일된 2D 일러스트 화풍**: 메인 전완·손·정맥(`assets/iv/arm_scene.webp`), 수액 준비(`prep_scene.webp`), 수액 세트(`infuse_scene.webp`), 폐기물함(`waste_scene.webp`), 처치실 카트(`cart_scene.webp`), 손위생(`hyg_scene.webp`) + 투명 파츠(카테터 `cath_vec.webp`, 지혈대 `tourniquet_vec.webp`, 검지 `finger_vec.webp`, 클램프 `clamp_vec.webp`).
- **미니멀 1줄 HUD**(홈 · 평가항목 6 · 물과 비누/손소독제 · ⏱ 00:00 / 10:00 · 100점 · 기록지) + 파란 **X/11 단계 진행 바** + 연한 하늘색 1줄 안내 바.
- **설정창(`#settings-pop`) 버그 수정**: `sim-pixi.css`의 `.sp-head`/`.sp-item` 규칙을 `.sp-root` 아래로 스코프해 설정 팝오버 메뉴가 찌그러지던 클래스 충돌 해결, 팝오버 높이 계산·컴팩트 레이아웃 정리(라이트/다크 · PC/태블릿/모바일 세로·가로 검증). `#/settings` 직접 진입 시 로그인 사용자는 홈에서 팝오버로 열리도록 보정.
- **검증**: 1024×768 포인터·844×390 터치 11단계 100점 완주, 함정 감점 테스트, 5뷰포트×라이트/다크 레이아웃 감사, 엣지 케이스(홈/뒤로가기/다시 연습하기/EMR·손위생 모달/설정창/연타/이미지·콘솔 0건).
- **보류**: 02~05번 황금 기준 전환은 다음 배치로 미룸(기존 경로 유지). `SIM_MAINT.on = true` 유지.

## 2026-12-22 💎 v2.6.0 — 06번 정맥 수액 주입 '황금 프로토타입' (06번 전용 독립 파이프라인)

- **🧩 06번 전용 독립 모듈 신설**: 기존 30종 공용 `sim-pixi.js` 파이프라인과 분리된 **`iv-sim-proto.js` / `iv-sim-proto.css` / `assets/iv/*.webp`** 를 새로 만들고, `app.js`가 `skillId 6`(연습 `#/s/6/sim`·OSCE 6번 케이스)일 때 `NS_IVSIM.mount(host, bridge)`로 전담 마운트합니다. 다른 29종·`SIM_MAINT.on = true`(패치 중 임시 차단)·관리자(운영자 계정) 우회는 그대로 유지됩니다.
- **🖼️ 새 해부학 일러스트 4종 + 카테터 스프라이트**: `assets/iv/cart.webp`(처치실 카트), `arm.webp`(손·전완·혈관), `skin.webp`(표피·진피·피하조직·정맥 단면), `infuse.webp`(수액대·수액백·점적통·롤러클램프·환자 팔), `cath_h.webp`(22G 정맥 카테터). 모두 생성 후 눈으로 검수·990×605 크롭·좌표 캘리브레이션 완료.
- **🧭 실제 임상 순서 8단계(객관식 0건)**: ① 물품 준비 카트(정답 10종/함정 6종 −2점) → ② 손위생(손소독제 펌프→6단계 문지름 / 물·비누 적시기→6단계→헹구기)+입원팔찌 3항목↔EMR 대조 → ③ 지혈대 손목 12~15 cm 드래그 배치 + 천자 정맥 직접 선택(오답 −2) → ④ 소독솜 중심→바깥 원형 문지름(32칸 커버리지 ≥88%)+건조 → ⑤ 정맥 천자(피부 단면도: 각도 45°→15~30° 드래그·전진 → **역혈(Flashback) 확인!** → 정맥 진입점을 축으로 각도 ≤15°로 낮추기 → 2~3 mm 전진 → 지혈대 풀기 → 카테터 전진·바늘 제거) → ⑥ 투명 필름 드레싱 드래그 배치+쓸어 밀착 → ⑦ 수액세트 드래그 연결 → 점적통 누르고 있어 1/2(45~58%) 채우기(과충전 −2) → ⑧ 롤러클램프 세로 드래그 + 실시간 방울 낙하·`gtt/min`(처방 (500×20)÷(8×60)=20.8→21, 20~22 유지 시 확인, 잘못 적용 −2) → ⑨ 간호기록지(자동 기록값 확인·5항목 체크·반응 선택·서명) → 성적표(100점 만점·감점 내역·다시 연습하기).
- **📐 반응형·터치**: 844×390·932×430(터치 스와이프·드래그·홀드 CDP 실주행) / 1024×768 / 1180×820 / 1280×800 전 뷰포트 완주 100점, 겹침 0 감사 405체크 PASS, 라이트·다크 테마 지원. 트레이 `grid-auto-rows: max-content`·`touch-action: pan-y`·스크롤 인디케이터·스크롤 위치 유지.
- **OSCE 6번 케이스 연동**: OSCE에서 6번 술기가 배정되면 같은 모듈이 `bridge.isOsce()`로 마운트되고, 케이스별 환자·처방(`예: 0.9% NS 250mL 3시간 20gtt/mL → 28 gtt/min`)을 자동 파싱해 점적속도 목표·기록지에 반영, 기록 제출 시 `finishOsce(payload)`로 OSCE 성적표로 넘깁니다.
- **버전·캐시**: `index.html` `?v=2.6.0`·meta 2.6.0(+`iv-sim-proto.css/js` 로드), `sw.js` `SW_VERSION='rnloom-pwa-v2.6.0-2026-12-22-iv-golden-proto'`(앱셸에 `iv-sim-proto.js/css` 추가), `pwa.js`·`manifest.webmanifest`·`site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`sim-pixi.js`(`VERSION`)·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py`·`styles.css`·`sim-pixi.css` 모두 2.6.0 통일.
- **검증**: `tests/rnloom_v255_walk.py`(1024×768·844×390 터치·932×430 터치·1180×820·1280×800 실제 포인터 완주 34/34 × 5), `tests/rnloom_v255_penalty.py`(함정·오류 감점 10건·다시 연습하기 32/32), `tests/rnloom_v255_layout.py`(5뷰포트×라이트/다크 겹침 0·터치 스크롤 405/405), OSCE 6번 케이스 실주행 100점.

## 2026-12-22 🛠️ v2.5.4 — 물품 보관함 터치 스크롤 버그 수정 + 술기 시뮬레이터 패치 중 임시 점검 + 11번 심스위 일러스트 교정

- **📱 물품 보관함(트레이) 터치 스크롤 수정(아이폰 가로)**: `sim-pixi.css` `.sp-tray-item`의 `touch-action: none`이 iOS Safari 세로 스와이프 스크롤을 막던 문제를 `touch-action: pan-y`로 바꾸고, `.sp-tray-list`에 `touch-action: pan-y; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; min-height: 0`을 추가. 우측 끝에 얇은 반투명 스크롤 인디케이터(`.sp-tray-ind`, JS가 스크롤 비율에 맞춰 이동)를 표시하고, 물품을 담아도 스크롤 위치가 맨 위로 튀지 않게 유지. `sim-pixi.js` 포인터 핸들러는 수평 이동일 때만 드래그를 시작하고 세로 이동·`pointercancel`은 드래그/클릭으로 오인하지 않음(연습·OSCE `run` 단계 드래그는 그대로).
- **🛠️ 술기 시뮬레이터 패치 중 임시 점검**: `app.js` `SIM_MAINT` — 관리자(`NS_AUTH.isAdmin()`, 운영자 계정)를 제외한 모든 사용자(비로그인 포함)가 `#/s/:id/sim` 또는 `#/osce`에 들어가면 홈으로 보내고 `술기 시뮬레이터 패치 중` 안내 모달(“더 완성도 높은 실습 환경을 위해 시뮬레이터를 전면 개편하고 있어요. 완료되는 대로 바로 열어 드릴게요!” + “2분 핵심 영상과 의학용어·채용공고는 계속 이용하실 수 있어요.”)을 띄운다. 체크리스트·타이머·암기·2분 핵심 영상·단어장·병원 채용공고·실무 도구·로그인/마이페이지는 그대로 허용. `auth.js`에 `ADMIN_EMAIL`·`isAdmin()` 추가.
- **🖼️ 11번 배출관장 `assets/sim/sims.webp` 교체(990×605)**: 상체·골반·다리가 뒤틀려 있던 구 이미지를 **왼쪽 심스위(좌측위)** — 머리 베개, 오른팔 가슴 앞 베개에 굽혀 올림, 왼팔 등 뒤로, 왼다리(아래) 뻗음, 오른다리(위) 무릎 굽혀 베개 위 — 로 새로 생성하고 우측 20% 여백 구도로 크롭. 새 이미지에 맞춰 `sim-v250-data.js` `zoneOverrides.sims` 정답 좌표(오른쪽 무릎 굽힘 [169,140,28])와 `anchorUV.sims`([0.45,0.55]) 보정.
- **버전·캐시**: `index.html` `?v=2.5.4`·meta 2.5.4, `sw.js` `SW_VERSION='rnloom-pwa-v2.5.4-2026-12-22-tray-touch-maint'`, `pwa.js` `sw.js?v=2.5.4`, `manifest.webmanifest` 2.5.4, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`sim-pixi.js`(`VERSION`)·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py` 모두 2.5.4 통일.
- **검증**: `tests/rnloom_v254_touch.py`(아이폰 가로 844×390·932×430 + iPad 1024×768 터치 스와이프 `scrollTop` 변화·탭 담기/빼기·`run` 드래그) + `tests/rnloom_v254_maint.py`(비로그인/일반 회원 차단 모달 · 관리자 우회 · 허용 페이지 확인) + 기존 회귀(`rnloom_v250_e2e.py` 50/50).

## 2026-12-22 🎬 v2.5.3 — 확장 임상 술기 21~30번 2분 영상 10편 추가 (30종 전 술기 영상 완성)

- **🎬 확장 임상 술기 21~30번 2분 핵심 영상 10편**: 12유도 심전도(ECG) 부착 · 혈당측정(BST) & 인슐린 펜 · 무균 상처·욕창 드레싱 · 비위관(L-tube) 삽입·고정·확인 · 중심정맥관(CVC) 드레싱·관리 · 흉관 배액(Chest tube) 관리 · 분만·태아심음 청진 · 신생아 기본 간호 · BLS·제세동기 심화(팀 CPR) · 말초정맥관(PIV) 삽입·유지관리.
- **원본(1080×1920, 9:16 · 약 118~125초)**: `downloads/rnloom-sns/osce_21_12lead_ecg.mp4` ~ `osce_30_piv_insertion.mp4` 10편.
- **웹 스트리밍용**: `apps/nursing-skills/assets/videos/`에 720×1280 · H.264 yuv420p · AAC 96k · faststart · 각 20MB 이하로 재인코딩해 추가(기존 21편 + 신규 10편 = 31편). 서비스 워커 `APP_SHELL` 프리캐시에는 `.mp4`를 넣지 않고 온디맨드 재생.
- **사이트 연결**: `app.js` `SKILL_VIDEO_FILES`에 21~30번을 모두 연결(1~30번 전 술기). 21~30번 카드·OSCE 준비 화면·술기 상세의 `🎬 영상 보기` 버튼이 자동 노출되고, 팝업 상단 kicker는 `확장 임상술기 NN번 · 2분 핵심 영상`으로 표시. 공통 가이드 1편 포함 총 31편.
- **버전·캐시**: `index.html` `?v=2.5.3`·meta 2.5.3, `sw.js` `SW_VERSION='rnloom-pwa-v2.5.3-2026-12-22-skill-videos-30'`, `pwa.js` `sw.js?v=2.5.3`, `manifest.webmanifest` 2.5.3, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`·`sim-pixi.js`·`sim-v240/250/252-data.js`·`functions/api/jobs.js`·`scripts/jobs_collector.py` 모두 2.5.3 통일.
- **검증**: `tests/rnloom_v253_video_e2e.py`(1~30번 전수 매핑·31편 자산·faststart·20MB 이하·재생 팝업·게스트 잠금·기존 회귀) + 라이브 3곳(`rnloom.pages.dev`, `nursemate.pages.dev`, `rnloom.pages.dev`) sha256 일치·21~30번 샘플 재생 확인.

## 2026-12-22 🎬 v2.5.2 — 널스킷 릴스 모션 완전 카피 · OSCE 객관식 제거 · 중복 스텝 정리

- **🩸 혈당측정기 직접 드래그(`meter`, 4·22번)**: 손끝에 빨간 혈액 방울이 맺힌 finger 무대에서 혈당측정기를 손으로 끌어다 혈액 방울에 대면 `측정 중… → 184 mg/dL`(OSCE는 케이스 혈당)로 반응하며 통과. 잘못 놓으면 안내 후 제자리로 돌아옵니다.
- **💉 인슐린 바이알 거꾸로 들고 피스톤 당겨 단위 뽑기(`draw`, 4번)**: 신규 일러스트 `assets/sim/insulin_vial.webp` 위에서 피스톤 핸들을 아래로 드래그해 처방 용량(연습 8단위 · OSCE 케이스별 단위/IU/mL)을 실시간 말풍선·게이지로 맞추고 `이 용량으로 뽑기`로 확정.
- **🖊️ 인슐린 펜 회전 다이얼(22번)**: 펜 용량 단계를 0~30단위 원형 회전 다이얼(눈금·용량 창)로 회전 드래그해 10단위에 맞추면 확인. 연습·OSCE 모두 target 10단위로 통일.
- **🧻 11번 배출관장 단면도 피스톤(`piston`) + 임상 순서 교정**: `배출관장 체위(심스위) → 윤활·직장튜브 삽입 깊이 → 직장·항문 단면도(enema_anatomy.webp) 위 관장 주사기 피스톤 밀기(43/50mL 실시간 게이지)`로 순서를 바로잡고, 피스톤 핸들을 위로 밀어 43mL에 도달하면 주입 완료.
- **🧬 피부 단면도 실시간 각도 바늘·핀치(3·4·5·6·30번)**: 표피·진피·피하조직·근육·혈관 층 라벨(목표층 실시간 강조), 각도 아크·회전 바늘 안내선·각도 텍스트가 드래그에 맞춰 실시간 회전, 피하주사(SC)는 손가락으로 피부를 집어 올리는 핀치 손 연출(그 외 모드는 고정 손) 표시.
- **🚫 OSCE 모의시험 객관식 카드 100% 제거**: `#/osce` 실전 모의시험도 연습 모드와 동일하게 `choice / num / order / rx` 카드 없이 실습(무대 직접 조작) + EMR·환자 대화 판단으로만 진행. 6번 수액 점적속도 슬라이더는 케이스의 실제 수액량·시간·점적계수로 `(mL×gtt/mL)÷(시간×60)` 목표를 자동 계산·문제문 연동.
- **🧹 중복·역전 스텝 정리**: 26번 흉관 배액통 위치 2회 중복 제거 · 20·29번 가슴압박 위치 중복 제거 · 16번 SpO2 센서 부위 중복 제거 · 8번 위관영양 `영양액 확인 → NEX 삽입 길이 → 위관 위치 확인(청진) → 영양액 주입` 순서 교정.
- **버전·캐시**: `index.html` `?v=2.5.2`·meta 2.5.2, `sw.js` `SW_VERSION='rnloom-pwa-v2.5.2-2026-12-22-sim-reels-motion'`(앱셸에 `sim-v252-data.js` 추가), `pwa.js` `sw.js?v=2.5.2`, `manifest.webmanifest` 2.5.2, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`jobs.js`·`functions/api/*`·`scripts/jobs_collector.py`·`jobs-data.json`·README 2.5.2.
- **검증**: `tests/rnloom_v252_walk.py`(전 술기 1~30 실제 포인터 완주 30/30 · 전부 100점 · Pixi/2D 양 모드) + `tests/rnloom_v252_osce.py`(OSCE 30종 객관식 0 · 6번 점적속도 케이스 자동 연동 4건 · 6번 OSCE 실주행 100점) + `tests/rnloom_v252_layout.py`(5개 가로 뷰포트 × 7개 새 인터랙션 35체크 위반 0) + `tests/rnloom_v250_e2e.py` 50/50 PASS.

## 2026-12-21 🎮 v2.5.1 — 30종 전 술기 체감형 3D 시뮬레이터 · 실시간 환자 대화 OSCE

- **🖼️ 3D 클리니컬 일러스트 무대(43종, `assets/sim/*.webp`)**: 기존 도형 SVG 무대 48장을 전부 폐기하고, 간호 실습 마네킹·부위별 해부학 실습 모형(nursing training manikin)을 3D 클리니컬 게임 아트 톤(민트·화이트 스튜디오 조명)으로 제작한 고해상도 일러스트로 전 술기 무대 교체. 모든 핫스팟 좌표를 새 일러스트 기준으로 재캘리브레이션.
- **🧼 상시 손위생 바 + 실시간 순서 감점**: 모든 실습·모의시험 화면 상단에 `물과 비누` / `손소독제` 컴팩트 바 + 현재 점수(100점) + 진행바 고정. 대상자 확인 전·무균/주사/도뇨/흡인 전·시술 종료 후(폐기물 처리 뒤) 손위생 없이 환자/물품을 만지면 즉시 `−2점` 감점 토스트와 사유 표시(OSCE 포함 실시간).
- **🧰 준비 테이블 직접 조작 + 단계별 물품 트레이**: 물품 준비 단계를 3D 준비 테이블 위에서 물품 자체를 직접 터치해 쟁반에 담는 방식으로 개편(필요 물품을 다 담으면 시술 무대 자동 전환). 각 단계에서 준비된 물품 트레이(필요 물품 + 함정 물품)를 우측(가로·PC)/하단 컴팩트 바(모바일 세로)에 배치, 잘못된 물품은 즉시 감점 피드백.
- **🖐️ 무대 직접 조작 체감형 액션(30종 전 술기)**:
  - 20·29번 CPR: 환자 흉부 자체를 직접 연타해 실시간 분당 압박 속도(적정 100~120회/분)·30회 카운트·깊이 게이지·파동 모션 반영, 속도 이탈 시 즉시 감점. AED 패드는 우측 쇄골 아래 → 좌측 격와선 아래 2단계 부착.
  - 2~7번 투약·주사·수혈: 5 Rights 대조 카드(대상자·약물·용량·경로·시간), 부위 핫스팟, `15° / 45° / 90°` 각도·깊이 슬라이더에 연동해 주사기 바늘이 실시간 회전·이동하는 무대, 수액 gtt 다이얼.
  - 1·16~19번 활력징후·산소·흡인·기관절개: 체온계 홀드(실시간 진행), 혈압계 바늘·커프, SpO2/EKG 리드 핫스팟, 산소 유량 다이얼, 흡인 10~15초 안전 타이머 홀드.
  - 8~15번 위관영양·도뇨·관장·수술전후·입원·보호장구: 침상 각도 `0°~90°` 슬라이더—flat/mid-Fowler 일러스트가 실시간 크로스페이드되고 각도계·등받이 바늘이 회전, 멸균영역(멸균 포) 보존, PPE 착탈 순서, 관장 Sims 체위·주입 높이.
  - 21~30번 확장 임상 술기: 12유도 ECG 유도 위치, 채혈·인슐린 펜, 무균 상처·욕창 드레싱, 비위관 고정 3점·pH, CVC 원심 소독·팁 위치, 흉관 수봉 높이·배액통 위치, 태아심음 도플러, 신생아 제대·보온, 팀 CPR 30:2, 말초정맥관 flush.
- **💬 실시간 환자 멘트 대응 대화(30종 전 술기 OSCE)**: 무대 아래 글래스 패널에 환자(또는 보호자·동료) 말풍선과 간호사 응대 선택지 3개 표시. 치료적 의사소통·환자안전·SBAR 원칙에 맞는 응대를 직접 선택하며, 비치료적·회피·오류 선택 시 환자 반응 변화 + 즉시 `−2점` 감점 + 해설. 환자 확인 액션(`자기소개`·`대상자 확인`)과 연동.
- **버전·캐시**: `index.html` `?v=2.5.1`·meta 2.5.1, `sw.js` `SW_VERSION='rnloom-pwa-v2.5.1-2026-12-21-sim-illustrated'`(앱셸에 `sim-v230-data.js` 추가, 일러스트는 런타임 캐시), `pwa.js` `sw.js?v=2.5.1`, `manifest.webmanifest` 2.5.1, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`jobs.js`·`functions/api/*`·`scripts/jobs_*`·`jobs-data.json`·README 2.5.1.
- **검증**: `tests/rnloom_v230_e2e.py`(30종 전 술기 메타/무대 전수 · 손위생 누락 감점 · 준비 테이블/물품 트레이 선택·오류 감점 · CPR 실시간 속도 측정 · 각도/침상 실시간 모션 · 환자 멘트 실시간 응대 · 6뷰포트×라이트/다크 겹침 0) + 기존 회귀 스위트 v2.5.1 기대값 갱신.

## 2026-12-21 🎟️ v2.2.0 — 인플루언서 일회용 코드 로그인 · 관리자 페이지 전면 개편

- **로그인 화면 3탭 구성(`#/login`)**: `로그인` / `회원가입` / **`코드입력`**(신규).
- **`코드입력` 탭(인플루언서 일회용 초대 코드)**:
  - 입력 항목은 **초대(인플루언서) 코드 + 닉네임** 딱 2개(이메일·비밀번호·이메일 인증 불필요).
  - Supabase RPC `influencer_redeem(p_code, p_nickname)` 이 **미사용 코드를 1회 사용 처리**(`used=true, used_at, used_by_user_id, used_nickname`)하고 **정식 인증 회원(auth.users 이메일 인증 완료 + profiles)** 을 생성 → 클라이언트가 정식 비밀번호 세션으로 즉시 로그인합니다. 모의시험·차팅·단어장·간호사 실무 도구·커뮤니티·병원 공고 지원하기 등 모든 기능이 정식 회원과 100% 동일하게 동작합니다.
  - 이미 사용된 코드(`used`)·회수된 코드(`revoked`)·만료된 코드(`expired`)·존재하지 않는 코드(`not_found`)·잘못된 닉네임은 각각 명확한 한국어 안내를 표시합니다.
  - 코드 형식 `RNL-XXXX-XXXX`(혼동되는 I·L·O·0·1 제외 32문자 8자리 = 40비트). 로그인 시 대소문자·하이픈은 자동 정규화합니다.
  - **같은 브라우저 재로그인 정책**: 발급받은 체험 자격을 `localStorage`(`ns.influencer.creds`)에 기억해 두어, 로그아웃 후 같은 코드·닉네임을 다시 입력하면 같은 체험 계정으로 다시 로그인됩니다. 다른 기기에서는 사용된 코드가 재사용 불가하며 새 코드를 발급받아야 합니다.
- **관리자 페이지(`apps/nursemate-admin/`)**: Rnloom v2.0~v2.2 **Clinical Dashboard** 토큰·파스텔 통계 카드·사이드 탭(PC)/가로 탭(모바일)·라이트·다크로 전면 개편(기존 회원·수요조사 / 이수시간·학교 통계 / 커뮤니티·건의 관리 기능 모두 유지).
  - 신규 **`인플루언서` 탭**: 일회용 코드 발급(수량 1~50 · 메모/대상 · 원클릭 복사) · 코드 목록(미사용/사용됨/회수됨/만료됨 · 검색·필터) · 미사용 코드 회수·삭제 · **인플루언서 체험 회원 목록**(활동 현황·마지막 활동·최근 접속 IP·비활성화/정지 해제).
  - 관리자 API(`apps/nursemate-admin/app.py`): `GET /api/influencers`, `POST /api/influencers/issue`, `POST /api/influencers/revoke`, `POST /api/influencers/delete` (모두 관리자 JWT claim을 검증하는 SECURITY DEFINER RPC 호출).
- **버전·캐시**: `index.html` `?v=2.2.0`(66개)·meta 2.2.0, `sw.js` `SW_VERSION='rnloom-pwa-v2.2.0-2026-12-21-influencer-codes'`, `pwa.js` `sw.js?v=2.2.0`, `manifest.webmanifest` 2.2.0, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`jobs.js`·`functions/api/*`·`scripts/jobs_*`·`jobs-data.json`·README 2.2.0.
- **검증**: `tests/rnloom_v220_e2e.py`(로컬: 코드 탭 UI · 코드/닉네임 검증 · RPC 스텁으로 성공/미사용·사용됨·회수·만료·미존재 오류 메시지 · 정식 세션 로그인 · 전체 기능 · 재로그인 · 6뷰포트×라이트/다크 겹침 0) + `tests/rnloom_v220_live_verify.py`(라이브 3곳 sha256·실제 발급 코드로 코드입력 로그인·전체 기능 RPC·동일 코드 재사용 차단) + `tests/rnloom_v220_admin_e2e.py`(관리자 UI·API).

## 2026-12-21 🔒 v2.1.1 — 병원 공고 `지원하기 ↗` 로그인 잠금

- **🔒 `#/jobs` 지원하기·원문 보기 로그인 회원 전용**: 비로그인(게스트)은 `#/jobs` 진입·지역/구분 필터·키워드 검색·공고 목록 둘러보기를 그대로 이용할 수 있고, **`지원하기 ↗`(및 공고 제목 원문 보기)를 누르면 외부로 이동하지 않고 v1.2.2 게스트 잠금 모달**(`로그인 후 이용할 수 있는 기능이에요` — ‘병원 채용공고 지원하기’ 안내 + `🔑 로그인 · 회원가입` / `계속 둘러보기`)을 띄웁니다. 게스트 DOM에는 외부 URL을 담은 `<a href>`를 렌더하지 않고 `<button data-guest-lock>`으로만 표시해 새 탭·우회 열기를 막습니다(`jobs.js` `cardHTML`).
- **로그인 회원**: 기존과 동일하게 `applyUrl`(없으면 원문 `url`)로 `target="_blank" rel="noopener noreferrer"` 새 창 이동.
- **버전·캐시**: `index.html` `?v=2.1.1`(65개)·meta 2.1.1, `sw.js` `SW_VERSION='rnloom-pwa-v2.1.1-2026-12-21-jobs-apply-lock'`, `pwa.js` `sw.js?v=2.1.1`, `manifest.webmanifest` 2.1.1, `site-footer.js`·`brand-links.js`·`auth.js`·`app.js`(`NS_APP.version`)·`jobs.js`·`functions/api/*`·`scripts/jobs_*`·`jobs-data.json`·README 2.1.1.
- **검증**: `tests/rnloom_v210_e2e.py` v2.1.1 기대값 갱신 + 게스트 지원하기 잠금/로그인 새 창 검증 추가, `tests/rnloom_v211_live_verify.py` 라이브 3곳 sha256·게스트/로그인 지원하기 동작 확인.

## 2026-12-21 🏥 v2.1.0 — 지역별 병원 채용공고 · 관심 지역 공고 알람

- **📡 공식 공고 자동 수집 파이프라인(수동 업로드 없음)**
  - 출처: 재정경제부 **알리오(ALIO) 공공기관 채용정보시스템**(`https://job.alio.go.kr`) 공개 목록·상세 — 로그인·API 키 없이 서버에서 조회(사설 구인사이트 미사용). 공공병원·국립대병원·보훈병원·적십자병원·국립중앙의료원·일산병원·치과병원 등.
  - `scripts/jobs_collector.py`: 최근 30일 ‘간호’ 검색 → 병원·의료기관 + 진행 중 + 간호사/간호직/간호조무사 모집분야만 선별 → 상세(고용형태·채용구분·근무지·채용기간·모집분야) 파싱 → 지역/태그(`rn_new`·`rn_exp`·`lpn`) 분류 → 기관 공고 상세 URL 유효성 검증(실패 시 알리오 원문으로 대체) → `jobs-data.json` 생성(해시 비교로 변경 없으면 파일 유지).
  - `.github/workflows/jobs-cron.yml`: **2시간마다(`0 */2 * * *`) + 수동 실행 + 스크립트/워크플로 push 시** 실행 → `jobs-data.json` 변경 시 자동 커밋(Cloudflare Pages·GitHub Pages 자동 배포) → `POST /api/jobs-notify`로 사이트 알림 피드 + Brevo 이메일 발송.
  - `functions/api/jobs.js`: 스냅샷을 읽어 `?region=&category=&q=&active=1` 필터 응답(GitHub Pages는 같은 경로 `jobs-data.json` 직접 로드).
- **🏥 `#/jobs` 지역별 병원 채용공고(게스트 둘러보기 허용 · 학생·간호사 대시보드/설정 팝오버 진입)**
  - 깔끔한 카드: 병원명 · 공고 제목 · 지역 · 구분/경력(신규·예비 간호사/경력 간호사/간호조무사) · 고용형태 · 마감일 D-Day · 알리오 출처 배지 · **`지원하기 ↗`**(해당 공고의 실제 지원 가능한 기관 공고 상세 URL, 없으면 알리오 원문 — 사이트 내 가짜 지원 폼 없음).
  - 필터: 지역 17개(전체·서울·경기·인천·부산·대구·**대전/세종**·광주·울산·강원·충북·충남·전북·전남·경북·경남·제주) · 구분/경력 4종 · 키워드 검색(병원명/공고명/모집부문) · 빈 상태/초기화.
- **🔔 관심 지역 공고 알람 — 동의 이력 영구 저장(`job_alarm_consented`)**
  - DB `profiles`: `job_alarm_enabled`(켜짐) · `job_alarm_consented`(동의 이력, 분리 저장) · `job_alarm_consented_at` · `job_alarm_regions` · `job_feed_items`(미읽음 계산용 피드) · `job_alert_config`. SECURITY DEFINER RPC `job_alert_get/set/mark_seen/worker_ingest`.
  - **회원가입(`auth.js`)**: 기존 필수 개인정보 동의 체크칸 **바로 아래**에 `[선택] 관심 지역 병원 채용 공고 알림 수신 동의` 체크박스(+ 선택 시 관심 지역 칩, 미선택=전체 지역). 미체크 가입 가능. 체크 시 metadata(`job_alarm_consent`, `job_alarm_regions`)에 저장 → 첫 로그인 때 1회 자동 저장.
  - **설정 팝오버/공고 페이지 관심지역 알람 설정창 동일 규칙**: 미동의 회원이 켜면 **동의 팝업**([취소]/[동의하고 알람 켜기]) → 동의 후 `consented=true`; **한 번 동의한 회원은 다시 켤 때 어느 화면에서든 동의 팝업 없이 즉시 켜짐**; **끌 때는 어느 화면에서든 항상 재확인 팝업**("정말 공고 알람을 끄시겠어요? 관심 지역에 새 공고가 올라와도 알림을 받을 수 없습니다") — 취소 시 유지, 끄기 시 꺼짐(동의 이력은 유지).
  - **실제 알림**: 사이트 내 빨간 배지·새 공고 배너·카드 NEW 태그(대시보드 배너/설정 팝오버/공고 페이지, `job_alert_mark_seen`으로 읽음 처리) + `functions/api/jobs-notify.js`가 관심 지역이 겹치는 동의·켜짐 회원에게 **Brevo 이메일** 발송(같은 스냅샷 해시는 재발송하지 않음).
- **버전·캐시**: `index.html` `?v=2.1.0`(65개+)·meta 2.1.0, `jobs.js` 신규 로드, `sw.js` `SW_VERSION='rnloom-pwa-v2.1.0-2026-12-21-hospital-jobs-alerts'`(APP_SHELL에 `jobs.js`), `pwa.js`·`manifest`·`site-footer`·`brand-links`·`auth`·`app`·`README` 2.1.0.
- **검증**: 신규 `tests/rnloom_v210_e2e.py` 87/87 PASS + `tests/rnloom_v210_api_test.mjs` 18/18 PASS(Cloudflare Functions 단위) + 라이브 3곳 sha256·스모크 검증.

## 2026-12-21 🎬 v2.0.1 — 술기 2분 핵심 영상 버튼 · 재생 팝업 추가

- **🎬 OSCE 2분 설명 영상 21편 내장 (`assets/videos/`)**: 공통 가이드 `osce_guide_shorts_2m.mp4` 1편 + 핵심기본간호술 01~20번 `osce_01_vital_signs.mp4` ~ `osce_20_bls_aed.mp4` 20편. 원본(1080×1920 · 46~54MB)은 그대로 두고 웹 스트리밍용 **720×1280 · H.264(yuv420p) · CRF 24 · AAC 96k 모노 · `+faststart`**로 재인코딩해 각 파일 8.8~10.5MB(≤20MB, 21편 총 약 190MB)로 줄였습니다(Cloudflare Pages 25MiB 파일 제한 준수).
- **📍 버튼 배치**
  - `#/osce` 모의시험 탭 상단: **`🎬 OSCE 2분 핵심 가이드`** 버튼(공통 가이드 영상).
  - `#/osce` 술기 선택 카드: 핵심기본간호술 **1~20번 카드 옆에만 `🎬 영상 보기`** 버튼(확장 임상 술기 21~30번은 영상이 없어 버튼 미노출 → 빈 버튼·404 없음).
  - `#/osce` 준비(브리핑) 화면: 선택한 술기의 **`🎬 이 술기 2분 핵심 영상 보기`** 버튼.
  - `#/s/{id}/{mode}` 술기 상세 화면(체크리스트·타이머·암기 모드 공통): 모드 탭 바로 아래 **`▶ 🎬 2분 핵심 영상 보기`** 배너 버튼(1~20번만).
- **📺 영상 재생 팝업(모달)**: 9:16 세로 영상에 맞춘 딥 네이비·파스텔 Clinical Dashboard 토큰(라이트/다크) 모달 — 상단 제목·`🎬` 키커·`✕` 닫기, 배경 클릭·`ESC` 닫기, `<video controls playsinline webkit-playsinline preload="metadata">`로 iPhone Safari·Android·PC 모두 재생. 닫을 때 `video.pause()` + `src` 제거 + `load()`로 소리·로딩을 정리하고 초점을 연 버튼으로 돌려줍니다. 화면 이동(hashchange)·로그아웃 시에도 자동으로 일시정지 후 닫힙니다.
- **🔒 게스트 정책 일관성**: 비로그인 둘러보기에서는 모든 영상 버튼에 `data-guest-lock`이 붙어 다른 기능과 동일하게 ‘로그인 후 이용할 수 있는 기능이에요’ 안내 모달이 뜨고 영상은 열리지 않습니다.
- **⚡ 서비스 워커**: `sw.js` `APP_SHELL` 프리캐시 목록에 영상(.mp4)을 넣지 않았습니다(모바일 SW 설치 실패·용량 초과 방지). 영상 요청은 SW가 가로채지 않고 브라우저 기본 `Range` 스트리밍으로 받습니다.
- **⚡ 캐시 무효화**: `index.html` 모든 `<script src>`·`styles.css` `?v=2.0.1`, `pwa.js` `sw.js?v=2.0.1`, `sw.js` `SW_VERSION = 'rnloom-pwa-v2.0.1-2026-12-21-skill-videos'`, `manifest.webmanifest` version 2.0.1, 푸터·브랜드·개인정보 처리방침·`NS_APP.version`·README `v2.0.1`.
- **검증**: 신규 `tests/rnloom_v201_e2e.py`(21편 매핑·21~30번 미노출·팝업 열기/메타데이터 로드/닫기 일시정지·게스트 잠금·6뷰포트×라이트/다크 레이아웃) + 기존 회귀 스위트 v2.0.1 기대값 갱신 통과, 라이브 3곳 sha256·mp4 HEAD/Range(200/206)·스모크.

## 2026-12-21 ✨ v2.0.0 — Rnloom Clinical Dashboard 디자인 전면 개편

- **🎨 디자인 전면 개편 (기존 히어로 일러스트·2단 배너 틀에서 완전히 벗어난 Clinical Dashboard)**
  - **타이틀 바**: 딥 네이비 펄스 로고(`assets/logo-192.png`) + `Rnloom` 워드마크 + 모드 전환 세그먼트(핵심기본간호술·간호사 국시·간호조무사 국시) + 간호사 실무 점프 칩 + 로그인/프로필·설정.
  - **파스텔 D-Day 스트립 (2열 가로 스와이프 · scroll-snap)**: 학생 모드 — 임상실습 1,080h(입학·졸업년월 기반 실시간 누적·D-Day) · 간호사 국시(제67회 2027-01-22) · 학습 연속일(7일 활동 도트) · OSCE 최고점 / 간호사 모드 — 다음 근무(데이·이브닝·나이트) · 다음 휴무(연속 휴무) · 이번 달 야간근무 · 이번 달 예상 수당.
  - **오늘의 현황 요약 카드**: 학생 모드 — 오늘 복습 단어(복습 도래·외운 단어·오답) · 술기 진도(단계·완료 술기 진행바) · 취약 카드·OSCE / 간호사 모드 — 오늘·내일 근무(D/E/N/OFF + 시간) + 이번 달 근무일·총 시간·야간 횟수.
  - **원형 파스텔 퀵 런처 4구**: 학생 모드 — OSCE 모의시험 · 차팅 연습 · NANDA 도우미 · Lab·ABGA / 간호사 모드 — ABGA·Lab · Y-site 배합 · 3교대 근무표 · 알약 AI 판독.
  - **홈 인라인 탭 전환형 퀵 도구 위젯** (`#v2-tool-card`): 화면 이동 없이 바로 — **수액 속도 계산기**(mL/hr · gtt/min) · **ABGA 산-염기 판독**(pH·PaCO2·HCO3⁻ → 즉시 판독 + 보상 해설) · **의학용어 퀵 검색**(10,017장 즉시 검색) / 간호사 모드 — **Y-site 배합 호환 검사**(31종 약물·6종 수액) · **SBAR 상황별 노티 예시**(10종). 탭마다 ‘전체 보기 →’ 링크. 입력값·탭 상태(`v2Tool`)는 홈 재렌더에도 유지.
  - **전체 술기 라이브러리**: 기존 학년별 퀵바(`#qb-all`~`#qb-4`, `#qb-edit`) · 술기 검색(`#skill-search`) · 필터 칩 · 취약 카드 배너 · 핵심 20종·확장 10종 카드 목록·참고 안내·광고 슬롯을 그대로 보존해 대시보드 아래에 배치.
  - **미니멀 5탭 바**: 홈·단어장·커뮤니티·건의·기록 — 활성 탭 컬러·도트 인디케이터·간격 정돈, 라이트/다크 테마, `safe-area-inset` 대응.
  - **간호사 실무 대시보드(`#/nurse`)**: 같은 대시보드 문법으로 재설계 + 전체 실무 도구 7종 카드(`#nurse-tool-*` — 기존 링크·게스트 잠금·데이터 그대로).
  - **디자인 토큰**: 딥 네이비 펄스(`--brand-navy #0F1E3A`, `--accent #2C4CA3`) + 쿨 클리니컬 오프화이트(`--bg #F3F5FA`) + 파스텔 6색(`--p-blush/butter/mint/sky/lilac/peach`)이 라이트·다크에 모두 정의되어 전 화면에 자동 적용.
- **🛡️ 기존 기능 100% 보존**: 핵심기본간호술 30종 · OSCE 26,400+ 시나리오 · 손씻기 6단계 · 차팅 · 의학용어 10,017장 · 국시(간호사·간호조무사) · NANDA 31종 · Lab 40종·ABGA · Y-site 31종 · 3교대 근무표·PNG · 투약 계산기 · SBAR 10종 · 알약 AI 판독 · 커뮤니티/건의 · 비로그인 둘러보기/기능 잠금 · 공통 푸터 · 설정 팝오버.
- **📱 전 플랫폼 호환성**: iPhone 세로 390×844 · iPhone 듀오 가로 844×390 · 갤럭시 412×915 · iPad 768×1024 / 1024×768 · PC 1280×800+ · PWA standalone. 5뷰포트 × 라이트/다크 겹침·가로 오버플로우 0 검증.
- **⚡ 캐시 무효화**: `index.html` 모든 `<script src>`·`styles.css` `?v=2.0.0`, `pwa.js` `sw.js?v=2.0.0`, `sw.js` `SW_VERSION = 'rnloom-pwa-v2.0.0-2026-12-21-clinical-dashboard'`, `manifest.webmanifest` version 2.0.0, 푸터·브랜드·개인정보 처리방침·README `v2.0.0`.
- **검증**: 신규 `tests/rnloom_v200_e2e.py`(대시보드·인라인 퀵 도구·5뷰포트×라이트·다크 겹침 0) + 기존 회귀 테스트 v2.0.0 기대값 갱신 통과, 라이브 3곳 sha256 일치·스모크.

## 2026-12-20 📚 v1.3.1 — 의학용어 5,908장 대폭 확충(총 10,017장) · 모바일 점진적 무한 렌더링

- **📚 의학용어 단어장 대폭 확충 — 기존 4,109장 + 신규 5,908장 = 총 10,017장 (10개 과목, 중복 0건)**
  - 신규 파일 `terms-v131-1.js` ~ `terms-v131-9.js`(700행 단위 9묶음) + 빌더 `terms-v131-data.js`. 기존 ID(`d01~d80`, `v12_*`)·학습 기록은 그대로 보존하고 신규 카드는 `v131_<과목>_<번호>` ID를 사용합니다.
  - 과목별 신규: 해부생리학 +666 · 약리학 +551 · 병리·진단검사 +734 · 기본간호학 +696 · 성인간호학 +1,009 · 모성·아동·응급 +791 · 정신·지역사회 +889 · 의학용어 어원 +204 · 의용(의학용어) +368.
  - **품질 100%**: 신규 카드 전부 `한글용어 (English term)` 또는 `English (한글)` 형식의 순수 영문 의학용어 + 순수 한글 뜻(뜻에 영문자 없음 → 4지선다 퀴즈 출제 가능). 과목·파트별 임상 예문 포함. 정규화(소문자·괄호·공백 정리) 기준 기존 4,109장·신규 상호 **완전 중복 0건**.
  - 내용: 병동 EMR·차팅·처방 약어(ROSC·LOC·POD·S/P·R/O·C/O·F/U·W/U·AMA·TKO·KVO·D5W 등), 튜브·드레인·라인·의료기기·시술/수술명(PICC·Chemoport·CRRT·ECMO·HFNC·BiPAP·ERCP·PCI·CABG·TACE·RFA·TURP·THA·TKA·VATS·PCNL 등), 10개 전 과목 심화 질환·약물·검사·간호중재.
- **⚡ 모바일 점진적(무한) 렌더링 (`app.js` v1.3.1)**
  - `termsSubjectViewHTML()`이 목록을 한 번에 모두 그리지 않고 **첫 80장**만 렌더링합니다. 목록 끝의 감시 요소(`#terms-list-sentinel`)가 화면 근처(600px 여유)에 들어오면 `IntersectionObserver`가 다음 80장을 이어 붙입니다(‘더 보기’ 버튼 없음, 스크롤만으로 계속 로드).
  - 검색·정렬·필터·과목 전환이나 `뜻 가리기` 전환 시에는 첫 묶음부터 다시 그립니다. 개별 카드 ‘뜻 보기/다시 가리기’는 기존처럼 해당 행만 제자리 갱신.
  - `NS_DEBUG.termsInfo()`에 `progressive: true, pageSize: 80, listRendered, listTotal, listHasMore, listObserver` 추가. `NS_DEBUG.termsListMore(n)`·`NS_DEBUG.termsListMoreAll()`로 추가 로딩을 직접 호출할 수 있습니다.
  - 390×844 모바일에서 `전체` 10,017장 목록 첫 렌더·스크롤 추가 로딩·검색·정렬·뜻 가리기·퀴즈 응답 속도 확인.
- **⚡ 캐시 무효화**: `index.html` 모든 `<script src>`·`styles.css` `?v=1.3.1`, `pwa.js` `sw.js?v=1.3.1`, `sw.js` `SW_VERSION = 'rnloom-pwa-v1.3.1-2026-12-20-terms-5900-progressive'`, `manifest.webmanifest` version 1.3.1, 푸터·브랜드·개인정보 처리방침·README `v1.3.1`.
- **검증**: 신규 `tests/rnloom_v131_e2e.py` + 기존 회귀 테스트 v1.3.1 기대값 갱신 통과(`termAudit()` 10,017장 0 오류 · 중복 0건), 라이브 3곳 sha256 일치·스모크.

## 2026-12-20 🚀 v1.3.0 — Lab·Panic Value·ABGA · Y-site 배합 가이드 · 3교대 패턴/PNG · NANDA 케이스스터디 도우미

- **🧪 임상 검사수치(Lab) · 즉시 노티(Panic Value) · ABGA 판독 (`#/nurse/lab`, 홈·학생 탭에서도 진입)**
  - `lab-ref-data.js`: CBC(WBC·RBC·Hb·Hct·Plt·MCV), 전해질(Na⁺·K⁺·Cl⁻·Ca²⁺·Mg²⁺·Phos), 신기능(BUN·Cr·eGFR), 간기능(AST·ALT·ALP·T-Bil·Alb), 혈당(Glucose·HbA1c), 응고(PT/INR·aPTT·Fibrinogen·D-dimer), 심근효소(Troponin I/T·CK-MB·BNP·NT-proBNP), 염증(CRP·PCT·ESR), ABGA(pH·PaCO2·PaO2·HCO3⁻·SaO2·Lactate) **40종** — 정상 범위·높을 때/낮을 때 임상 의미·Panic 기준·즉시 노티 가이드·간호 포인트.
  - 항목명·약어·한글 별칭(`K`, `나트륨`, `Hb`, `ABGA`, `트로포닌`) 검색 + 계통별 칩 필터, **🚨 Panic Value 배지**(K⁺ <2.5 또는 >6.0, Hb <7.0, Plt <20k, Glucose <40 또는 >400 등)와 “언제·무엇을 확인해 의사에게 어떻게 노티할지” 한 줄 실무 팁 제공.
  - **ABGA 산-염기 자동 판독기**: pH·PaCO2·HCO3⁻(+선택 PaO2·SaO2) 입력 → 호흡성/대사성 산증·알칼리증·혼합형 즉시 판독 + 급성/만성 보상(ΔHCO3⁻) 및 Winter 공식·대사성 알칼리증 예상 PaCO2 보상 평가 + 산소화 평가 + 노티 팁.
  - **랜덤 판독 퀴즈**: ABGA 산-염기 판독 퀴즈 9개 케이스 풀 + Lab Panic/이상/정상 수치 3지선다 퀴즈, 정답/오답 피드백·점수 누적.
- **💧 수액·주사약 Y-site 배합 금기 & 희석액 가이드 (`#/nurse/iv`)**
  - `iv-ysite-data.js`: 주요 수액 6종(0.9% NS·5% DW·하트만/LR·0.45% NS·D5NS·D5½NS)·병동 빈용 주사약 **31종**(Ceftriaxone·Cefazolin·Cefepime·Piperacillin/Tazobactam·Meropenem·Vancomycin·Levofloxacin·Ciprofloxacin·Metronidazole·Norepinephrine·Dopamine·Dobutamine·Epinephrine·Vasopressin·Amiodarone·Nicardipine·Nitroglycerin·KCl·MgSO4·Calcium gluconate·Insulin·Furosemide·Heparin·Morphine·Fentanyl·Midazolam·Ondansetron·Pantoprazole·Dexamethasone·Acetaminophen IV·Sodium bicarbonate)의 추천 희석액·금기 수액·투여 속도·차광/냉장/필터/정맥염/단독 라인 주의 팁.
  - **약물 A ↔ 약물 B(또는 수액) 호환성 즉시 검사**: ✅ 호환 가능 / ⛔ 금기·침전 주의 / ⚠️ 조건부·라인 분리 권장 + 이유·대처 팁. 예: Ceftriaxone + 하트만(LR)·Calcium gluconate → 금기(칼슘 침전), Ceftriaxone + Vancomycin → 금기, Amiodarone + 5% DW → 호환 / 0.9% NS → 조건부, Amiodarone + Heparin·Furosemide → 금기.
  - 대표 금기 조합 카드 · 약물별 펼쳐보기 희석 가이드 · 수액별 한 줄 주의 · 참고용 DB 고지(투여 전 병원 프로토콜·약사 확인).
- **📅 3교대 근무표 고도화 (`#/nurse/shift` 기존 화면 확장 — 새 페이지 없음)**
  - **🔁 반복 패턴 자동 채우기**: 프리셋 4종(`D-D-E-E-N-N-OFF-OFF`, `D-E-N-OFF`, `D-D-E-N-OFF`, `D-D-N-N-OFF-OFF`) + 직접 조합 입력, 시작일~종료일/입력 일수/이번 달 말까지 패턴 반복 일괄 적용(잘못된 코드·날짜 안내).
  - **🖼️ 공유용 달력 PNG 저장**: Canvas로 오늘 테두리·버튼 등 UI를 뺀 깔끔한 한 달 달력 카드(월 제목·D/E/N/OFF 개수 요약 칩·요일 헤더·날짜별 색깔 칩)를 1080px PNG로 다운로드(`rnloom-shift-YYYY-MM.png`).
  - 기존 달력 클릭 입력·수당 입력·요약 계산 UI는 그대로 유지.
- **📝 NANDA 간호진단 31종 · 케이스스터디 도우미 (`#/nanda`) + SBAR 상황별 노티 예시 (`#/nurse/sbar`)**
  - `nanda-data.js`·`nanda.js`: 급성/만성 통증·비효율적 기도청결·비효율적 호흡양상·가스교환 장애·체액 부족/과다·감염/낙상/욕창/출혈/혈전/기도흡인/말초신경혈관 위험성·피부 통합성 장애·고체온·영양 불균형·수면 양상 장애·불안·지식 부족·변비/설사·배뇨 장애/요정체·활동 지속성 장애·자가간호 결핍·신체 기동성 장애·의사소통 장애·사회적 고립 위험성·혈당 불안정 위험성 **31종** — 정의·관련 요인·객관적/주관적 사정 근거·단기/장기 목표·간호중재+이론적 근거·원클릭 복사·검색·영역 필터.
  - `sbar-templates-data.js`: 발열·저혈압/빈맥·SpO2 저하/호흡곤란·흉통·낙상·수술 후 출혈·검사 Panic Value·저혈당·정맥염/침윤·의식 저하/혼돈 **10종** 템플릿을 누르면 S·B·A·R 입력칸에 바로 채워짐.
- **게스트 잠금(v1.2.2 일관성)**: `#/nurse/lab`, `#/nurse/iv`, `#/nanda`는 첫 진입 둘러보기 허용(목록·카테고리·상세 펼치기·약물 DB), 검색 입력·ABGA 판독·퀴즈·복사·Y-site 검사 선택 등 인터랙티브 기능은 로그인 유도 모달로 잠금. 기존 `#/nurse/calc|shift|sbar|pill`은 종전과 같이 도구 진입 자체가 잠금.
- **홈·대시보드 진입**: 학생 홈에 `🧪 검사수치·ABGA`·`📝 NANDA 간호진단` 바로가기 카드, 간호사 대시보드에 `lab`·`iv` 도구 카드 추가.
- **⚡ 캐시 무효화**: `index.html` 모든 `<script src>`·`styles.css` `?v=1.3.0`, `pwa.js` `sw.js?v=1.3.0`, `sw.js` `SW_VERSION = 'rnloom-pwa-v1.3.0-2026-12-20-lab-ysite-shift-nanda'`, `manifest.webmanifest` version 1.3.0(바로가기 2종 추가), 푸터·브랜드·개인정보 처리방침 `v1.3.0`.
- **검증**: 신규 `tests/rnloom_v130_e2e.py` + 기존 회귀 테스트 v1.3.0 기대값 갱신 통과, 라이브 3곳 sha256 일치·스모크.

## 2026-12-20 🙈 v1.2.3 — 단어장 ‘뜻 가리기’ 한글 완전 가림 · 용어 데이터 영문/한글 100% 보강 · 퀴즈 언어 분리

- **🙈 단어장 ‘뜻 가리기’ 전면 수정 (`app.js`, `styles.css`)**
  - 기본(OFF): 기존처럼 제목 `활력징후 (Vital signs)` + 한글 뜻·어원·임상 예문을 모두 함께 표시.
  - **뜻 가리기 ON**: 제목 속 한글 단어까지 포함해 **한글 단어·한글 뜻·어원·임상 예문을 전부 가리고 순수 영문 의학용어·약어만** 표시합니다. 예) `활력징후 (Vital signs)` → `Vital signs`, `SpO2 (말초산소포화도)` → `SpO2`, `BMI (체질량지수)` → `BMI`. 한글은 `display:none`이 아니라 **DOM에 아예 렌더링하지 않아** 텍스트·화면 어디에도 남지 않습니다.
  - **개별 카드 탭 또는 `뜻 보기 · 탭해서 확인` 버튼** → 그 카드만 한글 용어(`활력징후`)·뜻·어원·임상이 드러나고, **카드를 다시 탭하거나 `뜻 다시 가리기`** → 다시 가려집니다. 4,109행 전체를 다시 그리지 않고 해당 행만 제자리 갱신.
  - 용어 제목 표기 전수 파싱: `한글 (English)` · `English (한글)` · `English (Full, 한글)` · `약어 (Full name)` · `한글 (약어, Full name)` · `cardi(o)- (심장)` 등 어원 표기까지 영문만 깔끔히 추출(`termEn`/`termKoTerm`).
- **📚 용어 데이터 전수 재검토·보강 (`terms-data.js`, `terms-v120-1.js`, `terms-v120-3.js`) — 4,109장 100% 영문 의학용어 + 한글 뜻 보유**
  - 한글만 있고 영문 의학용어가 없던 카드 **23장**에 정확한 영문 용어 추가: `수축기 혈압 (Systolic blood pressure)` · `이완기 혈압 (Diastolic blood pressure)` · `고혈압 (Hypertension)` · `저혈압 (Hypotension)` · `아네로이드 혈압계 (Aneroid sphygmomanometer)` · `코르트코프음 (Korotkoff sound)` · `액와 체온 (Axillary temperature)` · `고막 체온 (Tympanic temperature)` · `투약카드 (Medication card)` · `인슐린 (Insulin)` · `롤러 조절기 (Roller clamp)` · `수혈세트 (Blood transfusion set)` · `급성 수혈 반응 (Acute transfusion reaction)` · `손상성 폐기물 (Sharps waste)` · `단순도뇨 (Straight catheterization)` · `기관 내 흡인 (Endotracheal suctioning)` · `산소유량계 (Oxygen flowmeter)` · `습윤병 (Humidifier bottle)` · `멸균장갑 (Sterile gloves)` · `니트로글리세린 (Nitroglycerin)` · `항생제 감수성 검사 (Antimicrobial susceptibility test)` · `의료폐기물 분리 (Medical waste segregation)` · `자살위험 사정 (Suicide risk assessment)`.
  - 영문만 있고 한글 뜻이 없던 `ISBAR` 카드에 한글 뜻 추가, `BUN/Cr 비 (BUN/Cr ratio)`·`간호사국가시험 (Korean Nurse Licensure Examination, KNLE)` 표기 정리.
- **🧠 단어장 퀴즈 언어 분리 (`app.js`)**
  - `용어 → 뜻`: 문제는 **순수 영문 용어·약어만** (`Vital signs`), 4지선다 보기는 **순수 한글 뜻만**.
  - `뜻 → 용어`: 문제는 **순수 한글 뜻만**, 4지선다 보기는 **순수 영문 용어·약어만**.
  - 순수 영문 용어와 순수 한글 뜻이 깔끔하게 분리되지 않는 예외(영문 약어·단위가 섞인 정의 등)는 퀴즈 문제·보기 풀에서 안전하게 제외(출제 가능 3,703장, 과목별 331~534장). `오답만 다시 퀴즈`도 동일 규칙 적용.
- **⚡ 캐시 무효화**: `index.html` 모든 `<script src>`·`styles.css` `?v=1.2.3`, `pwa.js` `sw.js?v=1.2.3`, `sw.js` `SW_VERSION = 'rnloom-pwa-v1.2.3-2026-12-20-terms-hide-mean-quiz-clean'`, `manifest.webmanifest` version 1.2.3, 푸터·브랜드·개인정보 처리방침 `v1.2.3`.
- **검증**: `tests/rnloom_v120_e2e.py` · `tests/rnloom_terms_tut_pop_e2e.py`(뜻 가리기 ON 한글 완전 가림·개별 탭 확인·퀴즈 언어 분리 단언 추가) · `tests/rnloom_v122_guest_e2e.py` · `tests/rnloom_v121_compat_e2e.py` 갱신 통과, `tests/rnloom_v123_terms_hide_e2e.py` 신규(데이터 100% 보강 감사·뜻 가리기 OFF/ON/개별 탭·퀴즈 용어→뜻/뜻→용어/오답만 다시 퀴즈 검증·스크린샷).

## 2026-12-20 🔑 v1.2.2 — 비로그인 둘러보기(게스트 프리뷰) · 기능 잠금 · 헤더 로그인 버튼

- **첫 접속 로그인 강제 차단 해제 → 둘러보기(Preview)**
  - `https://rnloom.pages.dev/` 접속 시 로그인/회원가입 게이트로 덮어 막지 않고 **홈(#/) · 단어장 · 커뮤니티 · 건의 · 기록 · 간호사 탭 · 간호사/간호조무사 국시 가이드 · 술기 목록과 읽기 전용 미리보기 · 도움말 · 설정 · 푸터(개인정보 처리방침·SNS)** 를 로그인 없이 둘러볼 수 있습니다. (비로그인 첫 방문에는 튜토리얼을 자동으로 띄우지 않고 홈을 바로 보여 줍니다.)
  - 커뮤니티·건의 목록은 비로그인 상태에서도 공개 읽기 RPC(`anonRpc`)로 불러옵니다.
- **비로그인 기능 잠금(게스트 잠금)**
  - 회원가입·로그인 전에는 실제 기능 사용을 막고, 누르면 **“로그인 후 이용할 수 있는 기능이에요”** 모달(어떤 기능인지 표시 + `🔑 로그인 · 회원가입` → `#/login` / `계속 둘러보기`)을 띄웁니다.
  - 잠금 대상: OSCE 실전 모의시험 · 술기 체크리스트/메모/즐겨찾기/순서 퀴즈/타이머/암기 카드/환자 멘트 오디오/그래픽 시뮬레이터 · 단어장 퀴즈·오답 노트·발음 듣기·암기 체크·검색·내 카드 추가·뜻 가리기 · 차팅(간호기록) · 이수시간/졸업기준 · 간호사 실무 도구(투약 계산·교대근무·SBAR·알약 판독) · 간호사/간호조무사 국시 연습·모의고사·오답노트 · 커뮤니티/건의 글쓰기·댓글·좋아요·신고·수정/삭제 · 학년별 진도 설정.
  - 잠긴 화면으로 직접 진입해도(`#/osce`, `#/charting`, `#/hours`, `#/nurse/<tool>`, `#/s/<id>/sim`, `#/grades`, `#/weak`) 잠금 모달을 띄우고 둘러보기 화면으로 돌려보냅니다.
- **상단 헤더 ‘로그인’ 버튼 (⚙️ 설정 바로 옆)**
  - 비로그인 상태: 모바일 세로·가로·태블릿·PC·와이드 헤더 모두에서 **⚙️ 설정 버튼 바로 옆**에 `로그인` 버튼을 표시(프로필 버튼 대신). 누르면 `#/login` 로그인·회원가입 화면으로 이동합니다.
  - 로그인 화면(`#/login`)에는 **`← 둘러보기로 돌아가기`** 링크가 있고, 로그인/회원가입 탭을 오갈 수 있습니다.
  - **로그인 완료 후에는 `로그인` 버튼을 렌더링하지 않고** 기존처럼 `프로필` 아바타 버튼만 표시하며 모든 기능이 해금됩니다.
- **⚡ 캐시 무효화**: `index.html` 모든 `<script src>`·`styles.css` `?v=1.2.2`, `pwa.js` `sw.js?v=1.2.2`, `sw.js` `SW_VERSION = 'rnloom-pwa-v1.2.2-2026-12-20-guest-browse-login-gate'`, `manifest.webmanifest` version 1.2.2, 푸터·브랜드·개인정보 처리방침 `v1.2.2`.
- **검증**: 신규 `tests/rnloom_v122_guest_e2e.py`(게스트 둘러보기·기능 잠금·헤더 로그인 버튼 5뷰포트·로그인 후 해금·로그인 버튼 미렌더링) + 기존 `rnloom_v120_e2e.py` · `rnloom_terms_tut_pop_e2e.py` · `rnloom_v121_compat_e2e.py` 갱신·통과.

## 2026-12-20 🔧 v1.2.1 — 단어장 통합 목록 · 전체 한 번에 표시 · 이미지 비율 · 플랫폼 호환성

- **🖼️ 빈 상태/일러스트 이미지 비율 깨짐 수정 (`styles.css`)**
  - 원인: `<img width="640" height="360">` 에 CSS `width:150px` 만 지정해 HTML `height` 속성이 그대로 적용돼 세로로 늘어나던 문제.
  - `img { max-width:100%; height:auto; }` 기본 규칙 + `.done-art { width:150px; height:auto; aspect-ratio:16/9; object-fit:contain; }` 로 오답 노트 빈 상태(`아직 오답이 없어요`)·목록 빈 상태·검색 결과 없음 카드의 `assets/study.webp` 가 모바일 세로·가로·태블릿·PC 어디서든 16:9 원본 비율로 표시됩니다. `.empty-art`·히어로 커버 이미지 등 전수 점검.
- **📚 '전체' 탭 = 과목 카드 허브 제거 → 전 과목 통합 단어 목록 (`app.js`)**
  - 상단 과목 선택바(`전체` · 9과목 · `내 단어`)는 유지하고, `전체` 선택 시 과목별 카드 목록 대신 **4,109장 전체 단어를 하나로 합친 목록**을 바로 표시.
  - `전체`에서도 개별 과목과 동일하게 3탭(단어 목록 · 퀴즈 · 오답 노트), 단어별 🔊 발음, `정렬 기준` 팝업(6옵션), 실시간 검색, 용어+뜻 동시 표시, 필터 칩, 뜻 가리기, 외웠어요 체크, 내 카드 추가 모두 동작. 전체 목록의 각 행에는 소속 과목 태그(`🦴 해부생리학` 등)를 표시.
  - 개별 과목 화면에서는 `← 전체` 버튼으로 통합 목록으로 돌아갑니다.
- **⚡ '더 보기' 제거 · 전체 단어 한 번에 렌더링**
  - 60장 페이지네이션(`더 보기`) 버튼을 완전히 제거하고 선택한 과목(또는 전체 4,109장)의 모든 단어를 단일 `innerHTML`(`map().join('')`)로 한 번에 렌더링.
  - `.term-list` 내부 360px 스크롤 상자를 제거해 페이지 스크롤을 그대로 사용, 각 행에 `content-visibility: auto; contain-intrinsic-size: auto 96px` 를 적용해 화면 밖 행은 레이아웃·페인트를 건너뜁니다. '외웠어요' 체크·뜻 보기는 전체 재렌더 없이 해당 행만 제자리 갱신, 검색 입력은 120ms 디바운스.
  - 태블릿·PC(≥720px)에서는 단어 목록을 2열, ≥1180px에서는 3열 그리드로 배치해 스크롤 길이를 줄였습니다.
- **📱 단어장 플랫폼 호환성 최적화 (iOS Safari · 모바일 웹뷰 · 태블릿 · PC)**
  - 390×844(모바일 세로) · 844×390(가로 폰) · 768×1024 / 1024×768(태블릿) · 1280×800(PC) × 라이트/다크에서 상단 과목바·검색창·3탭·정렬 모달·단어 카드·오답 노트 빈 상태 일러스트의 겹침/잘림/가로 넘침 0.
  - 발음 듣기(`termSpeak`): 첫 `speak()` 는 클릭(사용자 제스처) 핸들러 안에서 동기 실행해 iOS Safari 오디오 잠금 해제, 이전 발음을 `cancel()` 한 직후에는 60ms 간격 후 재생, `voiceschanged` 음성 목록 캐시 + 450ms 내 미시작 시 기본 음성으로 1회 재시도, 발화 객체 참조 유지.
  - `100dvh` · `env(safe-area-inset-*)` · 16px 입력 글꼴(iOS 자동 확대 방지) · `-webkit-overflow-scrolling: touch` · `overscroll-behavior` 유지/보강.
- **⚡ 캐시 무효화**: `index.html` 모든 `<script src>`·`styles.css` 에 `?v=1.2.1`, `pwa.js` `sw.js?v=1.2.1`, `sw.js` `SW_VERSION = 'rnloom-pwa-v1.2.1-2026-12-20-terms-full-list-imgfix'`.
- **검증**: `tests/rnloom_v120_e2e.py` · `tests/rnloom_terms_tut_pop_e2e.py` 를 v1.2.1 스펙(전체 = 통합 목록 4,109장 한 번에 · 더 보기 0개 · 이미지 비율 자연스러움 · 다중 뷰포트)으로 갱신해 통과, `tests/rnloom_v121_compat_e2e.py` 신규(6개 뷰포트×테마 레이아웃·겹침·넘침·이미지 비율·성능 계측).

## 2026-12-20 🎯 v1.2.0 — 그래픽 술기 확충 · 난이도 대폭 상향 · 술기별 시나리오 풀 · 단어장 개편

- **🖐️ 그래픽 직접 조작 술기 확충 (`gfx-v120-data.js`, `app.js`, `styles.css`)**
  - 30종 전 술기에 신규 그래픽 스텝 67개(술기당 2~3개) 추가: 해부학 타깃 터치(hotspot) + 신규 `slider` 타입 8종 변형(gauge·drip·syringe·ruler·dial·flow·timer·ph).
  - 예: 심첨맥박 제5늑간 · 혈압 팽창 압력 · 경구투약 물 섭취량 · 삼각근/손끝/전완 피내 부위 · 바늘 길이 · 란셋 깊이 · 수액 점적속도 계산(42 gtt/min) · 위관 NEX 길이 · 도뇨 풍선 주입량 · 산소 유량(L/min) · 흡인 음압 · 커프압 · 관장 체위(Sim's) · 보호장구 착용/벗는 순서 · 낙상 예방 조치 · 인슐린/플러시 양 등.
  - 신규 무대 장면: 삼각근(deltoid) · 좌측위(sims) · 보호장구(ppe). OSCE 실전 모의시험에서도 술기 진행 중 신규 그래픽 스텝이 등장해 직접 조작·채점됩니다(무경고 원칙 유지).
- **📈 난이도 대폭 상향 (`app.js` `osceFinish`)**
  - 배점: 시나리오 상황 대응 24(오답 −12) · 손위생 10 · 물품·처방 확인 16(오답 −4) · 술기 수행·시나리오 판단 40(오답 −6) · 제한시간 10(초과 −5). 감점 합 = 100 − 최종 점수 불변식 유지.
  - 신규 `judge`(임상 판단 함정) 스텝: 술기별 고난도 5지선다로 배치, 오답 시 `scenario` 감점·성적표 '임상 판단 함정' 공개.
  - 그래픽 허용 오차 강화(혈압 ±1 mmHg, 슬라이더 목표 구간 이탈 −3점 등), 보기 셔플.
- **📚 술기별 고난도 시나리오 풀 (`osce-v120-pool-1~3.js`, `osce-v120-data.js`)**
  - 30종 × 8문항 = 240문항(술기별 돌발 반응 4 + 임상 판단 함정 4, 모두 5지선다). 공통 돌발 이벤트 11 → 25종.
  - localStorage `ns.osce.history` 기반 anti-repeat: 최근 출제한 돌발·함정 문제·아크·환자 모디파이어를 회피.
- **📖 의학용어 단어장 대개편 (`app.js`, `terms-v120-1~4.js`, `terms-v120-data.js`)**
  - 총 3,357 → 4,109장(+752, 의용 615장 포함, 전 카드 예문 보유).
  - '전체' 기본 화면: 과목별 카드(과목명·단어 수·암기율·오답 수·진행바). 과목 선택 시 3탭(단어 목록 · 퀴즈 · 오답 노트).
  - 단어 목록: 용어+뜻 함께 표시, 개별 🔊 발음(영/한), '정렬 기준' 팝업 모달(기본·A→Z·Z→A·한글 가나다·랜덤·미암기 우선), 뜻 가리기/개별 보기, 외웠어요 체크, 필터 칩.
  - 4지선다 퀴즈(용어↔뜻 10문제): 틀린 단어는 과목 오답 노트에 자동 저장 → 오답 노트에서 발음·해제·오답만 다시 퀴즈. 전체 검색은 과목별 묶음 표시.
- **⚡ 캐시 무효화**: `index.html`의 모든 `<script src>`·`styles.css`에 `?v=1.2.0` 쿼리, `pwa.js` 서비스 워커 등록 `sw.js?v=1.2.0`.
- **버전·캐시**: 화면·푸터·매니페스트·`NS_APP.version` **v1.2.0** 통일, `sw.js` 캐시 `rnloom-pwa-v1.2.0-2026-12-20-gfx-scenario-terms`(APP_SHELL에 신규 모듈 10개 추가).
- **검증**: `tests/rnloom_v120_e2e.py` · `tests/rnloom_v120_bot_e2e.py`(비전공자 키워드/랜덤 봇 30종 시뮬레이션) · 기존 회귀 테스트 · 라이브 3곳 검증.

## 2026-12-20 🧼 v1.1.2 — 손씻기 6단계 번호 제거 · 열 때마다 랜덤 배치 · 순서 오류 시험 점수 반영

- **🔢 손씻기 6단계 카드 번호 완전 제거 (`app.js` · `styles.css`)**
  - 물·비누 손위생 6단계 카드(`.hyg-card`)에서 숫자 배지(1~6)와 ①→⑥ 안내 문구를 삭제 — 카드 자체에는 순서 번호가 전혀 보이지 않고, 완료한 카드만 `✓`로 바뀝니다. (상단 `N / 6 · 단계명`·진행 도트·`7 / 7 · 흐르는 물에 손 헹구기`는 유지)
  - 정답 카드를 가리키던 파란 강조 테두리(`.hyg-card.now`)도 제거 — 번호·위치·테두리 어떤 힌트도 없이 손씻기 순서를 스스로 골라야 합니다.
- **🎲 모달을 열 때마다 6개 카드 위치 랜덤 배치 (`hygShuffleOrder`)**
  - Fisher-Yates 셔플로 모달을 열 때마다 배치를 새로 섞고, 직전 배치와 같은 배열이 나오면 다시 섞습니다(매번 확실히 다른 배치).
- **📊 누른 순서도 시험 점수에 포함 (`osceFinish`)**
  - 틀린 순서 카드를 누르면 무경고 원칙 그대로 진행하지 않고 내부 `orderErrors`에 `{ before, tried, at }`로 기록 + 다음 단계 안내 문구만 표시.
  - 손위생 10점 배점: 미실시 `손위생 누락 −10` · 손위생 전 접촉(지연) `손위생 지연 −4` · **`손씻기 6단계 순서 오류` 1회당 −2(최대 −6)**. 최종 성적표 감점 카드에 `손씻기 6단계 순서 오류 N회 — 차례가 아닌 카드를 N회 선택함` 사유와 함께 공개되며, 감점 합 = 100 − 최종 점수 불변식 유지.
  - 연습 HUD 점수에도 1회당 2점(최대 3회 −6점) 반영.
- **⚡ 캐시 무효화**: `index.html`의 모든 `<script src>`·`styles.css`에 `?v=1.1.2` 쿼리, `pwa.js` 서비스 워커 등록 `sw.js?v=1.1.2`.
- **버전·캐시**: 화면·푸터·매니페스트·`NS_APP.version` **v1.1.2** 통일, `sw.js` 캐시 `rnloom-pwa-v1.1.2-2026-12-20-handwash-numberless-shuffle`.
- **검증**: `tests/rnloom_v111_handwash_e2e.py`(v1.1.2 스펙으로 갱신) · `tests/rnloom_osce_quiet_e2e.py` · `tests/rnloom_v111_scroll_keep_e2e.py` · 라이브 3곳 검증.

## 2026-12-20 🐞 v1.1.1 — 홈 히어로 버튼 정리 · OSCE 스크롤 유지 · 환자 맞춤 OSCE(대사·물품·처치·돌발) · 물·비누 손씻기 6단계+물 헹구기 그래픽

- **🎨 홈 히어로 액션 정리 (`app.js` · `styles.css`)**
  - `🎲 실전 모의시험` 아래 혼자 가로로 꽉 차게 늘어나던 `✍️ 차팅 연습` 버튼을 `.hero-actions`(`display:flex; flex-wrap:wrap; gap:8px; align-items:center`) 안에 넣어 두 버튼 모두 자연스러운 폭·같은 높이(40px)로 정렬. 844px 이상에서는 한 줄 나란히, 390px에서는 자연스럽게 줄바꿈.
  - 히어로 바로 아래 중복 진입 배너(`#home-charting` 별도 카드) 제거 — `id="home-charting"`은 히어로 안의 `✍️ 차팅 연습` 버튼으로 이동.
- **📜 OSCE 준비물·선택지 클릭 시 스크롤 맨 위 튐 수정 (아이폰 Safari 포함 · `app.js`)**
  - `render()` 전후로 window 스크롤과 내부 스크롤 컨테이너(`.lab-scroll`, `.osce-brief-page`, `.gfx-modal` 등)의 `scrollTop/scrollLeft`를 캡처·복원. `data-sig`(단계 시그니처)가 바뀌는 전환은 맨 위에서 시작. iOS Safari 대비 `requestAnimationFrame` 재확인 포함.
- **🩺 OSCE 환자 맞춤 시나리오 대폭 확장 (`osce-scenario-data.js` · `app.js`) — 30종 전 술기 공통**
  - **환자 상태 모디파이어 19종**: 라텍스·요오드·페니실린·아스피린·모르핀·반창고/테이프 알레르기, 소아·고령, 고열·저혈압·호흡곤란(SpO₂ 저하)·빈맥·서맥·고혈압, 항응고제 복용·금식(NPO)·고칼륨혈증·극심한 불안·출혈 경향. EMR 단서에 자동 반영.
  - **환자 확인·설명 대사 선택 스텝(talk)**: 매 판 환자 이름·연령·알레르기·불안·바이탈에 맞는 “지금 이 환자에게 할 말”을 고르는 단계가 사정 스텝 다음에 배치.
  - **랜덤 돌발 반응 이벤트 11종(event)**: 통증·어지럼·출혈·SpO₂ 저하·발진/두드러기·구역/구토·거부·보호자 질문·테이프 알레르기·오한·화장실 요구 — 시나리오 아크(C는 급성 이벤트 위주)에 따라 풀이 달라지고 위치·보기 순서도 매번 랜덤.
  - **환자 맞춤 처치 분기(cond)**: 모디파이어에 따라 라텍스 프리 장갑, 요오드 대체 소독, 금기 약물 보류·보고, 소아 체중 기준, 고열·저혈압·저산소 대처, 항응고제 주의, 금식·고칼륨 등 처치 분기 스텝이 추가.
  - **환자 조건별 준비물(prep) 분기**: 라텍스 알레르기 → `비라텍스(니트릴) 장갑` 정답 + `멸균 라텍스 장갑` 함정(선택 시 무경고 내부 기록 → 성적표 ‘라텍스 장갑 준비 오류 · 라텍스 알레르기 환자에게 라텍스 장갑을 준비함’ 감점 공개), 요오드 알레르기 → `클로르헥시딘 소독솜` / `포비돈 요오드 솜`, 테이프 알레르기 → `저자극(실리콘) 테이프` / `일반 반창고`, 소아 → `소아용 혈관 카테터(24G)`·`소아용 커프 혈압계`·`소아용 유치도뇨관(8~10Fr)`·`소아용 직장튜브(10~12Fr)`, 고칼륨혈증 → `하트만액(칼륨 함유)` 함정.
  - 조합 가지수: 기본 시나리오 120종 × 돌발 이벤트 11종 × (환자 조건 19종+기본) = **26,400+ 조합**.
- **🧼 물·비누 손씻기 6단계 순서 수행 + 흐르는 물 헹구기 그래픽 (OSCE 물·비누 손위생)**
  - 모달을 열면 6단계 카드가 섞여 나오고, ①~⑥ 올바른 순서대로 눌러야 진행(틀린 순서는 무경고 내부 기록·안내). 단계마다 손바닥·손등·손깍지·손가락·엄지·손끝 동작을 다섯 손가락이 살아있는 해부학 비율 SVG 일러스트(손톱·주름·음영)로 표시.
  - 6단계 완료 시 자동으로 **7단계 💧 흐르는 물에 손 헹구기** 화면: 세면대·수도꼭지·애니메이션 물줄기·입체 비눗거품·두 손이 비벼지는 그래픽, `꾹 눌러서 물에 손 헹구기` 버튼을 꾹 누르는 동안(약 2.2초) 게이지·거품 씻김이 실시간 진행되며 100%에서 손씻기 완료.
- **⚡ 캐시 무효화**: `index.html`의 모든 `<script src>`·`styles.css`에 `?v=1.1.2` 쿼리, `pwa.js` 서비스 워커 등록 `sw.js?v=1.1.2`, `sw.js` `skipWaiting()`+`clients.claim()`+navigate 네트워크 우선 유지.
- **버전·캐시**: 화면·푸터·매니페스트·`NS_APP.version` **v1.1.2** 통일, `sw.js` 캐시 `rnloom-pwa-v1.1.2-2026-12-20-hero-fix-scroll-keep`.
- **검증**: `tests/rnloom_hero_fix_result.json` 9/9 · `tests/rnloom_v111_scroll_keep_result.json` 34/34 · `tests/rnloom_v111_patient_branch_result.json` 16/16 · `tests/rnloom_v111_handwash_result.json` 42/42 · `tests/rnloom_osce_scenario_e2e.py` 57/57 · `tests/rnloom_osce_quiet_e2e.py` 340/340 · `tests/rnloom_charting_v110_e2e.py` 37/37 · 라이브 3곳 검증.

## 2026-12-20 🎭 v1.1.0 — 랜덤 임상 시나리오(스토리형) OSCE · ✍️ 차팅(간호기록지) 실전 연습 · 🔍 차팅 읽기·해석 · 🔴 커뮤니티 새 글 알림 · 글쓰기 수정

- **🎭 OSCE 실전 모의시험 — 랜덤 임상 시나리오(스토리형) 전면 고도화 (`osce-scenario-data.js` 신설 · `app.js` · `styles.css`)**
  - 30종 전 술기 × 4가지 임상 시나리오(A 안정·협조형 / B 알레르기·처방 불일치·금기 발견형 / C 시술 중 급성 이상반응형 / D 고령·불안·보호자·의사소통 난이도형) = **120종 시나리오**. 연속 응시 시 직전 시나리오를 피해 랜덤 배정하고, 환자 연령·조건에 맞는 시나리오만 선택합니다(`arcOk`).
  - **하나로 이어지는 스토리 흐름**: ① 인계 & 병실 진입(직전 근무자 인계 카드 + 환자 첫 대사 + EMR·바이탈 단서) → ② 물품 준비 + **환자 사정·대화 판단 스텝** → ③ 술기 중 **시술 중 반응 이벤트** → ④ **보고·간호기록(SBAR) 마무리 스텝** → 성적표.
  - **무경고 원칙 유지**: 진행 중(prep·run) 점수·감점·정오·경고 없음. 시험 종료 성적표(`done`)에서 최종 점수·감점 요인 목록과 함께 **'이번 시나리오 핵심 임상 포인트'**(시나리오 배지·인계·첫 대사·EMR 단서·3단계 내 선택/정답/해설·간호기록 핵심 문장·핵심 포인트)를 공개합니다.
  - 감점 항목에 `시나리오 판단 오류`(−3)·`시술 중 반응 오답`(상황 대응 20점 항목)·`보고·기록 오류`(−3)가 추가되어 100점 합산식(감점 합 = 100 − 최종점수) 유지.
  - 검증: `tests/rnloom_osce_scenario_e2e.py` **53/53 PASS** · 기존 `tests/rnloom_osce_quiet_e2e.py` **268/268 PASS**.
- **✍️ 간호기록지(차팅) 실전 연습 (`#/charting` · `charting-data.js` · `charting.js` 신설)**
  - **진짜 병동 차팅지 양식**: 미색 종이 질감 + 파란 줄선·열 구분선 + 병원 차트 헤더(RNLOOM MEDICAL CENTER · 등록번호·환자명·성별/나이·병동/호실·입원일·주진단명·알레르기·담당의·작성일) + 열 구성 `날짜/시간 · 초점(Focus) · 간호기록(D/A/R · SOAP · 서술형) · 서명`. 다크 모드에서는 야간 차팅지 톤으로 전환.
  - **모드 1 — 차팅 작성 연습**: 병동 임상 케이스 **15개**(발열, 수술 후 통증, 낙상, 약물 알레르기, 저혈당, 호흡곤란, I/O 불균형, 유치도뇨, 수혈 반응, 퇴원 교육, 흉관 배액, 기관 내 흡인, 위관영양, 고혈압 보고, 야간 섬망) + **자유 차팅**. 병원 실무 약어 **퀵 삽입 바**(`c/o`, `V/S`, `notified to Dr.`, `c/w`, `f/u`, `apply`, `prn`, `POD #`, `NPO`, `s/p`, `r/o`, `IVS`, `I/O`, `Foley`, `BR`, `O2`, `q`, `ac`, `pc`, `qHS`, `stat` 등) · 형식 전환(DAR·SOAP·서술형) 시 입력 보존.
  - **채점·첨삭 엔진(6항목 100점)**: ① 객관적 수치(BP·BT·HR·SpO₂ 등) 25 · ② 시간·부위·경로·용량 20 · ③ 중재 후 환자 반응(Response) 20 · ④ 의사 보고(Notify 시간·내용·지시) 20 · ⑤ 객관적 표현(모호한 표현 `괜찮아 보임`·`상태 좋음`·`많이 아파함` 등 지적) 10 · ⑥ 초점·작성시간·서명 5 → **내 차팅 ↔ 모범 차팅(DAR·서술형) 나란히 비교** + 케이스별 핵심 차팅 포인트.
  - **모드 2 — 차팅 읽기·해석 연습**: 리얼한 간호기록 **18세트**(발열·수술 후 통증·낙상·약물 반응·저혈당·호흡곤란·I/O·Foley·수혈·퇴원교육·흉관·흡인·위관영양·고혈압·섬망·CVC·인슐린·태아심음). 환자 이름·나이·등록번호·호실·바이탈 수치가 **매번 랜덤**으로 바뀌고 병원 약어가 기록에 포함됩니다. 해석 문제 3문항(① 약어·기록 해석 ② 이상 징후·우선순위 ③ 누락·오류 찾기) → 풀이 후 **약어 풀이표 + 상세 임상 해설 + 문항별 피드백**.
  - 진입 경로: **학생 홈 카드·히어로 버튼**(`#home-charting`) + **간호사 실무 대시보드 카드**(`#nurse-tool-charting`) 양쪽. 기록은 `ns.charting`(study_data 동기화)에 저장.
  - 검증: `tests/rnloom_charting_v110_e2e.py` **37/37 PASS** (390×844 / 844×390 / 1280×800 × 라이트/다크 넘침 0·콘솔 오류 0).
- **🔴 커뮤니티 새 글 빨간 점(●) 알림 + ✏️ 글쓰기 무반응 버그 수정 (`community.js` · `app.js` · `styles.css`)**
  - 앱 진입·포커스 복귀·45초 주기로 최신 글을 가볍게 조회해, 마지막으로 커뮤니티를 본 시각(`ns.communitySeen.at`, study_data 동기화)보다 새 글이 있으면 하단 **커뮤니티 탭** 아이콘 우측 상단에 빨간 점 표시. 본인 글만 새로 올라오면 표시하지 않고, `#/community` 진입 즉시 읽음 처리·빨간 점 제거.
  - **글쓰기 무반응 수정**: '글 등록' 버튼을 입력 검증만으로 disabled 시키지 않고 언제든 누를 수 있게 변경(부족하면 메시지+오류 토스트+해당 칸 포커스). `input`·`change`·`keyup`·`compositionend`·`blur`와 제출 시점에 **DOM 입력값을 직접 읽어** 한글 IME/iOS Safari 이벤트 누락에도 동작. iOS 키보드가 올라와도 시트 푸터(글 등록)가 가려지지 않게 `visualViewport`에 맞춰 높이 동기화 + 시트 헤더 `⌨ 완료`(키보드 내리기) 버튼 추가. 목록 백그라운드 갱신이 작성 중인 모달을 다시 그리지 않도록 가드.
  - 검증: `tests/rnloom_community_v110_e2e.py` **34/34 PASS** (실제 글 등록→목록 반영→삭제, 건의사항 등록→삭제, IME 조합·DOM 폴백·링크 차단, 키보드 높이 390×420 레이아웃, 빨간 점 표시→진입 즉시 제거→새로고침 유지).
- **버전·캐시**: 화면·푸터·매니페스트·`NS_APP.version` **v1.1.0** 통일, `sw.js` 캐시 `rnloom-pwa-v1.1.0-2026-12-20-osce-scenario-charting`, 앱 셸에 `osce-scenario-data.js`·`charting-data.js`·`charting.js` 추가.

## 2026-12-19 💊 알약 DB 150종 확장 + 🤖 Gemini Vision AI 사진 판독 + 📚 의학용어 2,987개(4년제 커리큘럼)

- **알약 낱알 참고 DB 150종 (`pill-db.js` 신설 · `nurse.js`)**: 병동·외래·응급실 다빈도 경구약 150종을 12개 계열 — 진통·해열·소염(15) · 항생제·항진균·항바이러스(18) · 심혈관·혈압(17) · 이상지질혈증(8) · 당뇨(13) · 위장관(17) · 신경·정신건강(20) · 호흡기·알레르기(10) · 항응고·항혈소판(9) · 이뇨제(5) · 내분비·스테로이드(8) · 비뇨·통풍·기타(9) — 으로 확충. 각 항목에 `cat`(계열 키)·`cls`(세부 약효군)·`effect`(약효·적응증)·`caution`(간호 핵심 주의사항: HR/BP 확인, 저혈당·출혈 주의, 식전/식후 등)·`timing`(복약 시점)을 추가하고, 색상 11종(흰색·노랑·주황·분홍·빨강·초록·파랑·갈색·보라·회색)·모양 7종(원형·타원형·장방형·캡슐·팔각형·사각형)·분할선 필터 + **계열 필터**를 추가했습니다. 검색은 각인·제품명·성분·효능·주의사항까지 대상이며, 약 카드마다 `효능`·`⚠ 간호 주의`·복약 시점·식약처 검색 링크를 표시합니다.
- **🤖 AI 알약 사진 자동 판독 (`functions/api/pill-identify.js` + `nurse.js`)**: 사진 업로드 후 `🤖 AI 알약 자동 판독하기` 버튼 → 클라이언트 캔버스에서 **최대 1024px JPEG(품질 0.84)** 로 압축해 `POST /api/pill-identify` 호출 → Gemini Vision(`gemini-3.5-flash-lite`, 폴백 `gemini-flash-lite-latest`·`gemini-3.8-flash`)이 **구조화 JSON**(관찰 색상·모양·분할선·앞/뒷면 각인·설명 + 추정 제품명·성분 후보)으로 응답 → 프론트가 150종 DB와 대조(각인 55 · 성분·제품명 42 · 색상 10 · 모양 8 · 분할선 6점)해 **후보 TOP 1~3(일치도 % · 제품명 · 성분 · 효능 · 간호 주의 · 복약 시점)** 를 카드로 표시하고 `이 약으로 목록 필터`·`식약처 상세 검색 ↗` 버튼을 제공합니다. 안전 안내(약사·공식 낱알검색 최종 확인)와 오늘 남은 판독 횟수 표시.
  - 서버: `env.GEMINI_API_KEY`(Cloudflare Pages Secret, `rnloom`·`nursemate` 두 프로젝트에 등록)를 `x-goog-api-key` 헤더로만 전달(URL·응답·에러에 비노출) · 요청 크기 제한 약 2.6MB(data URL, 413 `TOO_LARGE`) · IP당 일일 한도 15회(`env.PILL_AI_DAILY_LIMIT`로 조정, 429 `DAILY_LIMIT`) · 타임아웃 28초 · Gemini 429→`GEMINI_RATE`, 인증 오류→`GEMINI_AUTH`, 비정상 JSON→`GEMINI_FAIL` · 404 모델은 다음 폴백 모델로 자동 재시도 · CORS(GitHub Pages origin 허용, OPTIONS 204). GitHub Pages에서는 `https://rnloom.pages.dev/api/pill-identify` 로 호출합니다.
  - `sw.js`: 앱 셸에 `pill-db.js` 추가, `/api/` 요청은 기존대로 **Network-only(캐시 제외)**.
- **📚 의학용어 단어장 2,987개 (기존 404개 ID·`ns.terms.srs` 기록 그대로 유지)**: 4년제 간호학과 4년 커리큘럼을 과목별로 확충 — 해부생리학 366 · 약리학 335 · 병리·진단검사 357 · 기본간호학 495 · 성인간호학 431 · 모성·아동·응급 299 · 정신·지역사회·간호관리·윤리·법규 310 · 의학용어 어원(접두사·어근·접미사) 394. 모든 신규 카드에 발음(`pr`)·임상 예문(`ex`), 어원 과목은 어원(`et`)까지 포함하며 중복 용어를 제외했습니다. `terms-data.js`에 2,583장을 추가했습니다.
  - **대용량 렌더 최적화**: `전체 카드 목록`은 처음 **60장만 렌더**하고 `더 보기 · 다음 60장 (현재 60 / 2987장)` 버튼으로 60장씩 추가합니다(과목·모드·검색어 변경 시 초기화, `termsInfo()`에 `listLimit`·`listOpen` 추가). 검색은 과목 전체에서 동작합니다.
- **🍀 튜토리얼 8/8 학년별 진도 설정 가로·태블릿 2컬럼 레이아웃**: 아이폰 듀오 가로(844×390) 등에서 본인 학년 카드가 50%만 차지하고 술기 체크리스트가 1줄로 찌그러지던 문제를 수정 — 680px 이상에서 왼쪽(`본인 학년 선택` + 간결한 안내 + 배정 요약)·오른쪽(`1~4학년` 탭 + 전체 높이로 펼쳐진 30종 체크리스트, 내부 스크롤) 2컬럼 그리드. 844×390에서 체크리스트 6종 이상, 900×720에서 14종, 1280×800에서 20종이 한눈에 보입니다(390×844 세로는 기존 그대로).
- **검증**: `tests/rnloom_pill_ai_e2e.py` 56/56 PASS(150종 DB·계열/색상/모양/분할선 필터·AI 모의 응답·후보 매칭·압축·에러 처리·백엔드 함수 단위 11종·390×844/844×390/1280×800 라이트/다크) · `tests/rnloom_terms_tut_pop_e2e.py` 180/180 PASS(2,987개·과목별 250+·페이지네이션 60→120·검색 초기화·튜토리얼 8/8 가로 포함).

## 2026-12-19 📚 의학용어 과목별 확충(404개) · v1.0.0 튜토리얼 전면 업데이트 · ⚙ 설정 팝오버

- **의학용어 단어장(`#/terms`) 과목별 탭 분리 · 404개 확충**: `terms-data.js`에 과목 키(`s`)를 추가하고 10개 탭 **전체 · 해부생리학 · 약리학 · 병리·진단검사 · 기본간호학 · 성인간호학 · 모성·아동·응급 · 정신·지역사회 · 의학용어 어원 · 내 단어**로 나눴습니다. 기존 80개(`d01`~`d80`)는 ID·망각곡선 기록(`ns.terms.srs`)을 그대로 유지하며 과목을 매핑했고, 324개를 새로 보강해 총 **404개**(해부생리학 57 · 약리학 42 · 병리·진단검사 55 · 기본간호학 93 · 성인간호학 41 · 모성·아동·응급 29 · 정신·지역사회 23 · 의학용어 어원 64 + 기존 기본 덱)로 늘렸습니다. 카드마다 **예상 발음(`pr`) · 어원(`et`) · 임상 예문(`ex`)** 을 함께 넣어, 뜻을 보면 발음·어원·임상 예문이 바로 나옵니다.
  - 과목 탭별 카드 수 배지 · **검색**(용어·뜻·어원·임상 예문, 과목 탭 안에서 동작) · **학습 진행률 바**(외운 카드 / 과목 카드 수, 마스터 수) · 보기 모드 `오늘 복습 / 전체 카드` · 내 카드 추가(→ 내 단어 탭) · 카드 삭제 · 망각곡선 간격 반복(`헷갈림 10분 · 보통 · 완벽`) 모두 과목 탭과 연동. `terms.custom` / `terms.srs` 저장 형식은 기존 그대로 호환합니다.
  - 전체 카드 목록은 과목별로 묶어 보여 주고, 검색 결과 수를 표시합니다. `NS_DEBUG.termsInfo()`에 `subject · mode · q · scope · queue · counts · subjects`를 추가했습니다.
- **v1.0.0 기준 튜토리얼 전면 업데이트**: 실제 화면 캡처 7장을 최신 v1.0.0 UI로 새로 촬영해 교체 — `assets/tutorial/{home,checklist,osce,terms,hours,nurse,install}.webp`(780×1688, 모바일 390×844@2x). 각 슬라이드 제목·설명을 지금 사이트 기준으로 다시 썼습니다:
  1. 학생 홈 — 30종 술기(공식 20 + 확장 10) · 국시 3탭 · 학년 퀵바
  2. 체크리스트 · 타이머 · 환자 멘트 음성 · 감독관 채점
  3. 실전 OSCE 모의시험 — 무경고 진행 + 최종 감점 사유 성적표
  4. 의학용어 과목별 단어장 — 8개 과목 탭 · 망각곡선 복습
  5. 이수시간 1,080시간 실시간 카운터 · 졸업 D-Day
  6. 현직 간호사 실무 4종 — 투약 계산기 · 3교대 · SBAR · 알약 검색
  7. 커뮤니티 · 건의 · 홈 화면에 추가(PWA)
  8. 마지막 슬라이드 — 내 학년별 진도 선택 → 시작하기
  - 예전에 쓰던 `timer.webp · rn.webp · lpn.webp`는 저장소에서 삭제하고, `sw.js` 앱 셸 목록도 새 7장으로 교체했습니다.
- **⚙ 설정 팝오버(드롭다운) 개편**: `⚙ 설정` 버튼(홈 헤더 · 상단 내비 · 각 페이지 상단 도구)을 누르면 별도 `#/settings` 페이지로 이동하지 않고, **설정 버튼 바로 아래 우측 정렬 팝오버**가 열립니다. 뷰포트 밖으로 나가지 않도록 자동으로 위치를 보정하고(공간이 부족하면 위로 또는 화면 안쪽으로), 아래를 담았습니다: 화면 테마(`☀️ 라이트 / 🌙 다크 / 🖥 시스템 자동`) · 모드 전환(`🎓 학생 ↔ 🩺 간호사`) · 내 정보 관리(`#/profile`) · 홈 화면에 추가(`#/install`) · 튜토리얼 다시 보기(`#/tutorial`) · 비즈니스·제휴 문의(`#/contact`) · 로그아웃. 바깥 영역 클릭 · `Escape` · 설정 버튼 재클릭 · 메뉴 이동 시 자동으로 닫힙니다. 기존 `#/settings` 해시로 직접 들어오면 홈으로 보내고 팝오버를 열어 줍니다(호환 유지).
- **`sw.js` 캐시 버전**: `rnloom-pwa-v1.0.0-2026-12-19-terms-tut-pop` 로 올려 구버전 캐시(옛 단어장·옛 튜토리얼 이미지)가 남지 않게 했습니다.

## 2026-12-19 🚀 v1.0.0 첫 출시 — 학생/간호사 탭 분리 · 현직 간호사 실무 4종 · 가입 필수항목 개편 · 공통 푸터/개인정보

- **학생 / 간호사 탭 분리**: 설정의 `🎓 학생 모드 ↔ 🩺 간호사 모드 전환` 메뉴, 학생 홈 상단 `🩺 간호사 탭으로 이동 →`, 간호사 페이지 상단 `🎓 학생 탭으로 이동 →`. 가입 시 소속(`현직 간호사` → 간호사 모드, 그 외 → 학생 모드)으로 기본 모드를 정하고, 전환한 모드는 `localStorage(ns.nursing.mode)` + `profiles.study_data(nursing.mode)`에 저장됩니다.
- **현직 간호사 페이지(`#/nurse`)** — 토스 스타일 대시보드 + 도구별 집중 화면 4종
  1. `💉 투약 속도·용량 계산기`(`#/nurse/calc`): 수액 gtt/min · mL/hr(분 단위 입력 지원), 소아 mg/kg/day·1회 용량·mL 환산, 고위험 약물 프리셋(Dopamine·Norepinephrine·Dobutamine·Heparin·Insulin)의 `mcg/kg/min ↔ mL/hr` 양방향 계산과 권장 범위 경고
  2. `📋 3교대 근무표 & 수당 계산기`(`#/nurse/shift`): 월간 달력 셀 탭으로 D → E → N → OFF → 지움 순환 입력, 일요일·공휴일 표시, 통상시급·야간/휴일/연장 가산율 입력 시 수당 자동 계산, `study_data` 동기화
  3. `📝 인수인계(SBAR) · 병동 루틴`(`#/nurse/sbar`): 환자별 S·B·A·R 저장·수정·삭제·원클릭 복사, 출근→인수인계→투약→퇴근 16항목 루틴 체크리스트
  4. `💊 알약 사진·낱알 식별`(`#/nurse/pill`): 사진 촬영/업로드 후 1×~3× 확대 미리보기에서 보며 색상·모양·분할선·각인으로 즉시 필터(병동 다빈도 26종 참고 DB), 식약처 의약품안전나라·약학정보원 낱알검색 바로 열기
- **회원가입 필수항목 개편**: `직업 여부 · 현재 소속 구분`(간호학과 재학 중 · 간호학과 졸업자 · 현직 간호사 · 간호조무사 과정·준비생 · 간호학과 입학 준비생 · 기타)을 **필수**로 변경. `간호학과 재학 중`은 **학년(1~4학년)과 학교가 모두 필수**, 그 외는 선택 사항. Supabase `profiles_affiliation_type_check`에 `grad`·`rn_nurse` 추가, `cm_author_badge()` 배지 라벨·관리자 미니앱 `AFF` 라벨 맵 동기화.
- **관리자 미니앱 프로필 사진 수정**: 미니앱 샌드박스가 외부 도메인 이미지를 막는 문제를 `GET /api/avatar?path=…` 프록시(avatars 버킷 화이트리스트 검증 + 바이너리 스트리밍)로 해결. 회원 목록·확대 모달·커뮤니티/건의 작성자 아바타가 모두 `api/avatar` 상대 경로를 사용합니다.
- **공통 최하단 푸터**: 로그인/회원가입·학생/간호사 홈·단어장·커뮤니티·건의·기록·설정·내 정보·이수시간·국시 등 모든 일반 페이지 최하단(실습·OSCE 풀스크린 제외, 5탭 바 위 겹침 없음)에 `개인정보 처리방침(#/privacy 전용 페이지)` · `관련 웹사이트` · `비즈니스·제휴 문의(#/contact)` · 공식 SNS 로고 버튼(Instagram·YouTube·X·Naver Blog, `brand-links.js` URL 슬롯 — 빈 채널은 "공식 채널 오픈 준비 중이에요" 안내) · `v1.0.0` 표기.
- **테스트**: `tests/rnloom_v100_features.py` **68/68 PASS**(가입 필수항목·모드 전환·실무 4종·푸터/개인정보·6기종 라이트/다크), 기존 전체 E2E 658항목 0 FAIL, 관리자 E2E **71/71 PASS**(`/api/avatar` 프록시 검증 포함).

## v1.0.0 — 통합 실습 플랫폼

### 1) 술기 30종 — 공식 핵심기본간호술 20종 + 확장 임상 술기 10종
- **공식 핵심기본간호술 20종**(`data-1.js`~`data-4.js`): 활력징후 측정, 경구투약, 근육주사, 피하주사, 피내주사, 정맥 수액 주입, 수혈요법, 간헐적 위관영양, 단순도뇨, 유치도뇨, 배출관장, 수술 전·후 간호, 입원관리하기, 보호 장구 착용 및 폐기물관리, SpO₂·심전도 모니터, 비강 캐뉼라 산소요법, 기관 내 흡인, 기관절개관 관리, 기본 심폐소생술 및 제세동기 적용(총 500단계·암기카드 100장·상황 시나리오 80단계).
- **확장 임상 술기 10종**(`extra-skills-data.js`, 번호 21~30 · `extra: true` · 목록에서 '확장' 배지로 공식 20종과 구분):
  21 12유도 심전도(ECG) 부착 · 22 혈당측정(BST) & 인슐린 펜 · 23 무균 상처·욕창 드레싱 · 24 비위관(L-tube) 삽입·고정·확인 · 25 중심정맥관(CVC) 드레싱·관리 · 26 흉관 배액(Chest tube) 관리 · 27 분만·태아심음 청진 · 28 신생아 기본 간호 · 29 BLS·제세동기 심화(팀 CPR) · 30 말초정맥관(PIV) 삽입·유지관리.
  각 15단계(핵심·팁 포함) · 감점 포인트 · 암기카드 5장 · 상황 시나리오 4단계 · 실습 트레이 퀴즈(선택/수치/순서)를 갖추어 기존 술기와 동일한 3가지 모드(체크리스트·타이머·암기)로 연습할 수 있습니다. 그래픽 실습은 OSCE 실전 모의시험에 포함됩니다.

### 2) 첫 진입 튜토리얼 → 학년별 내 진도 선택 → 홈 학년 퀵바
- 첫 가입·첫 진입(또는 `? 도움말` · 설정 팝오버의 **튜토리얼 다시 보기**)에서 실제 사이트 화면을 캡처한 7장(`assets/tutorial/{home,checklist,osce,terms,hours,nurse,install}.webp`)과 직관적 설명으로 사용법을 안내합니다. 마지막 8번째 화면은 학년별 진도 선택입니다.
- 마지막 단계는 **1·2·3·4학년 탭에서 공식 20종 + 확장 10종을 직접 체크**해 “내가 이미 배운 술기 / 앞으로 배울 술기”를 학년별로 정리하는 진도 선택 화면입니다. `시작하기`를 누르면 홈으로 이동합니다.
- 홈 상단 퀵바 **`전체 | 1학년 | 2학년 | 3학년 | 4학년`** 으로 그 학년에 배정한 술기만 골라 연습할 수 있고, 배정한 술기가 없으면 “아직 배정한 술기가 없어요 · 진도 설정하기” 안내를 표시합니다. 학년별 진도는 언제든 `진도 설정`(`#/grades`)에서 수정합니다.
- 진도·튜토리얼 완료 상태는 `localStorage`(`ns.nursing.grades`, `ns.nursing.tutorial`)와 `profiles.study_data`에 저장·동기화됩니다.

### 3) 실전 모의시험(OSCE) — 공식 20종 × 10케이스 = 300개 임상 케이스
- 술기별로 다양한 임상 상황 10가지를 제공합니다: 소아·영유아(보호자 동반), 임신·산후, 고령, 수술 직후, 응급실, 외래, 만성질환, 알레르기, 환자 거부·불안, 수치 변형 등.
- **현실적인 확률 가중치**: 각 케이스에 나이대 가중치(`ageW`)와 성별 확률(`sex`/`sexP`)을 적용합니다. 예) 산후 도뇨·임신성 당뇨·임신 중 수혈은 **100% 여성**, 전립선비대 도뇨는 **100% 남성**, COPD·낙상·전립선은 60~80대, 소아 천식·세기관지염은 5~12세(영아는 1~3세) 등.
- **성별 × 연령대별 한국 이름 풀**(소아·10대·20~30대·40~50대·60대 이상, 남/여 각 12개)에서 환자의 성별·나이에 어울리는 이름을 자동 생성합니다.
- 환자 이름·병실·등록번호·알레르기·바이탈·처방 수치가 매번 달라지고, 병실 SVG·실시간 모니터·EMR 차트·돌발 상황·OSCE 성적표(100점, 합격 80점)를 제공합니다. 확장 술기 10종은 공식 케이스가 없어 모의시험 선택 화면에는 공식 20종만 표시됩니다.

### 4) 회원가입·인증 개선
- **비밀번호 눈 모양 토글**: 로그인 비밀번호, 회원가입 비밀번호·비밀번호 확인 입력창, 관리자 미니앱 로그인에 👁 보기/숨기기 버튼(44px 터치 타깃, `aria-label`·`aria-pressed`).
- **비밀번호 확인 실시간 피드백**: 확인칸이 비밀번호와 다르면 즉시 빨간색 “비밀번호가 일치하지 않습니다. 다시 확인해 주세요.”, 같으면 초록색 “비밀번호가 일치합니다.”를 표시하고 불일치 시 가입을 차단합니다.
- **직업 여부·현재 소속 구분은 선택정보 동의와 무관하게 필수**이며, `간호학과 재학 중`은 학년·학교가 모두 필수입니다. 그 외 소속은 학교·학년이 선택 사항이고, 목록에 없으면 `기타 (직접 입력)`으로 적습니다. (v1.0.0)
- **선택 정보 동의**(이름·나이·성별·직업 여부)를 체크해야만 입력칸이 열리며, 열린 항목은 모두 필수 입력입니다. 미체크 시 입력 없이 가입할 수 있습니다.
- 선택정보 체크 옆에 **“이용자 연령대·진로·소속 분포를 바탕으로 간호학과·간호조무사 맞춤 학습 기능, 난이도 구성, 신규 콘텐츠 우선순위 등 서비스 개선을 위해 수집됩니다.”** 목적을 안내하고 개인정보 처리방침과 일치시키었습니다.
- **중복 이메일 가입 차단**: Supabase `signUp` 응답의 `identities` 빈 배열 / “User already registered” / `user_already_exists` 감지 시 인증 안내 화면으로 넘기지 않고 **“이미 가입된 이메일입니다. 로그인 또는 비밀번호 재설정을 이용해 주세요.”** 로 차단·안내합니다. 로그인 화면에 **비밀번호 재설정 메일 받기**(`recover`)를 추가했습니다.

### 5) 기존 기능 (그대로 유지)
- **3가지 모드**: 체크리스트(+순서 맞추기 퀴즈·환자 멘트), 실기 타이머·셀프/감독관 채점, 암기 카드(취약 카드). 그래픽 인터랙티브 실습(물품 준비 트레이·홀드 게이지·핫스팟·원형 소독·각도 슬라이더·멸균 포·폐기물 분리·혈압계 판독)은 OSCE 실전 모의시험에 포함됩니다.
- **👩‍⚕️ 감독관 채점(2인 1조)** · **🗣️ 환자 안내 멘트 220개 + TTS** · **📝 단계별 평가표 메모**.
- **🧠 의학용어 망각곡선 단어장 404개 · 과목별 10탭**(#/terms) · **📊 실습 기록 대시보드·배지 50종**(#/record, 9개 카테고리별 보기) · **🎓 간호조무사 국시 모듈**(#/lpn: 가이드·105문항·모의고사·오답노트·이수시간 트래커) · **🏫 간호학과 이수시간·졸업기준 트래커**(#/hours, 간호사 국시 탭 상단 링크·기록>내 계정에서 진입).
- **소속 구분**: 회원가입·프로필 수정 선택지에 `간호조무사 과정·준비생` 포함(관리자 대시보드 도넛·필터·표 라벨 동일).
- **계정**: 자동 로그인(기본 ON, `refresh_token` 자동 갱신), 프로필 수정(이름·나이·성별·소속·학교), 프로필 사진(Supabase Storage `avatars`, 본인 폴더만), 회원 탈퇴, 관리자 미니앱(`apps/nursemate-admin/` — 회원·수요조사 / 이수시간·학교 통계 탭).

### 6) 멀티 디바이스 · UI 겹침 수정
- `data-device="phone|fold|tablet|desktop"` 자동 감지(600px 미만 phone · 600~839px fold · 840~1199px tablet · 1200px+ desktop, iPad/터치 768px+는 tablet).
- 아이폰 듀오·폴더블 펼침(600~839px) 2단 워크스페이스(실습 진행 화면·물품 준비 화면)에서 **처방·쟁반(왼쪽)과 물품 보관함(오른쪽)의 배치가 어긋나 빈칸·겹침이 생기던 문제**를 수정했습니다.
- 튜토리얼·학년별 진도 화면의 하단 버튼이 목록·설명을 가리던 고정(sticky) 풋터를 일반 흐름으로 바꿔 겹침을 없앴습니다.
- 좁은 폰(360~390px)에서도 홈 학년 퀵바 5개가 한 줄에 겹침·가로 스크롤 없이 표시되도록 조정했습니다.
- `100dvh`, `env(safe-area-inset-*)`, 입력창 16px 이상, `touch-action:none`·`overscroll-behavior:contain`, 최소 터치 영역 44px 유지.

### 검증 (v1.0.0)
- `tests/nursing_skills_e2e.py` — 로컬 E2E: 데이터 무결성(30종·650단계·카드 150장·시나리오 120단계·OSCE 200), 3가지 모드·실습·기록·국시·이수시간·게이트/인증/스티어링, v1.0.0 신규 항목(눈 토글, 비밀번호 확인 실시간 문구, 학교 필수, 선택정보 토글, 중복 이메일 차단, 튜토리얼 7장·학년별 진도·퀵바, 확장 술기 10종, OSCE 200·가중치·이름 매칭), **전 기종(360·390·680·720·768·840·1024·1280px) UI 겹침 0·가로 넘침 0** 검증. 콘솔 오류 0건.
- `tests/nursing_skills_e2e_live.py`(GitHub Pages) · `tests/nursing_skills_e2e_live_pagesdev.py`(https://rnloom.pages.dev) — 같은 스위트로 라이브 검증.
- `tests/nursemate_admin_e2e.py` — 관리자 미니앱 백엔드 보안 + 두 탭 UI + 자동 로그인/토큰 갱신 + 비밀번호 눈 토글 검증.
- 스크린샷: `browser/nursing-skills/`, `browser/nursing-skills-live/`, `browser/nursing-skills-pagesdev/`, `browser/nursemate-admin/`.

```bash
LD_LIBRARY_PATH=/workspace/.deps/usr/lib/x86_64-linux-gnu python3 tests/nursing_skills_e2e.py
```

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 진입 페이지 (앱 셸) — `extra-skills-data.js` 포함 |
| `styles.css` | 전체 스타일 (라이트/다크 모드, phone·fold·tablet·desktop 반응형, UI 겹침 수정 포함) |
| `data-1.js`~`data-4.js` | 공식 핵심기본간호술 1~20번 데이터(500단계·암기카드 100장·시나리오 80단계) |
| `extra-skills-data.js` | **v1.0.0 확장 임상 술기 10종(21~30)** — 150단계·암기카드 50장·시나리오 40단계·실습 트레이 퀴즈(`NS_LAB` 21~30) |
| `scripts-data.js` | 공식 20종 환자 안내 멘트 220개 — TTS 음성 가이드 원본 |
| `terms-data.js` | 의학용어 덱 **2,987개**(8개 과목 + 어원, 발음·어원·임상 예문) — 과목별 망각곡선 단어장 · `NS_TERM_SUBJECTS` |
| `lab-data.js` | 공식 20종 실습 트레이 데이터(어휘 33·수치 12·순서 17단계 + 오답 물품 후보) |
| `gfx-data.js` | 공식 20종 그래픽 인터랙티브 시뮬레이터 데이터(그래픽 단계 58개·컴포넌트 9종) |
| `osce-data.js` | **랜덤 OSCE 임상 케이스 300개(30종 × 10케이스)** — 나이대 가중치(`ageW`)·성별 확률(`sex`/`sexP`)·성별×연령대 한국 이름 풀(`namePools`)·동적 케이스 생성 |
| `pill-db.js` | **알약 낱알 참고 DB 150종** — 12개 계열·색상 11종·모양 7종·각인·분할선·효능·간호 핵심 주의사항·복약 시점 (`NS_PILL_DB`) |
| `functions/api/pill-identify.js` | **AI 알약 사진 판독** Cloudflare Pages Function — Gemini Vision 구조화 JSON, 요청 크기·일일 한도 제한 |
| `illustrations.js` | 일러스트레이션 라이브러리 — 술기 30종 컬러 의료 아이콘(확장 10종 포함), 물품 아이콘 123종, 실습 무대 SVG 13종 |
| `lpn-data.js` | 간호조무사 국가시험 데이터 — 시험 가이드·이수시간 기준·5지선다 105문항 |
| `schools-data.js` | 31개교 학교 데이터(`NS_SCHOOLS`) — 검색 선택·기본 기준 |
| `auth.js` | Supabase Auth(REST) 회원가입 게이트 — 이메일 인증, 필수/선택 동의, 학교 필수, 비밀번호 눈 토글·확인 문구, 중복 이메일 차단, 개인정보 처리방침, 프로필·학습기록 동기화, 회원 탈퇴 |
| `app.js` | 라우터·3탭 내비게이션(홈·단어장·기록)·3가지 모드·실습 집중 모드·단어장·기록·배지 50종·감독관 채점·TTS·메모·튜토리얼/학년별 진도/퀵바·`NS_DEBUG` |
| `assets/` | 플랫 의료 일러스트(hero·study·record·patient·nurse WebP) |
| `assets/tutorial/` | **v1.0.0 튜토리얼용 실제 화면 캡처 7장**(home·checklist·osce·terms·hours·nurse·install WebP, 780×1688) |

## 셀프 채점 규칙 (참고용)

- 배점: 일반 단계 1점, 필수(*) 단계 2점
- `수행` = 만점, `감점`(수행했으나 미흡) = −1점, 미체크(미수행) = 0점
- 제한 시간 1분 초과마다 −1점(최대 −5점), 무균술 위반 −2점
- 80점 이상이면서 필수 항목 누락이 없으면 합격(PASS). 학교별 평가표에 따라 기준은 달라질 수 있습니다.

## 콘텐츠 출처

- 한국간호교육평가원, 『간호교육인증평가 핵심기본간호술 평가항목 프로토콜』 제4.1판 (2017. 2) — 공식 20종의 항목명, 난이도, 수행시간, 필요장비·물품, 단계별 수행항목, 핵심(*) 항목
- 각 술기의 성취목표·관련 선행지식은 프로토콜 원문을 따랐고, `감점 포인트`·`이론적 근거`(암기 카드)·`상황 시나리오`는 프로토콜의 주의사항과 기본간호학 표준 내용을 바탕으로 정리했습니다.
- **확장 임상 술기 10종**은 3·4학년 전공·시뮬레이션 실습에서 다루는 내용을 기본간호학·성인간호학·모성간호학·아동간호학 표준 교재와 임상 지침(BLS/AHA, KABONE 감염관리 지침 등)에 맞추어 정리한 학습용 콘텐츠이며, 공식 평가항목 20종과는 구분됩니다.
- 참고: 2022학년도 입학생부터 KABONE 핵심간호술은 18항목으로 개편되었습니다(수술 전·후 간호, 입원관리하기, 보호 장구 착용 및 폐기물관리 빠짐 / 통증관리, 욕창관리 및 낙상예방간호, 배액관 관리 포함). 본 사이트의 공식 20종은 전통적으로 사용되어 온 20항목(제4.1판) 기준입니다.

## 단독 웹 호스팅으로 옮기기

이 폴더(`apps/nursing-skills/`)의 파일 전체를 그대로 올리면 됩니다. 모든 경로가 상대 경로라 하위 경로 배포(예: `https://example.com/nursing/`)에서도 그대로 동작합니다.

- **GitHub Pages**: 저장소에 이 폴더 내용을 푸시 → Settings → Pages → Branch 선택.
- **Cloudflare Pages / Netlify / Vercel**: Build command 없음, Output directory를 이 폴더로 지정해 배포.
- **로컬 확인**: `python3 -m http.server 8000` 후 `http://localhost:8000/`.

## 2026-12-19 점검 리포트 정리 (v1.0.0 표기 유지)
- **홈 단순화**: `간호조무사 국가시험 준비`·`간호학과 이수시간 · 졸업기준` 진입 카드를 제거하고 `학년 퀵바 → 히어로 → 검색 → 술기 목록`으로 정리. 이수시간 진입은 `간호사 국시` 탭 상단(`#rn-hours-entry`)과 기록 > 내 계정(`#acc-hours-link`)에 유지.
- **RN/LPN 가이드**: 서두·재요약 문단과 중복 표 행을 제거(RN은 스탯 카드 2장 + 개요 표 3행 + 과목 표 + 2028 콜아웃, LPN은 개요 표 + 과목 표). LPN 이수시간의 총합 중복 박스 삭제.
- **#/hours**: 상단에 **군돌이(전역일 계산기) 스타일 실시간 이수시간 카운터** — **입학년월·졸업년월(YYYY-MM)만 고르면 즉시 자동 저장**되고 입학년월 1일~졸업년월 말일 전체 재학 기간 기준으로 소수점 7자리 %(`48.2314567%`), 누적 이수 시간, 남은 시간, 졸업 D-Day가 1초마다 자동 갱신(토스 스타일 굵은 숫자·블루 진행 바·라이트/다크). 기이수 시간·날짜별 임상실습 기록 합산 토글은 접기 영역(`세부 설정`) 안에 유지하고, 예전 `start/end`(또는 `startDate/endDate`) 저장값은 입학·졸업년월로 자동 변환해 호환. `⏱ 실시간 자동`↔`📝 수동 기록` 모드 전환, 기존 날짜별 기록·봉사시간 트래커는 접기/펼치기로 유지. 설정(`ns.nursing.pace`)은 `profiles.study_data`로 크로스 브라우저 동기화.
- **임상실습 이수시간 전국 공통 고정**: 간호학과 임상실습 목표는 31개 대학 모두 **1,080시간 고정**(봉사시간 목표만 학교별 공식 기준·직접 입력). 상단 상태를 1줄(`학교 미선택 · 임상실습 1080h (전국 공통) · 봉사 40h · 핵심술기 80점`)로 압축, `학교가 목록에 없어요 (직접 입력)` 아코디언은 기본 접힘(학교 선택 시 숨김).
- **단어장**: `오늘 복습` 숫자는 히어로 1곳만 표시, `내 카드 추가`는 기본 접힌 아코디언.
- **튜토리얼·SEO**: 04번 슬라이드를 `간호사 국시`로 교체, 튜토리얼 이미지 7장을 현행 3탭 UI로 재촬영. 게이트 인트로·`#seo-intro`·`<meta>`·JSON-LD를 "3가지 모드(체크리스트·타이머·암기) + OSCE 실전 모의시험 그래픽 실습"으로 정정하고 간호사 국시·이수시간 트래커 안내를 반영.
- **배지 50종**: 개수 유지, 50개 아이콘을 모두 고유 이모지로 교체, `전체 보기`는 9개 카테고리별로 정돈.
- **손위생 UI 개편(모의고사·실습)**: 작은 HUD 칩 대신 화면 상단 전용 액션 바 — `🧼 물·비누 손씻기` / `🧴 손세정 (알코올)` 큰 버튼(높이 44~50px) + 상태 배지(미실시 앰버 `손위생 필요 · −2점` / 완료 에메랄드 `손세정 완료` + 토스트). 390px 세로는 2줄 101px, 720~900px 가로는 1줄 56~62px로 병실·처방 영역을 가리지 않음.
- **UI 디테일**: 한글 `word-break: keep-all`, RN/LPN 서브탭 `모의고사`, 하단 첫 탭 `홈`, 게이트 개인정보 안내 1줄 요약 + `자세히` 토글(기본 접힘, 모바일 첫 화면에 로그인 버튼 노출), 소속 구분 `간호조무사 과정·준비생` 추가, 관리자 1024px 회원 표 조치 열 잘림 해소.

## 2026-12-19 🤍 Toss 스타일 모던 UI 전면 개편 (라이트 · 다크 모드)

- **디자인 시스템**: 화이트 서페이스(`#FFFFFF`) + 라이트그레이 배경(`#F2F4F6`) + 얇은 1px 구분선(`#E5E8EB`) + 절제된 그림자 + 굵은 제목(Pretendard/Apple SD Gothic Neo) + 블루 포인트 컬러(`#3182F6`)로 전체 화면을 재정비했습니다. 기존 파스텔/민트 둥근 박스와 과한 그림자·글로우를 걷어내고, 홈·게이트·술기(체크리스트·타이머·암기)·OSCE 모의시험·RN/LPN 국시·이수시간·단어장·기록/배지·튜토리얼·모달/토스트를 같은 토큰으로 통일했습니다.
- **라이트/다크 토큰**: `:root`/`html[data-theme="light"]` 와 `html[data-theme="dark"]` 에서 `--bg · --surface · --surface-2 · --border · --text · --text-2 · --text-muted · --accent · --ok · --danger · --warn-*` 및 기존 별칭(`--card · --ink · --line · --key`…)을 모두 재정의해, 모든 화면·SVG·차트·진행률 바가 라이트·다크 양쪽에서 그대로 동작합니다. 다크 모드는 `#101214` 배경 · `#181B20` 카드 · `#22262D` 입력/서피스2 · `#2A2F38` 구분선 · 고대비 텍스트.
- **화면 테마 전환(`ns.theme`)**: `theme.js` 가 테마를 관리합니다. `라이트` / `다크` / `시스템 자동` 3지선다 세그먼트를 **게이트 화면 상단**, **홈 헤더(모바일)·PC 상단 내비**, **기록 > 화면 테마 카드**에 두어 언제든 즉시 전환할 수 있습니다. 선택값은 `localStorage` `ns.theme` 에 저장(`light`/`dark`/`system`)되고, `시스템 자동`은 `prefers-color-scheme` 을 따르며 OS 설정이 바뀌면 즉시 반영됩니다. `<head>` 인라인 스크립트로 첫 페인트 전에 테마를 적용해 깜빡임이 없고, `meta[name=theme-color]` 도 함께 전환됩니다.
- **OSCE 손위생 액션 바**: 기존 직관적 액션 바(큰 버튼 2개·앰버/에메랄드 상태 배지·44px↑ 터치 영역·높이 규칙)는 그대로 유지하며, 다크 모드에서는 눈부심 없게 어두운 앰버/에메랄드 톤으로 보정했습니다.
- **튜토리얼 스크린샷**: `assets/tutorial/*.webp` 7장(home·checklist·timer·rn·osce·hours·lpn)을 새 Toss 스타일 UI로 재촬영해 교체했습니다.
- **관리자 미니앱(`apps/nursemate-admin/`)**: 같은 Toss 토큰·타이포·1px 구분선·라이트/다크 모드로 전면 개편하고 헤더에 동일한 `화면 테마` 토글을 추가했습니다. 도넛(소속 구분) 팔레트도 새 팔레트로 정리해 다크 모드 대비를 확보했고, 1024px 회원 표 조치 열 최적화는 그대로 유지했습니다.
- **유지 항목**: 버전 표기 `v1.0.0`, SEO 메타(`google-site-verification`, `naver-site-verification`), 모든 기능·라우트·로직·문구는 변경 없이 유지했습니다. 새 파일 `theme.js` 가 추가되었습니다.

## 2026-12-19 🔊 환자 멘트 연속 자동 재생 · 🧼 손위생 버그 수정

- **환자 안내 멘트 연속 자동 재생(iOS Safari)**: 멘트마다 `new Audio()`를 새로 만들어 `ended` 뒤 `.play()`를 호출하면 iOS Safari가 사용자 제스처 밖 재생을 `NotAllowedError`로 막아, 단계만 넘어가고 소리가 나지 않던 문제를 고쳤습니다. 앱 전역에서 **단일 `HTMLAudioElement` 1개만 생성해 재사용**하고(첫 탭에서 unlock → 이후 `ended` 뒤에도 같은 엘리먼트의 `src`만 바꿔 `play()`), `loadedmetadata`로 읽은 실제 길이에 맞춰 안전 타이머를 조정합니다. MP3 재생이 거부되거나 파일이 없는 환경(미니앱 등)에서는 `speechSynthesis`로 폴백하고, 둘 다 재생할 수 없으면 자동 진행을 멈추고 안내 문구를 표시합니다(무음으로 헛돌지 않음). 체크리스트의 `환자 멘트` 화면과 암기 탭 `환자 안내 멘트 듣기` 경로가 같은 코드를 씁니다.
- **손위생(물·비누 손씻기)**: 준비(prep) 화면에서 `initGfxStep`이 `lab.phase !== 'run'`으로 조기 반환해 손위생 모달의 `누르고 있는 동안 문지르기` 홀드가 반응하지 않던 버그를 고쳤습니다(홀드를 단계와 무관하게 최우선 바인딩). 또 점수 갱신(`syncScoreDom`)이 새 손위생 상태 배지(`#hud-hyg`)의 마크업을 덮어써 `손위생 ✗`로 바꾸던 코드를 제거했습니다.
- **E2E 추가**: `T1~T20`(iOS 정책 시뮬레이터 · 실제 MP3 재생 `paused=false` · `currentTime>0` · `ended` 후 다음 트랙 실제 재생 · speech 폴백 · 무음 차단 안내), `H1~H11`(OSCE·일반 실습 준비/진행 화면에서 물·비누 홀드 → 헹구고 말리기 → `✓ 손씻기 완료` · 손세정 → `✓ 손세정 완료` · −2점 반영 · 배지 유지), `F6b`(오디오 맵 MP3 207개 파일 실존 확인).


## v8.0 고도화 데이터·스크립트
- `extra-skills-plus.js` — 확장 임상 술기 10종(21~30) 23단계·암기카드 10장·환자 멘트 6큐 보강
- `clinical-deep-1.js` · `clinical-deep-2.js` · `clinical-deep-3.js` — 전 30종 병태생리·약리·미생물/무균·해부·정상치·금기·합병증·OSCE 판단(`NS_DEEP`)
- `osce-extra-data.js` — 확장 술기 10종 OSCE 임상 케이스 100개(총 300케이스·30종) + 활력징후 판단 근거
- `qa-deep-lpn.js` · `qa-deep-rn.js` · `qa-deep-data.js` — 간호조무사 105문항·간호사 100문항 오답 선지별 감별 해설
- `gfx-deep-data.js` — 둔부·정맥·피내·도뇨·혈압·흡인 해부 표식 및 확장 10종 그래픽 실습 단계
- 검증: Playwright E2E(크로스 브라우저 학습 진도 동기화·프로필 사진 업로드→관리자 연동 포함)

## 2026-12-19 💬 v10.0 — 커뮤니티 · 건의사항 독립 탭 + 관리자 커뮤니티 관리 + 비즈니스 제휴 문의

- **하단 5탭 내비게이션**: `홈 · 단어장 · 커뮤니티 · 건의 · 기록` (Toss 스타일, 390px 한 줄·라이트/다크).
- **커뮤니티 탭(`#/community`)**: 전국 간호학과 학생·준비생·현직 간호사 자료·실습 팁·국시 노하우 공유 게시판. 카테고리(`전체 / 실습·술기 팁 / 국시·자료 공유 / 학교·병원 질문`) + 검색 + 글쓰기·댓글·좋아요·본인 글 수정/삭제·신고.
- **건의사항 탭(`#/feedback`)**: 불편·버그 / 기능 건의 / 기타 + 처리 상태 배지(`접수됨 / 검토 중 / 반영 완료`) + 관리자 공식 답변 아코디언.
- **프라이버시**: 게시글·댓글·건의 작성자는 **프로필 사진 + 소속 뱃지**(`OO대학교 2학년 재학 중` · `OO병원 간호사 근무 중` · `간호학과 입학 준비 고등학생` 등)만 표시. 이메일·실명·나이·성별·IP·회원 ID는 일반 사용자 RPC 응답에 포함되지 않음(PostgreSQL SECURITY DEFINER RPC + RLS).
- **금칙어 감시**: 기존 정규화 우회 검사 + Supabase `banned_words` 테이블(126개 시드) 실시간 차단(ㅅㅂ·시.발·URL·전화번호 포함). 신고·의심 글은 `flagged`/`report_count`로 자동 표시.
- **설정·내 정보 분리**: `#/settings`(화면 테마 · 내 정보 관리 · 학년별 진도 설정 · 사용법 튜토리얼 · 이수시간·졸업기준 · 🤝 비즈니스·제휴 문의), `#/profile`(계정·로그아웃). 상단 헤더 도구는 아바타+⚙️ 설정, 와이드에서는 통합 바 `[Rnloom] · [5탭] · [프로필 · 설정 · ? 도움말]`.
- **비즈니스 · 제휴 문의(`#/contact`)**: 대학·학과 도입, 기관 협업, 광고·제휴 문의. `POST /api/contact`(Cloudflare Pages Function `functions/api/contact.js`) → Brevo Transactional API. `BREVO_API_KEY`(Secret)·`CONTACT_TO_EMAIL`·`CONTACT_FROM_EMAIL`은 서버 환경변수에만 존재하며 프론트엔드·에러 메시지에 절대 노출되지 않음. Reply-To는 이용자가 입력한 회신 이메일. 길이·이메일 형식·금칙어·허니팟·IP 레이트 리밋(10분 3건) 검사.
- **OSCE·실습 3단 flex 셸**: prep/run/done 화면을 상단 바(lab-top) + 가운데 스크롤(lab-scroll) + 하단 푸터(lab-footer)로 분리해 폴더블 가로(844×390)에서도 고정 바가 물품 카드를 가리지 않음.
- **관리자 미니앱(`apps/nursemate-admin/`)**: `커뮤니티 · 건의 관리` 탭 추가 — 글/댓글 상세·숨김/삭제·작성자 계정 정지/IP 차단 연결, 건의사항 상태 변경·공식 답변 등록/수정, 금칙어 목록 추가/삭제, ⚠️ 의심/신고 자동 하이라이트.
- **관리자 API(`apps/nursemate-admin/app.py`)**: `GET /api/community`, `POST /api/community/hide`, `POST /api/community/delete`, `POST /api/feedback/set`, `POST /api/banned-words/add`, `POST /api/banned-words/delete` (모두 관리자 JWT claim 검증 RPC만 호출).

## 2026-12-19 🩺 OSCE 실전 모의시험 — 무경고 진행 · 최종 성적표에 감점 요인 일괄 공개

- **시험 진행 중(prep·run) 점수·감점·경고 완전 숨김**: 상단 HUD의 실시간 점수(`100점` 등)·점수 게이지 제거(타이머·진행 단계·체크리스트/로그/처방 버튼만 유지).
- **손위생 액션 바 무경고화**: `⚠ 손위생 필요`·`미실시 −2점` 경고 배지/문구 제거 → `🧼 물·비누 손씻기` · `🧴 손세정 (알코올)` 버튼만 표시. 학생이 스스로 실시하면 조용히 `손위생 실시함`만 표시.
- **중간 피드백 제거**: 물품 오선택(경고색 없이 조용히 제외)·누락·처방 미확인, 단계 선택/수치/순서 오답, 돌발 상황 오답, 그래픽 술기(체온계·핫스팟·혈압계·멸균포·각도·폐기물 등) 오류 시 토스트·정답/오답 배너·감점 문구를 띄우지 않고 내부 감점 로그(`{ item, points, reason, stage }`)에만 누적. 체크리스트 드로어에서도 `✗` 실패 상태 숨김.
- **최종 성적표(done) 일괄 공개**: `N점 / 100점`·합격/불합격과 함께 **감점 요인** 목록 카드(요인명·`−N점`·구체적 사유·단계)와 총 감점(`100 − 감점 = 최종점수`)을 한눈에 표시. 감점 0건이면 `감점 요인 없음 · 완벽하게 수행했어요!`
- **검증**: `tests/rnloom_osce_quiet_e2e.py` **180/180 PASS** — 390×844·844×390 × 라이트/다크 4조합 감점/만점 시나리오 + 그래픽 단계 무경고 스모크, 콘솔 오류 0·가로 넘침 0.

## 2026-12-19 📱 v10.7 — PWA(홈 화면에 추가) 앱 최적화 · 실습 체크리스트 해제/삭제 버그 수정

### PWA(홈 화면에 추가 · 앱처럼 쓰기)
- **`manifest.webmanifest`**: `name` Rnloom — 간호술·OSCE·국시 스튜디오 · `short_name` Rnloom · `display: standalone` · `start_url/scope: ./` · `theme_color/background_color: #ffffff` · 아이콘 `assets/logo-192.png`(192) · `assets/logo-512.png`(512, any) · `assets/logo-maskable-192.png` / `assets/logo-maskable-512.png`(maskable, 안전 영역 80% 원 안에 로고 배치) · 바로가기 `OSCE 모의시험`·`단어장`. `index.html` 에 `<link rel="manifest">` 연결.
- **iOS/Android 메타태그**: `viewport-fit=cover`, `apple-mobile-web-app-capable=yes`, `apple-mobile-web-app-status-bar-style=default`, `apple-mobile-web-app-title=Rnloom`, `apple-touch-icon`(logo-192). `theme.js` 가 라이트 `#ffffff` / 다크 `#101214` 로 `<meta name="theme-color">` 를 즉시 갱신.
- **서비스 워커 `sw.js` + `pwa.js`**: 앱 셸(HTML·JS·CSS·아이콘·튜토리얼 이미지 54개) 미리 캐시 — 코드·HTML은 **네트워크 우선(3.5초 타임아웃 후 캐시 폴백)**, 이미지·MP3는 **캐시 우선**. `supabase.co` 등 외부 origin · `/api/` · `/auth` 경로는 **절대 캐시하지 않고 네트워크로만 통과**. 새 배포 시 `skipWaiting()` + `clients.claim()` + 이전 버전 캐시 삭제로 구버전 코드 고착 방지. 오프라인 새로고침 시 캐시된 앱 셸로 열림.
- **standalone UI 안전 여백(`styles.css`)**: `html.is-standalone`(`matchMedia('(display-mode: standalone)')` 또는 `navigator.standalone`) 및 `@media (display-mode: standalone)` 에서 모든 페이지 상단 `env(safe-area-inset-top)` +10px, 하단 탭바 `env(safe-area-inset-bottom)` +8px, `#app` 하단 여유 168px, 홈·게이트 여백 보정.
- **`📱 홈 화면에 추가 (앱처럼 쓰기)` 안내 화면 `#/install`**: 설정 탭 첫 행 `#set-install` · 홈 헤더 📱 아이콘 `#home-install` 로 진입. 상단 히어로(앱 아이콘·혜택) + Chrome/삼성 인터넷 `beforeinstallprompt` 지원 시 원클릭 **`📲 지금 바로 앱 설치하기`** 버튼(수락/취소 결과 안내) + `🍎 아이폰(Safari)` / `🤖 갤럭시(Chrome · 삼성 인터넷)` 탭 전환 3단계 안내(공유 □↑ → 홈 화면에 추가 → 추가 / ⋮·≡ → 현재 페이지 추가 → 홈 화면 → 추가·설치, 단계별 SVG 미니 목업 6종·홈 화면 아이콘 목업) + 설치 후 달라지는 점 + 참고 접기.

### 실습 체크리스트 버그 수정 (여러 번 반복 테스트로 발견)
- **원인 ① 해제한 체크가 서버 동기화 후 되살아남**: `auth.js mergeStudy` 의 `check.*` · `weak.*` 병합이 배열 **합집합(union)** 이라, 체크를 해제하거나 `전체 해제(초기화)` 해도 서버 `study_data`·다른 기기의 옛 배열과 다시 합쳐지며 해제가 사라졌습니다. → 항목별 마지막 의도를 `checkmeta.<id>` · `weakmeta.<id>` 에 `{ on, at }` 로 기록하고 **더 최신 타임스탬프 의도가 이기도록** 병합(`mergeToggledList`). 메타가 없는 예전 데이터는 기존처럼 합집합으로 병합(호환 유지). `전체 해제` 는 해제한 항목마다 `on:false` tombstone 을 남기고 `check.<id> = []` 로 저장합니다.
- **원인 ② 메모 삭제가 동기화 후 되살아남**: 삭제한 메모가 서버의 옛 `memo.<id>` 값과 합쳐지며 다시 나타나던 문제. → `memometa.<id>` tombstone(`{ del, at }`) 추가, 마지막 메모 삭제 시에도 `memo.<id> = {}` 키를 유지하고 `mergeMemoObj` 가 최신 저장/삭제 의도로 병합합니다.
- **원인 ③ 즐겨찾기 해제가 되살아남**: `fav.<id>` 를 삭제하지 않고 `false` 로 저장 + `favmeta.<id>` `{ on, at }` 를 기록해 최신 의도로 병합합니다.
- **원인 ④ 메모 작성 중 초안 유실**: 메모 입력 중 다른 단계를 누르거나 재렌더가 일어나면 저장 전 입력이 사라지던 문제 → `ui.memoDraft` 로 초안을 보존합니다.
- **원인 ⑤ 다른 술기로 이동해도 이전 술기의 하위 탭(환자 멘트·순서 맞추기)이 남음**: 술기 id 가 바뀌면 체크리스트 탭·메모 편집·필수 필터를 초기화합니다.
- **체크리스트 도구 보강**: `★ 필수만` 필터(원래 단계 번호 유지, 필수만 상태에서 `전체 체크` 는 필수 항목만 체크) · `☑ 전체 체크` · `전체 해제` 버튼.
- **검증**: `tests/rnloom_pwa_e2e.py` 55/55 PASS · `tests/rnloom_checklist_e2e.py` 73/73 PASS — 체크→해제→새로고침→서버 병합(두 기기 A/B) 유지, 전체 체크/해제, 필수만 필터, 메모 작성/초안/수정/삭제, 취약 카드·즐겨찾기 해제 전파, 공식 1·10번 + 확장 21·30번 반복, 타이머 체크리스트(자가/감독관·844×390), OSCE 체크리스트 드로어, TTS 재생/정지 반복, 콘솔 오류 0. (기존 `rnloom_no_ptr` 20/20 · `rnloom_scroll_audit` 105/105 · `rnloom_pace` 63/63 PASS)
