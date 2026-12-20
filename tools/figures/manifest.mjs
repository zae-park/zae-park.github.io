import {createHash} from 'node:crypto';import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
const dir='tools/figures',out='figure-review';const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const dependencies=Object.fromEntries(await Promise.all((await readdir(dir)).filter(n=>n.endsWith('.mjs')).sort().map(async n=>[dir+'/'+n,await hash(dir+'/'+n)])));
const figures=[];for(const [id,article] of Object.entries({builder:'model-builder',attention:'model-builder',dimension:'dimension-converter',trainer:'trainer-addons',addons:'trainer-addons'})){const output='source/diagrams/zae-engine/'+id+'.svg',source='source/_drafts/zae-engine-'+article+'.md';figures.push({id,output,outputHash:await hash(output),source,sourceHash:await hash(source),editorial:'pending'});}
await mkdir(out,{recursive:true});await writeFile(out+'/manifest.json',JSON.stringify({version:1,dependencies,figures},null,2));
