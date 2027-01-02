# 포트폴리오 상세 R1 검수

[승인 원본 8e396fb](../../../figure-design/portfolio-visual-r1/README.md) · [구현 a2fba76](https://github.com/zae-park/zae-park.github.io/commit/a2fba763b09656214e08505617ac4a798bcb2db2) · [DEV](https://zae-park.github.io/dev/portfolio-preview/) · [Pages #382](https://github.com/zae-park/zae-park.github.io/actions/runs/53147417427)

첫 화면의 카드 순서와 패널 내비게이션은 유지했다. 상단에는 분류와 제목, 바로 아래에 근거 자료와 해설, 핵심 세 항목을 배치했다. 소속·역할과 상세 설명, 원자료는 펼침 영역에서 확인할 수 있다. 산업 8건, 대학원 연구 4건, 개인 3건의 분류를 유지했다. 원본 명세의 PENDING은 시안 등록 당시 상태이며 이후 사용자 승인은 CURRENT에 기록했다.

## 시안과 실행 화면

왼쪽 링크는 승인 시안, 오른쪽은 실제 목록에서 열어 캡처한 패널이다. 1440px 창에서 패널 폭은 900px이다. 비교용으로 세로 높이만 늘려 상세 설명 입구까지 담았다. 실제 화면에서는 머리글과 하단 이동 버튼 사이에서 스크롤한다. 시안의 정적 링크에는 실제 펼침 표시가 붙고, 브라우저 글꼴과 패널 테두리에 따라 줄바꿈과 세로 길이에 작은 차이가 있다.

|프로젝트|900px|390px|대조한 내용|
|---|---|---|---|
|멀티모달 광고 영상 에이전트|[시안](../../../figure-design/portfolio-visual-r1/captures/agent-900.jpg) · [구현](agent-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/agent-390.jpg) · [구현](agent-390.jpg)|작업 DAG와 세 역할을 구분했다. 성과는 미측정으로 표시했다.|
|Large Behavior Model (LBM)|[시안](../../../figure-design/portfolio-visual-r1/captures/lbm-900.jpg) · [구현](lbm-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/lbm-390.jpg) · [구현](lbm-390.jpg)|두 순서와 집계값이 대응한다. 좁은 폭에서는 화살표가 아래로 향한다.|
|CDP 계정 매칭|[시안](../../../figure-design/portfolio-visual-r1/captures/cdp-900.jpg) · [구현](cdp-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/cdp-390.jpg) · [구현](cdp-390.jpg)|가상 레코드의 일치 속성과 실제 최대 비율이 분리된다.|
|심박 검출 및 분류|[시안](../../../figure-design/portfolio-visual-r1/captures/ecg-beat-900.jpg) · [구현](ecg-beat-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/ecg-beat-390.jpg) · [구현](ecg-beat-390.jpg)|필터 전후 파형, 회귀 구조와 검출·분류 수치가 연결된다.|
|PhysioNet Challenge 2021|[시안](../../../figure-design/portfolio-visual-r1/captures/physionet-2021-900.jpg) · [구현](physionet-2021-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/physionet-2021-390.jpg) · [구현](physionet-2021-390.jpg)|검증 점수와 채널별 순위를 구분했다. 세부 구조는 확대가 필요하다.|
|Diffusion 광고 이미지 생성|[시안](../../../figure-design/portfolio-visual-r1/captures/ad-diffusion-900.jpg) · [구현](ad-diffusion-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/ad-diffusion-390.jpg) · [구현](ad-diffusion-390.jpg)|세로·가로 원본과 조건별 상품 비교에 잘림이 없다.|
|이기종 ECG 분류|[시안](../../../figure-design/portfolio-visual-r1/captures/ecg-devices-900.jpg) · [구현](ecg-devices-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/ecg-devices-390.jpg) · [구현](ecg-devices-390.jpg)|데이터 범위별 대조군과 강조 막대의 방향이 다르게 나타난다.|
|ECG 파형 Captioning|[시안](../../../figure-design/portfolio-visual-r1/captures/ecg-captioning-900.jpg) · [구현](ecg-captioning-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/ecg-captioning-390.jpg) · [구현](ecg-captioning-390.jpg)|파형 아래 토큰 순서와 PoC 지표가 구별된다.|
|혼합 전이학습 (BTL)|[시안](../../../figure-design/portfolio-visual-r1/captures/blended-transfer-900.jpg) · [구현](blended-transfer-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/blended-transfer-390.jpg) · [구현](blended-transfer-390.jpg)|네 시점의 혼합비와 목표 도달 epoch가 별도 축에 표시된다.|
|Slim-net: MRI 경량화|[시안](../../../figure-design/portfolio-visual-r1/captures/slim-net-900.jpg) · [구현](slim-net-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/slim-net-390.jpg) · [구현](slim-net-390.jpg)|U-net 대비 비율과 원래의 skip 연결을 보존했다.|
|치과 CT 재구성|[시안](../../../figure-design/portfolio-visual-r1/captures/ct-mar-900.jpg) · [구현](ct-mar-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/ct-mar-390.jpg) · [구현](ct-mar-390.jpg)|학습 쌍과 단계별 단면이 압축 없이 보인다.|
|병렬영상 MRI 학습 Workflow|[시안](../../../figure-design/portfolio-visual-r1/captures/mri-workflow-900.jpg) · [구현](mri-workflow-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/mri-workflow-390.jpg) · [구현](mri-workflow-390.jpg)|전체 방식과 보정 전후의 축을 구분했다. 복소수 흐름은 원본으로 확인한다.|
|zae-engine|[시안](../../../figure-design/portfolio-visual-r1/captures/zae-engine-900.jpg) · [구현](zae-engine-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/zae-engine-390.jpg) · [구현](zae-engine-390.jpg)|파형과 실행 계층의 종횡비를 유지했다.|
|zae-labeler|[시안](../../../figure-design/portfolio-visual-r1/captures/zae-labeler-900.jpg) · [구현](zae-labeler-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/zae-labeler-390.jpg) · [구현](zae-labeler-390.jpg)|세 과제와 입력·주석·라벨의 두 행이 구별된다.|
|zae-vis|[시안](../../../figure-design/portfolio-visual-r1/captures/zae-vis-900.jpg) · [구현](zae-vis-900.jpg)|[시안](../../../figure-design/portfolio-visual-r1/captures/zae-vis-390.jpg) · [구현](zae-vis-390.jpg)|파일별 범위와 검증 건수의 배치가 유지된다. 확대 이동을 확인했다.|

## 실제 화면 판독

[데스크톱 다크](agent-1440-dark.jpg) · [태블릿 라이트](blended-transfer-768-light.jpg) · [태블릿 다크](cdp-768-dark.jpg) · [모바일 다크](agent-320-dark.jpg) · [핀치 후 이동](zoom-mobile.jpg)

두 폭에서 15쌍씩 대조하고, 태블릿·다크 모드와 확대 상태는 위 대표 화면을 추가로 확인했다. 다크 모드에서도 분석 영역의 흰 바탕과 기준색을 유지했다. 차트는 HTML과 CSS로 구성해 수치와 축이 화면에 맞춰 배치된다. 검토한 화면에서 화살표와 주변 레이블의 새로운 충돌은 보이지 않았다. 좁은 화면에서는 시안처럼 Knowledge 등의 항목명이 두 줄로 나뉜다. 보조 눈금은 최소 10 CSS px로 작고, 축소한 DAG와 모델 내부 글자는 기본 배율에서 읽기 어렵다. 이미지에는 원본 열기, 맞춤, 확대·축소, 드래그와 키보드 이동을 제공한다. 래스터의 최대 세부 정보는 원본 해상도에 한정된다.

## 자동 검증

- [검사 코드](check.mjs) · [120개 조합별 기록](review.json). Chromium 1440·768·390·320px × 라이트·다크 × 15개. 제목, 본문 시각 자료의 텍스트, 캡션, 요약, 막대 너비와 클래스 대조 통과. 이미지 디코딩 오류와 가로 넘침 없음. 글자 크기 측정은 HTML 기준이며 원본 이미지 내부는 제외한다.
- 390px 라이트에서 펼침 자료 포함 이미지 링크 41개를 탭했다. 현재 원본 URL과 확대 이미지 일치, 키보드 확대와 닫기 후 패널 유지 확인. zae-vis에서는 두 손가락 확대와 한 손가락 이동 후 크기 및 위치 변화를 확인했다. 실제 기기 대신 Chromium 터치 에뮬레이션을 썼으며 로컬 검수 중 외부 폰트 요청은 차단했다.
- 승인 문서의 파일 SHA256 25건 일치. 시안 스크린샷은 검수 전용이다. 운영 빌드와 DEV 빌드 모두 정적 검사 통과, dist/portfolio-preview 미생성 확인.

## 재현

저장소 루트에서 의존성 설치 후 실행한다. 아래 서버가 실행 중일 때 별도 터미널에서 마지막 명령을 실행한다. 캡처와 JSON을 다시 쓴다.

```sh
npm run build && npm run check && test ! -e dist/portfolio-preview
npm run build:preview && BLOG_PREVIEW=1 npm run check
site=$(mktemp -d)
ln -s "$PWD/public-preview" "$site/dev"
python3 -m http.server 8056 --bind 127.0.0.1 --directory "$site"
# 별도 터미널
CHROMIUM_PATH=/usr/bin/chromium node docs/handoff/reviews/portfolio-r1/check.mjs
```

## 배포 및 인계

GitHub Pages #382에서 build와 deploy가 모두 success로 종료됐다. 배포 ID 9005972401의 ref는 dev, SHA는 a2fba763b09656214e08505617ac4a798bcb2db2이다. 공개 URL 재확인 시 실행 환경의 CONNECT 프록시가 403을 반환했다. 따라서 캡처는 로컬 DEV 빌드 기준이며 공개 URL의 최종 응답과 실기기 동작은 독립 검수에서 확인할 항목이다. REVIEW로 인계하며 main에는 반영하지 않았다.
