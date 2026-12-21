import {readFileSync} from 'node:fs';
import {numericMatrix} from './renderers.mjs';
import {featureMap,channelVector,stageArchitecture} from './architecture.mjs';
import {convWeights,residualStages} from './semantic.mjs';
import {neighborhood} from './renderers.mjs';
import {stack,drawLines} from './compose.mjs';
import {Figure,theme} from './core.mjs';
import {Scene,seShapes} from './scene.mjs';
import {alignBoxes,layoutColumn} from './layout.mjs';
import {measureLabels} from './measure.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const dir=new URL('zae-engine/',process.env.FIGURE_OUTPUT_URL ?? new URL('../../source/diagrams/',import.meta.url));mkdirSync(dir,{recursive:true});
const runtime=JSON.parse(readFileSync('figure-review/runtime.json','utf8'));
const save=(n,f)=>writeFileSync(new URL(n+'.svg',dir),f.svg());
function node(s,id,x,y,w,h,label,fill=theme.blue){const f=s.figure;s.node(id,f.rect(x,y,w,h,fill));f.text(x+w/2,y+h/2+6,label,{size:18});}
{
const f=new Figure(480,625);
f.text(240,25,'CNN architecture',{size:20,weight:600});
f.text(115,55,'BasicBlock',{size:18,weight:600});f.text(350,55,'Bottleneck',{size:18,weight:600});
f.text(115,79,'Input: 3 × 224 × 224',{size:18});f.text(350,79,'Input: 3 × 224 × 224',{size:18});
stageArchitecture(f,runtime.basic.stages.map(s=>s.slice(1)),{x:42,y:108,step:92,repeats:['Stem','2 blocks','2 blocks','2 blocks','2 blocks']});
stageArchitecture(f,runtime.bottleneck.stages.map(s=>s.slice(1)),{x:275,y:108,step:92,repeats:['Stem','3 blocks','4 blocks','6 blocks','3 blocks']});
for(const x of [42,275]){f.path('M'+x+' 510 V540',true);f.rect(x-22,545,44,18,theme.green);f.text(x+65,559,'AvgPool + FC',{size:18,anchor:'start'});}
f.text(240,591,'Both outputs: [2, 10]',{size:18});f.text(240,615,'Spatial size compressed; depth schematic',{size:18});save('builder',f);
}
{
const f=new Figure(480,490),sh=seShapes([2,64,56,56],8).map(a=>a.slice(1));
f.text(240,25,'Channel recalibration',{size:20,weight:600});
featureMap(f,sh[0],{x:35,y:75,fill:theme.blue});f.text(70,150,'64 × 56 × 56',{size:18});
f.path('M110 100 H185',true);f.text(147,84,'Pool',{size:18});
channelVector(f,[1,1,1,1,1,1],{x:190,y:80,h:32});f.text(235,135,'64 × 1 × 1',{size:18});
f.path('M280 96 H335',true);f.text(310,76,'1×1',{size:18});
channelVector(f,[1,1],{x:350,y:80,h:32});f.text(365,135,'8 × 1 × 1',{size:18});
f.path('M365 145 V190',true);f.text(425,170,'ReLU',{size:18});
f.path('M365 190 H250 V218',true);f.text(315,210,'1×1 + sigmoid',{size:18});
channelVector(f,runtime.se_sample.weights,{x:205,y:225,h:48});f.text(250,296,'64 × 1 × 1',{size:18});
f.path('M250 305 V345 H130',true);f.path('M35 100 H12 V345 H96',true);
f.text(113,351,'×',{size:24,weight:600});
f.path('M113 360 V388',true);featureMap(f,sh[4],{x:87,y:410,fill:theme.green,maxSide:40});
f.text(255,423,'64 × 56 × 56',{size:18});f.text(255,449,'Channel-wise scaling',{size:18});
f.text(240,480,'CPU probe weights; batch axis omitted',{size:18});save('attention',f);
}
{
const s=new Scene(480,330),f=s.figure;f.text(240,25,'Spatial neighborhood',{size:20,weight:600});
const panels=alignBoxes([{id:'1d',rows:1,cols:7,cell:27,kernelRows:1,kernelCols:3,w:189,h:27},{id:'2d',rows:5,cols:5,cell:28,kernelRows:3,kernelCols:3,w:140,h:140}],{gap:81});
for(const b of panels.boxes)s.node(b.id,neighborhood(f,{...b,x:b.x+30,y:b.y+45}));s.edge('1d','2d');s.render();
f.text(124,211,'Kernel (3,)',{size:18});f.text(370,211,'Kernel (3, 3)',{size:18});
f.text(124,240,convWeights(4,8,[3])+' weights',{size:18});f.text(370,240,convWeights(4,8,[3,3])+' weights',{size:18});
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
const names=['WandBLogger','StateManager','MyTrainer','Trainer'];const items=names.map(label=>({label,size:18,h:38}));const measure=await measureLabels(items);const measured=layoutColumn(items,measure,{x:20,y:45,gap:22,padding:6,minWidth:190});const boxes=measured;
boxes.forEach((b,i)=>node(s,names[i],b.x,b.y,b.w,b.h,names[i],i<2?theme.green:theme.blue));for(let i=0;i<3;i++)s.edge(names[i],names[i+1],'bottom','top');
f.text(345,52,'logging()',{size:18});f.text(345,130,'super()',{size:18});drawLines(f,345,190,{lines:['Skip classes','without override'],lineHeight:22,size:18});f.path('M210 64 H455 V244 H210',true);f.text(240,310,'Return → external log',{size:18});s.render();save('addons',f);
}

