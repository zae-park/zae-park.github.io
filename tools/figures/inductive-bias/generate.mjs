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

// Compact rows at desktop width, larger type relative to the plot on phones.
start(342);
f.add(`<style>
@media(max-width:640px){text{font-size:18px}}
@media(max-width:520px){text{font-size:20px}}
@media(max-width:410px){text{font-size:22px}}
</style>`);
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
assert.deepEqual(
  candidates.map((c) => +c.value.toFixed(1)),
  [4, 1.6, 16],
);
// Each column answers one question about the same three observations.
f.rect(0, 0, 600, 45, pale);
for (const [x, label] of [
  [115, "세 점을 지나는 함수"],
  [277, "x = 4"],
  [374, "직선만"],
  [508, "계수 제곱합"],
])
  f.text(x, 30, label, { size: 17 });
for (const [i, { a, value, norm }] of candidates.entries()) {
  const y = 86 + i * 78,
    best = norm === min;
  const u = (x) => 131 + x * 22,
    v = (z) => y + 19 - z * 2.85;
  f.text(63, y + 6, i ? "a = " + String(a).replace("-", "−") : "f(x) = x");
  line(u(0), v(0), u(4), v(0), grid, 1);
  line(u(2), y - 29, u(2), y + 24, grid, 1, "3 3");
  line(u(4), v(0), u(4), v(value), grid, 1);
  f.add(
    `<polyline points="${seq(81)
      .map((j) => u(j / 20) + "," + v(polynomial(j / 20, a)))
      .join(
        " ",
      )}" fill="none" stroke="${i ? gold : blue}" stroke-width="2.8"/>`,
  );
  for (const t of [0, 1, 2]) dot(u(t), v(t), ink, 3.7);
  dot(u(4), v(value), i ? gold : blue, 4);
  f.text(277, y + 6, String(+value.toFixed(1)));
  if (i === 0) f.rect(336, y - 20, 76, 40, pale);
  f.text(374, y + 6, i ? "제외" : "선택", { weight: i ? 400 : 700 });
  line(433, y, 524, y, grid, 9);
  line(433, y, 433 + norm * 14, y, best ? green : blue, 9);
  f.text(559, y + 6, String(norm), { weight: best ? 700 : 400 });
  line(16, y + 39, 584, y + 39, grid, 1);
}
f.rect(0, 290, 296, 52, pale);
f.rect(304, 290, 296, 52, "#e4f4ee");
f.text(148, 323, "직선만 허용 → 4", { size: 17 });
f.text(452, 323, "계수 제곱합 최소 → 1.6", { size: 17 });
save("space");

start(290);
for (const i of [0, 1, 2]) {
  const x = 104 + i * 196,
    top = (j) => x + (j - 2.5) * 30,
    bot = (j) => x + (j - 1.5) * 30;
  if (i) line(x - 98, 14, x - 98, 275, grid, 1);
  f.text(
    x,
    i ? 43 : 30,
    ["Fully connected", "Locally connected", "Convolution"][i],
    { size: 19, weight: 600 },
  );
  if (!i) f.text(x, 54, "(MLP)", { size: 19 });
  f.text(x, 85, "Input 6", { size: 20 });
  const weights = new Set();
  let edges = 0;
  for (const j of seq(4))
    for (const k of seq(i ? 3 : 6)) {
      const input = i ? j + k : k;
      assert.ok(input < 6);
      weights.add(i === 2 ? k : j * 6 + input);
      line(
        top(input),
        106,
        bot(j),
        207,
        i === 2 ? [blue, green, gold][k] : "#758c9c",
        i === 2 ? 2.6 : 1.5,
      );
      edges++;
    }
  assert.equal(edges, i ? 12 : 24);
  assert.equal(weights.size, [24, 12, 3][i]);
  for (const j of seq(6)) dot(top(j), 106, ink, 8);
  for (const j of seq(4)) dot(bot(j), 207, ink, 8);
  f.text(x, 240, "Output 4", { size: 20 });
  f.text(x, 273, "Weights " + weights.size, { size: 22, weight: 600 });
}
save("weights");

