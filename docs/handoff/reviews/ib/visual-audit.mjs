// Verify the actual SVG content, including its local width-dependent typography.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage();
  await page.route("http://preview.test/*", (route) =>
    route.fulfill({
      path: resolve(
        "source/diagrams/inductive-bias",
        new URL(route.request().url()).pathname.slice(1),
      ),
      contentType: "image/svg+xml",
    }),
  );
  const svg = (name) => page.goto("http://preview.test/" + name + ".svg");
  await svg("weights");
  const edges = await page
    .locator("line")
    .evaluateAll((lines) =>
      lines
        .filter((l) => l.getAttribute("y1") === "106")
        .map((l) => ["x1", "x2", "y2", "stroke"].map((k) => l.getAttribute(k))),
    );
  const expected = [];
  for (let i = 0; i < 3; i++) {
    const center = 104 + 196 * i;
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < (i ? 3 : 6); k++) {
        expected.push([
          String(center - 75 + 30 * (i ? j + k : k)),
          String(center - 45 + 30 * j),
          "207",
          i === 2 ? ["#1c5a99", "#007962", "#ba531b"][k] : "#758c9c",
        ]);
      }
  }
  assert.deepEqual(edges, expected);
  assert.equal(await page.locator("circle").count(), 30);
  console.log("48 edges, 30 nodes, repeated kernel colors verified");
  await svg("space");
  for (const width of [718, 348, 318]) {
    await page.setViewportSize({
      width,
      height: Math.round((width * 342) / 600),
    });
    const data = await page.evaluate(() => {
      const labels = [...document.querySelectorAll("text")];
      const sizes = labels.map(
        (el) => parseFloat(getComputedStyle(el).fontSize) * el.getScreenCTM().a,
      );
      const rects = labels.map((el) => el.getBoundingClientRect());
      return {
        min: Math.min(...sizes),
        max: Math.max(...sizes),
        clear: rects.every(
          (a, i) =>
            a.left >= 0 &&
            a.right <= innerWidth &&
            a.top >= 0 &&
            a.bottom <= innerHeight &&
            rects
              .slice(i + 1)
              .every(
                (b) =>
                  a.right <= b.left ||
                  a.left >= b.right ||
                  a.bottom <= b.top ||
                  a.top >= b.bottom,
              ),
        ),
      };
    });
    console.log(width + 2, data);
    assert.ok(data.clear);
  }
} finally {
  await browser.close();
}
