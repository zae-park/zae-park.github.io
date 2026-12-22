// Run from repository root after build:preview. Separate SVG diagnostics from the real img viewer.
import { chromium } from "playwright";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { registeredFigures } from "../../../../tools/figures/projects.mjs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const page = await browser.newPage({ viewport: { width: 360, height: 900 } });
const c = await page.context().newCDPSession(page);
await c.send("DOM.enable");
await c.send("CSS.enable");
const send = (m, params) => c.send(m, params);
async function measure(selector) {
  await page.evaluate(() => document.fonts.ready);
  const { root } = await send("DOM.getDocument");
  const { nodeIds } = await send("DOM.querySelectorAll", {
    nodeId: root.nodeId,
    selector,
  });
  const labels = await page.locator(selector).evaluateAll((nodes) =>
    nodes.map((el) => {
      const css = getComputedStyle(el);
      return [
        el.textContent.trim().slice(0, 100),
        css.fontSize,
        css.fontWeight,
        css.fontFamily,
      ];
    }),
  );
  assert.equal(nodeIds.length, labels.length);
  return Promise.all(
    nodeIds.map(async (nodeId, i) => {
      const { fonts } = await send("CSS.getPlatformFontsForNode", { nodeId });
      return [...labels[i], fonts.map((f) => [f.postScriptName, f.glyphCount])];
    }),
  );
}
const figures = registeredFigures(),
  report = {
    browser: browser.version(),
    columns: [
      "text",
      "size",
      "weight",
      "requested",
      "actual (PostScript, glyphs)",
    ],
    svg: {},
    article: {},
    individual: [],
  };
const probes = new Map();
try {
  for (const { id, output } of figures) {
    await page.setContent(readFileSync(output, "utf8"));
    const rows = await measure("svg text");
    assert(rows.length && rows.every((r) => r[4].length));
    report.svg[id] = rows;
    for (const [text, size, weight, family] of rows)
      for (const ch of text.replace(/\s/g, "")) {
        const key = JSON.stringify([family, weight, ch]);
        if (!probes.has(key)) probes.set(key, { family, weight, ch, size });
      }
  }
  await page.setContent('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  await page.evaluate(
    (items) => {
      const svg = document.querySelector("svg");
      svg.setAttribute("height", items.length * 30);
      items.forEach(({ family, weight, ch, size }, i) => {
        const text = document.createElementNS(svg.namespaceURI, "text");
        Object.assign(text.style, {
          fontFamily: family,
          fontSize: size,
          fontWeight: weight,
        });
        text.setAttribute("y", 25 + 30 * i);
        text.textContent = ch;
        svg.append(text);
      });
    },
    [...probes.values()],
  );
  const sets = new Map();
  for (const [ch, , weight, family, fonts] of await measure("svg text")) {
    const cp = ch.codePointAt(0);
    if (!sets.has(cp))
      sets.set(
        cp,
        execFileSync(
          "fc-list",
          [":charset=" + cp.toString(16), "-f", "%{postscriptname}\\n"],
          { encoding: "utf8" },
        ).split("\n"),
      );
    assert(
      fonts.length === 1 && sets.get(cp).includes(fonts[0][0]),
      JSON.stringify({ ch, family, fonts }),
    );
    report.individual.push([ch, weight, family, fonts[0][0]]);
  }
  await page.route("**/*", (route) => {
    const u = new URL(route.request().url()),
      file = "public-preview/" + u.pathname.slice(5);
    return u.hostname === "local.test" && existsSync(file)
      ? route.fulfill({ path: file })
      : route.abort();
  });
  for (const slug of new Set(figures.map((f) => f.slug))) {
    await page.goto("http://local.test/dev/2026/12/21/" + slug + "/index.html");
    const entry = {};
    for (const selector of [
      ".prose figcaption",
      ".prose pre code span span",
      ".prose p code",
      ".prose .katex-html span:not(:has(span))",
    ]) {
      const rows = await measure(selector);
      const distinct = new Map();
      for (const row of rows)
        if (row[0] && row[4].length)
          distinct.set(
            JSON.stringify([row[1], row[2], row[4].map((f) => f[0])]),
            row,
          );
      entry[selector] = [...distinct.values()];
    }
    report.article[slug] = entry;
  }
  writeFileSync(
    new URL("fonts.json", import.meta.url),
    JSON.stringify(report, null, 1) + "\n",
  );
  console.log(
    "Verified",
    figures.length,
    "SVGs,",
    probes.size,
    "character/style probes",
  );
} finally {
  await browser.close();
}
