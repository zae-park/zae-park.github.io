# Explanation coverage contract

Owner feedback is a durable editorial requirement, not a one-off patch. Apply to all new and revised technical posts. This contract supersedes optional visual guidance for central mechanisms, without changing public disclosure or release authorization.

## Before writing
Inventory all owner-requested features and central mechanisms from pinned source. Create a ledger with article, feature, reader question, input, operation, intermediate state, output, concrete values, source path, visual or worked example, limitation, verification status. A feature name, table row or short definition is not coverage. Group related features in a flowing narrative, not one heading per ledger row.

## Required evidence by explanation type
- Labeling and user-facing tasks: show each requested mode's original input, annotated result and representative label data together. Reuse the same input where meaningful. Distinguish exact payload from conceptual representation; show pairwise and text tasks with appropriate inputs.
- Algorithms: show input, intermediate computation, output and a failure case. Use display math with defined variables and worked values. For spatial/image operations include computed visual output, retain generator and inputs, distinguish reference from actual execution.
- Abstraction: show concrete before/after responsibilities, actual interfaces and dispatch, and the cost of adding a new mode. Label hypothetical prior code as illustrative.
- Architecture/integration: show actual actor, request/data, boundary, response, persistence and failure/recovery. Use a sequence or data example when flow is central.
- State/sync: show before/after records, conflict and recovery, and distinguish authority from cached copies.
- Experiments: show conditions, baseline, measured results and limitations; never invent measurements.

## Visual acceptance
For spatial, relational, structural or sequential mechanisms central to the article, a meaningful visual is required unless an explicit ledger rationale explains why a worked data/code example conveys the mechanism better. Every requested labeling mode must have a visual example. A shared multi-panel figure is acceptable if each mode is identifiable and readable. Avoid decorative figures, repeated generic boxes and arbitrary quotas. Place each visual adjacent to its explanation; values and terminology must agree across prose, figure and payload. Verify captions, alt text, arrows, coordinates, labels and mobile legibility. Do not substitute an external reference image for actual project evidence. Synthetic examples must be identified.

## Review gate
Review complete rendered article and ledger, not merely diff or heading count. For each row record exact paragraph/figure location, source, PASS/FAIL/PENDING and reason. Missing requested feature, absent required visual, inconsistent example or unsupported claim is a blocker. Fix and reread transitions; do not append disconnected sections. Independent review where available; otherwise disclose self-review. Build success does not establish editorial or visual acceptance. Unavailable rendering or execution remains pending, never PASS. Dev preview may be delivered with explicit pending checks; main release requires owner authorization and resolved blockers.

## Feedback loop
When owner identifies a recurring editorial defect, update this contract or the relevant stage, add a regression check to the ledger, and audit other affected posts. Do not require owner to repeat the same feedback per article.

Figure placement: bind image and caption semantically; place after the relevant explanation, use restrained desktop inset and full mobile width, and provide greater separation after the caption than between image and caption. Captions explain the specific takeaway rather than repeating generic example disclaimers. Verify actual desktop/mobile rendering.

## Narrative and outline gate
Before drafting, state one reader question and one thesis. Map each major section to a distinct step in answering that question. The rendered TOC must expose substantive mechanisms at the simplest useful hierarchy. H2 denotes an independent reader question; H3 denotes a distinct sibling mechanism within that question, not an obligatory level. Flatten single-child headings, merge adjacent sections answering the same question, and use paragraphs for brief supporting details. A grouping heading with multiple meaningful children is valid. Prefer specific technical terms and natural Korean titles. Do not infer heading necessity from paragraph length alone. Avoid arbitrary heading quotas. For each central mechanism explain motivation, alternative, actual contract, worked request/result, failure and limitation. If title, outline and explanation emphasis diverge, restructure the whole article before polishing. Review the complete rewritten text against this map; a patch-only review cannot pass a structural defect. Record missing evidence as pending, not invented implementation. Check generated TOC and figure/caption binding before acceptance.

## Section necessity and natural endings
Every heading must introduce distinct substantive information or a technical insight necessary to the reader question. Do not require a conclusion, recap, future-work section, series teaser or symmetrical introduction/body/conclusion template. End naturally after the last substantive explanation. Delete redundant closing summaries and generic transitions; integrate a useful short transition or limitation into its relevant paragraph without a heading. A standalone conclusion or future-work section is justified only by distinct synthesis, evidence or concrete unresolved technical decisions. Never inflate the TOC to meet a heading count. At review, inspect every heading with its parent, siblings and actual prose; record keep/merge/flatten/move/delete and rationale. Check topic continuity, misplaced subsections, duplicate explanations and natural endings across the series. Preserve technical evidence and limitations when merging. Do not treat a richer TOC as a goal independent of the article.
