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
left(24, 247, "어느 판을 봤을까?", gray);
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
title(270, 37, "현재 상태");
title(457, 37, "고정 기록");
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
  if (i === 1) label(457, y + 7, "담당 유지", blue);
  if (i === 3) label(457, y + 7, "소유권 해제", gray);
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
label(96, 378, "현재 상태", green, true);
label(96, 410, "다시 조회");
label(96, 443, "재전송 없음", gray);
arrow("M280 311V341");
band(196, 345, 352, 116, warn);
label(372, 378, "같은 키와 원문을 재승인", ink, true);
label(372, 412, "현재 조건까지 일치할 때만");
label(372, 444, "동일 요청 재시도");
save("receipt-recovery");

// Products only return data. Dots count checked cases, not latency.
f = new Figure(560, 455);
title(94, 38, "제품 응답");
title(280, 38, "사용자 중계");
title(467, 38, "독립 재현");
rule("M184 57V360M379 57V360");
for (const [i, y] of [106, 278].entries()) {
  const c = i ? green : blue;
  label(89, y - 12, i ? "Claude Code" : "Codex", c, true);
  label(89, y + 23, i ? "경계 3건" : "일반 2건");
  arrow(`M160 ${y}H201`);
  band(205, y - 44, 155, 88, i ? ok : active);
  label(282, y - 8, i ? "B · 수락" : "A · 기록", c, true);
  label(282, y + 26, i ? "r5 / f2" : "r4 / f1", c);
  for (let j = 0; j < (i ? 5 : 2); j++)
    dot(466 + (j - (i ? 2 : 0.5)) * 26, y - 9, j < 2 ? blue : green, 9);
  label(466, y + 30, i ? "누적 5건" : "누적 2건");
}
rule("M282 150V170");
label(282, 199, "인계 제안", gray);
arrow("M282 207V230");
label(282, 354, "완료 r7", green, true);
band(10, 378, 540, 65, paper);
label(280, 419, "기존 두 건을 포함해 다섯 건 재검사", blue, true);
save("product-relay");
