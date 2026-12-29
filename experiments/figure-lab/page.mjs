import { readFileSync } from "node:fs";
import { brief, rules, methods } from "./input.mjs";
import plans from "./plan-B.mjs";
import reviews from "./reviews.mjs";
export function page() {
  const read = (name) => readFileSync("experiments/figure-lab/" + name, "utf8");
  const escape = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const link =
    "https://github.com/zae-park/zae-park.github.io/tree/dev/experiments/figure-lab";
  function card(g, n) {
    const key = g + n,
      svg = read("svg/" + key + ".svg"),
      source = read(g + ".mjs");
    const start = source.indexOf("case " + n + ":"),
      end = source.indexOf("case " + (n + 1) + ":");
    const [features, note, cost] = reviews[key];
    const label = {
      A: "엔진 · 자율 설계",
      B: "엔진 · 지정 설계",
      C: "직접 작성한 SVG",
    }[g];
    return `<article><header><b>${g}</b> ${label}<small>${key}</small></header>
 <button class="zoom" aria-label="${key} 확대"><img width="480" height="360" alt="${brief[n - 1][0]} · ${note}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}"><span>↗</span></button>
 <div class="notes"><strong>${features}</strong><p>${note}</p>
 <details><summary>지시와 구현 검토</summary><p>${rules} ${brief[n - 1][1]}</p><p>${methods[g]} ${g === "B" ? plans[n - 1] : ""}</p><p>${cost}</p></details>
 <details><summary>생성 코드 · ${
   source
     .slice(start, end < 0 ? source.lastIndexOf("break;") + 6 : end)
     .trim()
     .split("\n").length
 }행 내외</summary>
 <a href="${link.replace("/tree/", "/blob/")}/${g}.mjs">GitHub ↗</a> · <a href="https://github.com/zae-park/zae-park.github.io/blob/0f369956a00dfbeef54a738f0484fccf7a3f23e1/experiments/figure-lab/svg/${key}.svg">첫 렌더 ↗</a><pre>${escape(source.slice(start, end < 0 ? source.lastIndexOf("break;") + 6 : end))}</pre>
 <button data-src="${key}">전체 생성기</button> <button data-src="input">공통 데이터</button></details>
 <details><summary>SVG 원문</summary><a download="${key}.svg" href="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">SVG 저장 ↓</a><pre>${escape(svg.replaceAll("><", ">\n<"))}</pre></details></div></article>`;
  }
  const body = brief
    .map(
      ([title, desc], j) =>
        `<section id="t${j + 1}"><h2><em>0${j + 1}</em> ${title}</h2><p>${desc}</p><div class="row">${[..."ABC"].map((g) => card(g, j + 1)).join("")}</div></section>`,
    )
    .join("");
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Figure Playground · 24 SVG</title><style>${read("style.css")}</style></head><body>
 <main><div class="intro"><div><strong>DEV　 /　 VISUAL STUDY　 01</strong><h1>Figure Playground</h1></div><a href="${link}">분석 보고서와 재현 방법 ↗</a></div>
 <p>같은 질문과 데이터로 만든 세 가지 그림을 비교합니다. 그림을 누르면 확대됩니다. 작은 화면에서는 가로로 넘겨 보세요.</p>
 <nav><select aria-label="실험 선택"><option value="">8개 주제 바로가기</option>${brief.map(([s], i) => '<option value="t' + (i + 1) + '">' + (i + 1) + " · " + s + "</option>").join("")}</select><small>24 SVG　 /　 480 × 360</small></nav>
 ${body}<footer>독립 생성 코드 3종 · 동일 작성자 · 8번은 합성 데이터입니다. <a href="#">맨 위로 ↑</a></footer></main>
 <dialog><header><b id="key"></b><button id="scale">2×</button><button id="close">닫기 ×</button></header><div id="pan"><img alt=""></div><pre hidden></pre></dialog>
 ${["A", "B", "C", "input"].map((k) => '<template id="code' + k + '">' + escape(read(k + ".mjs")) + "</template>").join("")}
 <script>${read("viewer.js")}</script></body></html>`;
}
