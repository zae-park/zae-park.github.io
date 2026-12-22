# Engine series independent review — FAIL (corrections required)
Reviewed implementation b8b24d05e0274d19bb3b6e70cb7e985f7ad02a9c. ChatGPT inspected all 22 SVG source labels and selected path geometry, and independently parsed 66 article-report records. CI success previously confirmed. Actual screenshots could not be decoded through connector; no independent browser pixel inspection or actual font fallback verification. FAIL means corrections and evidence needed, not build failure.
## Typography
All 44 mobile placements warn; desktop has no reported warnings. Existing report values, not new browser measurements. First zoom estimates scale minFontPx by enlargedWidth/width.
|Figure|320px inline CSS px|First zoom estimated px|
|---|---:|---:|
|zae-engine/ecg|6.52|11.00|
|zae-engine/skip|7.70|13.00|
|zae-engine/transfer|7.70|13.00|
|zae-engine/trainer-hierarchy|8.00|13.50|
|zae-engine/addons|8.00|13.50|
|zae-engine/precision-mixer|8.00|13.50|
|zae-engine/encoder|8.30|14.00|
|zae-engine/latent|8.30|14.00|
|zae-engine/accuracy|8.30|14.00|
|zae-engine/se-tree|8.30|14.00|
|zae-engine/gates|8.30|14.00|
|zae-engine/injection|8.30|14.00|
|zae-engine/branches|8.30|14.00|
|zae-engine/batch|8.30|14.00|
|zae-engine/trainer|8.67|14.63|
|zae-engine/giou|8.89|15.00|
|zae-engine/matching|8.89|15.00|
|zae-engine/mean|8.89|15.00|
|zae-engine/stages|8.89|15.00|
|zae-engine/blocks|8.89|15.00|
|zae-engine/schedule|8.89|15.00|
|zae-engine/detection|9.48|16.00|
## Required corrections
- skip.svg: explicitly depict Decoder Block after each concat, with correct input/output channels and upsampling; distinguish hook input from stage output. Keep U-shaped feature maps.
- latent.svg: simplify reading direction and explicitly label fc_mu/fc_logvar and flatten; preserve shapes and reparameterization.
- ecg.svg: prioritize readable axis labels and window starts; reduce redundant ticks, use space efficiently, preserve real data and alignment.
- schedule.svg: clarify policy boundary and conceptual status; do not imply measured continuity.
- matching.svg: label P2 as unmatched in intersection, retain hypothetical graph and caption.
- All 22: inspect actual screenshots at 720/350/320 and first zoom. Prioritize semantic labels below 8 CSS px inline and any below 12 at first zoom; these are review priorities, not universal hard thresholds. Reflow/reduce redundant labels before enlarging fonts. Preserve approved trainer/addons pixel references. Verify actual rendered font families/fallback for Hangul, Greek, superscripts, arrows, math symbols, monospace; check missing glyphs, baseline, clipping, overlap, excessive weight and inconsistent hierarchy. Record actual font evidence (Chromium platform fonts or equivalent), screenshots and per-figure disposition; do not claim Safari/device tests unless run. Check body captions/code/math typography as well. No global font or viewer changes, no arbitrary uniform enlargement. If existing approved references need changes, document separately rather than modifying them.
- Re-run existing generation, geometry, article, math, build, CI; register before/after captures and remaining warnings. Dev only, no upstream or main changes.
## Workflow
Owner explicitly authorizes ChatGPT to register review corrections immediately without asking for approval, within blog dev scope. Codex still must be launched separately. Preserve final publication approval.