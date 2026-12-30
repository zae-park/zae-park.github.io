# #18, R6–R8 동일 폭 비교

왼쪽은 e0951b4에서 가져온 직전 승인본 캡처, 오른쪽은 e52de49의 로컬 preview다. 원래 크기를 유지해 상단을 맞췄다. [직전 DEV #354와 최신 버전의 비교](previous/)도 F2, F4, F5에 대해 남겼다. 높이가 달라진 그림 아래의 여백은 비교용이다. [전체 글과 확대 화면](../README.md), [조작 검증](../interactive/README.md).

|테마|폭|함수|후보|연결|출력|마진|평가|
|---|---|---|---|---|---|---|---|
|light|720px|[1](light-1440-fit.svg-inline.png)|[2](light-1440-space.svg-inline.png)|[3](light-1440-weights.svg-inline.png)|[4](light-1440-shift.svg-inline.png)|[5](light-1440-margin.svg-inline.png)|[6](light-1440-plan.svg-inline.png)|
|light|350px|[1](light-390-fit.svg-inline.png)|[2](light-390-space.svg-inline.png)|[3](light-390-weights.svg-inline.png)|[4](light-390-shift.svg-inline.png)|[5](light-390-margin.svg-inline.png)|[6](light-390-plan.svg-inline.png)|
|light|320px|[1](light-360-fit.svg-inline.png)|[2](light-360-space.svg-inline.png)|[3](light-360-weights.svg-inline.png)|[4](light-360-shift.svg-inline.png)|[5](light-360-margin.svg-inline.png)|[6](light-360-plan.svg-inline.png)|
|dark|720px|[1](dark-1440-fit.svg-inline.png)|[2](dark-1440-space.svg-inline.png)|[3](dark-1440-weights.svg-inline.png)|[4](dark-1440-shift.svg-inline.png)|[5](dark-1440-margin.svg-inline.png)|[6](dark-1440-plan.svg-inline.png)|
|dark|350px|[1](dark-390-fit.svg-inline.png)|[2](dark-390-space.svg-inline.png)|[3](dark-390-weights.svg-inline.png)|[4](dark-390-shift.svg-inline.png)|[5](dark-390-margin.svg-inline.png)|[6](dark-390-plan.svg-inline.png)|
|dark|320px|[1](dark-360-fit.svg-inline.png)|[2](dark-360-space.svg-inline.png)|[3](dark-360-weights.svg-inline.png)|[4](dark-360-shift.svg-inline.png)|[5](dark-360-margin.svg-inline.png)|[6](dark-360-plan.svg-inline.png)|

## 본문에서 읽어야 할 차이

1. 슬라이더를 움직여도 세 점이 고정되고 외삽 구간에서 예측이 갈라진다. 두 곡선이 포개지는 순간도 구별해야 하므로 선종, 점과 범례를 유지했다. 확대 링크는 초기값을 명시한다.
2. 직전 표에서는 각 행의 실제 곡선을 볼 수 없고, 비교 결과를 독자가 역으로 찾아야 했다. 같은 축척의 세 곡선에 관측점과 x=4의 예측을 표시했다. 선택이 첫 행과 두 번째 행으로 갈리는 이유와 최종 예측을 아래에 명시했다. 720px에서 일반 행은 약 26.3px에서 19.1px로 줄었고 헤더는 20.3px다. 모바일 350px와 320px에서는 약 12.7px와 11.6px로 유지된다. 기본 속성만 읽는 공통 검사와 달리 [별도 검사](../visual-audit.mjs)는 CSS 적용 후 실제 배율과 글자 경계를 확인한다. 입력 4의 값 4, 1.6, 16과 제곱합 1, 0.74, 6.5는 직접 계산한 값이다.
3. MLP의 한 층과 국소 연결층 사이에서 선 수가 24에서 12로 줄어든다. 오른쪽 두 패널은 선 위치까지 같아서 반복되는 세 색과 Weights 12, 3을 비교할 수 있다. 별도 범례가 차지하던 공간을 없앴다. 모든 패널에서 6개 입력과 4개 출력이 정렬되고 교차점에는 노드가 없다. 320px에서 영문 제목은 약 10.1px로 작다. 인접 제목이 닿지 않고 확대 후 개별 연결을 따라갈 수 있다.
4. 동일한 파형을 과제마다 중복하던 구성을 없앴다. 왼쪽 원본과 오른쪽 이동본을 비교한다. 각 열 안에서는 신호와 마스크 중심이 같은 수직선에 놓이고, 아래쪽의 두 분류 결과는 동일하다. 첫 모바일 렌더에서 127과 0이 붙어 보여 양 끝 눈금을 패널 안쪽으로 정렬했다.
5. 직전 그림은 두 직선 사이에서 새 입력의 판정이 달라지는 이유와 기울어진 경계의 마진을 함께 읽기 어려웠다. 동일한 축척의 두 평면에 같은 여섯 점을 그리고 수선의 길이를 비교했다. (1,0)의 수선의 발은 왼쪽 (0,0), 오른쪽 (0.2,0.4)다. 마진은 각각 1과 √0.8이다. 새 입력은 경계 기준으로 서로 반대편에 놓인다. 색이 없어도 점의 모양과 하단 판정으로 구별된다.
6. F3과 같은 순서로 층을 나열했다. 320px에서 모델명은 약 11.1px로 작지만 줄 끝이 잘리지 않는다. 고정된 가중치에서 ID와 OOD로 나뉘는 화살표가 범위 표기와 겹치지 않는다. 음영은 합성 데이터의 위치 범위다. 마지막 단락까지 평가 계획과 실제 관측 결과를 구별했다.

공통 메타데이터를 제외하고 원고, 대체 텍스트, 캡션, 생성기, SVG 6개, 조작부와 설계 노트에 U+00B7이 남지 않았음을 확인했다. 비교 왼쪽의 이전 문구는 보존했다. 모바일은 Chromium 터치 에뮬레이션이다.
