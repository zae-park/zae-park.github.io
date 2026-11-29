---
title: "AI 에이전트끼리 하던 일을 어떻게 이어받을까?"
date: 2026-11-29 09:01:00
tags: [RAG, AI Agent, Concurrency]
categories: AI Infrastructure
series: zae-vis Phase 0
---

AI에게 코드 수정을 부탁했는데 중간에 다른 AI로 바꿔서 작업을 이어가고 싶다면, 무엇을 전달해야 할까? 대화 전체를 복사해 주면 될까, 아니면 마지막 답변만 요약하면 될까?

zae-vis는 여러 AI 에이전트가 지식과 작업 상태를 공유하도록 설계 중인 도구다. 이번 글에서는 **AI가 알고 있는 내용을 공유하는 것에서 한 걸음 더 나아가, 하던 일 자체를 안전하게 넘기는 방법**을 고민해 본다.

## 검색 결과가 좋으면 AI가 작업도 잘 이어갈까?

기존 zae-vis는 검색 결과와 함께 주변 문맥과 출처를 보여줬다. 지난 기록을 찾을 때는 유용하다. 하지만 지금 누가 작업 중인지, 꼭 지켜야 할 규칙은 무엇인지까지 항상 알려주는 것은 아니다.

예를 들어 AI 에이전트에게 저장소를 수정해 달라고 요청했다고 가정해 보자. 검색 결과가 과거 구현과 관련된 문서를 반환할 수 있다. 그러나 현재 브랜치 정책이 검색어와 유사하지 않아 누락되면, 검색 품질이 높더라도 작업은 잘못된 방향으로 진행될 수 있다.

![검색에 걸리지 않은 작업 규칙은 별도로 전달해야 한다.](/diagrams/zae-vis-phase0/handoff-situation-layout.svg)

*검색에 걸리지 않은 작업 규칙은 별도로 전달해야 한다. (가상 상황)*

이런 문제는 검색 결과를 모델에 전달해 답변을 돕는 RAG(Retrieval-Augmented Generation)만으로 해결하기 어렵다. 브랜치 정책은 검색 순위가 낮아도 반드시 지켜야 하는 정보이기 때문이다.

그래서 먼저 반드시 전달해야 할 정보와 상황에 따라 추가할 정보를 나누기로 했다. **검색으로 찾는 정보와 빠뜨리면 안 되는 정보를 같은 방식으로 취급하지 않는 것**이 핵심이다.

## 꼭 필요한 정보는 어떻게 빠뜨리지 않을까?

AI에게 전달할 내용을 세 부분으로 나눠 보자. 반드시 지켜야 할 규칙, 현재 작업 상태, 그리고 검색으로 추가한 참고 자료다.

앞의 두 가지는 필수이고 참고 자료는 선택 사항이다. 검색 결과가 없더라도 규칙과 현재 상태는 전달해야 한다.

모델에 한 번에 입력할 수 있는 토큰 수에는 제한이 있다. 참고 자료를 줄여도 필수 정보가 들어가지 않는다면, 몰래 생략하는 대신 나누어 전달하거나 오류를 알려주도록 했다. 검색 전후에는 접근 권한도 확인한다. 검색된 문서 안의 문장이 새로운 명령으로 취급되어서는 안 된다.

이렇게 준비한 전달 묶음을 **Context Package**라고 부르기로 했다. 작업과 지식의 버전도 함께 담기 때문에 언제의 상태를 전달했는지 알 수 있다. 다만 그것은 특정 시점의 정보이지, 이후에도 항상 최신이라는 뜻은 아니다.

![필수 규칙/현재 상태와 선택적 retrieval의 분리](/diagrams/zae-vis-phase0/v05-story-layout.svg)

*그림 1. 인수인계에 필요한 규칙과 현재 상태는 반드시 전달하고, 참고 자료는 남은 예산에서 선택한다. (목표 설계)*

<details>
<summary>그림의 근거와 전체 기술 관계도</summary>

