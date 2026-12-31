# Figure construction recipes

Use the recipe that answers the reader's question, not the one that makes rendering easiest. These are reusable construction methods, not fixed templates or a quota. Combine or omit types when appropriate. Apply editorial/visual-style.md, approved reference and evidence requirements first.

## Per-figure construction note (required before drawing)
For every new or materially redesigned figure, describe enough detail for another agent to reproduce it without guessing:
1. Exact claim, adjacent paragraph, intended inference and what must be understood inline.
2. Public evidence or explicitly synthetic input: values, units, dimensions, equations, model assumptions and invariants.
3. Chosen visual type and why it beats prose, table or generic flowchart.
4. Composition: panel order, coordinate/scale mapping, rows/columns, alignment, reserved annotation lanes, target widths and hierarchy.
5. Encoding: every visible mark, color, line, connector, mask, axis, legend, label and its meaning; omit redundant keys. State what is quantitative and what is schematic.
6. Drawing steps: derive data first, place geometry, add marks/lines, add labels last, select actual existing helper or scoped generator, source/output paths and reproducible commands. Record any manual geometry and why.
7. If interactive: parameter range, default, step, invariant, update targets, keyboard/reset, static fallback and zoom target.
8. Acceptance: expected numerical/structural checks, likely misreading, desktop/mobile light/dark inline and zoom evidence and caption/alt. Note revisions and deviations from the approved design. Exact values go in the article-specific note, not global defaults.

## A. Scientific function plot and interactive explanation
Use for a mathematical relationship, changing parameter or comparison of predictions.
- Define domain/range, units, formula and observed samples. Calculate sample coordinates and test boundary/extreme cases first. Keep the same axis scales across comparisons; use adequate curve sampling and clip to the intended plot domain. Draw grid/axes, domain highlights, curves, distinct observed markers, then direct labels/necessary series legend and annotations. Never join unrelated samples.
- For a parameter slider, keep the axis and invariant observations fixed when comparison requires it. Derive the updated curve, markers, readout and accessible text from the same function and state. The exact initial frame must also be the static SVG; continue to show the caption, alt and original/zoom access if JS is unavailable. Use existing opt-in local adapter registration, not article-injected script or a global interactive dependency. Reuse the static renderer or a narrow adapter; no new shared engine merely for one plot.
- Check key values, crossings, extrema, reset, keyboard/touch, no-JS fallback, both bases and themes, and actual zoom access. Mark illustrative math as such rather than measured results.

## B. Compact analytical comparison / small multiples
Use for alternative candidates, ablations or before/after where several independent criteria matter.
- One row per candidate or one column per condition, with common alignment and fixed numerical scales. Place comparable compact plots beside the concrete output, eligibility and score. Use zero-based proportional bars where applicable; label exact values and units. Separate restrictions (allowed/not allowed) from preference/ranking. State the candidate set and whether the result is local, global or illustrative.
- Derive all numbers and bar extents from one data table, align peer labels, use regular-weight body labels and limited emphasis. Use Markdown table instead if charts add no spatial inference. Check ties, missing values and precision; avoid oversized headings and redundant footer/legend. Verify responsive text sizes rather than only SVG attributes.

## C. Model architecture / neural network connectivity
Use for layers, receptive fields, tensor transforms and parameter sharing, not generic boxes listing model names.
- Start with actual input/output shapes, channels, kernel, stride, padding, dilation, bias and omitted operations. Derive output dimensions and enumerate valid edges/indices, then deduplicate parameter IDs separately from counting connections. In a layer comparison keep identical node positions and scales where possible. Use consistent input/output order and clear layer labels; draw edges behind nodes. Repeated colors or line styles represent identical parameter IDs only where sharing is the point; unshared connections need not each get a color. Crossings without nodes are not joins.
- For wider architectures use existing tensor/feature-map helpers when useful; display shape changes on the corresponding operation, actual kernel/neighborhood on a small grid, and skip/branch edges only where present. Show the difference between logical depth, physical tensor axes and execution order. Do not imply trainable parameters omitted from the count. Validate shapes, receptive field and counts from the index mapping, and inspect labels/edges.
 
