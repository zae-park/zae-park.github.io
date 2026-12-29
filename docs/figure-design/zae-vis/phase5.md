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
