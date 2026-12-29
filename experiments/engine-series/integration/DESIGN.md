# 시리즈 그림 설계와 근거

[d2915c3 제작 지침](../../../docs/figure-design/engine-series/v1/FINAL-INTEGRATION.md) 기준. 기존 trainer, addons는 승인본이다. 나머지는 저자 검토 전 후보이며 candidates에서 먼저 확인한 뒤 동일한 소스로 구현한다. [원자료](../data/)의 번호는 편 번호와 같다. 본문 폭 720 / 350 / 320px에서 큰 구조, 확대 시 수치와 코드까지 읽는다. Figure 캔버스, tensor, matrix와 직접 지정한 SVG 경로를 사용한다. 청색은 입력·기본, 녹색은 변환·선택, 황토색은 비교할 차이다. 연산은 면 중앙에서 다음 면으로 잇고 동일 축의 관측이나 트리 비교에는 실행 화살표를 넣지 않는다.

|편·대상|인접 주장과 근거|시안과 오독 방지|
|---|---|---|
|1 branches|샘플 정의, 개념 예|한 원본에서 세 표현으로 분기. 파형과 라벨을 구분|
|1 ecg|01-waveform, chunks|같은 시간축 네 행, 중첩 창은 교대 행. 측정 범위 밖 패딩 분리|
|1 batch|01-collate|세 사전의 필드별 열과 적층. B=3 예시를 B=2 측정과 구분|
|2 stages|02-cnn, 원고의 3개 설정|공통 stem과 단계별 면적, 행별 폭과 반복 수. 깊이는 도식|
|2 blocks|02-basic, bottleneck|동일 해상도 반복 블록의 폭 변화와 별도 우회선을 더하기에서 합류|
|2 injection|02-basic-se|좌우 트리의 동일 경로, 합산 후 삽입|
|3 encoder|03-encoder 전후|stem과 첫 블록 정렬, 분류 출력 미사용|
|3 skip|03-ae|U자 해상도별 수평 skip과 상향 up을 concat에서 결합. 마지막 출력 분리|
|3 latent|03-vae-forward|평균과 로그분산 분기, 잡음은 표준편차에만 곱함. z에서 복원으로|
|4 se-tree|04-se1, se2|좌우 경로와 타입 정렬. 클래스 전체 교체로 읽지 않게 함|
|4 gates|원고 64채널 예제|두 축 구성의 풀링·압축·복원과 원본 우회 곱셈|
|4 mean|1~9 산술|행렬에서 전체와 열 평균 비교. 개수 차이 표시|
|4 transfer|03-ae, 04-dimension|같은 U 구조의 면과 신호 띠, 양 끝 shape. 수치 동등성 아님|
|5 hierarchy|05-training|실행 중첩, 선택 검증, no_grad 내부 평가와 epoch 판정|
|5 trainer|승인본|택일 계산에서 공통 반환 사전으로|
|6 addons|승인본|클래스 생성과 호출 방향 분리|
|6 precision|06-precision, FP16 계약|두 열의 점선은 비교. autocast 내부 조회 후 scaler|
|6 schedule|개념|서로 떨어진 정책 곡선, 실측·연속성 암시 금지|
|7 accuracy|50점 구성|세 트랙과 누락 8점 위치를 같은 축에 표시|
|7 giou|표준식|겹침과 분리 행에서 C 안 빈 길이 구분|
|7 matching|개념 집합|두 방향의 독립 간선과 교집합. 시간축 없음|
|7 detection|P=1,G=2|두 사건과 하나의 예측, 분모별 비율 표시|
