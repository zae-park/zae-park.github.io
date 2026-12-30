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
start(478);
const g = (x) => x + 0.5 * x * (x - 1) * (x - 2),
  X = (x) => 60 + 116 * x,
  Y = (y) => 423 - 21 * y;
assert.deepEqual([0, 1, 2, 4].map(g), [0, 1, 2, 16]);
f.rect(X(2), 59, 284, 364, pale);
for (const y of [0, 4, 8, 12, 16]) {
  line(60, Y(y), 576, Y(y));
  text(31, Y(y) + 7, y + "");
}
line(60, 59, 60, 423, ink);
line(60, 423, 576, 423, ink);
for (const x of seq(5)) text(X(x), 456, String(x));
text(568, 456, "x");
text(371, 99, "외삽", true);
line(51, 29, 87, 29, blue, 4);
text(139, 36, "f(x) = x");
line(228, 29, 264, 29, gold, 4);
text(328, 36, "g(x) 3차");
dot(445, 29, ink);
text(505, 36, "관측값");
curve(
  [
    [60, 423],
    [524, Y(4)],
  ],
  blue,
);
curve(
  seq(201).map((i) => [X(i / 50), Y(g(i / 50))]),
  gold,
);
for (const x of [0, 1, 2]) dot(X(x), Y(x), ink);
for (const [y, c] of [
  [16, gold],
  [4, blue],
]) {
  dot(524, Y(y), c);
  text(556, Y(y) + 7, String(y), true);
}
save("fit");

start(334);
for (const i of [0, 1]) {
  const x = 151 + 298 * i;
  text(x, 37, i ? "선호 · Preference" : "제한 · Restriction", true);
  f.rect(x - 133, 57, 266, 202, pale);
  if (!i) f.rect(x - 110, 113, 220, 86, "#c7e8de");
  for (const j of seq(12)) {
    const a = x + ((j % 4) - 1.5) * 54,
      b = 89 + Math.floor(j / 4) * 67;
    if (i && j === 6) {
      dot(a, b, gold, 20);
      dot(a, b, "white", 14);
    }
    dot(a, b, !i && (j < 4 || j > 7) ? "#9daebb" : ink, 8);
  }
  text(x, 302, i ? "후보 유지 · 우선순위" : "허용 범위 안에서 선택");
}
save("space");

start(370);
for (const i of [0, 1, 2]) {
  const x = 104 + i * 196,
    top = (j) => x + (j - 2.5) * 30,
    bot = (j) => x + (j - 1.5) * 36;
  if (i) line(x - 98, 16, x - 98, 297);
  text(x, 38, ["완전 연결", "국소 연결", "합성곱"][i], true);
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
    line(u(t), y - 69, u(t), (x === 56 ? y + 64 : y + 10), "#92aab7", 2, "5 4");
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
text(300, 478, "■  음성 클래스       ●  양성 클래스");
save("margin");

start(480);
for (const [i, name] of ["ID · 익숙한 위치", "OOD · 새 위치"].entries()) {
  const y = 32 + i * 215;
  text(300, y, name, true);
  for (const [j, m] of ["완전 연결", "국소 연결", "합성곱"].entries()) {
    text(86, y + 43 + 39 * j, m);
    for (const k of seq(4))
      f.rect(170 + 104 * k, y + 19 + 39 * j, 92, 31, pale);
  }
  for (const [j, n] of [100, 500, 2000, 10000].entries())
    text(216 + j * 104, y + 166, String(n));
  text(87, y + 166, "표본 수 n");
}
text(300, 460, "실험 계획 · 빈칸은 모두 미측정");
save("plan");
