import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  const page = await browser.newPage({deviceScaleFactor:1,offline:true});
  console.log('Chromium',browser.version());
  for (const id of ['trainer','addons']) {
    const sources = ['../reference-v1/','./'].map(dir =>
      readFileSync(new URL(dir+id+'.svg',import.meta.url),'utf8'));
    const [reference,implementation] = await page.evaluate(sources=>sources.map(source=>{
      const svg = new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
      const attrs = el => Object.fromEntries([...el.attributes].map(a=>[a.name,a.value]));
      // Ignore the engine's unused marker and equivalent white background.
      const marks = [...svg.querySelectorAll('text,rect[x],svg > path,marker#a,marker#a path')];
      return {size:['width','height','viewBox'].map(k=>svg.getAttribute(k)),
        marks:marks.map(el=>[el.tagName,attrs(el),el.textContent])};
    }), sources);
    assert.deepEqual(implementation,reference);
    const labels=implementation.marks.filter(([tag])=>tag==='text');
    const min=Math.min(...labels.map(([,attrs])=>Number(attrs['font-size'])));
    for (const width of [720,350,320]) {
      const renders=[];
      for (const source of sources) {
        await page.setContent(`<style>body{margin:0}img{display:block;width:${width}px}</style><img src="data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}">`);
        await page.evaluate(()=>document.images[0].decode());
        renders.push(await page.locator('img').screenshot());
      }
      assert.ok(renders[0].equals(renders[1]),id+' '+width+' snapshot mismatch');
      const px=min*width/Number(implementation.size[0]);
      console.log(id,width,labels.length,'labels, identical PNG, min',px.toFixed(2),'px',px<11.5?'BELOW 11.5':'OK');
    }
  }
} finally { await browser.close(); }
