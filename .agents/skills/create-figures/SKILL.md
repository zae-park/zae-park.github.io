---
name: create-figures
description: create figures stage for evidence-grounded technical blog articles.
---

# create-figures

Read visual-style. Each figure answers a reader question using the same concrete scenario and values as prose. Prefer annotated data, actual screenshots, computed outputs or meaningful sequence diagrams over generic boxes. Retain executable generators and input/output for computed visuals. Label reference versus actual implementation. Check arrows, labels, clipping, contrast, captions, alt text, rights, desktop/mobile render. Mark unavailable checks pending; CI is not visual acceptance.

Follow editorial/article-scope.md and editorial/technical-workflow.md. Owner-confirmed scope and publishing authorization take precedence over generic templates.

Use the explanation-type requirements in editorial/explanation-coverage.md; cover each requested labeling mode and reconcile all example values with prose.

For zae-engine use tools/figures/engine.mjs and core.mjs; regenerate and run validate.mjs. Inspect CI screenshots; automatic geometry checks do not constitute editorial acceptance.

## Session-first visual acceptance
Co-plan figures with prose. Generate in the agent execution environment before pushing; open every changed rendered image at intended desktop/mobile sizes, inspect meaning, labels, connectors and readability, and iterate. Commit the reviewed assets and reproducible generator inputs together. Record asset paths, SHA-256, evidence and review findings. If rendering or viewing is unavailable, mark PENDING and do not publish the affected article. CI screenshots and geometry checks cannot substitute for direct inspection.

## Design-depth and visual relevance gate
After drafting the central argument, create a figure-to-claim ledger: exact paragraph, reader difficulty, intended inference, source evidence, visual encoding and caption. Remove or replace figures that merely repeat prose or illustrate generic background. Prefer before/after structures, actual contracts and architecture, aligned comparisons and annotated outputs. A reader must be able to infer the intended relationship from the image and caption without reading generator code. Review semantics before geometry; do not expand infrastructure merely to retain existing figures.
