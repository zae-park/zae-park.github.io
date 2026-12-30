import { chromium } from "playwright";
import { resolve } from "node:path";
import { existsSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const out = "docs/handoff/reviews/ib/r9";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const rows = [];
try {
  for (const width of [360, 390, 1440])
    for (const theme of ["light", "dark"]) {
      const page = await browser.newPage({
        viewport: { width, height: 800 },
        isMobile: width < 500,
        hasTouch: true,
      });
      await page.addInitScript(
        (t) => localStorage.setItem("zae-theme", t),
        theme,
      );
      await page.route("**/*", (r) => {
        const u = new URL(r.request().url()),
          file = resolve("public-preview", u.pathname.slice(5));
        return u.host === "preview.test" &&
          file.startsWith(resolve("public-preview") + "/") &&
          existsSync(file)
          ? r.fulfill({ path: file })
          : r.abort();
      });
      await page.goto(
        "http://preview.test/dev/2026/12/30/inductive-bias-introduction/index.html",
      );
      const img = page.locator('.prose img[src$="/shift.svg"]');
      await img.evaluate((el) => el.decode());
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme,
      );
      if (width < 500) await img.tap();
      else await img.click();
      const zoom = page.locator("#figure-viewer img");
      await zoom.evaluate((el) => el.decode());
      for (let i = 0; i < 2; i++) await page.keyboard.press("+");
      if (width > 500)
        for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowUp");
      for (const [label, x] of [
        [30, 172],
        [90, 517],
      ]) {
        const rect = await zoom.boundingBox(),
          scale = rect.width / 600;
        const dx = width / 2 - (rect.x + x * scale);
        for (let j = 0; j < Math.round(Math.abs(dx) / 60); j++)
          await page.keyboard.press(dx > 0 ? "ArrowLeft" : "ArrowRight");
        const b = await zoom.boundingBox(),
          cx = b.x + x * scale;
        const clip = {
          x: Math.floor(cx - 30 * scale),
          y: Math.floor(b.y + 42 * scale),
          width: Math.ceil(60 * scale),
          height: Math.ceil(60 * scale),
        };
        assert(clip.x >= 0 && clip.x + clip.width <= width && clip.y > 50);
        await page.screenshot({
          path: out + "/" + theme + "-" + width + "-" + label + ".png",
          clip,
        });
        rows.push({
          theme,
          width,
          label,
          scale,
          labelBaseline: b.y + 65 * scale - clip.y,
          outline: b.y + 74.5 * scale - clip.y,
        });
      }
      await page.close();
    }
  writeFileSync(out + "/zoom.json", JSON.stringify(rows, null, 2) + "\n");
} finally {
  await browser.close();
}
