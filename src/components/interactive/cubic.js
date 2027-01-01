// Classic script, scoped with enhance.js per opt-in. Use the generated SVG's
// original samples and linearity in a to avoid a second chart coordinate system.
function mount(panel) {
  const en = document.documentElement.lang === "en";
  const find = (selector) => panel.querySelector(selector);
  const slider = find("input");
  const curve = find("[data-curve]");
  const samples = Array.from(curve.points, ({ x, y }) => ({ x, y }));
  const first = samples[0],
    last = samples.at(-1);
  const linearEnd = Number(find("[data-linear-end]").getAttribute("cy"));
  function draw() {
    const a = slider.valueAsNumber;
    const prediction = Number((4 + 24 * a).toFixed(2));
    const points = samples.map(({ x, y }) => {
      const baseline =
        first.y + ((linearEnd - first.y) * (x - first.x)) / (last.x - first.x);
      return [x, baseline + ((y - baseline) * a) / Number(slider.defaultValue)];
    });
    curve.setAttribute("points", points.join(" "));
    curve.setAttribute("stroke-dasharray", a === 0 ? "11 8" : "none");
    find("[data-end]").setAttribute("cy", points.at(-1)[1]);
    find("[data-value]").textContent = "gₐ(4) = " + prediction;
    find("[data-coefficient]").textContent =
      a === 0 ? (en ? "functions coincide" : "두 함수 일치") : "a = " + a;
    find("b").textContent = a;
    find("output").textContent =
      en
        ? "At input 4 the line predicts 4 and the other function predicts " +
          prediction +
          ". Both have zero training mean squared error."
        : "입력 4에서 직선의 예측 4, 비교 함수의 예측 " +
          prediction +
          ". 두 함수의 훈련 평균제곱오차는 0.";
  }
  slider.addEventListener("input", draw);
  find("button").addEventListener("click", () => {
    slider.value = slider.defaultValue;
    draw();
  });
  draw();
}
