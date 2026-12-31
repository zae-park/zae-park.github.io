import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const origin = "http://preview.test";
const intro = "2026/12/30/inductive-bias-introduction/";
const next = "2026/12/31/architectural-inductive-bias/";
assert(process.argv[2], "supply isolated root fixture directory");
try {
  for (const [base, dir] of [
    ["/dev/", "public-preview"],
    ["/", resolve(process.argv[2], "dist")],
  ]) {
    const root = resolve(dir);
    const page = await browser.newPage({
      viewport: { width: 390, height: 820 },
      isMobile: true,
      hasTouch: true,
    });
    await page.route("**/*", (r) => {
      const u = new URL(r.request().url());
      const file = resolve(
        root,
        u.pathname.slice(base.length) +
          (u.pathname.endsWith("/") ? "index.html" : ""),
      );
      return u.origin === origin &&
        u.pathname.startsWith(base) &&
        file.startsWith(root + sep) &&
        existsSync(file)
        ? r.fulfill({ path: file })
        : r.abort();
    });
    await page.goto(origin + base + intro);
    const prose = page.locator(".prose");
    assert.ok(!(await prose.innerText()).includes("**"));
    assert.equal(await prose.locator(".katex-error").count(), 0);
    assert.equal(await prose.locator(".katex-display").count(), 9);
    assert.equal(await prose.locator("figure").count(), 6);
    if (base === "/dev/") {
      for (const [id, needle] of [
        ["axes", "제한과 선호는 편향이"],
        ["offset", "상대 위치의 부호"],
        ["gradient", "스칼라 계수"],
        ["prior", "손상된 파형"],
        ["next", "심화 1/2"],
      ]) {
        const para = prose.locator("p").filter({ hasText: needle });
        assert.equal(await para.count(), 1);
        await para.screenshot({
          path: "docs/handoff/reviews/ib/r10/" + id + ".png",
        });
      }
    }
    const link = prose.getByRole("link", { name: "심화 1/2", exact: true });
    assert.equal(
      await link.getAttribute("href"),
      "../../31/architectural-inductive-bias/",
    );
    await link.tap();
    await page.waitForURL(origin + base + next);
    assert.equal(await prose.locator("figure").count(), 8);
    await prose.getByRole("link", { name: "개론", exact: true }).tap();
    await page.waitForURL(origin + base + intro);
    console.log(
      base + intro,
      "->",
      base + next,
      "->",
      new URL(page.url()).pathname,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
