import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const routes = [
  ...new Set(JSON.parse(fs.readFileSync(dir + "static.json")).map((r) => r[1])),
];
const base = process.env.BASE || "http://localhost:8021/dev";
const data = [];
async function dark(i) {
  const page = await browser.newPage({ colorScheme: "dark", hasTouch: true });
  const cdp = await page.context().newCDPSession(page);
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 840 });
    await page.goto(base + routes[i]);
    await page.evaluate(() => document.fonts.ready);
    const text = await page.locator(".prose").innerText();
    const counts = await page.evaluate(() => [
      getComputedStyle(document.body).backgroundColor,
      document.querySelectorAll(".prose .article-figure").length,
      ...Array.from(document.querySelectorAll(".katex"), (k) => [
        getComputedStyle(k).fontSize,
        k.getClientRects().length,
      ]),
    ]);
    data.push([i, width, text.length, counts]);
    assert(!text.includes("<figure") && !text.includes("`"));
    const figures = await page.locator(".prose .article-figure").all();
    for (const [k, figure] of figures.entries()) {
      await figure.screenshot({
        path: dir + "after/" + i + "-dark-" + width + "-" + (k + 1) + ".jpg",
        quality: 89,
      });
    }
    if (i === 3)
      await page
        .locator("p:has(.katex)")
        .first()
        .screenshot({ path: dir + "math-dark-" + width + ".png" });
    if (width === 320) {
      const img = page.locator(".article-figure img").last();
      await img.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const y = await page.evaluate(() => scrollY);
      await img.tap();
      const modal = page.locator("#figure-viewer[open]");
      await modal.waitFor();
      const touch = (type, xs) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: xs.map((x) => ({ x, y: 360 })),
        });
      await touch("touchStart", [110, 210]);
      await touch("touchMove", [80, 240]);
      await touch("touchEnd", []);
      await page.waitForTimeout(450);
      await modal.locator("[data-close]").tap();
      await modal.waitFor({ state: "hidden", timeout: 3000 });
      await page.waitForFunction(
        () => document.activeElement?.matches(".article-figure a"),
        null,
        { timeout: 3000 },
      );
      assert(Math.abs((await page.evaluate(() => scrollY)) - y) < 2);
    }
  }
  await page.close();
}
for (const group of [
  [0, 1, 2],
  [3, 4, 5, 6],
])
  await Promise.all(group.map(dark));
fs.writeFileSync(dir + "dark.json", JSON.stringify(data));
await browser.close();
