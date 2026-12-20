import {Figure,theme} from './core.mjs';
import {Scene,seShapes} from './scene.mjs';
import {layoutColumn} from './layout.mjs';
import {measureLabels} from './measure.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const dir=new URL('../../source/diagrams/zae-engine/',import.meta.url);mkdirSync(dir,{recursive:true});
function save(n,f){writeFileSync(new URL(n+'.svg',dir),f.svg());}
{
const f=new Figure(640,340);f.text(320,24,'Spatial resolution and channel width',{weight:600});
const names=['Stem','Stage 1','Stage 2','Stage 3','Stage 4'];const dims=[56,56,28,14,7];
for(let i=0;i<5;i++){const x=116+i*105;f.text(x,54,names[i],{size:14});for(let j=0;j<2;j++){const c=(64*2**Math.max(0,i-1))*(j&&i?4:1);const w=[44,44,34,25,18][i];const y=105+j*132;f.tensor(x-w/2-8,y,w,w,Math.min(9,2+Math.log2(c/64)));f.text(x,y+65,String(c)+' × '+dims[i]+' × '+dims[i],{size:13});}}
f.text(12,89,'Basic',{anchor:'start',size:14});f.text(12,221,'Bottleneck',{anchor:'start',size:14});f.text(320,330,'N = 2 omitted; both classifiers output [2, 10]',{size:14});save('builder',f);
}
{
const scene=new Scene(640,260);const f=scene.figure;f.text(320,24,'Squeeze-and-excitation',{weight:600});
const a=f.tensor(24,90,62,62,5);const b=f.rect(155,102,24,38,theme.green);const c=f.rect(265,111,24,20,theme.orange);const d=f.rect(380,102,24,38,theme.green);const e=f.tensor(532,90,62,62,5);
for(const [id,box] of Object.entries({a,b,c,d,e}))scene.node(id,box);
for(const [a,b] of [['a','b'],['b','c'],['c','d'],['d','e']])scene.edge(a,b);
scene.render();
seShapes([2,64,56,56],8).forEach((shape,i)=>f.text([63,167,277,392,570][i],181,'['+shape.join(',')+']',{size:13}));
for(const [x,s] of [[167,'Avg pool'],[277,'Conv + ReLU'],[392,'Conv + sigmoid'],[570,'Multiply']])f.text(x,65,s,{size:14});
f.path('M24 121 H12 V218 H625 V121 H612',true);f.text(320,241,'Original feature map × channel weights',{size:14});save('attention',f);
}
{
const f=new Figure(640,270);f.text(320,24,'Convolution: spatial neighborhood',{weight:600});f.matrix(30,90,1,7,28,[2,3,4]);f.matrix(420,50,5,5,30,[6,7,8,11,12,13,16,17,18]);f.path('M240 104 H390',true);f.text(315,86,'1D → 2D',{size:15});f.text(128,145,'Kernel (3,)',{size:15});f.text(495,222,'Kernel (3,3)',{size:15});f.text(320,252,'Channels unchanged: 4 → 8; weights newly initialized',{size:14});save('dimension',f);
}
{
const f=new Figure(640,270);f.text(320,24,'Batch execution',{weight:600});f.text(320,58,'Move batch to device');f.path('M320 66 V82 H160 V100',true);f.path('M320 82 H480 V100',true);
for(const [x,title,steps] of [[160,'Training',['train + zero_grad','train_step','backward','optimizer.step']],[480,'Evaluation',['eval + no_grad','test_step']]]){f.text(x,119,title,{weight:600});steps.forEach((s,i)=>{f.text(x,145+i*24,s,{size:15});});}f.path('M160 224 V237 H320 M480 176 V237 H320 V245',true);f.text(320,263,'Logging',{size:15});save('trainer',f);
}
{
const scene=new Scene(640,270);const f=scene.figure;f.text(320,24,'Method resolution after add_on',{weight:600});const names=['WandBLogger','StateManager','MyTrainer','Trainer'];const items=names.map(label=>({label,size:15,h:34}));const measure=await measureLabels(items);const boxes=layoutColumn(items,measure,{x:28,y:46,gap:20,padding:6,minWidth:190});for(let i=0;i<boxes.length;i++){const b=boxes[i];scene.node(names[i],f.rect(b.x,b.y,b.w,b.h,i<2?theme.green:theme.blue));f.text(b.x+b.w/2,b.y+b.h/2+5,names[i],{size:15});}
for(let i=0;i<3;i++)scene.edge(names[i],names[i+1],'bottom','top');scene.render();
f.text(430,61,'logging()',{weight:600});f.path('M520 76 V224 H220',true);f.text(415,135,'super().logging',{size:15});f.text(390,166,'skips classes without override',{size:13});f.text(430,250,'Return → external log',{size:14});save('addons',f);
}
