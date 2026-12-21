import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const names=['builder','attention','dimension','trainer','addons'];
const out='source/diagrams/zae-engine',cache='.figure-cache';
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
let hit=false;
try{const m=JSON.parse(await readFile(cache+'/hashes.json','utf8'));hit=(await Promise.all(names.map(async n=>m[n]===await hash(cache+'/'+n+'.svg')))).every(Boolean);}catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e;}
await mkdir(out,{recursive:true});
if(hit){for(const n of names)await copyFile(cache+'/'+n+'.svg',out+'/'+n+'.svg');console.log('Generated SVG cache hit; all validation still runs');}
else{execFileSync(process.execPath,['tools/figures/engine.mjs'],{stdio:'inherit'});await mkdir(cache,{recursive:true});const m={};for(const n of names){await copyFile(out+'/'+n+'.svg',cache+'/'+n+'.svg');m[n]=await hash(cache+'/'+n+'.svg');}await writeFile(cache+'/hashes.json',JSON.stringify(m));}
