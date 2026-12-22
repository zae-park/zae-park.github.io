// Run from the checkout root. Only writes the four review sheets beside this file.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const baseline = 'da9df11994e676a501a8dd9ea3ce2b78743bcfbb';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  for (const [id, count] of [['trainer',5],['addons',5]]) {
    const file = 'source/diagrams/zae-engine/'+id+'.svg';
    const before = execFileSync('git',['show',baseline+':'+file]);
    const after = readFileSync(file);
    const page = await browser.newPage();
    await page.setContent('<style>body{margin:0}</style>'+after.toString());
    const links = await page.evaluate(async () => {
      await document.fonts.ready;
      const rects = [...document.querySelectorAll('rect')].map(el=>el.getBBox());
      const port=(x,y)=>rects.some(b=>
        (x===b.x+b.width/2 && (y===b.y||y===b.y+b.height))||
        (y===b.y+b.height/2 && (x===b.x||x===b.x+b.width)));
      return [...document.querySelectorAll('path[marker-end]')].map(p=>{
        const a=p.getPointAtLength(0), b=p.getPointAtLength(p.getTotalLength());
        return {start:port(a.x,a.y), end:port(b.x,b.y),
          destination:[b.x,b.y].join(','),straight:a.x===b.x||a.y===b.y};
      });
    });
    assert.equal(links.length,count);
    assert.equal(new Set(links.map(l=>l.destination)).size,count);
    assert.ok(links.every(l=>l.straight && l.start));
    assert.equal(links.filter(l=>l.end).length,id==='trainer'?2:5);
    for (const w of [720,320]) {
      await page.setViewportSize({width:2*w+16,height:1000});
      await page.setContent(`<!doctype html><style>
        html,body{height:fit-content}body{margin:0;background:#eaeef1;display:flex;gap:16px;font:600 16px Arial;color:#243b4d}
        section{background:white;width:${w}px}header{text-align:center;padding:12px;background:#eaeef1}
        img{width:100%;height:auto;display:block}
        </style>`+[before,after].map((buf,i)=>
        '<section><header>'+(i?'AFTER':'BEFORE')+'   /   '+w+' px</header><img src="data:image/svg+xml;base64,'+buf.toString('base64')+'"></section>').join(''));
      await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
      assert.deepEqual(await page.locator('img').evaluateAll(imgs=>imgs.map(i=>i.width)),[w,w]);
      await page.locator('body').screenshot({path:fileURLToPath(new URL(id+'-'+w+'.png',import.meta.url))});
    }
    await page.close();
  }
} finally {await browser.close();}
