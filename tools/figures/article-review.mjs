import {registeredFigures} from './projects.mjs';
const registered=registeredFigures(),slugs=new Set(registered.map(f=>f.slug));
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,relative,extname} from 'node:path';
const root=resolve('public-preview'),out=resolve('figure-review');await mkdir(out,{recursive:true});
async function walk(d){const entries=await readdir(d,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(d,e.name)):[join(d,e.name)]))).flat();}
const pages=(await walk(root)).filter(p=>p.endsWith('/index.html')&&!relative(root,p).startsWith('en/')&&slugs.has(p.split('/').at(-2)));
if(pages.length!==slugs.size)throw Error('Expected registered article pages, got '+pages.length);
const types={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.css':'text/css','.js':'text/javascript','.png':'image/png','.gif':'image/gif','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/dev\//,'/');let file=resolve(root,'.'+p);if(!file.startsWith(root+'/')&&file!==root)throw Error('outside root');if(p.endsWith('/'))file=join(file,'index.html');let data=await readFile(file);res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(data);}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const report=[];
const failures=[];
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  for(const file of pages){
    const slug=relative(root,file).split('/').at(-2);
    for(const width of [1440,390,360]){
      const page=await browser.newPage({viewport:{width,height:900}});
      await page.goto('http://127.0.0.1:'+server.address().port+'/dev/'+relative(root,file));
      await page.evaluate(()=>document.fonts.ready);
      const figures=registered.filter(f=>f.slug===slug);
      for(const [i,figure] of figures.entries()){
        const img=page.locator('.prose img[src$="/diagrams/'+figure.key+'.svg"]').first();
        const errors=[],warnings=[];
        const row={slug,viewportWidth:width,key:figure.key,errors,warnings};
        report.push(row);
        try {
          if(await page.locator('.prose img[src$="/diagrams/'+figure.key+'.svg"]').count()!==1)
            throw Error('Expected one registered image');
          const panel=img.locator('xpath=ancestor::figure').locator('[data-interactive-figure]');
          const enhanced=await panel.count()>0;
          const visible=enhanced?panel:img;
          await visible.scrollIntoViewIfNeeded();
          const info=await img.evaluate(async el=>{
            await el.decode();
            const b=(el.closest('figure')?.querySelector('[data-interactive-figure] svg')??el).getBoundingClientRect();
            const svg=new DOMParser().parseFromString(await (await fetch(el.src)).text(),'image/svg+xml').documentElement;
            const vw=Number(svg.getAttribute('viewBox')?.trim().split(/[ ,]+/)[2]);
            const font=Math.min(...[...svg.querySelectorAll('text')].map(t=>Number(t.getAttribute('font-size'))))*b.width/vw;
            return {src:el.getAttribute('src'),loaded:el.naturalWidth>0,width:b.width,left:b.left,right:b.right,
              viewport:innerWidth,caption:el.closest('figure')?.querySelector('figcaption')?.textContent?.trim()||null,
              alt:el.getAttribute('alt'),documentWidth:document.documentElement.scrollWidth,minFontPx:font};
          });
          Object.assign(row,info);
          if(!info.caption||!info.alt?.trim()) errors.push('Missing caption or alternative text');
          if(!info.loaded||info.left< -1||info.right>width+1||info.width<=0||info.documentWidth>width+1)
            errors.push('Invalid image or horizontal overflow');
          if(!Number.isFinite(info.minFontPx)||info.minFontPx<=0) errors.push('Invalid SVG font measurement');
          else if(info.minFontPx<11.5){
            const message='Minimum label '+info.minFontPx.toFixed(2)+' CSS px at '+width+'px';
            if(width<=760) warnings.push(message+' — inspect inline and enlarged');
            else errors.push(message);
          }
          await visible.screenshot({path:join(out,slug+'-'+width+'-'+i+'.png')});
          const viewer=page.locator('#figure-viewer');
          await (enhanced?img.locator('..'):img).click({timeout:4000});
          await viewer.waitFor({state:'visible',timeout:3000});
          const detail=viewer.locator('img');
          await detail.evaluate(el=>el.decode());
          if(width>760 || (await detail.boundingBox()).width<=info.width) await viewer.locator('[data-in]').click();
          row.enlargedWidth=(await detail.boundingBox()).width;
          if(row.enlargedWidth<=info.width || await detail.getAttribute('src')!==await img.evaluate(el=>el.currentSrc))
            errors.push('Viewer did not enlarge the original asset');
          const prefix=join(out,slug+'-'+width+'-'+i);
          await viewer.screenshot({path:prefix+'-zoom.png'});
          if(width<=760 && row.enlargedWidth>width){
            const stage=await viewer.locator('.stage').boundingBox();
            const cy=stage.y+stage.height/2;
            await page.mouse.move(width-15,cy);
            await page.mouse.down();
            await page.mouse.move(10,cy,{steps:6});
            await page.mouse.up();
            if((await detail.boundingBox()).x>=0) errors.push('Viewer pan failed');
            await viewer.screenshot({path:prefix+'-pan.png'});
          }
        } catch(e) {
          errors.push(e.message);
        } finally {
          await page.evaluate(()=>document.querySelector('#figure-viewer[open]')?.close());
        }
        for(const warning of warnings) console.warn('::warning::'+figure.key+' '+warning);
        for(const error of errors) failures.push(figure.key+' '+width+' '+error);
      }
      await page.screenshot({path:join(out,slug+'-'+width+'-article.png'),fullPage:true});
      await page.close();
    }
  }
} finally {
  if(browser)await browser.close();
  server.close();
  await writeFile(join(out,'article-report.json'),JSON.stringify(report,null,2));
}
if(failures.length) throw Error(failures.join('\n'));
