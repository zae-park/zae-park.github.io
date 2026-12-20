---
name: create-figures
description: create figures stage for evidence-grounded technical blog articles.
---

# create-figures

Read visual-style. Each figure answers a reader question using the same concrete scenario and values as prose. Prefer annotated data, actual screenshots, computed outputs or meaningful sequence diagrams over generic boxes. Retain executable generators and input/output for computed visuals. Label reference versus actual implementation. Check arrows, labels, clipping, contrast, captions, alt text, rights, desktop/mobile render. Mark unavailable checks pending; CI is not visual acceptance.

Follow editorial/article-scope.md and editorial/technical-workflow.md. Owner-confirmed scope and publishing authorization take precedence over generic templates.

Use the explanation-type requirements in editorial/explanation-coverage.md; cover each requested labeling mode and reconcile all example values with prose.

For zae-engine use tools/figures/engine.mjs and core.mjs; regenerate and run validate.mjs. Inspect CI screenshots; automatic geometry checks do not constitute editorial acceptance.
