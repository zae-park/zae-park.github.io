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

![실제 ADR 변경과 안전성/최적화 전략](/diagrams/zae-vis-phase0/v12.svg)

*그림 12. Node 우선안에서 Python으로. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S06](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0003-mvp-stack.md), [S08](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md), [S13](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/progress.md), [S10](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md).*

S06→S08 실제 순서. Rust가 성능 비교에서 탈락했다고 표현하지 않는다. JIT/AOT는 정적 타입 또는 Rust 메모리 안전성을 자동 보장하지 않음. 기존 Node 제품과 신규 Python 설계 구분.

<details>
<summary>그림의 관계 및 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| ADR-0003 Node/TypeScript | 우선순위 재검토 | 초기 근거 재검토 |
| 우선순위 재검토 | ADR-0004 Python | ADR 대체 |
| ADR-0004 Python | 안정성 | 초기 적용 |
| ADR-0004 Python | I/O 및 저장 | 실행 구조 |
| ADR-0004 Python | Profiling | 병목 측정 |
| Profiling | Optional optimization | 필요할 때만 |

- 비교 벤치마크 없음.
- Python production CI/배포 미검증.

</details>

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

## 아키텍처를 탐색하는 인터페이스

시스템의 책임이 늘어나면 한 장의 다이어그램으로 모든 관계를 표현하기 어렵다. 공개 frontend 명세는 단순한 확대가 아니라 상세 수준에 따라 정보를 펼치는 Semantic Zoom을 사용자 요구로 기록했다.

| 수준 | 표시 정보 |
|---|---|
| L0 | 전체 시스템과 외부 에이전트 |
| L1 | Interface, Application, Domain, Repository |
| L2 | 각 서비스와 컴포넌트 |
| L3 | 상세 계약과 entity 필드 |

같은 구조를 Knowledge Flow, Data Model, Task Handoff 및 Capabilities 관점으로 탐색한다. 실제 Flutter 화면의 구현과 접근성 검증은 후속 단계다.

![동일 모델의 상세도 및 모드 탐색](/diagrams/zae-vis-phase0/v14.svg)

*그림 14. Architecture Explorer Semantic Zoom. Phase 0 목표 설계이며 구현 화면이 아니다. 근거: [S09](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md), [S14](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md).*

S09 ASCII wireframe 및 zoom 표 기반 4패널. 단순 물리 확대와 차이, 모드별 edge 범례, 모바일/키보드 접근. 실제 스크린샷 아님.

<details>
<summary>그림의 관계 및 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| L0 System | L1 Layer | 상세 확대 |
| L1 Layer | L2 Component | 내부 펼침 |
| L2 Component | L3 Detail | 컴포넌트 상세 |
| Navigation | L0 System | reset |
| Navigation | L3 Detail | inspector |
| View modes | Versioned metadata | 모드별 관계 |
| Versioned metadata | L0 System | 공통 모델 |
| Versioned metadata | L1 Layer | 공통 모델 |
| Versioned metadata | L2 Component | 공통 모델 |
| Versioned metadata | L3 Detail | 공통 모델 |

- UI 실제 동작/접근성 미검증.
- 초기 정적 metadata, live telemetry 아님.

</details>

## Phase 0의 검증 범위

공개 ADR은 Python 3.13.5 격리 환경에서 세 가지 합성 pytest가 통과했다고 기록한다. Pydantic strict package roundtrip, schema version read view, SQLite import replay/rollback/CAS/backup 관련 검증이다. 이 글 작성 과정에서 해당 실험을 독립적으로 재실행한 것은 아니다.

![실제 테스트 코드와 CI, 미검증 계약 분리](/diagrams/zae-vis-phase0/v13.svg)

*그림 13. 검증 범위와 증거의 경계. 기존 구현 및 설계/보고의 범위를 구분한 설명 자료. 근거: [S11](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/backend/spikes/phase0/test_phase0.py), [S12](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/server/test/v2-storage-spike.test.ts), [S18](https://github.com/zae-park/zae-vis/actions/runs/46180971647), [S08](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md), [S10](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md).*

성능 차트 대신 증거 매트릭스. S12 두 연결은 순차 실행이고 fence/lease 없음. S11 import는 동일 ID no-op만 확인하며 changed hash 충돌 테스트 없음. S18 job 상태 직접 확인. Python 결과는 ADR 보고로만 표시.

<details>
<summary>그림의 관계 및 검증 범위</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| Node SQLite spike | dev CI success | 기존 CI 범위 |
| Python spike source | ADR 실행 보고 | 문서 보고; 재실행 없음 |
| dev CI success | 미검증 | CI의 범위 밖 |
| ADR 실행 보고 | 미검증 | 합성 실험의 범위 밖 |

- 개별 CI stdout 및 Python 독립 실행 로그 미확인.
- 처리량/latency/정확도 데이터와 baseline 부재로 차트 생략.

</details>

기존 Node/Flutter CI 성공은 신규 Python production 서비스의 검증과 구분해야 한다. 실제 worklog migration, 직접 MCP 연동, UI 동작, 성능 비교 및 배포 검증은 남아 있다.

[ADR-0003](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0003-mvp-stack.md) / [ADR-0004](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md) / [Frontend 명세](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md) / [Phase 0 종료 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md)
