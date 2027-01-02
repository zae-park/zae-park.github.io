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
    .locator(".project-title")
    .evaluateAll((ls) => ls.map((l) => l.href));
  assert.equal(links.length, 15);
  for (const link of links) {
    await page.goto(link, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".brief dt").count(), 4);
    await page.locator(".support summary").click();
    assert(await page.locator(".decision").first().isVisible(), link);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      link,
    );
  }
  console.log("15 standalone pages, JS disabled, expanded at 320px passed");
} finally {
  await browser.close();
}
