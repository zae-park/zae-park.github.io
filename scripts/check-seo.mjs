// Search metadata and localization invariants for both build targets.
import fs from 'node:fs';
import {htmlPages,SITE} from './html-pages.mjs';
const preview=process.env.BLOG_PREVIEW==='1',root=preview?'public-preview':'dist',base=preview?'/dev/':'/';
const errors=[];const fail=(p,m)=>errors.push(`${p.file??p}: ${m}`);
const pages=htmlPages(root,base),byUrl=new Map(pages.map(p=>[p.url,p]));
const isPost=p=>/^(?:[a-z]{2}\/)?\d{4}\/\d{2}\/\d{2}\//.test(p.file);

if(preview){for(const p of pages)if(!p.noindex)fail(p,'DEV page is indexable');}
else for(const p of pages){
  if(p.noindex)continue;
  if(p.canonicals.length!==1)fail(p,`expected one canonical, found ${p.canonicals.length}`);
  else if(!byUrl.has(p.canonical))fail(p,`canonical does not exist: ${p.canonical}`);
  if(!p.title||!p.description)fail(p,'missing title or description');
}
// Every production page is measured once with the same property; previews are not measured.
for(const p of pages){
  const html=fs.readFileSync(root+'/'+p.file,'utf8'),tags=html.match(/googletagmanager\.com\/gtag\/js\?id=G-VER5KPGTDK/g)?.length??0;
  if(tags!==(preview?0:1)||(html.match(/gtag\('config','G-VER5KPGTDK'\)/g)?.length??0)!==tags)fail(p,`expected ${preview?0:1} Analytics tag, found ${tags}`);
}
const titles=new Map();
for(const p of pages){
  if(p.noindex&&!preview||p.canonical!==p.url)continue;
  if(p.title&&titles.has(p.title))fail(p,`duplicate title with ${titles.get(p.title)}`);
  titles.set(p.title,p.file);
}
for(const p of pages){
  const expected=p.file.match(/^(en)\//)?.[1]??'ko';
  if(p.lang!==expected)fail(p,`html lang ${p.lang}, expected ${expected}`);
  const types=[];
  for(const raw of p.jsonld)try{types.push(...JSON.parse(raw)['@graph'].map(x=>x['@type']))}catch(e){fail(p,'invalid JSON-LD '+e.message)}
  if(isPost(p)&&!(types.includes('BlogPosting')&&types.includes('BreadcrumbList')))fail(p,'missing article structured data');
  if(p.alternates.length){
    if(!p.alternates.some(([l,u])=>l===p.lang&&u===p.url))fail(p,'hreflang set lacks a self reference');
    for(const [l,u] of p.alternates){
      const target=byUrl.get(u);
      if(!target)fail(p,`hreflang target missing: ${u}`);
      else if(!target.alternates.some(([,back])=>back===p.url))fail(p,`hreflang not reciprocal: ${u}`);
      else if(l!=='x-default'&&target.lang!==l)fail(p,`hreflang ${l} points to a ${target.lang} page`);
    }
  }
}
if(!preview){
  const sitemap=fs.readFileSync(root+'/sitemap.xml','utf8');
  const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  for(const u of locs)if(!byUrl.has(u))fail('sitemap.xml','missing page '+u);
  for(const p of pages.filter(isPost))if(!locs.includes(p.url))fail('sitemap.xml','missing article '+p.url);
  if(locs.length!==new Set(locs).size)fail('sitemap.xml','duplicate URLs');
  if(!fs.readFileSync(root+'/robots.txt','utf8').includes(`Sitemap: ${SITE}/sitemap.xml`))fail('robots.txt','missing sitemap');
  if(!fs.existsSync(root+'/404.html'))fail('404.html','missing');
  const home=fs.readFileSync(root+'/index.html','utf8');
  for(const tag of ['naver-site-verification','googletagmanager.com/gtag/js'])if(!home.includes(tag))fail('index.html',`missing ${tag}; search consoles would lose site ownership`);
  // Translated drafts share file names with published originals, so check by full route.
  for(const lang of ['en']){const dir=`source/_drafts/${lang}`;if(!fs.existsSync(dir))continue;
    for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.md')))if(pages.some(p=>p.file.startsWith(lang+'/')&&p.file.endsWith('/'+name.slice(0,-3)+'/index.html'))&&!fs.existsSync(`source/_posts/${lang}/${name}`))fail(name,'translated draft leaked');}
}
if(errors.length){console.error(errors.join('\n'));throw Error(`${errors.length} SEO check failures`);}
console.log(`SEO checks passed (${pages.length} pages)`);
