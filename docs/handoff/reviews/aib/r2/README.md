# Issue #19 R2 검수

[독립 검수 요청](../../architectural-inductive-bias-independent.md), [구현 1ba0892](https://github.com/zae-park/zae-park.github.io/commit/1ba0892b9b0fee2ccd99572d177f17d2d7fab68f), [전체 캡처와 재현](../README.md)

도입부의 강조 범위를 한글 용어까지로 좁혔다. 첫 문단의 강조 태그와 본문 전체의 별표 노출을 브라우저에서 검사한다. 같은 검출기에 구조, 목적함수, 최적화의 암묵적 편향, 학습된 편향이 함께 작용할 수 있음을 명시했다. MLP 전에 국소성, 조합성, 대칭성, 관계, 순차성의 사례와 한계를 추가했다. 폭 3의 창 세 개가 덮는 입력 범위와 간격을 역순으로 읽을 때 달라지는 추세를 예로 들었다.

## Figure 8, 한 번에 한 조건만 바꾸기

[수정 원본](experiment-plan.svg), [계산](cells.json), [소스](rotate.py), [해시](SHA256SUMS). Figure 3의 격자 중심 회전은 유지한다. Figure 8의 방향 평가에서는 0부터 세는 (행, 열) 좌표를 (열, 4 − 행)으로 옮긴다. 원래 다섯 칸의 경계 상자 중심 (2, 2)가 유지되며 회전 후 좌표는 (1,1), (1,2), (1,3), (2,1), (3,1)이다. 이전 시안의 회전 중심 기준은 격자 중앙이라 회전 후 도형 중심이 (2, 4)로 바뀌었다. 위치 평가의 중심은 이전과 같은 (3, 4)다.

R1 SVG의 147칸 중 가운데 격자의 8칸만 채움색이 바뀐다. 원본과 위치 패널을 포함한 세 격자의 좌표를 검증한다. 저장소 루트에서 python3 docs/handoff/reviews/aib/r2/rotate.py로 검산한다. 재생성이 필요한 경우에만 --write를 붙인다. R1 패키지는 그대로 유지한다.

|테마|그림 폭|도입부|R1 왼쪽, R2 오른쪽|본문|확대 후 격자|
|---|---|---|---|---|---|
|light|720px|[강조](light-1440-intro.png)|[비교](../compare/720-experiment-plan.svg.png)|[기본](../light-1440-experiment-plan.svg-inline.png)|[확대](light-1440-panels.png)|
|light|350px|[강조](light-390-intro.png)|[비교](../compare/350-experiment-plan.svg.png)|[기본](../light-390-experiment-plan.svg-inline.png)|[확대](light-390-panels.png)|
|light|320px|[강조](light-360-intro.png)|[비교](../compare/320-experiment-plan.svg.png)|[기본](../light-360-experiment-plan.svg-inline.png)|[확대](light-360-panels.png)|
|dark|720px|[강조](dark-1440-intro.png)|[비교](../compare/720-experiment-plan.svg.png)|[기본](../dark-1440-experiment-plan.svg-inline.png)|[확대](dark-1440-panels.png)|
|dark|350px|[강조](dark-390-intro.png)|[비교](../compare/350-experiment-plan.svg.png)|[기본](../dark-390-experiment-plan.svg-inline.png)|[확대](dark-390-panels.png)|
|dark|320px|[강조](dark-360-intro.png)|[비교](../compare/320-experiment-plan.svg.png)|[기본](../dark-360-experiment-plan.svg-inline.png)|[확대](dark-360-panels.png)|

비교 원본은 테마와 관계없이 같은 SVG다. 실제 페이지에서는 테마를 나눠 촬영했다. 확대 열은 공통 뷰어에서 화면 맞춤 후 한 단계 확대해 좌상단으로 이동한 화면이다. 나머지 터치 확대, 이동, 닫기, 포커스 복귀 검사는 [결과](../results.json)에 기록했다. 모바일은 Chromium 터치 에뮬레이션이다.
