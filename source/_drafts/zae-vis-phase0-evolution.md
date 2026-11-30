---
title: "저장해 둔 지식의 의미가 바뀌면 어떡할까?"
date: 2026-11-29 09:02:00
tags: [Ontology, Schema, AI Agent, Human-in-the-loop]
categories: AI Infrastructure
series: zae-vis Phase 0
---

메모를 정리하다 보면 처음 만든 폴더 구조가 더 이상 마음에 들지 않을 때가 있다. 예를 들어 처음에는 모델 실험의 결과를 간단한 메모로 남겼다고 해보자. 나중에는 어떤 데이터셋을 사용했는지, 같은 모델을 다시 실행했는지까지 찾아보고 싶어진다. 이전 기록을 버리지 않고 새 정보와 연결할 방법이 필요해진다.

여러 AI가 함께 사용할 지식과 작업 상태를 관리하려는 zae-vis에도 비슷한 문제가 있다. 처음 정한 분류 방식이 앞으로도 계속 적절하다는 보장은 없다. 이번에는 **지식이 바뀌는 것뿐 아니라 지식을 이해하는 방식 자체가 바뀔 때** 어떻게 대응할지 생각해 보았다.

## 생각이 바뀌어서 지식 유형을 바꾸고 싶을 때는 어떡할까?

처음에는 사실, 경험, 작업 규칙, 프로젝트 지식, 참고 자료, 현재 작업 상태라는 여섯 관점으로 기억을 나누었다. 그런데 ‘어떤 데이터셋에서 성능이 좋았는지’라는 질문이 생기면 기존 관찰 기록에 데이터셋을 표시하고 싶어질 것이다. 더 나아가 새로운 실험을 실행하고 그 상태까지 관리하고 싶어지면 어떨까? 유형마다 테이블을 만들었다면 새로운 분류를 추가할 때마다 데이터베이스 구조와 코드를 수정해야 한다.

![연구 기록이 늘어나면 같은 기록을 새로운 기준으로 분류하고 싶어진다.](/diagrams/zae-vis-phase0/evolution-situation-layout.svg)

*연구 기록이 늘어나면 같은 기록을 새로운 기준으로 분류하고 싶어진다. (가상 상황)*

반대로 모든 것을 자유로운 JSON이나 그래프 노드로 저장하면 유형 추가는 쉽다. 하지만 데이터가 올바른 형식인지, 누가 수정할 수 있는지, 참조 대상이 존재하는지 확인하기는 어려워진다.

두 방식의 장점을 모두 가져올 수 없을까?

어떤 지식이든 ID와 출처, 수정 이력, 사용 범위와 권한은 필요하다. 이러한 공통 규칙은 쉽게 바뀌지 않도록 두고, 지식의 내용과 형식은 확장할 수 있게 하면 된다.

이 공통 부분을 **Stable Core**라고 부르기로 했다. 새로운 유형이 생기면 그 유형이 허용하는 데이터 형식과 버전을 목록(typed registry)에 등록하고, 저장할 때 그 형식에 맞는지 검사한다.

다만 새로운 유형이 단순한 정보가 아니라 독립적인 실행 상태와 동작을 가져야 한다면, 별도의 데이터 객체(엔티티)로 만드는 쪽을 선택한다. 어떤 변화에 어떤 방식을 사용할지 정리하면 다음과 같다.

| 변화 | 설계 대응 |
|---|---|
| 지식 내용 변경 | 기존 지식 ID를 유지하고 새 버전 저장 |
| 선택 필드 추가 | 이전 데이터도 읽을 수 있는 형식 변환 규칙 추가 |
| 새 연구 유형 | 유형 등록, 형식 검사, 조회 방식 추가 |
| 독립 실행 및 재시도 | 별도 상태를 가진 데이터 객체로 분리 |
| 의미 재정의 | 새로운 개념 ID 또는 승인된 데이터 변경 |

가령 관찰 기록(observation)에 어떤 데이터셋을 사용했는지 표시하는 `dataset_ref` 필드를 추가하고 싶다고 해보자. 이전 기록에 이 정보가 없다면 모르는 값(`null`)으로 읽으면 된다. 값을 추측해 채울 필요는 없다.

