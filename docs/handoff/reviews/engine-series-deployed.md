# Deployed DEV review — partial acceptance / gate not passed

- Reviewed deployed head: `91549efd81b7f8077126524f988e7626ef937ed2`; article implementation `d01aba613c277ba3c779ec24502b1f555823c5a0`.
- Review date: 2026-12-25 (KST). Additional self-review by the original editorial assistant, not independent acceptance.
- Actions [run #321](https://github.com/zae-park/zae-park.github.io/actions/runs/51121591200) completed SUCCESS. Build dev, production artifact verification, assembly, Pages deploy and preview status succeeded. Build log explicitly reports "Pinned upstream runtime comparison passed" and "Static checks passed"; runtime installation step was skipped because cache was restored, not the runtime comparison itself.
- Opened all seven actual public DEV routes in desktop browser (1363×936); 22/22 article images loaded at 720 CSS px with captions, no root horizontal overflow detected, rendered math observed on AutoEncoder, Trainer and Metrics without raw display-math delimiters. Series ordering 1–7 correct. Representative preprocessing Figure 2 opened, zoomed 100→150%, closed and returned to the article. This is not complete pixel-by-pixel visual acceptance.

## Editorial findings
| Article | Deployed prose assessment | Follow-up |
|---|---|---|
| Preprocessing | ECG task distinctions, window boundaries and batch contract resolve original question | Optional brief bridge from data contract to model design |
| CNN | Stage expansion and SE ownership/optimizer implications explain why construction boundaries matter | Ending naturally leads to encoder reuse |
| AutoEncoder | Decoder channel arithmetic and latent/skip tradeoffs connect mechanisms to reconstruction/generation | Optional transition to changing input domain |
| Dimension converter | Module replacement, axis semantics and physical sampling constraints explain why conversion alone is insufficient | Optional transition to training a converted model |
| Trainer | Concrete differentiability and weighted-aggregation counterexamples support the abstraction boundary | Ending leads naturally to add-ons |
| Add-ons | Extension points and scheduler semantics explain what can change without changing the research step | Ending leads naturally to metric choice |
| Metrics | Pointwise vs event matching, detection and classification denominators resolve original scenario and series premise | No additional closing section needed |

Substantive endings were read on all seven pages, including CNN before footnotes. No obvious abrupt within-article ending flagged in this pass; optional inter-article bridges should not create boilerplate. Prior source-level review and prose counts remain linked in author result; no fresh independent source audit claimed.

## Mobile visual gate: PENDING
The same CI log reports 17 zae-engine figures below the 11.5 CSS px review prompt at 360 and 390px. At 360px: encoder 8.30, skip/latent 8.89, accuracy 8.30, giou/matching 8.89, detection 9.48, se-tree/gates 8.30, mean 8.89, transfer 7.70, stages/blocks 8.89, injection 8.30, branches/batch 8.30, ecg 9.48. These are warnings, not proof of clipping or illegibility at zoom. Prioritize transfer, encoder, accuracy, se-tree, gates, injection, branches and batch. Review artifact ID 17573562887 (figure-review-51121591200) is available. Inspect integrated mobile at 360/390 widths, inline main relationship and zoomed detail, pinch/pan, keyboard/close/reading position; compare to approved reference. Record exact figure-level results and resolve confirmed defects within project-specific scope. Desktop visual acceptance for all 22 figures also remains pending; no complete human pixel review asserted. Do not regenerate all assets based on numeric warnings alone.

Disposition: REVIEW remains. No changes to articles, figures, shared engine, viewer, theme or main. No worker launched; no release approval inferred.
