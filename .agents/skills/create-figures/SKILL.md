---
name: create-figures
description: create figures stage for evidence-grounded technical blog articles.
---

# create-figures

Reproduce the approved reference. Preserve its typography, density, dimensions, weights, stroke and marker style. Limit implementation adjustments to alignment, endpoints and fine coordinate corrections within the design. Never resize type, compress text, change tracking or redesign to clear a check. Report necessary design changes with the affected widths and captures. Styling suggestions below apply only when delegated. Follow the figure review policy in editorial/visual-style.md.

First follow .agents/skills/design-figure/SKILL.md. Implement the Markdown design note with existing primitives and record deviations. Reuse alignBoxes, layoutColumn, Scene and routing where suitable. Center sequential elements on a common axis, align peer baselines, keep gaps consistent and optically center labels. Check measured text and full tensor bounds.

Trace every directed relation from its named source to its actual destination. Prefer straight center-face connections. Check the full marker footprint, layer order and clearance from labels, shapes and other arrows. Avoid unnecessary bends. Give independent edges distinct ports when center ports collide. Only join paths where the data or control actually merges. Distinguish mutually exclusive paths from simultaneous inputs.

After geometry checks open desktop and mobile renders. Trace the paths again against the implementation, including direction, skips, ordering and return values. Compare revisions at equal displayed widths. Correct and re-render, recording remaining limitations. Keep shared-engine changes minimal and limited to repeated problems existing helpers cannot solve. Report evidence before structural work.

Read visual-style. Each figure answers a reader question using the same concrete scenario and values as prose. Prefer annotated data, actual screenshots, computed outputs or meaningful sequence diagrams over generic boxes. Retain executable generators and input/output for computed visuals. Label reference versus actual implementation. Check arrows, labels, clipping, contrast, captions, alt text, rights, desktop/mobile render. Mark unavailable checks pending; CI is not visual acceptance.

Follow editorial/article-scope.md and editorial/technical-workflow.md. Owner-confirmed scope and publishing authorization take precedence over generic templates.

Use the explanation-type requirements in editorial/explanation-coverage.md; cover each requested labeling mode and reconcile all example values with prose.

For zae-engine use tools/figures/engine.mjs and core.mjs; regenerate and run validate.mjs. Inspect CI screenshots; automatic geometry checks do not constitute editorial acceptance.

## Session-first visual acceptance
Co-plan figures with prose. Generate in the agent execution environment before pushing; open every changed rendered image at intended desktop/mobile sizes, inspect meaning, labels, connectors and readability, and iterate. Commit the reviewed assets and reproducible generator inputs together. Record asset paths, SHA-256, evidence and review findings. If rendering or viewing is unavailable, mark PENDING and do not publish the affected article. CI screenshots and geometry checks cannot substitute for direct inspection.

## Design-depth and visual relevance gate
After drafting the central argument, create a figure-to-claim ledger: exact paragraph, reader difficulty, intended inference, source evidence, visual encoding and caption. Remove or replace figures that merely repeat prose or illustrate generic background. Prefer before/after structures, actual contracts and architecture, aligned comparisons and annotated outputs. A reader must be able to infer the intended relationship from the image and caption without reading generator code. Review semantics before geometry; do not expand infrastructure merely to retain existing figures.

## Preserve semantic distinctions
Implement the note's role mapping consistently. Use depth cues where structure matters and distinct endpoints or line styles where structural links coexist with control or data flow. Keep peer baselines and independent trace columns stable across offsets. Give arguments and results a recognizable treatment distinct from the operations that consume them. Leave ordinary annotations unboxed. If using a code face, measure it with its fallback, preserve full identifiers and check long names at delivery size. Never force indentation or a code font on unrelated material.

When specified by the design, render code tokens with high-contrast syntax colors and monospace type. Keep values and return literals unboxed by default, with ordinary prose in sans-serif. Terminate arrows in the whitespace beside text. Let indentation and punctuation carry structure. Put return values before the consumer boundary. Label alternatives explicitly and avoid a shared junction that implies addition.

## Whole-figure polish
Implement the approved typography and label hierarchy at actual displayed sizes, not merely at SVG intrinsic size. Adjust scope-specific layout and spacing where necessary, not global font defaults. Remove redundant legend space along with the legend; preserve needed visual distinction and exact data. Check all relevant figure text, generator outputs, caption and alt for consistent familiar terms and comma punctuation. After user feedback audit every figure in the affected article for similar issues, even if only one was explicitly named; record retain/revise reasons and review actual before/after renders.

## Inspect text against every visible mark
Check the actual glyph ink against background-panel outlines, plot curves, axes, grid lines, mask boundaries and connectors, including at zoom. A clean text-to-text collision report is not sufficient. Use local coordinate or spacing corrections that preserve the encoded data; regenerate and inspect the result at delivery widths in light and dark. For responsive SVGs measure computed font styles and displayed scale, accounting for media queries rather than relying only on raw font-size attributes. Record and reconcile any disagreement with static checks.

## Type-specific construction
Use [editorial/figure-construction.md](../../../editorial/figure-construction.md) and the article-specific construction note. Derive data and coordinate mapping before drawing, then lay out geometry, marks and annotations. Implement the selected plot, network, mask, geometric, experimental or software-relationship method rather than substituting a generic diagram. For opt-in interactions preserve a static default and accessible fallback, test controls and values, and use existing registered local adapters where appropriate.

## Source-first implementation
Read [editorial/figure-reference-handoff.md](../../../editorial/figure-reference-handoff.md). Resolve the accepted immutable reference and record REUSE, ADAPT or REQUEST DESIGN CHANGE for every new/redesigned figure. Reuse actual portable source wherever compatible; adapt only necessary delivery details without changing visual type, data, composition or meaning. If major changes are needed, register a revised reference and obtain design-owner acceptance, rather than substituting a generic diagram. Compare reference and final renders at equal widths and representative interaction states; preserve existing common engine, theme and zoom unless separately authorized. Do not run untrusted supplied prototype code.
