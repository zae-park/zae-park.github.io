# Source-linked figures

From the blog root, run `npm ci` and install Chromium for Playwright 1.51.1
(`npx playwright install chromium` or set CHROMIUM_PATH to a local binary).
Set PYTHON to a virtual environment interpreter with CPU torch 2.5.1,
numpy 1.26.4 and tqdm 4.67.1. Use a clean zae-engine Git checkout at
`f79eb3c6721cd78b454d74b5ee738dfe43780553`.

For intentional regeneration, run the following and review all seven SVG diffs.

```sh
node tools/figures/session.mjs /path/to/zae-engine
node tools/figures/verify-generated.mjs
node tools/figures/manifest.mjs
npm run build:preview
BLOG_PREVIEW=1 npm run check
node tools/figures/math-review.mjs
node tools/figures/article-review.mjs
```

The session runs core tests and upstream probes before writing assets.
CI runs those probes independently, regenerates into a temporary directory,
compares bytes against tracked SVGs and validates the tracked files.
Inspect figure-review/report.json, article-report.json, figure crops and
full article screenshots at 1440, 390 and 360 px. Automated checks cannot
establish connector visibility or editorial accuracy.
