import {alignBoxes} from './layout.mjs';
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

// Project-specific styling for the two external v1 references. Keep natural glyph widths.
const baseFill = '#e1eaf4', accent = '#f6e7d0';
function pilot(f) {
  f.add('<defs><marker id="tip" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="12" refX="8" refY="6" orient="auto"><path d="M1 1.5L8 6L1 10.5" fill="none" stroke="#587487" stroke-width="1.8" stroke-linejoin="round"/></marker></defs>');
  const box = (x,y,w,h,fill,stroke='#a7b8c9',dash='') =>
    f.add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}"${dash?' stroke-dasharray="'+dash+'"':''}/>`);
  const label = (x,y,s,{code=false,bold=false,size=17.5,anchor='middle',spacing=0}={}) => {
    const font = code ? 'Consolas, Liberation Mono, monospace' : 'Arial, Noto Sans, sans-serif';
    f.add(`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${bold?700:400}" letter-spacing="${spacing}" text-anchor="${anchor}" fill="#304b49">${s}</text>`);
  };
  const arrow = d => f.add(`<path d="${d}" fill="none" stroke="#587487" stroke-width="1.7" stroke-linejoin="round" marker-end="url(#tip)"/>`);
  return {box,label,arrow};
}
{
  const f = new Figure(480, 535);
  const {box,label,arrow} = pilot(f);
  const code = {code:true};
  box(6,6,468,523,'#f6f8fb');
  label(18,35,'Trainer.run_batch()',{...code,anchor:'start',size:21,bold:true});
  box(16,49,448,40,baseFill);
  label(240,75,'model.train() → zero_grad()',{...code,size:19});
  box(16,109,448,276,'white','#8cae9f','5 3');
  arrow('M240 89V107');
  label(27,137,'train_step(batch)',{...code,anchor:'start',size:19,bold:true});
  label(453,137,'실험별 구현',{anchor:'end'});
  // Give the longer restoration expression room without stretching text.
  const tasks = alignBoxes([{w:190,h:225},{w:238,h:225}],{x:22,y:150,gap:8}).boxes;
  box(22,399,436,38,'white');
  tasks.forEach(({x,y,w,h},i)=>{
    const cx = x+w/2;
    box(x,y,w,h,'#edf5f0','none');
    label(cx,175,i?'복원':'분류',{size:19,bold:true});
    label(cx,201,i?'a, b, clean':'x, label',code);
    for (const [offset,arg,result] of i?[[-56,'a','u'],[56,'b','v']]:[[0,'x','scores']]) {
      const mid = cx+offset;
      box(mid-50,212,100,35,'#d4e7dc','#9bbdad');
      label(mid,235,`model(${arg})`,{...code,bold:true});
      arrow(`M${mid} 247v16`);
      label(mid,282,result,code);
    }
    label(cx,307,i?'fit = MSE(u, clean)':'CE(scores, label)',code);
    if(i) label(cx,330,'agree = MSE(u, v)',code);
    box(x+5,338,w-10,31,accent,'none');
    label(cx,359,i?'loss = fit + .25*agree':'loss = CE',{...code,bold:true,spacing:i?-0.65:0});
    f.path(`M${cx} 375V399`);
    label(cx,424,i?'{loss, fit, agree}':'{loss}',code);
  });
  label(240,463,'실험에 따라 반환값 하나를 선택',{bold:true});
  const steps = alignBoxes([174,118,116].map(w=>({w,h:38})),{x:16,y:478,gap:20}).boxes;
  steps.forEach(({x,y,w,h},i)=>{
    box(x,y,w,h,baseFill);
    label(x+w/2,y+25,['loss.backward()','opt.step()','logging()'][i],code);
    if(i) arrow(`M${x-20} ${y+h/2}h18`);
  });
  save('trainer',f);
}
{
  const f = new Figure(480, 420);
  const {box,label,arrow} = pilot(f);
  label(12,28,'클래스 확장 ↓',{anchor:'start',bold:true});
  const names = ['Trainer','Restore','TrainerWithStateManager','WandBLogger'];
  const details = ['기본 구현','실험별 계산','StateManagerAddon.apply','WandBLoggerAddon.apply'];
  const rows = alignBoxes(names.map((_,i)=>({w:262-10*i,h:62})),
    {axis:'column',align:'end',x:8,y:44,gap:26}).boxes;
  rows.forEach(({x,y,w,h},i)=>{
    box(x,y,w,h,[baseFill,'#edf1f5','#e0eee5','#e0eee5'][i]);
    const left = {anchor:'start',code:true,spacing:i>=2?-0.75:0};
    label(x+7,y+25,names[i],{...left,bold:true,size:i===2?17.5:19});
    label(x+7,y+49,details[i],{...left,code:i>=2});
    if(i) arrow(`M${x} ${y-26}v12h10v12`);
    f.add(`<path d="M275 ${y+h+13}H474" stroke="#dce3e8" stroke-dasharray="3 4"/>`);
  });
  for(const [cx,method,first,base,entry] of [
    [317,'logging',3,'기본 기록','로깅 확장'],
    [419,'check_better',2,'기본 비교','저장 확장']
  ]) {
    label(cx,28,method,{code:true,bold:true,spacing:-1.05});
    const center = i=>rows[i].y+rows[i].h/2;
    for(const i of [0,first]){
      const cy = center(i);
      box(cx-41,cy-27,82,54,i?accent:baseFill);
      label(cx,cy-4,i?'1':'2',{bold:true,size:19});
      label(cx,cy+18,i?entry:base);
    }
    const mid = (center(first)+center(0))/2;
    f.path(`M${cx} ${center(first)-27}V${mid+14}`);
    arrow(`M${cx} ${mid-14}V${center(0)+29}`);
    box(cx-41,mid-14,82,28,'#f1f4f7','none');
    label(cx,mid+6,'super()',{code:true});
  }
  label(240,407,'클래스는 아래로 확장되고, 메서드는 위로 탐색된다.');
  save('addons',f);
}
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
