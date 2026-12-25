// Run after build:preview. Serve a real article shell in memory, never edit a post.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const here = fileURLToPath(new URL(".", import.meta.url));
const root = resolve("public-preview");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const results = [];
try {
  for (const id of [
    "trainer-hierarchy",
    "precision-mixer",
    "bijective-matching",
  ]) {
    const sources = [
      resolve("docs/figure-design/engine-series/v1", id + ".svg"),
      here + "figures/" + id + ".svg",
    ].map((path) => readFileSync(path));
    const data = sources.map(
      (buf) => "data:image/svg+xml;base64," + buf.toString("base64"),
    );
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    const structs = await page.evaluate(
      (files) =>
        files.map((file) => {
          const svg = new DOMParser().parseFromString(
            file,
            "image/svg+xml",
          ).documentElement;
          return {
            size: ["width", "height", "viewBox"].map((k) =>
              svg.getAttribute(k),
            ),
            marks: [
              ...svg.querySelectorAll(
                "rect[x],text,svg > path,marker#a,marker#a path",
              ),
            ].map((el) => [
              el.tagName,
              el.textContent,
              Object.fromEntries(
                [...el.attributes].map((a) => [a.name, a.value]),
              ),
            ]),
          };
        }),
      sources.map((b) => b.toString()),
    );
    assert.deepEqual(structs[1], structs[0]);
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.host !== "local.test") return route.abort();
      if (url.pathname.endsWith("/diagrams/zae-engine/trainer.svg"))
        return route.fulfill({
          body: sources[1],
          contentType: "image/svg+xml",
        });
      const path = resolve(root, decodeURIComponent(url.pathname.slice(5)));
      return path.startsWith(root + "/") &&
        existsSync(path) &&
        statSync(path).isFile()
        ? route.fulfill({ path })
        : route.abort();
    });
    const entry = {
      id,
      hashes: sources.map((b) => createHash("sha256").update(b).digest("hex")),
      marks: structs[0].marks.length,
      checks: [],
    };
    for (const [viewport, width] of [
      [1440, 720],
      [390, 350],
      [360, 320],
    ]) {
      const output = here + "review/" + id + "-" + width;
      await page.setViewportSize({ width: 2 * width + 16, height: 1000 });
      const renders = [];
      for (const url of data) {
        await page.setContent(
          `<style>body{margin:0}img{display:block;width:${width}px}</style><img src="${url}">`,
        );
        await page.evaluate(() => document.images[0].decode());
        renders.push(await page.locator("img").screenshot());
      }
      assert.ok(
        renders[0].equals(renders[1]),
        id + " render mismatch at " + width,
      );
      await page.setContent(
        `<style>body{display:flex;margin:0;gap:16px;background:#e8edf3;text-align:center;font:600 14px/36px Arial;color:#304b49}img{display:block;width:${width}px}</style>` +
          data
            .map(
              (url, i) =>
                `<section>${i ? "IMPLEMENTATION" : "REFERENCE"} · ${width}px<img src="${url}"></section>`,
            )
            .join(""),
      );
      await page.evaluate(() =>
        Promise.all([...document.images].map((i) => i.decode())),
      );
      await page.locator("section").first().waitFor();
      await page.screenshot({
        path: output + "-compare.png",
        clip: {
          x: 0,
          y: 0,
          width: width * 2 + 16,
          height: Math.ceil(36 + (width * Number(structs[0].size[1])) / 480),
        },
      });
      await page.setViewportSize({ width: viewport, height: 900 });
      await page.goto(
        "http://local.test/dev/2026/12/21/zae-engine-trainer-addons/index.html",
      );
      await page.evaluate(() => document.fonts.ready);
      const img = page.locator('.prose img[src$="/trainer.svg"]');
      await img.evaluate(async (el, id) => {
        await el.decode();
        el.alt = id;
        el.closest("figure").querySelector("figcaption").textContent =
          id + " · review only";
      }, id);
      const bbox = await img.boundingBox();
      assert.equal(bbox.width, width);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await img.screenshot({ path: output + ".png" });
      await img.click();
      const dialog = page.locator("#figure-viewer");
      await dialog.waitFor({ timeout: 4000 });
      const detail = dialog.locator("img");
      await detail.evaluate((el) => el.decode());
      if (viewport > 760) await dialog.locator("[data-in]").click();
      const zoom = await detail.boundingBox();
      assert.ok(zoom.width > width);
      await dialog.screenshot({ path: output + "-zoom.png" });
      if (zoom.width > viewport) {
        await page.mouse.move(viewport - 10, 400);
        await page.mouse.down();
        await page.mouse.move(10, 400, { steps: 6 });
        await page.mouse.up();
        assert.ok((await detail.boundingBox()).x < zoom.x);
        await dialog.screenshot({ path: output + "-pan.png" });
      }
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      const min = Math.min(
        ...structs[0].marks
          .filter(([tag]) => tag === "text")
          .map((m) => Number(m[2]["font-size"])),
      );
      entry.checks.push({
        viewport,
        width,
        pngIdentical: true,
        zoomWidth: zoom.width,
        minPx: (min * width) / 480,
        zoomMinPx: (min * zoom.width) / 480,
        warning: (min * width) / 480 < 11.5,
      });
      await page.goto("about:blank");
    }
    await page.close();
    results.push(entry);
    console.log("PASS", id);
  }
  writeFileSync(
    here + "review/measurements.json",
    JSON.stringify(results, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