{
const f=new Figure(480,530);
f.text(240,25,'Residual block operations',{size:20,weight:600});
for(const [col,name] of ['basic','bottleneck'].entries()){
 const x=col?355:115;
 const trace=runtime[name].trace.filter(t=>t.path.startsWith('body.0.1.'));
 const main=trace.filter(t=>!t.path.includes('downsample')&&!t.path.includes('shortcut'));
 if(main.length!==(col?3:2))throw Error('unexpected residual trace '+JSON.stringify(trace));
 f.text(x,55,col?'Bottleneck':'BasicBlock',{size:18,weight:600});
 const input=main[0].input.slice(1);featureMap(f,input,{x:x-25,y:95,maxSide:32});f.text(x,150,input[0]+' channels',{size:18});
 let start=158;
 main.forEach((t,i)=>{
   const y=205+i*76;
   const box=featureMap(f,t.output.slice(1),{x:x-22,y,maxSide:28});
   f.path('M'+x+' '+start+' V'+(box.y-3),true);
   start=box.y+box.h+4;
   f.text(x+32,y+8,t.output[1]+' ch',{size:18,anchor:'start'});
   f.text(x+32,y+29,(col&&i!==1?'1×1':'3×3')+' Conv',{size:18,anchor:'start'});
 });
 const lane=x-78;
 f.path('M'+(x-25)+' 108 H'+lane+' V450 H'+(x-18),true);
 f.path('M'+x+' '+start+' V431',true);
 f.text(x,457,'+',{size:24,weight:600});
 f.text(x,487,'ReLU',{size:18});
}
f.text(240,518,'Identity shortcut; stride 1',{size:18});save('residual',f);
}
{
const f=new Figure(480,355);f.text(240,25,'Cross-correlation: valid 3×3',{size:20,weight:600});
const matrices=[[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]],[[1,1,1],[1,1,1],[1,1,1]],runtime.correlation];
const row=alignBoxes(matrices.map(values=>({values,w:values[0].length*32,h:values.length*32})),{gap:68});
row.boxes.forEach(b=>numericMatrix(f,b.values,{x:b.x+15,y:b.y+65,cell:32,size:18}));
f.text(79,220,'Input 4×4',{size:18});f.text(259,220,'Kernel 3×3',{size:18});f.text(407,220,'Output 2×2',{size:18});
f.text(177,135,'×',{size:24});f.path('M313 129 H365',true);
f.text(240,265,'Top-left: 1+2+3+5+6+7+9+10+11 = 54',{size:18});
f.text(240,300,'Stride 1 · padding 0',{size:18});f.text(240,335,'Synthetic input, actual CPU output',{size:18});save('correlation',f);
}
