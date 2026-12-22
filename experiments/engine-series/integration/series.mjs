import { Figure } from "../../../tools/figures/core.mjs";
import { renderTrainerFigures } from "../../../tools/figures/trainer.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const dir = process.env.FIGURE_OUTPUT_URL
  ? new URL("zae-engine/", process.env.FIGURE_OUTPUT_URL)
  : new URL("./candidates/", import.meta.url);
mkdirSync(dir, { recursive: true });
if (process.env.FIGURE_OUTPUT_URL) renderTrainerFigures(dir);
const blue = "#deebf7",
  green = "#d7eee6",
  gold = "#fbe8c9",
  gray = "#f3f7fa",
  ink = "#243e51",
  teal = "#126954",
  navy = "#305f91",
  amber = "#925311",
  rule = "#afc4d1";
let f;
function start(h) {
  f = new Figure(540, h);
}
function save(id) {
  writeFileSync(new URL(id + ".svg", dir), f.svg());
}
function t(
  x,
  y,
  s,
  size = 16,
  c = ink,
  b = false,
  anchor = "middle",
  mono = false,
) {
  f.add(
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${b ? 700 : 400}" text-anchor="${anchor}" fill="${c}" font-family="${mono ? "Consolas,Liberation Mono,monospace" : "Arial,Noto Sans CJK KR,sans-serif"}">${s}</text>`,
  );
}
function r(x, y, w, h, c = gray, stroke = "none", rx = 5) {
  f.add(
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" stroke="${stroke}"/>`,
  );
}
function path(d, c = rule, w = 1.4, dash = "") {
  f.add(
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || "none"}" fill="none"/>`,
  );
}
const arrow = (d) => f.path(d, true);
const head = (x, y, s) => t(x, y, s, 18, ink, true);
function code(x, y, s, size = 15, c = ink) {
  t(x, y, s, size, c, false, "middle", true);
}
function op(x, y, w, s, c = blue, size = 15) {
  r(x - w / 2, y - 15, w, 30, c, rule);
  code(x, y + 5, s, size);
}
function map(x, y, w, h = w, d = 3) {
  f.tensor(x - w / 2 - 2 * (d - 1), y - h / 2 + 2 * (d - 1), w, h, d);
}
function dot(x, y, s, c = gold) {
  f.add(`<circle cx="${x}" cy="${y}" r="14" fill="${c}" stroke="${rule}"/>`);
  t(x, y + 6, s, 19, ink, true);
}
const wave = readFileSync(
  new URL("../data/01-waveform.csv", import.meta.url),
  "utf8",
)
  .trim()
  .split("\n")
  .slice(1)
  .map((row) => row.split(",").map(Number));
function plot(values, x, y, w, h, c) {
  const min = Math.min(...values),
    max = Math.max(...values);
  path(
    values
      .map(
        (v, i) =>
          (i ? "L" : "M") +
          (x + (i * w) / (values.length - 1)).toFixed(2) +
          " " +
          (y + h - (h * (v - min)) / (max - min)).toFixed(2),
      )
      .join(""),
    c,
    1.15,
  );
}
start(293);
head(103, 32, "Dataset");
head(369, 32, "실험별 입력과 목표");
r(14, 92, 178, 127, gray);
code(103, 118, "{x, y, id}");
plot(
  wave.slice(0, 512).map((a) => a[2]),
  26,
  132,
  154,
  55,
  navy,
);
t(103, 208, "ECG · lead II", 14);
for (const [i, name, data] of [
  [0, "분류", "x  →  class"],
  [1, "구간 분할", "x[t]  →  y[t]"],
  [2, "복원", "noisy  →  clean"],
]) {
  const y = 72 + i * 83;
  if (i === 0) path("M192 155H220 M220 72V238", "#587487", 1.7);
  arrow(`M220 ${y}H253`);
  r(256, y - 31, 270, 65, i === 1 ? green : blue);
  t(304, y + 5, name, 16, ink, true);
  code(432, y + 5, data, 15);
}
save("branches");
start(506);
const chunks = readFileSync(
  new URL("../data/01-chunks.csv", import.meta.url),
  "utf8",
)
  .trim()
  .split("\n")
  .slice(1)
  .map((line) => line.split(",").map(Number));
