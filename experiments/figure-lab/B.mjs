import { Figure, theme } from "../../tools/figures/core.mjs";
import { featureMap } from "../../tools/figures/architecture.mjs";
import {
  numericMatrix,
  convolutionExample,
} from "../../tools/figures/renderers.mjs";
import { alignBoxes } from "../../tools/figures/layout.mjs";
import {
  size,
  stages,
  blocks,
  pool,
  gate,
  x,
  kernel,
  classes,
  paths,
  runs,
  mean,
} from "./input.mjs";
export function draw(i) {
  const f = new Figure(...size);
  const say = (x, y, s, b = false) =>
    f.text(x, y, s, { size: 19, weight: b ? 700 : 400 });
  const line = (d, a = true) => f.path(d, a);
  const { blue, green, orange } = theme;
  switch (i) {
    case 1: {
      say(240, 31, "RGB 224² → stem   /   2 BasicBlocks per stage", true);
      const slots = alignBoxes(
        stages.map(() => ({ w: 106, h: 100 })),
        { x: 10, gap: 12 },
      ).boxes;
      stages.forEach((s, j) => {
        const u = slots[j].x + 53;
        const r = featureMap(f, s, { x: u - 43, y: 87, maxSide: 66 });
        say(u, 187, s[1] + " × " + s[2]);
        f.rect(u - 25, 276 - s[0] / 7, 50, s[0] / 7, green);
        say(u, 304, s[0] + " ch", true);
        if (j < 3) line("M" + (r.x + r.w + 2) + " 87 H" + (u + 71));
      });
      say(240, 343, "Global average → 1000 classes");
      break;
    }
    case 2: {
      blocks.forEach((ops, j) => {
        const y = 58 + j * 166;
        say(
          240,
          y - 27,
          (j ? "Bottleneck" : "BasicBlock") + "    /    56²",
          true,
        );
        say(40, y + 29, ops.at(-1)[1]);
        line("M40 " + (y + 37) + " v60 H422 V" + (y + 42));
        ops.forEach(([k, c], q) => {
          const cx = 125 + 111 * q;
          f.matrix(cx - 21, y, k, k, 42 / k);
          say(cx, y + 70, k + "×" + k + " / " + c);
          line("M" + (cx - (q ? 90 : 59)) + " " + (y + 21) + " H" + (cx - 24));
        });
        line("M" + (147 + 111 * (ops.length - 1)) + " " + (y + 21) + " H400");
        f.rect(403, y + 2, 38, 38, orange);
        say(422, y + 28, "+", true);
      });
      break;
    }
    case 3: {
      say(240, 32, "4 × 2 × 2    /    channel scale    /    4 × 2 × 2", true);
      ["Plane", "Mean", "Gate", "Out mean"].forEach((s, j) =>
        say([50, 134, 269, 417][j], 75, s),
      );
      pool.forEach((v, j) => {
        const y = 94 + j * 64;
        f.matrix(27, y, 2, 2, 23);
        say(134, y + 28, v, true);
        say(178, y + 28, "×");
        f.rect(199, y + 12, 94, 21, "#eef3f5");
        f.rect(199, y + 12, 94 * gate[j], 21, orange);
        say(327, y + 28, gate[j]);
        say(417, y + 28, v * gate[j], true);
      });
      break;
    }
    case 4: {
      const { output } = convolutionExample(x, kernel);
      say(126, 45, "Input  /  first window", true);
      numericMatrix(f, x, {
        x: 18,
        y: 65,
        cell: 54,
        selected: x.flatMap((r, h) =>
          r.map((_, w) => h * 4 + w).filter((n) => h < 3 && n % 4 < 3),
        ),
        size: 21,
      });
      numericMatrix(f, kernel, {
        x: 309,
        y: 14,
        cell: 40,
        selected: kernel.flat().map((_, i) => i),
        size: 20,
      });
      line("M369 137 V178");
      line("M238 151 H294 V207 H316");
      numericMatrix(f, output, {
        x: 319,
        y: 182,
        cell: 50,
        selected: [0],
        size: 21,
      });
      say(240, 317, "6 + 18 + 30 = " + output[0][0], true);
      say(240, 346, "Stride 1   /   padding 0");
      break;
    }
    case 5: {
      const p = [
        [240, 246],
        [114, 145],
        [366, 145],
        [240, 44],
      ];
      for (const [a, b] of [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ]) {
        const [u, v] = p[a],
          [w, h] = p[b];
        line("M" + u + " " + (v - 22) + " L" + w + " " + (h + 24));
      }
      classes.forEach((name, k) => {
        const [u, v] = p[k];
        f.rect(u - 70, v - 21, 140, 42, k ? blue : green);
        say(u, v + 7, name, true);
      });
      say(240, 300, "MRO  /  lookup order");
      classes.forEach((v, j) => say(62 + 118 * j, 337, j + 1 + ". " + v, true));
      break;
    }
    case 6: {
      say(240, 29, "SE1d    /    same forward()", true);
      say(109, 71, "Before");
      say(371, 71, "After");
      for (const j of [0, 1]) {
        const u = 12 + 456 * j;
        line("M" + u + " 78 V302", false);
        paths.forEach((name, r) => {
          const y = 111 + 64 * r;
          line("M" + u + " " + y + " h" + (j ? -12 : 12), false);
          f.rect(
            j ? 299 : 24,
            y - 20,
            157,
            40,
            r === 3 ? "#edf2f4" : j ? orange : blue,
          );
          say(
            j ? 377 : 102,
            y + 7,
            r === 3 ? "ReLU" : (r ? "Conv" : "AvgPool") + (j + 1) + "d",
          );
          if (!j) say(240, y + 7, name, true);
        });
      }
      say(240, 348, "AvgPool = AdaptiveAvgPool");
      break;
    }
    case 7: {
      say(240, 30, "TASK    /    choose one", true);
      say(122, 73, "Classification");
      say(358, 73, "Restoration");
      for (const u of [122, 313, 403]) {
        f.rect(u - 33, 94, 66, 42, blue);
        say(u, 121, u === 122 ? "f(x)" : u === 313 ? "f(a)" : "f(b)");
        line("M" + u + " 136 V157 H" + (u === 122 ? 122 : 358) + " V181");
      }
      line("M10 206 H470", false);
      for (const u of [122, 358]) {
        f.rect(u - 46, 184, 92, 44, orange);
        say(u, 213, "loss", true);
        line("M" + u + " 228 V246 H82", false);
      }
      line("M82 246 V269");
      ["backward", "opt.step", "log"].forEach((s, j) => {
        f.rect(16 + j * 158, 273, 132, 40, green);
        say(82 + j * 158, 299, s, true);
        if (j) line("M" + (j * 158 - 10) + " 293 h23");
      });
      say(240, 345, "SHARED    /    once per batch");
      break;
    }
    case 8: {
      const pos = (v) => 60 + 38 * (v - 70);
      say(240, 31, "Accuracy (%)   /   one dot per trial", true);
      runs.forEach((v, j) => {
        const y = 119 + j * 104;
        say(26, y + 6, j ? "Y" : "X", true);
        line("M60 " + y + " h380", false);
        v.forEach((a, k) => {
          const h = y - 22 * v.slice(0, k).filter((b) => b === a).length;
          f.add(
            '<circle cx="' + pos(a) + '" cy="' + h + '" r="9" fill="#116475"/>',
          );
        });
        const u = pos(mean(v));
        f.rect(u - 2, y - 32, 4, 64, "#9d5116");
        say(u, y - 43, "Mean " + mean(v));
      });
      for (let n = 70; n <= 80; n++) say(pos(n), 275, n);
      const [a, b] = runs.map(mean);
      line("M" + pos(a) + " 296 v13 H" + pos(b) + " v-13", false);
      say(240, 342, "+" + (b - a) + " pp", true);
      break;
    }
  }
  return f.svg();
}
