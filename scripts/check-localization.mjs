// Release gate: every Korean article, portfolio page and profile page needs a current
// English version, unless it is listed in editorial/localization-pending.json.
// Reads sources only, so it runs without a build. `--write-pending` regenerates the list.
import fs from 'node:fs';import matter from 'gray-matter';
import {pairs,read,loadSources,outdated,translation} from './localization-pages.mjs';
const LIST='editorial/localization-pending.json';
const HANGUL=/[가-힣]/g;
const sources=loadSources();
// Names and quoted terms may stay Korean; a copied, untranslated body may not.
const mostlyKorean=text=>{const ko=text.match(HANGUL)?.length??0,latin=text.match(/[a-z]/gi)?.length??0;return ko>0&&ko/(ko+latin)>.05;};
const visible=html=>html.replace(/^---[\s\S]*?\n---/,'').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,' ');

function problems(pair){
  const {ko,en,post}=pair;
  if(!fs.existsSync(ko))return ['Korean original is missing'];
  if(!fs.existsSync(en))return [`no English version (${en})`];
  const out=[],stale=outdated(pair,sources);
  if(stale)out.push(`${stale}; see "npm run l10n:diff"`);
  if(!post){if(mostlyKorean(visible(read(en))))out.push(`${en} is still mostly Korean`);return out;}
  const a=matter(read(ko)).data,{data:b,content}=matter(read(en));
  if(b.lang!=='en')out.push(`${en} needs lang: en`);
  if(!a.translation_key||a.translation_key!==b.translation_key)out.push('translation_key must match on both versions');
  if(mostlyKorean(content.replace(/```[\s\S]*?```/g,''))||mostlyKorean(String(b.title??'')))out.push(`${en} is still mostly Korean`);
  // A link (not an image) to background material may stay Korean when the text says so.
  const shown=content.replace(/(?<!!)\[[^\]]*\]\([^)]*\) \(in Korean\)/g,'');
  for(const [asset] of shown.matchAll(/\/(?:diagrams|img|resource)\/[^\s"')?#]+\.svg/g)){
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
// Drafts and deferred pages do not block a release, but falling behind should be visible.
const warnings=results.filter(r=>outdated(r,sources)&&(!fs.existsSync(r.en)||pending.has(r.ko))).map(r=>`${translation(r)}: ${outdated(r,sources)}`);
const report=[`Localized ${done} / ${results.length}, pending ${waiting.length}, failures ${failures.length}, outdated drafts or deferred pages ${warnings.length}`];
console.log([...report,...failures.map(f=>'FAIL '+f),...warnings.map(w=>(process.env.GITHUB_ACTIONS?'::warning::':'WARN ')+w)].join('\n'));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,`## Localization\n\n${report[0]}\n\n${[...failures.map(f=>'- ❌ '+f),...warnings.map(w=>'- ⚠️ '+w)].join('\n')}\n\n<details><summary>Pending (${waiting.length})</summary>\n\n${waiting.map(r=>'- '+r.ko).join('\n')}\n\n</details>\n`);
if(failures.length)process.exit(1);
