# zae-engine 7편 통합 검수

[원고와 제작 지침 d2915c3](../../figure-design/engine-series/v1/FINAL-INTEGRATION.md) · [구현 b8b24d05e0274d19bb3b6e70cb7e985f7ad02a9c](https://github.com/zae-park/zae-park.github.io/commit/b8b24d05e0274d19bb3b6e70cb7e985f7ad02a9c) · [Pages 실행](https://github.com/zae-park/zae-park.github.io/actions/runs/51039804476)

[편별 캡처 197장](../../../experiments/engine-series/integration/captures/README.md) · [그림별 설계와 근거](../../../experiments/engine-series/integration/DESIGN.md) · [신규 후보 20종](../../../experiments/engine-series/integration/candidates/) · [고정 버전 실험](../../../experiments/engine-series/README.md)

## 범위와 상태

Codex 자체 검수 후 REVIEW로 인계한다. 7편은 source/_drafts에 유지했다. 8편, upstream 수정 및 main 승격은 범위 밖이다. 프로젝트의 Figure 등록 데이터와 생성기 진입점을 tools/figures/projects.mjs에서 교체해 기존 검사가 실제 7편과 22개 자산을 따라가게 했다. 기존 엔진 코드, 공통 검사 함수, 스킬, 테마, 확대기는 그대로다. 사용하지 않는 종전 SVG는 유실 방지를 위해 남겼다.

승인된 trainer.svg와 addons.svg는 d2915c3의 게시 경로 파일과 바이트가 같다. 신규 후보는 설계표 → SVG 초안 → Chromium 렌더링 검토 → 좌표와 본문 보정 순으로 만들었다. 별도 픽셀 원본이 없는 20종은 후보를 동일한 코드로 출력 경로에 구현했다. 두 경로의 파일 일치는 재현성 검사다. 독립적인 설계 승인 여부는 소유자 검토에 남겨 둔다. [manifest](../../../experiments/engine-series/integration/captures/manifest.json)의 원고와 출력 SHA-256을 대조했고 승인 상태를 임의로 변경하지 않았다.

## 편별 시각·내용 검토

|편|확인한 관계와 보정|읽을 때 주의할 점|
|---|---|---|
|1 전처리|한 샘플의 세 경로와 ECG 네 행의 시간축, 448점 간격 여섯 창을 확인했다. 신호와 라벨은 CSV에서 그렸다. 필드별로 모을 때 x와 y는 적층되고 fn은 리스트로 남는다.|실측은 같은 기록 두 개와 aux 필드다. 세 파일명과 세 사전은 예시다. 320px에서 진폭 눈금은 확대가 필요하다.|
|2 CNN|세 설정을 실행해 단계별 크기를 대조했다. 두 종류의 반복 블록에서 우회선이 합산 지점으로 돌아오고 SE는 블록 뒤에 붙는다. 본문의 연결 문장을 각주 앞으로 옮겼다.|특징 맵의 두께는 개략적이다. 실제 폭은 아래 행의 채널 수를 읽는다. 파라미터 개수는 고정 버전 측정이다.|
|3 AutoEncoder|입력 채널 8→1 변경과 Identity, 분류 출력 미사용을 구분했다. 네 수평 연결은 relu2 입력이고 최하단은 마지막 Stage 출력이다. 각 ∥에는 두 경로가 들어간다. 잠재 표본을 공간으로 복원하는 방향을 캡션에 명시했다.|VAE 그림은 조건이 없는 경우다. CVAE의 두 조건 삽입 지점은 본문에서 설명했다.|
|4 차원 변환|교체 대상 세 경로와 입력을 곱셈에 재사용하는 선을 추적했다. 3×3 행렬을 코드와 통일해 5와 [4,5,6]을 확인했다. 면과 띠로 두 U 구조를 비교했다.|U 그림에 같은 해상도의 연결을 축약했다. 3편에서 결합 연산을 확인할 수 있다. 서로 다른 차원의 모델이 같은 값을 낸다는 주장은 하지 않는다.|
|5 Trainer|실행 계층에서 검증은 선택이고 test_step이 no_grad 안에 있다. 판정은 run_epoch 밖이다. 승인된 배치 그림은 두 번째에 두었다. detach 전후를 같은 손실과 다른 기울기로 비교했다.|두 실험은 택일이다. 승인본의 logging()은 요약 표기이며 실제 사전 전달은 첫 그림과 본문에 표시했다.|
|6 Add-ons|승인본의 아래쪽 클래스 확장과 위쪽 위임, 저장과 기록의 도착점을 확인했다. PrecisionMixer의 loss 조회를 autocast에 넣고 배경 뒤에 가렸던 화살촉을 드러냈다. 열 사이 세 점선은 비교다.|FP16의 주요 연산만 표시한다. warmup과 cosine의 경계를 띄워 이음값을 단정하지 않았다. 수정 후 측정한 학습률이나 CUDA 성능을 제시하지 않는다.|
|7 평가|반열린 구간의 누락 위치, 표준 GIoU의 외접 구간, 후보 간선 3개와 역방향 2개, 교집합 두 쌍을 대조했다. 수식에 P3/G2를 추가했다. 누락 사례의 세 분모는 각각 1, 2, 3이다.|후보 그래프는 가정한 집합이다. 실제 시간축이나 가능 점수로 해석하지 않는다. 이전 비대칭 점수는 사용하지 않았다.|

## 자동 검사 및 실화면 확인

- [Python 출력](../../../experiments/engine-series/integration/captures/snippets.txt)에는 f79eb3c6721cd78b454d74b5ee738dfe43780553, CPU 환경에서 원고별 새 이름 공간에 Python 블록을 순서대로 실행한 결과가 있다. 12개 모두 실행됐다. 함수 정의 블록은 정의 단계까지다. 검증된 실험과 대조했고 upstream 링크의 경로를 checkout에서 확인했다.
- [수식](../../../experiments/engine-series/integration/captures/math.json)과 [360px 레이아웃](../../../experiments/engine-series/integration/captures/layout-360.json)을 확인했다. 모바일에서 길었던 식은 잡음 분포를 본문에 두고 합집합을 U로 정의하고 세 지표를 분리했다. 표시 수식 9개가 320px 안에 들어왔다. 7편의 공통 목차 순서, 각주 대상, 가운데 정렬과 번호를 확인했다.
- [기하 검사](../../../experiments/engine-series/integration/captures/report.json) 오류 0건. [본문 검사](../../../experiments/engine-series/integration/captures/article-report.json) 22종 × 3폭에서 오류 0건, 모바일 폰트 경고 44건. 실제 이미지 720/350/320px와 확대 캡처를 구분해 기록했다. 확대 전 문서 가로 넘침은 없었다.
- Chromium에서 전체 글과 개별 그림, 확대 및 이동 캡처를 열어 확인했다. 두 열의 비교나 U자 대칭은 전체 보기에서, 긴 클래스명과 축 눈금은 확대 후 이동하며 읽기 좋았다. 기본 320px에서는 가장 작은 ECG 눈금이 약 6.52px이고 첫 확대에서 약 11px이다. 세부 눈금에는 추가 확대가 유용하다. 글자 크기를 검사에 맞춰 조정하지 않았다. [기존 뷰어의 핀치·이동 검사](../../../experiments/engine-series/integration/captures/results.json)는 별도 표본에서 수행했다. iOS 및 Android 실기기와 Safari는 확인하지 않았다.

## 재현

[실험 환경](../../../experiments/engine-series/README.md)을 준비하고 루트에서 실행한다. UPSTREAM은 고정 checkout, PYTHON은 해당 환경의 Python, CHROMIUM_PATH는 설치된 Chromium 경로다. 생성기의 기본 출력은 후보 폴더이고 기존 verify-generated는 임시 폴더에서 재생성한다.

```sh
npm ci
node --test tools/figures/core.test.mjs
"$PYTHON" tools/figures/runtime-check.py "$UPSTREAM"
node tools/figures/runtime-compare.mjs
node experiments/engine-series/integration/series.mjs
node tools/figures/verify-generated.mjs
node tools/figures/validate.mjs
node tools/figures/manifest.mjs
npm run build:preview
BLOG_PREVIEW=1 npm run check
node tools/figures/math-review.mjs
node tools/figures/article-review.mjs
node tools/figures/viewer-review.mjs
```

로컬 core 24/24와 런타임 비교, SVG 재생성, 기하 검사, preview 빌드, 정적 검사, 수식, 본문 및 뷰어 검사를 통과했다. 실제 캡처는 로컬 preview 빌드에서 얻었다.

## 배포

구현 커밋의 Blog Pages 실행 51039804476에서 build와 deploy가 모두 success였다. [CI 검사 산출물](https://github.com/zae-park/zae-park.github.io/actions/runs/51039804476/artifacts/17537294419)은 보관 기간이 있으므로 위에 연결한 로컬 캡처를 별도로 저장했다. [DEV 시리즈](https://zae-park.github.io/dev/series/zae-engine/research-framework/)와 첫 글의 공개 주소는 이 환경에서 프록시 CONNECT 403으로 직접 확인할 수 없었다. 로컬에서 동일 경로의 7편과 시리즈 순서를 확인했다. 배포 후 외부 접속 확인과 저자 디자인 승인이 남았다.
