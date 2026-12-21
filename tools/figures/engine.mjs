import {readFileSync} from 'node:fs';
import {numericMatrix} from './renderers.mjs';
import {featureMap,channelVector,stageArchitecture} from './architecture.mjs';
import {convWeights,residualStages} from './semantic.mjs';
import {layeredLayout} from './graph-layout.mjs';
import {neighborhood} from './renderers.mjs';
import {stack,drawLines} from './compose.mjs';
import {Figure,theme} from './core.mjs';
import {Scene,seShapes} from './scene.mjs';
import {layoutColumn} from './layout.mjs';
import {measureLabels} from './measure.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const dir=new URL('../../source/diagrams/zae-engine/',import.meta.url);mkdirSync(dir,{recursive:true});
const runtime=JSON.parse(readFileSync('figure-review/runtime.json','utf8'));
const save=(n,f)=>writeFileSync(new URL(n+'.svg',dir),f.svg());
function node(s,id,x,y,w,h,label,fill=theme.blue){const f=s.figure;s.node(id,f.rect(x,y,w,h,fill));f.text(x+w/2,y+h/2+6,label,{size:18});}
{
const f=new Figure(480,625);
f.text(240,25,'CNN architecture',{size:20,weight:600});
f.text(115,55,'BasicBlock',{size:18,weight:600});f.text(350,55,'Bottleneck',{size:18,weight:600});
f.text(115,79,'Input: 3 × 224 × 224',{size:16});f.text(350,79,'Input: 3 × 224 × 224',{size:16});
stageArchitecture(f,runtime.basic.stages.map(s=>s.slice(1)),{x:42,y:108,step:92,repeats:['Stem','2 blocks','2 blocks','2 blocks','2 blocks']});
stageArchitecture(f,runtime.bottleneck.stages.map(s=>s.slice(1)),{x:275,y:108,step:92,repeats:['Stem','3 blocks','4 blocks','6 blocks','3 blocks']});
for(const x of [42,275]){f.path('M'+x+' 510 V540',true);f.rect(x-22,545,44,18,theme.green);f.text(x+65,559,'AvgPool + FC',{size:17,anchor:'start'});}
f.text(240,591,'Both outputs: [2, 10]',{size:18});f.text(240,615,'Spatial size compressed; depth schematic',{size:16});save('builder',f);
}
{
const f=new Figure(480,490),sh=seShapes([2,64,56,56],8).map(a=>a.slice(1));
f.text(240,25,'Channel recalibration',{size:20,weight:600});
featureMap(f,sh[0],{x:35,y:75,fill:theme.blue});f.text(70,150,'64 × 56 × 56',{size:17});
f.path('M110 100 H185',true);f.text(147,84,'Pool',{size:17});
channelVector(f,[1,1,1,1,1,1],{x:190,y:80,h:32});f.text(235,135,'64 × 1 × 1',{size:17});
f.path('M280 96 H335',true);f.text(310,76,'1×1',{size:17});
channelVector(f,[1,1],{x:350,y:80,h:32});f.text(365,135,'8 × 1 × 1',{size:17});
f.path('M365 145 V190',true);f.text(425,170,'ReLU',{size:17});
f.path('M365 190 H250 V218',true);f.text(315,210,'1×1 + sigmoid',{size:17});
channelVector(f,runtime.se_sample.weights,{x:205,y:225,h:48});f.text(250,296,'64 × 1 × 1',{size:17});
f.path('M250 305 V345 H130',true);f.path('M35 100 H12 V345 H96',true);
f.text(113,351,'×',{size:24,weight:600});
f.path('M113 360 V388',true);featureMap(f,sh[4],{x:87,y:410,fill:theme.green,maxSide:40});
f.text(255,423,'64 × 56 × 56',{size:18});f.text(255,449,'Channel-wise scaling',{size:17});
f.text(240,480,'CPU probe weights; batch axis omitted',{size:16});save('attention',f);
}
{
const s=new Scene(480,330),f=s.figure;f.text(240,25,'Spatial neighborhood',{size:20,weight:600});
s.node('1d',neighborhood(f,{x:30,y:65,rows:1,cols:7,cell:27,kernelRows:1,kernelCols:3}));
s.node('2d',neighborhood(f,{x:300,y:45,rows:5,cols:5,cell:28,kernelRows:3,kernelCols:3}));s.edge('1d','2d');s.render();
f.text(124,120,'Kernel (3,)',{size:18});f.text(370,211,'Kernel (3, 3)',{size:18});
f.text(124,151,convWeights(4,8,[3])+' weights',{size:17});f.text(370,240,convWeights(4,8,[3,3])+' weights',{size:17});
f.text(240,279,'Channels: 4 → 8',{size:18});f.text(240,308,'New weights, not copied',{size:18});save('dimension',f);
}
{
const s=new Scene(480,440),f=s.figure;f.text(240,25,'Batch execution',{size:20,weight:600});
node(s,'device',140,45,200,38,'Move to device');
f.text(115,113,'Training',{size:18,weight:600});f.text(365,113,'Evaluation',{size:18,weight:600});
const train=['train + zero_grad','train_step','backward','optimizer.step'],ev=['eval + no_grad','test_step'];
for(const [prefix,x,steps] of [['t',15,train],['e',265,ev]]){const layout=stack(steps.map(label=>({label,w:200,h:38})),{x,y:130,gap:24,padding:0});layout.boxes.forEach((b,i)=>node(s,prefix+i,b.x,b.y,b.w,b.h,b.label,prefix==='t'?theme.blue:theme.green));for(let i=1;i<steps.length;i++)s.edge(prefix+(i-1),prefix+i,'bottom','top');}
node(s,'log',140,390,200,38,'Logging',theme.orange);
f.path('M240 83 V91 H5 V149 H15',true);f.path('M240 91 H475 V149 H465',true);
f.path('M115 354 V409 H140',true);f.path('M365 230 V409 H340',true);s.render();save('trainer',f);
}
{
const s=new Scene(480,330),f=s.figure;f.text(240,25,'Method resolution',{size:20,weight:600});
const names=['WandBLogger','StateManager','MyTrainer','Trainer'];const items=names.map(label=>({label,size:18,h:38}));const measure=await measureLabels(items);const measured=layoutColumn(items,measure,{x:20,y:45,gap:22,padding:6,minWidth:190});const graph=layeredLayout(measured.map((b,i)=>({id:names[i],w:b.h,h:b.w})),names.slice(1).map((n,i)=>[names[i],n]),{gapX:22,padding:0});const boxes=graph.boxes.map(b=>({x:20+b.y,y:45+b.x,w:b.h,h:b.w}));
boxes.forEach((b,i)=>node(s,names[i],b.x,b.y,b.w,b.h,names[i],i<2?theme.green:theme.blue));for(let i=0;i<3;i++)s.edge(names[i],names[i+1],'bottom','top');
f.text(345,52,'logging()',{size:18});f.text(345,130,'super()',{size:18});drawLines(f,345,190,{lines:['Skip classes','without override'],lineHeight:22,size:17});f.path('M210 64 H455 V244 H210',true);f.text(240,310,'Return → external log',{size:18});s.render();save('addons',f);
}

