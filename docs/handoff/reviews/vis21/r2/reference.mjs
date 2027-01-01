import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
const dir=fileURLToPath(new URL(".",import.meta.url));
const out=process.argv[2];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const page=await browser.newPage({viewport:{width:1280,height:900}});
for(const line of fs.readFileSync(dir+"SHA256SUMS","utf8").trim().split("\n")){
  const name=line.split("/").pop();
  const source=fs.readFileSync("docs/figure-design/zae-vis/series-followup-r2/"+name);
  for(const w of name.includes("mobile")?[320,350]:[720]){
    await page.setContent(`<img style="width:${w}px;box-sizing:border-box;border:1px solid #e5e7eb;border-radius:6px" src="data:image/svg+xml;base64,${source.toString("base64")}">`);
    await page.locator("img").screenshot({path:out+"/"+name+"-"+w+".png"});
  }
}
const base=process.env.BASE||"http://localhost:8021/dev";
await page.goto(base+"/2026/12/18/zae-vis-phase2-knowledge/");
const rows=[];
for(const width of [1280,641,640,390,360,350,320]){
  await page.setViewportSize({width,height:900});
  for(const [key,stem] of [["review","review"],["evolution","evolution"]]){
    const fig=page.locator(".vis-p2-"+key);
    const images=await fig.locator("img:visible").evaluateAll(els=>els.map(e=>e.currentSrc.split("/").pop()));
    assert.deepEqual(images,width>640?[stem+"1440.png"]:key==="review"?["review-source-crop.png","review-candidate-crop.png"]:["evolution-status-crop.png","evolution-plan-crop.png"]);
    const link=page.locator('a:visible[href$="'+stem+'1440.png"]').filter({hasText:"전체 화면 원본 열기"});
    const href=await link.getAttribute("href");
    assert.equal((await page.request.get(new URL(href,page.url()).href)).status(),200);
    assert.equal(await fig.locator("figcaption").count(),1);
    rows.push({width,images,href});
  }
}
fs.writeFileSync(dir+"phase2.json",JSON.stringify(rows,null,2)+"\n");
await browser.close();