하지만 실험을 실행하고, 실패하면 다시 시도하고, 중간에 취소하는 기능까지 필요해진다면 어떨까? 이제 단순한 관찰 기록이 아니라 실행 자체를 관리해야 한다. 이 경우에는 `ExperimentRun`처럼 독립적으로 상태를 가진 객체가 필요하다. 두 예시는 실제 운영 사례가 아닌 설계를 설명하기 위한 가상의 상황이다.

<details>
<summary>기술 그림과 설계 근거 펼쳐보기</summary>

![선언적 확장과 독립 entity 승격 경계](/diagrams/zae-vis-phase0/v08-story-layout.svg)

*그림 1. 공통 규칙은 유지하되 새 유형을 등록한다. 자체 실행 상태가 필요한 객체는 별도로 관리한다. (목표 설계)*

[지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md), [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md). [세부 관계도](/diagrams/zae-vis-phase0/v08-r2-panel-layout.svg).

</details>

유형, 데이터 형식, 관계, 지식의 상태 변화 규칙, 화면 표시 방식을 각각 등록해 관리한다. 이 다섯 역할을 별도의 서비스 다섯 개로 구현한다는 뜻은 아니다. 독립 엔티티는 자체 상태나 동작이 필요할 때 사용한다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| Stable Core | Registries | 불변식 |
| Approval boundary | Registries | 승인된 선언형 변경 |
| Registries | Typed extension | 정의 |
| Typed extension | Validator | 검증 |
| Validator | KnowledgeAsset | 자산화 |
| Typed extension | 독립 상태/동작 필요? | 업무 확대 검토 |
| 독립 상태/동작 필요? | KnowledgeAsset | 아니오 |
| 독립 상태/동작 필요? | Explicit Entity | 예 |
| Explicit Entity | Domain Extension | 개발/검증/배포 |
| KnowledgeAsset | Explicit Entity | 기존 지식과 새 entity 참조 |

- 사용자 동적 편집 및 확장 runtime 미구현.
- LLM이 core 코드/권한을 변경할 수 없음.

</details>

## 같은 단어를 다른 의미로 쓰기 시작하면?

지금까지는 데이터에 어떤 필드를 둘 것인지에 대한 이야기였다. 그런데 필드의 형태가 그대로여도 **그 안에 담긴 단어의 의미가 달라질 수 있다.**

예를 들어 처음에는 Agent를 ChatGPT나 Claude 같은 AI 서비스 자체라고 불렀다고 해보자. 이후 여러 작업 주체가 한 서비스 안에서 협력하도록 만들다 보니, 각각의 작업 주체도 Agent라고 부르게 되었다. 이름은 같지만 실제로 가리키는 대상은 다르다.

| 가능한 해석 | 고려할 문제 |
|---|---|
| 이전 의미 유지 | 새 사용 맥락을 표현하지 못할 수 있음 |
| 새 의미로 재정의 | 기존 지식의 해석이 변경될 위험 |
| 두 개념으로 분리 | 기존 자산의 재분류 및 모호한 사례 처리 |
| 판단 보류 | 일관성 유지, 다만 변화 반영 지연 |

어떤 의미가 맞는지는 단어가 얼마나 자주 등장하는지나 스키마 검사만으로 결정하기 어렵다. 결국 사람이 어떻게 구분하고 싶은지가 중요하다. 그래서 AI가 단어의 쓰임이 달라졌다고 판단하면 먼저 사람에게 질문하도록 설계했다. 사용자는 변경 제안과 영향을 확인하는 화면(Evolution Center)에서 기존 의미를 유지할지, 바꿀지 결정할 수 있다.

예를 들어 다음과 같이 질문하도록 설계하였다.

> 이전에는 Agent를 ChatGPT나 Claude 같은 AI 서비스 자체로 이해했습니다. 최근 기록에서는 같은 서비스 안의 작업 수행 주체도 Agent라고 부르고 있습니다. 두 개념을 별개로 관리할까요, 아니면 기존 의미를 유지할까요?

AI가 새로운 의미를 직접 확정하는 대신 사용자가 의미를 결정하고 실제 적용은 검증된 계획을 실행하는 서비스에 맡긴다.

<details>
<summary>기술 그림과 설계 근거 펼쳐보기</summary>

![형식 변화와 의미 분리의 차이](/diagrams/zae-vis-phase0/v09-story-layout.svg)

*그림 2. 필드 추가는 기존 데이터를 읽는 방법의 변화이고, 의미 분리는 사람이 결정할 개념의 변화다. (가상 예시)*

