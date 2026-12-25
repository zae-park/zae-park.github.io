# Phase 3/4 editorial and visual review (2026-12-25)

Baseline afb15bff1e63979cefcd72e76be59c02a0e01c2c. Owner requested less implementation-detail-heavy prose and a varied visual language. Scope: Phase 3 and 4, preserve previous graphics as linked technical references, no shared changes. P3 reader question: how do two different AI tools see the same knowledge while keeping separate permissions? P4: how does the next AI know what is currently actionable instead of trusting old chat summaries? Keep protocol, permission, revision and budget guarantees; move literal keys, method names, platform versions, internal state-machine mechanics, error codes, byte serialization and detailed tests into notes. No claim of automatic LLM integration.

## Figure plan before drawing

| Figure | Reader question / visual type | Mapping, placement and test |
| --- | --- | --- |
| P3 F1 | How can the tools see the same record but ask for different revisions? Annotated record excerpt, not a UI screenshot. | Hypothetical accuracy 90% rev1 / 92% rev2, one shared knowledge ID. Side-by-side excerpts aligned, terminal vs MCP, explicitly current vs history. Footnote links prior complete transport diagram. No arrows; reader should not infer two stores or that latest overwrites history. |
| P3 F2 | What was saved even when the response was lost? Annotated receipt and aligned alternatives. | One exact synthetic request K/P persisted as one pending proposal/receipt, client response absent. Same K/P, K/P′, revoked permissions separate rows. No arrow; actual stored count example not a measured benchmark. Prior sequence linked. |
| P4 F1 | Which text is authoritative? Existing comparison of historical checkpoint and current task. | Keep information and layout; source is a synthetic exit test. Increase 18-unit sublabels to 19 after the 320px check. |
| P4 F2 | Which evidence fits the budget? Existing quantitative dot plot. | Preserve numeric values, enlarge axis and outcome labels, inset right endpoint, remove implementation error code from artwork (retain in footnote). Scale remains zoomed and linear. |
| P4 F3 | What changed after another agent acted? Side-by-side annotated task excerpts / diff. | Hypothetical revision 8 vs 9; test state and next action aligned, changed values highlighted. No flow arrows. Below, three independent results (unchanged, changed/review, failed/blocked); confirm doesn't grant authority. Prior state diagram linked. |

Render 720/350/320 px; serif not needed; Noto Sans CJK KR and DejaVu Sans Mono; primary labels >= 19 viewBox units at 520 units; 320px approx 11.7 CSS px. Clear alignment and no code chips. 

## Findings and corrections

- Phase 3 was overly specific about command names, JSON fields, strict validation rules, client versions and platform checks. Phase 4 additionally exposed request schema, SQLite/access implementation, byte serialization, state-machine functions and 300-second timing. Revised complete prose from 7055 to 5480 and 9756 to 7303 Markdown characters respectively, retaining concrete examples, decision tradeoffs, permission/approval/replay and current vs history/mandatory vs optional/read-only limitations. Source contracts and detailed verification remain linked in numbered footnotes. No new operational claim or actual model automation claim.
- Original F1/F2 of P3 and F3 of P4 opened at 720/350/320 px: no visible direct arrow/text intersection or clipping found. P3 F1's mobile transport labels and P4 F3's small state notes were near 11 px. P4 F2's final axis label was close to right edge. The visual weakness was mainly generic component/state flow; 3 of these 5 were arrow/flow based. Prior technical graphics remain reachable via footnotes. P4 F1 retained comparison, 18→19 type; F2 retained dot plot and increased axis/sublabel sizing, added right margin.
- New posters depict synthetic record excerpts, receipt comparison, numerical dot plot, and revision delta rather than repeated flowchart boxes. None is a screenshot of a real UI; no new P3/P4 actual screenshot was available in the inspected source commit. Explanatory cards are aligned on the same row/baseline. Main drawings contain no directed connectors; dotted line is a numerical threshold, not an arrow. Five inline Figures retained.
- All five final assets were rasterized with Inkscape at 720/350/320 px and opened at each size, with re-render of F1 after clarification of symmetric CLI/MCP capability. Measured Inkscape text bounds for four redesigned SVGs: zero intersecting text bounds or out-of-canvas text, min 11.69px at 320 for 19-unit labels. P4 F1 also queried after enlarging small sublabels; no clipping or interference observed. The source SVGs are the reproducible drawing inputs. Local Chromium executable missing; integrated live page and viewer checks still PENDING, no independent visual PASS claimed. 
- Source checks: Figure numbers and four footnotes per article retained, dates/routes and draft/public locations unchanged. Added project-specific exact inline sequence, attached caption, and linked previous technical-reference checks to existing site check; node syntax passed. DEV build pending; main not promoted, shared engine, theme, viewer and skills unchanged.

| Asset | SHA-256 |
| --- | --- |
| context-diff-r3.svg | `56c545f1f8e73200d11730a7c1456545c697fb057e7c18ae494ed55040b90495` |
| current-vs-history-r3.svg | `5f277bf8dc79df5660c98f33b38c99f578f8153391287d84134f0dd5c5f7c381` |
| knowledge-views-r3.svg | `62b21b9c3905ecdc2a9a40a46d14e24cdef8a0701c09f4a444c8615b3647ab60` |
| package-budget-r3.svg | `8dea2effc9e9f764a299cb14359140643180d6f0acff101b8f70b4271429ab0d` |
| receipt-comparison-r3.svg | `e7335c6690e900f50c0f21d450dbba3dce93be53b7b6ede923e09b87bbab9721` |
