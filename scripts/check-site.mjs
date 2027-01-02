import fs from 'node:fs';import {createHash} from 'node:crypto';const diagramAsset=name=>name+(['v02','v03','v08'].includes(name)?'-r2':'')+'-panel-layout.svg';const preview=process.env.BLOG_PREVIEW==='1';const root=preview?'public-preview':'dist';for(const p of ['index.html','archives/index.html','category/index.html','tag/index.html','about/index.html','portfolio/index.html','award.html','publish.html','CV_SeongJae_Park_2026.pdf','2023/01/15/CT-CS/index.html','projects/zae-vis/index.html','pagefind/pagefind.js'])if(!fs.existsSync(root+'/'+p))throw Error('Missing '+p);const home=fs.readFileSync(root+'/index.html','utf8');if(preview){if(!home.includes('DEV PREVIEW')||!home.includes('noindex')||home.includes('G-VER5KPGTDK'))throw Error('Preview markers');for(const p of ['memory','evolution'])if(!fs.existsSync(root+'/2026/11/29/zae-vis-phase0-'+p+'/index.html'))throw Error('Missing draft '+p)}else {if(home.includes('DEV PREVIEW'))throw Error('Preview marker in production');for(const name of fs.readdirSync('source/_drafts').filter(n=>n.endsWith('.md'))){const slug=name.slice(0,-3);if(home.includes('/'+slug+'/'))throw Error('Draft leakage '+slug);}}for(const name of Array.from({length:11},(_,i)=>'v'+String(i+1).padStart(2,'0')))if(!fs.existsSync(root+'/diagrams/zae-vis-phase0/'+diagramAsset(name)))throw Error('Missing diagram '+name);console.log('Static checks passed');
for(const p of ['research/index.html','projects/index.html','search/index.html','Portfolio_PSJ.pdf','portfolio/grad/index.html','portfolio/projects/index.html',...['agent','cdp','ad-diffusion','ecg-beat','ecg-devices','ecg-captioning','physionet-2021'].map(x=>'portfolio/projects/'+x+'/index.html'),...['ct-mar','blended-transfer','slim-net','mri-workflow'].map(x=>'portfolio/grad/'+x+'/index.html')])if(!fs.existsSync(root+'/'+p))throw Error('Missing portfolio/navigation route '+p);
for(const p of ['portfolio/index.html','research/index.html','projects/index.html','about/index.html']){const html=fs.readFileSync(root+'/'+p,'utf8');if(preview&&!html.includes('noindex'))throw Error('Missing preview noindex '+p);}

