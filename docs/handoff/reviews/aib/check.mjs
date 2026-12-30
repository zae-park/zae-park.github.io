// Architecture evidence replay adapted from tools/figures/viewer-review.mjs.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import {
  existsSync,
  readFileSync,
  readdirSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { resolve, join } from "node:path";

const root = resolve("public-preview"),
  out = "docs/handoff/reviews/aib";
mkdirSync(out, { recursive: true });
const pages = readdirSync(root, { recursive: true })
  .filter((path) => path.endsWith("/index.html"))
  .map((path) => ({ path, html: readFileSync(join(root, path), "utf8") }))
  .filter((p) => p.html.includes('id="figure-viewer"'));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const results = [];
try {
  for (const width of [360, 390, 1440])
    for (const theme of ["light", "dark"]) {
      const id = theme + "-" + width;
      const page = await browser.newPage({
        hasTouch: true,
        isMobile: width < 500,
        viewport: { width, height: 800 },
      });
      await page.addInitScript(
        (t) => localStorage.setItem("zae-theme", t),
        theme,
      );
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        const file = resolve(root, decodeURIComponent(url.pathname.slice(5)));
        return url.host === "preview.test" &&
          file.startsWith(root + "/") &&
          existsSync(file)
          ? route.fulfill({ path: file })
          : route.abort();
      });
      page.setDefaultTimeout(45000);
      const client = await page.context().newCDPSession(page);
      const touch = (type, points) =>
        client.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: points.map(([x, y], id) => ({ x, y, id })),
        });
      const dialog = page.locator("#figure-viewer"),
        detail = dialog.locator("img");
      for (const type of [
        "bias-origin.svg",
        "locality-sharing.svg",
        "task-symmetry.svg",
        "group-convolution.svg",
        "deep-sets.svg",
        "graph-relations.svg",
        "attention-permutation.svg",
        "experiment-plan.svg",
      ]) {
        const item = pages.find((p) =>
          p.path.includes("architectural-inductive-bias"),
        );
        assert.ok(item, "Missing sample for " + type);
        if (type === "bias-origin.svg")
          await page.goto("http://preview.test/dev/" + item.path);
        await page.evaluate(() => document.fonts.ready);
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          theme,
        );
        if (type === "bias-origin.svg") {
          assert.equal(await page.locator(".prose figure").count(), 8);
          const prose = page.locator(".prose");
          assert.ok(!(await prose.innerText()).includes("**"));
          assert.equal(
            await prose
              .locator("strong")
              .filter({ hasText: /^구조적 귀납 편향$/ })
              .count(),
            1,
          );
          const intro = await prose
            .getByRole("link", { name: "개론", exact: true })
            .evaluate((a) => new URL(a.href).pathname);
          assert.equal(intro, "/dev/2026/12/30/inductive-bias-introduction/");
          assert.ok(existsSync(join(root, intro.slice(5), "index.html")));
          assert.equal(await prose.locator(".katex-display").count(), 15);
          await prose
            .locator("p")
            .filter({ hasText: "구조적 귀납 편향" })
            .first()
            .screenshot({ path: out + "/r2/" + id + "-intro.png" });
          console.log(
            id,
            await page
              .locator(".katex-display")
              .evaluateAll((es) =>
                es.map((e) => e.scrollWidth - e.clientWidth),
              ),
          );
          assert.ok(
            await page
              .locator(".katex-display")
              .evaluateAll((es) =>
                es.every((e) => e.scrollWidth <= e.clientWidth + 1),
              ),
          );
          await page.screenshot({
            path: out + "/" + id + "-page.png",
            fullPage: true,
          });
        }
        const img = page.locator('.prose img[src$="' + type + '"]').first();
        const target = img,
          inline = img;
        assert.equal(await page.locator(".katex-error").count(), 0);
        assert.equal(await page.locator(".prose figure figcaption").count(), 8);
        assert.equal(
          await page
            .locator(".prose figure img")
            .nth(results.length % 8)
            .getAttribute("src"),
          "/dev/diagrams/architectural-inductive-bias/" + type,
        );
        await inline.scrollIntoViewIfNeeded();
        await img.evaluate((el) => el.decode());
        assert.ok(
          await img.evaluate((el) => el.naturalWidth > 0 && el.alt.length > 0),
        );
        await inline.screenshot({
          path: out + "/" + id + "-" + type + "-inline.png",
        });
        await target.scrollIntoViewIfNeeded();
        const before = await page.evaluate(() => ({
          y: scrollY,
          width: document.documentElement.scrollWidth,
        }));
        assert.ok(before.width <= width);
        if (width < 500) await target.tap();
        else await target.click();
        await dialog.waitFor({ state: "visible", timeout: 4000 });
        await detail.evaluate((el) => el.decode());
        assert.equal(
          await detail.getAttribute("src"),
          await img.evaluate((el) => el.currentSrc),
        );
        await dialog.locator("[data-fit]").tap();
        const fit = await detail.boundingBox();
        if (width < 500) {
          await touch("touchStart", [
            [135, 400],
            [225, 400],
          ]);
          await touch("touchMove", [
            [70, 400],
            [290, 400],
          ]);
          await touch("touchEnd", []);
          await page.waitForFunction(
            (w) => document.querySelector("#figure-viewer img").width > w,
            fit.width * 1.5,
          );
        } else {
          for (let i = 0; i < 2; i++) await dialog.locator("[data-in]").click();
        }
        const pinch = await detail.boundingBox();
        if (width < 500) {
          await touch("touchStart", [[260, 380]]);
          await touch("touchMove", [[120, 380]]);
          await page.waitForTimeout(160); // Hold still before release to avoid a synthetic fling.
          await touch("touchMove", [[119, 380]]);
          await touch("touchEnd", []);
        } else await page.keyboard.press("ArrowRight");
        await page.waitForFunction(
          (x) =>
            document.querySelector("#figure-viewer img").getBoundingClientRect()
              .x < x,
          pinch.x - 10,
        );
        const pan = await detail.boundingBox();
        await dialog.screenshot({
          path: out + "/" + id + "-" + type + "-pinch.png",
        });
        await dialog.locator("[data-close]").tap();
        await page.waitForFunction(
          () => !document.querySelector("#figure-viewer[open]"),
        );
        assert.deepEqual(
          await page.evaluate(() => ({
            y: scrollY,
            width: document.documentElement.scrollWidth,
          })),
          before,
        );
        const trigger = page.locator('.prose [aria-haspopup="dialog"]:focus');
        await trigger.waitFor({ timeout: 3000 });
        await page.keyboard.press("Enter");
        await dialog.waitFor({ state: "visible", timeout: 3000 });
        await page.keyboard.press("0");
        await page.keyboard.press("+");
        assert.ok((await detail.boundingBox()).width > fit.width);
        if (type === "experiment-plan.svg") {
          for (const key of ["ArrowLeft", "ArrowUp"])
            for (let i = 0; i < 7; i++) await page.keyboard.press(key);
          await dialog.screenshot({ path: out + "/r2/" + id + "-panels.png" });
        }
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        results.push({
          theme,
          type,
          path: item.path,
          width: before.width,
          fit: fit.width,
          pinch: pinch.width,
          pan: pan.x - pinch.x,
        });
      }
      await page.close();
    }
  console.log(results.length);
  writeFileSync(out + "/results.json", JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
