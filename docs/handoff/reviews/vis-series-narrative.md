# zae-vis series and zae-labeler identifier review

Status: REVIEW (author self-review, not independent acceptance)
Baseline blog: 2987011bf923791a093c5669ec21837881bc3ead
Phase 4 source: 21a4900554528f16940761834bc90e4135dfd8fb; exit evidence: 43eafe31c85e99d3e5192135107cacb25c163d3e.
Submission: https://github.com/zae-park/zae-park.github.io/issues/14

## Editorial scope

| Post | Main responsibility |
| --- | --- |
| Phase 0 memory | Why copying conversation summaries is insufficient; identity, evidence and current state |
| Phase 0 evolution | Why a shared knowledge service, not an agent wrapper |
| Phase 1 | Storage and work boundaries, revisions and ownership |
| Phase 2 | Fact proposals, evidence and approval |
| Phase 3 | Shared HTTP/CLI/MCP boundary, grants, revision queries and retry |
| Phase 4 | Required and optional context, budget, refresh and recovery |

Each existing article has been reviewed from introduction to conclusion, with scenarios and bridges to the next article. Preserve all 25 existing figure references and source paths. Phase 4 is a new DEV draft only; Phase 5 is not registered or described as completed.

| Existing article | Before characters | After characters |
| --- | ---: | ---: |
| zae-vis-phase0-memory.md | 10703 | 11837 |
| zae-vis-phase0-evolution.md | 7771 | 8939 |
| zae-vis-phase1-knowledge.md | 16831 | 17916 |
| zae-vis-phase2-knowledge.md | 9247 | 10375 |
| zae-vis-phase3-agents.md | 5417 | 6908 |
| Phase 4 (new) | — | 9607 |

Phase 4 explains three core cases: stale checkpoint vs live task, UTF-8 content budget (illustrative figures, not measurements), and refresh/review vs blocked. It distinguishes explicit real MCP client calls from external model behavior and reports 345 full suite tests and 48 independent review tests separately, not as a sum.

## Phase 4 figures: design and self-review

- Figure 1: paired comparison, no directional arrow; historical content is evidence, current task and approved rules are mandatory.
- Figure 2: required and optional fields separated, aligned numerical budget decisions; illustrative sizes.
- Figure 3: requery branches to BLOCKED on failure or REVIEW on changed required context; user confirmation returns READY.
- SVG originals; code identifiers in monospace, Korean labels in Noto Sans CJK KR locally. Rendered all three at 720, 350, 320 px with Inkscape and visually checked the contact sheet and final 320 px renders. No observed clipping or overlapping labels. Actual browser font fallback, page layout, and enlargement interaction are not yet verified. Small secondary labels at 320 px are near 11 px and are intended to be zoomable; no independent visual PASS.
- SHA-256 of local SVG files (including trailing newline):

```
99e9b6aec7660c4a1d40b8c03557f99e2fd3357b2dd03ce7cb8f9a33bb30b0ae  current-vs-history.svg
51817a7bbeacc7d2b495a07c43c5fca1ab93d8e0beed1aa92ec0f9ca4e0c36cf  package-budget.svg
0a8164f5e132276cc6e3907658fdb2917ff035b92fb39b701200a9692b1f4b01  resume-review.svg

```

## zae-labeler identifier consistency

Four existing articles checked for bare source identifiers in prose, captions, headings and tables. Inline code formatting for concrete symbols, including class names, fields, methods, source paths, and status values. General technical concepts, algorithms, formulas, and fenced code remain unchanged. All 21 figure assets and their references unchanged. No rewriting of service motivation or purpose.

## Remaining validation

GitHub Actions and live DEV page verification follow the commit. Full local Hexo build not performed in this connector workspace. Independent editorial and visual review remains open. No main promotion, no shared figure engine, skill, theme or viewer changes.

## Follow-up

Actions run #329 succeeded. Further figure design and six redesigned assets: [design ledger and local check](../../figure-design/zae-vis/README.md). Issue #14 comment registered. Updated DEV build and integrated browser checks remain pending.
