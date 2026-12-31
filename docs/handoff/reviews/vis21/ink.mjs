import { chromium } from "playwright";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const page = await browser.newPage();
const assets = new Set(
  JSON.parse(fs.readFileSync(dir + "after.json")).map((r) => r[4]),
);
const rows = {};
for (const line of fs
  .readFileSync(dir + "assets.sha256", "utf8")
  .trim()
  .split("\n")) {
  const path = line.split("  ")[1],
    name = path.split("/").pop();
  if (!assets.has(name) || !name.endsWith(".svg")) continue;
  await page.goto("http://localhost:8021/dev" + path.slice(6));
  rows[name] = await page.evaluate(async () => {
    await document.fonts.ready;
    const svg = document.documentElement,
      vb = svg.viewBox.baseVal;
    const box = (el) => {
      const rect = el.getBBox(),
        m = svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
      return DOMRect.fromRect({
        x: m.a * rect.x + m.e,
        y: m.d * rect.y + m.f,
        width: m.a * rect.width,
        height: m.d * rect.height,
      });
    };
    const text = [...svg.querySelectorAll("text")].filter(
      (t) => t.getBBox().width,
    );
    const rects = text.map(box);
    const collisions = [];
    const ctx = document
      .createElementNS("http://www.w3.org/1999/xhtml", "canvas")
      .getContext("2d");
    // Vertical ink extents for single-line text in the same coordinate system.
    function bounds(t) {
      if (
        t.children.length ||
        t.y.baseVal.length !== 1 ||
        t.hasAttribute("dy") ||
        t.closest("[transform]")
      )
        return null;
      const style = getComputedStyle(t);
      if (!["auto", "alphabetic"].includes(style.dominantBaseline)) return null;
      ctx.font = [
        style.fontStyle,
        style.fontWeight,
        style.fontSize,
        style.fontFamily,
      ].join(" ");
      const m = ctx.measureText(t.textContent),
        y = t.y.baseVal.getItem(0).value;
      return [y - m.actualBoundingBoxAscent, y + m.actualBoundingBoxDescent];
    }
    function gap(a, b) {
      const first = bounds(a),
        second = bounds(b);
      return first && second
        ? Math.max(first[0] - second[1], second[0] - first[1])
        : null;
    }
    rects.forEach((a, i) => {
      if (
        a.left < vb.x ||
        a.top < vb.y ||
        a.right > vb.x + vb.width ||
        a.bottom > vb.y + vb.height
      )
        collisions.push([text[i].textContent, "edge"]);
      rects.slice(i + 1).forEach((b, j) => {
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left),
          y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (x > 1 && y > 1)
          collisions.push([
            text[i].textContent,
            text[i + 1 + j].textContent,
            x,
            y,
            gap(text[i], text[i + 1 + j]),
          ]);
      });
    });
    return [text.length, collisions];
  });
}
fs.writeFileSync(dir + "ink.json", JSON.stringify(rows, null, 2));
console.log(
  Object.keys(rows).length,
  Object.values(rows).reduce((s, r) => s + r[0], 0),
  Object.entries(rows)
    .filter(([, r]) => r[1].length)
    .map(([name, r]) => [name, r[1].length]),
);
await browser.close();
