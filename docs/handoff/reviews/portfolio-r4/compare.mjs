import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import assert from "node:assert/strict";
const out = fileURLToPath(new URL("./comparison/", import.meta.url));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const base = "http://127.0.0.1:8056/dev/portfolio-preview/";
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    colorScheme: "light",
  });
  await page.route("**/*", (r) =>
    r.request().url().startsWith("http://127.0.0.1:8056/")
      ? r.continue()
      : r.abort(),
  );
  await page.goto(base);
  for (const [slug, file] of Object.entries({
    lbm: "portfolio-visual-r4-paper-examples",
    cdp: "portfolio-visual-r4-cdp-approved",
    "blended-transfer": null,
  })) {
    const dir = "docs/figure-design/" + file + "/";
    const original = file
      ? dir + slug + ".svg"
      : "source/portfolio/grad/figs/btl_featuremap.jpg";
    await page.locator('.project-title[data-project="' + slug + '"]').click();
    const img = page.locator(".primary-evidence img");
    await img.evaluate((el) => el.decode());
    const src = await img.evaluate((el) => el.currentSrc);
    const response = await page.request.get(src);
    assert(fs.readFileSync(original).equals(await response.body()));
    for (const width of [720, 350, 320]) {
      await page.setViewportSize({
        width: width === 720 ? 1440 : width + 28,
        height: 1100,
      });
      await img.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const box = await img.boundingBox();
      assert.equal(box.width, width);
      const path = out + slug + "-" + width;
      await img.screenshot({ path: path + "-render.png" });
      const ref =
        file && width !== 320 ? dir + slug + "-" + width + ".png" : original;
      const data =
        "data:image/" +
        (ref.endsWith(".svg") ? "svg+xml" : file ? "png" : "jpeg") +
        ";base64," +
        fs.readFileSync(ref).toString("base64");
      const actual =
        "data:image/png;base64," +
        fs.readFileSync(path + "-render.png").toString("base64");
      const sheet = await browser.newPage({
        viewport: { width: width * 2 + 8, height: Math.ceil(box.height) + 2 },
      });
      await sheet.setContent(
        '<body style="margin:0;background:#eee;display:flex;gap:8px;align-items:flex-start"><img style="background:white" width="' +
          width +
          '" src="' +
          data +
          '"><img width="' +
          width +
          '" src="' +
          actual +
          '">',
      );
      await sheet.screenshot({ path: path + "-pair.png" });
      await sheet.close();
      console.log(slug, width, box.height);
    }
    await page.keyboard.press("Escape");
    await page.waitForURL(base);
  }
} finally {
  await browser.close();
}
