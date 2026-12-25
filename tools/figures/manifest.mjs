import {registeredFigures} from './projects.mjs';
import {createHash} from 'node:crypto';import {readFile,writeFile,readdir,mkdir,access} from 'node:fs/promises';
const dir='tools/figures',out='figure-review';const digest=s=>createHash('sha256').update(s).digest('hex');const hash=async p=>digest(await readFile(p));
const paths=[...(await readdir(dir)).filter(n=>n.endsWith('.mjs')).sort().map(n=>dir+'/'+n),'package.json','package-lock.json','src/components/FigureViewer.astro','src/pages/[...route].astro','src/styles/global.css','scripts/rehype-public-assets.mjs','scripts/rehype-table-scroll.mjs'];
const dependencies=Object.fromEntries(await Promise.all(paths.map(async p=>[p,await hash(p)])));
let reviews={};try{reviews=JSON.parse(await readFile(dir+'/approved-reviews.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const figures=[];for(const {id,key,output,slug,kind} of registeredFigures()){let source='source/_drafts/'+slug+'.md';try{await access(source);}catch{source='source/_posts/'+slug+'.md';}const outputHash=await hash(output),sourceHash=await hash(source),fingerprint=digest(JSON.stringify({dependencies,outputHash,sourceHash}));figures.push({id,key,kind,output,outputHash,source,sourceHash,fingerprint,editorial:reviews[key]?.fingerprint===fingerprint&&reviews[key]?.status==='pass'?'pass':'pending'});}
await mkdir(out,{recursive:true});await writeFile(out+'/manifest.json',JSON.stringify({version:3,dependencies,figures},null,2));
