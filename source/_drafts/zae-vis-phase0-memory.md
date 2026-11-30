---
title: "AI 에이전트가 바뀌어도 기억을 잃지 않으려면?"
date: 2026-11-29 09:00:00
tags: [AI Agent, Memory, Architecture]
categories: AI Infrastructure
series: zae-vis Phase 0
---

AI에게 작업을 부탁하고 나서 다음 날 다시 대화를 시작하면, 어제 했던 설명을 또 해야 할 때가 있다. 다른 AI에게 일을 넘길 때는 더 그렇다. 어떤 이유로 지금의 코드를 만들었는지, 어디까지 작업했는지부터 다시 설명해야 한다.

이런 기록을 모아두려고 만들었던 개인 도구가 zae-vis다. 이번에는 이 도구를 조금 더 발전시켜, **어떤 AI를 사용하더라도 이전의 지식과 작업 상태를 이어서 활용할 수 있는 구조**를 고민해 보았다. 아직 본격적인 구현에 앞선 설계 단계다.

## 기록을 잘 찾는 것만으로 충분할까?

처음 zae-vis는 작업 기록을 Markdown으로 모으고 정리하는 도구였다. 매일의 기록, 월별 로그, 프로젝트 요약을 따로 두면 사람이 직접 고치기도 쉽고 검색으로 지난 작업을 다시 찾아볼 수도 있다. 개인 기록을 관리하기에는 꽤 단순하고 편리한 방식이다.

그런데 여러 AI 에이전트가 같은 일을 이어서 한다면 어떨까?

가령 한 AI가 테스트를 수정하는 동안 다른 AI가 같은 작업 기록을 읽었다고 생각해 보자. 두 AI가 모두 기록을 잘 찾아냈다고 해도, 서로 다른 시점의 정보를 읽었다면 같은 판단을 내린다는 보장은 없다.

**기록을 잘 찾는 것과 현재의 올바른 상태를 공유하는 것은 다른 문제다.** 이번 설계는 이 차이에서 출발했다.

기존 코드를 살펴보니 파일 전체를 덮어쓰고, 읽었던 버전이 아직 최신인지 확인하는 절차가 없었다. 기록을 정리한 날짜와 실제 작업 상태도 섞여 있었다. 두 에이전트가 동시에 수정하면 한쪽의 변경이 사라질 수 있다는 뜻이다. 실제로 그런 장애가 발생한 것은 아니다. [기존 코드 점검 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/audit.md)

![기존 구현과 목표 설계의 차이](/diagrams/zae-vis-phase0/v01-story-layout.svg)

*그림 1. 같은 버전을 읽은 두 AI가 수정하면, 기존 파일 방식에서는 변경이 사라질 수 있다. 새 설계는 이전 버전의 요청을 거절한다. (가상 상황)*

<details>
<summary>그림의 근거와 전체 기술 관계도</summary>