const X = (i) => 119 + (408 * i) / wave.length;
for (const [i, label, unit] of [
  [0, "원본", "mV"],
  [1, "필터", "1–40 Hz"],
  [2, "정규화", "0 – 1"],
  [3, "라벨", "0, 1, 2"],
]) {
  const y = 10 + i * 94,
    values = wave.map((a) => a[i + 2]);
  r(119, y, 408, 84, gray);
  t(58, y + (i < 2 ? 24 : 36), label, 21, ink, true);
  t(58, y + (i < 2 ? 48 : 62), unit, 17, navy);
  for (const [, start] of chunks)
    path(`M${X(start)} ${y}v84`, rule, 1.3, "4 3");
  if (i < 3) {
    plot(values, X(0), y + 7, X(wave.length - 1) - X(0), 70, i ? teal : navy);
    if (i < 2)
      t(
        58,
        y + 72,
        Math.min(...values).toFixed(1) + " ~ " + Math.max(...values).toFixed(1),
        16,
      );
  } else {
    for (const [j, v] of values.entries())
      if (v && values[j - 1] !== v) {
        let end = j + 1;
        while (values[end] === v) end++;
        r(
          X(j),
          y + 76 - v * 34,
          X(end) - X(j),
          v * 34,
          v === 1 ? navy : amber,
          "none",
          0,
        );
      }
  }
}
for (const sec of [0, 5, 10])
  t(
    X(250 * sec),
    402,
    sec + " s",
    17,
    ink,
    false,
    sec === 10 ? "end" : "middle",
  );
