# zae-vis series editorial audit (2026-12-31)

Status: REVIEW findings registered, not an implementation task or new release. Source: main 256e2a7, dev b6e09fb. 7 published posts, 36 inline Figures (33 SVG, 3 raster). Public production project index and all 7 article pages were opened; all 36 figure image elements loaded at desktop width 720 CSS px, no page-wide horizontal overflow observed, series order and visible next links checked. Sample enlarged Figures inspected (Phase 0 memory F2/F7, evolution F4, Phase 1 F5, Phase 2 F4, Phase 3 F1, Phase 4 F3, Phase 5 F4). Full per-Figure desktop/mobile/light/dark/zoom geometry, actual source code/contract re-verification, fresh CI and local build are PENDING; no new visual acceptance or final PASS claimed.

## Findings / priorities

| Article | Findings | Proposed action |
|---|---|---|
| Phase 0 memory | Good motivation and continuous backup example. F2 repeats six bullet definitions as oversized cards; F7 summarizes layers without visually tracing concrete read/proposal/handoff; editorial middle dots in F2/F4/F5/F7. | Retain decision narrative. Prefer one concrete record with six query/view outputs; F7 trace one example or retain as compact overview only. Preserve approved assets until revised references approved. |
| Phase 0 evolution | Clear Schema/Ontology contrast and stable core rationale; F4 caption/alt wrongly treats review pending as a third meaning of Agent; actual third record is ambiguous. F3 values and schema identifiers have mixed inline typography. F4/F5 conceptual overlap. | Correct F4 caption/alt and label in prose; F3 show same ID and original v1 record vs v2 read view with dataset null; F5 demonstrate approval plan changed after review rather than restating conceptual separation. |
| Phase 1 | Rich but 26-minute density; F5 is primarily a three-row table rendered as large image. Final four subsections (import, Explorer, package, backup) have no inline evidence visual despite being substantive. Bare model-v1, accuracy, dataset=A, run_id=R1 in identity example. | Do not split automatically; clarify section boundaries. Native compact table for F5 or a substantive race/guard visual; add actual Explorer screen if evidence available, one concrete comparison of selected package vs snapshot/restore with artifacts and preserved relations; link or draw ID/Revision/Valid Time and CAS examples. Keep historical scope. |
| Phase 2 | Good candidate/citation/evidence distinction and metric example; F4 screenshot uses size:42, F6 uses Synthetic, both explicitly different from accuracy/Experiment examples. Reader must infer correspondence between explanation and actual UI. Plain precision 4/5=0.8 and recall 4/6≈0.667. | Annotate/crop verified screenshots around source, candidate, approval and registry status; use matching synthetic values if reproducibly supported; otherwise explain field mapping adjacent to figure. Keep F3/F5 explanatory comparisons. Use inline math for metrics. |
| Phase 3 | Only two inline Figures for 19-minute read; F1 shows 90/92 values but permission separation and profile identity have no visual beyond prose/table, real client validation is text only. Eight embedded tool marks, repeated pairs. | Add an actual request/response boundary trace (CLI/MCP, shared contract, same record) and compact profile/grant example as native table or record flow; provide verified client outcome matrix; do not claim autonomous model proof. Reduce repeat icons. F2 retry retain if exact contract verified. |
| Phase 4 | Strong continuity, good concrete budget example, five Figures. Long Context Package section contains separate scope/authority/snapshot decisions; F3 visual works; F4/F5 distinct but closely related. | Split by reader question or tighten narrative; retain F3, optionally design interactive budget demonstration with exact 7900/400/200 B and no invented performance. Distinguish byte/actual token checks; F4/F5 keep separate only if clear change vs persisted reference. |
| Phase 5 | Strong concrete example and explicit real product evidence limits. F4 gives only 2/5 colored dots, lacks input values/file continuity; F1-F3 hypothetical price examples then actual delivery task is another domain. All four SVGs contain middle-dot labels. | Retain prose and evidence boundary. F4 visualize actual ordinary.json + boundary.json, five inputs (2500,7500,0,4999,5000 cents), output shipping cost and unchanged prior two rows; show r4/f1 → r5/f2 → r7, user relay vs independent reproduction. Maintain actual vs illustrative distinction. F2/F3 preserve meaningful timeline/branch. |

