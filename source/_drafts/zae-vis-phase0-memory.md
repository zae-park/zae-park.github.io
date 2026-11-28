---
title: "AI 에이전트의 기억을 자산으로: 기록에서 정본으로"
date: 2026-11-29 09:00:00
tags: [AI Agent, Memory, Architecture]
categories: AI Infrastructure
series: zae-vis Phase 0
---
## 기록을 검색하는 것과 기억을 소유하는 것

zae-vis의 초기 구조는 Markdown을 기반으로 작업 기록을 수집하고 정리하는 도구였다. 일별 원본, 월별 로그, 프로젝트 요약을 별도로 유지하면 사람이 직접 기록을 수정할 수 있고, 검색 색인을 통해 과거 작업을 찾을 수 있다. 개인 기록 관리에는 비교적 단순하고 읽기 쉬운 구조다.

그러나 v2의 목표는 기록 검색 자체가 아니라 여러 AI 에이전트가 동일한 지식과 작업 상태를 공유하고 작업을 인계하도록 하는 것이다. 이 요구에서는 파일 하나를 읽고 쓰는 것과 개별 지식의 의미 및 변경 권한을 관리하는 것이 달라진다.

기존 구현의 정적 감사에서 파일 단위 overwrite, 예상 revision 검사의 부재, 정리 날짜와 실제 업무 상태의 혼재를 확인했다. 동시 수정으로 데이터가 손실될 위험은 발견했지만 실제 운영 장애가 발생했다는 의미는 아니다. [기존 구현 감사](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/audit.md)

![기존 구현과 목표 설계의 차이](/diagrams/zae-vis-phase0/v01.svg)