t(58, 454, "창 시작", 20, ink, true);
t(58, 480, "인덱스", 16);
for (const [i, start, end] of chunks) {
  const x = X(start),
    y = 417 + (i % 2) * 40,
    w = X(end + 1) - x;
  r(x, y, w, 35, i % 2 ? green : blue, rule, 3);
  t(x + w / 2, y + 24, start, w < 50 ? 16 : 20, ink, true);
}
save("ecg");
start(290);
head(270, 28, "세 기록을 필드별로 모으는 예");
for (const [i, key, shape, out] of [
  [0, "x", "6 × 512", "[3, 6, 512]"],
  [1, "y", "6 × 512", "[3, 6, 512]"],
  [2, "fn", "", "[A, B, C]"],
]) {
  const x = 162 + 143 * i;
  code(x, 60, key, 18, navy);
  for (let k = 0; k < 3; k++) {
    r(x - 66, 72 + k * 37, 132, 32, i === 2 ? gray : blue);
    code(x, 94 + k * 37, shape || ["A", "B", "C"][k]);
    if (!i) t(47, 94 + k * 37, "샘플 " + (k + 1), 15);
  }
  arrow(`M${x} 183v30`);
  r(x - 66, 218, 132, 36, green);
  code(x, 241, out);
  t(x, 277, i === 2 ? "list" : "stack", 14, teal);
}
save("batch");
start(393);
head(270, 28, "ResNet  ·  입력 3 × 224 × 224");
for (const [i, label] of [
  "Stem",
  "S1",
  "S2",
  "S3",
  "S4",
  "Pool",
  "FC",
].entries()) {
  const x = 43 + i * 76,
    w = [43, 43, 32, 23, 15, 5, 6][i];
  t(x, 60, label, 16, ink, true);
  if (i < 6) map(x, 107, w, i === 5 ? 26 : w, i + 2 > 5 ? 5 : i + 2);
  else f.matrix(x - 5, 77, 10, 1, 6);
  if (i < 6)
    arrow(
      `M${x + [23.5, 25.5, 22, 19.5, 15.5, 10.5][i]} 107H${x + 76 - [25.5, 22, 19.5, 15.5, 10.5, 5][i] - 3}`,
    );
  t(x, 165, ["56²", "56²", "28²", "14²", "7²", "1²", "10"][i], 16, navy, true);
}
path("M12 180H528");
for (const [i, name, counts] of [
  [0, "18", [2, 2, 2, 2]],
  [1, "34", [3, 4, 6, 3]],
  [2, "50", [3, 4, 6, 3]],
]) {
  const y = 203 + i * 62;
  r(12, y - 14, 516, 55, i === 2 ? green : gray);
  t(44, y + 18, name, 19, ink, true);
  for (let j = 0; j < 4; j++) {
    const x = 119 + j * 76;
    t(x, y + 6, "× " + counts[j], 15);
    t(x, y + 29, 64 * (i === 2 ? 4 : 1) * 2 ** j, 16, navy, true);
  }
  code(458, y + 17, i === 2 ? "Bottleneck" : "BasicBlock");
}
save("stages");
start(350);
for (const [x, title, n, ks] of [
  [135, "BasicBlock", 64, [3, 3]],
  [405, "Bottleneck", 256, [1, 3, 1]],
]) {
  r(x - 123, 7, 246, 335, gray);
  head(x, 33, title);
  code(x, 60, n + " × 56 × 56");
  const ys = ks.length === 2 ? [111, 197] : [104, 158, 212];
  path(`M${x} 66V69H${x + 99}V267H${x + 42}`, navy, 1.7);
  for (const [i, k] of ks.entries()) {
    const y = ys[i],
      last = i === ks.length - 1;
    if (i) arrow(`M${x} ${ys[i - 1] + 16}V${y - 18}`);
    else arrow(`M${x} 66V${y - 18}`);
    op(x, y, 136, k + "×" + k + "  →  " + (last ? n : 64), last ? green : blue);
    map(x - 94, y, 18, 22, last && n === 256 ? 5 : 2);
  }
  arrow(`M${x} ${ys.at(-1) + 16}V250`);
  dot(x, 267, "+");
  arrow(`M${x + 42} 267H${x + 17}`);
  t(x, 304, "ReLU", 15, teal, true);
  code(x, 328, n + " × 56 × 56");
}
save("blocks");
function trees(id, titles, rows) {
  start(75 + rows.length * 44);
  for (const i of [0, 1]) {
    const x = 8 + i * 266;
    r(x, 6, 258, rows.length * 44 + 60, gray);
    head(x + 129, 35, titles[i]);
    for (const [j, row] of rows.entries()) {
      const s = row[i],
        y = 69 + 44 * j;
      if (!s) continue;
      if (row[0] !== row[1]) r(x + 7, y - 21, 244, 32, i ? green : blue);
      const level = s.search(/\S/);
      if (level) path(`M${x + 8 + 14 * level} ${y - 31}v26h10`, rule, 1.6);
      t(
        x + 15 + (level ? 18 + 14 * level : 0),
        y,
        s.trim(),
        14,
        ink,
        !level,
        "start",
        true,
      );
    }
  }
  save(id);
}
trees(
  "injection",
  ["삽입 전", "삽입 후"],
  [
    ["body.0.0", "body.0.0"],
    [" BasicBlock", " Sequential"],
    ["  Conv → Conv", "  0 BasicBlock"],
    ["  Add → ReLU", "    Add → ReLU"],
    ["", "  1 SE · 64 → 8 → 64"],
  ],
);
trees(
  "encoder",
  ["CNNBase", "AutoEncoder.encoder"],
  [
    ["stem", "stem"],
    [" Conv7 + MaxPool", " Identity"],
    ["body.0.0", "body.0.0"],
    [" Conv3 · 8 → 8", " Conv3 · 1 → 8"],
    ["body.1 … body.3", "body.1 … body.3"],
    ["pool → fc", "pool → fc"],
    [" 클래스 점수", " 반환값 미사용"],
  ],
);
trees(
  "se-tree",
  ["신호 · 1D", "영상 · 2D"],
  [
    ["SE1d", "SE1d"],
    [" pool AdaptiveAvgPool1d", " pool AdaptiveAvgPool2d"],
    [" fc    Conv1d", " fc    Conv2d"],
    [" relu  ReLU", " relu  ReLU"],
    [" fc2   Conv1d", " fc2   Conv2d"],
    [" sigmoid  Sigmoid", " sigmoid  Sigmoid"],
  ],
);
start(561);
head(96, 27, "Encoder");
head(231, 27, "Skip · relu2 입력");
head(390, 27, "Decoder Block");
code(100, 56, "1 × 32²");
code(437, 56, "2 × 32²");
for (let i = 0; i < 4; i++) {
  const y = 104 + i * 99,
    c = 8 * 2 ** i,
    w = 42 - i * 7,
    half = w / 2 + 2 * (i + 1),
    side = 32 / 2 ** i;
  for (const x of [100, 437]) {
    map(x, y, w, w, 2 + i);
    code(x === 100 ? 36 : 502, y + 5, c + "×" + side + "²", 15);
  }
  arrow(`M${100 + half} ${y}H225`);
  code(181, y - 11, c + " ch", 15, navy);
  dot(242, y, "∥", green);
  arrow(`M256 ${y}H281`);
  op(338, y, 108, 2 * c + " → " + c, green, 16);
  arrow(`M392 ${y}H${434 - half}`);
  if (i < 3) arrow(`M100 ${y + half}V${y + 99 - (half - 1.5) - 3}`);
  const mid = y + 49;
  if (i < 3) path(`M437 ${y + 99 - (half - 1.5)}V${mid}H402`, "#587487", 1.7);
  op(338, mid, 128, "up " + 2 * c + "→" + c, blue, 15);
  arrow(`M274 ${mid}H242V${y + 17}`);
}
arrow("M100 61V78");
arrow("M437 81V60");
arrow("M100 420V504H166");
op(238, 504, 138, "Bottleneck", gold);
arrow("M307 504H437V450H405");
code(100, 530, "64 × 2²");
t(100, 552, "Stage 4 출력", 16);
code(385, 530, "128 × 2²");
t(380, 552, "up · 해상도 두 배", 15);
save("skip");

