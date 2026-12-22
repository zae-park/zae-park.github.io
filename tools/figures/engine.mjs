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

// Local typography for the two code diagrams. Keep the original identifier
// selectable even when a long name needs a slightly narrower advance.
function code(f, x, y, value, bold=false, width) {
  const fit = width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
  f.add(`<g font-family="Consolas, Liberation Mono, monospace">`);
  if (fit) f.add(`<text x="${x}" y="${y}" font-size="19" font-weight="${bold?700:400}" text-anchor="middle" fill="${theme.ink}"${fit}>${value}</text>`);
  else f.text(x,y,value,{size:19,weight:bold?700:400});
  f.add('</g>');
}

{
  const scene = new Scene(480, 704);
  const f = scene.figure;
  const text = (x,y,s) => f.text(x,y,s,{size:19,weight:700});
  function data(cx,cy,w,name,fill='white') {
    f.add(`<rect x="${cx-w/2}" y="${cy-16}" width="${w}" height="32" rx="16" fill="${fill}" stroke="${theme.line}"/>`);
    code(f,cx,cy+6,name,true,name.length*11.5>w-14?w-14:undefined);
  }
  function operation(cx,cy,w,name) {
    f.rect(cx-w/2,cy-19,w,38,green);
    code(f,cx,cy+6,name,true,name.length*11.5>w-14?w-14:undefined);
  }
  const down=(x,from,to)=>f.path(`M${x} ${from} V${to-2}`,true);
  f.rect(8,8,464,42,blue);
  code(f,240,35,'run_batch   ·   train() → zero_grad()',true);
  code(f,240,78,'train_step',true);
  f.add('<g transform="translate(0 26)">');
  text(105,84,'분류');
  text(344,84,'복원');
  for(const [x,w] of [[8,194],[212,260]]) f.rect(x,96,w,412,'#edf8f4');
  for(const [cx,input,output] of [[68,'x','scores'],[314,'a','u'],[420,'b','v']]){
    data(cx,124,40,input);
    down(cx,140,163);
    operation(cx,182,102,'model('+input+')');
    down(cx,201,224);
    data(cx,240,output==='scores'?90:44,output);
  }
  // Targets bypass the model. Only u contributes to both restoration terms.
  data(160,124,74,'label');
  data(252,124,72,'clean');
  down(160,140,290);
  down(252,140,290);
  down(68,256,290);
  down(314,256,290);
  down(420,256,290);
  f.path('M314 271 H385 V288',true);
  f.add(`<circle cx="314" cy="271" r="3.5" fill="${theme.ink}"/>`);
  operation(105,309,182,'CE(scores,label)');
  operation(284,309,138,'MSE(u,clean)');
  operation(413,309,108,'MSE(u,v)');
  for(const [cx,w,name] of [[284,64,'fit'],[413,84,'agree']]){
    down(cx,328,351);
    data(cx,367,w,name);
    down(cx,383,404);
  }
  operation(342,423,234,'fit + 0.25 × agree');
  down(105,328,468);
  down(342,442,468);
  for(const cx of [105,342]) data(cx,484,88,'loss',orange);

  f.add('</g>');
  text(240,568,'공통 실행   ·   선택한 손실 하나만 역전파');
  const steps = ['backward()','opt.step()','logging()'];
  const boxes = alignBoxes(steps.map(()=>({w:136,h:44})),{x:8,y:586,gap:28}).boxes;
  boxes.forEach(({x,y,w,h},i)=>{
    scene.node(steps[i],f.rect(x,y,w,h,blue));
    code(f,x+w/2,y+h/2+6,steps[i],true);
    if(i) scene.edge(steps[i-1],steps[i]);
  });
  text(105,658,'분류 기록');
  text(342,658,'복원 기록');
  code(f,105,684,'{loss}');
  code(f,342,684,'{loss, fit, agree}');
  save('trainer',scene.render());
}

{
  const scene = new Scene(480, 494);
  const f = scene.figure;
  const text = (x,y,s) => f.text(x,y,s,{size:19,weight:700});
  code(f,121,30,'add_on',true);
  text(278,30,'저장 적용 후 로깅 적용');
  code(f,65,73,'apply',true);
  text(170,73,'생성 ↑    부모 ▽');
  code(f,322,73,'logging',true,68);
  code(f,419,73,'check_better',true,106);
  const rows = [
    [76,  96, 208, 'WandBLogger', 'WandBLoggerAddon'],
    [48, 201, 236, 'TrainerWithStateManager', 'StateManagerAddon'],
    [26, 306, 180, 'Restore'],
    [ 6, 390, 152, 'Trainer']
  ];
  const centers=rows.map(([x,y,w,name,addon],i)=>{
    const h=addon?74:52, cy=y+h/2;
    f.rect(x,y,w,h,addon?green:i===2?'#f2f5f7':blue);
    if(addon) code(f,x+w/2,cy-10,addon);
    code(f,x+w/2,cy+(addon?20:6),name,true,i===1?220:undefined);
    // Elbow from the derived class to an open triangle on its parent.
    if(i<rows.length-1){
      const [px,py]=rows[i+1], spine=px+11;
      f.path(`M${x} ${cy} H${spine} V${py-15}`);
      f.add(`<path d="M${spine-7} ${py-15} h14 l-7 13 Z" fill="white" stroke="${theme.line}" stroke-width="1.8"/>`);
    }
    return cy;
  });
  for(const [method,cx,first] of [['logging',322,0],['check_better',419,1]]){
    for(const [n,row] of [[1,first],[2,3]]){
      scene.node(method+n,f.rect(cx-21,centers[row]-19,42,38,n===1?orange:blue));
      f.text(cx,centers[row]+7,n,{size:19,weight:700});
    }
    scene.edge(method+1,method+2,'bottom','top');
  }
  text(132,478,'1   첫 호출    →    2');
  code(f,265,478,'super()',true);
  text(369,478,'기본 구현');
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
