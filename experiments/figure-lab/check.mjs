import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { draw as A } from "./A.mjs";
import { draw as B } from "./B.mjs";
import { draw as C } from "./C.mjs";
import { brief, pool, gate, runs, mean, x, kernel } from "./input.mjs";
import { convolutionExample } from "../../tools/figures/renderers.mjs";
assert.deepEqual(
  pool.map((v, i) => v * gate[i]),
  [1, 1, 4.5, 4],
);
assert.deepEqual(runs.map(mean), [73, 75]);
assert.deepEqual(convolutionExample(x, kernel).output, [
  [54, 63],
  [90, 99],
]);
const records = JSON.parse(readFileSync("inspection.json"));
assert.equal(new Set(records.map((r) => r.key)).size, 24);
for (const { key, sha256, issues } of records) {
  const svg = readFileSync("svg/" + key + ".svg", "utf8");
  assert.equal(createHash("sha256").update(svg).digest("hex"), sha256);
  assert.deepEqual(issues, []);
  const draw = { A, B, C }[key[0]];
  const n = Number(key[1]);
  assert.equal(
    svg
      .replace(' width="480" height="360" role="img"', "")
      .replace("<title>" + brief[n - 1][0] + "</title>", "")
      .trim(),
    draw(n).trim(),
  );
}
const root = "../../public-preview/";
for (const file of ["index.html", "archives/index.html", "rss.xml"]) {
  assert.doesNotMatch(
    readFileSync(root + file, "utf8"),
    /figure-playground|Figure Playground/,
  );
}
mkdirSync("renders", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  for (const width of [1440, 390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 920 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const local = "http://localhost/dev/figure-playground/";
    if (!process.argv[2])
      await page.route(local, (route) =>
        route.fulfill({
          path: root + "figure-playground/index.html",
          contentType: "text/html",
        }),
      );
    await page.goto(process.argv[2] || local);
    const images = page.locator("article img");
    assert.equal(await images.count(), 24);
    const dims = await images.evaluateAll((imgs) =>
      imgs.map((i) => [i.width, i.height, i.naturalWidth]),
    );
    assert.equal(new Set(dims.map((v) => v.join(","))).size, 1);
    assert.ok(
      dims.every(
        ([w, h, n]) => n === 480 && w >= 320 && Math.abs(w * 0.75 - h) < 2,
      ),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: "renders/play-" + width + ".png" });
    for (const el of await page.locator("article").all()) {
      await el.locator(".zoom").evaluate((b) => b.click());
      assert.ok(await page.locator("dialog").isVisible());
      await page.locator("#scale").evaluate((b) => b.click());
      assert.ok(
        await page
          .locator("#pan")
          .evaluate((p) => p.scrollWidth > p.clientWidth),
      );
      await page.keyboard.press("Escape");
      const details = el.locator("details");
      await details
        .nth(1)
        .locator("summary")
        .evaluate((b) => b.click());
      assert.match(
        await details.nth(1).locator("pre").textContent(),
        /case [1-8]:/,
      );
      await el
        .locator("button[data-src]")
        .first()
        .evaluate((b) => b.click());
      assert.match(
        await page.locator("dialog pre").textContent(),
        /function draw/,
      );
      await page.keyboard.press("Escape");
    }
    await page.selectOption("select", "t8");
    assert.equal(new URL(page.url()).hash, "#t8");
    assert.deepEqual(errors, []);
    console.log(width, dims[0], "24 cards OK");
    await page.close();
  }
} finally {
  await browser.close();
}
