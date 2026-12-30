import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
const root = resolve("public-preview");
const out = "docs/handoff/reviews/ib/interactive";
const base = process.env.LIVE_URL || "http://preview.test/dev/";
const route = "2026/12/30/inductive-bias-introduction/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const results = [];
try {
  for (const width of [360, 390, 1440])
    for (const theme of ["light", "dark"])
      for (const js of [true, false]) {
        const id = theme + "-" + width,
          mobile = width < 500;
        const page = await browser.newPage({
          viewport: { width, height: 900 },
          javaScriptEnabled: js,
          colorScheme: theme,
          hasTouch: mobile,
          isMobile: mobile,
        });
        page.setDefaultTimeout(6500);
        if (!process.env.LIVE_URL)
          await page.route("**/*", (r) => {
            const url = new URL(r.request().url());
            const file = resolve(
              root,
              decodeURIComponent(url.pathname.slice(5)) +
                (url.pathname.endsWith("/") ? "index.html" : ""),
            );
            return url.host === "preview.test" &&
              file.startsWith(root + sep) &&
              existsSync(file)
              ? r.fulfill({ path: file })
              : r.abort();
          });
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        if (theme === "dark") {
          await page.goto(base);
          assert.equal(
            await page.locator("[data-interactive-figure]").count(),
            0,
          );
          await page
            .locator('a[href$="' + route + '"]')
            .first()
            .click();
          await page.waitForURL(base + route);
        } else await page.goto(base + route);
        await page.evaluate(() => document.fonts.ready);
        const fig = page.locator(".prose figure").first(),
          slider = fig.getByRole("slider", { name: "계수 a" }),
          img = fig.locator("img");
        assert.equal(await fig.locator("figcaption").count(), 1);
        await img.evaluate((el) => el.decode());
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        if (!js) {
          assert.ok(await img.isVisible());
          assert.equal(await slider.count(), 0);
          await fig.screenshot({ path: out + "/" + id + "-fallback.png" });
        } else {
          await slider.waitFor();
          assert.ok(!(await img.isVisible()));
          assert.equal(await fig.locator("svg").count(), 1);
          const chart = fig.locator("[data-interactive-figure]");
          const axes = await chart
            .locator("line")
            .evaluateAll((es) => es.map((e) => e.outerHTML));
          const inspect = async (a, label) => {
            assert.equal(Number(await slider.inputValue()), a);
            const expected = Number((4 + 24 * a).toFixed(2));
            assert.equal(
              await fig.locator("[data-value]").textContent(),
              "gₐ(4) = " + expected,
            );
            assert.ok(
              (await fig.locator("output").textContent()).includes(
                "예측 " + expected + ".",
              ),
            );
            assert.equal(
              await fig
                .locator("[data-curve]")
                .getAttribute("stroke-dasharray"),
              a === 0 ? "11 8" : "none",
            );
            assert.deepEqual(
              await chart
                .locator("line")
                .evaluateAll((es) => es.map((e) => e.outerHTML)),
              axes,
            );
            const pts = await chart
              .locator("[data-curve]")
              .evaluate((el) => Array.from(el.points, (p) => [p.x, p.y]));
            assert.equal(pts.length, 201);
            pts.forEach(([u, v], i) => {
              const x = i / 50;
              assert.ok(Math.abs(u - 60 - 125 * x) < 0.001);
              assert.ok(
                Math.abs(v - 316 + 14 * (x + a * x * (x - 1) * (x - 2))) <
                  0.001,
              );
            });
            assert.equal(
              Number(await chart.locator("[data-end]").getAttribute("cy")),
              316 - 14 * expected,
            );
            assert.ok(!(await page.locator("#figure-viewer").isVisible()));
            if (label)
              await chart.screenshot({
                path: out + "/" + id + "-" + label + ".png",
              });
          };
          await inspect(0.5, "default");
          await slider.press("Home");
          await inspect(-0.5, "min");
          for (let i = 0; i < 8; i++) await slider.press("ArrowRight");
          await inspect(-0.1, "preferred");
          await slider.press("ArrowRight");
          await slider.press("ArrowRight");
          await inspect(0, "zero");
          await slider.press("End");
          await inspect(0.5);
          await slider.press("ArrowLeft");
          await inspect(0.45);
          await slider.evaluate((el) => {
            for (let i = 0; i < 100; i++) {
              el.value = String(((i % 21) - 10) / 20);
              el.dispatchEvent(new Event("input"));
            }
          });
          await inspect(0.25);
          const reset = fig.getByRole("button", { name: "초기화" });
          await reset.click();
          await inspect(0.5);
          await slider.evaluate((e) => e.scrollIntoView({ block: "center" }));
          const box = await slider.boundingBox(),
            y = box.y + box.height / 2,
            x = box.x + box.width - 8;
          if (mobile) {
            const client = await page.context().newCDPSession(page);
            for (const [type, dx] of [
              ["touchStart", x],
              ["touchMove", x - 24],
              ["touchMove", box.x + 1],
              ["touchEnd", 0],
            ]) {
              await client.send("Input.dispatchTouchEvent", {
                type,
                touchPoints: dx ? [{ x: dx, y }] : [],
              });
            }
          } else {
            await page.mouse.move(x, y);
            await page.mouse.down();
            await page.mouse.move(box.x + 1, y, { steps: 12 });
            await page.mouse.up();
          }
          await page.waitForFunction(
            () => document.querySelector(".family-plot input").value === "-0.5",
          );
          await inspect(-0.5);
          if (mobile) await reset.tap();
          else await reset.click();
          await inspect(0.5);
        }
        assert.deepEqual(errors, []);
        results.push({
          width,
          theme,
          js,
          navigation: theme === "dark" ? "home" : "direct",
          base,
        });
        console.log(results.at(-1));
        await page.close();
      }
  writeFileSync(out + "/results.json", JSON.stringify(results, null, 2) + "\n");
} finally {
  await browser.close();
}
