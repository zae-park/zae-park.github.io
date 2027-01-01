import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const results = [];
for (const base of ["http://localhost:8021/dev", "http://localhost:8022"]) {
  const page = await browser.newPage({ javaScriptEnabled: false });
  const files = fs
    .readdirSync("source/_posts")
    .filter((x) => x.startsWith("zae-vis"));
  for (const [i, file] of files.entries()) {
    const route =
      "/" +
      fs
        .readFileSync("source/_posts/" + file, "utf8")
        .match(/^date: (\d+-\d+-\d+)/m)[1]
        .replaceAll("-", "/") +
      "/" +
      file.slice(0, -3) +
      "/";
    await page.goto(base + route);
    const links = await page
      .locator(
        '.prose a[href*="/diagrams/"], .series-neighbors a, .prose a[href*="zae-vis-phase"]',
      )
      .evaluateAll((els) => [...new Set(els.map((el) => el.href))]);
    for (const url of links)
      if (url.startsWith("http://localhost"))
        assert((await page.request.head(url)).ok(), url);
    for (const width of [1280, 390, 360, 350, 320]) {
      await page.setViewportSize({ width, height: 840 });
      const images = page.locator(".article-figure img");
      await images.evaluateAll((els) =>
        Promise.all(els.map((el) => el.decode())),
      );
      const report = await page.evaluate(() =>
        [...document.querySelectorAll(".article-figure")].map((f, k) => {
          const pics = [...f.querySelectorAll("img")];
          return [
            f
              .querySelector("figcaption")
              .innerText.includes("[Figure " + (k + 1) + "]"),
            pics.every(
              (img) => img.alt && img.naturalWidth && img.closest("a"),
            ),
            pics.map((img) => img.currentSrc.split("/").pop()),
          ];
        }),
      );
      assert(
        report.every(([a, b]) => a && b),
        JSON.stringify(report),
      );
      assert.equal(report.length, [5, 7, 6, 6, 2, 5, 4][i]);
      results.push([base, route, width, links.length, report.length]);
      if (base.endsWith("dev") && [1280, 360, 320].includes(width)) {
        for (const [name, item] of [
          ["math", page.locator("p:has(.katex)")],
          ["guard", page.locator("table").filter({ hasText: "두 조건 통과" })],
          ["roles", page.locator("table").filter({ hasText: "가상 역할" })],
          ["clients", page.locator("table").filter({ hasText: "MCPorter" })],
        ]) {
          if (await item.count())
            await item
              .first()
              .screenshot({ path: dir + name + "-" + width + ".png" });
        }
        if (width === 360)
          for (const [k, figure] of (
            await page.locator(".article-figure").all()
          ).entries()) {
            await figure.screenshot({
              path: dir + "after/" + i + "-caption-" + (k + 1) + ".png",
            });
          }
      }
    }
  }
  await page.close();
}
await browser.close();
fs.writeFileSync(dir + "static.json", JSON.stringify(results));
