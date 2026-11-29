---
title: "AI 에이전트끼리 하던 일을 어떻게 이어받을까?"
date: 2026-11-29 09:01:00
tags: [RAG, AI Agent, Concurrency]
categories: AI Infrastructure
series: zae-vis Phase 0
---

zae-vis는 여러 AI 에이전트가 기억과 작업 상태를 공유하도록 설계 중인 도구다. 이번 글에서는 한 에이전트가 하던 일을 다른 에이전트가 이어받는 상황을 살펴본다.

## 검색 결과가 좋으면 AI가 작업도 잘 이어갈까?

기존 zae-vis는 검색 결과와 함께 주변 문맥과 출처를 보여줬다. 지난 기록을 찾을 때는 유용하다. 하지만 지금 누가 작업 중인지, 꼭 지켜야 할 규칙은 무엇인지까지 항상 알려주는 것은 아니다.

예를 들어 AI 에이전트에게 저장소를 수정해 달라고 요청했다고 가정해 보자. 검색 결과가 과거 구현과 관련된 문서를 반환할 수 있다. 그러나 현재 브랜치 정책이 검색어와 유사하지 않아 누락되면, 검색 품질이 높더라도 작업은 잘못된 방향으로 진행될 수 있다.

그래서 v2에서는 꼭 지켜야 할 규칙과 현재 상태를 먼저 전달하고, 유사도 검색은 필요한 참고 자료를 더 찾는 데 사용하도록 했다.

## 꼭 필요한 정보는 어떻게 빠뜨리지 않을까?

필수 정보를 한 번에 넣기에는 토큰이 부족하다면 어떨까? 몰래 빼버리는 대신 나눠 전달하거나 오류를 알려주도록 했다. 검색 전후에는 접근 권한을 확인하고, 검색된 문서 자체가 에이전트에게 명령할 수는 없도록 한다. 이렇게 만든 Context Package에는 작업과 지식의 버전(revision)도 함께 담긴다. 특정 시점의 상태를 담은 스냅샷이므로 언제나 최신이라고 가정하면 안 된다.

![필수 규칙/현재 상태와 선택적 retrieval의 분리](/diagrams/zae-vis-phase0/v05.svg)

*그림 1. AI에게 꼭 필요한 정보부터 전달하기. 아직 구현 전인 설계를 그린 것이다. 근거: [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [에이전트 연동 범위](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/capabilities.md).*

꼭 필요한 규칙과 현재 상태를 먼저 챙긴 뒤 참고 자료를 선택적으로 찾는다. 전달받은 문서는 명령이 아니며 작업 버전이 바뀌면 다시 확인해야 한다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

- 실제 context assembler 및 2개 agent 연동 아직 확인하지 않음.
- 검색 성능/토큰 예산 실측 없음.

</details>

## 다른 AI에게 대화 요약만 넘기면 충분할까?

작업을 이어받는 입장에서는 이전 대화 전체보다 무엇을 해야 하고, 어디까지 끝났으며, 다음에 무엇을 할 수 있는지가 중요하다. 그래서 목표, 완료 기준, 현재 상태, 근거, 다음 할 일과 수정 권한을 함께 전달하도록 했다.

가상의 예시로 A가 하던 일을 B가 이어받는 상황을 살펴보자.

| 시점 | Owner | Revision | Fencing token |
|---|---|---:|---:|
| A 작업 중 | A | 4 | 2 |
| B 인계 수락 | B | 5 | 3 |
| A의 늦은 수정 | 거절 | 4 | 2 |

여기서 revision은 읽었던 상태가 아직 최신인지 확인하는 번호다. fencing token은 이미 작업을 넘겨준 A가 뒤늦게 내용을 덮어쓰지 못하게 하는 장치다. B가 작업을 받으면 인증, 권한, 만료 여부와 예상 revision을 확인하고 담당자, token, 작업 중간 기록(checkpoint), 변경 이력(audit)을 한 트랜잭션에서 함께 바꾸도록 설계했다.

| 상황 | 처리 방식 |
|---|---|
| 인계 요청 이후 task 변경 | 기존 offer를 stale로 처리 |
| 같은 수락 요청 재시도 | 동일 key와 payload라면 기존 결과 반환 |
| 이전 에이전트의 늦은 응답 | revision 또는 fence 검사에서 거절 |
| lease 만료 | 완료나 자동 인계로 해석하지 않음 |

![허용 전이와 완료/소유권 guard](/diagrams/zae-vis-phase0/v06.svg)

*그림 2. 작업 상태는 어떻게 바뀔까? 아직 구현 전인 설계를 그린 것이다. 근거: [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md).*

작업 중간 기록을 남겼거나 lease가 만료되었다고 해서 작업이 끝나거나 자동으로 넘어가는 것은 아니다. 실행하지 않은 테스트도 통과로 처리하지 않는다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

- 실제 상태 머신/lease 복구 아직 확인하지 않음.

</details>

![정상 인계, 늦은 쓰기, 재시도, rollback](/diagrams/zae-vis-phase0/v07.svg)

*그림 3. AI끼리 작업을 안전하게 이어받는 방법. 아직 구현 전인 설계를 그린 것이다. 근거: [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [Node.js 저장소 테스트 코드](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/server/test/v2-storage-spike.test.ts).*

A에서 B로 작업을 넘기는 가상의 흐름이다. 기존 Node 실험은 두 연결을 순서대로 실행한 테스트이므로 fencing token이나 lease까지 검증한 것은 아니다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

- 실제 agent 인계와 병렬 부하 아직 확인하지 않음.
- Git 충돌/checkout은 별도.

</details>

## 이렇게 하면 모든 인계 문제가 해결될까?

검색만 할 때보다 관리해야 할 상태가 많아진다. 하지만 검색 순위만으로는 지금 누가 무엇을 할 수 있는지 보장하기 어렵다. 그래서 실제 작업 상태와 권한을 따로 확인하는 쪽을 선택했다. 기존 Node 저장소의 가상 데이터 테스트는 있지만 새 Python 서비스에서 실제 에이전트끼리 안정적으로 작업을 이어받는지는 아직 확인해야 한다.

[도메인 및 인계 명세](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md)