[지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md), [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [Python 테스트 코드](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/backend/spikes/phase0/test_phase0.py). [세부 관계도](/diagrams/zae-vis-phase0/v09-panel-layout.svg).

</details>

위쪽은 데이터 형식을 바꾸는 경우다. 아래쪽은 Agent라는 단어의 쓰임을 검토하고 의미를 구분하는 경우다. Python 테스트는 일부 필드만 다룬 작은 예시였다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| Schema v1 | Read adapter | 형식 변환 |
| Read adapter | Schema v2 view | 미상 값 생성 금지 |
| 기존 Agent | 새 용례 | 의미 비교 |
| 새 용례 | 사용자 결정 | 질문 |
| 사용자 결정 | 기존 정의 | 유지/보류 |
| 사용자 결정 | AI 서비스 개념 | 분리 승인 |
| 사용자 결정 | 작업 주체 개념 | 분리 승인 |
| AI 서비스 개념 | 기존 정의 | split_from |
| 작업 주체 개념 | 기존 정의 | split_from |
| 사용자 결정 | Pending review | 모호한 대상 |

- 실제 의미 분리/대량 migration 아직 확인하지 않음.

</details>

## AI가 제안한 변경을 어떻게 안전하게 적용할까?

사람이 두 개념으로 나누기로 결정했다고 해서 AI가 기존 데이터를 바로 수정하면 될까? 이미 저장해 둔 기록 중에는 어느 쪽에 속하는지 판단하기 어려운 것도 있을 것이다. 변경으로 영향을 받는 데이터의 범위를 먼저 확인하고, 모호한 항목을 별도로 남겨둘 필요가 있다.

그래서 개념의 정의, 변경 제안, 사람의 결정, 실제 실행 기록을 각각 관리하도록 설계했다. 아래 이름들은 이 역할을 코드에서 구분하기 위해 붙인 것이다.

| 이름 | 무엇을 기록할까? |
|---|---|
| `ConceptDefinition` | stable ID, 정의 revision, 관계 |
| `EvolutionProposal` | 이전 및 새 정의, 근거, 영향 대상, plan hash |
| `EvolutionDecision` | 승인자, 선택지, 정확한 plan hash |
| `MigrationRun` | 실행 상태, checkpoint, 검증 및 실패 기록 |

예를 들어 가상의 기록 세 개 중 ‘Claude를 사용했다’는 AI 서비스로, ‘테스트를 맡은 Agent’는 작업 주체로 분류하고, ‘Agent 설정 변경’은 의미가 불분명해 그대로 남기기로 했다고 해보자. 이 세 항목을 대상으로 변경을 승인했는데 실제 적용 전에 네 번째 기록이 추가된다면 어떡할까? 처음 승인한 목록과 지금 바꾸려는 목록이 같지 않다. 새로운 기록까지 기존 승인에 포함시키는 것은 위험하다.

![승인한 분류 목록과 변경된 목록 비교](/diagrams/zae-vis-phase0/evolution-review-example.svg)

*승인한 범위와 실제 적용할 범위가 달라지면 다시 확인한다. 가상의 기록을 이용한 설명이다.*

승인할 당시의 계획을 $P$라고 하고, 실행하려는 계획을 $P'$라고 해보자. 계획의 내용을 대표하는 해시를 $H$라고 하면, 실행 전에 확인해야 할 조건 중 하나는 다음과 같다.

$H(P)=H(P')$

계획의 해시뿐 아니라 관련 데이터와 정의의 버전도 일치해야 한다. 이전 승인이 지금의 변경에도 유효하다고 가정하지 않고, 달라졌다면 영향을 다시 분석해 질문하도록 했다. 여러 지식을 한꺼번에 재분류할 때 애매한 항목은 검토 대기 상태로 남기고, 실행이 실패하면 기존 기준 데이터를 그대로 유지한다. 승인했다는 것과 실제 적용이 끝났다는 것도 구분한다.

모든 변경이 같은 수준의 검토를 요구하지는 않는다. 이미 처리한 입력을 다시 받는 것과 지식의 의미를 바꾸는 것은 위험이 다르다. 그래서 변경의 위험도에 따라 다음처럼 처리 방법을 나누었다. 숫자는 이 설계에서 정한 분류이며 일반적인 표준은 아니다.

| 위험 수준 | 처리 |
|---|---|
| L0 | 동일 event replay는 결정론적 처리 |
| L1–L2 | 정책상 허용된 저위험 변경만 자동 |
| L3 | 의미 재정의는 사용자 승인 |
| L4 | 분리 및 통합은 승인과 영향 분석 |
| L5 | Core 권한이나 실행 코드 변경은 개발 검토 |

<details>
<summary>기술 그림과 설계 근거 펼쳐보기</summary>

![AI 제안과 결정론적 실행의 분리](/diagrams/zae-vis-phase0/v10-story-layout.svg)

*그림 3. AI는 제안하고 사용자는 의미를 판단하며 시스템은 승인된 계획만 적용한다. (목표 설계)*

[개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [화면 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md). [세부 관계도](/diagrams/zae-vis-phase0/v10-panel-layout.svg).

</details>

AI는 변경을 제안하고 사람은 판단한다. 실제 변경은 검증된 계획을 실행하는 서비스가 맡도록 나눴다.

<details>
<summary>기술 그림과 설계 근거 펼쳐보기</summary>

![승인과 적용 완료를 구분](/diagrams/zae-vis-phase0/v11-story-layout.svg)

*그림 4. 승인은 실행 허가일 뿐이다. 실행이 실패하거나 계획이 바뀌면 적용 완료가 아니다. (목표 설계)*

[개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md). [세부 관계도](/diagrams/zae-vis-phase0/v11-panel-layout.svg).

</details>

사용자가 승인한 상태와 실제 변경을 실행한 상태는 별개다. 계획이 달라지면 다시 검토해야 한다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

#### 변경 제안과 적용 절차

| 출발 | 도착 | 관계 |
|---|---|---|
| New events | Drift detection | 1 탐지 |
| Drift detection | EvolutionProposal | 2 제안 |
| EvolutionProposal | Impact/dry run | 3 영향 분석 |
| Impact/dry run | Evolution Center | 4 질문 |
| Evolution Center | Authorized user | 5 검토 |
| Authorized user | Record decision | 유지/보류 |
| Authorized user | Replan | 직접 설명 |
| Replan | Impact/dry run | 새 제안 |
| Authorized user | Validate plan | 분리/재정의 승인 |
| Validate plan | Replan | stale/invalid |
| Validate plan | Staged migration | 6 유효 승인 |
| Staged migration | Pending review | 모호한 대상 분리 |
| Staged migration | Failed | 검증 실패 |
| Staged migration | Atomic activation | 7 검증된 계획 |
| Atomic activation | Projection refresh | 8 갱신 |

- 실제 detector/승인 UI/migration 미구현.
- 탐지 정확도와 질문 부담 측정 없음.

#### 승인과 실행 상태

| 출발 | 도착 | 관계 |
|---|---|---|
| draft | pending | 검토 요청 |
| pending | approved | 인증된 승인 |
| pending | rejected | 거절 |
| pending | deferred | 보류 |
| pending | stale | 계획 변경 |
| approved | stale | 적용 시 변경 감지 |
| approved | planned | 승인 연결 |
| planned | running | 재검증 |
| running | validated | 검증 성공 |
| running | failed | 실행/검증 실패 |
| validated | applied | 원자적 전환 |
| validated | failed | 활성화 실패 |

- 실제 상태 머신/crash 복구 아직 확인하지 않음.
- 가능한 모든 예외 상황을 다룬 것은 아니다.

</details>

물론 사람이 승인한다고 해서 모든 문제가 해결되는 것은 아니다. 사소한 변화까지 매번 물어보면 오히려 사용하기 불편해지고, AI가 잘못된 근거를 보여주면 사람도 잘못 판단할 수 있다. 중요한 변화만 적절한 시점에 질문하고, 판단에 필요한 정보를 충분히 보여주는 것이 앞으로의 과제다. 따라서 탐지 정확도, 질문 부담, 영향 분석과 복구는 후속 검증 대상으로 남겨두었다.

이 글에서 다룬 공통 규칙과 유형 확장 방식은 기술적인 설계 이유를 중심으로 설명했다. 개념의 변화를 감지하고 질문하는 기능과 실제 화면은 아직 설계 단계에 있다.

[지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md) / [Concept Evolution 계약](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md) / [공개 결정 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/progress.md)
