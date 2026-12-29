# Figure 확대 및 모바일 검수

[시안](../trainer/handoff/reference-v1/) · [렌더링 비교](../trainer/handoff/fidelity-v1/) · [정책](../../../editorial/visual-style.md#figure-review-policy) · [DEV 배포 이력](https://github.com/zae-park/zae-park.github.io/actions/workflows/pages.yml?query=branch%3Adev)

DEV 커밋별 빌드와 배포 결과는 GitHub Actions의 Blog Pages 실행 요약에 기록된다. 이 검수는 d8867f9의 fidelity-v1을 기준으로 한 Codex 자체 시각 검수다. 본문과 캡션은 유지했다.

| 본문 폭 | Trainer | Add-ons | 최소 글자 크기 (Trainer / Add-ons) |
| --- | --- | --- | --- |
| 720px | [본문](trainer-720.png) · [확대](trainer-720-zoom.png) | [본문](addons-720.png) · [확대](addons-720-zoom.png) | 19.50 / 18.00px |
| 350px | [본문](trainer-350.png) · [확대](trainer-350-zoom.png) · [이동](trainer-350-pan.png) | [본문](addons-350.png) · [확대](addons-350-zoom.png) · [이동](addons-350-pan.png) | 9.48 / 8.75px |
| 320px | [본문](trainer-320.png) · [확대](trainer-320-zoom.png) · [이동](trainer-320-pan.png) | [본문](addons-320.png) · [확대](addons-320-zoom.png) · [이동](addons-320-pan.png) | 8.67 / 8.00px |

## 판정

- **Trainer PASS**. 기본 화면에서 두 실험 영역과 공통 실행 경계, 모델 호출 횟수 및 반환 경로가 구분된다. 작은 화면에서 복원 수식과 반환 키는 작다. 확대 후 오른쪽으로 이동하면 fit, agree와 logging()까지 확인할 수 있다. 선택 문구가 양쪽을 잇는 합류선으로 대체되지 않았다.
- **Add-ons PASS**. 기본 화면에서 계단형 확장 방향과 두 위임 경로를 구분할 수 있다. 긴 클래스명, 세부 구현명, super()는 확대하여 읽었다. 처음에는 왼쪽 계층이 보이고 오른쪽으로 이동하면 두 호출 열과 진입 번호를 비교할 수 있다. 숫자와 한글이 실제로 겹치지 않고 선은 불투명한 super() 배경에 가려진다.
- 350·320px의 경고 4건은 그대로 남겼다. 모바일 초기 확대 시 그림 폭은 585·540px이며 최소 글자는 각각 Trainer 15.84·14.63px, Add-ons 14.63·13.50px이다. 확대 상태의 화면 밖 영역은 드래그하거나 화면 맞춤으로 확인한다. 확대는 SVG 소스의 크기를 바꾸지 않는다.
- 각 게시 SVG는 fidelity-v1과 바이트가 같고 세 폭의 별도 Chromium 렌더링은 Reference와 동일했다. 글꼴과 터치 동작은 기기별 차이가 있을 수 있다. 데스크톱 Chromium과 모바일 뷰포트 및 터치 에뮬레이션으로 확인했으며 실물 기기 검사는 하지 않았다.

## 동작 및 검사

[일반 PNG](png-pinch.png) · [WebP](webp-pinch.png) · [다른 SVG](svg-pinch.png) · [터치 측정](results.json) · [본문 측정](article-report.json) · [기하 검사](report.json) · [파일 해시와 검수 상태](manifest.json)

세 형식에서 두 손가락으로 360px에서 880px로 확대하고 한 손가락으로 141px 이동했다. 닫기, 포커스와 읽기 위치 복귀, 키보드 재진입, 확대, 화면 맞춤, Esc를 확인했다. 등록된 7개 그림의 21개 표시 조건에서 본문 가로 넘침과 오류가 없었다. 기존 다른 그림은 이번 시각 승인 대상에서 제외했다.

코어 테스트 24개, 런타임 대조, 등록 SVG 7개 재생성, 실제 겹침·잘림·선 침범에 대한 회귀 검사, 프리뷰 빌드, 정적 검사 및 수식 검사를 통과했다. [검사 실행 절차](../../../tools/figures/README.md)에 따라 검수하고, 아래 명령으로 시안 일치와 게시 파일을 재확인한다.

```sh
d=docs/figure-design/trainer/handoff/fidelity-v1
node "$d/verify.mjs"
for id in trainer addons; do cmp "$d/$id.svg" "source/diagrams/zae-engine/$id.svg"; done
```
