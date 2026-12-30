import { Figure } from "../core.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const out = new URL(
  "inductive-bias/",
  process.env.FIGURE_OUTPUT_URL ??
    new URL("../../../source/diagrams/", import.meta.url),
);
mkdirSync(out, { recursive: true });
const blue = "#1c5a99",
  green = "#007962",
  gold = "#ba531b",
  ink = "#263e54",
  grid = "#c4d3de",
  pale = "#edf5fa";
const seq = (n) => Array.from({ length: n }, (_, i) => i);
let f;
function start(h) {
  f = new Figure(600, h);
}
function save(name) {
  writeFileSync(new URL(name + ".svg", out), f.svg());
}
function text(x, y, s, b = false) {
  f.text(x, y, s, { size: b ? 24 : 22, weight: b ? 700 : 400 });
}
function dot(x, y, c, r = 7) {
  f.add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`);
}
function line(x, y, u, v, c = grid, w = 2, d = "") {
  f.add(
    `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d || "none"}"/>`,
  );
}
function curve(points, c) {
  f.add(
    `<polyline points="${points.join(" ")}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
  );
}
// The static image is also the exact initial frame of the interactive plot.
start(530);
const X = (x) => 60 + 125 * x,
  Y = (y) => 316 - 14 * y;
const polynomial = (x, a) => x + a * x * (x - 1) * (x - 2);
const initial = 0.5;
assert.deepEqual(
  [0, 1, 2, 4].map((x) => polynomial(x, initial)),
  [0, 1, 2, 16],
);
f.add(`<rect x="${X(2)}" y="68" width="250" height="384" fill="${pale}"/>`);
for (const y of [-8, -4, 0, 4, 8, 12, 16]) {
  line(X(0), Y(y), X(4), Y(y), y === 0 ? ink : grid);
  text(30, Y(y) + 7, String(y));
}
line(60, 68, 60, 452, ink);
for (const x of seq(5)) {
  line(X(x), 452, X(x), 458, ink);
  text(X(x), 483, String(x));
}
text(584, 483, "x");
text(376, 121, "외삽", true);
line(28, 30, 66, 30, blue, 5);
text(126, 38, "f(4) = 4", true);
line(205, 30, 243, 30, gold, 4);
f.add(
  '<text data-value="" x="255" y="38" font-size="24" font-weight="700" fill="' +
    ink +
    '">gₐ(4) = 16</text>',
);
dot(461, 30, ink);
text(522, 38, "관측값");
line(X(0), Y(0), X(4), Y(4), blue, 5);
const path = seq(201).map((i) => [X(i / 50), Y(polynomial(i / 50, initial))]);
f.add(
  `<polyline data-curve="" points="${path.join(" ")}" stroke="${gold}" fill="none" stroke-width="4"/>`,
);
f.add(
  `<circle data-linear-end="" cx="${X(4)}" cy="${Y(4)}" r="8" fill="${blue}"/>`,
);
f.add(
  `<circle data-end="" cx="${X(4)}" cy="${Y(16)}" r="10" stroke="${gold}" stroke-width="4" fill="none"/>`,
);
for (const i of [0, 1, 2]) dot(X(i), Y(i), ink, 8);
f.add(
  `<text data-coefficient="" x="120" y="518" text-anchor="middle" font-size="23" fill="${ink}">a = 0.5</text>`,
);
text(385, 518, "세 관측점에서 두 함수 모두 MSE = 0");
save("fit");

start(439);
text(300, 34, "세 후보의 훈련 오차는 모두 0", true);
const candidates = [0, -0.1, 0.5].map((a) => ({
  a,
  value: polynomial(4, a),
  norm: Number(((1 + 2 * a) ** 2 + (-3 * a) ** 2 + a * a).toFixed(2)),
}));
assert.deepEqual(
  candidates.map((c) => c.norm),
  [1, 0.74, 6.5],
);
const min = Math.min(...candidates.map((c) => c.norm));
line(22, 56, 578, 56);
text(78, 94, "함수");
text(202, 94, "입력 4");
text(318, 94, "선형 제한");
text(483, 94, "계수 제곱합");
line(22, 112, 578, 112);
for (const [i, { a, value, norm }] of candidates.entries()) {
  const y = 156 + i * 86;
  text(78, y - 6, i ? "gₐ(x)" : "f(x) = x", true);
  text(78, y + 23, "a = " + a);
  text(202, y + 7, String(+value.toFixed(1)));
  text(318, y + 7, a === 0 ? "✓ 허용" : "× 제외", a === 0);
  const best = norm === min;
  line(393, y, 523, y, grid, 12);
  line(393, y, 393 + norm * 20, y, best ? green : blue, 12);
  text(557, y + 7, String(norm), best);
  if (best) text(474, y + 32, "최소 · 선호", true);
  line(22, y + 49, 578, y + 49);
}
text(300, 417, "선호 기준   |   세 후보 모두 허용 · 짧을수록 우선");
save("space");

start(370);
for (const i of [0, 1, 2]) {
  const x = 104 + i * 196,
    top = (j) => x + (j - 2.5) * 30,
    bot = (j) => x + (j - 1.5) * 36;
  if (i) line(x - 98, 16, x - 98, 297);
  text(x, 38, ["완전 연결", "국소 연결", "Convolution"][i], true);
  text(x, 77, "입력 6");
  let edges = 0;
  for (const j of seq(4))
    for (const k of seq(i ? 3 : 6)) {
      line(
        top(i ? j + k : k),
        106,
        bot(j),
        230,
        i === 2 ? [blue, green, gold][k] : "#758c9c",
        i === 2 ? 3 : 1.6,
      );
      edges++;
    }
  assert.equal(edges, i ? 12 : 24);
  for (const j of seq(6)) dot(top(j), 106, ink, 9);
  for (const j of seq(4)) dot(bot(j), 230, ink, 10);
  text(x, 267, "출력 4");
  text(x, 303, "가중치 " + [24, 12, 3][i] + "개", true);
}
for (const i of seq(3)) {
  line(75 + i * 165, 342, 115 + i * 165, 342, [blue, green, gold][i], 4);
  text(159 + i * 165, 349, ["왼쪽", "중앙", "오른쪽"][i]);
}
save("weights");

start(413);
text(171, 37, "분할 · 위치 이동", true);
text(465, 37, "분류 · 판정 유지", true);
line(318, 57, 318, 370);
for (const [i, t] of [30, 90].entries()) {
  const y = 138 + i * 174;
  for (const x of [56, 350]) {
    const u = (j) => x + 1.77 * j;
    line(u(0), y, u(127), y);
    line(u(t), y - 69, u(t), x === 56 ? y + 64 : y + 10, "#92aab7", 2, "5 4");
    curve(
      seq(128).map((j) => [u(j), y - 61 * Math.exp(-(((j - t) / 5) ** 2))]),
      blue,
    );
    text(u(t), y - 73, String(t));
    if (x === 56) {
      line(x, y + 43, u(127), y + 43);
      line(u(t - 6), y + 43, u(t + 6), y + 43, green, 16);
    } else text(463, y + 53, "이벤트 있음", true);
  }
}
text(167, 395, "시간 인덱스 0–127");
text(462, 395, "시간 인덱스 0–127");
save("shift");

start(490);
const px = (x) => 300 + 96 * x,
  py = (y) => 240 - 96 * y;
f.rect(px(-1), 66, 192, 348, pale);
for (const x of [-2, -1, 0, 1, 2]) {
  line(
    px(x),
    66,
    px(x),
    414,
    x === 0 ? ink : x % 2 ? green : grid,
    x === 0 ? 4 : 2,
    x % 2 ? "8 5" : "",
  );
  text(px(x), 445, String(x));
}
for (const y of [-1, 0, 1]) {
  line(54, py(y), 546, py(y), grid);
  text(32, py(y) + 7, String(y));
}
line(px(-0.9), py(-1.8), px(0.9), py(1.8), gold, 3, "12 5 3 5");
for (const a of [-1, 1])
  for (const b of [-1, 0, 1]) {
    const x = a * (1 + Math.abs(b));
    assert(a * (x - 0.5 * b) > 0);
    if (a === 1) dot(px(x), py(b), blue, 10);
    else f.rect(px(x) - 9, py(b) - 9, 18, 18, ink);
  }
for (const [x, c, s, d] of [
  [30, ink, "최대 마진", ""],
  [238, green, "마진선", "8 5"],
  [410, gold, "다른 경계", "12 5 3 5"],
]) {
  line(x, 31, x + 43, 31, c, 4, d);
  text(x + 105, 38, s);
}
text(569, 445, "x₁");
text(30, 85, "x₂");
const ux = px(0.2),
  uy = py(1);
f.add(
  `<path d="M${ux} ${uy - 10}l10 10 -10 10 -10 -10Z" fill="white" stroke="#733d91" stroke-width="3"/>`,
);
text(300, 478, "■ 음성     ● 양성     ◇ 미관측 (0.2, 1)");
save("margin");

// One fit per configuration and seed. Only the evaluation input changes.
start(615);
text(300, 34, "완전 연결   ·   국소 연결   ·   Convolution", true);
text(300, 70, "학습 표본 수   100 / 500 / 2,000 / 10,000");
text(300, 105, "각 조합에 시드 10개", true);
line(20, 125, 580, 125);
const time = (t) => 183 + 3 * t;
function signal(y, label, start, center, color, background) {
  const end = start + 29;
  assert(center >= start && center <= end);
  text(102, y - 26, label, true);
  text(102, y + 5, start + "–" + end);
  f.rect(time(start), y - 63, time(end) - time(start), 72, background);
  line(time(0), y, time(127), y, grid);
  curve(
    seq(128).map((t) => [
      time(t),
      y - 53 * Math.exp(-(((t - center) / 5) ** 2)),
    ]),
    color,
  );
}
signal(208, "학습", 20, 30, blue, pale);
f.path("M300 224V245", true);
f.rect(135, 250, 330, 53, "#e4f4ee");
text(300, 285, "학습한 모델 하나 · 가중치 고정", true);
f.path("M135 276H20V480H40", true);
f.path("M20 372H40", true);
dot(20, 372, ink, 4);
signal(386, "ID 평가", 20, 42, blue, pale);
signal(494, "OOD 평가", 80, 90, gold, "#fff1da");
for (const t of [0, 20, 49, 80, 109, 127]) {
  line(time(t), 518, time(t), 525, ink);
  text(time(t), 552, String(t));
}
text(374, 590, "시간 인덱스");
save("plan");
