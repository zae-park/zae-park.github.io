import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const out = fileURLToPath(new URL(".", import.meta.url));
const base = "http://127.0.0.1:8056/dev/portfolio-preview/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const approved = fs.readFileSync(
  "docs/figure-design/portfolio-visual-r1/reference.html",
  "utf8",
);
const log = [];
const errors = [];
async function review(width, theme) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme: theme,
    hasTouch: true,
  });
  page.setDefaultTimeout(8000);
  await page.route("**/*", (r) =>
    r.request().url().startsWith("http://127.0.0.1:8056/")
      ? r.continue()
      : r.abort(),
  );
  page.on("pageerror", (err) => errors.push(String(err)));
  await page.goto(base);
  const slugs = await page
    .locator(".project-title")
    .evaluateAll((els) => els.map((el) => el.dataset.project));
  assert.equal(slugs.length, 15);
  const panel = page.locator("#project-drawer");
  const story = panel.locator(".story");
  for (const slug of slugs) {
    const trigger = page.locator('.project-title[data-project="' + slug + '"]');
    await trigger.click();
    await panel.locator("#drawer-content:not([aria-busy]) .story").waitFor();
    await story
      .locator("img")
      .evaluateAll((els) => Promise.all(els.map((el) => el.decode())));
    const result = await story.evaluate(
      (el, { approved, slug }) => {
        const ref = new DOMParser()
          .parseFromString(approved, "text/html")
          .getElementById(slug);
        const content = (node) =>
          [".visual", ".caption", ".takeaways"].map(
            (s) => node.querySelector(s).textContent,
          );
        const marks = (node) =>
          Array.from(node.querySelectorAll(".track i,.mix i"), (i) => [
            i.className,
            i.style.width,
          ]);
        const s = el.querySelector(".visual");
        const rect = s.getBoundingClientRect();
        const overflow = [...el.querySelectorAll("*")]
          .filter((x) => x.clientWidth && x.scrollWidth > x.clientWidth + 1)
          .map((x) => x.className);
        return {
          text: JSON.stringify(content(el)) === JSON.stringify(content(ref)),
          bars: JSON.stringify(marks(el)) === JSON.stringify(marks(ref)),
          category: el.dataset.category,
          correctTitle:
            document.querySelector("#drawer-title").textContent ===
            ref.querySelector("h1").textContent,
          overflow,
          visualWidth: rect.width,
          images: [...el.querySelectorAll("img")].map(
            (i) => i.getAttribute("src").split("/dev/")[1],
          ),
          minFont: Math.min(
            ...[...s.querySelectorAll("*")]
              .filter((n) =>
                [...n.childNodes].some(
                  (t) => t.nodeType === 3 && t.textContent.trim(),
                ),
              )
              .map((n) => parseFloat(getComputedStyle(n).fontSize)),
          ),
          pageOverflow:
            document.documentElement.scrollWidth > innerWidth ||
            el.closest(".drawer-scroll").scrollWidth >
              el.closest(".drawer-scroll").clientWidth + 1,
        };
      },
      { approved, slug },
    );
    const record = { width, theme, slug, ...result };
    log.push(record);
    if (
      !result.text ||
      !result.bars ||
      !result.correctTitle ||
      result.overflow.length ||
      result.pageOverflow
    )
      errors.push(JSON.stringify(result));
    if ([1440, 390].includes(width) && theme === "light") {
      const h = Math.ceil(
        (await story.boundingBox()).height +
          (await panel.locator(".drawer-bar").boundingBox()).height +
          54,
      );
      await page.setViewportSize({ width, height: h + 220 });
      await panel
        .locator(".drawer-scroll")
        .evaluate((el) => (el.scrollTop = 0));
      const b = await panel.boundingBox();
      await page.screenshot({
        path: out + slug + "-" + b.width + ".jpg",
        type: "jpeg",
        quality: 88,
        clip: { x: b.x, y: 0, width: b.width, height: h },
      });
      await page.setViewportSize({ width, height: 900 });
    } else if (["agent", "cdp", "blended-transfer", "zae-vis"].includes(slug))
      await panel.screenshot({
        path: out + slug + "-" + width + "-" + theme + ".jpg",
        quality: 85,
      });
    if (width === 390 && theme === "light") {
      await panel.locator("summary").click();
      for (const link of await panel.locator("a.magnify").all()) {
        await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await link.locator("img").evaluate((el) => el.decode());
        const expected = await link
          .locator("img")
          .evaluate((el) => el.currentSrc);
        await link.tap();
        const zoom = page.locator(".portfolio-zoom[open]");
        const pic = zoom.locator("img");
        await pic.evaluate((el) => el.decode());
        assert.equal(await pic.getAttribute("src"), expected);
        const w = (await pic.boundingBox()).width;
        await page.keyboard.press("+");
        assert((await pic.boundingBox()).width > w);
        await page.keyboard.press("ArrowLeft");
        if (slug === "zae-vis" && !record.pinch) {
          const cdp = await page.context().newCDPSession(page);
          const touch = (type, ...xs) =>
            cdp.send("Input.dispatchTouchEvent", {
              type,
              touchPoints: xs.map((x, id) => ({ id, x, y: 450 })),
            });
          await touch("touchStart", 140, 250);
          await touch("touchMove", 90, 300);
          await touch("touchEnd");
          await page.waitForFunction(
            (width) => document.querySelector(".zoom-area img").width > width,
            w * 1.65,
          );
          const left = (await pic.boundingBox()).x;
          await touch("touchStart", 180);
          await touch("touchMove", 120);
          await touch("touchEnd");
          await page.waitForFunction(
            (x) =>
              document.querySelector(".zoom-area img").getBoundingClientRect()
                .left < x,
            left,
          );
          record.pinch = true;
          await page.screenshot({ path: out + "zoom-mobile.jpg", quality: 90 });
          await cdp.detach();
        }
        await page.keyboard.press("Escape");
        await zoom.waitFor({ state: "hidden" });
        assert(await panel.isVisible());
      }
    }
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    await page.waitForURL(base);
  }
  await page.close();
  console.log("PASS", width, theme);
}
try {
  for (const theme of ["light", "dark"])
    await Promise.all([1440, 768, 390, 320].map((w) => review(w, theme)));
  assert.equal(log.length, 120);
  assert(!errors.length, errors.join(", "));
} finally {
  fs.writeFileSync(out + "review.json", JSON.stringify(log, null, 2) + "\n");
  await browser.close();
}
