# Review and remaining work

Verified run 50695442536: production, npm and Chromium caches restored; production build skipped; four unit tests passed; article capture and deployment passed. 100 s vs 111 s baseline (single samples).

This increment: browser SVG text measurement using the same font family as the renderer; measured column layout for add-on inheritance; row wrapping utility and tests; article report includes caption, alt and document width. Alt is required; caption and document overflow are diagnostic pending legacy audit.

Remaining: lockfile generation in a network-enabled environment and review; dependency-aware figure manifest and cache (do not skip checks based only on changed filenames); parallel build and immutable branch snapshot selection; obstacle-aware edge routing; mixed-port routing; text wrapping within nodes; migration of remaining figures; semantic source tests; visual acceptance of actual screenshots. Keep deployment serialized. No claim of editorial approval based on CI alone.

P0 run 50696134634: downloaded artifact 17394268454, inspected all five actual article figure crops at 1440/390. All ten loaded, captions and alt present, no document overflow. Editorial FAIL: mobile labels small, SE bypass crosses shape labels, add-on line crosses text, captions for SE and dimension do not fully match graphic. This increment moves bypass and logging line, adds obstacle routing and conservative hash manifest. New render pending. Lockfile and full migration still pending; no approval implied.

Run 50696563436 passed. Next increment redesigns all five figures at 480 units, adds explicit SE multiply and training steps, registers all figures with Scene, declares Playwright in package.json and exports npm-generated lockfile in CI artifact for review and subsequent commit. New visual and CI verification pending; no editorial approval.

Run 50697534136 passed; actual mobile crops reviewed. SE vertical arrows cross shape labels, add-on logging label intersects line, builder row spacing tight, trainer merge approaches wrong ports. Adjusted these, corrected tensor bounds, added sampled arrow/text intersection gate. Lockfile artifact available but import pending. New CI and visual review pending.

Run 50699650830: all ten actual article crops reviewed at 1440/390; previous line/text collisions resolved, caption mismatches identified and corrected. Added minimum 11.5 CSS px label gate, caption and document overflow gate, directed port routing with explicit text obstacles, manifest v2 fingerprints and approval invalidation. New CI required. Lockfile import still pending; automatic text obstacle measurement and full layout remain future work.

Run 50702229759 passed P0/P1 CI. P2 increment adds reusable multiline wrapping, auto-sized stack and semantic convolution/stage/correlation helpers with unit tests; engine builder and dimension now use calculated values. New CI pending. Full automatic layout, additional renderers, source-linked semantic checks and tracked lockfile remain open.

Run 50702584793 passed. P2 second increment adds numeric matrix/heatmap, signal coordinate mapping, computed convolution example, kernel neighborhood renderer, DAG layered layout and five tests. Trainer uses stack layout; dimension uses neighborhood renderer. New CI pending. DAG layout not yet integrated into production figures; scientific axes, equation renderer, automatic measured text obstacles, source-linked runtime validation and tracked lockfile remain open.

P2 third increment: measured SE label obstacles, layered DAG applied to add-on inheritance, basic scientific axes and fraction renderer with tests. Lockfile registration job copies exact successful build artifact and pushes non-force to dev only; GitHub token push does not trigger another workflow. Source-linked PyTorch runtime comparison and full TeX renderer remain open; CI and visual review pending.

Run 50703402580 passed build, deploy and register-lockfile; tracked lockfile verified at f33c4656. Removed one-time write-permission job and require npm ci on dev. Rewrote builder article around design intent and actual constructor trace; added reader-oriented editorial gate. Source runtime comparison and full equation renderer remain pending.

Run 50704122498 passed. Added strict KaTeX markup and built-article equation checks, pinned upstream CPU runtime probes and JS comparison for builder, dimension, SE and correlation. Runtime uses isolated upstream module imports rather than full package initialization. Trainer runtime and general mathematical proof are not covered. New CI pending.

Run 50707176983 succeeded for 450e391: equation escape regression, pinned trainer batch train/test and synthetic add-on MRO checks, build and deploy. P2 core implementation and automated acceptance complete within scoped coverage. Full external add-on integration, generic SVG math renderer, and remaining editorial/visual refinements are follow-up work, not verified here. Earlier visual-review assertions without inspected artifacts should not be treated as independent approval. Updated DimConverter and Trainer narratives and all three summaries; new CI pending.

Run 50709493691 passed for c571ac7. P3 first increment: triggering branch pinned to event SHA; cached pinned CPU virtualenv and generated SVGs keyed by generator/dependency/workflow inputs, cached bytes checked against hashes. Runtime comparison, SVG geometry, math and article screenshots still execute every run. Trainer branch arrows now reach first operation rather than headings. New CI and warm-cache timing pending; parallel build and per-figure dependency granularity remain open.

P3.5 increment 1: reusable CHW feature-map geometry, normalized channel vector and stage architecture renderer; builder and SE use tensor-oriented visual encodings instead of generic operation boxes. Channel depth is capped and spatial size compressed; SE weights are explicitly illustrative. Existing runtime shape checks remain. New CI and actual visual acceptance pending; residual block internals, numeric operation views, and article rewrite remain open.

Run 50715636005 passed P3.5 increment 1. Increment 2 introduces project adapter registry, project-qualified figure keys, shared cache/manifest/geometry traversal, and deeper builder explanation. Article/math/runtime adapters and CI upstream checkout still zae-engine-specific; other projects not yet migrated. New CI and visual review pending.

Current policy supersedes the historical mobile font gate above. See [review instructions](README.md#viewer-and-review-policy).
