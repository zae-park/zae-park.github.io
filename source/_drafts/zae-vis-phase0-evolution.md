---
title: "지식의 내용이 아니라 개념이 변화할 때"
date: 2026-11-29 09:02:00
tags: [Ontology, Schema, AI Agent, Human-in-the-loop]
categories: AI Infrastructure
series: zae-vis Phase 0
---
## 지식 유형을 확장하는 문제

여섯 가지 기억 유형을 정의한 이후에도 새로운 연구 기록이나 개념이 추가될 수 있다. 모든 유형을 전용 테이블로 고정하면 새 유형의 등장마다 스키마와 코드를 수정해야 한다. 반면 모든 데이터를 범용 JSON이나 노드로 저장하면 상태 전이, 권한, 참조 무결성 같은 제약을 표현하기 어렵다.

공개 ADR에서는 두 책임을 분리하는 Stable Core와 typed registry를 설계 기준으로 제시했다. Core는 identity, scope, provenance, revision, audit, authorization 및 transaction을 관리한다. 유형별 payload는 registry에 정의된 type ID와 schema version으로 검증한다. 독립 상태와 업무 동작이 필요한 경우만 명시적 Entity로 승격한다.

| 변화 | 설계 대응 |
|---|---|
| 지식 값 변경 | Knowledge Lifecycle과 새 revision |
| 선택 필드 추가 | 호환 schema version과 read adapter |
| 새 연구 유형 | registry, validator, view |
| 독립 실행 및 재시도 | Entity Promotion |
| 의미 재정의 | 새 concept ID 또는 명시적 migration |

예를 들어 observation에 dataset_ref를 선택 필드로 추가할 때 기존 값이 없으면 null로 읽는다. 그러나 실험의 반복 실행, 취소, 소유권 관리가 필요하다면 단순 필드 추가만으로는 충분하지 않다. ExperimentRun이라는 독립 엔티티가 필요하다. 이 사례는 ADR에 기록된 합성 예시이며 실제 사용자의 운영 사례는 아니다.

![선언적 확장과 독립 entity 승격 경계](/diagrams/zae-vis-phase0/v08.svg)

