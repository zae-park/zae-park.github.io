---
title: "AI 에이전트가 바뀌어도 기억을 잃지 않으려면?"
date: 2026-11-29 09:00:00
tags: [AI Agent, Memory, Architecture]
categories: AI Infrastructure
series: zae-vis Phase 0
---

이 글은 zae-vis라는 개인 작업 기록 도구를 여러 AI 에이전트가 함께 기억을 활용하는 시스템으로 바꾸려는 과정의 첫 번째 이야기다. 아직 본격적인 구현 전 설계 단계(Phase 0)에 있다.

## 기록을 잘 찾는 것만으로 충분할까?

처음 zae-vis는 작업 기록을 Markdown으로 모으고 정리하는 도구였다. 매일의 기록, 월별 로그, 프로젝트 요약을 따로 두면 사람이 직접 고치기도 쉽고 검색으로 지난 작업을 다시 찾아볼 수도 있다. 개인 기록을 관리하기에는 꽤 단순하고 편리한 방식이다.

그런데 여러 AI 에이전트가 같은 일을 이어서 한다면 어떨까? 지난 기록을 찾는 것뿐 아니라 지금 무엇이 사실인지, 어디까지 작업했는지, 누가 그 정보를 바꿀 수 있는지도 알아야 한다. 이것이 v2에서 풀어보려는 문제다.

기존 코드를 살펴보니 파일 전체를 덮어쓰고, 읽었던 버전이 아직 최신인지 확인하는 절차가 없었다. 기록을 정리한 날짜와 실제 작업 상태도 섞여 있었다. 두 에이전트가 동시에 수정하면 한쪽의 변경이 사라질 수 있다는 뜻이다. 실제로 그런 장애가 발생한 것은 아니다. [기존 코드 점검 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/audit.md)

![기존 구현과 목표 설계의 차이](/diagrams/zae-vis-phase0/v01.svg)

*그림 1. 기록을 모으는 방식에서 기억을 공유하는 방식으로. 기존 구현과 앞으로 만들 구조를 구분한 그림이다. 근거: [기존 작업 기록 구조](https://github.com/zae-park/zae-vis/blob/522c9305afd26e16b9fafe48eef1e5a8a9e125fa/kit/templates/worklog/README.md), [v2 프로젝트 소개](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/README.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [기존 코드 점검](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/audit.md), [초기 설계 단계의 검증 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md).*

기록을 모으고 검색하는 기존 방식에서 여러 에이전트가 같은 기준 데이터를 쓰는 방식으로 바뀌는 설계다. 기존 기록이 자동으로 옮겨지는 것은 아니다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

간단한 가상의 상황을 생각해 보자. 백업 테스트가 실패했고 원인으로 WAL 처리를 의심하며 복구 테스트를 추가해야 한다는 기록이 있다고 하자.

| 정보 | 의미 | 관리 방법 |
|---|---|---|
| 백업 테스트 실패 | 발생한 사건 | Event |
| WAL 처리가 필요하다는 추정 | 검증이 필요한 지식 | Knowledge 후보 |
| 복구 테스트 추가 | 현재 작업 | TaskState |
| 테스트 로그와 코드 | 증거 | Artifact |

이들을 하나의 요약 문장으로만 보관하면 원인 추정이 확정 사실로 해석되거나, 끝나지 않은 작업이 완료된 것처럼 전달될 수 있다. 동일한 지식이 여러 기록에 등장하는 경우에는 출처를 추가해야 하는지 별도 지식을 생성해야 하는지도 판단해야 한다.

그래서 지식마다 고유 ID를 붙이고 변경 이력(revision), 사용 범위(scope), 출처(provenance)를 따로 관리하도록 설계했다. Markdown은 원래 기록이나 사람이 읽기 편한 형태로 남겨둔다. 여러 에이전트가 같은 기준 데이터를 바라보게 하는 것이 핵심이다.

![계층, 처리 포트, 기준 데이터의 책임 및 경계](/diagrams/zae-vis-phase0/v02.svg)

*그림 2. zae-vis v2는 어떤 구조로 만들까? 아직 구현 전인 설계를 그린 것이다. 근거: [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [개념 변경과 사용자 승인 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [Python 전환 이유와 실험 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md), [에이전트 연동 범위](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/capabilities.md).*

에이전트의 요청은 공통 인터페이스와 애플리케이션을 거친다. 검색이나 모델 처리 엔진이 DB를 직접 수정하지 않도록 하고, 핵심 도메인은 ORM이나 LLM SDK에 직접 의존하지 않도록 한다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

## 기억을 여섯 가지로 나누면 테이블도 여섯 개가 필요할까?

| 관점 | 책임 | 예시 |
|---|---|---|
| Semantic | 사실 및 검증된 지식 | 특정 환경의 제약 |
| Episodic | 사건과 경험의 묶음 | 실패한 실험 |
| Procedural | 승인된 규칙 | 배포 절차 |
| Project | 설계 결정 및 근거 | 저장소 선택 |
| Knowledge Base | 자료 및 버전 탐색 | 설계 선택과 그 이유를 기록한 문서 |
| Working | 현재 작업 상태 | 다음 행동과 checkpoint |

꼭 그렇지는 않다. Working Memory는 현재 작업 상태(TaskState)를 보는 방식이고, Knowledge Base는 자료(Artifact)를 찾아보는 방식이다. 같은 사실을 여러 곳에 복사하는 대신 기본 유형(primary kind)과 부가 분류(facets)를 활용해 다양한 관점에서 볼 수 있도록 했다.

검색 엔진이나 AI 모델이 바뀌더라도 기억은 그대로 남아야 한다. 그래서 검색 인덱스는 기준 데이터에서 만들어 쓰되, 현재 작업 상태와 승인된 규칙의 최종 기준은 별도로 관리하도록 했다.

![논리적 분류와 실제 엔티티 분리](/diagrams/zae-vis-phase0/v03.svg)

*그림 3. 여섯 가지 기억을 어떻게 저장할까? 아직 구현 전인 설계를 그린 것이다. 근거: [지식 분류 설계](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [지식 유형 확장 설계](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md).*

같은 지식이나 작업을 여러 관점에서 보는 방법이다. ProjectState와 Project Memory는 별개이며 Working Memory 때문에 작업 정보를 복제하지 않는다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

</details>

![수집, 중복, 검토 및 기준 데이터 변경](/diagrams/zae-vis-phase0/v04.svg)

*그림 4. 새로운 지식은 어떻게 등록하고 바꿀까? 아직 구현 전인 설계를 그린 것이다. 근거: [지식 분류 설계](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md), [지식과 작업 상태 설계](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md).*

같은 출처를 다시 받는 것과 다른 출처에서 같은 의미를 찾는 것은 구분한다. AI의 신뢰 점수만으로 승인하지 않고, 보관 처리(archive)와 삭제(purge)도 구분한다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

## 아직 풀어야 할 문제들

물론 파일을 읽고 쓰는 방식보다는 구현할 것도, 확인할 것도 많아진다. 기존 worklog를 새 구조로 옮기는 작업과 전체 서비스 검증은 아직 남아 있다. 이번 글은 본격적인 구현에 앞서 정한 설계 방향에 대한 이야기다.

[초기 지식 명세](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md) / [도메인 명세](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md)
