import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.route("**/*", (r) =>
    r.request().url().startsWith("http://127.0.0.1:8056/")
      ? r.continue()
      : r.abort(),
  );
  await page.goto("http://127.0.0.1:8056/dev/portfolio-preview/");
  for (const width of [320, 350, 390, 651, 768, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    for (const link of await page.locator(".category-bar a").all()) {
      await link.focus();
      await page.keyboard.press("Enter");
      const id = await link.getAttribute("href");
      await page.waitForFunction((h) => location.hash === h, id);
      const pos = await page.evaluate((h) => {
        const bar = document
          .querySelector(".category-bar")
          .getBoundingClientRect();
        return {
          barBottom: bar.bottom,
          top: document.querySelector(h + " h2").getBoundingClientRect().top,
          overflow: document.documentElement.scrollWidth > innerWidth,
        };
      }, id);
      assert(
        pos.top >= pos.barBottom - 1 && pos.top < 700 && !pos.overflow,
        JSON.stringify({ width, id, pos }),
      );
    }
    console.log(width, "keyboard anchors passed");
  }
} finally {
  await browser.close();
}
