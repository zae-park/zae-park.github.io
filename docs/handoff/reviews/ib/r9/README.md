# Figure 4, 위치 표시와 음영 사이의 간격

[수정 커밋](https://github.com/zae-park/zae-park.github.io/commit/865baf8ece3686c0ac36a2c4257ec5c607d4108b). 비교 이미지 위는 21350ef, 아래는 수정본이다. 확대 열은 공통 뷰어에서 확대 버튼에 해당하는 + 키를 두 번 누른 후 방향키로 각 위치를 찾아 캡처한 원본 픽셀이다.

|테마|본문 폭|전후|확대 30|확대 90|빈 픽셀 행, 본문 / 확대|
|---|---|---|---|---|---|
|light|720px|[비교](light-1440-shift.svg-inline.png)|[30](light-1440-30.png)|[90](light-1440-90.png)|11 / 41|
|light|350px|[비교](light-390-shift.svg-inline.png)|[30](light-390-30.png)|[90](light-390-90.png)|4 / 20|
|light|320px|[비교](light-360-shift.svg-inline.png)|[30](light-360-30.png)|[90](light-360-90.png)|4 / 18|
|dark|720px|[비교](dark-1440-shift.svg-inline.png)|[30](dark-1440-30.png)|[90](dark-1440-90.png)|11 / 41|
|dark|350px|[비교](dark-390-shift.svg-inline.png)|[30](dark-390-30.png)|[90](dark-390-90.png)|4 / 20|
|dark|320px|[비교](dark-360-shift.svg-inline.png)|[30](dark-360-30.png)|[90](dark-360-90.png)|4 / 18|

이전 음영 상단 y=64가 숫자의 기준선 y=68 위로 올라와 숫자 아랫부분을 가로질렀다. 숫자를 y=65, 음영 상단을 y=75로 옮겼다. 선 두께의 절반까지 고려한 기준선 간격은 9.5 SVG 단위다. 음영 하단 212와 폭 20.4, 두 파형과 분할 마스크의 중심 30, 90, 분류 결과는 같다. 새 캡처에서 제목과 숫자, 숫자와 음영, 마스크와 눈금 모두 분리돼 보인다.

## 여섯 그림 검수

[본문과 확대 캡처](../README.md)를 확인했다. F1 범례와 곡선, F2 작은 곡선과 예측값, F3 입력 및 출력과 연결선, F5 마진과 예측 문구, F6 위치 범위와 분기선에서 같은 간섭은 보이지 않았다. F4 외의 다섯 SVG와 본문은 이전 커밋과 동일하다.

[브라우저 측정](fonts.json)은 글꼴 목록과 CSS 적용 후 화면 배율을 사용했다. F2의 기본 속성 기준 경고와 달리 반응형 본문은 350px에서 12.76px, 320px에서 11.66px다. F3은 각각 최소 11.02px, 10.07px로 제목 외에 320px의 Input, Output도 작다. F6은 320px의 모델명 11.13px에 경고가 남는다. 해당 문구는 확대하면 읽을 수 있다. 승인된 디자인을 유지했다. F4의 숫자와 선 사이 여백은 [캡처에서 직접 센 빈 행](gaps.txt)으로도 확인했다. 모바일은 Chromium 터치 에뮬레이션이다.

## 재현

저장소 루트에서 Chromium 경로를 CHROMIUM_PATH로 지정하고 npm run build:preview 뒤 실행한다. pixels.py에는 Pillow가 필요하다.

```sh
node docs/handoff/reviews/ib/check.mjs
node docs/handoff/reviews/ib/r9/fonts.mjs
node docs/handoff/reviews/ib/r9/zoom.mjs
python3 docs/handoff/reviews/ib/r9/pixels.py
```