## Cross-series typography and narrative

- Recommended new rule (proposal; no skill/theme change in this audit): mathematical coordinates, vectors, expressions use existing inline KaTeX syntax; literal identifiers, code fields, calls, status, paths use inline code; ordinary technical names remain prose. Do not render all numbers as code chips or math. Enable existing math front matter only where needed and test wrapping. Audit published Inductive Bias articles for inconsistent literal coordinates and zae-vis for bare expressions in Phase 0 evolution/Phase 1/Phase 2.
- 16 of 33 inspected SVG text sources contain editorial U+00B7; audit all affected labels and replace with commas, line breaks or normal phrasing as appropriate. UI screenshots are historical actual evidence, not to be silently edited. Common theme chrome is out of scope unless separately authorized.
- Use existing approved reference until accepted replacement; actual reference + portable source before material redraw. Rework only figures whose adjacent claim needs it; remove redundant cards or use native tables, prefer record comparisons and traces. No main change, worker start or new task status transition.
- The series has good overall continuity: Phase 0 problem/extension → Phase 1 persistence → Phase 2 approval → Phase 3 access → Phase 4 contextual authority → Phase 5 ownership. Keep this structure, distinguish repeated concepts by each phase's new contribution and cross-link specific prior headings. Avoid overexpanding just to increase length. Phase 6 excluded.

## Source article blobs

