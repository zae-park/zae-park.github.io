import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dirname} from 'node:path';
import {projects,registeredFigures} from './projects.mjs';
const figures=registeredFigures(),cache='.figure-cache';
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
let hit=false;
try{const m=JSON.parse(await readFile(cache+'/hashes.json','utf8'));hit=(await Promise.all(figures.map(async f=>m[f.key]===await hash(cache+'/'+f.key+'.svg')))).every(Boolean);}catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e;}
if(hit){for(const f of figures){await mkdir(dirname(f.output),{recursive:true});await copyFile(cache+'/'+f.key+'.svg',f.output);}console.log('Generated SVG cache hit; all validation still runs');}
else{for(const p of projects)execFileSync(process.execPath,[p.generator],{stdio:'inherit'});await mkdir(cache,{recursive:true});const m={};for(const f of figures){const dest=cache+'/'+f.key+'.svg';await mkdir(dirname(dest),{recursive:true});await copyFile(f.output,dest);m[f.key]=await hash(dest);}await writeFile(cache+'/hashes.json',JSON.stringify(m));}
