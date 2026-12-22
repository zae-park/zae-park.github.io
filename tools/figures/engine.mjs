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
  const scene = new Scene(480, 806);
  const f = scene.figure;
  const text = (x,y,s) => f.text(x,y,s,{size:19,weight:700});
  // Only the operation has a silhouette. Values use editor-like token colors.
  function snippet(x,y,s,anchor='middle',width) {
    const fit = width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
    const tokens = s.replace(/"\w+"|\b\d+(?:\.\d+)?|\w+|[^\w\s]/g,(word,i)=>{
      const color = word==='return' ? '#963257'
        : word.startsWith('"') ? '#087054'
        : /^\d/.test(word) ? '#93460a'
        : /^\W/.test(word) ? theme.ink
        : s[i+word.length]==='(' ? '#542982' : '#075482';
      return `<tspan fill="${color}">${word}</tspan>`;
    });
    f.add(`<text x="${x}" y="${y}" font-family="Consolas, Liberation Mono, monospace" font-size="19" font-weight="600" text-anchor="${anchor}"${fit}>${tokens}</text>`);
  }
  function operation(cx,cy,w,name) {
    f.rect(cx-w/2,cy-19,w,38,green);
    snippet(cx,cy+6,name,'middle',name.length*11.5>w-14?w-14:undefined);
  }
  const down=(x,from,to)=>f.path(`M${x} ${from} V${to-2}`,true);
  f.rect(8,8,464,42,blue);
  snippet(240,35,'run_batch · train() → zero_grad()');
  snippet(131,81,'train_step');
  text(300,81,'두 작업 중 하나만 실행');
  text(105,118,'분류');
  text(342,118,'복원');
  f.path('M207 104 V634');
  for(const [cx,input,output] of [[68,'x','scores'],[314,'a','u'],[420,'b','v']]){
    snippet(cx,153,input);
    down(cx,161,184);
    operation(cx,203,102,'model('+input+')');
    down(cx,222,246);
    snippet(cx,265,output);
  }
  // Targets bypass the model. Only u contributes to both restoration terms.
  snippet(160,153,'label');
  snippet(249,153,'clean');
  for(const x of [160,249]) down(x,161,317);
  for(const x of [68,314,420]) down(x,273,317);
  f.path('M314 291 H385 V315',true);
  f.add(`<circle cx="314" cy="291" r="3.5" fill="${theme.ink}"/>`);
  operation(105,336,182,'CE(scores,label)');
  operation(284,336,138,'MSE(u,clean)');
  operation(413,336,108,'MSE(u,v)');
  for(const [cx,name] of [[284,'fit'],[413,'agree']]){
    down(cx,355,376);
    snippet(cx,394,name);
    down(cx,402,424);
  }
  operation(342,443,234,'fit + 0.25 * agree');
  down(105,355,482);
  down(342,462,482);
  for (const x of [105,342]) snippet(x,501,'loss');

  // Alternatives, not operands. The chosen task returns one dictionary.
  for(const [i,x] of [20,234].entries()){
    snippet(x,533,'return {','start');
    snippet(x+20,558,'"loss": loss'+(i?',':''),'start');
    if(i){
      snippet(x+20,583,'"fit": fit,','start');
      snippet(x+20,608,'"agree": agree','start');
    }
    snippet(x,i?633:583,'}','start');
  }
  f.path('M8 646 H472');
  text(240,674,'공통 실행 · 선택한 반환값 하나만 받음');
  snippet(240,702,'step_dict = train_step(batch)');
  snippet(240,728,'loss = step_dict["loss"]');
  const steps = ['loss.backward()','opt.step()','logging(step_dict)'];
  const boxes = alignBoxes([{w:183,h:54},{w:126,h:54},{w:119,h:54}],{x:8,y:741,gap:18}).boxes;
  boxes.forEach(({x,y,w,h},i)=>{
    scene.node(steps[i],f.rect(x,y,w,h,blue));
    if(i===2){
      snippet(x+w/2,y+21,'logging(');
      snippet(x+w/2,y+43,'step_dict)', 'middle', 106);
    } else snippet(x+w/2,y+h/2+6,steps[i]);
    if(i) scene.edge(steps[i-1],steps[i]);
  });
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
