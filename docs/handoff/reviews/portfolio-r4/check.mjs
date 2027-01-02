import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const root = "http://127.0.0.1:8056/dev/portfolio-preview/";
const out = fileURLToPath(new URL(".", import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const log = [],
  errors = [];
async function run(width, theme) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: true,
    colorScheme: theme,
  });
  page.setDefaultTimeout(45000);
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.route("**/*", (r) =>
    r.request().url().startsWith(root.split("/dev/")[0])
      ? r.continue()
      : r.abort(),
  );
  await page.goto(root, { waitUntil: "domcontentloaded" });
  const slugs = await page
    .locator(".project-title")
    .evaluateAll((xs) => xs.map((x) => x.dataset.project));
  assert.equal(slugs.length, 15);
  const panel = page.locator("#project-drawer"),
    sc = panel.locator(".drawer-scroll");
  const dir = out + width + "-" + theme + "/";
  fs.mkdirSync(dir, { recursive: true });
  await page.addStyleTag({
    content: "html { scroll-behavior:auto!important }",
  });
  await page.locator('.nav [href="#graduate"]').click();
  await page.waitForFunction(
    () =>
      document.querySelector(".category-bar").getBoundingClientRect().top === 0,
  );
  const bar = await page.locator(".category-bar").boundingBox();
  assert((await page.locator("#graduate").boundingBox()).y >= bar.height - 1);
  await page.screenshot({ path: dir + "sticky.jpg", quality: 85 });
  await page.evaluate(() => history.replaceState(null, "", location.pathname));
  for (const slug of slugs) {
    const trigger = page.locator('.project-title[data-project="' + slug + '"]');
    await trigger.evaluate((a) => a.scrollIntoView({ block: "center" }));
    await trigger.click();
    await panel.locator(".brief").waitFor();
    await panel
      .locator(".story img")
      .evaluateAll((xs) => Promise.all(xs.map((x) => x.decode())));
    let data = await panel.evaluate((el) => {
      const $ = (s) => el.querySelector(s),
        view = $(".drawer-scroll"),
        brief = $(".brief").getBoundingClientRect();
      return {
        role: $("#drawer-role").textContent,
        keys: [...el.querySelectorAll(".brief dt")].map((t) => t.textContent),
        fits: brief.bottom <= view.getBoundingClientRect().bottom + 1,
        before: brief.bottom < $(".visual").getBoundingClientRect().top,
        overflow:
          view.scrollWidth > view.clientWidth + 1 ||
          document.documentElement.scrollWidth > innerWidth,
        links: [...el.querySelectorAll(".detail-links a")].map((a) => a.href),
      };
    });
    assert.deepEqual(data.keys, [
      "문제",
      "핵심 접근",
      "본인 기여",
      "검증 및 결과",
    ]);
    assert(data.role && data.before && !data.overflow);
    const capture = (step) =>
      panel.screenshot({
        path: dir + slug + "-" + step + ".jpg",
        quality: 80,
        animations: "disabled",
      });
    const first = panel.locator("#drawer-content > .story");
    data.primary = await first
      .locator("img")
      .evaluateAll((imgs) =>
        imgs.map((i) => new URL(i.src).pathname.split("/").pop()),
      );
    const expected = {
      lbm: ["lbm.svg"],
      cdp: ["cdp.svg"],
      "blended-transfer": ["btl_featuremap.jpg"],
      agent: ["crea_dag.png"],
      "ad-diffusion": ["ad_result_inter.jpg", "ad_result_noninter.jpg"],
      "ecg-beat": ["beat_method.jpg"],
      "physionet-2021": ["physio_arch.jpg"],
      "zae-engine": ["trainer-hierarchy.svg"],
      "zae-labeler": ["model-contract.svg"],
      "zae-vis": ["context-package-comparison-r2-v21.svg"],
    };
    if (expected[slug]) assert.deepEqual(data.primary, expected[slug]);
    for (const caption of await panel
      .locator(".caption,figcaption")
      .allTextContents())
      assert(!caption.includes("·"), slug);
    const category =
      slugs.indexOf(slug) < 8
        ? "portfolio/projects"
        : slugs.indexOf(slug) < 12
          ? "portfolio/grad"
          : "projects";
    const expectedPath =
      "/dev/" + category + "/" + (slug === "lbm" ? "cdp" : slug) + "/";
    const source = panel.locator("#drawer-source");
    data.source = await source.evaluate((a) => a.href);
    assert.equal(new URL(data.source).pathname, expectedPath);
    assert.equal(
      await panel
        .locator("a")
        .evaluateAll(
          (as, url) => as.filter((a) => a.href === url).length,
          data.source,
        ),
      1,
    );
    assert(!(await panel.textContent()).includes("·"));
    data.buttonGap = await panel.evaluate(
      (el) =>
        el.querySelector(".drawer-close").getBoundingClientRect().left -
        el.querySelector("#drawer-source").getBoundingClientRect().right,
    );
    assert(data.buttonGap >= 0, slug);
    data.links.push(data.source);
    if (slug === "cdp")
      assert.match(
        await first.locator(".caption").innerText(),
        /이론적 확률.*실측 결과가 아닙니다/,
      );
    await capture("open");
    await sc.evaluate(
      (e) =>
        (e.scrollTop =
          e.querySelector(".caption").getBoundingClientRect().top -
          e.getBoundingClientRect().top),
    );
    const primary = !!(await first.locator(".primary-evidence").count());
    if (primary) await capture("scroll");
    await panel.locator(".support summary").click();
    await panel.locator("img").evaluateAll((xs) =>
      Promise.all(
        xs.map((x) => {
          x.loading = "eager";
          return x.decode();
        }),
      ),
    );
    if (
      primary &&
      theme === "light" &&
      [1440, 390].includes(width) &&
      (await panel.locator(".support .story").count())
    ) {
      await sc.evaluate(
        (e) =>
          (e.scrollTop +=
            e.querySelector(".support summary").getBoundingClientRect().top -
            e.getBoundingClientRect().top),
      );
      await capture("extra");
    }
    data.expandedOverflow = await sc.evaluate(
      (el) => el.scrollWidth > el.clientWidth + 1,
    );
    if (data.expandedOverflow || !data.fits)
      console.log("review", slug, width, data.fits, data.expandedOverflow);
    {
      for (const a of await panel
        .locator(
          width === 390 && theme === "light"
            ? "a.magnify"
            : "#drawer-content > .story a.magnify",
        )
        .all()) {
        await a.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await a.tap();
        const img = page.locator(".portfolio-zoom[open] img");
        await img.waitFor();
        assert.equal(
          await img.getAttribute("src"),
          await a.locator("img").evaluate((i) => i.currentSrc),
        );
        const w = (await img.boundingBox()).width;
        await page.keyboard.press("+");
        assert((await img.boundingBox()).width > w);
        if (primary && !data.zoom && [1440, 320].includes(width))
          await page.screenshot({
            path: dir + slug + "-zoom.jpg",
            quality: 88,
          });
        await page.keyboard.press("Escape");
        await img.waitFor({ state: "hidden" });
        data.zoom = (data.zoom || 0) + 1;
      }
    }
    log.push({ width, theme, slug, ...data });
    await page.keyboard.press("Escape");
    await page.waitForURL(root);
    assert(await trigger.evaluate((a) => document.activeElement === a));
  }
  await page.close();
  console.log("pass", width, theme);
}
try {
  for (const theme of ["light", "dark"])
    await Promise.all([1440, 768, 390, 350, 320].map((w) => run(w, theme)));
  assert.equal(log.length, 150);
  assert.deepEqual(errors, []);
  for (const url of new Set(
    log
      .flatMap((d) => d.links)
      .filter((url) => url.startsWith("http://127.0.0.1")),
  ))
    assert((await fetch(url, { method: "HEAD" })).ok, url);
  assert(!log.some((x) => x.expandedOverflow || !x.fits));
} finally {
  fs.writeFileSync(out + "report.json", JSON.stringify(log, null, 2) + "\n");
  await browser.close();
}
