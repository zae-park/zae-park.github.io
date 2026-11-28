---
title: "AI 지식 인프라의 기술 스택을 결정하기"
date: 2026-11-29 09:03:00
tags: [Python, Architecture, SQLite]
categories: AI Infrastructure
series: zae-vis Phase 0
---
## 기존 코드의 재사용과 연구 환경의 확장성

초기 ADR-0003은 Node 24와 TypeScript를 기준으로 신규 도메인 구조를 구축하고 Python은 모델 worker의 선택적 어댑터로 사용하도록 제안했다. 기존 CI, 서버 및 CLI 경험을 재사용할 수 있다는 장점이 있었다.

이후 ADR-0004는 Python 중심의 백엔드로 결정을 변경하였다. 지식 추출과 개념 진화 알고리즘을 반복 실험하고 Python 연구 생태계와 직접 연결하는 요구가 기존 Node 재사용보다 중요하다는 판단이다. 두 언어의 성능을 비교한 실험에 근거한 결정은 아니다.

| 접근 | 장점 | 비용 |
|---|---|---|
| Node 유지 | 기존 CI 및 SDK 재사용 | Python 연구 코드와의 별도 연결 |
| Python 중심 | 모델 및 연구 코드 직접 통합 | 신규 CI, 검증 및 배포 |
| Native module | 특정 CPU 병목 최적화 가능 | 별도 빌드 및 경계 관리 |

Rust 등 native 모듈은 처음부터 필수 구성으로 포함하지 않고 실제 profiling 결과에 따라 검토한다.

## 안정성과 성능을 어떻게 확보할 것인가?

Python을 선택했다고 해서 타입이나 실행 안정성을 포기한다는 의미는 아니다. 다만 정적 타입 검사, 런타임 검증, DB 제약은 서로 다른 오류를 처리한다.

| 계층 | 도구와 책임 |
|---|---|
| 정적 검사 | Pyright strict, 타입 계약 |
| 런타임 | Pydantic, JSON Schema |
| 저장소 | SQLAlchemy, SQLite transaction 및 제약 |
| 테스트 | pytest, 합성 fixture, 상태 전이 검증 |
| 성능 | profiling 이후 NumPy, Numba, Cython 또는 Rust 검토 |

SQLite는 단일 authoritative service를 전제로 짧은 쓰기 transaction을 사용한다. 다중 writer 또는 HA 요구가 실제로 발생하면 PostgreSQL 등의 대안을 재검토한다. JIT와 AOT가 타입이나 Rust 수준의 메모리 안전성을 자동으로 보장하지는 않는다.

신규 Python의 domain, application, ports, infrastructure, interfaces를 구분해 모델 SDK와 저장 기술이 핵심 도메인의 계약을 지배하지 않도록 설계했다.

![Interface와 Application, Domain, Ports 및 Infrastructure의 논리 책임.](/diagrams/zae-vis-phase0/layers.svg)

*그림: Backend responsibility boundaries. Phase 0 설계의 설명용 재구성으로 구현 화면이 아님. 근거: [설계 문서](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md).*

## 아키텍처를 탐색하는 인터페이스

시스템의 책임이 늘어나면 한 장의 다이어그램으로 모든 관계를 표현하기 어렵다. 공개 frontend 명세는 단순한 확대가 아니라 상세 수준에 따라 정보를 펼치는 Semantic Zoom을 사용자 요구로 기록했다.

| 수준 | 표시 정보 |
|---|---|
| L0 | 전체 시스템과 외부 에이전트 |
| L1 | Interface, Application, Domain, Repository |
| L2 | 각 서비스와 컴포넌트 |
| L3 | 상세 계약과 entity 필드 |

같은 구조를 Knowledge Flow, Data Model, Task Handoff 및 Capabilities 관점으로 탐색한다. 실제 Flutter 화면의 구현과 접근성 검증은 후속 단계다.

![시스템 전체에서 레이어, 컴포넌트, 상세 계약으로 상세 수준을 변경한다.](/diagrams/zae-vis-phase0/zoom.svg)

*그림: Semantic zoom levels. Phase 0 설계의 설명용 재구성으로 구현 화면이 아님. 근거: [설계 문서](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md).*

## Phase 0의 검증 범위

공개 ADR은 Python 3.13.5 격리 환경에서 세 가지 합성 pytest가 통과했다고 기록한다. Pydantic strict package roundtrip, schema version read view, SQLite import replay/rollback/CAS/backup 관련 검증이다. 이 글 작성 과정에서 해당 실험을 독립적으로 재실행한 것은 아니다.

기존 Node/Flutter CI 성공은 신규 Python production 서비스의 검증과 구분해야 한다. 실제 worklog migration, 직접 MCP 연동, UI 동작, 성능 비교 및 배포 검증은 남아 있다.

[ADR-0003](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0003-mvp-stack.md) / [ADR-0004](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md) / [Frontend 명세](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md) / [Phase 0 종료 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md)
