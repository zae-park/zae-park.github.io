# Reference v1 렌더링 충실성 검증

[시안 b86413f](../reference-v1/)을 기준으로 [별도 생성 코드](render.mjs)에서 Figure와 alignBoxes를 사용해 재구현했다. 생성 시 참조 파일을 읽지 않는다. 이번 검증은 게시 경로와 분리했다. 왼쪽 CURRENT는 비교 도구가 고정한 f471507이며 가운데 REFERENCE와 오른쪽 IMPLEMENTATION이 검증 대상이다.

| 그림 | 720px | 350px | 320px |
|---|---|---|---|
| [Trainer 구현 SVG](trainer.svg) | [19.50px](trainer-720.png) | [9.48px](trainer-350.png) | [8.67px](trainer-320.png) |
| [Add-ons 구현 SVG](addons.svg) | [18.00px](addons-720.png) | [8.75px](addons-350.png) | [8.00px](addons-320.png) |

표의 수치는 최소 글자 크기이며 링크는 동일 폭 비교판이다. Chromium 156.0.8078.79, DPR 1에서 여섯 비교판을 직접 열어 확인했다. Trainer의 두 열, 반환 키와 logging(), Add-ons의 계단과 두 super() 경로에 추가된 강조나 위치 변화가 없다. 작은 화면에서는 두 그림 모두 보조 문구와 코드가 작다.

- [검증 코드](verify.mjs)에서 Trainer 25개와 Add-ons 22개 텍스트의 문구 및 속성, 블록과 선의 속성, 사용한 화살촉, 캔버스 크기를 대조했다. 음수 자간, 강제 글자 폭, 추가 굵기를 쓰지 않았다. 480×505와 480×400을 유지했다.
- 세 폭에서 각각 동일한 화면 위치로 별도 캡처한 PNG가 모두 바이트 단위로 동일했다. SVG 소스 자체는 공용 엔진의 미사용 마커, 기본 글꼴 선언과 흰 배경 표현 등이 다르다. 다른 기기의 글꼴 환경까지 검증한 결과는 아니다.
- 설계 측 확인 사항은 모바일 최소 크기다. 350px와 320px 모두 본문 검사 기준 11.5 CSS px 미만이다. 그림과 검사 기준을 그대로 유지했다. 본문 적용 및 배포는 보류했다.

저장소 루트에서 Playwright Chromium으로 재현한다. 시스템 Chromium이면 CHROMIUM_PATH를 지정한다.

```sh
d=docs/figure-design/trainer/handoff
o=$d/fidelity-v1
node "$o/render.mjs"
node "$o/verify.mjs"
for id in trainer addons; do
  node "$d/compare.mjs" "$id" "$d/reference-v1/$id.svg" "$o/$id.svg"
done
```
