// Independent reconstruction. Only the verifier reads the reference SVGs.
import {writeFileSync} from 'node:fs';
import {Figure} from './core.mjs';
import {alignBoxes} from './layout.mjs';

const mono = 'Consolas, Liberation Mono, monospace';
const sans = 'Noto Sans CJK KR, sans-serif';
const blue = '#e1eaf4', orange = '#f6e7d0';
export function renderTrainerFigures(dir) {
  function pilot(height) {
    const f = new Figure(480,height);
    f.add('<defs><marker id="a" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L5 3L0 6" fill="none" stroke="#71879a"/></marker></defs>');
    const rect = (x,y,w,h,fill,stroke='#a7b8c9',dash='') =>
      f.add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}"${dash?' stroke-dasharray="'+dash+'"':''}/>`);
    const text = (x,y,s,size,font=sans,weight=400,anchor='middle') =>
      f.add(`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="#304b49">${s}</text>`);
    const line = (d,arrow=true) =>
      f.add(`<path d="${d}" fill="none" stroke="#71879a" stroke-width="1.5"${arrow?' marker-end="url(#a)"':''}/>`);
    const save = name => writeFileSync(new URL(name+'.svg',dir),
      f.svg().replace('<svg ',`<svg width="480" height="${height}" `));
    return {f,rect,text,line,save};
  }

  {
    const {rect,text,line,save} = pilot(505);
    rect(8,8,464,489,'#f6f8fb');
    text(24,34,'Trainer.run_batch()',18,mono,700,'start');
    rect(24,49,432,40,blue);
    text(240,74,'model.train() → zero_grad()',16,mono);
    line('M240 89V104');
    rect(24,105,432,263,'white','#8cae9f','5 3');
    text(39,129,'train_step(batch)',17,mono,700,'start');
    text(441,129,'실험별 구현',13,sans,400,'end');

    const tasks = alignBoxes([0,1].map(()=>({w:196,h:210})),{x:36,y:143,gap:16}).boxes;
    const [left,right] = tasks.map(({x,y,w,h},i)=>{
      const cx=x+w/2;
      rect(x,y,w,h,'#edf5f0','none');
      text(cx,165,i?'복원':'분류',16,sans,700);
      text(cx,190,i?'a, b, clean':'x, label',15,mono);
      return cx;
    });
    for(const [cx,arg,result] of [[left,'x','scores'],[right-50,'a','u'],[right+50,'b','v']]){
      rect(cx-44,202,88,32,'#d4e7dc','#9bbdad');
      text(cx,222,`model(${arg})`,14,mono);
      line(`M${cx} 234v13`);
      text(cx,263,result,15,mono);
    }
    text(left,287,'CE(scores, label)',14,mono);
    text(right,285,'fit = MSE(u, clean)',14,mono);
    text(right,305,'agree = MSE(u, v)',14,mono);
    for(const cx of [left,right]){
      rect(cx-90,316,180,29,orange,'none');
      text(cx,335,cx===left?'loss = CE':'loss = fit + .25*agree',13,mono);
    }
    for(const cx of [left,right]) line(`M${cx} 353V380`,false);
    rect(36,380,408,36,'white');
    text(left,403,'{loss}',15,mono);
    text(right,403,'{loss, fit, agree}',15,mono);
    text(240,437,'실험에 따라 반환값 하나를 선택',13);
    const steps=['loss.backward()','opt.step()','logging()'];
    alignBoxes(steps.map(()=>({w:134,h:33})),{x:24,y:450,gap:15}).boxes.forEach(({x,y,w,h},i)=>{
      rect(x,y,w,h,blue);
      text(x+w/2,471,steps[i],13,mono);
      if(i<2) line(`M${x+w} ${y+h/2}h15`);
    });
    save('trainer');
  }

  {
    const {f,rect,text,line,save} = pilot(400);
    const logging=326, check=422;
    text(16,24,'클래스 확장 ↓',15,sans,700,'start');
    text(logging,24,'logging',14,mono,700);
    text(check,24,'check_better',13,mono,700);
    const classes=['Trainer','Restore','TrainerWithStateManager','WandBLogger'];
    const notes=['기본 구현','실험별 계산','StateManagerAddon.apply','WandBLoggerAddon.apply'];
    const rows=alignBoxes(classes.map((_,i)=>({w:240-i*12,h:58})),
      {x:12,y:44,axis:'column',align:'end',gap:25}).boxes;
    rows.forEach(({x,y,w,h},i)=>{
      rect(x,y,w,h,i===0?blue:i===1?'#edf1f5':'#e0eee5');
      text(x+10,y+22,classes[i],i===2?13.5:16,mono,700,'start');
      text(x+10,y+43,notes[i],12,sans,400,'start');
      if(i<3) line(`M${x+5} ${y+h}v12h12v13`);
      f.add(`<path d="M260 ${y+h+12}H466" stroke="#dce3e8" stroke-dasharray="3 4"/>`);
    });
    const top=i=>rows[i].y+6;
    for(const [cx,i] of [[logging,3],[check,2]]) line(`M${cx} ${top(i)}V${top(0)+46}`);
    for(const [cx,i,label] of [[logging,0,'기본 기록'],[check,0,'기본 비교'],[check,2,'저장 확장'],[logging,3,'로깅 확장']]){
      rect(cx-39,top(i),78,46,i?orange:blue);
      text(cx,top(i)+20,i?'1':'2',15,sans,700);
      text(cx,top(i)+36,label,12);
    }
    for(const [cx,y] of [[logging,185],[check,145]]){
      rect(cx-30,y,60,20,'#f1f4f7','none');
      text(cx,y+14,'super()',12,mono);
    }
    text(240,383,'클래스는 아래로 확장되고, 메서드는 위로 탐색된다.',13);
    save('addons');
  }
}
