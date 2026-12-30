# #19 독립 검수 및 R2 보완 (2026-12-31)

대상 구현 `eb23fd0c2b37e4160d1ef28d01251e885b216d7e`, 검수 시 dev `3e38b04425fae1366a6521278b80cfe57e7ad2a0`. [DEV](https://zae-park.github.io/dev/2026/12/31/architectural-inductive-bias/), [승인 R1](https://github.com/zae-park/zae-park.github.io/tree/a7338c03756275dbcc145ef520de1612d94f81c3/docs/figure-design/architectural-inductive-bias), [구현 비교](aib/README.md), [#359](https://github.com/zae-park/zae-park.github.io/actions/runs/52863207860) build/deploy success 직접 확인.

**판정: FAIL (한정 보완) / READY.** 원고와 모든 Figure의 공개 데스크톱 확대 직접 확인, 8개 인라인 SVG 모두 로드, 개론 링크와 초안 표기 확인. 승인 기준과 게시용 Git blob SHA 일치 7개, F4 두 라벨 좌측 정렬 변경은 승인된 ADAPT 범위로 수용. 공개 데스크톱에서 여덟 Figure를 열고 Escape로 종료함. 별도 모바일 실제 브라우저/터치 테스트, 350/320px 캡처 직접 전체 검사, 독립 전체 빌드와 해시 재계산은 이번 세션 미실행; 작업자 보고와 구별. 작은 모바일 숫자/라벨은 6.2–9.2px 경고, 확대 판독성 확인이 최종 게이트. #18과 main, 기존 공용 엔진/테마 변경 불필요.

## Figure별 직접 공개 DEV 확인

| Figure | 판정 | 내용 |
|---|---|---|
| 1 | 수용 | 발생 지점 비교, 실제 결과 아닌 경로의 개념 예시, 독립 패널, 글자/그래프 간섭 없음. |
| 2 | 수용 | MLP/Local/CNN 15/9/3, 출력별 색과 offset 공유 색 구분, 불필요 범례 없음. |
| 3 | 수용 | 동일 L class, 변환 mask, 방향 class 차이, 픽셀 정렬 적절. 격자 중심 회전은 이 절의 예시로 적합. |
| 4 | 수용 | 4개 회전 kernel, 7의 채널 순환 및 spatial map, CNN/G-CNN 두 라벨 잘림 수정 확인. |
| 5 | 수용 | 실제 합 (7,21,3), 평균의 count 손실 명확. |
| 6 | 수용 | path/triangle, relabel 후 이웃 합 명확. |
| 7 | 수용 | 행/열 순열과 출력 대응, S/A 구분, 소수점 표시 적절. |
| 8 | 보완 | 회전 OOD 그림의 L은 original bounding box 중심 (2,2)에서 (4,2)로 이동해 회전과 위치 변화가 섞임. 본문의 독립 제어 실험과 불일치. 기준 패널과 구성은 보존. |

## R2 작업 범위

1. 공개 본문 첫 절에서 `**구조적 귀납 편향(architectural inductive bias)**이라고`가 실제 별표까지 표시된다. 강조 구문을 한국어 조사 앞에서 정상 렌더되는 형식으로 고치고 전체 본문에서 `**`가 노출되지 않는지 확인.
2. 기존 설계 ARTICLE.md §3에서 요구한 Locality, Symmetry, Relational, Sequential, Compositional 다섯 가정을 본격적인 MLP/convolution 전에 각각 명시적으로 구분한다. 현재 글은 locality/compositional만 이름을 제시하고 나머지 세 가정을 압축해 설명한다. 각 개념의 영문명, 데이터 사례, 대표 구조, 해당 가정의 한계를 독자가 이해할 충분한 문단으로 보강. 순차는 RNN/SSM 상태 전달, 조합은 stride1 width3 두 층 receptive field 5 예시를 넣는다. 교육적 분류이며 중첩 가능, sharing은 구현 메커니즘임을 분명히 하고 다음 절에 연결한다. 도입부의 네 가지 발생 지점에도 Objective / Implicit Optimization / Learned Bias 용어를 명시해 Figure 1과 대응. 후반부의 계산/반례/결말은 충실하고 자연스러우므로 기존 내용 유지.
3. F8 회전 OOD만 제어 조건에 맞게 수정. (0-index row,col) 원본 [(1,1),(2,1),(3,1),(3,2),(3,3)]에서 bounding box center (2,2)를 고정하고 clockwise 90도를 적용하면 [(1,1),(1,2),(1,3),(2,1),(3,1)]이다. 별도 위치 OOD는 기존 이동 유지. Figure 구성, 색상, 패널 순서 등 R1 보존; 이 수정은 승인한 의도(회전과 위치 독립 검증)를 복구하는 국소 데이터 정정으로 기록하고 수정 source/계산/렌더/해시를 별도 revision에 보존. 기존 immutable R1은 덮어쓰지 않는다. 'Train, ID'의 구분과 각 모델에서 이미 회전 증강으로 본 변환은 미노출 회전이 아니라 held-out test original임을 캡션/본문에서 명확히 유지.

마무리: 기존 1–7 SVG 보존, F8 전후 비교와 720/350/320px light/dark/zoom 검수, 본문 수식 및 개론 링크/초안 제외 재검증, CI 성공 및 REVIEW 복귀. 별도 worker launch 없음. 운영 배포 금지.
