// Analytical examples only. No model fitting or sampled performance.
import assert from "node:assert/strict";
const h = (a, x) => x + a * x * (x - 1) * (x - 2);
for (const a of [0, 0.5, -0.1]) {
  const theta = [0, 1 + 2 * a, -3 * a, a];
  const norm2 = theta.reduce((s, b) => s + b * b, 0);
  for (const x of [0, 1, 2]) assert.equal(h(a, x), x);
  console.log({ a, theta, norm2, mid: h(a, 0.5), outside: h(a, 4) });
}
assert.equal(h(0.5, 0.5), 0.6875);
assert.equal(h(0.5, 4), 16);
assert.equal(-1 + 2 * 4 - 1, 6);
for (const b of [0, -0.5]) {
  const margins = [];
  for (const y of [-1, 1])
    for (const v of [-1, 0, 1]) {
      const u = y * (1 + Math.abs(v));
      margins.push((y * (u + b * v)) / Math.hypot(1, b));
    }
  assert.equal(Math.min(...margins), 1 / Math.hypot(1, b));
  console.log({
    normal: [1, b],
    margin: Math.min(...margins),
    unseen: Math.sign(0.2 + b),
  });
}
const fits = 3 * [100, 500, 2000, 10000].length * 10;
assert.equal(fits, 120);
console.log({ plannedFits: fits, plannedEvaluations: fits * 2 });
