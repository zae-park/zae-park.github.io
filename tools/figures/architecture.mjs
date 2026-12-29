import {theme} from './core.mjs';
export function tensorGeometry(shape,{maxSide=52,maxSpatial=56}={}){
 if(!Array.isArray(shape)||shape.length!==3||shape.some(v=>!Number.isInteger(v)||v<1))throw Error('expected CHW');
 const [c,h,w]=shape,scale=maxSide/Math.sqrt(maxSpatial);
 return {w:Math.max(8,Math.sqrt(w)*scale),h:Math.max(8,Math.sqrt(h)*scale),depth:Math.min(8,1+Math.floor(Math.log2(c)))};
}
export function featureMap(f,shape,{x,y,maxSide=52,maxSpatial=56,fill=theme.blue}){
 const g=tensorGeometry(shape,{maxSide,maxSpatial}),d=(g.depth-1)*3;
 for(let i=g.depth-1;i>=0;i--)f.rect(x+i*3,y-i*3,g.w,g.h,fill);
 return {x,y:y-d,w:g.w+d,h:g.h+d};
}
export function channelVector(f,values,{x,y,w=12,h=42,gap=3}){
 if(!values.length||values.some(v=>!Number.isFinite(v)||v<0||v>1))throw Error('expected normalized weights');
 values.forEach((v,i)=>{f.rect(x+i*(w+gap),y,w,h,'#edf2f5');if(v>0)f.rect(x+i*(w+gap),y+h*(1-v),w,h*v,theme.orange);});
 return {x,y,w:values.length*(w+gap)-gap,h};
}
export function stageArchitecture(f,stages,{x=0,y=0,step=90,repeats}){
 if(stages.length!==repeats.length)throw Error('stage count mismatch');
 const boxes=stages.map((shape,i)=>{const g=tensorGeometry(shape,{maxSide:40});const b=featureMap(f,shape,{x:x-g.w/2,y:y+i*step,maxSide:40});f.text(x+65,y+i*step+12,shape.join(' × '),{size:18,anchor:'start'});f.text(x+65,y+i*step+35,repeats[i],{size:18,anchor:'start'});return b;});
 for(let i=1;i<boxes.length;i++){const a=boxes[i-1],b=boxes[i];f.path('M'+x+' '+(a.y+a.h+2)+' V'+(b.y-3),true);}
 return boxes;
}
