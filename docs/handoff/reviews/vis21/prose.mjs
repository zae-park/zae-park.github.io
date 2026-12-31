import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const routes = [
  ...new Set(JSON.parse(fs.readFileSync(dir + "static.json")).map((r) => r[1])),
];
const base = process.env.BASE || "http://localhost:8021/dev";
const data = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 850 } });
for (const [i, url] of routes.entries()) {
  await page.goto(base + url);
  await page.evaluate(() => document.fonts.ready);
  const report = await page.evaluate(() => {
    const article = document.querySelector(".prose");
    const all = (s) => [...article.querySelectorAll(s)];
    const broken = all('a[href^="#"]')
      .filter(
        (a) => !document.getElementById(decodeURIComponent(a.hash.slice(1))),
      )
      .map((a) => a.hash);
    const math = all("annotation").map((el) => el.textContent);
    const names = all("figure.article-figure").map(
      (f) => f.querySelector("figcaption").innerText,
    );
    return {
      sections: all("h2,h3").map((h) => h.innerText),
      paragraphs: all("p").length,
      captions: names,
      math,
      broken,
      syntaxErrors: all(".katex-error").length,
      raw: article.innerText.match(/·|\*\*|\$[0-9]|!\[|<figure/g),
    };
  });
  assert(
    !report.raw && !report.broken.length && !report.syntaxErrors,
    JSON.stringify(report),
  );
  data.push({ url, ...report });
  await page
    .locator(".prose")
    .screenshot({
      path: dir + "after/" + i + "-pc.jpg",
      quality: 76,
      timeout: 60000,
    });
}
fs.writeFileSync(dir + "prose.json", JSON.stringify(data, null, 2) + "\n");
await browser.close();
