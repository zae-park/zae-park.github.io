const q = (s) => document.querySelector(s),
  modal = q("dialog"),
  pan = q("#pan");
q("select").onchange = (e) => {
  if (e.target.value) location.hash = e.target.value;
  e.target.value = "";
};
q("#close").onclick = () => modal.close();
q("#scale").onclick = () => {
  q("#scale").textContent = pan.classList.toggle("big") ? "맞춤" : "2×";
};
document.addEventListener("click", (e) => {
  const target = e.target.closest(".zoom,[data-src]");
  if (!target) return;
  const key = target.closest("article").querySelector("small").textContent;
  const src = target.dataset.src;
  q("#key").textContent = src ? (src === "input" ? src : key[0]) + ".mjs" : key;
  pan.hidden = q("#scale").hidden = !!src;
  q("dialog pre").hidden = !src;
  if (src)
    q("dialog pre").textContent = q(
      "#code" + (src === "input" ? src : key[0]),
    ).content.textContent;
  else {
    pan.classList.remove("big");
    q("#scale").textContent = "2×";
    pan.replaceChildren(target.querySelector("img").cloneNode());
  }
  modal.showModal();
  pan.scrollTo(0, 0);
  q("dialog pre").scrollTo(0, 0);
});