if(!home.includes('data-search-widget')||!home.includes('data-search-open'))throw Error('Missing search widget');const nav=home.match(/<nav aria-label="Main navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1]??'';if(!nav.includes('Portfolio')||/>\s*(Writing|Projects|Research|About|Search)\s*</.test(nav))throw Error('Unexpected primary navigation');

if(!home.includes('blog-feed')||!home.includes('blog-sidebar')||!home.includes('project-cards')||!home.includes('home-recent')||home.includes('featured-story')||home.includes('home-intro'))throw Error('Unexpected reading-first home sections');if(!fs.existsSync(root+'/rss.xml'))throw Error('Missing RSS');const rss=fs.readFileSync(root+'/rss.xml','utf8');for(const name of fs.readdirSync('source/_drafts').filter(n=>n.endsWith('.md'))){if(rss.includes('/'+name.slice(0,-3)+'/'))throw Error('Draft leaked into RSS '+name);}

if(fs.existsSync(root+'/2026/11/29/zae-vis-phase0-stack/index.html')||home.includes('Node.js로 시작하려다 Python을 선택한 이유'))throw Error('Removed stack article still visible');

// Historical diagrams remain available as assets, but articles need not link all of them.
if(preview){for(let id=1;id<=11;id++){const name='v'+String(id).padStart(2,'0');const asset=diagramAsset(name);const story=fs.readFileSync(root+'/diagrams/zae-vis-phase0/'+name+(id===2?'-r2':'')+'-story-layout.svg','utf8');if(!story.includes('viewBox=')||/<script|<foreignObject/i.test(story))throw Error('Invalid story figure '+id);const svg=fs.readFileSync(root+'/diagrams/zae-vis-phase0/'+asset,'utf8');if(svg.includes('Relationship key')||!svg.includes('viewBox='))throw Error('Stale diagram content '+asset);}}
if(preview){for(const p of ['memory','evolution']){const html=fs.readFileSync(root+'/2026/11/29/zae-vis-phase0-'+p+'/index.html','utf8');for(const match of html.matchAll(/(?:href|src)="[^"]*\/diagrams\/zae-vis-phase0\/([^"?#]+)(?:[?#][^"]*)?"/g)){const asset=decodeURIComponent(match[1]);if(!fs.existsSync(root+'/diagrams/zae-vis-phase0/'+asset))throw Error('Broken diagram reference '+p+' '+asset);}}}

if(preview){for(const p of ['memory','evolution']){const html=fs.readFileSync(root+'/2026/11/29/zae-vis-phase0-'+p+'/index.html','utf8');if(!html.includes('data-footnotes')||!html.includes('data-footnote-ref')||!html.includes('data-footnote-backref'))throw Error('Missing rendered footnotes '+p);if(/<details(?![^>]*class="series-outline")[\s>]/.test(html))throw Error('Unexpected collapsible content '+p);}}

if(preview){const removed='/2026/11/29/zae-vis-phase0-handoff/';if(fs.existsSync(root+removed+'index.html')||home.includes(removed))throw Error('Merged handoff draft still visible');const merged=fs.readFileSync(root+'/2026/11/29/zae-vis-phase0-memory/index.html','utf8');if(!merged.includes('Claude에서 Cursor로')||!merged.includes('Fencing Token')||!merged.includes('Context Package'))throw Error('Merged narrative incomplete');for(const fig of ['handoff-roundtrip-logos.webp','memory-f2-r2.svg','memory-f3-r2.svg','v01-story-layout-v21.svg','context-package-comparison-r2-v21.svg','handoff-return-timeline-r2.svg','memory-f7-r2.svg'])if(!merged.includes('/diagrams/zae-vis-phase0/'+fig))throw Error('Missing merged scenario '+fig);}

if(preview){const html=fs.readFileSync(root+'/2026/11/29/zae-vis-phase0-memory/index.html','utf8');const images=[...html.matchAll(/<img\b[^>]*\bsrc="([^"]*\/diagrams\/zae-vis-phase0\/[^"/]+\.(?:svg|webp))"/g)].map(m=>m[1].split('/').pop());const expected=['handoff-roundtrip-logos.webp','memory-f2-r2.svg','memory-f3-r2.svg','v01-story-layout-v21.svg','context-package-comparison-r2-v21.svg','handoff-return-timeline-r2.svg','memory-f7-r2.svg'];if(JSON.stringify(images)!==JSON.stringify(expected))throw Error('Unexpected memory figure order: '+images.join(', '));}

if(preview){const html=fs.readFileSync(root+'/2026/11/29/zae-vis-phase0-evolution/index.html','utf8');const images=[...html.matchAll(/<img\b[^>]*\bsrc="([^"]*\/diagrams\/zae-vis-phase0\/[^"/]+\.svg)"/g)].map(m=>m[1].split('/').pop());const expected=["evolution-experiment-knowledge-r6-v21.svg","evolution-stable-core-r1-v21.svg","evolution-f3-r2.svg","evolution-concept-records-r6.svg","evolution-f5-r2.svg"];if(JSON.stringify(images)!==JSON.stringify(expected))throw Error('Unexpected evolution figure order: '+images.join(', '));for(const name of expected){const svg=fs.readFileSync(root+'/diagrams/zae-vis-phase0/'+name,'utf8');if(!svg.includes('viewBox=')||/<script|<foreignObject/i.test(svg))throw Error('Invalid evolution figure '+name);}}


if(preview){const expected={"knowledge":["knowledge-conflict-layout.svg","knowledge-evidence-layout-v21.svg","knowledge-validtime-layout.svg","handoff-roundtrip-layout.svg","command-retry-layout.svg","command-atomic-layout.svg"]};const project=fs.readFileSync(root+'/projects/zae-vis/index.html','utf8');for(const [slug,figures] of Object.entries(expected)){const route='/2026/12/02/zae-vis-phase1-'+slug+'/';const html=fs.readFileSync(root+route+'index.html','utf8');if(!project.includes(route))throw Error('Missing Phase 1 project listing '+slug);const actual=[...html.matchAll(/<img\b[^>]*\bsrc="([^"]*\/diagrams\/zae-vis-phase1\/[^"/]+\.(?:svg|webp))"/g)].map(m=>m[1].split('/').pop());if(JSON.stringify(actual)!==JSON.stringify(figures))throw Error('Unexpected Phase 1 figures '+slug+': '+actual.join(', '));for(const name of figures){const f=root+'/diagrams/zae-vis-phase1/'+name;if(!fs.existsSync(f))throw Error('Missing Phase 1 asset '+name);if(name.endsWith('.svg')){const svg=fs.readFileSync(f,'utf8');if(!svg.includes('viewBox=')||/<script|<foreignObject/i.test(svg))throw Error('Invalid Phase 1 SVG '+name);}}}for(const removed of ['foundation','handoff','command','portability'])if(fs.existsSync(root+'/2026/12/02/zae-vis-phase1-'+removed+'/index.html')||home.includes('/zae-vis-phase1-'+removed+'/'))throw Error('Old Phase 1 draft still visible: '+removed);}

// The theme discovers collections from metadata, not project-specific templates.
for(const p of ['series/index.html','series/zae-vis/ai-agent-memory/index.html','projects/zae-vis/index.html'])if(!fs.existsSync(root+'/'+p))throw Error('Missing metadata collection '+p);const seriesPage=fs.readFileSync(root+'/series/zae-vis/ai-agent-memory/index.html','utf8');const seriesSlugs=['phase0-memory','phase0-evolution','phase1-knowledge','phase2-knowledge'];let previous=-1;for(const s of seriesSlugs){const pos=seriesPage.indexOf('/zae-vis-'+s+'/');if(pos<=previous)throw Error('Missing or out-of-order series article '+s);previous=pos;}if(!seriesPage.includes('/zae-vis-phase3-agents/'))throw Error('Missing Phase 3 release');

if(!seriesPage.includes('Phase 2')||!seriesPage.includes('지식 관리 고도화'))throw Error('Missing series group');
const p2=fs.readFileSync(root+'/2026/12/18/zae-vis-phase2-knowledge/index.html','utf8');for(const marker of ['series-top','series-outline','series-neighbors'])if(!p2.includes(marker))throw Error('Missing series navigation '+marker);

if(preview){const expected=['lifecycle-r4-v21.svg','extraction-r4-v21.svg','citation-evidence-r3.svg','extraction-metrics-design-r2-v21.svg'];const actual=[...p2.matchAll(/<img\b[^>]*\bsrc="([^"]*\/diagrams\/zae-vis-phase2\/[^"/]+\.svg)"/g)].map(m=>m[1].split('/').pop());if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Unexpected Phase 2 figures: '+actual.join(', '));for(const name of expected){const svg=fs.readFileSync(root+'/diagrams/zae-vis-phase2/'+name,'utf8');if(!svg.includes('viewBox=')||/<script|<foreignObject/i.test(svg))throw Error('Invalid Phase 2 figure '+name);}}

// Validate article navigation independently of the limited home feed.
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
for(const file of walk(root).filter(f=>/\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/index\.html$/.test(f))){
 const html=fs.readFileSync(file,'utf8');
 const outline=html.match(/<ol[^>]*class="series-outline(?: [^"]*)?"[^>]*>([\s\S]*?)<\/ol>/)?.[1];
 if(!outline)continue;
 const links=[...outline.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
 const current=links.findIndex(link=>root+'/'+link.replace(/^\/(?:dev\/)?/,'')+'index.html'===file);
 if(current<0||new Set(links).size!==links.length||!(html.includes('Part '+(current+1)+' of '+links.length)||html.includes(links.length+'편 중 '+(current+1)+'편'))||!outline.includes('aria-current="page"'))throw Error('Invalid series navigation '+file);
 for(const link of links){const target=root+'/'+link.replace(/^\/(?:dev\/)?/,'')+'index.html';if(!fs.existsSync(target))throw Error('Broken series link '+link);}
}
const recent=home.match(/<section class="home-recent[^"]*"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
const dates=[...recent.matchAll(/<time datetime="([^"]+)"/g)].map(m=>m[1]);
if(!dates.length||dates.length>5||dates.some((d,i)=>i>0&&d>dates[i-1]))throw Error('Invalid recent post list');
for(const name of ['zae-vis','zae-labeler']){if(!fs.existsSync(root+'/img/projects/'+name+'.png'))throw Error('Missing project icon '+name);}
if(preview){for(const name of ['review1440.png','evolution1440.png']){if(!fs.existsSync(root+'/diagrams/zae-vis-phase2/'+name))throw Error('Missing screenshot '+name);if(!p2.includes('href="/dev/diagrams/zae-vis-phase2/'+name+'"'))throw Error('Incorrect screenshot preview URL '+name);}const order=['lifecycle-r4-v21.svg','extraction-r4-v21.svg','citation-evidence-r3.svg','review1440.png','review-source-crop.png','review-candidate-crop.png','extraction-metrics-design-r2-v21.svg','evolution1440.png','evolution-status-crop.png','evolution-plan-crop.png'];const all=[...p2.matchAll(/<img\b[^>]*\bsrc="([^"]*\/diagrams\/zae-vis-phase2\/[^"/]+\.(?:svg|png))"/g)].map(m=>m[1].split('/').pop());if(JSON.stringify(all)!==JSON.stringify(order))throw Error('Unexpected Phase 2 visual order: '+all.join(', '));for(const [name,n] of [['review1440.png',4],['evolution1440.png',6],['review-source-crop.png',4],['review-candidate-crop.png',4],['evolution-status-crop.png',6],['evolution-plan-crop.png',6]]){const figures=[...p2.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/g)].map(m=>m[0]);if(!figures.some(f=>f.includes('/'+name+'"')&&f.includes('<figcaption')&&f.includes('[Figure '+n+']')))throw Error('Missing standalone screenshot caption '+name);}}

if(preview){const files=walk(root).filter(f=>f.endsWith('/zae-labeler-architecture/index.html'));if(files.filter(f=>!f.includes('/en/')).length!==1)throw Error('Missing labeler article');for(const file of files){const html=fs.readFileSync(file,'utf8');const figures=[...html.matchAll(/<figure\b[^>]*class="article-figure"[^>]*>([\s\S]*?)<\/figure>/g)].map(m=>m[1]);for(const name of ['task-single','task-multi','task-box','task-binary','task-multimask','task-polygon','task-keypoint','task-text','cross-pairs'])if(!figures.some(f=>(f.includes('/'+name+'.svg')||f.includes('/'+name+'-en.svg'))&&/<figcaption\b/.test(f)))throw Error('Missing attached caption: '+name+' in '+file);}}

if(preview){const expected=[['3','/2026/12/20/zae-vis-phase3-agents/',['shared-record-r4.svg','retry-timeline-r5.svg'],['access-design-r2.svg','retry-design-r2.svg']],['4','/2026/12/25/zae-vis-phase4-context/',['history-authority-r4.svg','context-package-r4.svg','budget-space-r4.svg','resume-delta-r4.svg','resume-reference-r5.svg'],['resume-review-design-r2.svg']]];for(const [phase,route,assets,references] of expected){const html=fs.readFileSync(root+route+'index.html','utf8');const prefix='/diagrams/zae-vis-phase'+phase+'/';const actual=[...html.matchAll(/<img\b[^>]*\bsrc="([^"]+\.svg)"/g)].map(m=>m[1]).filter(v=>v.includes(prefix)).map(v=>v.split('/').pop());if(JSON.stringify(actual)!==JSON.stringify(assets))throw Error('Unexpected Phase '+phase+' inline figures: '+actual.join(', '));const figures=[...html.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/g)].map(m=>m[0]);for(const [i,name] of assets.entries()){if(!figures.some(f=>f.includes(prefix+name+'"')&&f.includes('<figcaption')&&f.includes('[Figure '+(i+1)+']')))throw Error('Missing Phase '+phase+' caption '+name);const svg=fs.readFileSync(root+prefix+name,'utf8');if(!svg.includes('viewBox=')||/<script|<foreignObject/i.test(svg))throw Error('Invalid Phase '+phase+' SVG '+name);}for(const name of references){if(!fs.existsSync(root+prefix+name)||!html.includes(prefix+name+'"'))throw Error('Missing Phase '+phase+' technical reference '+name);}}}

// Optional inline brand marks stay text-adjacent, local and separate from Figures.
if(preview){
  for(const [route,count] of [['/2026/12/20/zae-vis-phase3-agents/',2],['/2026/12/25/zae-vis-phase4-context/',2]]){
    const html=fs.readFileSync(root+route+'index.html','utf8');
    const marks=[...html.matchAll(/<span\b[^>]*class="[^"]*\btool-mention\b[^"]*"[^>]*>([\s\S]*?)<\/span>/g)];
    if(marks.length!==count)throw Error('Missing inline tool marks '+route);
    for(const [,body] of marks){
      const img=body.match(/<img\b[^>]*>/)?.[0]??'';
      const name=img.match(/\bsrc="\/dev\/img\/tool-icons\/(cursor|claude)\.svg"/)?.[1];
      if(!name||!fs.existsSync(root+'/img/tool-icons/'+name+'.svg')||!img.includes('alt=""')||!body.includes(name==='cursor'?'Cursor':'Claude'))throw Error('Invalid inline tool mark '+route+' '+img+' asset='+(name&&fs.existsSync(root+'/img/tool-icons/'+name+'.svg')));
    }
    if([...html.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/g)].some(m=>m[0].includes('/img/tool-icons/')))throw Error('Inline mark grouped as Figure '+route);
  }
}

// Release regression: public service destinations only on project detail pages, both bases.
const projectServices=[['zae-labeler','https://zae-labeler.web.app','Open web app',4],['zae-engine','https://zae-park.github.io/zae-engine/','Documentation',7],['zae-vis','https://github.com/zae-park/zae-vis','GitHub project',6]];
for(const [name,url,label,count] of projectServices){
 const page=fs.readFileSync(root+'/projects/'+name+'/index.html','utf8');
 const index=fs.readFileSync(root+'/projects/index.html','utf8');
 const hasService=html=>[...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].some(m=>m[0].includes('href="'+url+'"')&&m[0].includes(label));
 if(!hasService(page))throw Error('Missing public service link '+name+' on detail');
 for(const [where,html] of [['home',home],['index',index]]){
  if(html.includes('href="'+url+'"'))throw Error('Direct service link '+name+' on '+where);
  if(!html.includes('href="'+(preview?'/dev':'')+'/projects/'+name+'/"'))throw Error('Missing internal project detail '+name+' on '+where);
 }
 const articles=walk(root).filter(f=>/\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/index\.html$/.test(f)&&f.split('/').at(-2).startsWith(name+'-'));
 if(articles.length<count)throw Error('Missing release articles '+name+': '+articles.length);
 if(!preview&&articles.some(f=>fs.readFileSync(f,'utf8').includes('class="draft-badge"')))throw Error('Published article shows draft badge '+name);
}


// Standalone Inductive Bias articles retain URLs, tags and category, not a project.
const standaloneRoutes=['/2026/12/30/inductive-bias-introduction/','/2026/12/31/architectural-inductive-bias/'];
if(fs.existsSync(root+'/projects/ai-research/index.html'))throw Error('Standalone articles grouped as a project');
const projectIndex=fs.readFileSync(root+'/projects/index.html','utf8');
for(const html of [home,projectIndex])if(html.includes('/projects/ai-research/'))throw Error('Standalone project link');
for(const path of standaloneRoutes){
 const html=fs.readFileSync(root+path+'index.html','utf8');
 if(html.includes('/projects/ai-research/'))throw Error('Unexpected standalone breadcrumb '+path);
 for(const topic of ['tags/Inductive-Bias','categories/AI-Research']){
  const topicHtml=fs.readFileSync(root+'/'+topic+'/index.html','utf8');
  if(!topicHtml.includes(path))throw Error('Missing standalone topic '+topic+' '+path);
 }
}

// Phase 5 draft or published article: Figure sequence, base URL, captions and isolation.
const phase5Draft=fs.existsSync('source/_drafts/zae-vis-phase5-handoff.md');
const phase5Published=fs.existsSync('source/_posts/zae-vis-phase5-handoff.md');
const phase5Route='/2026/12/29/zae-vis-phase5-handoff/';
if(phase5Published||(preview&&phase5Draft)){
  const html=fs.readFileSync(root+phase5Route+'index.html','utf8');
  const prefix='/diagrams/zae-vis-phase5/';
  const assets=['memo-vs-task-r1-v21.svg','ownership-timeline-r1-v21.svg','receipt-recovery-r1-v21.svg','phase5-f4-r2.svg'];
  const actual=[...html.matchAll(/<img\b[^>]*\bsrc="([^"]+\.svg)"/g)].map(m=>m[1]).filter(v=>v.includes(prefix));
  if(JSON.stringify(actual)!==JSON.stringify(assets.map(n=>'../../../..'+prefix+n)))throw Error('Unexpected Phase 5 Figures: '+actual.join(', '));
  const figures=[...html.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/g)].map(m=>m[0]);
  for(const [i,name] of assets.entries()){
    if(!figures.some(f=>f.includes(prefix+name+'"')&&f.includes('<figcaption')&&f.includes('[Figure '+(i+1)+']')))throw Error('Missing Phase 5 caption '+name);
    const svg=fs.readFileSync(root+prefix+name,'utf8');
    if(!svg.includes('viewBox=')||/<script|<foreignObject/i.test(svg))throw Error('Invalid Phase 5 SVG '+name);
  }
  if(!seriesPage.includes(phase5Route)||seriesPage.indexOf(phase5Route)<=seriesPage.indexOf('/zae-vis-phase4-context/'))throw Error('Phase 5 series order');
}else if(!preview&&phase5Draft&&fs.existsSync(root+phase5Route+'index.html'))throw Error('Phase 5 draft leaked into production');

// Issue 21: article-local pictures must resolve the accepted artwork on both bases.
for (const [route, phase, figures] of [
  ['11/29/zae-vis-phase0-memory', 0, ['memory-f2', 'memory-f3', 'memory-f7']],
  ['11/29/zae-vis-phase0-evolution', 0, ['evolution-f3', 'evolution-f5']],
  ['12/29/zae-vis-phase5-handoff', 5, ['phase5-f4']],
]) {
  const html = fs.readFileSync(root + '/2026/' + route + '/index.html', 'utf8');
  for (const name of figures) {
    const path = '/diagrams/zae-vis-phase' + phase + '/' + name + '-r2';
    const picture = [...html.matchAll(/<picture>.*?<\/picture>/gs)]
      .find(([block]) => block.includes(path + '.svg"'))?.[0];
    if (!picture?.includes('srcset="../../../..' + path + '-mobile.svg"'))
      throw Error('Missing mobile artwork: ' + name);
    for (const variant of ['.svg', '-mobile.svg']) {
      const reference = fs.readFileSync('docs/figure-design/zae-vis/series-followup-r2/' + name + '-r2' + variant);
      if (!fs.readFileSync(root + path + variant).equals(reference))
        throw Error('Different from approved R2: ' + name + variant);
    }
  }
}

// Portfolio list, its summary panels and the detail pages they cite.
{
 const pages=['index.html',...['agent','lbm','cdp','ecg-beat','physionet-2021','ad-diffusion','ecg-devices','ecg-captioning','blended-transfer','slim-net','ct-mar','mri-workflow'].map(slug=>slug+'/index.html')];
 for(const p of [...pages,'style.css','drawer.js'])if(!fs.existsSync(root+'/portfolio/'+p))throw Error('Missing portfolio page '+p);
 for(const p of pages){const h=fs.readFileSync(root+'/portfolio/'+p,'utf8');if(h.includes('noindex')!==preview)throw Error('Wrong portfolio noindex '+p);}
 const portfolio=fs.readFileSync(root+'/portfolio/index.html','utf8');
 if((portfolio.match(/class="project-row"/g)||[]).length!==12)throw Error('Missing compact portfolio project rows');
 const drawerBytes=fs.readFileSync(root+'/portfolio/drawer.js');
 const drawerRev=createHash('sha1').update('blob '+drawerBytes.length+'\0').update(drawerBytes).digest('hex').slice(0,7);
 if(!portfolio.includes('<dialog id="project-drawer"')||!portfolio.includes('src="drawer.js?v='+drawerRev+'"'))throw Error('Missing or stale portfolio drawer script');
 const targets=[...portfolio.matchAll(/class="project-title" href="([^"]+)" data-project="([^"]+)"/g)];
 if(targets.length!==12||new Set(targets.map(m=>m[2])).size!==12)throw Error('Missing portfolio drawer targets');
 for(const [name] of projectServices)if(!portfolio.includes('class="project-title" href="'+(preview?'/dev':'')+'/projects/'+name+'/"'))throw Error('Missing portfolio link to project page '+name);
 for(const [,href,slug] of targets){if(href!==slug+'/')throw Error('Unexpected drawer target '+slug);const detail=fs.readFileSync(root+'/portfolio/'+slug+'/index.html','utf8');if((detail.match(/class="decision"/g)||[]).length<3||!detail.includes('class="wrap detail"'))throw Error('Missing project decision explanation '+slug);}
 // The English list mirrors the Korean one; pages keep the same relative paths and share its assets.
 const korean=fs.readdirSync('source/portfolio',{recursive:true}).filter(f=>f.endsWith('.html'));
 for(const p of korean){const h=fs.readFileSync(root+'/en/portfolio/'+p,'utf8');
  if(h.includes('noindex')!==preview)throw Error('Wrong English portfolio noindex '+p);
  if(!h.includes('class="lang-link"')||!fs.readFileSync(root+'/portfolio/'+p,'utf8').includes('class="lang-link"'))throw Error('Missing portfolio language link '+p);}
 const english=fs.readFileSync(root+'/en/portfolio/index.html','utf8');
 if(!english.includes('/portfolio/drawer.js?v='+drawerRev+'"'))throw Error('Missing or stale English portfolio drawer script');
 const slugs=html=>[...html.matchAll(/class="project-title" href="[^"]+" data-project="([^"]+)"/g)].map(m=>m[1]).join();
 if(slugs(english)!==slugs(portfolio))throw Error('English portfolio list differs from the Korean list');
}
