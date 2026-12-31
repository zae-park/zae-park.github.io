import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const mode = process.argv[2] || "after",
  before = mode === "before";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const routes = fs
  .readdirSync("source/_posts")
  .filter((x) => x.startsWith("zae-vis"))
  .map(
    (x) =>
      "/" +
      fs
        .readFileSync("source/_posts/" + x, "utf8")
        .match(/^date: (\d+-\d+-\d+)/m)[1]
        .replaceAll("-", "/") +
      "/" +
      x.slice(0, -3) +
      "/",
  );
const base = process.env.BASE || "http://localhost:8021/dev";
const rows = [];
fs.mkdirSync(dir + mode, { recursive: true });
async function run(i) {
  const page = await browser.newPage({ hasTouch: true });
  page.setDefaultTimeout(60000);
  const cdp = await page.context().newCDPSession(page);
  for (const width of before ? [720, 320] : [720, 320, 350, 310, 280]) {
    await page.setViewportSize({
      width: width === 720 ? 1280 : width + 40,
      height: 850,
    });
    if (width === 720) await page.goto(base + routes[i]);
    await page.evaluate(() => document.fonts.ready);
    for (const theme of before ? ["light"] : ["light", "dark"]) {
      await page.emulateMedia({ colorScheme: theme });
      const file = dir + mode + "/" + i + "-" + width + "-" + theme;
      const imgs = page.locator(".article-figure img");
      const count = await imgs.count();
      assert.equal(
        count,
        (before ? [5, 7, 7, 6, 2, 5, 4] : [5, 7, 6, 8, 2, 5, 4])[i],
      );
      const pageInfo = await page.evaluate(() => [
        document.documentElement.scrollWidth - innerWidth,
        document.querySelectorAll(".katex").length,
        document.querySelectorAll(".series-neighbors a").length,
      ]);
      assert.equal(pageInfo[0], 0);
      if (!before && i === 3) assert.equal(pageInfo[1], 2);
      assert(pageInfo[2]);
      if (width === 320 && theme === "light")
        await page.screenshot({
          path: file + ".jpg",
          quality: 77,
          fullPage: true,
        });
      for (let j = 0; j < count; j++) {
        const img = imgs.nth(j);
        await img.evaluate((el) => el.decode());
        const data = await img.evaluate(async (el) => {
          const src = el.currentSrc,
            w = el.clientWidth;
          let min = null,
            max = null;
          if (src.endsWith(".svg")) {
            const svg = new DOMParser().parseFromString(
              await (await fetch(src)).text(),
              "image/svg+xml",
            ).documentElement;
            const host = document.createElement("div");
            host.style = "position:fixed;visibility:hidden";
            document.body.append(host);
            const shadow = host.attachShadow({ mode: "open" });
            shadow.append(svg);
            const sizes = Array.from(
              svg.querySelectorAll("text,tspan"),
              (t) =>
                (parseFloat(getComputedStyle(t).fontSize) * w) /
                svg.viewBox.baseVal.width,
            );
            if (sizes.length) {
              min = +Math.min(...sizes).toFixed(1);
              max = +Math.max(...sizes).toFixed(1);
            }
            host.remove();
          }
          return [src.split("/").pop(), w, min, max];
        });
        rows.push([i, width, theme, j + 1, ...data]);
        if (!before && (await img.evaluate((el) => !!el.closest("picture"))))
          assert.equal(data[0].includes("mobile"), width !== 720);
        if (theme === "light" && [320, 720, 350].includes(width))
          await img.screenshot({ path: file + "-" + (j + 1) + ".png" });
        if (before) continue;
        await img.evaluate((el) => el.scrollIntoView({ block: "center" }));
        const y = await page.evaluate(() => scrollY);
        const a = img.locator("xpath=ancestor::a[1]");
        if (width === 720) await a.press("Enter");
        else await img.tap();
        const viewer = page.locator("#figure-viewer[open]");
        await viewer.waitFor();
        const pic = viewer.locator("img");
        await pic.evaluate((el) => el.decode());
        assert((await pic.getAttribute("src")).endsWith("/" + data[0]));
        await page.keyboard.press("+");
        await page.keyboard.press("ArrowRight");
        if (width === 320 && theme === "dark") {
          const touch = (type, xs) =>
            cdp.send("Input.dispatchTouchEvent", {
              type,
              touchPoints: xs.map((x) => ({ x, y: 350 })),
            });
          const transform = () => pic.evaluate((el) => el.style.cssText);
          const old = await transform();
          await touch("touchStart", [120, 240]);
          await touch("touchMove", [95, 265]);
          await touch("touchEnd", []);
          await page.waitForTimeout(50);
          assert.notEqual(await transform(), old);
          const pinched = await transform();
          await touch("touchStart", [200]);
          await touch("touchMove", [140]);
          await touch("touchEnd", []);
          await page.waitForTimeout(40);
          assert.notEqual(await transform(), pinched);
          await page.screenshot({
            path: file + "-zoom-" + (j + 1) + ".jpg",
            quality: 90,
          });
        }
        if (width === 720 || (width === 320 && theme === "dark"))
          await page.keyboard.press("Escape");
        else await viewer.locator("[data-close]").tap();
        await page.waitForFunction(
          () => document.activeElement?.matches(".article-figure a"),
          null,
          { timeout: 3000 },
        );
        assert(Math.abs((await page.evaluate(() => scrollY)) - y) < 2);
      }
    }
  }
  console.log(i, rows.filter((x) => x[0] === i).length);
  await page.close();
}
for (const group of [[0, 1, 2, 3, 4, 5, 6]]) await Promise.all(group.map(run));
fs.writeFileSync(dir + mode + ".json", JSON.stringify(rows.sort(), null, 1));
await browser.close();
