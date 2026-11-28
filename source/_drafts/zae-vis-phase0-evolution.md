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

![정본 불변식과 registry의 유형별 계약 및 entity 승격 경계.](/diagrams/zae-vis-phase0/registry.svg)

*그림: Stable core and typed registry. Phase 0 설계의 설명용 재구성으로 구현 화면이 아님. 근거: [설계 문서](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md).*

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

## Concept Evolution Service

    Event → Drift detection → Proposal
        → Impact analysis / dry run
        → User decision
        → Revision / plan hash validation
        → Staging → Atomic activation → Audit
        → Projection refresh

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

![탐지, 영향 분석, 사용자 승인, 계획 검증 및 원자적 활성화.](/diagrams/zae-vis-phase0/approval.svg)

*그림: Concept evolution approval. Phase 0 설계의 설명용 재구성으로 구현 화면이 아님. 근거: [설계 문서](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md).*

사용자 승인도 모든 오류를 해결하지는 않는다. 질문이 너무 자주 나타나면 피로도가 높아지고 잘못된 근거를 제공하면 사용자가 부정확한 판단을 내릴 수 있다. 따라서 탐지 정확도, 질문 부담, 영향 분석과 복구는 후속 검증 대상으로 남겨두었다.

Stable Core에 대한 개인적 판단 배경은 공개 ADR 이상의 근거가 부족하므로 기술적 분석으로만 서술하였다. Phase 0에서 이 서비스와 UI가 실제 구현된 것은 아니다.

[ADR-0002](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md) / [Concept Evolution 계약](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md) / [공개 결정 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/progress.md)
