import {chromium} from 'playwright';
import {readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve('source/diagrams/zae-engine'),out=resolve('figure-review');await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});const errors=[];
try{for(const name of (await readdir(dir)).filter(n=>n.endsWith('.svg'))){const page=await browser.newPage({viewport:{width:800,height:600}});await page.goto(pathToFileURL(resolve(dir,name)).href);await page.evaluate(()=>document.fonts.ready);const issues=await page.evaluate(()=>{const svg=document.documentElement,v=svg.viewBox.baseVal,ts=[...svg.querySelectorAll('text')],errs=[];for(const t of ts){const b=t.getBBox();if(b.x<0||b.y<0||b.x+b.width>v.width||b.y+b.height>v.height)errs.push('clipped: '+t.textContent);}for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){const a=ts[i].getBBox(),b=ts[j].getBBox();if(a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height)errs.push('overlap: '+ts[i].textContent+' / '+ts[j].textContent);}return errs;});errors.push(...issues.map(x=>name+': '+x));for(const width of [720,390]){await page.setViewportSize({width,height:600});await page.locator('svg').screenshot({path:resolve(out,name+'-'+width+'.png')});}await page.close();}}finally{await browser.close();}
await writeFile(resolve(out,'report.json'),JSON.stringify({errors},null,2));if(errors.length)throw Error(errors.join('\n'));
