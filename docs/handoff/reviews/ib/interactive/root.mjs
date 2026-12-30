// Run against a temporary production-base fixture, never the published source tree.
import { chromium } from "playwright";
import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const root = resolve(process.argv[2], "dist");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage();
  await page.route("**/*", (r) => {
    const url = new URL(r.request().url());
    const file = resolve(
      root,
      url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : ""),
    );
    return url.host === "root.test" &&
      file.startsWith(root + sep) &&
      existsSync(file)
      ? r.fulfill({ path: file })
      : r.abort();
  });
  await page.goto("http://root.test/2026/12/20/reuse-demo/");
  const slider = page.getByRole("slider");
  await slider.press("Home", { timeout: 4000 });
  assert.equal(await page.locator("[data-value]").textContent(), "gₐ(4) = -8");
  assert.equal(
    await page.locator("figure > a").getAttribute("href"),
    "/diagrams/inductive-bias/fit.svg",
  );
  await page.locator("figure > a").click();
  await page.locator("#figure-viewer[open]").waitFor({ timeout: 3000 });
  console.log("Root fixture passed");
} finally {
  await browser.close();
}
