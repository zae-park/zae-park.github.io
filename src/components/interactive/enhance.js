// The adjacent template is inert until the adapter completes successfully.
// Wait for the existing image viewer to bind to the original, unmodified link.
const template = document.currentScript.previousElementSibling;
document.addEventListener(
  "DOMContentLoaded",
  () => {
    for (const img of document.querySelectorAll(".prose figure > a > img")) {
      if (img.getAttribute("src") !== template.dataset.reference) continue;
      const link = img.parentElement;
      const panel = template.content.firstElementChild.cloneNode(true);
      mount(panel);
      panel.dataset.interactiveFigure = "";
      link.before(panel);
      img.style.display = "none";
      const label =
        document.documentElement.lang === "en"
          ? "Enlarge default figure"
          : "기본값 그림 확대";
      link.append(label + " ↗");
      link.setAttribute("aria-label", label);
      link.style.cssText = "font-size:14px;text-align:center;padding:8px 0";
    }
  },
  { once: true },
);
