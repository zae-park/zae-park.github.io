import {writeFileSync} from 'node:fs';
const points=[[2,2],[3,3],[4,3],[5,4],[6,4],[7,5],[8,5]];
const brush=ps=>new Set(ps.flatMap(([x,y])=>[[x,y],[x-1,y],[x+1,y],[x,y-1],[x,y+1]].map(p=>p.join(','))));
const sets=[brush([points[0],points.at(-1)]),brush(points)];
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 240"><rect width="540" height="240" fill="white"/>';
for(let i=0;i<2;i++){let ox=30+i*270;for(let y=0;y<9;y++)for(let x=0;x<11;x++)svg+='<rect x="'+(ox+x*19)+'" y="'+(35+y*19)+'" width="19" height="19" fill="'+(sets[i].has([x,y].join(','))?'#5aa68a':'#f1f4f6')+'" stroke="#d0d7de"/>';svg+='<text x="'+(ox+104)+'" y="23" text-anchor="middle" font-family="sans-serif" font-size="14">'+(i?'Connected stroke':'Two samples only')+'</text><text x="'+(ox+104)+'" y="228" text-anchor="middle" font-family="sans-serif" font-size="13">'+sets[i].size+' cells</text>';}svg+='</svg>';writeFileSync('source/diagrams/zae-labeler/brush-example.svg',svg);