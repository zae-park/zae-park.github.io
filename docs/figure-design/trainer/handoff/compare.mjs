// Run from repository root. Keep the historical comparison and site assets read-only.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const baseline = 'f4715074075ac10186f98eb52989b63bde879dc0';
const ids = ['trainer','addons'];
const args = process.argv.slice(2);
const [id, reference, candidate] = args;
const test = args.length === 0;
if (!test && (args.length !== 3 || !ids.includes(id) || !/\.svg$/i.test(candidate))) {
  throw Error('Expected no arguments or: trainer|addons reference.svg|png|jpg candidate.svg');
}
function image(bytes, extension = '.svg') {
  const mime = {'.svg':'svg+xml','.png':'png','.jpg':'jpeg','.jpeg':'jpeg'}[extension.toLowerCase()];
  assert.ok(mime, 'Unsupported reference format');
  return 'data:image/'+mime+';base64,'+bytes.toString('base64');
}
mkdirSync('figure-review', {recursive:true});
const out = mkdtempSync('figure-review/'+(test?'control':'comparison')+'-');
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  const page = await browser.newPage({deviceScaleFactor:1,offline:true});
  for (const name of test ? ids : [id]) {
    const base = image(execFileSync('git',['show',baseline+':source/diagrams/zae-engine/'+name+'.svg']));
    const sources = test ? [base,base,base] :
      [base,image(readFileSync(reference),extname(reference)),image(readFileSync(candidate))];
    for (const width of [720,350,320]) {
      await page.setViewportSize({width:3*width+32,height:1000});
      await page.setContent(`<!doctype html><style>
        body{margin:0;display:flex;gap:16px;align-items:start;background:#eaeef1}
        section{width:${width}px;flex:none;text-align:center;font:600 16px/40px Arial}
        img{display:block;width:100%;height:auto;background:white}
      </style>`+sources.map((src,i)=>
        '<section>'+(test?'CONTROL '+(i+1):['CURRENT','REFERENCE','IMPLEMENTATION'][i])+
        ' / '+width+' px<img src="'+src+'"></section>').join(''));
      const images = page.locator('img');
      const sizes = await images.evaluateAll(async imgs => Promise.all(imgs.map(async img=>{
        await img.decode();
        const {width,height,top,left} = img.getBoundingClientRect();
        return {width,height,top,left};
      })));
      assert.equal(sizes.length,3);
      assert.ok(sizes.every(s=>s.width===width && s.top===sizes[0].top && s.height>0));
      assert.ok(sizes.every((s,i)=>s.left===i*(width+16)));
      if (test) assert.ok(sizes.every(s=>s.height===sizes[0].height));
      const path = out+'/'+name+'-'+width+'.png';
      await page.locator('body').screenshot({path});
      console.log(path, sizes.map(s=>s.height));
    }
  }
} finally { await browser.close(); }
