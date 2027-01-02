// Korean/English page pairs and the revision of each Korean original that was translated.
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import matter from 'gray-matter';
export const SOURCES='editorial/localization-sources.json';
export const read=f=>fs.readFileSync(f,'utf8');
const walk=dir=>fs.existsSync(dir)?fs.readdirSync(dir,{recursive:true}).map(f=>f.split(path.sep).join('/')).sort():[];
export const pairs=[
  ...walk('source/_posts').filter(f=>/^[^/]+\.md$/.test(f)&&f!=='hello-world.md').map(f=>({ko:'source/_posts/'+f,en:'source/_posts/en/'+f,draft:'source/_drafts/en/'+f,post:true})),
  ...walk('source/portfolio').filter(f=>f.endsWith('.html')).map(f=>({ko:'source/portfolio/'+f,en:'source/en/portfolio/'+f})),
  {ko:'src/views/About.astro',en:'src/views/en/About.astro'},
  {ko:'src/pages/research.astro',en:'src/views/en/Research.astro'},
];
// What a translator works from: title, summary and body of an article, or the whole page file.
// Dates, tags and other metadata do not make a translation outdated.
export function translatable(text,file){
  text=text.replace(/\r\n/g,'\n');
  if(!file.endsWith('.md'))return text.trim()+'\n';
  const {data,content}=matter(text,{});
  return `# ${data.title??''}\n\n${data.summary??''}\n\n${content.trim()}\n`;
}
export const revision=(text,file)=>createHash('sha256').update(translatable(text,file)).digest('hex').slice(0,16);
export const loadSources=()=>fs.existsSync(SOURCES)?JSON.parse(read(SOURCES)):{};
export const translation=p=>[p.en,p.draft].find(f=>f&&fs.existsSync(f));
// '' when current or not yet translated; otherwise why the translation needs attention.
export function outdated(p,sources){
  if(!fs.existsSync(p.ko)||!translation(p))return '';
  if(!sources[p.ko])return 'no recorded original revision';
  return sources[p.ko]===revision(read(p.ko),p.ko)?'':'original changed after translation';
}
