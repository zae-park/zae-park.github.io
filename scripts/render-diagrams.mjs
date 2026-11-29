import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const dir='editorial/visuals/diagrams';const out='source/diagrams/zae-vis-phase0';fs.mkdirSync(out,{recursive:true});
for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.dot'))){const svg=execFileSync('dot',['-Tsvg',dir+'/'+name],{encoding:'utf8',maxBuffer:8*1024*1024});if(!svg.includes('<svg')||!svg.includes('viewBox')||svg.includes('Relationship key'))throw Error('Invalid SVG '+name);fs.writeFileSync(out+'/'+name.replace('.dot','-technical.svg'),svg);}
