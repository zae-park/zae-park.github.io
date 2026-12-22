# 신규 3종의 렌더링과 설계 검토

[시안](../../docs/figure-design/engine-series/v1/) · [생성 코드](render.mjs) · [브라우저 검사](review.mjs) · [SHA-256과 측정값](review/measurements.json) · [편별 근거](README.md)

실험용 구현이다. 기존 Figure의 캔버스와 SVG 출력을 사용하고 rect, path, marker, text는 시안 속성을 그대로 지정했다. 참조 파일은 비교할 때만 읽는다. 공통 엔진, 기존 Trainer와 Add-ons 두 시안 및 게시 자산은 그대로 두었다.

|구현 SVG|CSS px|왼쪽 시안 / 오른쪽 구현|본문|뷰어|오른쪽|
|---|---:|---|---|---|---|
|[trainer-hierarchy](figures/trainer-hierarchy.svg)|720|[비교](review/trainer-hierarchy-720-compare.png)|[기본](review/trainer-hierarchy-720.png)|[확대](review/trainer-hierarchy-720-zoom.png)|—|
|[trainer-hierarchy](figures/trainer-hierarchy.svg)|350|[비교](review/trainer-hierarchy-350-compare.png)|[기본](review/trainer-hierarchy-350.png)|[확대](review/trainer-hierarchy-350-zoom.png)|[이동](review/trainer-hierarchy-350-pan.png)|
|[trainer-hierarchy](figures/trainer-hierarchy.svg)|320|[비교](review/trainer-hierarchy-320-compare.png)|[기본](review/trainer-hierarchy-320.png)|[확대](review/trainer-hierarchy-320-zoom.png)|[이동](review/trainer-hierarchy-320-pan.png)|
|[precision-mixer](figures/precision-mixer.svg)|720|[비교](review/precision-mixer-720-compare.png)|[기본](review/precision-mixer-720.png)|[확대](review/precision-mixer-720-zoom.png)|—|
|[precision-mixer](figures/precision-mixer.svg)|350|[비교](review/precision-mixer-350-compare.png)|[기본](review/precision-mixer-350.png)|[확대](review/precision-mixer-350-zoom.png)|[이동](review/precision-mixer-350-pan.png)|
|[precision-mixer](figures/precision-mixer.svg)|320|[비교](review/precision-mixer-320-compare.png)|[기본](review/precision-mixer-320.png)|[확대](review/precision-mixer-320-zoom.png)|[이동](review/precision-mixer-320-pan.png)|
|[bijective-matching](figures/bijective-matching.svg)|720|[비교](review/bijective-matching-720-compare.png)|[기본](review/bijective-matching-720.png)|[확대](review/bijective-matching-720-zoom.png)|—|
|[bijective-matching](figures/bijective-matching.svg)|350|[비교](review/bijective-matching-350-compare.png)|[기본](review/bijective-matching-350.png)|[확대](review/bijective-matching-350-zoom.png)|[이동](review/bijective-matching-350-pan.png)|
|[bijective-matching](figures/bijective-matching.svg)|320|[비교](review/bijective-matching-320-compare.png)|[기본](review/bijective-matching-320.png)|[확대](review/bijective-matching-320-zoom.png)|[이동](review/bijective-matching-320-pan.png)|

## 자동 검사

Chromium 156, DPR 1, viewport 1440 / 390 / 360 × 900에서 확인했다. 각 SVG의 크기, viewBox, 텍스트와 도형 속성 및 순서를 대조했고 동일 위치의 개별 렌더 PNG가 9/9 바이트 단위로 일치했다. 파일 자체의 해시는 측정 파일에서 시안, 구현 순이다. 해상도와 폰트 환경이 바뀌면 픽셀 비교를 다시 실행한다.

preview 글의 기존 img 요청에 메모리에서만 구현본을 응답해 실제 스타일과 뷰어를 사용했다. 본문 가로 넘침 없이 지정 폭으로 표시됐고 확대 시 폭이 증가했다. 모바일 두 폭 모두 11.5px 미만 경고다. Trainer와 PrecisionMixer는 8.75 / 8.00px에서 확대 후 14.63 / 13.50px, Matching은 8.02 / 7.33px에서 13.41 / 12.38px로 바뀐다. 원본 글꼴이나 간격을 바꾸지 않았다.

