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
  const ink = "#172844",
    teal = "#00766d",
    pink = "#b93350",
    ice = "#d8f2ee",
    grey = "#d5dee8";
  let xml =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    size.join(" ") +
    '" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>';
  function tag(name, attrs, s = "") {
    xml +=
      "<" +
      name +
      " " +
      Object.entries(attrs)
        .map(([k, v]) => k + '="' + v + '"')
        .join(" ") +
      ">" +
      s +
      "</" +
      name +
      ">";
  }
  const text = (x, y, s, fill = ink, b = 500) =>
    tag(
      "text",
      {
        x,
        y,
        fill,
        "text-anchor": "middle",
        "font-size": 20,
        "font-weight": b,
      },
      s,
    );
  const path = (d, stroke = ink, fill = "none", w = 2) =>
    tag("path", { d, stroke, fill, "stroke-width": w });
  const dot = (cx, cy, r, fill) => tag("circle", { cx, cy, r, fill });
  const box = (x, y, width, height, fill) =>
    tag("rect", { x, y, width, height, fill });
  switch (i) {
    case 1: {
      text(240, 29, "224² RGB   /   stem   /   2 BasicBlocks each");
      stages.forEach(([c, h], j) => {
        const u = 25 + 110 * j,
          a = 84 / Math.sqrt(2 ** j),
          v = 165 - a / 2,
          d = 9 + 10 * j;
        path(
          "M" + u + " " + v + " l" + d + " -24 h" + a + " l-" + d + " 24Z",
          teal,
          ice,
        );
        path(
          "M" +
            (u + a) +
            " " +
            v +
            " l" +
            d +
            " -24 v" +
            a +
            " l-" +
            d +
            " 24Z",
          teal,
          teal,
        );
        box(u, v, a, a, "#8ddbd0");
        text(u + 44, 256, h + "²");
        text(u + 44, 285, c + " ch", teal, 700);
        if (j < 3) text(u + 96, 225, "→");
      });
      text(240, 336, "GAP    →    1000 classes", ink, 700);
      break;
    }
    case 2: {
      blocks.forEach((layers, j) => {
        const u = 99 + j * 235,
          c = layers.at(-1)[1];
        text(u, 30, j ? "Bottleneck" : "BasicBlock", ink, 700);
        text(u, 62, "56² × " + c);
        path("M" + u + " 74 V294");
        path(
          "M" +
            u +
            " 75 Q" +
            (u + 107) +
            " 75 " +
            (u + 107) +
            " 145 V237 Q" +
            (u + 107) +
            " 294 " +
            (u + 20) +
            " 294",
          pink,
        );
        path("M" + (u + 30) + " 287 l-10 7 10 7", pink);
        layers.forEach(([k, out], n) => {
          const y = 102 + n * 65,
            w = out === 64 ? 62 : 151;
          box(u - w / 2, y, w, 15, teal);
          box(u - 54, y + 17, 108, 28, "white");
          text(u, y + 39, k + "×" + k + " / " + out);
        });
        dot(u, 294, 17, ink);
        text(u, 301, "+", "white", 700);
        text(u, 343, c + " ch", teal);
      });
      break;
    }
    case 3: {
      text(240, 31, "Mean shift   /   4 × 2 × 2 in and out", ink, 700);
      pool.forEach((a, j) => {
        const y = 82 + j * 66,
          b = a * gate[j];
        for (let z = 0; z < 4; z++)
          box(15 + 20 * (z % 2), y - 20 + 20 * Math.floor(z / 2), 18, 18, teal);
        text(98, y + 6, "×" + gate[j], teal, 700);
        const l = 152 + 31 * b,
          r = 152 + 31 * a;
        path("M152 " + (y + 14) + " H425", grey);
        path("M" + r + " " + y + " H" + l, teal, "none", 5);
        dot(r, y, 8, ink);
        dot(l, y, 8, teal);
        text(r + 21, y + 6, a);
        text(l - 26, y + 6, b, teal);
      });
      text(240, 344, "Input mean", ink, 700);
      text(391, 344, "Scaled", teal, 700);
      break;
    }
    case 4: {
      const sums = x
        .slice(0, 2)
        .map((r, y) =>
          r
            .slice(0, 2)
            .map((_, u) =>
              kernel
                .flat()
                .reduce(
                  (a, v, j) => a + v * x[y + Math.floor(j / 3)][u + (j % 3)],
                  0,
                ),
            ),
        );
      text(123, 37, "Input", ink, 700);
      text(363, 37, "3 × 3 kernel", ink, 700);
      x.flat().forEach((v, j) => {
        const u = 20 + (j % 4) * 52,
          y = 59 + Math.floor(j / 4) * 52;
        box(u, y, 50, 50, "hsl(175 48% " + (99 - v * 1.9) + "%)");
        text(u + 25, y + 32, v);
      });
      path("M18 57 h156 v156 H18Z", pink, "none", 4);
      kernel
        .flat()
        .forEach((v, j) =>
          text(326 + (j % 3) * 36, 74 + Math.floor(j / 3) * 31, v),
        );
      path("M175 110 H230 L313 193 M175 213 H230 L313 233", pink);
      sums.flat().forEach((v, j) => {
        const u = 339 + (j % 2) * 58,
          y = 213 + Math.floor(j / 2) * 52;
        dot(u, y, 24, j ? ice : pink);
        text(u, y + 7, v, j ? ink : "white", 700);
      });
      text(240, 331, "Stride 1   ·   no padding   ·   output 2 × 2");
      break;
    }
    case 5: {
      const p = [
        [75, 178],
        [242, 64],
        [242, 292],
        [408, 178],
      ];
      for (const [a, b] of [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ]) {
        const [x, y] = p[a],
          [u, v] = p[b],
          t = Math.atan2(v - y, u - x);
        const point = (d, n = 0) =>
          [
            u - d * Math.cos(t) - n * Math.sin(t),
            v - d * Math.sin(t) + n * Math.cos(t),
          ].join(" ");
        path("M" + x + " " + y + " L" + point(58));
        path(
          "M" + point(55) + " L" + point(71, 8) + " L" + point(71, -8) + " Z",
          ink,
          "white",
        );
      }
      p.forEach(([u, v], j) => {
        dot(u, v, 53, ice);
        text(u, v + 8, classes[j], ink, 700);
        dot(u, v - 42, 17, teal);
        text(u, v - 35, j + 1, "white");
      });
      text(88, 38, "MRO number", teal);
      text(389, 332, "▷ parent");
      break;
    }
    case 6: {
      text(240, 34, "SE1d    /    forward retained", ink, 700);
      text(213, 83, "1D", teal, 700);
      text(390, 83, "2D", pink, 700);
      path("M21 66 V301", grey, "none", 4);
      paths.forEach((s, j) => {
        const y = 118 + 61 * j;
        path("M21 " + y + " H127", grey);
        dot(21, y, 6, ink);
        text(77, y - 8, s);
        if (j === 3) {
          path("M135 301 H456", teal, "none", 4);
          box(247, 281, 110, 40, "white");
          text(302, 307, "ReLU", teal);
        } else {
          const k = j ? "Conv" : "AvgPool";
          text(213, y + 7, k + "1d", teal);
          text(302, y + 7, "→");
          text(390, y + 7, k + "2d", pink);
        }
      });
      text(239, 349, "AvgPool = AdaptiveAvgPool");
      break;
    }
    case 7: {
      box(12, 16, 213, 328, ice);
      text(119, 52, "TASK", teal, 700);
      text(353, 52, "LOOP × 1", ink, 700);
      text(113, 95, "Classify");
      text(109, 321, "or Restore");
      for (const [u, y] of [
        [102, 137],
        [62, 273],
        [144, 273],
      ]) {
        path("M" + u + " " + y + " Q" + u + " 180 220 180", teal);
        dot(u, y, 26, teal);
        text(u, y + 7, "f", "white", 700);
      }
      path("M220 180 H308 V103 H343 M308 180 H343 M308 180 V257 H343");
      dot(220, 180, 33, pink);
      text(220, 187, "loss", "white", 700);
      ["backward", "opt.step", "log"].forEach((s, j) => {
        const y = 103 + j * 77;
        dot(343, y, 15, ink);
        text(343, y + 7, j + 1, "white");
        text(414, y + 6, s);
      });
      text(350, 321, "f = forward", teal);
      break;
    }
    case 8: {
      text(240, 30, "Synthetic accuracy (%)   /   n = 5 each", ink, 700);
      const u = (a) => 32 + 46 * (a - 70);
      for (let n = 70; n <= 79; n++) text(u(n), 181, n);
      runs.forEach((v, j) => {
        const y = j ? 202 : 146;
        text(j ? 56 : 434, j ? 288 : 71, j ? "Y" : "X", j ? pink : teal, 700);
        path("M20 " + y + " H460", grey);
        v.forEach((a, k) => {
          const n = v.slice(0, k).filter((b) => b === a).length;
          box(
            u(a) - 16,
            y + (j ? 4 + 39 * n : -39 - 39 * n),
            32,
            35,
            j ? pink : teal,
          );
        });
      });
      text(
        240,
        331,
        "Means   " +
          runs.map(mean).join(" → ") +
          "    /    +" +
          (mean(runs[1]) - mean(runs[0])) +
          " pp",
        ink,
        700,
      );
      break;
    }
  }
  return xml + "</svg>";
}
