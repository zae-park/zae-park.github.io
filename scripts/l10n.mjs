// npm run l10n:diff -- [page ...]    list outdated translations, or show what changed in the Korean original
// npm run l10n:accept -- <page ...>  record that the English version covers the current original
// npm run l10n:accept -- --new       record translations that have no recorded revision yet
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {SOURCES,pairs,read,translatable,revision,loadSources,translation,outdated} from './localization-pages.mjs';
const [command,...args]=process.argv.slice(2),sources=loadSources();
const fail=message=>{console.error(message);process.exit(1);};
const git=(...a)=>spawnSync('git',a,{encoding:'utf8',maxBuffer:1<<28}).stdout??'';
const name=p=>path.basename(p.ko).replace(/\.\w+$/,'');
function find(arg){
  const key=arg.replace(/^\.\//,''),hits=pairs.filter(p=>[p.ko,p.en,p.draft].includes(key)||name(p).toLowerCase()===key.toLowerCase());
  if(hits.length!==1)fail(`${hits.length?'Ambiguous':'Unknown'} page: ${arg}${hits.map(p=>'\n  '+p.ko).join('')}`);
  if(!translation(hits[0]))fail(`No English version or draft yet: ${hits[0].ko}`);
  return hits[0];
}
if(command==='accept'){
  const chosen=args.includes('--new')?pairs.filter(p=>translation(p)&&!sources[p.ko]):args.map(find);
  if(!args.length)fail('Name the pages you checked, or pass --new.');
  for(const p of chosen){sources[p.ko]=revision(read(p.ko),p.ko);console.log('Recorded '+p.ko);}
  const known=new Set(pairs.map(p=>p.ko));
  fs.writeFileSync(SOURCES,JSON.stringify(Object.fromEntries(Object.entries(sources).filter(([ko])=>known.has(ko)).sort(([a],[b])=>a<b?-1:1)),null,2)+'\n');
}else if(command==='diff'&&!args.length){
  const list=pairs.map(p=>[p,outdated(p,sources)]).filter(([,why])=>why);
  console.log(list.length?list.map(([p,why])=>`${name(p)}: ${why} (${translation(p)})`).join('\n'):'All translations match their originals');
}else if(command==='diff'){
  for(const p of args.map(find)){
    const why=outdated(p,sources);
    if(!why||!sources[p.ko]){console.log(`${name(p)}: ${why||'up to date'}`);continue;}
    // The recorded revision is a content hash, so the matching text is looked up in history.
    const old=git('log','--all','--format=%H','--',p.ko).split('\n').filter(Boolean).map(c=>git('show',`${c}:${p.ko}`)).find(t=>t&&revision(t,p.ko)===sources[p.ko]);
    if(!old)fail(`${name(p)}: the translated revision is not in local history. Try "git fetch --unshallow"; if it was never committed, compare by hand.`);
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'l10n-'));
    fs.writeFileSync(dir+'/translated',translatable(old,p.ko));fs.writeFileSync(dir+'/current',translatable(read(p.ko),p.ko));
    console.log(`${p.ko} → ${translation(p)}`);
    const out=spawnSync('git',['diff','--no-index','-U0','--word-diff='+(process.stdout.isTTY?'color':'plain'),'translated','current'],{cwd:dir,encoding:'utf8'}).stdout;
    console.log(out.split('\n').slice(4).filter(l=>!/^(\x1b\[[\d;]*m)*@@/.test(l)).join('\n\n').trim()+'\n');
    fs.rmSync(dir,{recursive:true});
  }
}else fail('Usage: l10n.mjs diff [page ...] | accept <page ...> | accept --new');
