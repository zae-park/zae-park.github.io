# Figure reference index — <article slug>

Copy or adapt to `docs/figure-design/<slug>/README.md` for new design work. Store only public-safe material. Read [reference handoff contract](../../editorial/figure-reference-handoff.md) first. This template is documentation, not an implemented figure or a new release permission.

- Article / issue / draft revision:
- Design owner:
- Reference package commit: record the immutable commit in the handoff task after pushing the package (avoid self-referential SHA).
- Acceptance scope: owner-approved rendered design / delegated design acceptance / pending.
- Acceptance evidence: exact reference shown, approval/decision record; distinguish concept-only approval.
- Shared generator, data, dependency versions and reproduction commands (if applicable):

| Stable Figure ID | Reader question | Type | Reference render | Portable source/original asset | Status |
|---|---|---|---|---|---|
| <id> | <question> | <static/interactive/...> | path@revision | path@revision | PENDING |

## Per-figure note — <id>

- Claim/paragraph, caption and alt intent:
- Concrete input data, equations, assumptions, expected invariants (and source/rights):
- Reference render: actual visible capture or static SVG, width/height, theme; additional mobile/state examples as needed.
- Source: actual SVG/generator or original raster, optionally standalone local interactive prototype plus static fallback; link immutable revision, SHA-256, commands and requirements. If unavailable, describe limitation and keep PENDING until verified replacement accepted.
- Layout and visual encoding: axes/scales, marks, label hierarchy, legend necessity, wiring/shape, coordinate mapping, composition, annotation clearances. Identify which details must remain inline-readable and which may use zoom.
- Interactive only: state variables with initial/range/step, controls and update targets, default and endpoint expected outputs, reset and keyboard/touch, static fallback, adapter and scope.
- Implementation path: REUSE / ADAPT / REQUEST DESIGN CHANGE; allowed local adjustments; material changes need a new reference decision.
- Acceptance and reproduction evidence: actual source render and reviewed design status, tests of numeric and structural correctness, expected comparison at 720/350/320px or actual widths.
- Result (implementation/review stage): actual output paths/hashes, same-width reference vs actual captures in both themes, interaction comparisons, differences and justification, reviewer PASS/FAIL/PENDING; public DEV CI and deployment separately.

No need to duplicate shared assets. Do not use placeholders as evidence of readiness.
