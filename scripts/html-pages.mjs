// Reads the SEO-relevant head of every built page.
import fs from 'node:fs';import path from 'node:path';
export const SITE='https://zae-park.github.io';
export function htmlPages(root,base='/'){
  return fs.readdirSync(root,{recursive:true}).map(f=>f.split(path.sep).join('/')).filter(f=>f.endsWith('.html')&&!f.startsWith('pagefind/')).sort().map(file=>{
    const html=fs.readFileSync(path.join(root,file),'utf8');
    const head=html.slice(0,html.search(/<\/head>/i));
    const all=re=>[...head.matchAll(re)];
    return {file,html,
      url:new URL(base+file.replace(/(^|\/)index\.html$/,'$1'),SITE).href,
      lang:html.match(/<html[^>]*\blang="([^"]+)"/)?.[1],
      title:head.match(/<title[^>]*>([^<]*)<\/title>/)?.[1],
      description:head.match(/<meta name="description" content="([^"]*)"/)?.[1],
      canonicals:all(/<link rel="canonical" href="([^"]+)"/g).map(m=>m[1]),
      get canonical(){return this.canonicals[0]},
      alternates:all(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g).map(m=>[m[1],m[2]]),
      modified:head.match(/<meta property="article:modified_time" content="([^"]+)"/)?.[1]??head.match(/<meta property="article:published_time" content="([^"]+)"/)?.[1],
      jsonld:all(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).map(m=>m[1]),
      noindex:/<meta name="robots" content="noindex/.test(head),
      sitemapExcluded:/<html[^>]*\bdata-sitemap="exclude"/.test(html)};
  });
}