*그림 01. 기존 기록 관리와 신규 정본 인프라. 기존 구현 및 설계/보고의 범위를 구분한 설명 자료. 근거: [S01](https://github.com/zae-park/zae-vis/blob/522c9305afd26e16b9fafe48eef1e5a8a9e125fa/kit/templates/worklog/README.md), [S02](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/README.md), [S14](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [S16](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/audit.md), [S10](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md).*

좌우 패널. 기존 구현과 신규 설계에 별도 상태 배지. 패널 사이 화살표는 설계 진화이지 자동 데이터 이전이 아니다. 기존 Markdown의 가독성과 ID/revision/동시 변경의 예상 위험을 함께 설명.

<details>
<summary>그림의 관계 및 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| 기존 수집기 | Markdown worklog | 수집 |
| Markdown worklog | Digest | 입력 |
| Digest | Markdown worklog | 파일 갱신 |
| Markdown worklog | 검색/UI | 색인 |
| 신규 입력 어댑터 | 정본 서비스 | 이벤트 제출 |
| 정본 서비스 | Canonical Store | 검증된 변경 |
| Canonical Store | 파생 뷰 | 파생 생성 |

- 실제 장애로 서술하지 않음.
- 기존 worklog 전체 migration 미검증.

</details>

## 하나의 기록 안에 서로 다른 책임이 있다

다음은 설계에서 사용하는 합성 사례다. 백업 테스트가 실패했고 원인으로 WAL 처리를 의심하며 복구 테스트를 추가해야 한다는 기록이 있다고 하자.

| 정보 | 의미 | 관리 방법 |
|---|---|---|
| 백업 테스트 실패 | 발생한 사건 | Event |
| WAL 처리가 필요하다는 추정 | 검증이 필요한 지식 | Knowledge 후보 |
| 복구 테스트 추가 | 현재 작업 | TaskState |
| 테스트 로그와 코드 | 증거 | Artifact |

이들을 하나의 요약 문장으로만 보관하면 원인 추정이 확정 사실로 해석되거나, 끝나지 않은 작업이 완료된 것처럼 전달될 수 있다. 동일한 지식이 여러 기록에 등장하는 경우에는 출처를 추가해야 하는지 별도 지식을 생성해야 하는지도 판단해야 한다.

이에 따라 정본은 안정적인 ID, 불변 revision, scope, provenance를 가진 도메인 모델로 관리하고 Markdown은 원본 또는 읽기용 표현으로 유지하도록 설계했다.

![계층, 처리 포트, 정본의 책임 및 경계](/diagrams/zae-vis-phase0/v02.svg)

*그림 02. zae-vis v2 목표 아키텍처. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S14](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md), [S04](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [S07](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [S08](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md), [S15](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/capabilities.md).*

기존 S14 Mermaid flowchart TD 참조. 원문의 Domain→Repository는 논리 계층 흐름이며 이 그림은 Application의 실행 호출을 구분한다. 코드 의존성은 내부 계약 방향; Domain은 ORM/LLM SDK에 의존하지 않음. 엔진→DB 직접 쓰기 금지. 에이전트별 실제 지원은 capability로 별도 표시.

<details>
<summary>그림의 관계 및 검증 범위</summary>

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
- 실제 MCP/Python 서비스 미검증.
- DB와 파일 간 원자성 별도 검증.

</details>

## 여섯 가지 기억은 여섯 개의 테이블인가?

| 관점 | 책임 | 예시 |
|---|---|---|
| Semantic | 사실 및 검증된 지식 | 특정 환경의 제약 |
| Episodic | 사건과 경험의 묶음 | 실패한 실험 |
| Procedural | 승인된 규칙 | 배포 절차 |
| Project | 설계 결정 및 근거 | 저장소 선택 |
| Knowledge Base | 자료 및 버전 탐색 | ADR 문서 |
| Working | 현재 작업 상태 | 다음 행동과 checkpoint |

이 분류는 물리 저장소의 구분이 아니다. Working Memory는 실제 TaskState의 조회 관점이며 Knowledge Base는 Artifact의 탐색 관점이다. 하나의 사실을 여러 테이블에 복사하는 대신 primary kind와 facets를 통해 여러 관점에서 조회할 수 있다.

정본 자체를 검색 시스템이나 모델에 위임하지 않는 이유는 모델 및 에이전트의 교체와 독립적인 지식 소유를 제품 목표로 삼았기 때문이다. 검색 엔진은 정본의 파생 인덱스로 사용할 수 있지만 현재 업무 상태와 승인된 규칙의 권위 있는 저장소는 아니다.

![논리적 분류와 실제 엔티티 분리](/diagrams/zae-vis-phase0/v03.svg)

*그림 03. 여섯 지식 관점과 저장 모델. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S03](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md), [S04](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [S05](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md).*

상단 논리 관점, 하단 엔티티. view 연결과 FK를 구분하고 SourceRef 대상은 XOR로 표시. ProjectState와 Project Memory는 별개. Working 상태를 generic asset에 복제하지 않는다.

<details>
<summary>그림의 관계 및 검증 범위</summary>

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
- 명세에 없는 카디널리티 표시 금지.

</details>

![수집, 중복, 검토 및 정본 변경](/diagrams/zae-vis-phase0/v04.svg)

*그림 04. Knowledge Lifecycle. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S03](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md), [S04](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md), [S14](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md).*

S03 기존 Mermaid Raw→Candidate→Validation→Active를 S04 §5로 보완. source 중복과 의미 중복은 구분. 모델 confidence만으로 승인 금지; archive는 purge가 아님.

<details>
<summary>그림의 관계 및 검증 범위</summary>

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
- replay primitive만 별도 합성 spike에서 확인.

</details>

## 남은 문제

이 구조는 파일 기반 관리보다 도메인 구현 비용과 변경 검증 부담이 크다. 실제 기존 worklog migration 및 전체 서비스의 검증은 Phase 0에서 완료하지 않았다. 현재 기록은 설계의 근거와 방향을 설명하며 구현 성과를 주장하지 않는다.

[초기 지식 명세](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md) / [도메인 명세](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md)
