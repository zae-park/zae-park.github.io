---
name: design-figure
description: Plan the visual argument, encoding, layout and routes of a blog figure before create-figures.
---

# design-figure

The design owner decides information, density, composition, hierarchy, connections and direction, typography, colors, proportions and mark styles. Use an approved reference and its notes as the source of truth. Record what must be clear inline and which details may require zoom. Resolve conflicting instructions with the owner. Apply the defaults below only where design decisions are delegated. Follow the figure review policy in editorial/visual-style.md.

Read the draft, its evidence and caption, editorial/visual-style.md and experiments/figure-lab/plan-B.mjs. Inspect the relevant A and B renders in experiments/figure-lab/evidence alongside reviews.mjs. Follow write-post's design argument. Before drawing, leave a short Markdown note per figure with the submission or review materials. Omit a figure that adds no inference. See docs/figure-design/trainer/README.md for examples.

- **Claim** — identify the paragraph, evidence, real or illustrative inputs and the one relation a reader should recover from the picture.
- **Encoding** — choose a visual type. Map quantities, states, operations and invariants to marks. State what is schematic and what is proportional. Record the expected output or counterexample.
- **Placement** — choose reading direction, shared axes, corresponding rows or columns, gaps and a hierarchy of labels and colors. Include target desktop and mobile widths.
- **Connections** — name source, destination, direction, ports and meaning for each relationship or repeated pattern. Identify alternatives, real joins, branches and skipped nodes. Use “none” for unrelated observations.
- **Implementation** — name existing helpers, any manual parts and why. Supply an alt/caption intention and a concrete misreading to test. Hand the note to create-figures.

Default to B's deliberate pre-layout, not a fixed template. At 480 units B uses 19-unit Arial/Noto Sans labels with 400/700 weights. Check the smallest effective text, fallback and contrast at delivery size. Use position and labels as well as color. Keep A's high-level renderers when they make the intended relationship easier to read.

Use architecture.featureMap or stageArchitecture for maps, Figure.tensor for stacks, matrix or numericMatrix for neighborhoods, channelVector for normalized gates, scientificPlot for ordered observations, and layeredLayout or Scene for graphs. Never substitute a list of text boxes for a spatial or quantitative relationship. Check depth caps and compressed scales. Do not connect independent samples into a line. Use alignBoxes or layoutColumn for common centers and baselines, including depth offsets. Plan direct center-face ports first, separate ports for independent arrivals, and obstacle-aware routes only where needed. Budget space for the whole arrowhead. Keep the note concise. No schema, DSL or new renderer is required.

## Match marks to meaning
Identify the roles that a reader could confuse. Distinguish static structure (ownership, inheritance, extension) from construction order, execution and value flow. Choose depth, containment, branching, indentation or aligned levels when they make parentage visible. Keep independent traces on their own axes. State the direction and meaning of each connector type.

For code, distinguish inputs and returned values from the operations that consume them. Trace arguments that bypass a call, shared values and separate outputs. Consider monospace for exact identifiers, classes, calls and expressions, with sans-serif for explanations. Use shape, spacing and weight to reinforce meaning without framing every label. Choose these treatments only when useful for the subject.

For code-like flows, default to bare monospace identifiers and syntax-highlighted expressions for arguments, intermediate values and returns. Do not assign chips or shapes to variables by default. Reserve blocks for actual operations. Put the return at the end of its producer and identify the receiver and the specific fields it consumes. Distinguish mutually exclusive producers from simultaneous operands.

## Reader-scale typography and label economy
Specify figure-specific type hierarchy, actual desktop/mobile display widths, ordinary versus emphasized text, and the necessity of each legend. Prefer natural standard technical terms and direct labels to unnecessary Korean translations or separate keys. Do not retain a decorative or redundant legend. Plan compact analytical comparisons with modest typography rather than slide-size text, without compromising mobile readability. Follow editorial/visual-style.md and editorial/writing-style.md, including comma punctuation instead of middle-dot separators.

## Annotation clearance
Allocate explicit annotation lanes and optical margins beside plots, highlights and masks. Plan the text ink and every nearby outline or trace together, including responsive widths. Do not place a panel border through a numeric marker or reserve space only for the text baseline. When an overlapping fill is intentional, specify contrast and keep unrelated strokes clear.

## Reproducible construction plan
Read [editorial/figure-construction.md](../../../editorial/figure-construction.md) before planning. Select the appropriate recipe, then write the per-figure construction note with concrete data, coordinates/scales, drawing order, mark meanings, existing helpers, interaction contract if any, and acceptance checks. The implementer should not need to invent content or geometry. Use the article-specific note for details, not a fixed global template.

## Reference-first design output
Follow [editorial/figure-reference-handoff.md](../../../editorial/figure-reference-handoff.md) and its package template. In the design session create, render and preserve the actual visual shown for acceptance, plus its portable SVG/generator or genuine original raster source. For interactive work preserve a runnable local prototype/computation source, static default, state contract and representative renders. Convert chat-only visuals to a verified portable reference before handoff; do not assume the implementation agent can see them. Record immutable revision, data, source, capture and acceptance status per stable figure ID. A prose-only design is PENDING, not READY for Figure implementation.

## Existing Figure regression gate
For changes to an existing Figure, begin with its last accepted render, paragraph, caption and purpose. Record the retain/restore/revise/replace decision and the existing visual strengths (semantic grouping, icons, actor lanes, time axes, geometry, visual hierarchy, data and reader inference). Compare actual same-width before/after renders, including desktop and mobile. Require a concrete improvement in comprehension or correctness beyond cleanup; preserve existing useful relationships and visual diversity, even if a new design has larger fonts or passes CI. A generic table or repetitive text boxes must not replace a meaningful architecture, timeline, illustration or spatial/data relation. New details should normally go in prose, a native table or linked evidence if replacing the graphic would erase its main question. If no net improvement is evident, retain or restore the accepted asset and make only the necessary narrow correction. A faithful implementation of a regressive design is still editorial FAIL. Reopen owner visual acceptance for material changes; do not treat a passing reference-fidelity or geometry check as proof of improvement.
