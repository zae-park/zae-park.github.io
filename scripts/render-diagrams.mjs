import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const dir='editorial/visuals/diagrams';const out='source/diagrams/zae-vis-phase0';fs.mkdirSync(out,{recursive:true});
for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.dot'))){
  const original=fs.readFileSync(dir+'/'+name,'utf8');
  const styled=original.replace('pad=0.18, nodesep=0.30, ranksep=0.55','pad=0.10, nodesep=0.40, ranksep=0.48')
    .replace('fontsize=17, fontcolor="#263650"','fontsize=15, fontcolor="#34445c"')
    .replace('fontsize=12, color="#52658b", fontcolor="#405477", penwidth=1.4, arrowsize=0.7','fontsize=12, color="#596d8b", fontcolor="#34445c", penwidth=1.0, arrowsize=0.65')
    .replaceAll('color="#a36b46"','color="#b38b72"')
    .replaceAll('color="#b9c4d5"','color="#d4dbe6"; penwidth=0.65')
    .replaceAll('margin=15','margin=10')
    .replaceAll('fillcolor="#edf2fc"','fillcolor="#f3f6fc"')
    .replaceAll('fillcolor="#f2f5fa"','fillcolor="#f7f8fb"')
    .replaceAll('fillcolor="#edf6f2"','fillcolor="#f3f8f5"')
    .replaceAll('fillcolor="#fff5e5"','fillcolor="#fcf8f1"')
    .replaceAll('fillcolor="#f3f0fa"','fillcolor="#f8f6fc"')
    .replaceAll('CELLPADDING="8" COLOR="#9eacc4"','CELLPADDING="5" COLOR="#c3cedd"')
    .replaceAll('<TABLE BORDER="1"','<TABLE STYLE="ROUNDED" BORDER="1"')
    .replaceAll('POINT-SIZE="15"','POINT-SIZE="14"');
  let svg=execFileSync('dot',['-Tsvg'],{input:styled,encoding:'utf8',maxBuffer:8*1024*1024});
  // HTML-table outlines and arrowheads are emitted with separate default strokes.
  svg=svg.replace(/stroke="#c3cedd"(?![^>]*stroke-width)/g,'stroke="#c3cedd" stroke-width="0.65"')
    .replace(/<polygon fill="(#596d8b|#b38b72)" stroke="\1"/g,'<polygon fill="$1" stroke="none"');
  if(!svg.includes('<svg')||!svg.includes('viewBox')||svg.includes('Relationship key'))throw Error('Invalid SVG '+name);
  // Version the asset URL whenever styling changes to avoid previously observed stale SVGs.
  fs.writeFileSync(out+'/'+name.replace('.dot','-flow-layout.svg'),svg);
}
