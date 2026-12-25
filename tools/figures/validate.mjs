import assert from 'node:assert/strict';
import {registeredFigures} from './projects.mjs';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const out=resolve('figure-review');await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});const errors=[];
async function inspectSvg() {
  await document.fonts.ready;
  const svg=document.querySelector('svg'), v=svg.viewBox.baseVal, errors=[];
  const context=document.createElementNS('http://www.w3.org/1999/xhtml','canvas').getContext('2d');
  const labels=[...svg.querySelectorAll('text')].map(t=>{
    const b=t.getBBox();
    if(b.x<0||b.y<0||b.x+b.width>v.width||b.y+b.height>v.height)
      errors.push('clipped: '+t.textContent);
    // SVG line boxes include leading. For simple alphabetic baselines, compare
    // painted ascenders/descenders while keeping the full horizontal extent.
    const style=getComputedStyle(t);
    if(!t.children.length && t.y.baseVal.length===1 && !t.hasAttribute('dy') &&
       ['auto','alphabetic'].includes(style.dominantBaseline) && style.writingMode==='horizontal-tb'){
      context.font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
      const m=context.measureText(t.textContent), baseline=t.y.baseVal.getItem(0).value;
      if(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>0){
        b.y=baseline-m.actualBoundingBoxAscent;
        b.height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      }
    }
    return {t,b};
  });
  for(const [i,{t,b:a}] of labels.entries()) for(const {t:other,b} of labels.slice(i+1)){
    if(a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height)
      errors.push('overlap: '+t.textContent+' / '+other.textContent);
  }
  // Only a later opaque, visible SVG fill behind the label can mask an edge.
  const masks=[...svg.querySelectorAll(':scope > rect')].filter(r=>{
    const s=getComputedStyle(r);
    return s.display!=='none' && s.visibility==='visible' && s.opacity==='1' &&
      s.fillOpacity==='1' && s.fill.startsWith('rgb(') && s.clipPath==='none' &&
      s.maskImage==='none' && s.filter==='none' && s.transform==='none';
  });
  for(const p of svg.querySelectorAll('path[marker-end]')){
    const len=p.getTotalLength();
    for(const {t,b} of labels){
      const shields=masks.filter(r=>p.parentNode===svg && t.parentNode===svg &&
        (p.compareDocumentPosition(r)&4) && (r.compareDocumentPosition(t)&4));
      for(let d=0;d<=len;d++){
        const q=p.getPointAtLength(d);
        if(q.x>b.x+2&&q.x<b.x+b.width-2&&q.y>b.y+2&&q.y<b.y+b.height-2 &&
           !shields.some(r=>r.isPointInFill(q))){
          errors.push('edge crosses text: '+t.textContent);
          break;
        }
      }
    }
  }
  return errors;
}
// Regression guard: line-box leading and opaque backgrounds must never
// excuse visible collisions, clipped text, or unmasked crossings.
async function verifyGeometry(page) {
  const check=async content=>{
    await page.setContent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">'+content+'</svg>');
    return page.evaluate(inspectSvg);
  };
  const text='<text x="40" y="50" font-size="16">Label</text>';
  const edge='<path d="M10 43H140" marker-end="url(#head)"/>';
  const mask='<rect x="30" y="30" width="80" height="30" fill="white"/>';
  assert.match((await check(text+text)).join(),/overlap/);
  assert.match((await check(text.replace('x="40"','x="-1"'))).join(),/clipped/);
  assert.match((await check(edge+text)).join(),/edge crosses/);
  assert.match((await check(mask+edge+text)).join(),/edge crosses/);
  assert.match((await check(edge+mask.replace('white','transparent')+text)).join(),/edge crosses/);
  assert.deepEqual(await check(edge+mask+text),[]);
}
try {
  const probe=await browser.newPage();
  await verifyGeometry(probe);
  await probe.close();
  for(const entry of registeredFigures()){
    const name=entry.key.replaceAll('/','-');
    const page=await browser.newPage({viewport:{width:800,height:600}});
    const url='http://localhost/'+entry.output;
    await page.route(url,route=>route.fulfill({path:resolve(entry.output),contentType:'image/svg+xml'}));
    await page.goto(url);
    const issues=await page.evaluate(inspectSvg);
    errors.push(...issues.map(x=>name+': '+x));
    for(const width of [720,390]){
      await page.setViewportSize({width,height:600});
      await page.locator('svg').screenshot({path:resolve(out,name+'-'+width+'.png')});
    }
    await page.close();
  }
} finally {await browser.close();}
await writeFile(resolve(out,'report.json'),JSON.stringify({errors},null,2));if(errors.length)throw Error(errors.join('\n'));
