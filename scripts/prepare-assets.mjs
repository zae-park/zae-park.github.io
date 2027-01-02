import fs from 'node:fs';import path from 'node:path';import matter from 'gray-matter';
const preview=process.env.BLOG_PREVIEW==='1',base=preview?'/dev/':'/';
fs.rmSync('public',{recursive:true,force:true});fs.mkdirSync('public',{recursive:true});
// Keep diagrams owned only by drafts out of the production artifact.
const draftOnly = new Set();
if (!preview) {
  const references = (dir) => {
    const paths = new Set();
    if (!fs.existsSync(dir)) return paths;
    for (const file of fs.readdirSync(dir,{recursive:true}).filter(name => name.endsWith('.md'))) {
      const { content } = matter(fs.readFileSync(path.join(dir,file), 'utf8'));
      for (const [url] of content.matchAll(/\/diagrams\/[\w/-]+\.svg/g)) paths.add(url);
    }
    return paths;
  };
  const drafts = references('source/_drafts');
  const posts = references('source/_posts');
  for (const url of drafts) if (!posts.has(url)) draftOnly.add(url.slice(1));
}
// Same Analytics tag as Base.astro; production only.
const analytics=`<script async src="https://www.googletagmanager.com/gtag/js?id=G-VER5KPGTDK"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-VER5KPGTDK');</script>`;
// Standalone portfolio pages get the head tags Base.astro gives every other page.
function addHead(body,rel){
  const url=new URL(rel.split(path.sep).join('/').replace(/(^|\/)index\.html$/,'$1'),'https://zae-park.github.io/').href;
  const title=body.match(/<title>([^<]*)<\/title>/)?.[1]??'',description=body.match(/<meta name="description" content="([^"]*)"/)?.[1]??'';
  // Portfolio summary panels name their detail page as canonical themselves.
  const canonical=body.includes('<link rel="canonical"')?'':`<link rel="canonical" href="${url}">`;
  // Korean and English versions name each other; summary panels leave this to their detail page.
  const lang=body.match(/<html lang="(\w+)"/)?.[1]??'ko',ko=rel.split(path.sep).join('/').replace(/^en\//,'');
  const page=p=>new URL(p.replace(/(^|\/)index\.html$/,'$1'),'https://zae-park.github.io/').href;
  const paired=canonical&&fs.existsSync('source/'+ko)&&fs.existsSync('source/en/'+ko);
  const locale={ko:'ko_KR',en:'en_US'};
  const alternates=paired?[['ko',ko],['en','en/'+ko],['x-default',ko]].map(([l,p])=>`<link rel="alternate" hreflang="${l}" href="${page(p)}">`).join('')+`<meta property="og:locale:alternate" content="${locale[lang==='en'?'ko':'en']}">`:'';
  const tags=`${canonical}${alternates}<meta property="og:locale" content="${locale[lang]}"><meta property="og:site_name" content="zae."><meta property="og:type" content="website"><meta property="og:title" content="${title.replaceAll('"','&quot;')}"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://zae-park.github.io/image/happy_bday.jpg"><meta name="twitter:card" content="summary">${analytics}`;
  return body.replace(/<\/head>/i,()=>tags+'</head>');
}
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.name.startsWith('_'))continue;const p=path.join(dir,e.name),rel=path.relative('source',p),target=path.join('public',rel);if(e.isDirectory()){walk(p);continue}if(p.endsWith('.md')||draftOnly.has(rel.split(path.sep).join('/')))continue;fs.mkdirSync(path.dirname(target),{recursive:true});if(p.endsWith('.html')){let body=matter(fs.readFileSync(p,'utf8')).content;if(preview){body=body.replace(/<\/head>/i,'<meta name="robots" content="noindex,nofollow"></head>').replace(/((?:href|src)=["'])(\/(?!\/|dev\/))/g,'$1/dev$2')}else body=addHead(body,rel);fs.writeFileSync(target,body)}else fs.copyFileSync(p,target)}}
walk('source');for(const name of ['zaevicon.ico']){const p='themes/Chic/source/'+name;if(fs.existsSync(p))fs.copyFileSync(p,'public/'+name)}
