import {renderTrainerFigures} from './trainer.mjs';
import {readFileSync} from 'node:fs';
import {Figure,theme} from './core.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const dir=new URL('zae-engine/',process.env.FIGURE_OUTPUT_URL ?? new URL('../../source/diagrams/',import.meta.url));mkdirSync(dir,{recursive:true});
const runtime=JSON.parse(readFileSync('figure-review/runtime.json','utf8'));
const save=(n,f)=>writeFileSync(new URL(n+'.svg',dir),f.svg());

const {blue,green,orange}=theme;
const label=(f,x,y,s,strong=false)=>f.text(x,y,s,{size:s.startsWith("Adaptive")?16:18,weight:strong?700:400});
function band(f,y,s,color=blue,x=8,w=424){
  f.rect(x,y,w,36,color);
  label(f,x+w/2,y+24,s,true);
}
function pair(f,y,left,right,color=green){
  band(f,y,left,color,8,208);
  band(f,y,right,color,224,208);
}

renderTrainerFigures(dir);
{
  const f=new Figure(440,266);
  const [a,b]=[runtime.basic,runtime.bottleneck].map(r=>[r.stages[1][1],r.stages.at(-1)[1]]);
  band(f,8,'직접 지정   ·   BasicBlock → Bottleneck',orange);
  pair(f,50,'두 번째 블록  '+a[0]+' → '+b[0],'fc  '+a[1]+' → '+b[1],orange);
  label(f,220,123,'CNNBase   ·   layers = [3, 4, 6, 3]',true);
  band(f,139,'Bottleneck.expansion = 4',green);
  f.path('M220 175 V192 H112 V216',true);
  f.path('M220 192 H328 V216',true);
  pair(f,220,'64 × 4 = '+b[0],'512 × 4 = '+b[1],blue);
  save('builder',f);
}
{
  const f=new Figure(440,300);
  pair(f,8,'BasicBlock','Bottleneck',blue);
  [runtime.basic,runtime.bottleneck].forEach((r,i)=>{
    const x=99+i*216;
    const layers=r.trace.filter(t=>t.path.startsWith('body.0.1.conv'));
    const width=layers[0].input[1];
    label(f,x,72,width+' 채널',true);
    f.path('M'+x+' 80 H'+(x+100)+' V266 H'+(x+80),true);
    layers.forEach((t,j)=>{
      const k=j===1||!i?3:1;
      band(f,94+j*48,k+'×'+k+'   →   '+t.output[1],green,x-78,156);
    });
    f.path('M'+x+' '+(82+48*layers.length)+' V244',true);
    band(f,248,'+   '+width+' 채널',orange,x-78,156);
  });
  save('residual',f);
}
{
  const f=new Figure(440,281);
  band(f,8,'body.0.0    BasicBlock',blue);
  f.path('M220 44 V71',true);
  band(f,74,'body.0.0    Sequential',green);
  f.path('M26 110 V227 H51 M26 149 H51');
  band(f,131,'.0    BasicBlock    (기존 객체)',blue,52,380);
  label(f,242,193,'덧셈과 ReLU를 마친 64채널');
  band(f,209,'.1    SE1d    (2D 변환본)',orange,52,380);
  label(f,242,271,'새 파라미터   ·   64 → 8 → 64');
  save('attention',f);
}
{
  const f=new Figure(440,258);
  band(f,8,'SE1d.forward    ·    x × channel_wise(x)',blue);
  for(const [i,[key,kind]] of [['pool','AdaptiveAvgPool'],['fc','Conv'],['fc2','Conv'],['relu','ReLU'],['sigmoid','Sigmoid']].entries()){
    const y=55+i*40;
    label(f,44,y+24,key,true);
    if(i<3){
      band(f,y,kind+'1d',green,87,169);
      band(f,y,kind+'2d',orange,263,169);
    }else band(f,y,kind+'   ·   유지',blue,87,345);
  }
  save('dimension',f);
}
{
  const f=new Figure(440,252);
  const side=runtime.se[0][2];
  band(f,8,'한 채널의 공간 크기   ·   입력 × 계수',blue);
  for(const [i,[name,expr]] of [['신호','128 × 1'],['영상',side+'² × (1, 1)'],['높이만 평균',side+'² × (1, 56)']].entries()){
    const y=55+65*i;
    label(f,62,y+30,name,true);
    label(f,195,y+30,expr);
    const color=i===2?orange:green;
    const n=i===0?1:3;
    for(let j=0;j<n;j++)for(let k=0;k<5;k++)
      f.rect(298+k*24,y+22+(j-(n-1)/2)*17-7,21,14,i===2?[blue,green,orange,'#dfb8ca','#b7b4df'][k]:color);
  }
  save('correlation',f);
}