*그림 08. Stable Core와 Typed Registry. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S05](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md), [S07](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [S04](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md).*

5개 registry는 논리 책임이며 5개 별도 서비스 아님. Entity Promotion은 의미 변화 일반 해법이 아니라 독립 업무 동작 도입 기준. S05 합성 실험 예시 참조.

<details>
<summary>그림의 관계 및 검증 범위</summary>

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

## 데이터의 형식과 개념의 의미는 다르다

Type Registry가 있어도 어떤 의미를 선택해야 하는지 결정하기 어려운 경우가 있다. 이전에는 Agent가 AI 서비스 자체를 의미했는데 이후에는 서비스 내부의 작업 주체를 가리키기도 한다고 가정하자.

| 가능한 해석 | 고려할 문제 |
|---|---|
| 이전 의미 유지 | 새 사용 맥락을 표현하지 못할 수 있음 |
| 새 의미로 재정의 | 기존 지식의 해석이 변경될 위험 |
| 두 개념으로 분리 | 기존 자산의 재분류 및 모호한 사례 처리 |
| 판단 보류 | 일관성 유지, 다만 변화 반영 지연 |

이 선택은 문자열 사용 빈도나 schema validation으로 확정할 수 없다. 어떤 대상의 구분이 필요한지는 사용자 의도에 따라 달라질 수 있다. 공개 진행 기록 D009에서는 의미 변화에 대한 AI의 제안, 이해하기 쉬운 자연어 질문, 사용자 승인 및 별도 Evolution Center를 확정 요구로 기록한다.

예를 들어 다음과 같이 질문하도록 설계하였다.

> 이전에는 Agent를 ChatGPT나 Claude 같은 AI 서비스 자체로 이해했습니다. 최근 기록에서는 같은 서비스 안의 작업 수행 주체도 Agent라고 부르고 있습니다. 두 개념을 별개로 관리할까요, 아니면 기존 의미를 유지할까요?

AI가 새로운 의미를 직접 확정하는 대신 사용자가 의미를 결정하고 실제 적용은 검증된 계획을 실행하는 서비스에 맡긴다.

![형식 변화와 의미 분리의 차이](/diagrams/zae-vis-phase0/v09.svg)

*그림 09. Schema Evolution vs Ontology Evolution. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S05](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md), [S07](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [S11](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/backend/spikes/phase0/test_phase0.py).*

왼쪽 S05 선택 필드 예시, 오른쪽 S07 공개 합성 Agent 질문. S11은 metric만 포함한 축소 fixture로 전체 observation schema를 검증한 것이 아님.

<details>
<summary>그림의 관계 및 검증 범위</summary>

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

- 실제 의미 분리/대량 migration 미검증.

</details>

## Concept Evolution Service

| 계약 | 책임 |
|---|---|
| ConceptDefinition | stable ID, 정의 revision, 관계 |
| EvolutionProposal | 이전 및 새 정의, 근거, 영향 대상, plan hash |
| EvolutionDecision | 승인자, 선택지, 정확한 plan hash |
| MigrationRun | 실행 상태, checkpoint, 검증 및 실패 기록 |

승인 이후 대상 데이터나 registry revision이 달라지면 이전 승인으로 변경을 실행하지 않는다. 새로운 영향 분석을 수행하고 다시 질문한다. 일괄 재분류 도중 불명확한 자산은 pending review로 유지하고 실패 시 활성 정본을 보존한다. 승인과 migration 완료는 별개의 상태로 표시한다.

| 위험 수준 | 처리 |
|---|---|
| L0 | 동일 event replay는 결정론적 처리 |
| L1–L2 | 정책상 허용된 저위험 변경만 자동 |
| L3 | 의미 재정의는 사용자 승인 |
| L4 | 분리 및 통합은 승인과 영향 분석 |
| L5 | Core 권한이나 실행 코드 변경은 개발 검토 |

![AI 제안과 결정론적 실행의 분리](/diagrams/zae-vis-phase0/v10.svg)

*그림 10. Concept Evolution 승인 및 적용 흐름. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S07](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [S09](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md), [S14](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md).*

S07 기존 Mermaid 기반. L0 replay 자동, L1/L2 정책 허용 시 자동, L3 사용자 승인, L4 영향 preview, L5 개발 검토. AI/사용자/결정론적 실행 영역을 구분. 자연어 질문은 S07 합성 Agent 사례 활용.

<details>
<summary>그림의 관계 및 검증 범위</summary>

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

*그림 11. 승인 상태와 MigrationRun 상태. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S07](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md).*

두 개의 swimlane. approved→planned는 서로 다른 entity의 연결이지 같은 enum 전이 아님. stale이면 새 검토. 실패 재시도 정책은 정확한 전이로 임의 추가하지 않음.

<details>
<summary>그림의 관계 및 검증 범위</summary>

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

- 실제 상태 머신/crash 복구 미검증.
- 모든 예외 전이를 망라한 명세 아님.

</details>

사용자 승인도 모든 오류를 해결하지는 않는다. 질문이 너무 자주 나타나면 피로도가 높아지고 잘못된 근거를 제공하면 사용자가 부정확한 판단을 내릴 수 있다. 따라서 탐지 정확도, 질문 부담, 영향 분석과 복구는 후속 검증 대상으로 남겨두었다.

Stable Core에 대한 개인적 판단 배경은 공개 ADR 이상의 근거가 부족하므로 기술적 분석으로만 서술하였다. Phase 0에서 이 서비스와 UI가 실제 구현된 것은 아니다.

[ADR-0002](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md) / [Concept Evolution 계약](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md) / [공개 결정 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/progress.md)
