# 최초 After를 기준으로 한 간결화

기준은 [b54a741](https://github.com/zae-park/zae-park.github.io/commit/b54a7413844b042237039f6b64d2ec22ac3d56ba)의 생성 코드다. 기존 원고와 다른 그림은 유지한다.

- Trainer는 480×522, 19단위 글자, 두 열과 모델 호출 세 개, 공통 실행 한 줄을 유지한다. 식별자와 식에만 단색 고정폭 글꼴을 쓴다. 두 작업 중 한쪽의 반환 키를 한 줄로 요약하고 공통 역전파와 구분한다.
- Add-ons는 480×464 안에서 위쪽 왼쪽의 Trainer부터 파생될 때마다 오른쪽 아래로 이동한다. 클래스 생성은 아래로, 직계 부모는 빈 삼각형으로 위로, 메서드 위임은 독립된 두 열의 1에서 2로 읽는다. 원고의 기존 Figure 2 캡션은 이전 방향을 설명하므로 새 그림과 불일치한다. 본문 보존 요청에 따라 수정하지 않았다.

## 동일 폭 비교

왼쪽은 최초 After, 오른쪽은 수정본이다. 저장소 루트에서 `node docs/figure-design/trainer/compare.mjs`로 재현한다. 최초 After와 이번 수정 전 커밋을 포함한 Git 이력과 Playwright Chromium이 필요하다.

| 그림 | 데스크톱 | 모바일 |
| --- | --- | --- |
| Trainer | [720px](trainer-720.png) | [320px](trainer-320.png) |
| Add-ons | [720px](addons-720.png) | [320px](addons-320.png) |

## 렌더링 검수

Chromium에서 본문 뷰포트 1440, 390, 360px의 표시 폭은 각각 720, 350, 320px였다. 최소 글자 높이 기준인 CSS font-size는 각각 28.5, 13.85, 12.67px이다. 양 끝 폭의 본문 이미지를 직접 확인했다.

- Trainer의 복원 식이 모바일에서 오른쪽 경계에 가까워 가로 길이를 조정했다. 반환 키는 각 열 바로 아래에서 끝나고 합류선 없이 선택한 작업의 loss만 공통 실행으로 넘긴다.
- Add-ons의 긴 클래스명과 열 제목에 좌우 여백을 확보했다. 빈 삼각형은 부모 블록 바깥에 있고 logging은 WandBLogger, check_better는 TrainerWithStateManager에서 시작해 각각 Trainer로 간다.
- 코어 테스트 24개, 런타임 대조, 생성물 검증, SVG 검사, 프리뷰 빌드와 정적 검사 및 본문 렌더링 검사를 통과했다.