## D. Signal, image or mask transformation
Use for translation/rotation, segmentation, denoising, invariance/equivariance or aligned input-output examples.
- Define a single source signal/image and transformation with explicit valid-domain, sampling and boundary assumptions. Compute transformed input and corresponding labels from the same mapping. Keep time/space scale and amplitude/color scale fixed where comparison calls for them. Align input and target rows by the same coordinate mapping, with a distinct mask strip and direct event/location annotation.
- For sample-level targets, align mask indices exactly to signal; for global classification put one class label in a separate row. For restoration compare corrupted/clean/reconstructed signals only if the stated data exists; label synthetic corruption. Do not treat a desired target as an observed model prediction. Reserve annotation lanes above highlights and ensure actual glyph ink clears panel boundaries and traces. Verify transform displacement, masks, label behavior, and boundary cases.

## E. Decision boundaries and geometric relationships
Use for a geometric margin, embedding neighborhood or regions in a feature space.
- Use equal aspect ratio when distance/angle matters; fix axes, bounds and sample positions in comparative panels. Calculate boundary, normal direction, closest point/projection and distances before drawing. Explicitly distinguish known labels, query points and predictions (shape as well as color). Draw class points, boundaries and parallel margin lines, then the distance segment with a readable label. Distinguish schematic plots from quantitatively accurate geometry.
- Independently calculate scores, classifications, perpendicularity and the margin; a distance marker is not an arbitrary horizontal arrow. Show the units or explain in caption. Never assign a query point a true label without evidence.

## F. Experimental design / data distribution comparison
Use for train/validation/test, ID/OOD, ablations and controlled comparisons.
- Identify sampling distributions, independent data splits, random seed/replicate policy, changed factor and controlled factors. Represent ranges with the same axis/domain; distinguish example instances from the complete sampling support. Show training data flowing to a fitted model once, then branching with the same fixed model/weights to independent evaluation sets. No arrows implying test-data feedback unless explicitly part of the design.
- Put model and dataset counts, planned metrics and conditions near the relevant process. Distinguish plan, simulated example and measured result; never draw fictional performance. Verify no accidental leakage, identical controls where claimed, and multiplicative training/evaluation counts.

## G. Software architecture, code flow, sequence, records and evidence
- Choose a graph only for actual relationships, a sequence or timeline for ordered events, a state diagram for transitions/guards, a tensor/matrix view for shape/index relations, aligned records/screenshots for concrete UI or data examples. Preserve full source contracts in linked evidence when the article figure must simplify.
- For a graph enumerate source, destination, edge meaning and direction before layout. Choose levels or containment for ownership, separate ports for distinct paths and a common join only for actual merges. Route straight where possible. For code values use bare monospace (not chips by default); put outputs before consumers and distinguish mutually exclusive paths from simultaneous inputs. Trace arrows including marker footprints and skips.
- For sequences align actors, ordered events and explicit alternatives; for state transitions identify actor and guard. For record/visual evidence show the actual changed fields next to the baseline, redact private data and label simulated scenarios. For screenshots use verified actual UI only when the interface is the subject; for illustrative imagery avoid implying it is measured evidence.

## Worked references (optional, not templates)
The Inductive Bias introduction uses six complementary methods, with its exact article-specific [generator](../tools/figures/inductive-bias/generate.mjs) and [design note](../docs/handoff/reviews/ib/plan.md). F1: function/slider, F2: candidate small multiples and norm bars, F3: explicit layer connectivity and independent weight counts, F4: shift of a signal and mask with invariant classification, F5: boundaries and perpendicular margin, F6: same-axis sampling ranges and fixed-model evaluation. Consult [R9 clearance evidence](../docs/handoff/reviews/ib/r9/README.md) for text-to-mark inspection. Reuse the approach, not article-specific expressions, labels, counts or layouts.

## Portable reference gate
Before handing off a new or materially redesigned figure, follow [figure-reference-handoff.md](figure-reference-handoff.md). Produce the actual visual reference and reusable source in the design session, not only a description or chat link. Use the reference package and template for acceptance, implementation and side-by-side review.
