import { Figure, theme } from "../../tools/figures/core.mjs";
import {
  stageArchitecture,
  channelVector,
} from "../../tools/figures/architecture.mjs";
import {
  numericMatrix,
  convolutionExample,
} from "../../tools/figures/renderers.mjs";
import { layeredLayout } from "../../tools/figures/graph-layout.mjs";
import { Scene } from "../../tools/figures/scene.mjs";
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
  const scene = new Scene(...size),
    f = scene.figure;
  const t = (x, y, s) => f.text(x, y, s, { size: 20 });
  const arrow = (d) => f.path(d, true);
  function node(x, y, s, w = 100, color = theme.blue) {
    const r = f.rect(x, y, w, 40, color);
    t(x + w / 2, y + 27, s);
    return r;
  }
  switch (i) {
    case 1: {
      t(240, 30, "224² RGB → stem");
      stageArchitecture(f, stages, {
        x: 125,
        y: 50,
        step: 77,
        repeats: stages.map(() => "BasicBlock × 2"),
      });
      t(240, 344, "GAP → 1000 classes");
      break;
    }
    case 2: {
      t(240, 24, "56 × 56  /  kernel → channels");
      blocks.forEach((ops, j) => {
        const u = 118 + j * 236,
          c = ops.at(-1)[1];
        t(u, 57, j ? "Bottleneck" : "BasicBlock");
        t(u, 87, c + " in");
        f.path("M" + u + " 95 h-101 V304 h79", true);
        ops.forEach(([k, out], s) => {
          const y = 115 + s * 59;
          arrow("M" + u + " " + (s ? y - 27 : y - 20) + " V" + (y - 2));
          f.matrix(u - 16, y, k, k, 32 / k);
          t(u - 49, y + 23, k + "×" + k);
          t(u + 52, y + 23, out);
        });
        arrow("M" + u + " " + (88 + ops.length * 59) + " V283");
        node(u - 20, 285, "+", 40, theme.orange);
        t(u, 349, c + " out");
      });
      break;
    }
    case 3: {
      t(240, 27, "4 × 2 × 2   →   4 × 2 × 2");
      f.tensor(34, 65, 62, 62, 4);
      f.tensor(360, 65, 62, 62, 4);
      arrow("M115 92 H345");
      t(230, 77, "× per channel");
      t(86, 168, "mean");
      t(245, 168, "gate");
      t(396, 168, "mean out");
      pool.forEach((v, j) => {
        const y = 186 + j * 43;
        t(86, y + 22, v);
        channelVector(f, [gate[j]], { x: 195, y, w: 22, h: 30 });
        t(258, y + 22, gate[j]);
        arrow("M301 " + (y + 16) + " h43");
        t(396, y + 22, v * gate[j]);
      });
      break;
    }
    case 4: {
      const { output } = convolutionExample(x, kernel);
      t(115, 51, "Input");
      t(351, 29, "Kernel");
      numericMatrix(f, x, {
        x: 17,
        y: 79,
        cell: 49,
        selected: [0, 1, 2, 4, 5, 6, 8, 9, 10],
        size: 20,
      });
      numericMatrix(f, kernel, { x: 293, y: 44, cell: 39, size: 19 });
      numericMatrix(f, output, {
        x: 304,
        y: 201,
        cell: 48,
        selected: [0],
        size: 20,
      });
      arrow("M218 181 H264 V225 H299");
      arrow("M350 164 V196");
      t(240, 337, "Stride 1   ·   padding 0   ·   first sum = " + output[0][0]);
      break;
    }
    case 5: {
      const edges = [
        ["Run", "Log"],
        ["Run", "Save"],
        ["Log", "Base"],
        ["Save", "Base"],
      ];
      const { boxes } = layeredLayout(
        classes.map((id) => ({ id, w: 96, h: 40 })),
        edges,
        { gapX: 68, gapY: 92, padding: 28 },
      );
      t(240, 33, "Child → direct parent");
      boxes.forEach((b) => scene.node(b.id, node(b.x, b.y + 48, b.id, b.w)));
      edges.forEach((e) => scene.edge(...e));
      t(240, 308, "Python MRO");
      t(240, 340, classes.join(" → "));
      return scene.render().svg();
    }
    case 6: {
      t(240, 33, "SE1d  ·  forward unchanged");
      for (const j of [0, 1]) {
        const a = 22 + j * 227;
        t(a + 98, 76, j + 1 + "D");
        f.path("M" + a + " 86 v211");
        paths.forEach((p, r) => {
          const y = 119 + r * 58;
          f.path("M" + a + " " + y + " h15");
          t(a + 51, y + 7, p);
          node(
            a + 86,
            y - 20,
            r === 3 ? "ReLU" : (r ? "Conv" : "Avg") + (j + 1) + "d",
            112,
            r === 3 ? theme.green : theme.blue,
          );
        });
      }
      t(240, 347, "Avg = AdaptiveAvgPool");
      break;
    }
    case 7: {
      t(240, 36, "Task  /  forward calls  (choose one)");
      node(29, 62, "Classify ×1", 168);
      node(283, 62, "Restore ×2", 168);
      arrow("M113 102 V152 H186");
      arrow("M367 102 V152 H294");
      node(190, 132, "loss", 100, theme.orange);
      f.path("M18 196 H462");
      t(116, 229, "Shared loop");
      arrow("M240 172 V248 H82 V268");
      const steps = ["backward", "opt.step", "log"].map((s, j) =>
        node(18 + 157 * j, 271, s, 129, theme.green),
      );
      f.connect(steps[0], steps[1]);
      f.connect(steps[1], steps[2]);
      t(240, 344, "One update per batch");
      break;
    }
    case 8: {
      t(240, 35, "Accuracy (%)  ·  5 trials per model");
      runs.forEach((v, j) => {
        const y = 129 + j * 117;
        t(33, y - 22, j ? "Y" : "X");
        f.path("M67 " + y + " h380");
        for (let k = 70; k < 80; k++) {
          const h = v.filter((a) => a === k).length * 29,
            u = 69 + 38 * (k - 70);
          if (h) f.rect(u, y - h, 30, h, j ? theme.green : theme.blue);
          t(u + 15, y + 24, k);
        }
        t(357, y - 69, "Mean " + mean(v));
      });
      t(240, 303, "Each 1% bin  ·  height = count");
      t(240, 337, "Mean gap  +" + (mean(runs[1]) - mean(runs[0])) + " pp");
      break;
    }
  }
  return f.svg();
}
