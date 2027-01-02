import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const root = "http://127.0.0.1:8056/dev/portfolio-preview/";
try {
  const page = await browser.newPage({
    viewport: { width: 320, height: 720 },
    javaScriptEnabled: false,
  });
  await page.goto(root);
  const links = await page
    .locator(".project-title[data-project]")
    .evaluateAll((ls) => ls.map((l) => l.href));
  assert.equal(links.length, 12);
  for (const [index, link] of links.entries()) {
    await page.goto(link, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".brief dt").count(), 4);
    const src = page.locator("header a[data-source]");
    const slug = new URL(link).pathname.split("/").at(-2);
    const prefix =
      index < 8
        ? "portfolio/projects"
        : index < 12
          ? "portfolio/grad"
          : "projects";
    const path = "/dev/" + prefix + "/" + (slug === "lbm" ? "cdp" : slug) + "/" +
      (slug === "lbm" ? "#lbm" : slug === "cdp" ? "#identity" : "");
    assert.equal(await src.getAttribute("href"), path);
    if (["lbm", "cdp", "blended-transfer"].includes(slug)) {
      await page.screenshot({
        path: new URL("./direct-" + slug + ".jpg", import.meta.url).pathname,
        quality: 85,
      });
    }
    await page.locator(".support summary").click();
    assert(await page.locator(".decision").first().isVisible(), link);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      link,
    );
    await src.click();
    const landed = new URL(page.url());
    assert.equal(landed.pathname + landed.hash, path);
  }
  console.log("12 standalone pages, JS disabled, expanded at 320px passed");
} finally {
  await browser.close();
}