start(529);
map(270, 33, 32, 32, 5);
code(386, 38, "[2,64,2,2]");
arrow("M270 57V75");
op(270, 93, 136, "flatten");
code(405, 98, "[2,256]");
path("M270 108V126H96", "#587487", 1.7);
arrow("M96 126V144");
arrow("M270 126V144");
for (const [x, name, val] of [
  [96, "fc_mu", "μ"],
  [270, "fc_logvar", "log σ²"],
  [444, "ε ~ N(0,I)", "ε"],
]) {
  if (x !== 444) op(x, 162, 140, name, blue, 17);
  else code(x, 168, name, 17, teal);
  code(x, 205, val + "  [2,5]", 16);
  arrow(`M${x} 214V236`);
}
op(270, 254, 434, "z = μ + exp(½ log σ²) ⊙ ε", green, 18);
arrow("M270 269V301");
code(370, 291, "[2,5]");
op(270, 319, 136, "fc_z", blue, 17);
code(405, 324, "[2,256]");
arrow("M270 334V366");
t(205, 356, "reshape", 16);
map(270, 393, 32, 32, 5);
code(386, 398, "[2,64,2,2]");
arrow("M270 417V437");
op(270, 455, 276, "Bottleneck → Decoder", green, 16);
arrow("M270 470V492");
code(270, 517, "[2,2,32,32]", 17);
save("latent");
start(356);
for (const i of [0, 1]) {
  const y = 78 + 172 * i;
  head(42, y - 49, i ? "2D" : "1D");
  code(143, y - 49, i ? "64 × 56²" : "64 × 128");
  map(47, y, 44, i ? 38 : 12, 4);
  for (const [j, label, n] of [
    [0, "GAP", 64],
    [1, "fc + ReLU", 8],
    [2, "fc2 + σ", 64],
  ]) {
    const x = 144 + j * 107;
    arrow(`M${j ? x - 100 : 75} ${y}H${x - 9}`);
    f.matrix(
      x - 6,
      y - (n === 8 ? 13 : 26),
      n === 8 ? 2 : 4,
      1,
      13,
      n === 8 ? [0, 1] : [],
    );
    code(x, y + 49, label, 14);
    code(x, y + 69, n + (i ? "×1×1" : "×1"), 14, teal);
  }
  arrow(`M365 ${y}H414`);
  dot(431, y, "×");
  arrow(`M445 ${y}H470`);
  map(499, y, 40, i ? 38 : 12, 4);
  arrow(`M47 ${y - (i ? 25 : 12)}V${y - 36}H431V${y - 17}`);
  t(375, y - 49, "원본 x", 14, navy);
}
path("M10 162H530");
save("gates");
start(242);
head(99, 34, "입력");
head(394, 34, "평균");
f.matrix(33, 53, 3, 3, 44);
for (let j = 0; j < 9; j++)
  t(55 + (j % 3) * 44, 81 + 44 * Math.floor(j / 3), j + 1, 19);
