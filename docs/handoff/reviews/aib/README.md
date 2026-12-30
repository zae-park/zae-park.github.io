# #19 심화 1/2, 구현 검수

[승인 R1](https://github.com/zae-park/zae-park.github.io/tree/a7338c03756275dbcc145ef520de1612d94f81c3/docs/figure-design/architectural-inductive-bias), [구현 eb23fd0](https://github.com/zae-park/zae-park.github.io/commit/eb23fd0c2b37e4160d1ef28d01251e885b216d7e), [원고와 게시용 파일 해시](sha256.txt), [계산](results.txt), [실측](geometry.json), [뷰어](results.json).

## 같은 폭에서 비교

각 링크의 왼쪽은 승인 SVG, 오른쪽은 게시용 SVG다. 크기와 색, 타이포그래피, 수치와 도형은 유지했다. 열의 최소 글자 크기는 720/350/320px 외곽 폭에서 테두리를 제외한 CSS px 추정치다. 작은 숫자는 모바일에서 확대를 권장한다.

|번호와 ID|처리|720|350|320|최소 글자 크기|
|---|---|---|---|---|---|
|1 f-bias-map|REUSE|[720](compare/720-bias-origin.svg.png)|[350](compare/350-bias-origin.svg.png)|[320](compare/320-bias-origin.svg.png)|14.0 / 6.8 / 6.2|
|2 f-locality-sharing|REUSE|[720](compare/720-locality-sharing.svg.png)|[350](compare/350-locality-sharing.svg.png)|[320](compare/320-locality-sharing.svg.png)|17.0 / 8.2 / 7.5|
|3 f1|REUSE|[720](compare/720-task-symmetry.svg.png)|[350](compare/350-task-symmetry.svg.png)|[320](compare/320-task-symmetry.svg.png)|18.9 / 9.2 / 8.4|
|4 f2|ADAPT|[720](compare/720-group-convolution.svg.png)|[350](compare/350-group-convolution.svg.png)|[320](compare/320-group-convolution.svg.png)|14.0 / 6.8 / 6.2|
|5 f3|REUSE|[720](compare/720-deep-sets.svg.png)|[350](compare/350-deep-sets.svg.png)|[320](compare/320-deep-sets.svg.png)|18.9 / 9.2 / 8.4|
|6 f4|REUSE|[720](compare/720-graph-relations.svg.png)|[350](compare/350-graph-relations.svg.png)|[320](compare/320-graph-relations.svg.png)|17.9 / 8.7 / 8.0|
|7 f5|REUSE|[720](compare/720-attention-permutation.svg.png)|[350](compare/350-attention-permutation.svg.png)|[320](compare/320-attention-permutation.svg.png)|17.9 / 8.7 / 8.0|
|8 f6|REUSE|[720](compare/720-experiment-plan.svg.png)|[350](compare/350-experiment-plan.svg.png)|[320](compare/320-experiment-plan.svg.png)|17.0 / 8.2 / 7.5|

## 실제 본문과 공통 확대 화면

Chromium 로컬 DEV 빌드에서 촬영했다. 360, 390은 모바일 터치 에뮬레이션, 1440은 데스크톱이다. 확대 열은 이동 이후 화면 일부를 보여 준다. 원본 링크는 위 비교 표에서 확인한다.

|테마|본문|그림 폭|1|2|3|4|5|6|7|8|
|---|---|---|---|---|---|---|---|---|---|---|
|light|[1440](light-1440-page.png)|720px|[기본](light-1440-bias-origin.svg-inline.png) [확대](light-1440-bias-origin.svg-pinch.png)|[기본](light-1440-locality-sharing.svg-inline.png) [확대](light-1440-locality-sharing.svg-pinch.png)|[기본](light-1440-task-symmetry.svg-inline.png) [확대](light-1440-task-symmetry.svg-pinch.png)|[기본](light-1440-group-convolution.svg-inline.png) [확대](light-1440-group-convolution.svg-pinch.png)|[기본](light-1440-deep-sets.svg-inline.png) [확대](light-1440-deep-sets.svg-pinch.png)|[기본](light-1440-graph-relations.svg-inline.png) [확대](light-1440-graph-relations.svg-pinch.png)|[기본](light-1440-attention-permutation.svg-inline.png) [확대](light-1440-attention-permutation.svg-pinch.png)|[기본](light-1440-experiment-plan.svg-inline.png) [확대](light-1440-experiment-plan.svg-pinch.png)|
|light|[390](light-390-page.png)|350px|[기본](light-390-bias-origin.svg-inline.png) [확대](light-390-bias-origin.svg-pinch.png)|[기본](light-390-locality-sharing.svg-inline.png) [확대](light-390-locality-sharing.svg-pinch.png)|[기본](light-390-task-symmetry.svg-inline.png) [확대](light-390-task-symmetry.svg-pinch.png)|[기본](light-390-group-convolution.svg-inline.png) [확대](light-390-group-convolution.svg-pinch.png)|[기본](light-390-deep-sets.svg-inline.png) [확대](light-390-deep-sets.svg-pinch.png)|[기본](light-390-graph-relations.svg-inline.png) [확대](light-390-graph-relations.svg-pinch.png)|[기본](light-390-attention-permutation.svg-inline.png) [확대](light-390-attention-permutation.svg-pinch.png)|[기본](light-390-experiment-plan.svg-inline.png) [확대](light-390-experiment-plan.svg-pinch.png)|
|light|[360](light-360-page.png)|320px|[기본](light-360-bias-origin.svg-inline.png) [확대](light-360-bias-origin.svg-pinch.png)|[기본](light-360-locality-sharing.svg-inline.png) [확대](light-360-locality-sharing.svg-pinch.png)|[기본](light-360-task-symmetry.svg-inline.png) [확대](light-360-task-symmetry.svg-pinch.png)|[기본](light-360-group-convolution.svg-inline.png) [확대](light-360-group-convolution.svg-pinch.png)|[기본](light-360-deep-sets.svg-inline.png) [확대](light-360-deep-sets.svg-pinch.png)|[기본](light-360-graph-relations.svg-inline.png) [확대](light-360-graph-relations.svg-pinch.png)|[기본](light-360-attention-permutation.svg-inline.png) [확대](light-360-attention-permutation.svg-pinch.png)|[기본](light-360-experiment-plan.svg-inline.png) [확대](light-360-experiment-plan.svg-pinch.png)|
|dark|[1440](dark-1440-page.png)|720px|[기본](dark-1440-bias-origin.svg-inline.png) [확대](dark-1440-bias-origin.svg-pinch.png)|[기본](dark-1440-locality-sharing.svg-inline.png) [확대](dark-1440-locality-sharing.svg-pinch.png)|[기본](dark-1440-task-symmetry.svg-inline.png) [확대](dark-1440-task-symmetry.svg-pinch.png)|[기본](dark-1440-group-convolution.svg-inline.png) [확대](dark-1440-group-convolution.svg-pinch.png)|[기본](dark-1440-deep-sets.svg-inline.png) [확대](dark-1440-deep-sets.svg-pinch.png)|[기본](dark-1440-graph-relations.svg-inline.png) [확대](dark-1440-graph-relations.svg-pinch.png)|[기본](dark-1440-attention-permutation.svg-inline.png) [확대](dark-1440-attention-permutation.svg-pinch.png)|[기본](dark-1440-experiment-plan.svg-inline.png) [확대](dark-1440-experiment-plan.svg-pinch.png)|
|dark|[390](dark-390-page.png)|350px|[기본](dark-390-bias-origin.svg-inline.png) [확대](dark-390-bias-origin.svg-pinch.png)|[기본](dark-390-locality-sharing.svg-inline.png) [확대](dark-390-locality-sharing.svg-pinch.png)|[기본](dark-390-task-symmetry.svg-inline.png) [확대](dark-390-task-symmetry.svg-pinch.png)|[기본](dark-390-group-convolution.svg-inline.png) [확대](dark-390-group-convolution.svg-pinch.png)|[기본](dark-390-deep-sets.svg-inline.png) [확대](dark-390-deep-sets.svg-pinch.png)|[기본](dark-390-graph-relations.svg-inline.png) [확대](dark-390-graph-relations.svg-pinch.png)|[기본](dark-390-attention-permutation.svg-inline.png) [확대](dark-390-attention-permutation.svg-pinch.png)|[기본](dark-390-experiment-plan.svg-inline.png) [확대](dark-390-experiment-plan.svg-pinch.png)|
|dark|[360](dark-360-page.png)|320px|[기본](dark-360-bias-origin.svg-inline.png) [확대](dark-360-bias-origin.svg-pinch.png)|[기본](dark-360-locality-sharing.svg-inline.png) [확대](dark-360-locality-sharing.svg-pinch.png)|[기본](dark-360-task-symmetry.svg-inline.png) [확대](dark-360-task-symmetry.svg-pinch.png)|[기본](dark-360-group-convolution.svg-inline.png) [확대](dark-360-group-convolution.svg-pinch.png)|[기본](dark-360-deep-sets.svg-inline.png) [확대](dark-360-deep-sets.svg-pinch.png)|[기본](dark-360-graph-relations.svg-inline.png) [확대](dark-360-graph-relations.svg-pinch.png)|[기본](dark-360-attention-permutation.svg-inline.png) [확대](dark-360-attention-permutation.svg-pinch.png)|[기본](dark-360-experiment-plan.svg-inline.png) [확대](dark-360-experiment-plan.svg-pinch.png)|

## 그림에서 확인한 내용

1. 같은 파형 아래에 네 가지 개입 위치가 구분된다. 갱신 경로는 개념 예시라는 점을 캡션에 명시했다. 작은 보조 문구는 확대가 필요하다.
2. 입력과 출력은 세 패널에서 정렬된다. 가운데는 출력별 그룹, 오른쪽은 상대 위치별 공유다. 색을 해석하는 기준이 패널마다 달라 하단 설명과 본문을 함께 읽는다.
3. 7×7 원본과 이동, 회전의 픽셀 위치를 검산했다. 모양 판정은 같고 방향만 회전 시 바뀐다. 분할 마스크는 입력과 같은 위치에 있다.
4. 첫 렌더에서 CNN과 G-CNN의 왼쪽 끝이 각각 약 24, 40 SVG 단위 잘렸다. x=20인 두 라벨의 text-anchor만 middle에서 start로 바꿨다. 수정 후 화면에서 두 이름이 온전히 보인다. 나머지 일곱 파일은 원본과 바이트 단위로 일치한다. 작은 행렬의 개별 숫자는 모바일 확대에서 확인한다. 네 필터와 입력 회전 전후의 응답 72개를 모두 계산했다.
5. 순서가 바뀌어도 원소 색과 합계가 대응한다. 반복 횟수 예시는 다중집합이고 본문에서 세 좌표가 놓치는 반례도 다룬다.
6. 이웃 합과 노드 이름을 따로 읽을 수 있다. 순열 후 가운데 노드는 c이며 새 이름순 결과는 (1,1,2)다.
7. 원소 이름이 행과 열에서 함께 이동한다. 반올림 전 값으로 계산해 출력 순서를 대조했다. 모바일에서 소수점은 확대해 읽는다.
8. 위치와 회전, 순열과 크기 변화, 이름 변경과 그래프 크기를 분리했다. 그림의 과제 지표는 측정 계획이고 실측 성능은 없다.

## 재현

저장소 루트에서 실행한다. R1은 승인된 정적 원본이므로 공통 생성기에 재등록하지 않았다. 아래 전용 검사가 참조 파일 및 빌드 결과의 일치, 수치, 배치와 뷰어 동작을 검사한다. 독립 검수는 별도다.

```sh
d=docs/figure-design/architectural-inductive-bias
q=docs/handoff/reviews/aib
(cd "$d" && sha256sum -c SHA256SUMS)
python3 "$q/verify.py" "$d/data.json"
sha256sum -c "$q/sha256.txt"
npm run build && npm run check
npm run build:preview && BLOG_PREVIEW=1 npm run check
export CHROMIUM_PATH=/usr/bin/chromium
node "$q/geometry.mjs"
node "$q/compare.mjs"
node "$q/check.mjs"
```
