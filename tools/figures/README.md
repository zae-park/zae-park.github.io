 # Figure pilot

Run `node tools/figures/engine.mjs` to regenerate the five engine assets. Install Playwright 1.51.1 and Chromium, then run `node tools/figures/validate.mjs`. CI retains screenshots and blocks on text overlap or clipping. Shared primitives are intentionally dependency-free; adopt D3/ELK/Plot when a concrete figure needs them. Screenshots are standalone SVGs, not article screenshots. Semantic accuracy, connector topology, mobile article layout and visual acceptance still require review.

## Core v2 incremental migration
Scene nodes carry bounds and named ports. Edges reject missing endpoints and derive orthogonal paths. SE shape labels are calculated from a single input. Run `node --test tools/figures/core.test.mjs`. Only SE uses the scene API so far; text measurement, obstacle routing and article-level review remain future work. Production cache keys include exact checkout SHA; deployment remains serialized. Browser downloads and npm tarballs are cached; OS dependencies still installed each run.
