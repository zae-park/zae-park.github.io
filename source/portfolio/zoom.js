// Delegation covers both standalone projects and the drawer's fetched content.
(() => {
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const text = document.documentElement.lang === "en"
    ? { view: "Enlarged figure", original: "Original", out: "Zoom out", fit: "Fit", in: "Zoom in", close: "Close" }
    : { view: "자료 확대 보기", original: "원본", out: "축소", fit: "맞춤", in: "확대", close: "닫기" };
  const viewer = document.createElement("dialog");
  viewer.className = "portfolio-zoom";
  viewer.setAttribute("aria-label", text.view);
  viewer.innerHTML = `<div class="zoom-controls">
    <a target="_blank" rel="noopener">${text.original} ↗</a>
    <button type="button" aria-label="${text.out}">−</button>
    <button type="button">${text.fit}</button>
    <button type="button" aria-label="${text.in}">+</button>
    <button type="button" autofocus>${text.close}</button>
  </div><div class="zoom-area"><img alt="" draggable="false"></div>`;
  document.body.append(viewer);
  const stage = viewer.querySelector(".zoom-area");
  const image = stage.querySelector("img");
  const [minus, fit, plus, close] = viewer.querySelectorAll("button");
  const fingers = new Map();
  let scale, ratio, x, y, trigger;
  const clamp = (n, bound) => Math.max(-bound, Math.min(n, bound));
  function paint() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    const width = Math.min(w, h * ratio) * scale;
    const height = width / ratio;
    x = clamp(x, Math.max(0, (width - w) / 2));
    y = clamp(y, Math.max(0, (height - h) / 2));
    Object.assign(image.style, {
      width: width + "px",
      height: height + "px",
      left: (w - width) / 2 + x + "px",
      top: (h - height) / 2 + y + "px",
    });
    minus.disabled = scale <= 1;
    plus.disabled = scale >= 8;
  }
  function zoom(next, px = 0, py = 0) {
    const old = scale;
    scale = Math.min(8, Math.max(1, next));
    x = px + ((x - px) * scale) / old;
    y = py + ((y - py) * scale) / old;
    paint();
  }
  function point() {
    const [a, b = a] = fingers.values();
    const box = stage.getBoundingClientRect();
    return {
      x: (a.clientX + b.clientX - box.width) / 2 - box.left,
      y: (a.clientY + b.clientY - box.height) / 2 - box.top,
      distance: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
    };
  }
  stage.onpointerdown = (e) => {
    if (e.button || fingers.size === 2) return;
    stage.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, e);
  };
  stage.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const a = point();
    fingers.set(e.pointerId, e);
    const b = point();
    x += b.x - a.x;
    y += b.y - a.y;
    zoom(a.distance ? (scale * b.distance) / a.distance : scale, b.x, b.y);
  };
  stage.onpointercancel =
    stage.onpointerup =
    stage.onlostpointercapture =
      (e) => fingers.delete(e.pointerId);
  minus.onclick = () => zoom(scale / 1.5);
  plus.onclick = () => zoom(scale * 1.5);
  fit.onclick = () => zoom(1);
  close.onclick = () => viewer.close();
  viewer.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key) {
      case "+":
      case "=":
        plus.click();
        break;
      case "-":
        minus.click();
        break;
      case "0":
        fit.click();
        break;
      case "ArrowUp":
        y += 50;
        break;
      case "ArrowDown":
        y -= 50;
        break;
      case "ArrowLeft":
        x += 50;
        break;
      case "ArrowRight":
        x -= 50;
        break;
      default:
        return;
    }
    e.preventDefault();
    paint();
  };
  viewer.onclose = () => {
    fingers.clear();
    image.removeAttribute("src");
    trigger?.focus({ preventScroll: true });
  };
  new ResizeObserver(() => {
    if (viewer.open) paint();
  }).observe(stage);
  window.addEventListener("popstate", () => viewer.close());
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a.magnify");
    if (
      !link ||
      e.defaultPrevented ||
      e.button ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    const src = link.querySelector("img");
    if (!src?.naturalWidth) return;
    e.preventDefault();
    trigger = link;
    image.alt = src.alt;
    image.src = viewer.querySelector("a").href = src.currentSrc;
    ratio = src.naturalWidth / src.naturalHeight;
    viewer.showModal();
    x = y = 0;
    scale = 1;
    zoom(
      Math.min(
        2,
        Math.max(
          1,
          900 / Math.min(stage.clientWidth, stage.clientHeight * ratio),
        ),
      ),
    );
  });
})();