{
const f=new Figure(480,490);
f.text(240,25,'Residual block operations',{size:20,weight:600});
for(const [col,name] of ['basic','bottleneck'].entries()){
 const x=col?355:115;
 const trace=runtime[name].trace.filter(t=>t.path.startsWith('body.0.1.'));
 const main=trace.filter(t=>!t.path.includes('downsample')&&!t.path.includes('shortcut'));
 if(main.length!==(col?3:2))throw Error('unexpected residual trace '+JSON.stringify(trace));
 f.text(x,55,col?'Bottleneck':'BasicBlock',{size:18,weight:600});
 const input=main[0].input.slice(1);featureMap(f,input,{x:x-25,y:95,maxSide:32});f.text(x,145,input[0]+' channels',{size:17});
 main.forEach((t,i)=>{const y=175+i*76;f.path('M'+x+' '+(y-20)+' V'+(y-3),true);featureMap(f,t.output.slice(1),{x:x-22,y,maxSide:28});f.text(x+45,y+8,t.output[1]+' ch',{size:17,anchor:'start'});f.text(x,y+46,(col&&i!==1?'1×1':'3×3')+' Conv',{size:17});});
 const lane=x-78;f.path('M'+(x-25)+' 108 H'+lane+' V420 H'+(x-12),true);f.path('M'+x+' '+(col?374:298)+' V407',true);f.text(x,427,'+',{size:24,weight:600});f.text(x,457,'ReLU',{size:18});
}
f.text(240,482,'Identity shortcut; stride 1',{size:16});save('residual',f);
}
{
const f=new Figure(480,355);f.text(240,25,'Cross-correlation: valid 3×3',{size:20,weight:600});
numericMatrix(f,[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]],{x:15,y:65,cell:32});
numericMatrix(f,[[1,1,1],[1,1,1],[1,1,1]],{x:195,y:65,cell:32});
numericMatrix(f,runtime.correlation,{x:365,y:65,cell:32});
f.text(79,220,'Input 4×4',{size:18});f.text(243,220,'Kernel 3×3',{size:18});f.text(397,220,'Output 2×2',{size:18});
f.text(170,110,'×',{size:24});f.path('M300 98 H350',true);
f.text(240,265,'Top-left: 1+2+3+5+6+7+9+10+11 = 54',{size:17});
f.text(240,300,'Stride 1 · padding 0',{size:18});f.text(240,335,'Synthetic input, actual CPU output',{size:17});save('correlation',f);
}
