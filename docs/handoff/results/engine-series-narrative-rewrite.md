# Engine series narrative rewrite — author self-review

- Article implementation: `d01aba613c277ba3c779ec24502b1f555823c5a0`; parent `54182da3aad8c0213e24d7b07fc81bd07c90ce6f`.
- Original expansion baseline: `d022afb8c6206d9a72789fc272d89b29e9b6f964`.
- Source implementation pinned to zae-engine `f79eb3c6721cd78b454d74b5ee738dfe43780553`; previously recorded experiments pinned at blog `f09c89d73619da8c441077ff85d2a3970a96a372`. No new runtime measurements.
- Scope: seven existing drafts; no published posts, main, figures, generator, theme, viewer or deployment changes. Added iterative completion rule to editorial/narrative-depth.md.

## Prose length

Count non-whitespace characters after removing front matter, standalone headings, fenced code, display equations, Markdown tables, standalone references, image markers and captions. Inline identifiers and math remain. Ratios are against the original baseline, not against the already expanded parent. Longer articles exceed the initial 2–3× target because the underlying source behavior and end-to-end examples required explanation; text was not added solely to reach a quota.

| Draft | Original | Previous | Revised | Ratio | Figures retained |
|---|---:|---:|---:|---:|---:|
| zae-engine-autoencoder | 1439 | 2956 | 5075 | 3.53× | 3 |
| zae-engine-bijective-metrics | 1305 | 3106 | 5961 | 4.57× | 4 |
| zae-engine-dimension-converter | 1909 | 3166 | 4659 | 2.44× | 4 |
| zae-engine-model-builder | 2240 | 3878 | 4987 | 2.23× | 3 |
| zae-engine-preprocessing | 1202 | 4241 | 5712 | 4.75× | 3 |
| zae-engine-trainer-addons | 2114 | 3653 | 5640 | 2.67× | 3 |
| zae-engine-trainer | 2006 | 3728 | 4872 | 2.43× | 2 |

## Review of central mechanisms and figure relevance

Author self-review; not independent acceptance. Read each article and pinned source bodies. Reworked existing paragraphs, checked narration from the opening through the final substantive paragraph, and reread/refined endings and neighboring transitions. The following records describe source-level relevance, not rendered visual acceptance.

| Article | Explanation / evidence trace | Source inspected | Retained figures / role | Author source-level finding |
|---|---|---|---|---|
| Preprocessing | Defines sample per task, alternatives to reader/transform/collator boundary, actual 2500-point filter and window trace, overlapping 500→52 index, 260 valid tail points, ordering and dtype/squeeze/stack semantics, recovery of original record | data/collate/core.py, modules.py | branches: task contract; ecg: six windows; batch: record/window/time axes | PASS narrative / figure mapping; rendering PENDING |
| CNN | Independent repetition and expansion, block vs builder responsibility, first/remaining stage input and shortcut, actual stage shape and parameter counts, placement and optimizer ownership | models/builds/cnn.py; retained pinned resblock/foundations/attention links and recorded CPU evidence | stages: depth vs widths; blocks: path topology; injection: same object and added module | PASS narrative / figure mapping; rendering PENDING |
| AutoEncoder | Reusing CNN assembly without stem, alternative direct return/body traversal vs hooks, 128→64 first upsample and 128-channel concatenation, sigmoid range, Gaussian sampling and conditional input/return, skip bypass limit | models/builds/autoencoder.py, nn_night/blocks/unet_block.py | encoder: stem replacement; skip: spatial/channel flow; latent: distribution→sample→reshape | PASS narrative / figure mapping; rendering PENDING |
| DimConverter | Duplicate class/factory/replacement alternatives, path-based child replacement, full gate shape vs silent axis bug, converted U-net and tuple/weight/physical-axis limits | models/converter/dim_converter.py; existing pinned SE code and experiment | se-tree: path correspondence; gates: channel computation and reused input; mean: semantic counterexample; transfer: 2D/1D topology | PASS narrative / figure mapping; rendering PENDING |
| Trainer | Direct loops vs loss/forward abstractions, full step dict and differentiability, actual 2→0.6 update and detach counterexample, test mode and 32+1 aggregation, when run_batch must be redefined | trainer/_trainer.py and pinned experiment | trainer-hierarchy: run/epoch/batch; trainer: task-dependent calls and common update | PASS narrative / figure mapping; rendering PENDING |
| Add-ons | Constructor switches/composition/callbacks/static inheritance vs dynamic apply, MRO, state file restore and non-atomic limit, scalar logger, FP16 and missing clipping/bf16 claim limits, scheduler cumulative lengths and call units | trainer/addons/core.py, state_manager.py, web_logger.py, mix_precision.py; schedulers/core.py; trainer/_trainer.py | addons: dispatch; precision-mixer: changed update sequence; schedule: conceptual policy | PASS narrative / figure mapping; rendering PENDING |
| Metrics | Identical point metrics vs event structure; raw vs sanitized inclusive runs and merge rules; standard vs pinned asymmetric giou with explicit hand-computed counterexample; strict threshold and local vs global selection; directional matrices and detection vs classification denominator | metrics/bijective.py, metrics/iou.py, operation/run_length.py | accuracy: 84% equal; giou: standard math only; matching: conceptual sets; detection: denominators | PASS narrative / figure mapping; rendering PENDING |

## Checks

- Seven front matter blocks identical; same ordered 22 image paths and original reference URLs preserved; code fences and display-math delimiters balanced; duplicate exact substantive paragraphs checked; original image SVG sources retrieved and labels compared against adjacent prose.
- Local repository checkout unavailable: `git ls-remote https://github.com/zae-park/zae-park.github.io.git refs/heads/dev` failed SSL certificate verification in the available environment. No TLS verification bypass attempted. npm install/build:preview/BLOG_PREVIEW=1 npm run check not executed locally.
- Independent editorial review, integrated desktop/mobile direct render and zoom checks, and final Actions status pending. No automatic agent launched, no release approval inferred. Existing previous visual review records retained.
- Regression rule: completeness is not one editing pass; reread all sections in order and fix transitions, duplicated explanations, unsupported jumps and abrupt/boilerplate endings before marking editorial acceptance.
