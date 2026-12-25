# Phase 3/4 R5 visual re-review and inline named-tool marks (R6)

Baseline `0a471e5448d53980c7089dd7a224b1e520640ffb` (R5). Owner asked for selective small brand marks and whether prose expansion requires visual re-review and skill update. Yes: a visual review is required for changed meaning and placement even when pixels are unchanged; do not regenerate by quota.

## Current reader-facing visual coverage

| Figure | Reader question / evidence | Decision |
|---|---|---|
| P3 F1 | How do different transports reach the same record while returning current/historical revisions? Adjacent 90/92 example, source ADR 0019. | Retain. Request direction, common service and example record distinguish shared semantics. |
| P3 F2 | Does lost response followed by retry create a duplicate? Adjacent 120/K example, phase3-exit. | Revise. R4 filled endpoint dots visually obscure arrowheads; remove dots, retain direct arrows to lifelines and red loss X. R5 versioned asset; original preserved. |
| P3 roles table | Do different clients have different project access and approval? Adjacent project A/B example, ADR 0021. | Revise native table from generic roles to explicit illustrative scope/project and proposal access. No duplicate diagram. |
| P4 F1 | Why doesn't historic CI success set current state? Synthetic rev7, current NOT_RUN. | Retain. |
| P4 F2 | Which records populate which parts of the context? Backup example and phase4-design. | Retain. |
| P4 F3 | How do remaining 292 bytes compare to candidates 400/200? | Retain. The new model-token example is separate arithmetic, not the same byte axis. |
| P4 F4 | How does changed task revision affect next action? Rev8/9 and new-plan confirmation. | Retain. |
| P4 F5 | Why can a session resume with stored references instead of cached conversation? P4-client selection store, source-pinned prior article [^3]. | Add. Adjacent to the newly expanded selection storage paragraph. Left compact record shows illustrative remembered scope/profile and last rev8; right shows freshly read rev9, current state and rule/decision/evidence. Arrow represents re-query, not automatic ownership or restoration of the whole prior conversation. Same example as F4; F4 shows delta, F5 shows persisted input versus newly read output. |

## Visual evidence and source hashes

R5 published page DOM inspected directly at viewport width 1363 CSS px: 2+4 active R4 figures all loaded; dimensions 720 px; respective captions and enlargement hrefs attached. Screenshot capture of live page timed out; no full integrated visual/zoom PASS claimed. Local Inkscape contact sheets of all six R4 assets reviewed at 720/350/320 px; two R5 versioned assets then drawn/rendered at all three widths and visually checked. Final seven figures have 101 text elements: no text-text bounds intersections or out-of-canvas text; labels 16–20 viewBox units (18–22.5 at 720, 8–10 at 320), existing mobile small-text warnings remain and details require zoom. Arrow direction checked visually, no changed asset overlap. Local chromium executable missing, no inline mark browser screenshot yet. New integrated preview and independent acceptance pending. Exact source SHA-256 (not raster file hashes):

- shared-record-r4.svg: `7c9d54cd7d0401eb886e58870902d9bcd455a4e7f63d0bfe9bad2d1941b453ed`
- retry-timeline-r5.svg: `9abce291677efab2baf917fdccf973d3c21da6560f63525e0038a2742bb993d0`
- history-authority-r4.svg: `4f654740966b96f99e9ff23309f2cf5ab512679885a66c3b733b30bbb6b2ec7a`
- context-package-r4.svg: `44e7926e5197c57b2f9e13ef59e6f65426a0048a50c1f4eac9b2168e4e12a34b`
- budget-space-r4.svg: `77367da17f78167cd430ae7323d29b3f72c94cc93c1b3003facfa3b0ce8a99fc`
- resume-delta-r4.svg: `775c6ac50876bd69bb45ba8f35a1c4fd36543257aaeae81f356008968f9147fc`
- resume-reference-r5.svg: `ee236f77f2063eaf9ac3632fb28dd2b0afebbb598bef1f0987133cf53aaeacc9`

## Inline icon and editorial regression

10 marks across P3/P4 on first actor and dialogue comparisons, not every repetition; text remains visible, icon alt empty, no click action. Local SVG assets and tiny scoped CSS, main/dev rewrite already supported by public-assets transform. [Provenance](../../figure-design/zae-vis/tool-icon-provenance.md). New check-site guards explicit seven figure paths/captions and inline marks/base paths/asset existence/placement. JS syntax check passed; full build and actual inline mobile/dark render pending. Updated write/review skills and common narrative-depth/visual-style guidance to capture owner-valued R5 decision reasoning and post-expansion figure re-audit, without forcing arbitrary counts, length or assets. No figure engine, viewer or main change; only common scoped CSS for optional tool marks and regression list. Older articles untouched. REVIEW, not independent acceptance.

## Build correction
Run #335 completed Astro preview compilation but failed the newly added inline icon assertion. Raw HTML image attribute/base handling was not established; changed icons inside the same inline spans to standard Markdown image nodes with an empty alt, which are supported by the existing image URL rewriting. Empty alt plus neighboring text is the accessible label; CSS fixes the image size. Retained all assertion coverage for rendered base, asset existence, empty alt, visible name and grouping, and added diagnostics. Rebuild pending. Standalone HAST base/group transform tested successfully for / and /dev/; this does not prove raw HTML processing.