for (const [i, y] of [
  [0, 76],
  [1, 161],
]) {
  arrow(`M166 ${y}H${i ? 323 : 370}`);
  t(242, y - 13, i ? "높이만" : "높이 × 너비", 16, ink, true);
  for (let j = 0; j < (i ? 3 : 1); j++) {
    const x = 395 + (i ? j - 1 : 0) * 47;
    r(x - 22, y - 22, 44, 44, i ? gold : green);
    t(x, y + 6, i ? j + 4 : 5, 19, ink, true);
  }
  code(395, y + 44, i ? "1 × 3" : "1 × 1");
}
t(100, 213, "3 × 3");
save("mean");
start(328);
for (const i of [0, 1]) {
  const x = 137 + 266 * i;
  r(x - 128, 6, 255, 315, gray);
  head(x, 34, i ? "1D · 신호" : "2D · 영상");
  code(x - 60, 64, i ? "1×256" : "1×32²");
  code(x + 60, 64, i ? "2×256" : "2×32²");
  for (let j = 0; j < 4; j++) {
    const y = 100 + j * 49,
      w = 29 - 4 * j,
      h = i ? 8 : w,
      dx = w / 2 + 2;
    for (const a of [-1, 1]) map(x + a * 76, y, w, h, 2);
    arrow(`M${x - 76 + dx} ${y}H${x + 76 - dx - 3}`);
    code(
      x,
      y - 8,
      8 * 2 ** j + "×" + (i ? 256 / 2 ** j : 32 / 2 ** j + "²"),
      13,
    );
    if (j < 3) {
      arrow(`M${x - 76} ${y + h / 2 + 2}V${y + 49 - (i ? 8 : w - 4) / 2 - 5}`);
      arrow(`M${x + 76} ${y + 49 - (i ? 8 : w - 4) / 2 - 2}V${y + h / 2 + 5}`);
    }
  }
  arrow(`M${x - 76} ${i ? 253 : 257.5}V286H${x + 76}V${i ? 256 : 260.5}`);
  code(x, 309, i ? "128 × 16" : "128 × 2²", 14);
}
save("transfer");
start(290);
head(153, 32, "Warmup");
head(372, 32, "Cosine annealing");
path("M57 46V205H513", ink);
path("M62 185L232 61", navy, 3);
r(241, 46, 25, 158, gray);
path("M254 47V205", amber, 1.7, "4 4");
path(
  Array.from(
    { length: 101 },
    (_, j) =>
      (j ? "L" : "M") +
      (274 + 2.25 * j) +
      " " +
      (134 - 51 * Math.cos((Math.PI * j) / 100)),
  ).join(""),
  teal,
  3,
);
t(26, 61, "LR", 16, ink, true);
t(254, 231, "정책 전환");
t(474, 231, "Iteration", 15);
r(52, 248, 460, 35, gold);
t(
  282,
  271,
  "개념도  ·  전환 전후의 학습률은 설정에 따라 달라진다",
  16,
  ink,
  true,
);
save("schedule");
start(248);
for (const [i, label, ints] of [
  [0, "정답", [[10, 40]]],
  [1, "A", [[10, 32]]],
  [
    2,
    "B",
    [
      [10, 21],
      [29, 40],
    ],
  ],
]) {
  const y = 35 + i * 66;
  t(40, y + 6, label, 17, ink, true);
  r(81, y - 15, 380, 30, gray);
  r(157, y - 15, 228, 30, gold, "none", 0);
  for (const [a, b] of ints) {
    r(81 + a * 7.6, y - 15, (b - a) * 7.6, 30, i ? green : blue, "none", 0);
    code(81 + (a + b) * 3.8, y + 5, "[" + a + "," + b + ")", 14);
  }
  if (i) t(497, y + 5, "84%", 16, teal, true);
}
for (let j = 0; j <= 5; j++) {
  path(`M${81 + 76 * j} 187V204`, rule, 1.2);
  t(81 + 76 * j, 226, j * 10, 14);
}
save("accuracy");
start(302);
for (const [i, l] of [
  [0, "겹침"],
  [1, "분리"],
]) {
  const y = 52 + i * 146,
    b = i ? 342 : 246,
    a = i ? 232 : 321;
  t(41, y + 27, l, 16, ink, true);
  path(`M94 ${y - 10}v-12h382v12`, ink);
  code(285, y - 28, "C");
  r(94, y, a - 94, 24, blue);
  code(132, y + 17, "A");
  r(b, y + 28, 476 - b, 24, green);
  code(435, y + 45, "B");
  r(Math.min(a, b), y, Math.abs(a - b), 52, gold, "none", 0);
  t((a + b) / 2, y + 32, i ? "빈 구간" : "A ∩ B", 15, amber, true);
  t(
    285,
    y + 79,
    i
      ? "교집합 = ∅     ·     GIoU < 0".replace("<", "&lt;")
      : "합집합 = C     ·     GIoU = IoU",
    16,
  );
}
save("giou");
start(310);
for (const [i, title] of ["P → G", "G → P", "F ∩ R"].entries()) {
  const x = 91 + i * 179;
  r(x - 85, 8, 170, 291, gray);
  head(x, 38, title);
  for (const [j, s] of ["P1", "P2", "P3"].entries())
    op(x - 52, 79 + j * 71, 46, s, i === 2 && j === 1 ? gold : blue);
  for (const [j, s] of ["G1", "G2"].entries())
    op(x + 52, 79 + j * 142, 46, s, green);
  for (const y of [79, 221]) {
    if (i !== 1) arrow(`M${x - 29} ${y - (i === 2 ? 5 : 0)}h55`);
    if (i) arrow(`M${x + 29} ${y + (i === 2 ? 5 : 0)}h-55`);
  }
  if (i === 2) t(x + 22, 156, "미매칭", 17, amber, true);
  if (!i) arrow(`M${x - 29} 150L${x + 46} 97`);
  t(x, 277, ["정방향 3쌍", "역방향 2쌍", "상호 대응 2쌍"][i], 15, ink, true);
}
save("matching");
start(237);
for (const [i, s] of ["정답", "예측"].entries()) {
  const y = 18 + 52 * i;
  t(46, y + 21, s, 17, ink, true);
  r(90, y, 423, 32, gray);
  r(119, y, 125, 32, i ? green : blue);
  t(181, y + 22, i ? "P1" : "G1");
  r(339, y, 125, 32, i ? "white" : blue, i ? amber : "none");
  t(401, y + 22, i ? "누락" : "G2", 16, i ? amber : ink);
}
for (const [i, n, label, v] of [
  [0, 1, "매칭 내 정확도", "1/1 · 100%"],
  [1, 0.5, "정답 포함률", "1/2 · 50%"],
  [2, 2 / 3, "검출 F1", "2/3 · 66.7%"],
]) {
  const x = 96 + 174 * i;
  t(x, 150, label, 16, ink, true);
  r(x - 72, 164, 144, 12, gray);
  r(x - 72, 164, 144 * n, 12, i ? blue : green);
  code(x, 207, v, 16);
}
save("detection");