[기존 작업 기록 구조](https://github.com/zae-park/zae-vis/blob/522c9305afd26e16b9fafe48eef1e5a8a9e125fa/kit/templates/worklog/README.md), [v2 프로젝트 소개](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/README.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [기존 코드 점검](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/audit.md), [초기 설계 단계의 검증 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md). [세부 관계도](/diagrams/zae-vis-phase0/v01-panel-layout.svg).

</details>

그림의 두 AI가 모두 버전 1을 읽었다고 가정해 보자. A의 변경이 먼저 반영되면 B의 요청은 오래된 버전을 대상으로 한다. 파일 방식에서는 덮어쓰기 위험이 있지만 새 설계에서는 버전 검사로 이를 거절하고 최신 상태를 확인하도록 한다. 기존 기록이 자동으로 옮겨지는 것은 아니다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| 기존 수집기 | Markdown worklog | 수집 |
| Markdown worklog | Digest | 입력 |
| Digest | Markdown worklog | 파일 갱신 |
| Markdown worklog | 검색/UI | 색인 |
| 신규 입력 어댑터 | 기준 데이터 서비스 | 이벤트 제출 |
| 기준 데이터 서비스 | Canonical Store | 검증된 변경 |
| Canonical Store | 파생 뷰 | 파생 생성 |

- 실제 장애가 발생했다는 뜻은 아니다.
- 기존 worklog 전체 migration 아직 확인하지 않음.

</details>

## 한 줄의 작업 기록에는 무엇이 들어 있을까?

예를 들어 다음과 같은 가상의 작업 메모가 있다고 해보자.

> 백업 테스트가 실패했다. SQLite의 WAL(변경 내용을 별도 로그에 먼저 기록하는 방식) 처리가 원인일 수 있다. 복구 테스트를 추가해 확인해야겠다.

예를 들어 이 메모를 Claude에서 Cursor로 넘겼다가 며칠 뒤 다시 읽으면, ‘WAL이 원인’이라는 표현만 기억하기 쉽다. 하지만 여기서 실제로 확인한 것은 테스트가 실패했다는 사실뿐이다. 사람은 문장을 읽고 자연스럽게 사실과 추정을 구분한다. 하지만 AI에게 이 문장을 그대로 기억하라고 하면 어떻게 될까? 아직 확인하지 않은 원인을 사실로 받아들일 수도 있다. 그래서 먼저 문장 안의 정보를 나누어 보았다.

| 정보 | 의미 | 관리 방법 |
|---|---|---|
| 백업 테스트 실패 | 발생한 사건 | `Event` |
| WAL 처리가 필요하다는 추정 | 검증이 필요한 지식 | 지식 후보 |
| 복구 테스트 추가 | 현재 작업 | `TaskState` |
| 테스트 로그와 코드 | 증거 | `Artifact` |

![가상의 백업 테스트 메모에서 확인된 사실과 추정, 다음 작업을 나눈 모습](/diagrams/zae-vis-phase0/memory-note-example.svg)

*같은 문장 안에서도 확인한 사실과 아직 검증하지 못한 추정은 다르게 관리한다. (가상 예시)*

이들을 하나의 요약 문장으로만 보관하면 원인 추정이 확정 사실로 해석되거나, 끝나지 않은 작업이 완료된 것처럼 전달될 수 있다. 동일한 지식이 여러 기록에 등장하는 경우에는 출처를 추가해야 하는지 별도 지식을 생성해야 하는지도 판단해야 한다.

그렇다면 어떤 정보를 기억할 때 내용만 저장해서는 부족하다. **무엇을 알고 있는지, 왜 그렇게 알고 있는지, 어느 범위에서 유효한지**를 함께 관리해야 한다.

지식마다 고유 ID를 붙이고 수정할 때마다 새 버전(`revision`)을 남기기로 했다. 사용 범위(`scope`)와 근거가 되는 출처(`provenance`)도 함께 저장한다. Markdown은 원래 기록을 읽고 편집하기 좋은 형태로 계속 활용한다. 없애는 것이 아니라 역할을 나누는 셈이다.

## 기억을 여섯 가지로 나누면 테이블도 여섯 개가 필요할까?

지금까지는 무엇을 저장할지 이야기했다. 이제 저장한 내용을 AI가 어떻게 꺼내 쓸지 생각해 보자. 사실을 찾을 때와 과거 실패 사례를 찾을 때, 그리고 지금 하던 일을 확인할 때에는 서로 다른 정보가 필요하다. 가령 복구 테스트를 맡은 AI가 ‘무슨 테스트를 해야 하지?’, ‘비슷한 실패가 있었나?’, ‘어떤 브랜치에서 수정해야 하지?’라고 묻는다고 생각해 보자. 같은 프로젝트를 두고도 질문에 따라 필요한 기록이 달라진다. 그래서 기억을 다음 여섯 가지 관점으로 나누었다.

| 관점 | 책임 | 예시 |
|---|---|---|
| Semantic | 사실 및 검증된 지식 | 검증된 SQLite 동작 |
| Episodic | 사건과 경험의 묶음 | 지난 복구 테스트 실패 |
| Procedural | 승인된 규칙 | dev 브랜치 수정 규칙 |
| Project | 설계 결정 및 근거 | SQLite를 선택한 이유 |
| Knowledge Base | 자료 및 버전 탐색 | 백업 코드와 테스트 로그 |
| Working | 현재 작업 상태 | 다음 복구 테스트와 중간 기록 |

그렇다고 기억 종류마다 별도의 테이블을 만들 필요는 없다. 같은 배포 실패 기록은 과거의 경험인 동시에 프로젝트의 설계 결정을 이해하는 근거가 될 수 있다. 이를 두 번 저장하면 나중에 어느 쪽이 최신인지 다시 고민해야 한다.

Working Memory는 현재 작업 상태(TaskState)를 보는 방식이고, Knowledge Base는 코드나 로그 같은 자료(Artifact)를 찾는 방식이다. 나머지 지식은 기본 유형(primary kind)과 추가 분류(facets)를 통해 여러 관점에서 찾아볼 수 있게 했다. **데이터를 저장하는 구조와 데이터를 바라보는 방식을 분리한 것이다.**

검색 엔진이나 AI 모델이 바뀌더라도 기억은 그대로 남아야 한다. 그래서 검색 인덱스는 기준 데이터에서 만들어 쓰되, 현재 작업 상태와 승인된 규칙의 최종 기준은 별도로 관리하도록 했다.

<details>
<summary>기술 그림과 설계 근거 펼쳐보기</summary>

![논리적 분류와 실제 엔티티 분리](/diagrams/zae-vis-phase0/v03-story-layout.svg)

*그림 2. 하나의 연구 프로젝트를 여섯 관점에서 조회하더라도 저장소를 여섯 개로 나눌 필요는 없다. (가상 예시)*

[지식 분류 설계](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md). [세부 관계도](/diagrams/zae-vis-phase0/v03-r2-panel-layout.svg).

</details>

같은 지식이나 작업을 여러 관점에서 보는 방법이다. ProjectState와 Project Memory는 별개이며 Working Memory 때문에 작업 정보를 복제하지 않는다.

## 같은 실패 기록을 두 AI가 저장하면?

Claude와 Cursor가 동일한 테스트 로그를 각각 수집했다고 가정해 보자. 같은 입력을 두 번 읽었다고 해서 테스트가 두 번 실패한 것은 아니다. 반대로 다른 날 새 실험을 실행해 동일한 결론을 얻었다면 그것은 새로운 근거다. 먼저 중복과 새 근거를 구분한 후, 확인이 필요한 추정은 검토를 거쳐 기억에 반영해야 한다.

<details>
<summary>기술 그림과 설계 근거 펼쳐보기</summary>

![수집, 중복, 검토 및 기준 데이터 변경](/diagrams/zae-vis-phase0/v04-story-layout.svg)

*그림 3. 중복 입력은 그대로 두고, 새로운 후보는 검증과 필요한 승인을 거쳐 반영한다. (목표 설계)*

[지식 분류 설계](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md). [세부 관계도](/diagrams/zae-vis-phase0/v04-panel-layout.svg).

</details>

그럼 같은 메모를 두 번 가져오면 어떡할까? 출처와 내용이 모두 같다면 중복으로 추가할 필요가 없다. 반대로 서로 다른 실험에서 같은 결론이 나왔다면, 새로운 지식을 복제하기보다는 그 결론을 뒷받침하는 근거를 추가할 수 있다.

AI가 높은 확신을 보인다고 해서 무조건 사실로 받아들이지도 않는다. 정책상 검토가 필요한 후보는 승인 절차를 거쳐야 한다. 더 이상 사용하지 않는 지식을 조회에서 제외하는 보관 처리(archive)와 실제로 삭제하는 요청(purge)도 별개로 다루기로 했다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

#### 기억 유형과 저장 모델

| 출발 | 도착 | 관계 |
|---|---|---|
| Semantic | KnowledgeAsset | 주요 관점 |
| Episodic | KnowledgeAsset | 주요 관점 |
| Procedural | KnowledgeAsset | 주요 관점 |
| Project | KnowledgeAsset | 주요 관점 |
| Knowledge Base | ArtifactVersion | 참조 |
| Knowledge Base | KnowledgeAsset | 설명/추출 |
| Working | TaskState | 현재 상태 view |
| Working | Checkpoint | 진행 기록 |
| Working | Handoff | 인계 view |
| KnowledgeAsset | AssetRevision | 현재 pointer/이력 |
| AssetRevision | SourceRef | 근거 |
| SourceRef | Event | XOR A |
| SourceRef | ArtifactVersion | XOR B |
| Checkpoint | TaskState | 특정 revision |
| Handoff | Checkpoint | 인계 기준 |

- 물리 ERD/확정 DDL 아님.
- 데이터 간 연결 개수는 아직 확정하지 않았다.

#### 지식 등록과 갱신

| 출발 | 도착 | 관계 |
|---|---|---|
| Raw event | Dedup | 수집 |
| Dedup | No-op | 동일 hash |
| Dedup | Conflict | 다른 hash |
| Dedup | Proposal | 신규 event |
| Proposal | Validation | 제출 |
| Validation | Review | 승인 필요/충돌 |
| Validation | Atomic commit | 정책 및 승인 충족 |
| Review | Rejected/withdrawn | 거절/철회 |
| Review | Proposal | 최신 revision으로 재제출 |
| Review | Atomic commit | 승인/재검증 |
| Atomic commit | Active | 반영 |
| Active | Proposal | 갱신/근거 추가 |
| Active | Archived | archive 승인 |
| Active | Purge | 별도 삭제 요청 |
| Archived | Purge | 별도 삭제 요청 |
| Atomic commit | Projection | 갱신 |
| Archived | Projection | 조회 제외 |

- 제품 전체 lifecycle 미구현.
- 같은 입력을 다시 처리하는 일부 동작만 가상 데이터 실험에서 확인했다.

</details>

## 그래서 어떤 시스템을 설계했을까?

Cursor가 ‘WAL이 원인 같다’는 추정을 기억에 저장하려고 한다고 가정해 보자. 검색 엔진은 관련 기록을 찾아줄 수 있고 AI는 원인 후보를 제안할 수 있다. 하지만 그 후보가 이미 확인된 사실인지는 별도 판단이 필요하다. 후보를 제안하는 역할과 공유 기록을 실제로 바꾸는 역할을 나누면, AI 모델이 달라져도 동일한 저장 규칙을 적용할 수 있다. 이제 이 책임을 하나의 시스템에 배치해 보자.

<details>
<summary>기술 그림과 설계 근거 펼쳐보기</summary>

![계층, 처리 포트, 기준 데이터의 책임 및 경계](/diagrams/zae-vis-phase0/v02-r2-story-layout.svg)

*그림 4. AI의 계산과 기준 데이터 변경은 다른 책임이다. 변경은 공통 검증 경계를 통과한다. (목표 설계)*

[전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [Python 전환 이유와 실험 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md), [에이전트 연동 범위](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/capabilities.md). [세부 관계도](/diagrams/zae-vis-phase0/v02-r2-panel-layout.svg).

</details>

그림을 위에서 아래로 읽어보면 조금 더 쉽게 이해할 수 있다. AI나 사용자가 요청을 보내면 공통 인터페이스가 이를 받고, 실제 작업을 조율하는 애플리케이션이 저장 규칙을 검사한다. 검사를 통과한 변경만 저장소에 전달된다.

여기서 중요한 것은 **검색 엔진이나 AI 모델이 저장된 지식을 직접 바꾸지 않는다는 점**이다. 검색 결과나 모델의 답변은 새로운 후보가 될 수 있지만, 저장 규칙을 건너뛸 수는 없다. 핵심 규칙도 특정 데이터베이스 라이브러리(ORM)나 LLM SDK에 묶이지 않도록 했다.

<details>
<summary>구현할 때 고려할 세부 조건과 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| Presentation | Interface | 사용자 명령 |
| Agent clients | Interface | 요청/제안 |
| Interface | Agent clients | 응답/context |
| Interface | Application | 공통 유스케이스 |
| Application | Domain | 불변식 검증 |
| Application | Repository contracts | 검증된 저장 명령 |
| Repository contracts | Canonical Store | transaction |
| Repository contracts | Artifact storage | 원본 참조 |
| Canonical Store | Read projections | 파생 데이터 |
| Read projections | Application | 읽기 자료 |
| Application | Processing ports | 처리 요청 |
| Processing ports | Processing adapters | 어댑터 호출 |
| Processing adapters | Processing ports | 후보/검색 결과 |

- 배포 토폴로지나 실제 실행 화면이 아님.
- 실제 MCP/Python 서비스 아직 확인하지 않음.
- DB와 파일 간 원자성 별도 검증.

</details>

## 아직 풀어야 할 문제들

물론 파일을 읽고 쓰는 방식보다는 구현할 것도, 확인할 것도 많아진다. 기존 worklog를 새 구조로 옮기는 작업과 전체 서비스 검증은 아직 남아 있다. 이번 글은 본격적인 구현에 앞서 정한 설계 방향에 대한 이야기다.

[초기 지식 명세](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md) / [도메인 명세](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md)
