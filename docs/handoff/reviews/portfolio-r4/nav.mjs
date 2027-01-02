import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const page = await browser.newPage();
const root = "http://127.0.0.1:8056/dev/portfolio-preview/";
page.setDefaultTimeout(12000);
try {
  await page.goto(root);
  const open = (slug) =>
    page.locator('.project-title[data-project="' + slug + '"]').click();
  const ready = (slug) =>
    page.waitForFunction(
      (id) =>
        location.hash === "#project-" + id &&
        document.querySelector("#project-drawer[open] .story") &&
        document
          .querySelector("#drawer-source")
          .pathname.endsWith("/" + (id === "lbm" ? "cdp" : id) + "/"),
      slug,
    );
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await open("lbm");
  await ready("lbm");
  for (let i = 0; i < 20; i++) {
    const next = i % 2 ? "lbm" : "cdp";
    await page.evaluate((slug) => {
      document.querySelector(".drawer-close").click();
      document
        .querySelector('.project-title[data-project="' + slug + '"]')
        .click();
    }, next);
    await page.waitForTimeout(100);
    await ready(next);
  }
  console.log("rapid x20 passed");
  await page.goBack();
  await page.waitForURL(root);
  await page.goForward();
  await ready("lbm");
  await page.locator('.detail-links a[href*="/cdp/"]').first().click();
  await ready("cdp");
  await page.goBack();
  await page.waitForURL(root);
  await page.goto(root + "#project-agent");
  await page.reload();
  await ready("agent");
  await page.keyboard.press("Escape");
  await page.waitForURL(root);
  assert(!(await page.locator("#project-drawer").isVisible()));
  await page.route("**/portfolio-preview/ecg-beat/", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({ status: 503, body: "unavailable" });
  });
  await open("ecg-beat");
  const source = page.locator("#drawer-source");
  assert.equal(await source.getAttribute("href"), null);
  await page
    .getByText("상세 정보를 불러오지 못했습니다.", { exact: false })
    .waitFor();
  assert.equal(await source.getAttribute("href"), null);
  assert(!(await source.isVisible()));
  await page.locator(".drawer-close").click();
  await page.waitForURL(root);
  await open("lbm");
  await ready("lbm");
  await source.click();
  await page.waitForURL("**/dev/portfolio/projects/cdp/#lbm");
  console.log("loading/error stale source and LBM destination passed");
  console.log("history, related project and direct entry passed");
} finally {
  console.log(page.url());
  await browser.close();
}
