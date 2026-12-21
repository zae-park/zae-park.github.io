import {readFileSync} from 'node:fs';
import {numericMatrix} from './renderers.mjs';
import {featureMap,channelVector,stageArchitecture} from './architecture.mjs';
import {convWeights} from './semantic.mjs';
import {neighborhood} from './renderers.mjs';
import {Figure,theme} from './core.mjs';
import {Scene} from './scene.mjs';
import {alignBoxes} from './layout.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const dir=new URL('zae-engine/',process.env.FIGURE_OUTPUT_URL ?? new URL('../../source/diagrams/',import.meta.url));mkdirSync(dir,{recursive:true});
const runtime=JSON.parse(readFileSync('figure-review/runtime.json','utf8'));
const save=(n,f)=>writeFileSync(new URL(n+'.svg',dir),f.svg());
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
const f=new Figure(480,455);
const label=(x,y,value,weight=400)=>f.text(x,y,value,{size:18,weight});
label(240,30,'SE after the residual sum and ReLU',600);
for(const [y,name,layers] of [[53,'Before',['Block','Next block']],[120,'After',['Block','SE','Next block']]]){
  label(50,y+26,name,600);
  const xs=layers.length===2?[100,345]:[100,225,345];
  layers.forEach((layer,i)=>{
    if(i) f.path('M'+(xs[i-1]+105)+' '+(y+20)+' H'+(xs[i]-3),true);
    f.rect(xs[i],y,105,40,layer==='SE'?theme.green:theme.blue);
    label(xs[i]+52,y+26,layer);
  });
}
label(240,202,'Pool → 1×1 → ReLU → 1×1 → sigmoid',600);
label(240,232,'64 channels → 8 → 64 gates');
const {input,output}=runtime.se_sample;
for(const [x,values,title] of [[32,input,'Block output'],[282,output,'Scaled output']]){
  label(x+82,277,title,600);
  channelVector(f,values,{x,y:295,h:70,w:23,gap:5});
  label(x+82,394,runtime.se[0].slice(1).join(' × '));
}
label(240,337,'× gate');
label(240,435,'First six channels at one pixel · CPU');
save('attention',f);
}
{
const s=new Scene(480,330),f=s.figure;f.text(240,25,'Spatial neighborhood',{size:20,weight:600});
const panels=alignBoxes([{id:'1d',rows:1,cols:7,cell:27,kernelRows:1,kernelCols:3,w:189,h:27},{id:'2d',rows:5,cols:5,cell:28,kernelRows:3,kernelCols:3,w:140,h:140}],{gap:81});
for(const b of panels.boxes)s.node(b.id,neighborhood(f,{...b,x:b.x+30,y:b.y+45}));s.edge('1d','2d');s.render();
f.text(124,211,'Kernel (3,)',{size:18});f.text(370,211,'Kernel (3, 3)',{size:18});
f.text(124,240,convWeights(4,8,[3])+' weights',{size:18});f.text(370,240,convWeights(4,8,[3,3])+' weights',{size:18});
f.text(240,279,'Channels: 4 → 8',{size:18});f.text(240,308,'Kernel weights only · excludes bias',{size:18});save('dimension',f);
}
{
const f=new Figure(480,410);
f.text(240,30,'Restore · one batch',{size:21,weight:600});
const column=(x,lines)=>{
  lines.forEach((line,i)=>{
    const y=51+i*49;
    f.rect(x,y,220,44,i>=2&&i<=4?theme.blue:theme.green);
    f.text(x+110,y+28,line,{size:18,weight:i===0||i===2?600:400});
  });
};
column(14,['Train · w = 1','train() + zero_grad()','train_step(a, b, clean)','fit = 1, agree = 4','loss = 1 + 0.25 × 4','backward() + step()','log 2.00 · w = 0.6']);
column(246,['Test · w = 0.6','eval() + no_grad()','test_step(a, clean)','prediction = 0.6','loss = 0.6²','No update','log 0.36 · w = 0.6']);
save('trainer',f);
}
{
const f=new Figure(480,385);
f.text(240,30,'Restore + StateManager + WandB',{size:20,weight:600});
const rows=[
  ['MRO ↓','logging','check_better'],
  ['WandBLogger','1','–'],
  ['TrainerWithStateManager','–','1'],
  ['Restore','–','–'],
  ['Trainer','2','2'],
];
rows.forEach((row,i)=>row.forEach((value,j)=>{
  const x=[10,240,338][j],w=[226,94,132][j],y=52+49*i;
  f.rect(x,y,w,44,i===0?'#edf2f5':value==='1'?theme.blue:value==='2'?theme.green:'#fff');
  f.text(x+w/2,y+28,value,{size:18,weight:i===0?600:400});
}));
f.text(240,329,'1 → super() → 2 → return to 1',{size:19,weight:600});
f.text(240,362,'Then send logs or save on improvement',{size:18});
save('addons',f);
}
{
const f=new Figure(480,626);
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
 const output=main.at(-1).output.slice(1);
 featureMap(f,output,{x:x-22,y:524,maxSide:28,fill:theme.green});
 f.text(x,580,output.join(' × '),{size:18,weight:600});
}
f.text(240,614,'Identity shortcut; stride 1',{size:18});save('residual',f);
}
{
const f=new Figure(480,355);f.text(240,25,'Cross-correlation: valid 3×3',{size:20,weight:600});
const matrices=[[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]],[[1,1,1],[1,1,1],[1,1,1]],runtime.correlation];
const row=alignBoxes(matrices.map(values=>({values,w:values[0].length*32,h:values.length*32})),{gap:68});
const highlights=[[0,1,2,4,5,6,8,9,10],[],[0]];
row.boxes.forEach((b,i)=>numericMatrix(f,b.values,{x:b.x+15,y:b.y+65,cell:32,size:18,selected:highlights[i]}));
f.text(79,220,'Input 4×4',{size:18});f.text(259,220,'Kernel 3×3',{size:18});f.text(407,220,'Output 2×2',{size:18});
f.text(177,135,'×',{size:24});f.path('M313 129 H365',true);
f.text(240,265,'Top-left: 1+2+3+5+6+7+9+10+11 = 54',{size:18});
f.text(240,300,'Stride 1 · padding 0',{size:18});f.text(240,335,'Synthetic input, actual CPU output',{size:18});save('correlation',f);
}