- [AI 에이전트가 지식을 공유하는 방법](https://github.com/zae-park/zae-park.github.io/blob/main/source/_posts/zae-vis-phase0-memory.md): `7478c714a5b1ab0919a69257a7ee84f56dc704ae`
- [지식의 변화와 확장성을 고려한 아키텍처](https://github.com/zae-park/zae-park.github.io/blob/main/source/_posts/zae-vis-phase0-evolution.md): `b75f17628d5118556f6d06b5cc6c478b12423764`
- [여러 AI가 같은 지식과 작업 상태를 안전하게 관리하는 방법](https://github.com/zae-park/zae-park.github.io/blob/main/source/_posts/zae-vis-phase1-knowledge.md): `cf2be03e3d2c6fed5534c37115d68ddb03a982e3`
- [AI가 발견한 지식을 검토하고 지식 체계를 발전시키는 방법](https://github.com/zae-park/zae-park.github.io/blob/main/source/_posts/zae-vis-phase2-knowledge.md): `e9609d3c169b99f76d69aaf36603f16fb47a2c65`
- [서로 다른 AI 에이전트를 하나의 지식 시스템에 연결하는 방법](https://github.com/zae-park/zae-park.github.io/blob/main/source/_posts/zae-vis-phase3-agents.md): `22ceabe3848bb5e730bef337851f62f4ecdd65dd`
- [AI 에이전트가 작업을 다시 시작할 때 필요한 맥락](https://github.com/zae-park/zae-park.github.io/blob/main/source/_posts/zae-vis-phase4-context.md): `a4baf272f037189259a12d5c92731a7f7086bbfd`
- [AI 에이전트에게 같은 작업을 넘겨주는 방법](https://github.com/zae-park/zae-park.github.io/blob/main/source/_posts/zae-vis-phase5-handoff.md): `4dd8ae5a889b8b474b6bcc0f991e15a2132a54ea`

## Inline asset blobs

- `source/diagrams/zae-vis-phase0/evolution-experiment-knowledge-r6.svg` `c46ce5f24c8675b01d1107ec7656981d8c73a237` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/evolution-stable-core-r1.svg` `fa859e38aeeea2931c14155d103670dc3900a4a5` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/evolution-schema-time-r5.svg` `9000c4d949f09a5ca0930572daa3e4511a32aa52` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/evolution-concept-records-r6.svg` `c68464b7cbd8cb4f516b1fe4a8a2fe5b33a0c87a`
- `source/diagrams/zae-vis-phase0/evolution-role-r1.svg` `5a1a78b0f92ddf69117382e847f93cd7d7cec998` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/memory-six-views-layout.svg` `461807526195fe76cb612164e0a099ca75d71085` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/memory-composition-r2.svg` `7a7593282f024461af700737f9f0fbf8fef7657e`
- `source/diagrams/zae-vis-phase0/v01-story-layout.svg` `e90a6c979ee9009ab90dd2ce738292b9c4a5200e` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/context-package-comparison-r2.svg` `26c99c655910e54b3e909ff647f96c2c7e6d3417` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/handoff-return-timeline-r2.svg` `14e8227439d838be1dba37924d22a3020923274d`
- `source/diagrams/zae-vis-phase0/shared-memory-architecture-r2.svg` `1bf075874d6b7352bf9ea7a59b3a685631b1c280` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase1/knowledge-conflict-layout.svg` `91fcc3d1ac2c0bb74c0000fa8556fc9e54b2e665`
- `source/diagrams/zae-vis-phase1/knowledge-evidence-layout.svg` `2d9ce00c3ccdf4a7ccd16be8ebdd2855307c9b47` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase1/knowledge-validtime-layout.svg` `b3bc0991288d64b60081a3974e247195b774bf82`
- `source/diagrams/zae-vis-phase1/handoff-roundtrip-layout.svg` `f061fabd40de3b6a1cfd137c39bce057f5f5bd69`
- `source/diagrams/zae-vis-phase1/revision-fence-design-r2.svg` `e4702b0202356893dc060bf62f236d3d73734590`
- `source/diagrams/zae-vis-phase1/command-retry-layout.svg` `5adbb78d7838073b0146a113589b78732a862392`
- `source/diagrams/zae-vis-phase1/command-atomic-layout.svg` `c0badc2d64ae90111720e2afcc5726859eec7d55`
- `source/diagrams/zae-vis-phase2/lifecycle-r4.svg` `ddba62f3142e17ce6cc46db04e9e7df53201e0d0` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase2/extraction-r4.svg` `67d007fbf1429203892780be39ecbfdad84c9172` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase2/citation-evidence-r3.svg` `1bf6102bfa3ccd6176ac479759771b832aa52cca`
- `source/diagrams/zae-vis-phase2/extraction-metrics-design-r2.svg` `d994a4a42985277c9dd1a4b3429ecbc2d3cc3e1d` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase3/shared-record-r4.svg` `c5d1859cf38ca7fd7a06712fe313314f89562f2f`
- `source/diagrams/zae-vis-phase3/retry-timeline-r5.svg` `bf901f2a24277607900658009d039aaeadf2cbf5`
- `source/diagrams/zae-vis-phase4/history-authority-r4.svg` `e8832933ef47a8f2b3b3f35b8040dcab494ab436`
- `source/diagrams/zae-vis-phase4/context-package-r4.svg` `3e89a1cc4fbcbbfc0b9f508b7c25590d6cb11dbd`
- `source/diagrams/zae-vis-phase4/budget-space-r4.svg` `57ca2fd73ea2f32d7e43b9e60761a35e335861af`
- `source/diagrams/zae-vis-phase4/resume-delta-r4.svg` `58955a84eaabb9901d143e318d85af3420151aa3`
- `source/diagrams/zae-vis-phase4/resume-reference-r5.svg` `fb1f528e64cf3a98034aadcfc78b7eddc8dc827e`
- `source/diagrams/zae-vis-phase5/memo-vs-task-r1.svg` `7cd555e15fdd138f9913f697fa5b5ecadfd27869` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase5/ownership-timeline-r1.svg` `76ff3592cade601cd8d38594f29258ffdffa7497` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase5/receipt-recovery-r1.svg` `7f1b9b199bae30c8cd9e621cf9abe8c4f4fda528` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase5/product-relay-r1.svg` `e8a5b260f17ed67b047f0deb862949a9a514fded` — editorial U+00B7 present
- `source/diagrams/zae-vis-phase0/handoff-roundtrip-logos.webp` `6d565b7555e6a9794727f196f0062dd7c60c84d6`
- `source/diagrams/zae-vis-phase2/review1440.png` `7b4aad53894082957b1e8121b21c2eb001be6b10`
- `source/diagrams/zae-vis-phase2/evolution1440.png` `af2ab7c6b6950cf992eda26eebfc4a44c871e1a5`
