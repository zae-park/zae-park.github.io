import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const page = await browser.newPage();
await page.goto(
  "http://localhost:8021/dev/2026/12/18/zae-vis-phase2-knowledge/",
);
for (const width of [1280, 390, 360, 350, 320]) {
  await page.setViewportSize({ width, height: 850 });
  for (const theme of ["dark", "light"]) {
    await page.emulateMedia({ colorScheme: theme });
    const item = page
      .locator("p")
      .filter({ hasText: "Figure 3에서 AI가 만든" });
    assert.equal(await item.locator("strong").innerText(), "지식 후보");
    await item.screenshot({
      path: dir + "candidate-" + width + "-" + theme + ".png",
    });
    if (width === 360 && theme === "light")
      await page.screenshot({
        path: dir + "after/3-320-light.jpg",
        quality: 77,
        fullPage: true,
        timeout: 60000,
      });
  }
}
await browser.close();
