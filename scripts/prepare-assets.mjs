import fs from 'node:fs';import path from 'node:path';import matter from 'gray-matter';
const preview=process.env.BLOG_PREVIEW==='1',base=preview?'/dev/':'/';
fs.rmSync('public',{recursive:true,force:true});fs.mkdirSync('public',{recursive:true});
// Keep diagrams owned only by opt-in drafts out of the production artifact.
const draftOnly = new Set();
if (!preview) {
  const references = (dir, onlyInteractive = false) => {
    const paths = new Set();
    if (!fs.existsSync(dir)) return paths;
    for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.md'))) {
      const { data, content } = matter(fs.readFileSync(path.join(dir,file), 'utf8'));
      if (onlyInteractive && !data.interactive_figures?.length) continue;
      for (const [url] of content.matchAll(/\/diagrams\/[\w/-]+\.svg/g)) paths.add(url);
    }
    return paths;
  };
  const drafts = references('source/_drafts',true);
  const posts = references('source/_posts');
  for (const url of drafts) if (!posts.has(url)) draftOnly.add(url.slice(1));
}
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.name.startsWith('_'))continue;const p=path.join(dir,e.name),rel=path.relative('source',p),target=path.join('public',rel);if(e.isDirectory()){walk(p);continue}if(p.endsWith('.md')||draftOnly.has(rel.split(path.sep).join('/')))continue;fs.mkdirSync(path.dirname(target),{recursive:true});if(p.endsWith('.html')){let body=matter(fs.readFileSync(p,'utf8')).content;if(preview){body=body.replace(/<\/head>/i,'<meta name="robots" content="noindex,nofollow"></head>').replace(/((?:href|src)=["'])(\/(?!\/|dev\/))/g,'$1/dev$2')}fs.writeFileSync(target,body)}else fs.copyFileSync(p,target)}}
walk('source');for(const name of ['zaevicon.ico']){const p='themes/Chic/source/'+name;if(fs.existsSync(p))fs.copyFileSync(p,'public/'+name)}
