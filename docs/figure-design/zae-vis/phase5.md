# Phase 5 editorial and Figure design — issue #16

One article, series part 7. Reader question: what must be shared beyond context to safely continue and finish the same task in another agent? Thesis: shared reading is insufficient; Task identity, immutable checkpoint, current revision, explicit transfer and receipt-first recovery are separate responsibilities. Carry the synthetic price-table review through all sections. Actual product proof uses synthetic JSON test cases, not a sales dataset; do not equate imagined prices with observed values.

## Explanation ledger / section map

| Section | Concrete input → operation → output | Evidence / boundary | Figure |
| --- | --- | --- | --- |
| Context versus task | A partial price review memo → B cannot infer current criteria; current task + historic snapshot → next action | Phase 4 ending, ADR 0006, Phase 5 design; fictional values only | 1 |
| Checkpoint and handoff | A r4/f1 → checkpoint and offer (no owner change) → B accept r5/f2; new context; B finish r7 only with criteria/evidence | handoff_v12.py offer/accept lines 95–195; task_operations and handoff tests; numeric trace from P5-09 operator record | 2 |
| Access and write ownership | Both read; A delayed revision/fence; B active lease and exact target → stale reject; expired lease blocks, no automatic handover | ADR 0006; test_stale_and_recovery, test_race, test_rollback | 2 (no separate duplicated graph) |
| Receipt-first | approved exact operation/key/bytes → ambiguous send → receipt lookup → matching recovery or explicit same-key retry; receipt/refresh distinct | task_client_v12.py commit/settle/recover/lookup; ADR 0030; test_uncertainty/delivery | 3 |
| Actual product evidence | A 2 cases, B +3 → operator-mediated TaskClient actions, independently reproduced Git/test digest, recorded r7 | P5-09 and P5-10 independent records; no direct model MCP, no original DB, no cost/performance claims | 4 |

## Visual design
- F1: concrete fictional record comparison. Left chat note (two statements, unanswered remaining criteria); right current task and checked/pending criteria, snapshot reference. Positions compare the same review; no arrow implying actual communication. 560-unit canvas, 21+ unit body font except small meta. Caption clarifies invented example.
- F2: vertical time axis with A current state r4/f1, offer unchanged, B current state r5/f2, completed r7; dashed red stale attempt to server guard; colored owner markers, checkpoint r4 and successor r5. No external execution authority. State values from operator record; elapsed time not proportional.
- F3: branching decision graph with one explicit re-read first (receipt lookup). Matching receipt continues to current refresh; unavailable waits for same key/payload consent and fresh check; conflict/revoked stops. Failure of refresh distinguished from uncommitted. One branch may require detail zoom. No retry without new consent.
- F4: actual product response vs user relay vs independent verification lanes, sequential A 2 and B +3 with checkpoint/accept/final trace, independent oracle 2→5; no model-to-API edges. Separate small text for reported ChatGPT manual bridge; not direct MCP. Distinct arrows only where data moves.
- Local SVG generator with fixed viewBox, explicit positions, blue current and gray history, red reject, no remote resources. Review at 720/350/320 px, no shared engine or theme changes. Need integrated browser and independent acceptance.

Sources pinned in issue #16 and article footnotes. Implementation bodies inspected: handoff_v12.py offer/accept; task_client_v12.py commit/settle/recover/prepare_retry/lookup; test definitions and independent final verification records. Source project and blog main not modified by Phase 5 draft.

## #16 통합 설계 · 검토 후보

Phase 4의 백업 검토자가 이미 읽은 규칙으로 왜 작업 완료까지 결정할 수 없는가? 이번 편은 가상의 가격표에서 문맥 → 책임 → 전송 결과를 분리하고, 마지막에 실제 배송비 입력으로 검증 범위를 가른다. 모델 성능, 자율 실행과 외부 파일 잠금은 범위 밖이다.

- 1. 같은 검수의 메모와 기준별 상태를 좌우 비교한다. 메모에는 판본이 없어서 수정된 가격을 재검사할지 결정할 수 없다. 오른쪽만 현재 상태와 고정 기록을 구별한다. 가상 가격과 단위로 실제 실증과 구별한다.
- 2. handoff_v12.offer/accept와 test_race, test_rollback을 근거로 세로 순서축에 소유자를 표시한다. 제안은 그대로, 수락 때만 A→B로 바뀐다. 회색은 고정 기록, 빨간 점선은 뒤늦은 쓰기의 거절이다. 완료 행은 소유자가 없다.
- 3. task_client_v12.recover/prepare_retry 및 test_uncertainty를 따라 같은 키 조회에서 세 갈래로 나눈다. 성공 아래는 조회만, 불확실 아래는 재승인과 조건 검사, 충돌 아래는 중단이다. 새 키나 무조건적인 재전송 경로를 그리지 않는다.
- 4. P5-09 기록의 A/B 입력을 사용한다. 제품·사용자·검증의 세 열을 구분하고 독립 검사에서 기존 두 건을 유지하며 세 건이 추가되는 것을 표식으로 센다. 전달은 제품→사용자까지만 화살표로 표시한다. 사용자와 검증 결과의 같은 행 배치는 대응 관계이며 동시 실행을 의미하지 않는다.

공용 Figure의 캔버스·텍스트·경로를 사용하고 점선, 글꼴, 시간축과 개수 표식만 현지 SVG로 지정한다. 720/350/320px에서 본문과 확대를 비교한다. 기존 초안은 1a7682a에 보존한다.

## 독립 검수 반영 · R2

1은 원본을 유지한다. 2의 담당 유지·해제는 상태 열로 옮겨 체크포인트 열에는 원본과 후속 기록만 남긴다. 3은 영수증의 결과를 보존하고 성공 시에만 다시 조회한다. 재시도 칸은 조회 불가 열 너비로 제한한다. 4는 기존 3열에서 높이를 늘리고 B 수락 → 후속 기록 기반 요청문 → Claude Code → 재검사 및 등록 → 완료 순서로 잇는다. 사후 재현은 완료 이후에만 연결한다. 이 순서는 실증 절차에 따른 것으로, 기존 초안의 제품 응답 단방향 표현을 대체한다.
