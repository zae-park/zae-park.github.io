---
title: "Node.js로 시작하려다 Python을 선택한 이유"
date: 2026-11-29 09:03:00
tags: [Python, Architecture, SQLite]
categories: AI Infrastructure
series: zae-vis Phase 0
---

zae-vis는 AI 에이전트가 기억과 작업 상태를 공유하도록 만들고 있는 도구다. 이번 글에서는 본격적으로 구현하기 전에 백엔드 언어와 구조를 어떻게 선택했는지 살펴본다.

## 이미 Node.js 코드가 있는데 왜 Python을 고민했을까?

처음에는 Node 24와 TypeScript로 새 구조를 만들고 Python은 모델을 실행할 때 필요하면 연결하는 방안을 생각했다. 이미 만들어 둔 CI와 서버, CLI를 다시 활용할 수 있다는 장점이 있었다.

그런데 지식을 추출하고 개념을 바꾸는 알고리즘을 계속 실험해야 한다면 이야기가 달라진다. Python의 연구 도구를 바로 활용하는 편이 기존 Node 코드를 재사용하는 것보다 중요해졌고, Python 중심 백엔드로 방향을 바꿨다. 두 언어의 속도를 비교해서 내린 결정은 아니다.

| 접근 | 장점 | 비용 |
|---|---|---|
| Node 유지 | 기존 CI 및 SDK 재사용 | Python 연구 코드와의 별도 연결 |
| Python 중심 | 모델 및 연구 코드 직접 통합 | 신규 CI, 검증 및 배포 |
| Native module | 특정 CPU 병목 최적화 가능 | 별도 빌드 및 경계 관리 |

Rust 같은 네이티브 모듈은 처음부터 넣기보다 실제로 느린 부분을 측정한 뒤 필요할 때 검토하기로 했다.

![Node.js에서 Python으로 바꾼 이유와 안정성 및 성능 개선 계획](/diagrams/zae-vis-phase0/v12.svg)

*그림 1. Node.js에서 Python으로 바꾼 이유. 아직 구현 전인 설계를 그린 것이다. 근거: [초기 Node.js 선택 이유](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0003-mvp-stack.md), [Python 전환 이유와 실험 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md), [설계 변경 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/progress.md), [초기 설계 단계의 검증 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md).*

Node에서 Python으로 바꾼 이유와 이후 필요한 안정성 및 성능 개선 방안이다. Rust와 속도를 비교한 결과는 아니다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| 초기 Node.js/TypeScript 선택 | 우선순위 재검토 | 초기 근거 재검토 |
| 우선순위 재검토 | Python 중심 설계 | 설계 방향 변경 |
| Python 중심 설계 | 안정성 | 초기 적용 |
| Python 중심 설계 | I/O 및 저장 | 실행 구조 |
| Python 중심 설계 | Profiling | 병목 측정 |
| Profiling | Optional optimization | 필요할 때만 |

- 비교 벤치마크 없음.
- Python production CI/배포 아직 확인하지 않음.

</details>

## Python을 쓰면서 안정성과 성능은 어떻게 챙길까?

Python이라고 해서 타입이나 안정성을 포기할 필요는 없다. 코드를 실행하기 전, 실행하는 중, 데이터를 저장할 때 각각 다른 종류의 오류를 잡도록 여러 장치를 두면 된다.

| 계층 | 도구와 책임 |
|---|---|
| 정적 검사 | Pyright strict, 타입 계약 |
| 런타임 | Pydantic, JSON Schema |
| 저장소 | SQLAlchemy, SQLite transaction 및 제약 |
| 테스트 | pytest, 합성 fixture, 상태 전이 검증 |
| 성능 | profiling 이후 NumPy, Numba, Cython 또는 Rust 검토 |

SQLite는 하나의 서비스가 기준 데이터를 관리하고 짧은 쓰기 트랜잭션을 사용하는 방식으로 설계했다. 여러 서비스가 동시에 쓰거나 고가용성이 필요해지면 PostgreSQL 같은 대안을 다시 검토할 수 있다. JIT와 AOT가 타입이나 Rust 수준의 메모리 안전성을 자동으로 보장하지는 않는다.

