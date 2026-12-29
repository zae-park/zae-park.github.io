// Phase 5 evidence replay adapted from tools/figures/viewer-review.mjs.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';

const root=resolve('public-preview'), out='docs/handoff/reviews/phase5/touch';
mkdirSync(out,{recursive:true});
const pages=readdirSync(root,{recursive:true}).filter(path=>path.endsWith('/index.html'))
  .map(path=>({path,html:readFileSync(join(root,path),'utf8')}))
  .filter(p=>p.html.includes('id="figure-viewer"'));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const results=[];
try {
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:360,height:800}});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=resolve(root,decodeURIComponent(url.pathname.slice(5)));
    return url.host==='preview.test'&&file.startsWith(root+'/')&&existsSync(file)
      ? route.fulfill({path:file}) : route.abort();
  });
  page.setDefaultTimeout(3500); const client=await page.context().newCDPSession(page);
  const touch=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
  const dialog=page.locator('#figure-viewer'), detail=dialog.locator('img');
  for(const type of ['memo-vs-task-r1.svg','ownership-timeline-r1.svg','receipt-recovery-r1.svg','product-relay-r1.svg']){
    const item=pages.find(p=>p.path.includes('zae-vis-phase5-handoff'));
    assert.ok(item,'Missing sample for '+type);
    await page.goto('http://preview.test/dev/'+item.path);
    await page.evaluate(()=>document.fonts.ready);
    const img=page.locator('.prose img[src$="'+type+'"]').first();
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(el=>el.decode());
    const before=await page.evaluate(()=>({y:scrollY,width:document.documentElement.scrollWidth}));
    assert.ok(before.width<=361);
    await img.tap();
    await dialog.waitFor({state:'visible',timeout:4000});
    await detail.evaluate(el=>el.decode());
    assert.equal(await detail.getAttribute('src'),await img.evaluate(el=>el.currentSrc));
    await dialog.locator('[data-fit]').tap();
    const fit=await detail.boundingBox();
    await touch('touchStart',[[135,400],[225,400]]);
    await touch('touchMove',[[70,400],[290,400]]);
    await touch('touchEnd',[]);
    await page.waitForFunction(w=>document.querySelector('#figure-viewer img').width>w,fit.width*1.5);
    const pinch=await detail.boundingBox();
    await touch('touchStart',[[260,380]]);
    await touch('touchMove',[[120,380]]);
    await page.waitForTimeout(160); // Hold still before release to avoid a synthetic fling.
    await touch("touchMove",[[119,380]]);
    await touch('touchEnd',[]);
    await page.waitForFunction(x=>document.querySelector('#figure-viewer img').getBoundingClientRect().x<x,pinch.x-10);
    const pan=await detail.boundingBox();
    await dialog.screenshot({path:out+'/'+type+'-pinch.png'});
    await dialog.locator('[data-close]').tap();
    await page.waitForFunction(()=>!document.querySelector('#figure-viewer[open]'));
    assert.deepEqual(await page.evaluate(()=>({y:scrollY,width:document.documentElement.scrollWidth})),before);
    const trigger=page.locator('.prose [aria-haspopup="dialog"]:focus');
    await trigger.waitFor({timeout:3000});
    await page.keyboard.press('Enter');
    await dialog.waitFor({state:'visible',timeout:3000});
    await page.keyboard.press('0');
    await page.keyboard.press('+');
    assert.ok((await detail.boundingBox()).width>fit.width);
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    results.push({type,path:item.path,width:before.width,fit:fit.width,pinch:pinch.width,pan:pan.x-pinch.x});
  }
  console.log(results);
  writeFileSync(out+'/results.json',JSON.stringify(results,null,2));
} finally {await browser.close()}
