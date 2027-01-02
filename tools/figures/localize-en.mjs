// Writes <name>-en.svg next to accepted figures by replacing labels only; geometry is untouched.
// A label is "text" or ["text", fontSize]. A figure's -mobile variant shares its labels.
// Labels without Korean stay as they are unless listed (e.g. offsets that depend on the sentence).
// `--check` verifies that the committed files match, so a changed original is noticed.
import fs from 'node:fs';
const root='source/diagrams/',check=process.argv.includes('--check');
const labels=JSON.parse(fs.readFileSync('tools/figures/en-labels.json','utf8'));
const decode=s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
const encode=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let count=0;
for(const [name,map] of Object.entries(labels))for(const variant of [name,name+'-mobile']){
  if(variant!==name&&!fs.existsSync(root+variant+'.svg'))continue;
  const translate=text=>{const en=map[decode(text)];if(!en&&!/[가-힣]/.test(text))return [text];if(!en)throw Error(`${variant}: no English label for "${text}"`);return [encode([en].flat()[0]),[en].flat()[1]];};
  const svg=fs.readFileSync(root+variant+'.svg','utf8')
    .replace(/(<(text|title|desc)\b[^>]*>)([^<]*)(<\/\2>)/g,(_,open,tag,text,close)=>{const [en,size]=translate(text);return (size?open.replace(/font-size="[^"]*"/,`font-size="${size}"`):open)+en+close;})
    .replace(/>([^<>]*[가-힣][^<>]*)</g,(_,text)=>`>${translate(text)[0]}<`) // text around <tspan>
    .replace(/aria-label="([^"]*)"/g,(_,text)=>`aria-label="${translate(text)[0]}"`);
  if(/[가-힣]/.test(svg))throw Error(variant+': Korean text remains');
  const out=root+variant+'-en.svg';
  if(check){if(!fs.existsSync(out)||fs.readFileSync(out,'utf8')!==svg)throw Error(out+' is stale; run node tools/figures/localize-en.mjs');}
  else fs.writeFileSync(out,svg);
  count++;
}
console.log(`${check?'Verified':'Wrote'} ${count} English figures`);