// Adapt the two owner concepts from ../render.mjs.
{
  const blue = "#e1eaf4",
    green = "#d4e7dc",
    orange = "#f6e7d0",
    gray = "#f3f6fa",
    ink = "#718496";
  function panel(height) {
    const f = new Figure(480, height);
    f.add(
      '<defs><marker id="a" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#718496"/></marker></defs>',
    );
    const rect = (x, y, w, h, color = blue, dashed = false) =>
      f.add(
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${color}" stroke="#a8b9ca"${dashed ? ' stroke-dasharray="4 3"' : ""}/>`,
      );
    const text = (x, y, str, size = 14, weight = 400, anchor = "middle") =>
      f.add(
        `<text x="${x}" y="${y}" font-family="Consolas,Liberation Mono,monospace" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="#304b49">${str}</text>`,
      );
    const line = (d, color = ink, arrow = true) =>
      f.add(
        `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.4"${arrow ? ' marker-end="url(#a)"' : ""}/>`,
      );
    const legend = (xs, y, labels, size) =>
      xs.forEach((x, i) => {
        rect(x, y, 13, 13, [blue, green, orange][i]);
        text(x + 20, y + 11, labels[i], size, 400, "start");
      });
    const save = (id) =>
      writeFileSync(
        new URL(id + ".svg", dir),
        f.svg().replace("<svg ", `<svg width="480" height="${height}" `),
      );
    return {
      rect,
      text,
      line,
      legend,
      save,
      dashed: (d) =>
        f.add(
          `<path d="${d}" stroke="#609481" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>`,
        ),
    };
  }

  {
    const { rect, text, line, legend, save } = panel(443);
    rect(8, 8, 464, 397, gray);
    text(22, 31, "Trainer.run()", 18, 700, "start");
    text(450, 30, "Epoch 반복", 13, 400, "end");
    rect(24, 44, 432, 37);
    text(240, 67, "Train epoch → Validation (optional)");
    line("M240 81V96");
    rect(24, 98, 432, 247);
    text(38, 120, "run_epoch()", 16, 700, "start");
    text(442, 119, "Batch 반복", 13, 400, "end");
    rect(38, 133, 404, 198, "white");
    text(51, 155, "run_batch()", 16, 700, "start");
    line("M240 160V171H142V183");
    line("M240 171H338V183");
    for (const [x, title, mode, method, note] of [
      [142, "Training", "train", "train", "backward → step"],
      [338, "Evaluation", "eval", "test", "no_grad context"],
    ]) {
      rect(x - 92, 184, 184, 111, gray);
      text(x, 202, title, 14, 700);
      text(x, 222, "model." + mode + "()", 13);
      if (mode === "eval") {
        rect(x - 86, 228, 172, 62, "#ffffff", true);
        text(x, 243, "torch.no_grad()", 12);
        rect(x - 80, 251, 160, 31, green, true);
        text(x, 271, "test_step(batch)", 13.5);
        continue;
      }
      rect(x - 84, 231, 168, 30, green, true);
      text(x, 250, method + "_step(batch)", 13.5);
      text(x, 281, note, 12.5);
    }
    line("M142 295V302H240 M338 295V302H240V307", ink, false);
    rect(130, 307, 220, 18);
    text(240, 320, "logging(step_dict)", 12.5);
    line("M240 345V359");
    rect(24, 361, 432, 30, orange);
    text(240, 380, "check_better()");
    legend(
      [12, 169, 316],
      418,
      ["공통 실행 구조", "실험별 구현", "결과 평가"],
      12,
    );
    save("trainer-hierarchy");
  }

  {
    const { rect, text, line, legend, save, dashed } = panel(437);
    for (const x of [120, 360]) {
      const mixed = x === 360;
      text(x, 22, mixed ? "PrecisionMixer" : "Base Trainer", 16, 700);
      rect(x - 112, 35, 224, 363, gray);
      function step(y, h, ty, str, size, color, end, w = 200, from = y + h) {
        rect(x - w / 2, y, w, h, color);
        text(x, ty, str, size);
        if (end) line(`M${x} ${from}V${end}`);
      }

      if (mixed) {
        rect(258, 86, 204, 122, "#edf5f0", true);
        text(266, 100, "autocast", 12, 400, "start");
      }
      step(48, 30, 67, "optimizer.zero_grad()", 13.5, blue, 102);
      step(
        105,
        36,
        127,
        "train_step(batch)",
        14,
        mixed ? green : blue,
        169,
        mixed ? 188 : 200,
        141,
      );
      step(
        172,
        29,
        191,
        'step_dict["loss"]',
        14,
        orange,
        216,
        mixed ? 188 : 200,
      );
      step(
        219,
        31,
        239,
        mixed ? "scale(loss).backward()" : "loss.backward()",
        mixed ? 12.5 : 14,
        mixed ? green : blue,
        264,
      );
      step(
        267,
        31,
        287,
        mixed ? "scaler.step(optimizer)" : "optimizer.step()",
        13,
        mixed ? green : blue,
        mixed ? 314 : 360,
      );
      if (mixed) step(317, 29, 336, "scaler.update()", 13.5, green, 360);
      step(363, 26, 380, "logging(step_dict)", 12, blue);
    }
    dashed("M220 123H266 M220 234H260 M220 282H260");
    legend(
      [24, 164, 324],
      410,
      ["기존 실행", "변경된 실행", "공통 Loss"],
      12.5,
    );
    save("precision-mixer");
  }
}