// Common time axis in each column. One signal, two different targets.
start(342);
line(351, 16, 351, 320, grid, 1);
for (const [i, t] of [30, 90].entries()) {
  const x = 121 + 243 * i,
    u = (j) => x + j * 1.7;
  text(x + 108, 36, i ? "60칸 이동" : "원래 신호", true);
  // Keep the mask bottom at 212 and the outline clear of the position label.
  f.rect(u(t - 6), 75, 20.4, 137, "#e4f4ee");
  line(x, 138, u(127), 138);
  curve(
    seq(128).map((j) => [u(j), 138 - 60 * Math.exp(-(((j - t) / 5) ** 2))]),
    blue,
  );
  line(u(t), 77, u(t), 209, green, 1.5, "4 5");
  text(u(t), 65, String(t));
  line(x, 201, u(127), 201);
  line(u(t - 6), 201, u(t + 6), 201, green, 17);
  for (const j of [0, 127])
    f.text(u(j), 239, String(j), { size: 22, anchor: j ? "end" : "start" });
  text(x + 108, 310, "이벤트 있음", true);
}
text(56, 120, "입력");
text(56, 208, "분할");
text(56, 310, "분류");
line(16, 263, 584, 263, grid, 1);
save("shift");

// Same scale, same points. Each band is bounded by scores -1 and 1.
start(358);
line(300, 14, 300, 305, grid, 1);
for (const [i, m] of [0, 0.5].entries()) {
  const cx = 154 + i * 292,
    X = (x) => cx + 51 * x,
    Y = (y) => 148 - 51 * y;
  const c = i ? gold : blue;
  text(cx, 34, i ? "기울어진 경계" : "수직 경계", true);
  const edge = (d, y) => X(d + m * y) + "," + Y(y);
  f.add(
    `<polygon points="${edge(-1, -1.64)} ${edge(-1, 1.64)} ${edge(1, 1.64)} ${edge(1, -1.64)}" fill="${i ? "#fff0de" : pale}"/>`,
  );
  for (const y of [-1, 0, 1]) line(X(-2.42), Y(y), X(2.42), Y(y), grid, 1);
  for (const d of [-1, 0, 1])
    line(
      X(d - 1.64 * m),
      Y(-1.64),
      X(d + 1.64 * m),
      Y(1.64),
      c,
      d ? 1.7 : 3,
      d ? "5 4" : "",
    );
  for (const a of [-1, 1])
    for (const b of [-1, 0, 1]) {
      const x = a * (1 + Math.abs(b));
      assert(a * (x - m * b) >= 1);
      if (a === 1) dot(X(x), Y(b), blue, 7);
      else f.rect(X(x) - 6, Y(b) - 6, 12, 12, ink);
    }
  const foot = 1 / (1 + m * m);
  line(X(1 - foot), Y(m * foot), X(1), Y(0), green, 4);
  dot(X(1), Y(0), blue, 7);
  f.add(
    `<path d="M${X(0.2)} ${Y(1) - 6}l6 6 -6 6 -6 -6Z" fill="white" stroke="#733d91" stroke-width="2.5"/>`,
  );
  text(cx, 263, i ? "마진 ≈ 0.89" : "마진 = 1");
  text(cx, 299, i ? "◇  음성 예측" : "◇  양성 예측", true);
}
text(300, 340, "■ 음성     ● 양성     ◇ 새 입력 (0.2, 1)");
save("margin");

// One fit per configuration and seed. Only the evaluation input changes.
start(615);
f.text(300, 34, "Fully connected (MLP), Locally connected, Convolution", {
  size: 21,
});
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
text(300, 285, "학습한 가중치 고정", true);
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
