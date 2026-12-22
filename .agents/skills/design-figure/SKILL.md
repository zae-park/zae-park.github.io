---
name: design-figure
description: Plan the visual argument, encoding, layout and routes of a blog figure before create-figures.
---

# design-figure

Read the draft, its evidence and caption, editorial/visual-style.md and experiments/figure-lab/plan-B.mjs. Inspect the relevant A and B renders in experiments/figure-lab/evidence alongside reviews.mjs. Follow write-post's design argument. Before drawing, leave a short Markdown note per figure with the submission or review materials. Omit a figure that adds no inference. See docs/figure-design/trainer/README.md for examples.

- **Claim** — identify the paragraph, evidence, real or illustrative inputs and the one relation a reader should recover from the picture.
- **Encoding** — choose a visual type. Map quantities, states, operations and invariants to marks. State what is schematic and what is proportional. Record the expected output or counterexample.
- **Placement** — choose reading direction, shared axes, corresponding rows or columns, gaps and a hierarchy of labels and colors. Include target desktop and mobile widths.
- **Connections** — name source, destination, direction, ports and meaning for each relationship or repeated pattern. Identify alternatives, real joins, branches and skipped nodes. Use “none” for unrelated observations.
- **Implementation** — name existing helpers, any manual parts and why. Supply an alt/caption intention and a concrete misreading to test. Hand the note to create-figures.

Default to B's deliberate pre-layout, not a fixed template. At 480 units B uses 19-unit Arial/Noto Sans labels with 400/700 weights. Check the smallest effective text, fallback and contrast at delivery size. Use position and labels as well as color. Keep A's high-level renderers when they make the intended relationship easier to read.

Use architecture.featureMap or stageArchitecture for maps, Figure.tensor for stacks, matrix or numericMatrix for neighborhoods, channelVector for normalized gates, scientificPlot for ordered observations, and layeredLayout or Scene for graphs. Never substitute a list of text boxes for a spatial or quantitative relationship. Check depth caps and compressed scales. Do not connect independent samples into a line. Use alignBoxes or layoutColumn for common centers and baselines, including depth offsets. Plan direct center-face ports first, separate ports for independent arrivals, and obstacle-aware routes only where needed. Budget space for the whole arrowhead. Keep the note concise. No schema, DSL or new renderer is required.
