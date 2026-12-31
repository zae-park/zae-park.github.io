---
name: review-post
description: review post stage for evidence-grounded technical blog articles.
---

# review-post

Compare the approved reference with the actual inline and enlarged renders. Judge communication, hierarchy, legibility, fidelity and navigation separately from CI. Verify mobile pinch, panning, keyboard access, close and reading position. A mobile label below 11.5 CSS px prompts documented review. Accept it when the main relationship reads inline and details read with accessible zoom. Fail visible overlaps, clipping and wrong connections even when automation misses them. Hold design conflicts for the owner. Apply style preferences only where delegated. Follow the figure review policy in editorial/visual-style.md.

Compare the design-figure note with the rendered figure and adjacent paragraph. Trace each arrow to its actual endpoint, count independent edges and verify true joins, port clearance, axes, baseline and effective font size at both widths. Record any discrepancy even when geometry passes.

Read actual complete article and diff, evidence ledger, owner scope, writing-style, visual-style, quality-rubric. Review independently when another reviewer is available; otherwise explicitly self-review. Check every required feature has purpose, concrete example, mechanism and limitation; verify actual source paths and contracts. Trace example through normal/failure/recovery. Check central equations, figures, captions, references, YAML, routes, public disclosure and series overlap. Reject fabricated history, unsupported claims, missing central explanation, redundant sections and misleading visuals. Record per-article findings with evidence and pending checks; fix blockers before claiming acceptance. Run build/check when available, inspect actual desktop/mobile rendering. Never equate CI or score with quality acceptance.

Follow editorial/article-scope.md and editorial/technical-workflow.md. Owner-confirmed scope and publishing authorization take precedence over generic templates.

Apply the per-row acceptance gate in editorial/explanation-coverage.md; reject missing required examples or visuals, and audit recurring feedback across affected posts.

Treat a shallow TOC, title/body mismatch or missing central mechanism as a structural blocker. Require a whole-article rewrite and complete reread rather than additive patches.

Apply the section necessity and natural endings rule in editorial/explanation-coverage.md: no mandatory closing section or heading without a distinct substantive contribution.

Apply editorial/submission-contract.md: verify source package coverage and readiness; trace each core idea to concrete evidence, examples and article coverage. Do not pass missing central evidence as ready.

## Visual acceptance gate
Require direct inspection of each changed figure and integrated article at desktop/mobile widths before publication. Bind review evidence to exact asset hashes and article revision. Reject missing assets, stale review evidence, or PENDING checks. Review actual visual semantics as well as geometry. CI is a reproducibility and deployment check, not the authoring environment.

## Design-depth and visual relevance gate
Apply a hard editorial gate independent of CI: for each central decision identify baseline, alternatives, boundary, mechanism and tradeoff in actual paragraphs; reject missing links or generic tutorial substitution. Read every figure with its adjacent prose and caption; record what it teaches, whether it answers the intended question, and any ambiguity. Reject ornamental, redundant or misleading figures even if geometry passes. Require a whole-article rewrite for structural failure, not more examples or word count. Record concrete evidence for PASS/FAIL per article and figure; unresolved direct visual inspection remains PENDING.

## Read by role
From the rendered figure, identify each parent and extension independently of execution order. Where applicable, follow construction, dispatch and calls separately. Trace each input through the operations that actually consume it, including bypasses, reused values and returns. Check that visual joins are real and that shape or position still distinguishes roles without color. Verify exact names, baseline alignment, typeface fallback and marker clearance at both widths. Flag an ambiguous role even when all labels fit. Apply these tests only to relationships present in the subject.

Read the code flow at final size. Check that identifiers and return values remain legible without chip outlines, that boxes denote operations, and that any syntax colors reinforce roles without being the sole cue. Verify the returned structure at the producer, which fields each consumer reads, and whether one path or several actually execute.

## Narrative depth and continuity
Read the complete prose without relying on figures or code to supply missing reasoning. Fail specification-like compression, unexplained transitions, generic motivation, unsupported personal history, and central design choices that are merely stated. Check each section's causal continuity, concrete scenario, alternatives, mechanism and interpretation. Compare prose-only length against the owner-requested expansion target; length alone never passes. Reassess figure-to-claim mapping after prose revision; retain unchanged assets when they still teach the intended point. Register actionable corrections directly on dev within delegated scope without waiting for another owner instruction; preserve owner release approval and do not launch workers implicitly.

