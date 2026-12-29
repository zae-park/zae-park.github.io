import { Figure } from "../core.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
const out = new URL(
  "zae-vis-phase5/",
  process.env.FIGURE_OUTPUT_URL ??
    new URL("../../../source/diagrams/", import.meta.url),
);
mkdirSync(out, { recursive: true });
const ink = "#20374a",
  blue = "#20568c",
  green = "#14634e",
  gray = "#506476",
  red = "#a33a35",
  paper = "#f3f6f9",
  active = "#e5f0fb",
  ok = "#e0f3eb",
  warn = "#fff0d7",
  stop = "#fce9e6",
  border = "#c1d1de";
let f;
function save(id) {
  writeFileSync(new URL(id + "-r1.svg", out), f.svg());
}
function band(x, y, w, h, color) {
  f.add(
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${color}"/>`,
  );
}
function label(
  x,
  y,
  s,
  c = ink,
  strong = false,
  size = 21,
  anchor = "middle",
  mono = false,
) {
  f.add(
    `<text x="${x}" y="${y}" font-family="${mono ? "Liberation Mono,monospace" : "Arial,Noto Sans CJK KR,sans-serif"}" font-size="${size}" font-weight="${strong ? 700 : 400}" text-anchor="${anchor}" fill="${c}">${s}</text>`,
  );
}
function left(x, y, s, c = ink, strong = false) {
  label(x, y, s, c, strong, 21, "start");
}
function rule(d, c = border, dash = false) {
  f.add(
    `<path d="${d}" stroke="${c}" stroke-width="2" fill="none" ${dash ? 'stroke-dasharray="6 5"' : ""}/>`,
  );
}
function dot(x, y, c, size = 8) {
  f.add(`<circle cx="${x}" cy="${y}" r="${size}" fill="${c}"/>`);
}
function title(x, y, s) {
  f.text(x, y, s, { size: 23, weight: 700 });
}
function arrow(d) {
  f.path(d, true);
}

// A message and an inspectable record, without a transfer edge.
f = new Figure(560, 385);
title(132, 37, "대화 메모");
title(410, 37, "현재 Task");
band(10, 59, 242, 117, paper);
f.add('<path d="M32 173v24l26-24" fill="#f3f6f9"/>');
left(29, 102, "“일반 가격 두 건은");
left(29, 140, "봤어요. 세 건 남음.”");
left(24, 247, "어떤 버전을 봤을까?", gray);
left(24, 288, "무엇이 남았을까?", gray);
rule("M262 14V370");
band(275, 59, 275, 239, active);
left(292, 98, "가격표 v3", blue, true);
rule("M292 116H530");
for (const [i, name, status] of [
  [0, "일반 가격 2건", "통과"],
  [1, "빈칸 1건", "대기"],
  [2, "범위 밖 2건", "대기"],
]) {
  const y = 159 + i * 54;
  left(292, y, name);
  band(466, y - 29, 70, 40, i ? paper : ok);
  label(501, y, status, i ? gray : green, true);
}
band(275, 311, 275, 59, paper);
label(412, 349, "체크포인트 · v3 근거", gray);
save("memo-vs-task");

// Vertical event axis. State and historical reference are different columns.
f = new Figure(560, 472);
title(94, 37, "담당자");
title(283, 37, "현재 상태");
title(457, 37, "체크포인트");
rule("M94 80V420");
for (const [i, y, who, state, ref] of [
  [0, 91, "A", "r4 / f1", "원본 r4"],
  [1, 174, "A", "r4 / f1", ""],
  [2, 257, "B", "r5 / f2", "후속 r5"],
  [3, 419, "–", "r7", ""],
]) {
  const c = i === 3 ? gray : i === 2 ? green : blue;
  dot(94, y, c, 22);
  label(94, y + 7, who, "white", true);
  label(
    135,
    y + 7,
    ["기록", "제안", "수락", "완료"][i],
    ink,
    true,
    21,
    "start",
  );
  label(283, y + 7, state, c, false, 22, "middle", true);
  if (ref) {
    band(382, y - 25, 150, 50, paper);
    label(457, y + 7, ref, gray);
  }
  if (i === 1) label(283, y + 36, "담당 유지", blue);
  if (i === 3) label(283, y + 36, "소유권 해제", gray);
}
rule("M72 174H37V339H146", red, true);
band(151, 310, 382, 59, stop);
rule("M139 331l16 16M155 331l-16 16", red);
label(341, 347, "A의 늦은 쓰기 · f1 거절", red, true);
save("ownership-timeline");

// Receipts establish the outcome. Only one branch allows a retry.
f = new Figure(560, 479);
title(280, 33, "수락 요청 후 응답 유실");
arrow("M280 46V72");
band(98, 76, 364, 56, active);
label(280, 112, "원래 명령과 키로 영수증 조회", blue, true);
rule("M280 132V156M96 156H464", gray);
for (const [x, c, fill, heading, a, b] of [
  [96, green, ok, "일치", "처리 결과", "확인"],
  [280, blue, active, "조회 불가", "실행 여부", "미확정"],
  [464, red, stop, "충돌·철회", "전송 중단", "권한 재검토"],
]) {
  arrow(`M${x} 156V179`);
  band(x - 84, 183, 168, 128, fill);
  label(x, 217, heading, c, true);
  label(x, 261, a);
  label(x, 291, b);
}
arrow("M96 311V341");
band(12, 345, 168, 116, paper);
label(96, 378, "결과 보존", green, true);
label(96, 410, "성공 시에만");
label(96, 443, "상태 재조회");
arrow("M280 311V341");
band(196, 345, 168, 116, warn);
label(280, 378, "동일 키·원문", ink, true);
label(280, 410, "재승인·조건");
label(280, 443, "확인 후 재시도");
save("receipt-recovery");

// The operator relays both responses. Independent replay follows completion.
f = new Figure(560, 640);
title(92, 38, "제품 응답");
title(280, 38, "사용자 중계");
title(470, 38, "사후 재현");
rule("M184 57V620M376 57V620");
function stage(y, a, b, fill, color) {
  band(198, y - 41, 164, 82, fill);
  label(280, y - 6, a, color, true);
  label(280, y + 25, b, color);
}
for (const [y, product, count, color] of [
  [108, "Codex", "일반 2건", blue],
  [398, "Claude Code", "경계 3건", green],
]) {
  label(80, y - 6, product, color, true);
  label(80, y + 25, count);
  arrow(`M150 ${y}H194`);
}
stage(108, "A · 결과 기록", "r4 / f1", active, blue);
label(280, 180, "인계 제안", gray);
arrow("M280 187V208");
arrow("M280 294V309");
stage(253, "B · 수락", "r5 / f2", ok, green);
label(280, 333, "B 요청문 구성", ink, true);
arrow("M202 325H80V353");
stage(398, "재검사 5건", "근거 등록", ok, green);
arrow("M280 439V470");
band(198, 474, 164, 58, ok);
label(280, 511, "B · 완료 r7", green, true);
arrow("M362 503H388V470H395");
band(399, 442, 150, 173, paper);
for (const [i, y] of [472, 558].entries()) {
  for (let j = 0; j < (i ? 5 : 2); j++)
    dot(474 + (j - (i ? 2 : 0.5)) * 26, y, j < 2 ? blue : green, 9);
  label(474, y + 35, i ? "누적 5건" : "누적 2건");
}
save("product-relay");
