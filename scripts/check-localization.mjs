// Release gate: every Korean article, portfolio page and profile page needs a current
// English version, unless it is listed in editorial/localization-pending.json.
// Reads sources only, so it runs without a build. `--write-pending` regenerates the list.
import fs from 'node:fs';import path from 'node:path';import matter from 'gray-matter';
const LIST='editorial/localization-pending.json';
const HANGUL=/[가-힣]/g;
const walk=dir=>fs.existsSync(dir)?fs.readdirSync(dir,{recursive:true}).map(f=>f.split(path.sep).join('/')).sort():[];
const read=f=>fs.readFileSync(f,'utf8');
const day=v=>v?new Date(v).toISOString().slice(0,10):'';
// Names and quoted terms may stay Korean; a copied, untranslated body may not.
const mostlyKorean=text=>{const ko=text.match(HANGUL)?.length??0,latin=text.match(/[a-z]/gi)?.length??0;return ko>0&&ko/(ko+latin)>.05;};
const visible=html=>html.replace(/^---[\s\S]*?\n---/,'').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,' ');

const pairs=[
  ...walk('source/_posts').filter(f=>/^[^/]+\.md$/.test(f)&&f!=='hello-world.md').map(f=>({ko:'source/_posts/'+f,en:'source/_posts/en/'+f,post:true})),
  ...walk('source/portfolio').filter(f=>f.endsWith('.html')).map(f=>({ko:'source/portfolio/'+f,en:'source/en/portfolio/'+f})),
  {ko:'src/views/About.astro',en:'src/views/en/About.astro'},
  {ko:'src/pages/research.astro',en:'src/views/en/Research.astro'},
];
function problems({ko,en,post}){
  if(!fs.existsSync(ko))return ['Korean original is missing'];
  if(!fs.existsSync(en))return [`no English version (${en})`];
  const out=[];
  if(!post){if(mostlyKorean(visible(read(en))))out.push(`${en} is still mostly Korean`);return out;}
  const a=matter(read(ko)).data,{data:b,content}=matter(read(en));
  if(b.lang!=='en')out.push(`${en} needs lang: en`);
  if(!a.translation_key||a.translation_key!==b.translation_key)out.push('translation_key must match on both versions');
  const revised=day(a.updated),translated=day(b.updated??b.date);
  if(revised&&revised>translated)out.push(`original updated ${revised}, translation last updated ${translated}`);
  if(mostlyKorean(content.replace(/```[\s\S]*?```/g,''))||mostlyKorean(String(b.title??'')))out.push(`${en} is still mostly Korean`);
  for(const [asset] of content.matchAll(/\/(?:diagrams|img|resource)\/[^\s"')?#]+\.svg/g)){
    const file='source'+decodeURIComponent(asset);
    if(!fs.existsSync(file))out.push(`missing figure ${asset}`);
    else if([...read(file).matchAll(/<text\b[\s\S]*?<\/text>/g)].some(([t])=>/[가-힣]/.test(visible(t))))out.push(`figure still has Korean text ${asset}`);
  }
  return [...new Set(out)];
}
const results=pairs.map(p=>({...p,issues:problems(p)}));
if(process.argv.includes('--write-pending')){
  const list=results.filter(r=>r.issues.length).map(r=>r.ko);
  fs.writeFileSync(LIST,JSON.stringify(list,null,2)+'\n');console.log(`Wrote ${list.length} pending entries`);process.exit(0);
}
const pending=new Set(JSON.parse(read(LIST)));
const failures=results.filter(r=>r.issues.length&&!pending.has(r.ko)).map(r=>`${r.ko}: ${r.issues.join('; ')}`);
// Keep the list honest: finished or removed pages must leave it, so it can only shrink on purpose.
for(const ko of pending){
  const r=results.find(r=>r.ko===ko);
  if(!r)failures.push(`${ko}: listed as pending but does not exist`);
  else if(!r.issues.length)failures.push(`${ko}: localized; remove it from ${LIST}`);
}
const done=results.filter(r=>!r.issues.length).length,waiting=results.filter(r=>r.issues.length&&pending.has(r.ko));
const report=[`Localized ${done} / ${results.length}, pending ${waiting.length}, failures ${failures.length}`];
console.log([...report,...failures.map(f=>'FAIL '+f)].join('\n'));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,`## Localization\n\n${report[0]}\n\n${failures.map(f=>'- ❌ '+f).join('\n')}\n\n<details><summary>Pending (${waiting.length})</summary>\n\n${waiting.map(r=>'- '+r.ko).join('\n')}\n\n</details>\n`);
if(failures.length)process.exit(1);