## Re-review after substantial narrative changes
Do not carry forward an earlier visual PASS merely because an SVG is unchanged. Reread every updated section against each adjacent Figure, caption, input/output values and source; identify newly central claims without a visual or worked example and record a retain/revise/add/omit decision with rationale. Inspect the actual desktop and mobile renders, arrowhead clearance, figure placement and inline/zoom legibility. Inspect changed inline tool marks in light and dark themes at desktop/mobile, confirm text still reads independently, assets resolve under both bases, no unintended wrapping, no figure grouping or duplicated screen-reader labels. Record what was verified and what remains pending. See editorial/narrative-depth.md and editorial/visual-style.md.

## Visual editorial quality and related feedback
Do not interpret a user's example or correction as a literal replacement-only task. Audit the entire affected article and each figure for analogous flaws, especially oversized or excessively bold typography, unnecessary legends, inconsistent technical terms, editorial punctuation, visual relevance and adjacent prose. A minimum-font-size test does not check excessive font size. Evaluate actual desktop scale against the article body and mobile legibility separately, and reject redundant legends or generic visuals even when geometry and numeric tests pass. Verify requested edits and record a per-figure retain/revise rationale with evidence; reopen prior acceptance when owner feedback identifies a missed design issue. Apply editorial/visual-style.md and editorial/writing-style.md. Preserve unchanged assets when justified; no unrelated mass rewrite.

## Text-to-mark clearance and responsive font evidence
Independently inspect every figure for unintended strokes crossing or touching glyphs, including chart/data lines, highlight or panel borders, mask boundaries, axes and connectors. Check actual inline and enlarged captures in both themes, not just text bounding-box collision checks. An unintended visible collision is FAIL; intentional contrasting background fill alone is not. For responsive figures verify effective computed font size at each delivered width and reconcile raw attribute-scan warnings with actual CSS and scale. Record genuine mobile warnings separately from false positives and retain zoom-readability evidence.

## Type-specific correctness
Use [editorial/figure-construction.md](../../../editorial/figure-construction.md) and the article's per-figure note as the check list. Check data, scales, numerical invariants, shape/edge/parameter IDs, mask alignment, geometry, controlled conditions, or actual artifact evidence as applicable. For interactive figures independently test default, bounds, reset, keyboard/touch, static fallback and zoom where feasible; separate live deployment from local evidence. Do not pass a generic diagram in place of the planned visual.

## Reference fidelity gate
Read [editorial/figure-reference-handoff.md](../../../editorial/figure-reference-handoff.md). Independently resolve the accepted reference, source revision and result hashes. Inspect same-width actual vs accepted captures at desktop/mobile, light/dark and enlarged, plus equivalent interactive states where applicable. Check that visual type, geometry/relationships, mark semantics, data, hierarchy and reader inference remain faithful. A generic replacement or unapproved material deviation is FAIL, missing reference or evidence PENDING. Record local compatibility adjustments and rationale. Do not substitute CI or pixel-diff score for visual judgment; public deployment remains a separate acceptance check. Existing accepted figures need not be retroactively repackaged.

## Inline and display mathematics gate
Follow `editorial/writing-style.md` (Mathematics in running text). For posts with math, inspect actual rendered sentences at desktop and narrow 350/320 CSS px viewports, including coordinates, operators, adjacent Korean particles and punctuation, superscripts and subscripts, fractions and matrices where present. Compare inline size with its surrounding prose (shared theme: 0.95em); check baseline and line spacing visually across wrapped lines, ensure short tuples remain readable and longer equations break at meaningful boundaries. No forced global nowrap, cramped scripts, clipped glyphs, or page-level horizontal overflow. Move tall stacked or multi-line notation into display math rather than shrinking it to fit a sentence. Verify display math retains its normal KaTeX size, remains legible, and scrolls locally if wider than the reading column. Record actual viewport measurements and representative visual evidence; keep self-review, CI, and live deployment results distinct.
