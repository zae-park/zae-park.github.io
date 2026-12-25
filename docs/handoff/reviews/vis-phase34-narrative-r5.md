# Phase 3/4 reader-facing narrative expansion (R5)

Baseline: `d40ba8ec9b0f53f9fd1c59998bc871b05321e89a`. Owner feedback: entries 5 and 6 still felt too thin after R4 visual revision. This follow-up changes prose rather than implementation detail or graphics. The R4 Blog Pages workflow #333 completed successfully; that does not establish acceptance of R5.

## Coverage and read-through

| Article / reader question | Coverage and evidence | Author source review |
| --- | --- | --- |
| P3: why use one knowledge access contract rather than each agent's own state? | Existing Phase 2 Experiment example carried into same-record Revision 1/2, separate current and historic queries; Fig 1. HTTP/CLI/MCP distinction and shared request semantics; ADR 0019, phase3-design. | Reviewed |
| P3: what makes shared access safe and usable? | 120 vs 150 independent proposals, human review vs automatic persistence, role/scope and stable profile vs rotating key, recheck on revocation; ADRs 0019, 0020, 0021 and agent_access implementation. | Reviewed |
| P3: how to recover from lost response? | Fig 2; request identity vs duplicate fact, independent actors and scope, normal retry and changed payload, original exit tests. | Reviewed |
| P4: why not just summary/search? | Backup example and exact synthetic NOT_RUN/old CI pass example Fig 1; phase4-design and exit. | Reviewed |
| P4: what must be in an actionable context? | State, conditions, approved rules, fixed decisions and evidence (Fig 2); ancestors and permissions, mandatory failure vs optional failure, consistent server snapshot/recheck, no persisted assembled package; ADR 0023, context_access and phase4-design. | Reviewed |
| P4: how to fit context and refresh it? | Optional discovery after mandatory read; Fig 3 exact hypothetical byte calculation retained, additional hypothetical token window from phase4-client, do not equate bytes/tokens; Fig 4 changed revision, changed rules with same task revision, expected revision mismatch. | Reviewed |
| P4: how to resume across sessions? | Explicit selection, consent-based stored references, no summary restoration, manual external call vs reference client, read-only authority; phase4-client, context_client and exit. Natural endpoint leads to actual handoff/ownership without asserting Phase 5 implementation. | Reviewed |

Read full articles and preceding Phase 2 ending; second pass removed duplicated introductions, overlapping consistency explanation, repeated recovery/summary conclusion, and corrected transitions and terminology. Hypothetical scenarios labeled as such; no new measurement, undocumented project history, provider-specific automatic execution, or private content. Central material expanded, not API/implementation listings. Prose-only character count (excluding YAML, headings, images, captions, tables and footnotes): P3 4872 → 9347, P4 5587 → 11668.

All six R4 SVG references, captions, paths and prior footnote definitions retained. P3 Figure 1 adjacent to shared contract and 90/92 example; Figure 2 adjacent to same 120/K retry. P4 Figure 1 past/current, Figure 2 package group, Figure 3 same 8192/7900/292/400/200 synthetic example, Figure 4 same rev8/9. No figure re-render claimed; prior R4 mobile small-text warnings remain. No change to metadata, common skill, engine, theme, viewer or main. Source checks for footnote references and original asset paths passed. Local git checkout unavailable (TLS certificate validation failure; no bypass), so full integrated build and live page inspection pending at commit. Independent editorial/visual acceptance also pending; REVIEW maintained.

