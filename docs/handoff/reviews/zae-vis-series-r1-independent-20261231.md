# zae-vis R1 독립 시각 재검수 — FAIL

- 2026-12-31 KST. #21, 구현 `848a249e6fa4dfba85f692567cbf5932a08dda6b`, 검수 시점 dev `8125b218baf4992dc57d3349d0e48e4ee8a11c4a`.
- [CI #370](https://github.com/zae-park/zae-park.github.io/actions/runs/52949283152) 성공과 편집 품질 판정을 분리한다. 공개 DEV Memory HTML 및 아래 SVG를 직접 내려받아 동일 720px(표시 폭 변경 사례 600px)로 렌더링, 이전과 대조했다. 브라우저 통합 모바일/확대 신규 독립 검수는 PENDING.
- R1 시안 패키지의 교체 SVG 5종 × PC/모바일 모두 실제 게재 파일과 Git blob SHA 일치. Reference fidelity는 확인되나 설계 품질은 FAIL. 사용자가 첫 포스트의 Figure 퇴화를 특히 지적했다. 시안 설계 자체의 질적 퇴행으로 재검토한다.
- 운영 배포 금지. R2 수정 범위/참조를 먼저 소유자와 확정한다. 이번 보고서는 원고, 자산, 엔진, 테마, 스킬을 바꾸지 않는다.

## Phase 0 Memory (최우선)

공개 [DEV](https://zae-park.github.io/dev/2026/11/29/zae-vis-phase0-memory/). 기존 및 현재 원본은 dev에 보존되어 있다. 아래 링크는 공개 DEV에서 실물 대조에 사용한 자산.

| Figure | 판정 및 근거 | R2 제안 |
|---|---|---|
| 1 | 동일 이미지 참조, 이번 변경 없음 | 유지 |
| 2 | FAIL. [기존 카드형](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/memory-six-views-layout.svg) → [R1](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/memory-query-views-r1.svg). 유형별 아이콘, 명칭, 질문, 예시를 묶은 시각 계층이 제거되고 6개 반복 행과 화살표로 치환됨. 공통 기록 관점이라는 사실은 기존 캡션에도 있었음. | 기존 카드형 복원, 사실 보완은 캡션/본문 유지. |
| 3 | REVISE. [기존](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/memory-composition-r2.svg) → [현재](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/memory-composition-r2-v21.svg). 구조는 동일하나 '어느 프로젝트에 적용되나?' 등 독자 질문이 명세형 명사로 대체됨. | 질문형 설명을 복원하되 구두점 수정 유지. |
| 4 | RETAIN. [기존](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/v01-story-layout.svg) → [현재](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/v01-story-layout-v21.svg). 렌더 대조상 구조 동일, 구두점 정리. | 현재 유지. |
| 5 | RETAIN. [기존](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/context-package-comparison-r2.svg) → [현재](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/context-package-comparison-r2-v21.svg). 렌더 대조상 비교 구조 유지, 구두점 정리. | 현재 유지. |
| 6 | 동일 이미지 참조, 이번 변경 없음 | 유지 |
| 7 | FAIL. [기존 전체 아키텍처](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/shared-memory-architecture-r2.svg) → [R1](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/memory-operation-boundary-r1.svg). AI, 공통 인터페이스, 규칙, 공유 기록의 계층/연결이 사라지고 독립된 3개 요청 흐름만 남음. 아키텍처가 본문의 링크로 밀려나 핵심 요약의 역할 상실. | 기존 전체 아키텍처와 캡션의 목적 복원. 요청별 검사는 본문 예시나 보조 표로 표현. |

## 추가 확인

- Evolution F3: [기존](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/evolution-schema-time-r5.svg) → [R1](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/evolution-schema-view-r1.svg). 원본과 조회 구분, 구체적 값은 좋아졌으나 시간축 및 Stable Core 범위가 사라짐. 기존 시간축에 검증된 원본/조회 차이를 보완하는 방향 제안.
- Evolution F5: [기존](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/evolution-role-r1.svg) → [R1](https://zae-park.github.io/dev/diagrams/zae-vis-phase0/evolution-plan-review-r1.svg). Evolution Center의 역할 그림이 승인 시점 대 실행 직전의 레코드 수 비교로 바뀜. 기존 역할 그림 복원, 승인 사례는 본문으로 유지 제안.
- Phase 5 F4: [기존](https://zae-park.github.io/dev/diagrams/zae-vis-phase5/product-relay-r1.svg) → [R1](https://zae-park.github.io/dev/diagrams/zae-vis-phase5/phase5-file-continuity-r1.svg). 파일의 연속성의 구체적 값은 유용하나 사용자 중계/제품 응답/사후 재현의 시각 경계와 인계 관계를 잃고 동일한 값이 반복됨. 세 영역 구조 복원, 필요한 실제 데이터만 보완 권장.
- 나머지 Figure와 통합 모바일, 확대, 라이트/다크는 다음 독립 검수 PENDING. 자체 검수의 36개 PASS를 독립 PASS로 승격하지 않는다.

## R2 설계 승인 기준 제안

기존 Figure를 기준으로 신규 시안이 형태, 역할, 정보 전달, 본문 연속성 중 실제로 개선하는 항목을 검증한다. 기존보다 우수하지 않으면 자산 유지/복원을 기본값으로 한다. 텍스트 반복을 줄이려던 변경이 핵심 시각 관계를 제거해서는 안 된다. 같은 폭의 수정 전후 실제 렌더를 보여 주며 원래 Figure 의도, 유지된 관계, 바뀐 사실과 개선 근거를 명시한다. 소유자 승인 이후에만 READY로 전환한다.
