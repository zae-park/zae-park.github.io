import { chromium } from "playwright";
import { resolve } from "node:path";
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const slug = "architectural-inductive-bias";
const src = "docs/figure-design/" + slug,
  dest = "source/diagrams/" + slug;
const out = "docs/handoff/reviews/aib/compare";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1480, height: 920 },
  });
  for (const name of readdirSync(dest)) {
    const original = readFileSync(src + "/" + name, "utf8"),
      actual = readFileSync(dest + "/" + name, "utf8");
    const expected =
      name === "group-convolution.svg"
        ? original.replace(/<text x="20" y="(86|109)"[^>]+>/g, (s) =>
            s.replace('text-anchor="middle"', 'text-anchor="start"'),
          )
        : name === "experiment-plan.svg"
          ? readFileSync(
              "docs/handoff/reviews/aib/r2/experiment-plan.svg",
              "utf8",
            )
          : original;
    assert.equal(actual, expected, name);
    assert.equal(
      readFileSync("public-preview/diagrams/" + slug + "/" + name, "utf8"),
      actual,
    );
    for (const width of [720, 350, 320]) {
      const images = [original, actual]
        .map(
          (s) =>
            '<img width="' +
            width +
            '" src="data:image/svg+xml;base64,' +
            Buffer.from(s).toString("base64") +
            '">',
        )
        .join("");
      await page.setContent(
        "<style>body{margin:0}main{display:flex;gap:8px;width:max-content;background:#ccd5dd;align-items:start}img{display:block}</style><main>" +
          images +
          "</main>",
      );
      await page
        .locator("img")
        .evaluateAll((els) => Promise.all(els.map((el) => el.decode())));
      await page
        .locator("main")
        .screenshot({ path: resolve(out, width + "-" + name + ".png") });
    }
  }
} finally {
  await browser.close();
}
