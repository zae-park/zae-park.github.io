import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const page = await browser.newPage();
const report = [];
mkdirSync("renders", { recursive: true });
try {
  for (let n = 1; n <= 8; n++)
    for (const group of "ABC") {
      const key = group + n;
      const svg = readFileSync("svg/" + key + ".svg", "utf8");
      await page.setContent(
        "<style>body{margin:0}svg{display:block}</style>" + svg,
      );
      const bounds = await page.evaluate(async () => {
        await document.fonts.ready;
        const boxes = [...document.querySelectorAll("text")].map((t) => {
          const { x, y, width, height } = t.getBBox();
          return { s: t.textContent, x, y, r: x + width, b: y + height };
        });
        const issues = [];
        for (const [i, t] of boxes.entries()) {
          if (t.x < 0 || t.y < 0 || t.r > 480 || t.b > 360)
            issues.push("crop " + t.s);
          for (const o of boxes.slice(i + 1))
            if (t.r > o.x && t.x < o.r && t.b > o.y && t.y < o.b)
              issues.push(t.s + " / " + o.s);
        }
        return {
          issues,
          labels: boxes.length,
          min: Math.min(
            ...[...document.querySelectorAll("text")].map(
              (t) => +t.getAttribute("font-size"),
            ),
          ),
        };
      });
      if (bounds.issues.length) console.log(key, bounds.issues);
      for (const w of [480, 320]) {
        await page.setViewportSize({ width: w, height: w * 0.75 });
        await page.locator("svg").evaluate((s, w) => {
          s.style.width = w + "px";
          s.style.height = "auto";
        }, w);
        await page.screenshot({ path: "renders/" + key + "-" + w + ".png" });
      }
      report.push({
        key,
        sha256: createHash("sha256").update(svg).digest("hex"),
        ...bounds,
      });
    }
  writeFileSync("inspection.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  await browser.close();
}