[지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [에이전트 연동 범위](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/capabilities.md). [세부 관계도](/diagrams/zae-vis-phase0/v05-panel-layout.svg).

</details>

꼭 필요한 규칙과 현재 상태를 먼저 챙긴 뒤 참고 자료를 선택적으로 찾는다. 전달받은 문서는 명령이 아니며 작업 버전이 바뀌면 다시 확인해야 한다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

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

조금 더 까다로운 상황을 생각해 보자. AI A가 코드를 수정하고 있었는데, 사용자 요청으로 AI B가 작업을 이어받았다. 그런데 A가 이미 시작했던 작업의 결과를 뒤늦게 보내온다면 어떨까?

B에게 새로운 작업 권한을 주는 것만으로는 충분하지 않다. A의 오래된 수정도 거절할 수 있어야 한다. 아래 숫자는 이를 설명하기 위한 가상의 예시다.

| 시점 | Owner | Revision | Fencing token |
|---|---|---:|---:|
| A 작업 중 | A | 4 | 2 |
| B 인계 수락 | B | 5 | 3 |
| A의 늦은 수정 | 거절 | 4 | 2 |

**Revision**은 자신이 읽었던 작업 상태가 여전히 최신인지 확인하는 번호다. **Fencing token**은 현재 작업 권한을 가진 주체인지 확인할 때 쓰는 번호다. 담당자가 바뀌면 새 번호를 발급하고 이전 번호를 가진 요청은 거절한다.

이 예시에서 현재 `revision`은 5, `fencing token`은 3이다. A의 요청에는 이전 번호인 4와 2가 들어 있으므로 수정이 거절된다. 물론 번호만 맞는다고 모든 요청을 허용하는 것은 아니다. 인증, 접근 권한, 담당자와 만료 여부도 함께 확인해야 한다.

B에게 작업을 넘길 때에는 담당자, 권한 번호, 작업 중간 기록(checkpoint), 변경 이력을 모두 함께 갱신하기로 했다. 중간에 실패하면 일부만 바뀌지 않도록 한 트랜잭션으로 묶는 설계다.

| 상황 | 처리 방식 |
|---|---|
| 인계 요청 이후 task 변경 | 기존 인계 요청을 만료된 상태(`stale`)로 처리 |
| 같은 수락 요청 재시도 | 같은 요청 식별자와 내용이라면 기존 결과 반환 |
| 이전 에이전트의 늦은 응답 | revision 또는 fence 검사에서 거절 |
| lease 만료 | 완료나 자동 인계로 해석하지 않음 |

작업에는 담당자뿐 아니라 진행 상태도 있다. 아직 목표를 정하지 않은 작업과 테스트까지 끝낸 작업을 같은 상태로 볼 수는 없다. 그래서 시작하기 전, 진행 중, 막힌 상태, 완료와 취소를 구분하고 각 상태가 바뀔 수 있는 조건을 정했다.

![허용 전이와 완료/소유권 guard](/diagrams/zae-vis-phase0/v06-story-layout.svg)

*그림 2. 작업 완료는 단순한 상태 이름 변경이 아니라 권한과 완료 기준의 검증 결과다. (목표 설계)*

<details>
<summary>그림의 근거와 전체 기술 관계도</summary>

[지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md). [세부 관계도](/diagrams/zae-vis-phase0/v06-panel-layout.svg).

</details>

작업 권한에는 유효기간(lease)을 둘 수 있다. 하지만 중간 기록을 남겼거나 이 유효기간이 끝났다고 해서 작업이 끝난 것은 아니다. 다른 AI에게 자동으로 작업이 넘어가는 것도 아니다. 실행하지 않은 테스트도 통과로 처리하지 않는다.

![정상 인계, 늦은 쓰기, 재시도, rollback](/diagrams/zae-vis-phase0/v07-story-layout.svg)

*그림 3. 인계가 확정되는 순간 담당자와 버전, 권한 번호가 함께 바뀐다. (가상 상황)*

<details>
<summary>그림의 근거와 전체 기술 관계도</summary>

[지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [Node.js 저장소 테스트 코드](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/server/test/v2-storage-spike.test.ts). [세부 관계도](/diagrams/zae-vis-phase0/v07-panel-layout.svg).

</details>

교대 근무처럼 A가 남긴 중간 기록을 B가 확인하고 인계를 수락하는 가상의 흐름이다. 인계 전에는 A가 담당하지만, 확정 후에는 B만 새 권한으로 변경을 요청할 수 있다. 기존 Node 실험은 두 연결을 순서대로 실행한 테스트이므로 fencing token이나 lease까지 검증한 것은 아니다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

#### 작업 상태 전이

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

#### 에이전트 간 인계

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

이렇게 하면 단순히 대화를 요약해서 넘기는 것보다 관리할 정보가 많아진다. 그래도 검색 결과가 좋다는 이유만으로 작업 권한과 완료 여부까지 맞을 것이라고 기대하는 것보다는, **누가 어떤 상태에서 무엇을 바꿀 수 있는지 명확히 확인하는 편**이 낫다고 판단했다. 기존 Node 저장소의 가상 데이터 테스트는 있지만 새 Python 서비스에서 실제 에이전트끼리 안정적으로 작업을 이어받는지는 아직 확인해야 한다.

[도메인 및 인계 명세](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md)
