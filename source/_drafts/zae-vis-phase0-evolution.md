---
title: "저장해 둔 지식의 의미가 바뀌면 어떡할까?"
date: 2026-11-29 09:02:00
tags: [Ontology, Schema, AI Agent, Human-in-the-loop]
categories: AI Infrastructure
series: zae-vis Phase 0
---

zae-vis는 여러 AI 에이전트가 함께 사용할 지식과 작업 상태를 관리하려는 도구다. 이번 글에서는 지식을 저장한 뒤 분류 방식이나 단어의 의미 자체가 달라지는 상황을 살펴본다.

## 생각이 바뀌어서 지식 유형을 바꾸고 싶을 때는 어떡할까?

기억을 여섯 가지로 나눴다고 해서 앞으로도 그 여섯 가지만 쓰게 될까? 새로운 연구를 하다 보면 기록하고 싶은 유형이 늘어날 수 있다. 유형마다 테이블을 만들면 그때마다 스키마와 코드를 고쳐야 한다. 그렇다고 모두 자유로운 JSON이나 노드에 넣으면 상태 변화나 수정 권한, 데이터 간 참조가 올바른지 확인하기 어려워진다.

그래서 어떤 유형을 추가하더라도 지켜야 할 공통 규칙과 유형별로 바꿀 수 있는 부분을 나누기로 했다. 공통 부분인 Stable Core는 ID, 사용 범위, 출처, 변경 이력, 권한과 트랜잭션을 관리한다. 유형마다 달라지는 데이터는 유형별로 허용하는 데이터 형식과 버전을 등록한 목록(typed registry)을 기준으로 검사한다. 별도의 상태와 동작이 필요할 때만 독립 엔티티로 만든다.

| 변화 | 설계 대응 |
|---|---|
| 지식 값 변경 | Knowledge Lifecycle과 새 revision |
| 선택 필드 추가 | 호환 schema version과 read adapter |
| 새 연구 유형 | registry, validator, view |
| 독립 실행 및 재시도 | Entity Promotion |
| 의미 재정의 | 새 concept ID 또는 명시적 migration |

예를 들어 observation에 dataset_ref를 선택 필드로 추가할 때 기존 값이 없으면 null로 읽는다. 그러나 실험의 반복 실행, 취소, 소유권 관리가 필요하다면 단순 필드 추가만으로는 충분하지 않다. ExperimentRun이라는 독립 엔티티가 필요하다. 설계 문서에 나온 가상의 예시이며 실제 운영 사례는 아니다.

![선언적 확장과 독립 entity 승격 경계](/diagrams/zae-vis-phase0/v08.svg)

*그림 1. 바뀌지 않는 공통 규칙과 확장 가능한 유형. 아직 구현 전인 설계를 그린 것이다. 근거: [지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md), [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md).*

유형, 데이터 형식, 관계, 지식의 상태 변화 규칙, 화면 표시 방식을 각각 등록해 관리한다. 이 다섯 역할을 별도의 서비스 다섯 개로 구현한다는 뜻은 아니다. 독립 엔티티는 자체 상태나 동작이 필요할 때 사용한다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

유형별 데이터 형식을 등록해 관리하더라도 어떤 의미를 선택해야 하는지 결정하기 어려운 경우가 있다. 이전에는 Agent가 AI 서비스 자체를 의미했는데 이후에는 서비스 내부의 작업 주체를 가리키기도 한다고 가정하자.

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

![형식 변화와 의미 분리의 차이](/diagrams/zae-vis-phase0/v09.svg)

*그림 2. 데이터 형식이 바뀔 때와 의미가 바뀔 때. 아직 구현 전인 설계를 그린 것이다. 근거: [지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md), [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [Python 테스트 코드](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/backend/spikes/phase0/test_phase0.py).*

왼쪽은 데이터 형식을 바꾸는 경우, 오른쪽은 Agent라는 단어의 의미를 나누는 경우다. Python 테스트는 일부 필드만 다룬 작은 예시였다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

| 계약 | 책임 |
|---|---|
| ConceptDefinition | stable ID, 정의 revision, 관계 |
| EvolutionProposal | 이전 및 새 정의, 근거, 영향 대상, plan hash |
| EvolutionDecision | 승인자, 선택지, 정확한 plan hash |
| MigrationRun | 실행 상태, checkpoint, 검증 및 실패 기록 |

사용자가 변경을 승인했더라도 그사이에 데이터나 registry 버전이 바뀌었다면 어떨까? 이전 승인으로 실행하지 않고 무엇이 달라졌는지 다시 분석해 질문하도록 했다. 여러 지식을 한꺼번에 재분류할 때 애매한 항목은 검토 대기 상태로 남기고, 실행이 실패하면 기존 기준 데이터를 그대로 유지한다. 승인했다는 것과 실제 적용이 끝났다는 것도 구분한다.

| 위험 수준 | 처리 |
|---|---|
| L0 | 동일 event replay는 결정론적 처리 |
| L1–L2 | 정책상 허용된 저위험 변경만 자동 |
| L3 | 의미 재정의는 사용자 승인 |
| L4 | 분리 및 통합은 승인과 영향 분석 |
| L5 | Core 권한이나 실행 코드 변경은 개발 검토 |

![AI 제안과 결정론적 실행의 분리](/diagrams/zae-vis-phase0/v10.svg)

*그림 3. AI의 변경 제안부터 실제 적용까지. 아직 구현 전인 설계를 그린 것이다. 근거: [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [화면 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md).*

AI는 변경을 제안하고 사람은 판단한다. 실제 변경은 검증된 계획을 실행하는 서비스가 맡도록 나눴다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

</details>

![승인과 적용 완료를 구분](/diagrams/zae-vis-phase0/v11.svg)

*그림 4. 승인과 실제 적용은 별개다. 아직 구현 전인 설계를 그린 것이다. 근거: [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md).*

사용자가 승인한 상태와 실제 변경을 실행한 상태는 별개다. 계획이 달라지면 다시 검토해야 한다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

사용자 승인도 모든 오류를 해결하지는 않는다. 질문이 너무 자주 나타나면 피로도가 높아지고 잘못된 근거를 제공하면 사용자가 부정확한 판단을 내릴 수 있다. 따라서 탐지 정확도, 질문 부담, 영향 분석과 복구는 후속 검증 대상으로 남겨두었다.

이 글에서 다룬 공통 규칙과 유형 확장 방식은 기술적인 설계 이유를 중심으로 설명했다. 개념의 변화를 감지하고 질문하는 기능과 실제 화면은 아직 설계 단계에 있다.

[지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md) / [Concept Evolution 계약](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md) / [공개 결정 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/progress.md)
