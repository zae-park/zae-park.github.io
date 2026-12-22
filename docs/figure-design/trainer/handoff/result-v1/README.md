# 외부 설계 v1 구현 검수

왼쪽은 기준본 f471507, 가운데는 [요청 측 시안 b86413f](../reference-v1/), 오른쪽은 [구현본](../../../../../source/diagrams/zae-engine/)이다. 열마다 같은 CSS 폭으로 렌더링하고 원본의 종횡비를 유지했다.

| 대상 | 데스크톱 | 모바일 | 좁은 모바일 |
| --- | --- | --- | --- |
| Trainer | [720px](trainer-720.png) | [350px](trainer-350.png) | [320px](trainer-320.png) |
| Add-ons | [720px](addons-720.png) | [350px](addons-350.png) | [320px](addons-320.png) |

## 관찰과 조정

- Trainer에서 공통 준비, 점선 실험 영역, 반환 키와 공통 후처리는 모두 run_batch 안에 있다. 분류의 호출 한 개와 복원의 두 개가 각각 scores, u, v를 가리킨다. 두 열에서 각자의 반환 키까지 독립적으로 이어진다. 합류선 없이 선택 문구로 한 실험만 실행함을 표시했다.
- 반환 표기는 키 요약이다. 선택한 사전에서 loss만 역전파에 쓰고 기록에는 전체 사전을 넘긴다. 시안의 logging()은 호출 단계 이름으로 인자 표기를 생략한다. 그림만으로 전체 사전 전달을 명시적으로 확인하기 어렵다는 한계가 있다. 시안 외의 선이나 인자는 추가하지 않았다. Figure 1 캡션은 본문 변경 범위 밖이므로 유지했다.
- Add-ons의 네 행은 아래로 갈수록 오른쪽으로 이동하고 세 확장 화살표는 아래를 향한다. 첫 진입은 logging이 WandBLogger, check_better가 TrainerWithStateManager 행에 있다. 두 super() 선은 구현 없는 행을 건너뛰고 위쪽 Trainer의 각 2번에 도착한다. UML 삼각형은 없다. Figure 2 캡션만 명세대로 바꿨다.
- 코드와 일반 글꼴을 구별하고 긴 수식과 클래스명에 폭을 더 배분했다. 글리프의 가로 확대·축소 없이 자간을 조정했다. 시안 대비 480 단위 폭에서 Trainer 높이는 505에서 535, Add-ons는 400에서 420으로 늘렸다. 분류와 복원의 내부 폭은 190과 238이다. 첫 렌더링에서 가까웠던 메서드 제목을 분리하고 각 열 중앙에 맞췄다. 화살촉은 도착 경계 직전에 끝나고 super() 글자 뒤로 선이 지나가지 않는다.
- 기존 Figure, alignBoxes, path와 프로젝트 전용 SVG 속성 및 열린 화살촉을 사용했다. 공용 엔진과 시안은 그대로다. SVG 텍스트의 내용 및 등장 횟수를 대조해 차이가 없음을 확인했다. 배경색 white와 #fff를 동일하게 보면 사각형 채움색별 수도 일치한다.

## 검증과 재현

Chromium에서 비교판 6장을 열어 확인했다. 본문 뷰포트 1440·390·360px에서 그림 폭은 720·350·320px, 최소 글자 크기는 26.25·12.76·11.67 CSS px였다. 데스크톱과 가장 좁은 본문 캡처에서도 가림이나 잘림 없이 각 열과 화살촉을 확인했다. 실제 기기별 대체 글꼴은 달라질 수 있다.

[엔진 환경](../../../../../tools/figures/README.md)에서 코어 테스트 24개, 고정 버전 런타임 대조, 생성물 재현, SVG 검사, 프리뷰 빌드 및 정적 검사, article-review와 manifest 생성이 통과했다. 저장소 루트에서 이번 커밋의 비교판을 재현하려면 다음 명령을 사용한다.

```sh
d=docs/figure-design/trainer/handoff
for id in trainer addons; do
  node "$d/compare.mjs" "$id" "$d/reference-v1/$id.svg" "source/diagrams/zae-engine/$id.svg"
done
```
