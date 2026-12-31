import {chromium} from "playwright";
import {fileURLToPath} from "node:url";
import fs from "node:fs";
const dir=fileURLToPath(new URL(".",import.meta.url));
const routes=new Set(JSON.parse(fs.readFileSync(dir+"/../static.json")).map(row=>row[1]));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const page=await browser.newPage({viewport:{width:360,height:840}});
const results=[];
for(const route of routes){
 await page.goto(process.env.BASE+route);
 await page.evaluate(()=>document.fonts.ready);
 const duplicates=await page.evaluate(()=>{
  const links=[...document.querySelectorAll('.prose a[href*="/diagrams/"]')].filter(a=>a.innerText.trim());
  return links.filter((a,i)=>links.slice(0,i).some(b=>a.href===b.href&&a.innerText===b.innerText)).map(a=>[a.innerText,a.getAttribute('href')]);
 });
 results.push({route,duplicates});
 if(route.includes("phase0-memory")){
  const link=page.getByRole("link",{name:"공유 기억의 전체 구성도",exact:true});
  if(await link.count()===2){
   await link.last().evaluate(el=>el.scrollIntoView({block:"end"}));
   await page.screenshot({path:dir+"/memory-f7.png"});
  }
 }
}
fs.writeFileSync(dir+"/links.json",JSON.stringify(results,null,2)+"\n");
await browser.close();
