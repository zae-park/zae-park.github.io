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
const save=(n,f)=>writeFileSync(new URL(n+'.svg',dir),f.svg());
function node(s,id,x,y,w,h,label,fill=theme.blue){const f=s.figure;s.node(id,f.rect(x,y,w,h,fill));f.text(x+w/2,y+h/2+6,label,{size:18});}
{
const s=new Scene(480,490),f=s.figure;f.text(240,25,'Spatial size and channels',{size:20,weight:600});
f.text(185,55,'BasicBlock',{size:18});f.text(365,55,'Bottleneck',{size:18});
for(let i=0;i<5;i++){const y=83+i*78;f.text(12,y+12,i?'Stage '+i:'Stem',{anchor:'start',size:17});for(let j=0;j<2;j++){const [ch,d]=residualStages({expansion:j?4:1})[i],x=185+j*180,w=[34,34,26,19,13][i];const b=f.tensor(x-w/2-8,y-8,w,w,2+Math.min(5,Math.log2(ch/64)));s.node(i+'-'+j,b);f.text(x,y+43,ch+' × '+d+' × '+d,{size:17});}}
f.text(240,480,'N = 2; both outputs [2, 10]',{size:17});s.render();save('builder',f);
}
{
const s=new Scene(480,430),f=s.figure;f.text(240,25,'Squeeze-and-excitation',{size:20,weight:600});
const shapes=seShapes([2,64,56,56],8).map(a=>'['+a.join(', ')+']');
const measure=await measureLabels(shapes.map(label=>({label,size:16})));const obstacle=(label,x,y)=>{const m=measure(label,16);s.obstacle({x:x-m.width/2,y:y+m.y,w:m.width,h:m.height});};
node(s,'input',25,55,165,45,'Input feature');f.text(107,122,shapes[0],{size:16});
node(s,'pool',270,55,185,45,'Average pool',theme.green);f.text(425,122,shapes[1],{size:16});obstacle(shapes[1],425,122);
node(s,'reduce',270,145,185,45,'Conv + ReLU',theme.orange);f.text(425,212,shapes[2],{size:16});obstacle(shapes[2],425,212);
node(s,'expand',270,235,185,45,'Conv + sigmoid',theme.green);f.text(362,302,shapes[3],{size:16});
node(s,'multiply',25,235,165,45,'Multiply ×',theme.green);
node(s,'output',25,345,165,45,'Output feature');f.text(107,414,shapes[4],{size:16});
s.edge('input','pool');s.edge('pool','reduce','bottom','top');s.edge('reduce','expand','bottom','top');s.edge('expand','multiply','left','right');s.edge('multiply','output','bottom','top');
// Bypass uses a separate lane outside the input shape label.
f.path('M25 77 H10 V257 H25',true);
s.render();save('attention',f);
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
