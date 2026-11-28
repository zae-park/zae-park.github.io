---
title: "RAG를 넘어 AI 에이전트의 작업 상태를 관리하기"
date: 2026-11-29 09:01:00
tags: [RAG, AI Agent, Concurrency]
categories: AI Infrastructure
series: zae-vis Phase 0
---
## 관련성이 높다는 것은 반드시 필요한 정보라는 뜻이 아니다

기존 zae-vis는 검색 결과의 주변 문맥과 출처를 제공했다. 이 방식은 과거 기록을 찾는 데 유용하지만 현재 작업의 소유자나 반드시 준수해야 할 규칙을 정확히 전달하는 계약은 아니다.

예를 들어 합성 상황에서 에이전트에게 저장소 수정 작업을 요청하면 검색 결과가 과거 구현과 관련된 문서를 반환할 수 있다. 그러나 현재 브랜치 정책이 검색어와 유사하지 않아 누락되면, 검색 품질이 높더라도 작업은 잘못된 방향으로 진행될 수 있다.

따라서 v2에서는 승인된 규칙 및 현재 상태를 필수 Context로 구성하고 유사도 검색은 선택적 증거를 수집하는 데 활용하도록 설계했다.

## Context Package의 책임

필수 정보가 토큰 예산을 초과한 경우에는 조용히 제거하지 않고 분할 또는 오류를 반환한다. 검색 전후에 권한을 확인하며 검색된 문서는 명령 권한을 갖지 않는다. Package에는 task revision과 asset revision 참조가 포함된다. 이 package 자체는 정본이 아니라 특정 시점의 snapshot이다.

![필수 규칙/현재 상태와 선택적 retrieval의 분리](/diagrams/zae-vis-phase0/v05.svg)

*그림 05. Context Assembly. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S04](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [S14](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [S15](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/capabilities.md).*

S04 §8 순서. 선택 경로 점선, 필수 경로 실선. source snippets는 신뢰되지 않은 자료, 권한 부여 불가. package는 정본이 아니므로 갱신 시 revision 재검증.

<details>
<summary>그림의 관계 및 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| Agent request | Authentication & Scope | 1 인증 |
| Authentication & Scope | Denied | 권한 없음 |
| Authentication & Scope | Mandatory rules | 2 규칙 |
| Mandatory rules | Current state | 3 최신 상태 |
| Current state | Optional retrieval | 4 선택 검색 |
| Current state | Budget | 검색 끈 경로 |
| Optional retrieval | Budget | 5 허용된 자료 |
| Budget | Split/Error | 필수 초과 |
| Budget | Context Package | 예산 충족 |
| Context Package | Agent | 6 전달 |

- 실제 context assembler 및 2개 agent 연동 미검증.
- 검색 성능/토큰 예산 실측 없음.

</details>

## 에이전트 간 인계는 대화 요약만으로 충분한가?

작업을 인계한다는 것은 이전 에이전트의 대화나 내부 추론을 복사하는 것이 아니다. 목표, 완료 기준, 현재 상태, 근거, 다음 행동 그리고 수정 권한을 명시적으로 전달하는 것이다.

다음은 명세에 포함된 합성 예시다.

| 시점 | Owner | Revision | Fencing token |
|---|---|---:|---:|
| A 작업 중 | A | 4 | 2 |
| B 인계 수락 | B | 5 | 3 |
| A의 늦은 수정 | 거절 | 4 | 2 |

Revision은 읽었던 상태가 여전히 최신인지 검증한다. Fencing token은 이미 소유권을 잃은 작업 주체의 늦은 쓰기를 막는 데 사용한다. B의 수락은 인증, 권한, 만료, 예상 revision을 확인하고 소유자 및 fence, checkpoint, audit를 하나의 transaction으로 갱신하도록 설계했다.

| 상황 | 처리 방식 |
|---|---|
| 인계 요청 이후 task 변경 | 기존 offer를 stale로 처리 |
| 같은 수락 요청 재시도 | 동일 key와 payload라면 기존 결과 반환 |
| 이전 에이전트의 늦은 응답 | revision 또는 fence 검사에서 거절 |
| lease 만료 | 완료나 자동 인계로 해석하지 않음 |

![허용 전이와 완료/소유권 guard](/diagrams/zae-vis-phase0/v06.svg)

*그림 06. Task 상태 전이. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S04](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md).*

S04 §6 전이표를 반영. completed/cancelled terminal; 후속 task 별도. checkpoint나 lease 만료만으로 완료/이전되지 않음. not_run을 passed로 취급하지 않는다.

<details>
<summary>그림의 관계 및 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| proposed | ready | 목표 및 기준 설정 |
| proposed | cancelled | 취소 |
| ready | in_progress | 권한 및 lease 획득 |
| ready | cancelled | 취소 |
| in_progress | blocked | 유효 ownership/fence |
| in_progress | completed | 유효 ownership/fence 및 기준 검증 |
| in_progress | cancelled | 유효 ownership/fence |
| blocked | ready | 블로커 해결/재계획 |
| blocked | cancelled | 취소 |

- 실제 상태 머신/lease 복구 미검증.

</details>

![정상 인계, 늦은 쓰기, 재시도, rollback](/diagrams/zae-vis-phase0/v07.svg)

*그림 07. Handoff: revision과 fencing token. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S04](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [S12](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/server/test/v2-storage-spike.test.ts).*

S04 §6~7 합성 예시. offered→accepted/rejected/expired/revoked 별도 범례. Node spike는 rev1→2 및 두 연결 순차 경합만 테스트하므로 fence/lease/auth/receipt의 실증으로 표현 금지.

<details>
<summary>그림의 관계 및 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| Agent A | Checkpoint cp-004 | 1 checkpoint |
| Checkpoint cp-004 | Offer | 2 offer |
| Offer | Agent B | 3 전달 |
| Agent B | Guard | 4 accept |
| Guard | Rejected/stale | guard 실패 |
| Guard | Atomic update | 통과 |
| Atomic update | Task revision 5 | 5 commit |
| Atomic update | Rejected/stale | 실패 rollback |
| Agent A | Rejected/stale | 6 늦은 rev4/fence2 쓰기 |
| Agent B | Receipt | 동일 요청 재시도 |
| Receipt | Task revision 5 | 기존 결과 반환 |

- 실제 agent 인계와 병렬 부하 미검증.
- Git 충돌/checkout은 별도.

</details>

## 설계의 한계

별도의 상태 모델은 일반 검색보다 구현 복잡도가 높다. 그러나 현재 작업의 정확성은 유사도 순위로 보장할 수 없기 때문에 정본 상태 및 권한 검증에 책임을 둔다. Node의 합성 저장소 테스트가 존재하지만 신규 Python 서비스 전체의 인계 안정성을 실증한 것은 아니다.

[도메인 및 인계 명세](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md)
