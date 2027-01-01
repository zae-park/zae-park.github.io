# 포트폴리오 R3 대표 자료와 설명 재검수

[독립 검수 요청](../portfolio-r2-independent-20270102.md) · [DEV 목록](https://zae-park.github.io/dev/portfolio-preview/) · [이미지 SHA256](sha256.txt) · [측정 기록](report.json)

기준 dev 1fc8819에서 목록, 분류, 네 가지 요약 항목, 패널 동작을 유지했다. 이기종 ECG는 원본과 동일하고 나머지 14건의 HTML에서 자료와 설명을 조정했다. 원본 파일 변경이나 새 그림 제작은 없다. 기존 공개 그림을 다른 프로젝트의 성과로 전용하지 않았다.

## 프로젝트별 근거와 실제 화면

같은 폭에서 R2와 R3의 그림 설명까지 스크롤한 패널을 비교한다. 1440px 창의 실제 패널은 900px이다. 짧은 패널은 끝까지 스크롤되며 화면 상단에 앞 문장의 일부가 남을 수 있다. 각 디렉터리에서 최초 화면은 open, 대표 자료는 scroll, 추가 자료는 extra로 구분한다.

|프로젝트|판단과 근거|1440 라이트|390 라이트|320 다크|
|---|---|---|---|---|
|[agent](https://zae-park.github.io/dev/portfolio-preview/#project-agent)|실제 DAG가 패널 폭을 쓰도록 역할 카드를 덜어냈다. 선은 작업 간 입출력 의존 관계이며 성능 측정치는 없다.|[전](../portfolio-r2/1440-light/agent-scroll.jpg) / [후](1440-light/agent-scroll.jpg)|[전](../portfolio-r2/390-light/agent-scroll.jpg) / [후](390-light/agent-scroll.jpg)|[전](../portfolio-r2/320-dark/agent-scroll.jpg) / [후](320-dark/agent-scroll.jpg)|
|[lbm](https://zae-park.github.io/dev/portfolio-preview/#project-lbm)|같은 행동 네 가지를 각각 한 번씩 관측한 세션의 시작 순서와 페이지 토큰, 세션 벡터를 연결했다. 구매 여부는 추정하지 않았다.|[전](../portfolio-r2/1440-light/lbm-scroll.jpg) / [후](1440-light/lbm-scroll.jpg)|[전](../portfolio-r2/390-light/lbm-scroll.jpg) / [후](390-light/lbm-scroll.jpg)|[전](../portfolio-r2/320-dark/lbm-scroll.jpg) / [후](320-dark/lbm-scroll.jpg)|
|[cdp](https://zae-park.github.io/dev/portfolio-preview/#project-cdp)|가상 레코드 A와 B는 이메일(+5), A와 C는 전화번호(+4)가 같다. B와 C에는 직접 일치가 없다. 후보 선정과 실제 병합, 계정과 주문의 분모를 구분했다.|[전](../portfolio-r2/1440-light/cdp-scroll.jpg) / [후](1440-light/cdp-scroll.jpg)|[전](../portfolio-r2/390-light/cdp-scroll.jpg) / [후](390-light/cdp-scroll.jpg)|[전](../portfolio-r2/320-dark/cdp-scroll.jpg) / [후](320-dark/cdp-scroll.jpg)|
|[ecg-beat](https://zae-park.github.io/dev/portfolio-preview/#project-ecg-beat)|[원문](../../../../source/portfolio/projects/ecg-beat/index.html)에서 분할 후 구간당 정점 하나를 회귀하는 절차를 확인했다. 그림은 분할 모델과 손실 함수이고 상세에는 검출 파형과 일부 데이터의 평가 행렬을 배치했다.|[전](../portfolio-r2/1440-light/ecg-beat-scroll.jpg) / [후](1440-light/ecg-beat-scroll.jpg) / [상세](1440-light/ecg-beat-extra.jpg)|[전](../portfolio-r2/390-light/ecg-beat-scroll.jpg) / [후](390-light/ecg-beat-scroll.jpg) / [상세](390-light/ecg-beat-extra.jpg)|[전](../portfolio-r2/320-dark/ecg-beat-scroll.jpg) / [후](320-dark/ecg-beat-scroll.jpg)|
|[physionet-2021](https://zae-park.github.io/dev/portfolio-preview/#project-physionet-2021)|네트워크와 인구학적 정보 결합을 먼저 보인다. 데이터셋별 LODO 평가 및 대회 성과는 요약에서 확인한다. 중복 점수 차트와 순위 표를 제거했다.|[전](../portfolio-r2/1440-light/physionet-2021-scroll.jpg) / [후](1440-light/physionet-2021-scroll.jpg)|[전](../portfolio-r2/390-light/physionet-2021-scroll.jpg) / [후](390-light/physionet-2021-scroll.jpg)|[전](../portfolio-r2/320-dark/physionet-2021-scroll.jpg) / [후](320-dark/physionet-2021-scroll.jpg)|
|[ad-diffusion](https://zae-park.github.io/dev/portfolio-preview/#project-ad-diffusion)|[원문](../../../../source/portfolio/projects/ad-diffusion/index.html)의 두 합성 결과를 먼저 제시한다. 상품 합성 전의 손 자세 제어 비교는 상세로 분리했다.|[전](../portfolio-r2/1440-light/ad-diffusion-scroll.jpg) / [후](1440-light/ad-diffusion-scroll.jpg) / [상세](1440-light/ad-diffusion-extra.jpg)|[전](../portfolio-r2/390-light/ad-diffusion-scroll.jpg) / [후](390-light/ad-diffusion-scroll.jpg) / [상세](390-light/ad-diffusion-extra.jpg)|[전](../portfolio-r2/320-dark/ad-diffusion-scroll.jpg) / [후](320-dark/ad-diffusion-scroll.jpg)|
|[ecg-devices](https://zae-park.github.io/dev/portfolio-preview/#project-ecg-devices)|기존 공유 인코더 및 두 손실 경로와 패치 데이터 양에 따른 F1 역전 조건을 대조했다. 변경하지 않았다.|[전](../portfolio-r2/1440-light/ecg-devices-scroll.jpg) / [후](1440-light/ecg-devices-scroll.jpg)|[전](../portfolio-r2/390-light/ecg-devices-scroll.jpg) / [후](390-light/ecg-devices-scroll.jpg)|[전](../portfolio-r2/320-dark/ecg-devices-scroll.jpg) / [후](320-dark/ecg-devices-scroll.jpg)|
|[ecg-captioning](https://zae-park.github.io/dev/portfolio-preview/#project-ecg-captioning)|붉은 true 선과 토큰 열은 정답을 설명한다. 개별 예측 성공 사례로 해석하지 않았다.|[전](../portfolio-r2/1440-light/ecg-captioning-scroll.jpg) / [후](1440-light/ecg-captioning-scroll.jpg)|[전](../portfolio-r2/390-light/ecg-captioning-scroll.jpg) / [후](390-light/ecg-captioning-scroll.jpg)|[전](../portfolio-r2/320-dark/ecg-captioning-scroll.jpg) / [후](320-dark/ecg-captioning-scroll.jpg)|
|[blended-transfer](https://zae-park.github.io/dev/portfolio-preview/#project-blended-transfer)|Y는 원천, K는 목표 데이터다. TL과 BTL을 구분하고 막대가 총시간이 아닌 목표 학습 epoch를 측정함을 명시했다.|[전](../portfolio-r2/1440-light/blended-transfer-scroll.jpg) / [후](1440-light/blended-transfer-scroll.jpg) / [상세](1440-light/blended-transfer-extra.jpg)|[전](../portfolio-r2/390-light/blended-transfer-scroll.jpg) / [후](390-light/blended-transfer-scroll.jpg) / [상세](390-light/blended-transfer-extra.jpg)|[전](../portfolio-r2/320-dark/blended-transfer-scroll.jpg) / [후](320-dark/blended-transfer-scroll.jpg)|
|[slim-net](https://zae-park.github.io/dev/portfolio-preview/#project-slim-net)|[원문](../../../../source/portfolio/grad/slim-net/index.html)의 합성곱 두 층과 한 층, 전치 합성곱과 보간, 5단과 4단의 차이를 복원 경로와 연결했다.|[전](../portfolio-r2/1440-light/slim-net-scroll.jpg) / [후](1440-light/slim-net-scroll.jpg)|[전](../portfolio-r2/390-light/slim-net-scroll.jpg) / [후](390-light/slim-net-scroll.jpg)|[전](../portfolio-r2/320-dark/slim-net-scroll.jpg) / [후](320-dark/slim-net-scroll.jpg)|
|[ct-mar](https://zae-park.github.io/dev/portfolio-preview/#project-ct-mar)|[원문](../../../../source/portfolio/grad/ct-mar/index.html)의 dataset.png 설명으로 좌측 오염 입력, 우측 정답을 확인했다. 실제 희소 투영 복원은 별도 비교다.|[전](../portfolio-r2/1440-light/ct-mar-scroll.jpg) / [후](1440-light/ct-mar-scroll.jpg) / [상세](1440-light/ct-mar-extra.jpg)|[전](../portfolio-r2/390-light/ct-mar-scroll.jpg) / [후](390-light/ct-mar-scroll.jpg) / [상세](390-light/ct-mar-extra.jpg)|[전](../portfolio-r2/320-dark/ct-mar-scroll.jpg) / [후](320-dark/ct-mar-scroll.jpg)|
|[mri-workflow](https://zae-park.github.io/dev/portfolio-preview/#project-mri-workflow)|첫 NMSE에 정규화 평균제곱오차를 풀어 썼다. WF3 구조도와 WF1 대비 비교 조건은 유지했다.|[전](../portfolio-r2/1440-light/mri-workflow-scroll.jpg) / [후](1440-light/mri-workflow-scroll.jpg)|[전](../portfolio-r2/390-light/mri-workflow-scroll.jpg) / [후](390-light/mri-workflow-scroll.jpg)|[전](../portfolio-r2/320-dark/mri-workflow-scroll.jpg) / [후](320-dark/mri-workflow-scroll.jpg)|
|[zae-engine](https://zae-park.github.io/dev/portfolio-preview/#project-zae-engine)|[Trainer 계층](../../../../source/diagrams/zae-engine/trainer-hierarchy.svg)에서 반복 단위와 학습 및 평가 분기를 확인한다. ECG는 전처리 사례다.|[전](../portfolio-r2/1440-light/zae-engine-scroll.jpg) / [후](1440-light/zae-engine-scroll.jpg) / [상세](1440-light/zae-engine-extra.jpg)|[전](../portfolio-r2/390-light/zae-engine-scroll.jpg) / [후](390-light/zae-engine-scroll.jpg) / [상세](390-light/zae-engine-extra.jpg)|[전](../portfolio-r2/320-dark/zae-engine-scroll.jpg) / [후](320-dark/zae-engine-scroll.jpg)|
|[zae-labeler](https://zae-park.github.io/dev/portfolio-preview/#project-zae-labeler)|[공통 계약](../../../../source/_posts/zae-labeler-abstraction.md)에서 isLabeled와 빈 라벨의 한계를 확인했다. 고양이는 표현 비교용 삽화다. 저장소에서 실제 웹 UI 캡처를 확인하지 못해 로고나 GIF로 대체하지 않았다.|[전](../portfolio-r2/1440-light/zae-labeler-scroll.jpg) / [후](1440-light/zae-labeler-scroll.jpg) / [상세](1440-light/zae-labeler-extra.jpg)|[전](../portfolio-r2/390-light/zae-labeler-scroll.jpg) / [후](390-light/zae-labeler-scroll.jpg) / [상세](390-light/zae-labeler-extra.jpg)|[전](../portfolio-r2/320-dark/zae-labeler-scroll.jpg) / [후](320-dark/zae-labeler-scroll.jpg)|
|[zae-vis](https://zae-park.github.io/dev/portfolio-preview/#project-zae-vis)|[Phase 0](../../../../source/diagrams/zae-vis-phase0/context-package-comparison-r2-v21.svg)의 가상 백업 작업에서 필수 규칙과 최신 상태의 역할을 설명한다. 사용자가 중계한 두 파일의 테스트 5건은 별도 검증이다.|[전](../portfolio-r2/1440-light/zae-vis-scroll.jpg) / [후](1440-light/zae-vis-scroll.jpg) / [상세](1440-light/zae-vis-extra.jpg)|[전](../portfolio-r2/390-light/zae-vis-scroll.jpg) / [후](390-light/zae-vis-scroll.jpg) / [상세](390-light/zae-vis-extra.jpg)|[전](../portfolio-r2/320-dark/zae-vis-scroll.jpg) / [후](320-dark/zae-vis-scroll.jpg)|

## 로컬 검수 결과

- [구현 5d8229d](https://github.com/zae-park/zae-park.github.io/commit/5d8229d2d12a91fff4f3c6cae1e8865cb446bc61) 기준 DEV 빌드와 정적 검사 통과. 목록과 상세 패널 코드, 공용 스타일, 확대 기능에는 변경이 없다.
- [브라우저 검사](check.mjs)에서 Chromium의 1440, 768, 390, 320px 폭과 라이트 및 다크 모드의 120조합을 검사했다. 높이 900px 기준 네 항목 모두 그림보다 먼저 화면에 들어왔고 가로 넘침이 없었다. CDP 연결 문구와 점수, 교체 대상 대표 이미지 순서도 검사했다. 모바일 에뮬레이션에서 각 이미지 링크 28개를 탭하고 원본 주소, 확대 후 크기와 닫기를 확인했다.
- [전환 검사](../portfolio-r2/nav.mjs)에서 20회 연속 열기, 뒤로 및 앞으로 이동, 관련 프로젝트, 직접 hash 진입과 닫기를 확인했다. [독립 페이지 검사](../portfolio-r2/direct.mjs)에서 JS가 꺼진 320px 환경의 15건을 펼쳐 확인했다.
- 시각 검수는 네 폭에서 대표 자료를 대조하고 390px에서 추가 자료 7건도 펼쳐 확인했다. 광고 결과는 좁은 폭에서 상하로 바뀌어 두 번째 결과까지 스크롤이 필요하다. 다크 모드에서도 그림의 흰 바탕은 유지된다. 새로 생긴 겹침이나 연결선 가림은 보이지 않았다. DAG와 모델 내부 글자는 작은 화면에서 원본 확대가 필요하다. 240장과 상세 추가 14장을 합쳐 254장이다. 캡처는 외부 글꼴을 차단한 로컬 Chromium 기준이며 실제 휴대폰이나 배포 서버의 화면은 아니다.
- 기존 승인본의 내용과 이미지 파일은 구분해서 검사했다. 상세 HTML에서 참조하는 이미지 28건은 1fc8819의 원본, 소스, 빌드 결과를 바이트 단위로 대조했다. CDP, LBM, 혼합 전이학습의 HTML 도표 자체는 변경하지 않았다.

### 재현

저장소 루트에서 의존성 설치 후 실행한다. 캡처를 다시 실행하면 해당 파일과 report.json을 갱신한다.

```sh
npm run build:preview && BLOG_PREVIEW=1 npm run check
site=$(mktemp -d)
ln -s "$PWD/public-preview" "$site/dev"
python3 -m http.server 8056 --bind 127.0.0.1 --directory "$site"
# 두 번째 터미널
export CHROMIUM_PATH=/usr/bin/chromium
q=docs/handoff/reviews/portfolio-r3
sha256sum -c "$q/sha256.txt"
node "$q/../portfolio-r2/nav.mjs"
node "$q/../portfolio-r2/direct.mjs"
node "$q/check.mjs"
```

## 인계

[GitHub Pages #384](https://github.com/zae-park/zae-park.github.io/actions/runs/53166773688)의 build와 deploy 성공. 배포 ID 9008253940의 ref는 dev, SHA는 5d8229d2d12a91fff4f3c6cae1e8865cb446bc61이다. 실행 환경에서 [공개 CDP 상세](https://zae-park.github.io/dev/portfolio-preview/cdp/) 요청은 403을 반환했다. 공개 화면의 캡션과 기기별 판독성은 독립 검수에서 다시 확인해야 한다. main과 운영 포트폴리오는 변경하지 않았다.
