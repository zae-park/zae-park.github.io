import { chromium } from "playwright";
import { resolve } from "node:path";
import { readdirSync, writeFileSync } from "node:fs";
const root = "source/diagrams/architectural-inductive-bias",
  data = [];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage();
  await page.route("http://preview.test/*", (r) =>
    r.fulfill({
      path: resolve(root, new URL(r.request().url()).pathname.slice(1)),
      contentType: "image/svg+xml",
    }),
  );
  for (const name of readdirSync(root)) {
    await page.goto("http://preview.test/" + name);
    const info = await page.evaluate(async () => {
      await document.fonts.ready;
      const labels = [...document.querySelectorAll("text")],
        errors = [],
        sizes = [];
      const svg = document.documentElement.viewBox.baseVal;
      const bounds = labels.map((t) => {
        const s = getComputedStyle(t);
        sizes.push(parseFloat(s.fontSize));
        const ctx = document
          .createElementNS("http://www.w3.org/1999/xhtml", "canvas")
          .getContext("2d");
        ctx.font = s.fontWeight + " " + s.fontSize + " " + s.fontFamily;
        ctx.textAlign = s.textAnchor === "middle" ? "center" : s.textAnchor;
        const m = ctx.measureText(t.textContent),
          x = t.x.baseVal[0].value,
          y = t.y.baseVal[0].value;
        const box = {
          l: x - m.actualBoundingBoxLeft,
          r: x + m.actualBoundingBoxRight,
          t: y - m.actualBoundingBoxAscent,
          b: y + m.actualBoundingBoxDescent,
          label: t.textContent,
        };
        if (box.l < 0 || box.r > svg.width || box.t < 0 || box.b > svg.height)
          errors.push(box);
        return box;
      });
      for (const [i, a] of bounds.entries())
        for (const b of bounds.slice(i + 1))
          if (a.r > b.l && b.r > a.l && a.b > b.t && b.b > a.t)
            errors.push([a.label, b.label]);
      return {
        labels: labels.length,
        errors,
        minPx: [720, 350, 320].map(
          (w) => (Math.min(...sizes) * (w - 2)) / svg.width,
        ),
      };
    });
    data.push({ name, ...info });
    if (info.errors.length) console.log(name, info.errors.slice(0, 8));
  }
  writeFileSync(
    "docs/handoff/reviews/aib/geometry.json",
    JSON.stringify(data, null, 2) + "\n",
  );
  if (data.some((d) => d.errors.length)) process.exitCode = 1;
} finally {
  await browser.close();
}