새 Python 구조는 domain, application, ports, infrastructure, interfaces를 나눴다. 특정 모델 SDK나 저장 기술을 교체하더라도 핵심 규칙까지 함께 바꾸지 않도록 하기 위해서다.

## 복잡해진 아키텍처를 한눈에 보려면?

시스템이 커질수록 한 장의 그림에 모든 관계를 담기는 어렵다. 지도를 확대하면 새로운 정보가 나타나는 것처럼, 아키텍처 그림도 확대할수록 세부 구조를 보여주면 어떨까? 프론트엔드 설계 문서에는 이런 Semantic Zoom이 사용자 요구로 기록되어 있다.

| 수준 | 표시 정보 |
|---|---|
| L0 | 전체 시스템과 외부 에이전트 |
| L1 | Interface, Application, Domain, Repository |
| L2 | 각 서비스와 컴포넌트 |
| L3 | 상세 계약과 entity 필드 |

같은 구조를 Knowledge Flow, Data Model, Task Handoff 및 Capabilities 관점으로 탐색한다. 실제 Flutter 화면의 구현과 접근성 검증은 후속 단계다.

![동일 모델의 상세도 및 모드 탐색](/diagrams/zae-vis-phase0/v14.svg)

*그림 2. 확대할수록 자세히 보이는 아키텍처. 아직 구현 전인 설계를 그린 것이다. 근거: [화면 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md), [전체 시스템 설계](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md).*

같은 구조를 확대 단계와 보기 방식에 따라 탐색하는 구상이다. 실제 화면을 캡처한 것은 아니다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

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

- UI 실제 동작/접근성 아직 확인하지 않음.
- 초기 정적 metadata, live telemetry 아님.

</details>

## 지금까지 실제로 확인한 것은 어디까지일까?

공개 설계 문서에는 Python 3.13.5 격리 환경에서 가상 데이터를 사용한 pytest 테스트 세 개가 통과했다고 기록되어 있다. Pydantic strict package roundtrip, schema version read view, SQLite import replay/rollback/CAS/backup 관련 검증이다. 이 글 작성 과정에서 해당 실험을 독립적으로 재실행한 것은 아니다.

![실제 테스트 코드와 CI, 아직 확인하지 않음 계약 분리](/diagrams/zae-vis-phase0/v13.svg)

*그림 3. 어디까지 실제로 확인했을까? 기존 구현과 앞으로 만들 구조를 구분한 그림이다. 근거: [Python 테스트 코드](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/backend/spikes/phase0/test_phase0.py), [Node.js 저장소 테스트 코드](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/server/test/v2-storage-spike.test.ts), [자동화 테스트 실행 결과](https://github.com/zae-park/zae-vis/actions/runs/46180971647), [Python 전환 이유와 실험 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md), [초기 설계 단계의 검증 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md).*

기존 Node CI에서 확인한 것과 Python 설계 문서에 기록된 테스트 결과를 구분했다. Python 테스트를 이 글에서 다시 실행하지는 않았다.

<details>
<summary>그림을 더 자세히 살펴보기</summary>

| 출발 | 도착 | 관계 |
|---|---|---|
| Node.js SQLite 사전 실험 | dev CI success | 기존 CI 범위 |
| Python 사전 실험 코드 | 설계 문서에 기록된 실험 결과 | 문서 보고; 재실행 없음 |
| dev CI success | 아직 확인하지 않음 | CI의 범위 밖 |
| 설계 문서에 기록된 실험 결과 | 아직 확인하지 않음 | 가상 데이터 실험의 범위 밖 |

- 개별 CI stdout 및 Python 독립 실행 로그 미확인.
- 처리량/latency/정확도 데이터와 baseline 부재로 차트 생략.

</details>

기존 Node.js와 Flutter의 자동화 테스트(CI)가 성공했다는 것이 새 Python 서비스까지 검증됐다는 뜻은 아니다. 기존 기록을 옮기는 작업, 실제 MCP 연결, UI 동작, 성능 비교와 배포는 앞으로 확인해야 할 부분이다.

[초기 Node.js 선택 이유](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0003-mvp-stack.md) / [Python 전환 이유](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/adr/0004-python-backend.md) / [Frontend 명세](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md) / [Phase 0 종료 기록](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md)
