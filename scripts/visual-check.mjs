import { chromium } from 'playwright';
import fs from 'node:fs';
const base=process.env.VISUAL_BASE||'http://127.0.0.1:4173/dev/';
const out=process.env.VISUAL_OUT||'visual-review';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});const results=[];
try{
 for(const [label,width,height] of [['desktop',1440,1000],['tablet',820,1180],['mobile',390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  for(const [slug,count] of [['memory',4],['handoff',3],['evolution',4]]){
   const url=base+'2026/11/29/zae-vis-phase0-'+slug+'/?visual='+Date.now();
   const response=await page.goto(url,{waitUntil:'networkidle'});if(!response?.ok())throw Error(url+' '+response?.status());
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
   const figures=page.locator('.screen-figure');await figures.first().waitFor();if(await figures.count()!==count)throw Error('Unexpected figure count '+slug);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);if(overflow)throw Error('Page overflow '+label+' '+slug);
   for(let i=0;i<count;i++){const fig=figures.nth(i);const info=await fig.evaluate(el=>{const img=el.querySelector('img');const b=img.getBoundingClientRect();return {src:img.getAttribute('src'),loaded:img.complete&&img.naturalWidth>0,width:b.width,height:b.height,side:el.classList.contains('screen-figure-tall'),columns:getComputedStyle(el).gridTemplateColumns,overflow:el.scrollWidth>el.clientWidth+2};});if(!info.loaded||!info.src.endsWith('-layout.svg')||info.overflow||info.width>width||info.height>height)throw Error(JSON.stringify(info));await fig.screenshot({path:out+'/'+label+'-'+slug+'-'+(i+1)+'.png',animations:'disabled'});results.push({label,slug,figure:i+1,...info});}
   await page.screenshot({path:out+'/'+label+'-'+slug+'-page.png',fullPage:true,animations:'disabled'});
  }
  await page.close();
 }
}finally{await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}