## 캡처를 열어 확인한 사항

세 폭에서 기본, 비교, 확대 및 모바일 이동 화면을 검토했다. 데스크톱 기본 화면에서는 전반 구조와 범례가 들어온다. 확대하면 세로로 긴 그림의 위아래는 뷰어 밖으로 나가므로 이동이 필요하다. 모바일 기본 화면은 구조 파악에 적합하고 세부 코드는 확대가 필요하다. 150%에서 왼쪽부터 보이고 가로로 이동하면 평가 열, scaler 경로, P3와 G2까지 선명하게 읽힌다. 작은 화면에서 두 열을 동시에 비교하기는 어렵다. 마우스 드래그와 모바일 폭을 검수했고 실기기 터치 및 Safari는 미검증이다.

### Trainer 계층 · 조건과 범위 명시 필요

[실행](data/05-training.json)과 [코드](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py#L205)를 대조했다. 중첩과 두 모드의 분기, 공통 logging(step_dict) 합류가 보인다. 하단 판정은 run_epoch 밖에 있고 run 안에 있어 학습 epoch별 판정 위치와 맞는다. 위쪽 Train → Validation은 항상 두 epoch를 수행하는 것으로 읽힐 수 있다. 검증 로더가 있을 때만 검증한다는 조건이 필요하다. no_grad 문구가 test_step 아래 있어 사후 단계로 오해할 수 있다. test_step을 감싸는 범위임을 캡션 또는 다음 시안에서 명시한다.

### PrecisionMixer · 의미와 포트 수정 전 게시 보류

[분기 기록](data/06-precision.json)과 [override](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/mix_precision.py#L174)를 대조했다. FP16 학습 경로의 비교로 한정해야 한다. 현재 점선 영역 밖에 그린 loss 조회까지 autocast 안에 포함해야 한다. clipping은 기본 경로의 선택 기능이고 override에는 없다. scheduler와 동기화는 생략한 그림이다.

두 열의 연산 대응은 분명하지만 열 사이 선은 명세의 점선과 달리 SVG에서 실선이다. 실행 이동으로 읽히지 않도록 차기 시안에서 비교선 표기를 확정해야 한다. 오른쪽 zero_grad 아래 화살촉은 autocast 배경에 가린다. 하단 update와 logging 사이 화살촉도 여백이 좁다. 영역 확정 후 연결선을 배경 위에 놓고 도착 포트와 간격을 재검수한다. 현재 비교본은 충돌을 그대로 드러낸다.

### Bijective Matching · 예시와 측정값 구분 필요

[후보별 점수](data/07-matching.json)와 [구현](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/metrics/bijective.py)을 대조했다. 첫 두 패널의 역방향 화살표와 세 번째의 두 쌍이 구별된다. 320px에서는 Rejected와 Unmatched, 가까운 양방향 화살촉을 확대해서 읽어야 한다.

- `reference_pattern`은 P1→G1 0.7122, P2→G2 −0.4680, P3→G2 0.7670이다. P2는 임계값에서 탈락하며 역방향도 P1, P3을 선택한다. 이 입력은 시안의 관계를 재현한다.
- `reference_x_as_indices`는 가로 좌표를 [x,x+폭−1]로 읽어 본 대조군이다. 교집합은 한 쌍뿐이다. 시안의 길이는 설명용이며 좌표를 실측값처럼 쓰지 않는다.
- `one_way`는 정방향에서 통과한 쌍이 교집합에서 제외되는 별도 사례다. 다음 설계에서 이 사례를 구분해 보여야 한다. 현재 P2에 그 의미를 덧씌우면 오류다.

나머지 그림은 [편별 자료](README.md)의 파형과 창 경계, 블록별 trace, 모듈 트리, 잠재 샘플과 수치 연산, LR 및 매칭 결과를 바탕으로 요청 측이 시안을 정한다. 세 비교본 모두 게시용 경로로 승격하지 않았다.
