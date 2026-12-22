import {Scene} from './scene.mjs';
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

// The two pilot diagrams share the blog palette and Scene's center ports.
{
  const scene = new Scene(480, 522);
  const f = scene.figure;
  const text = (x,y,s,bold=false) => f.text(x,y,s,{size:19,weight:bold?700:400});
  // Retain the pilot's grid and typography. Only code changes face.
  const mono = (x,y,s,bold=false,width) => {
    const fit = width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
    f.add(`<text x="${x}" y="${y}" text-anchor="middle" font-family="Consolas, Liberation Mono, monospace" font-size="19" font-weight="${bold?700:400}" fill="${theme.ink}"${fit}>${s}</text>`);
  };
  f.rect(8,8,464,44,blue);
  mono(240,37,'run_batch · train() → zero_grad()',true);
  mono(142,82,'train_step',true);
  text(308,82,'두 실험 중 하나를 실행',true);

  const cols = alignBoxes([{w:224,h:224},{w:224,h:224}],{x:8,y:98,gap:16}).boxes;
  const [left,right] = cols.map(({x,y,w,h},i)=>{
    f.rect(x,y,w,h,'#edf8f4');
    text(x+(i?44:58),127,i?'복원 ·':'분류 ·',true);
    mono(x+(i?138:140),127,i?'a, b, clean':'x, label',true);
    return x+w/2;
  });
  // One mark per forward call. Letters match the article's local variables.
  for(const [cx,s] of [[left,'model(x)'],[right-54,'model(a)'],[right+54,'model(b)']]){
    f.rect(cx-49,143,98,38,green);
    mono(cx,169,s,true,86);
    f.path('M'+cx+' 181 v22',true);
  }
  mono(left,225,'scores');
  mono(right-54,225,'u');
  mono(right+54,225,'v');
  mono(left,275,'CE(scores, label)');
  mono(right,262,'fit = MSE(u, clean)',false,202);
  mono(right,295,'agree = MSE(u, v)');

  for(const [i,cx] of [left,right].entries()){
    f.rect(cx-112,332,224,40,orange);
    mono(cx,359,i?'loss = fit + 0.25×agree':'loss = CE',true,i?206:undefined);
    mono(cx,398,i?'{loss, fit, agree}':'{loss}');
  }
  text(240,438,'공통 실행   ·   선택한 반환값의 loss만 역전파',true);
  const steps = ['backward','opt.step','logging'];
  const boxes = alignBoxes(steps.map(()=>({w:132,h:46})),{x:8,y:456,gap:34}).boxes;
  boxes.forEach(({x,y,w,h},i)=>{
    scene.node(steps[i],f.rect(x,y,w,h,blue));
    mono(x+w/2,y+h/2+6,steps[i],true);
    if(i) scene.edge(steps[i-1],steps[i]);
  });
  save('trainer',scene.render());
}
{
  const scene = new Scene(480, 464);
  const f = scene.figure;
  const text = (x,y,s,bold=false) => f.text(x,y,s,{size:19,weight:bold?700:400});
  text(240,28,'add_on 조합 순서   ·   저장 → 로깅',true);
  text(140,66,'생성 ↓    부모 △',true);
  text(318,66,'logging',true);
  const fitLabel = (x,y,label,width,weight=400) => f.add(
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="19" font-weight="${weight}" fill="${theme.ink}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${label}</text>`);
  fitLabel(417,66,'check_better',106,700);

  const names = ['Trainer','Restore','TrainerWithStateManager','WandBLogger'];
  const widths = [132,158,238,216];
  const classes = alignBoxes(names.map((_,i)=>({w:widths[i],h:i<2?46:72})),
    {axis:'column',align:'start',x:6,y:86,gap:26}).boxes;
  const centers = classes.map((box,i)=>{
    const {y,w,h} = box;
    const x = box.x + 20*i;
    const cy = y+h/2;
    f.rect(x,y,w,h,i===0?blue:i===1?'#f2f5f7':green);
    if(i>=2) fitLabel(x+w/2,cy-9,i===2?'StateManagerAddon.apply':'WandBLoggerAddon.apply',w-16);
    if(i===2) fitLabel(x+w/2,cy+20,names[i],w-16,700);
    else text(x+w/2,cy+(i>=2?20:7),names[i],true);
    // Read down the indentation. An open triangle points to the direct parent.
    if(i){
      const parent = classes[i-1];
      const tip = parent.y+parent.h+2;
      const spine = x-10;
      f.path(`M${x} ${cy} H${spine} V${tip+12}`);
      f.add(`<path d="M${spine} ${tip} l-7 12 h14 Z" stroke="${theme.line}" stroke-width="1.7" fill="white"/>`);
    }
    return cy;
  });
  // Only actual method implementations receive a call number.
  for(const [method,cx,first] of [['logging',318,3],['check_better',417,2]]){
    for(const [n,row] of [[1,first],[2,0]]){
      scene.node(method+n,f.rect(cx-21,centers[row]-19,42,38,n===1?orange:blue));
      text(cx,centers[row]+7,n,true);
    }
    scene.edge(method+1,method+2,'top','bottom');
  }
  text(240,438,'호출 ↑   1 첫 진입   →   2 super()로 기본 구현',true);
  save('addons',scene.render());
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
