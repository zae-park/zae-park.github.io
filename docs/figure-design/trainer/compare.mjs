// Run from the checkout root. Compare the two historical versions with the current diagrams.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const baseline = 'da9df11994e676a501a8dd9ea3ce2b78743bcfbb';
const pilot = 'b54a7413844b042237039f6b64d2ec22ac3d56ba';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  for (const [id, count] of [['trainer',20],['addons',2]]) {
    const file = 'source/diagrams/zae-engine/'+id+'.svg';
    const before = execFileSync('git',['show',baseline+':'+file]);
    const after = execFileSync('git',['show',pilot+':'+file]);
    const current = readFileSync(file);
    const page = await browser.newPage();
    await page.setContent('<style>body{margin:0}</style>'+current.toString());
    const links = await page.evaluate(async () => {
      await document.fonts.ready;
      const rects = [...document.querySelectorAll('rect')].map(el=>el.getBBox());
      const arrows = [...document.querySelectorAll('path[marker-end]')];
      const paths = arrows.map(p=>{
        const len=p.getTotalLength();
        const a=p.getPointAtLength(0), b=p.getPointAtLength(len);
        const start=rects.some(r=>
          (a.x===r.x+r.width/2 && a.y===r.y+r.height) ||
          (a.y===r.y+r.height/2 && a.x===r.x+r.width));
        const end=rects.some(r=>
          (b.x>r.x && b.x<r.x+r.width && [0,2].includes(r.y-b.y)) ||
          (b.y===r.y+r.height/2 && b.x===r.x));
        const branch=[...document.querySelectorAll('circle')].some(c=>
          +c.getAttribute('cx')===a.x && +c.getAttribute('cy')===a.y);
        return {start:start||branch,end,branch,destination:[b.x,b.y].join(',')};
      });
      const triangles = [...document.querySelectorAll('path[fill="white"]')];
      const parents = triangles.map(p=>{
        const b=p.getBBox();
        return rects.some(r=>r.y===b.y+b.height+2 && r.x<b.x && r.x+r.width>b.x+b.width);
      });
      return {paths,parents};
    });
    assert.equal(links.paths.length,count);
    assert.equal(new Set(links.paths.map(l=>l.destination)).size,count);
    assert.ok(links.paths.every(l=>l.start && l.end));
    assert.equal(links.paths.filter(l=>l.branch).length,id==='trainer'?1:0);
    assert.deepEqual(links.parents,id==='trainer'?[]:[true,true,true]);
    for (const w of [720,320]) {
      await page.setViewportSize({width:3*w+32,height:1300});
      await page.setContent(`<!doctype html><style>
        html,body{height:fit-content}body{margin:0;background:#eaeef1;display:flex;gap:16px;font:600 16px Arial;color:#243b4d}
        section{background:white;width:${w}px}header{text-align:center;padding:12px;background:#eaeef1}
        img{width:100%;height:auto;display:block}
        </style>`+[before,after,current].map((buf,i)=>
        '<section><header>'+['BEFORE','AFTER','NEW'][i]+'   /   '+w+' px</header><img src="data:image/svg+xml;base64,'+buf.toString('base64')+'"></section>').join(''));
      await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
      assert.deepEqual(await page.locator('img').evaluateAll(imgs=>imgs.map(i=>i.width)),[w,w,w]);
      await page.locator('body').screenshot({path:fileURLToPath(new URL('semantic/'+id+'-'+w+'.png',import.meta.url))});
    }
    await page.close();
  }
} finally {await browser.close();}
