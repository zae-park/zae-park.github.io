# Reference-first Figure handoff

The design shown to the owner must survive implementation. A good written specification is not a substitute for the actual visual. This contract applies to new Figures and materially redesigned Figures across all series, not retroactively to accepted assets. It concerns editorial design and implementation, not production approval or external submission schema.

## 1. Make the reference portable in the design session

Follow [figure-construction.md](figure-construction.md) and [visual-style.md](visual-style.md). Before marking implementation READY, the design owner creates a portable reference of each figure selected for the article.

- Static: prefer an actual self-contained SVG or the executable generator and inputs that render it. Show its render to the owner, store the same SVG and capture at a stated display width, and use that asset/generator in the blog when compatible. An illustration or real UI screenshot may use the approved PNG and the original source/provenance instead; do not invent a vector reconstruction.
- Interactive: provide a portable static default SVG, executable local HTML/JS or a renderer-independent computation module, data/parameter contract, and representative renders for default and meaningful alternate states (including boundaries when useful). Keep computation and display mapping consistent across the prototype and blog adapter. Test the prototype's controls and static fallback. No external CDN, network calls, untrusted code, or arbitrary per-post script injection in the blog. Standalone HTML/JS prototypes remain under docs, not in the published site; integrate through existing trusted opt-in mechanisms.
- Chat-only visualization: a screenshot records appearance but may not contain the underlying geometry, formulas, or event logic. Do not assume a rendered chat element or private conversation is available to Codex. Recreate the design as a portable source in the design session, verify its rendering against what was shown, and register it. If source conversion is unavailable, explicitly label the capture-only limitation, document geometry/encoding and data, and obtain acceptance of the replacement reference before implementation. Do not silently make a different visual or label an unseen reconstruction as the approved chat design.
- If direct rendering or necessary assets are unavailable, leave the affected figure's reference PENDING. Continue prose/design work where possible; do not declare that figure ready for implementation. Omit a figure only for an editorial reason, not to evade a missing reference.

## 2. Record an immutable reference package

Use existing article-scoped directories under `docs/figure-design/<slug>/`. Add one article-level index and per-figure reference records (see [template](../docs/figure-design/REFERENCE-TEMPLATE.md)). Use stable figure IDs independent of numbering. Each references:
- approved or delegated reference revision and acceptance evidence, design owner, article paragraph/claim, fig ID and design status;
- actual reference render(s), portable source or genuine original asset, data/equations/assumptions, exact caption/alt intent and display dimensions;
- rendering command or exact existing input/output transform, dependencies and relevant asset SHA-256; for interaction also the fixed axes/observations, changing values, initial/default, bounds/step, expected states, controls and fallback;
- immutable Git commit containing reference assets, or immutable versioned link with verified access and rights. A branch-only URL, chat message link, and prose-only description are insufficient as the sole reference. Do not commit private chat content, secrets, personal data or unlicensed assets.

The index may share a generator or data file across figures. Do not duplicate unchanged assets merely to satisfy filenames. File names and format beyond the needed contents are flexible. Record acceptance separately from artifact creation: an owner-approved concept is not necessarily approval of its actual render. If the owner explicitly approved the displayed design, record that fact and identify the matching artifact; otherwise use delegated design acceptance only within the owner's established scope, or mark PENDING for owner decision when the design materially changes. Design acceptance is not permission to publish.

Use ordinary Markdown as the contract; no new schema/runtime dependency required. The handoff task points to the reference index and immutable commit. Do not mark a new figure implementation task READY until required references are available and accepted. No implicit worker launch. An earlier queued issue must pass this gate before activation. Old accepted figures remain valid without backfilling packages.

## 3. Implement source-first, not description-first

Codex reads the exact reference package and verifies it resolves before implementing. Select and record one path for each figure:
- REUSE: use the accepted source/output directly, preserve geometry, semantics and styles, validate integration.
- ADAPT: port to existing primitives or scoped local adapter only for compatibility, responsive layout, accessible interactions, font fallback, marker/endpoint/clearance and other local rendering corrections. Preserve approved mark types, panel/reading order, data, formula, relationships, meaningful colors, hierarchy, proportions and labels. In interactive charts keep static default and computations consistent.
- REQUEST DESIGN CHANGE: if source cannot run, a figure cannot remain readable, or a material change of composition/mark/meaning/interaction is necessary, record the blocker and proposed revised visual with side-by-side evidence. Obtain design-owner acceptance and register a new reference revision before implementation. No generic flowchart substitute, unexplained style rewrite, or change made to satisfy a test alone.

Existing common Figure engine and viewer remain the defaults when useful, not a requirement to convert all figures into diagrams. Shared engine/theme changes must be explicitly scoped, independently justified and tested; never alter global styles merely to fit a reference. Apply the normal security, public-data and asset rules; only trusted repository code can be integrated. Do not run untrusted supplied reference code automatically.

## 4. Review actual fidelity, not only CI

For each figure retain original reference revision and generated outputs; compare accepted reference against actual output at the same rendered widths (720/350/320px or documented actual widths), light/dark and enlarged view. For interactive figures capture comparable default and representative parameter states with identical values, then verify numerical/structural invariants, keyboard/touch/reset and no-JS fallback. Record per-figure side-by-side evidence, asset hashes, implementation path, intentional deviations and reasons, and inspect actual article with caption/alt and zoom. Pixel diffs are supportive only: they cannot replace judgment of semantic equivalence, typography or reader inference and need not be zero when local integration differences are expected.

Do not accept a figure whose visual type, reference or meaning materially differs without re-acceptance, or whose reference is missing. Missing renders/interaction checks remain PENDING, not PASS. Separate local visual acceptance from public DEV deployment confirmation. Core tests and CI do not independently prove visual fidelity. The reviewer records findings; only the existing review protocol permits DONE and only the owner's existing release approval permits main promotion.

## Existing example (not a retroactive reference package)

The introduction's [design note](../docs/handoff/reviews/ib/plan.md), [generator](../tools/figures/inductive-bias/generate.mjs), [static assets](../source/diagrams/inductive-bias/) and [interactive evidence](../docs/handoff/reviews/ib/interactive/README.md) illustrate useful source and evidence organization. They are not newly registered as exact copies of prior chat renders. Use the new template for future designs.
