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

![원본 증거, 검증된 지식과 작업 상태를 정본으로 관리하며 조회 모델은 파생한다.](/diagrams/zae-vis-phase0/canonical.svg)

*그림: Canonical memory and projections. Phase 0 설계의 설명용 재구성으로 구현 화면이 아님. 근거: [설계 문서](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md).*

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

![지식, 자료 및 작업 상태에 대한 여섯 논리 관점은 별도의 물리 테이블을 뜻하지 않는다.](/diagrams/zae-vis-phase0/views.svg)

*그림: Six logical memory views. Phase 0 설계의 설명용 재구성으로 구현 화면이 아님. 근거: [설계 문서](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md).*

## 남은 문제

이 구조는 파일 기반 관리보다 도메인 구현 비용과 변경 검증 부담이 크다. 실제 기존 worklog migration 및 전체 서비스의 검증은 Phase 0에서 완료하지 않았다. 현재 기록은 설계의 근거와 방향을 설명하며 구현 성과를 주장하지 않는다.

[초기 지식 명세](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md) / [도메인 명세](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md)
