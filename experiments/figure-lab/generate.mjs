import { writeFileSync, mkdirSync } from "node:fs";
import { brief } from "./input.mjs";
const group = process.argv[2];
if (!["A", "B", "C"].includes(group)) throw Error("Choose one group");
const { draw } = await import("./" + group + ".mjs");
mkdirSync("svg", { recursive: true });
for (let n = 1; n <= brief.length; n++) {
  const svg = draw(n).replace(
    /<svg[^>]*>/,
    (s) =>
      s.replace("<svg ", '<svg width="480" height="360" role="img" ') +
      "<title>" +
      brief[n - 1][0] +
      "</title>",
  );
  writeFileSync("svg/" + group + n + ".svg", svg + "\n");
}
