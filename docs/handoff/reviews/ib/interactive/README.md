# Figure 1 조작 검수

로컬 preview 빌드를 Chromium으로 열었다. 열 제목은 a와 gₐ(4)다. 마지막 열은 JS 없이 읽는 원본이다.

|테마|그림 폭|0.5 → 16|−0.5 → −8|−0.1 → 1.6|0 → 4|JS 끔|
|---|---|---|---|---|---|---|
|light|720px|[default](light-1440-default.png)|[min](light-1440-min.png)|[preferred](light-1440-preferred.png)|[zero](light-1440-zero.png)|[fallback](light-1440-fallback.png)|
|light|350px|[default](light-390-default.png)|[min](light-390-min.png)|[preferred](light-390-preferred.png)|[zero](light-390-zero.png)|[fallback](light-390-fallback.png)|
|light|320px|[default](light-360-default.png)|[min](light-360-min.png)|[preferred](light-360-preferred.png)|[zero](light-360-zero.png)|[fallback](light-360-fallback.png)|
|dark|720px|[default](dark-1440-default.png)|[min](dark-1440-min.png)|[preferred](dark-1440-preferred.png)|[zero](dark-1440-zero.png)|[fallback](dark-1440-fallback.png)|
|dark|350px|[default](dark-390-default.png)|[min](dark-390-min.png)|[preferred](dark-390-preferred.png)|[zero](dark-390-zero.png)|[fallback](dark-390-fallback.png)|
|dark|320px|[default](dark-360-default.png)|[min](dark-360-min.png)|[preferred](dark-360-preferred.png)|[zero](dark-360-zero.png)|[fallback](dark-360-fallback.png)|

gₐ(x) = x + ax(x−1)(x−2). 슬라이더는 −0.5부터 0.5까지 0.05 간격이다. 관측점 세 개와 학습 MSE 0은 변하지 않는다. x=4에서 4+24a가 된다. [검사](check.mjs)는 각 검사 상태에서 201개 좌표를 독립적으로 식에 대입한다. [12개 환경](results.json)에서 직접 진입과 홈 경유, JS 유무를 나누어 확인했다. 데스크톱 드래그, 모바일 터치 에뮬레이션, Home/End, 방향키, 연속 입력과 초기화를 점검했다.

두 테마에서 흰 플롯의 범례와 본문 조작부를 구분할 수 있었다. 320px에서도 음수 예측이 잘리지 않고 a=0에서 선종과 동심원이 일치를 드러낸다. 작은 축 숫자는 [기본값 그림 확대](../README.md)로 확인할 수 있다. 확대는 현재 슬라이더 값을 복제하지 않는다. 초기 검수에서 보조 문구가 화면에 노출되어 스타일 적용 위치를 수정한 뒤 다시 촬영했다.

저장소 루트에서 npm run build:preview 후 아래 명령을 실행한다. 캡처를 갱신하므로 공개 주소 검사는 별도 작업 사본에서 실행한다.

```sh
export CHROMIUM_PATH=/usr/bin/chromium
node docs/handoff/reviews/ib/check.mjs
node docs/handoff/reviews/ib/interactive/check.mjs
LIVE_URL=https://zae-park.github.io/dev/ node docs/handoff/reviews/ib/interactive/check.mjs
```
