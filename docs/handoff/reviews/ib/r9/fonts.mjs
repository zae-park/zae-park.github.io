import { chromium } from "playwright";
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const data = [];
try {
  const page = await browser.newPage();
  await page.route("http://preview.test/*", (r) =>
    r.fulfill({
      path: resolve(
        "source/diagrams/inductive-bias",
        new URL(r.request().url()).pathname.slice(1),
      ),
      contentType: "image/svg+xml",
    }),
  );
  for (const name of ["fit", "space", "weights", "shift", "margin", "plan"]) {
    await page.goto("http://preview.test/" + name + ".svg");
    const h = await page.evaluate(
      () => document.documentElement.viewBox.baseVal.height,
    );
    for (const width of [720, 350, 320]) {
      const inner = width - 2;
      await page.setViewportSize({
        width: inner,
        height: Math.ceil((inner * h) / 600),
      });
      const stats = await page.evaluate(async () => {
        await document.fonts.ready;
        const labels = [...document.querySelectorAll("text")].map((t) => {
          const s = getComputedStyle(t),
            scale = t.getScreenCTM().a;
          const ctx = document
            .createElementNS("http://www.w3.org/1999/xhtml", "canvas")
            .getContext("2d");
          ctx.font = s.fontWeight + " " + s.fontSize + " " + s.fontFamily;
          const metrics = ctx.measureText(t.textContent);
          return {
            label: t.textContent,
            font: s.fontFamily,
            px: parseFloat(s.fontSize) * scale,
            inkBottom: t.y.baseVal[0].value + metrics.actualBoundingBoxDescent,
            scale,
          };
        });
        const min = Math.min(...labels.map((t) => t.px));
        const warnings = labels.filter((t) => t.px < 11.5).map((t) => t.label);
        const gaps = [...document.querySelectorAll('rect[fill="#e4f4ee"]')]
          .map((rect, i) => {
            const label = labels.find((t) => t.label === String(i ? 90 : 30));
            if (label)
              return (
                (rect.y.baseVal.value -
                  parseFloat(getComputedStyle(rect).strokeWidth) / 2 -
                  label.inkBottom) *
                label.scale
              );
          })
          .filter((n) => n != null);
        return { font: labels[0].font, min, warnings, gaps };
      });
      data.push({ name, width, ...stats });
    }
  }
  writeFileSync(
    "docs/handoff/reviews/ib/r9/fonts.json",
    JSON.stringify(data, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
