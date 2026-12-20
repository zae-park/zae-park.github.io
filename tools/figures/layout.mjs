export function layoutLabels(items,measure,{x=20,y=20,gap=18,padding=8,maxWidth=640}={}){
 if(!items.length)return [];
 let cursor=x,rowY=y,rowHeight=0;
 return items.map(item=>{const size=item.size??16;const m=measure(item.label,size);if(!Number.isFinite(m.width)||!Number.isFinite(m.height)||m.width<0||m.height<=0)throw Error('invalid text measurement');const w=Math.max(item.w??0,m.width+2*padding),h=Math.max(item.h??0,m.height+2*padding);if(w>maxWidth-2*x)throw Error('label exceeds layout width: '+item.label);if(cursor+w>maxWidth-x){cursor=x;rowY+=rowHeight+gap;rowHeight=0;}const box={...item,x:cursor,y:rowY,w,h};cursor+=w+gap;rowHeight=Math.max(rowHeight,h);return box;});
}
export function layoutColumn(items,measure,{x=20,y=20,gap=18,padding=10,minWidth=0}={}){
 const measured=items.map(item=>({...item,m:measure(item.label,item.size??16)}));const w=Math.max(minWidth,...measured.map(i=>i.m.width+2*padding));let cursor=y;return measured.map(({m,...item})=>{const h=Math.max(item.h??0,m.height+2*padding);const box={...item,x,y:cursor,w,h};cursor+=h+gap;return box;});
}
