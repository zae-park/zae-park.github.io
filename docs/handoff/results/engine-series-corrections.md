# zae-engine 독립 검수 후속 수정

[작업](../tasks/engine-series-corrections.md) · [구현 b502be734170b740d66cffb9601992a08438c2b5](https://github.com/zae-park/zae-park.github.io/commit/b502be734170b740d66cffb9601992a08438c2b5) · [구현 CI](https://github.com/zae-park/zae-park.github.io/actions/runs/51058458956)

[수정 전후와 22종 전체 캡처](../../../experiments/engine-series/integration/corrections/captures/README.md) · [설계](../../../experiments/engine-series/integration/corrections/DESIGN.md) · [글꼴 진단](../../../experiments/engine-series/integration/corrections/fonts.json)

44f8ccd에서 등록한 화면과 같은 폭으로 다시 촬영했다. Chromium의 1440, 390, 360px 화면에서 본문은 각각 720, 350, 320px다. 기본 및 첫 확대 이미지를 모아 직접 비교하고 ECG는 이동 전후의 뷰어 전체도 비교했다. 동일한 PNG는 이전 파일을 연결했다. 두 승인본의 출력 해시는 유지했다. 아래는 Codex 자체 검수이며 독립 재검토를 요청한다.

## 360px 화면에서 ECG 읽기

행 이름과 범위를 같은 쪽으로 모으고 시간 눈금을 0, 5, 10초로 줄였다. 두 CSV의 2,500개 신호·라벨과 창 경계를 공유한다. 마지막 창은 실제 신호가 있는 260점만 그려 2240 표기가 들어갈 공간이 좁다. 이 칸의 글자만 한 단계 작게 맞췄다. 기본 화면에서 원본, 필터, 정규화, 라벨과 448, 896 등 시작값을 읽을 수 있었다. 행 이름은 약 12.44px, 일반 시작값은 11.85px이다. 최소 크기 추정치는 6.52 → 9.48px, 첫 확대에서는 11 → 16px이다. 첫 확대에서 왼쪽 단위와 초기 창을 함께 볼 수 있다. 마지막 창을 보려면 이동해야 하고 이때 왼쪽 이름은 가려진다.

## 그림별 판단

|그림|판단과 근거|
|---|---|
|branches|유지. 한 입력에서 세 경로로 갈라진다. 변수는 확대해서 구분된다.|
|ecg|수정. 위의 기본 화면 판독 조건을 충족했다.|
|batch|유지. 세 열 아래의 stack과 list가 구분된다.|
|stages|유지. 면 크기와 반복 수를 분리했다. 채널 숫자 비교에는 확대가 유용하다.|
|blocks|유지. 양쪽 우회선과 합산점이 제목이나 수치에 닿지 않는다.|
|injection|유지. 두 번째 자식 SE와 내부 덧셈의 들여쓰기가 다르다.|
|encoder|유지. stem과 첫 합성곱이 행별로 대응한다.|
|skip|수정. relu2 입력 네 개를 Stage 4 출력과 구별했다. 아래에서 올라온 채널과 합친 뒤 Decoder Block에서 128→64, 64→32, 32→16, 16→8로 바뀐다. up은 해상도를 두 배로 키운다. 캡션과 대체 텍스트도 맞췄다.|
|latent|수정. flatten 뒤 fc_mu와 fc_logvar를 병렬로 놓았다. 잡음과 두 출력을 식에서 합치고 fc_z와 reshape를 거쳐 아래로 읽는다. 이전 역방향 캡션을 바꿨다.|
|se-tree|유지. 긴 타입명은 확대하면 두 열을 이동하며 비교할 수 있다.|
|gates|유지. 곱셈의 원본 우회선과 축 표기가 분리된다.|
|mean|유지. 5와 열별 4, 5, 6의 개수 차이가 바로 보인다.|
|transfer|유지. 7.70px인 세부 Shape는 기본 화면에서 작다. 두 U의 대응과 면·띠 구분은 보이고 첫 확대 13px에서 각 열을 읽을 수 있다. 열을 동시에 자세히 보기는 어렵다.|
|trainer-hierarchy|유지. 선택 검증과 no_grad 범위는 확대해서 확인했다.|
|trainer|승인본 유지. 분류와 복원 두 경로의 반환 사전과 모델 호출 수가 구분된다.|
|addons|승인본 유지. 긴 클래스명은 확대가 필요하며 위임 화살표는 독립적이다.|
|precision-mixer|유지. 비교 점선과 실행 화살촉이 구분되고 loss가 autocast 안에 있다.|
|schedule|수정. 두 곡선을 연결하지 않고 전환 경계를 띠와 점선으로 표시했다. 그림 안에 개념도임을 명시했다.|
|accuracy|유지. 누락 위치가 달라도 두 정확도는 같다.|
|giou|유지. C와 교집합 또는 빈 구간을 서로 다른 높이에서 읽는다.|
|matching|수정. 교집합 열 P2에 미매칭을 명시했다. 가정한 간선과 캡션은 유지했다.|
|detection|유지. 검출에서 빠진 G2와 지표별 분모가 구분된다.|

## 글꼴 및 화면 검수

Chromium 156에서 SVG를 따로 렌더링해 CDP CSS.getPlatformFontsForNode로 413개 text의 실제 글꼴을 수집했다. 동일 스타일의 문자별 별도 SVG 표본 426개에서 선택된 PostScript 이름을 fc-list의 코드 포인트 지원 목록과 대조했다. 해당 표본에서 누락은 없었다. 이 검사는 글자 크기 추정 및 본문 img 화면 검수와 분리했다.

- 한글은 NotoSansCJKkr Regular/Bold, 코드와 μ, σ, ε는 Liberation Mono, ²와 →는 문맥별 Liberation Sans 또는 Mono였다. ⊙는 DejaVu Sans Mono, ∥는 NotoSansCJKkr Bold였다. 대체 글꼴로 인한 잘림이나 식의 기준선 이탈은 보이지 않았다.
- 실제 본문의 [캡션](../../../experiments/engine-series/integration/corrections/caption.png)은 번호와 설명의 굵기가 구분된다. [코드](../../../experiments/engine-series/integration/corrections/code.png)는 DejaVu Sans Mono에 한글 Noto Sans CJK KR이 섞인다. [잠재 변수](../../../experiments/engine-series/integration/corrections/equation.png)와 [GIoU](../../../experiments/engine-series/integration/corrections/math.png)는 KaTeX 계열이다. 분수와 위첨자가 본문 폭 안에 들어왔다.

## 실행 기록

저장소 루트에서 CHROMIUM_PATH=/usr/bin/chromium으로 실행했다. 고정 upstream f79eb3c의 기존 환경을 사용했다.

```sh
node --test tools/figures/core.test.mjs
/tmp/v/bin/python tools/figures/runtime-check.py /tmp/engine
node tools/figures/runtime-compare.mjs
node experiments/engine-series/integration/series.mjs
FIGURE_OUTPUT_URL="file://$PWD/source/diagrams/" node experiments/engine-series/integration/series.mjs
node tools/figures/verify-generated.mjs
node tools/figures/validate.mjs
node tools/figures/manifest.mjs
node scripts/render-diagrams.mjs
npm run build:preview
BLOG_PREVIEW=1 npm run check
node tools/figures/math-review.mjs
node tools/figures/article-review.mjs
node tools/figures/viewer-review.mjs
node experiments/engine-series/integration/corrections/fonts.mjs
```

Core 24/24, 런타임 비교, 재생성, 기하, 빌드, 정적 검사, 수식, 본문 및 뷰어 검사 통과. 66건에서 오류 0, 모바일 11.5px 미만 경고 44건이다. 첫 확대에서 최소 크기 추정치가 12px 미만인 그림은 없었다. 구현 커밋의 Pages build와 deploy는 success였다. 공개 DEV는 프록시 403으로 직접 확인하지 못했다. 캡처는 로컬 preview이며 Safari와 실기기는 미검증이다. 공용 엔진, 스킬, 테마, 뷰어, upstream 및 main은 변경하지 않았다.
