// Detached proof renders. The reference files are only read by review.mjs.
import { writeFileSync } from "node:fs";
import { Figure } from "../../tools/figures/core.mjs";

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
      new URL("./figures/" + id + ".svg", import.meta.url),
      f.svg().replace("<svg ", `<svg width="480" height="${height}" `),
    );
  return { rect, text, line, legend, save };
}

{
  const { rect, text, line, legend, save } = panel(443);
  rect(8, 8, 464, 397, gray);
  text(22, 31, "Trainer.run()", 18, 700, "start");
  text(450, 30, "Epoch 반복", 13, 400, "end");
  rect(24, 44, 432, 37);
  text(240, 67, "Train epoch → Validation epoch");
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
  // Reference reproduction only. See README for the actual autocast boundary.
  const { rect, text, line, legend, save } = panel(414);
  for (const x of [120, 360]) {
    const mixed = x === 360;
    text(x, 22, mixed ? "PrecisionMixer" : "Base Trainer", 16, 700);
    rect(x - 112, 35, 224, 339, gray);
    function step(y, h, ty, str, size, color, end, w = 200, from = y + h) {
      rect(x - w / 2, y, w, h, color);
      text(x, ty, str, size);
      if (end) line(`M${x} ${from}V${end}`);
    }
    step(48, 30, 67, "optimizer.zero_grad()", 13.5, blue, 102);
    if (mixed) {
      rect(258, 88, 204, 67, "#edf5f0", true);
      text(270, 101, "autocast", 12, 400, "start");
    }
    step(
      105,
      36,
      127,
      "train_step(batch)",
      14,
      mixed ? green : blue,
      169,
      mixed ? 188 : 200,
      mixed ? 155 : 141,
    );
    step(172, 29, 191, 'step_dict["loss"]', 14, orange, 216);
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
      mixed ? 309 : 347,
    );
    if (mixed) step(312, 29, 331, "scaler.update()", 13.5, green, 347);
    step(350, 18, 363, "logging(step_dict)", 12, blue);
  }
  line("M220 123H258 M220 234H260 M220 282H260", "#9bbdad", false);
  legend([24, 164, 324], 390, ["기존 실행", "변경된 실행", "공통 Loss"], 12.5);
  save("precision-mixer");
}

{
  const { rect, text, line, save } = panel(541);
  const forward = "#527fa9",
    backward = "#43866e";
  // Positions are design units, not observations or timestamps.
  for (const [i, title] of [
    "Prediction → Label",
    "Label → Prediction",
    "Mutual matching",
  ].entries()) {
    const y = 8 + i * 149;
    rect(8, y, 464, 137, "#f8fafc");
    text(20, y + 20, title, 15, 700, "start");
    text(20, y + 51, "Pred.", 12, 400, "start");
    text(20, y + 112, "Label", 12, 400, "start");
    for (const top of [y + 35, y + 96]) rect(82, top, 376, 24, "#e9edf2");
    for (const [x, w, label] of [
      [96, 126, "P1"],
      [234, 55, "P2"],
      [350, 96, "P3"],
      [108, 173, "G1"],
      [342, 96, "G2"],
    ]) {
      const pred = label.startsWith("P"),
        rejected = i === 2 && label === "P2",
        top = y + (pred ? 35 : 96);
      rect(x, top, w, 24, rejected ? "#e5e7eb" : pred ? green : blue, rejected);
      text(x + w / 2, top + 16, label, 13);
    }
    for (const x of [159, 398]) {
      if (i !== 1)
        line(`M${x - (i === 2 ? 5 : 0)} ${y + 59}V${y + 94}`, forward);
      if (i !== 0)
        line(`M${x + (i === 2 ? 5 : 0)} ${y + 96}V${y + 61}`, backward);
    }
    if (i === 0) {
      line("M261 67V82", ink, false);
      line("M257 84l8 8m0-8l-8 8", "#b76c61", false);
      text(272, 92, "Rejected", 11, 400, "start");
    }
    if (i === 2) text(261, 387, "Unmatched", 12);
  }
  rect(8, 458, 464, 76, "#edf5f0");
  text(240, 479, "Bijective pairs = Forward ∩ Backward", 14, 700);
  for (const [x, p, g] of [
    [54, "P1", "G1"],
    [294, "P3", "G2"],
  ]) {
    rect(x, 491, 60, 29, green);
    text(x + 30, 510, p);
    text(x + 81, 510, "↔", 16);
    rect(x + 102, 491, 60, 29);
    text(x + 132, 510, g);
  }
  save("bijective-matching");
}
