 # Figure pilot

Run `node tools/figures/engine.mjs` to regenerate the five engine assets. Install Playwright 1.51.1 and Chromium, then run `node tools/figures/validate.mjs`. CI retains screenshots and blocks on text overlap or clipping. Shared primitives are intentionally dependency-free; adopt D3/ELK/Plot when a concrete figure needs them. Screenshots are standalone SVGs, not article screenshots. Semantic accuracy, connector topology, mobile article layout and visual acceptance still require review.
