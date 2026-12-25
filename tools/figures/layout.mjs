export function layoutLabels(items,measure,{x=20,y=20,gap=18,padding=8,maxWidth=640}={}){
 if(!items.length)return [];
 let cursor=x,rowY=y,rowHeight=0;
 return items.map(item=>{const size=item.size??16;const m=measure(item.label,size);if(!Number.isFinite(m.width)||!Number.isFinite(m.height)||m.width<0||m.height<=0)throw Error('invalid text measurement');const w=Math.max(item.w??0,m.width+2*padding),h=Math.max(item.h??0,m.height+2*padding);if(w>maxWidth-2*x)throw Error('label exceeds layout width: '+item.label);if(cursor+w>maxWidth-x){cursor=x;rowY+=rowHeight+gap;rowHeight=0;}const box={...item,x:cursor,y:rowY,w,h};cursor+=w+gap;rowHeight=Math.max(rowHeight,h);return box;});
}
export function layoutColumn(items,measure,{x=20,y=20,gap=18,padding=10,minWidth=0}={}){
 const measured = items.map(item => ({item, m:measure(item.label,item.size??16)}));
 const w = Math.max(minWidth, ...measured.map(({m}) => m.width + 2*padding));
 const boxes = measured.map(({item,m}) => ({...item,w,h:Math.max(item.h??0,m.height+2*padding)}));
 return alignBoxes(boxes,{axis:'column',x,y,gap}).boxes;
}

/** Place measured rectangles along one axis, without project-specific knowledge. */
export function alignBoxes(items,{x=0,y=0,axis='row',align='center',gap=16,padding=0}={}){
 if(!['row','column'].includes(axis)||!['start','center','end'].includes(align)||![gap,padding].every(v=>Number.isFinite(v)&&v>=0))throw Error('invalid alignment options');
 if(items.some(i=>![i.w,i.h].every(v=>Number.isFinite(v)&&v>0)))throw Error('invalid box size');
 const horizontal=axis==='row',main=horizontal?'w':'h',cross=horizontal?'h':'w';
 const extent=Math.max(0,...items.map(i=>i[cross]));let cursor=padding;
 const boxes=items.map(i=>{const spare=extent-i[cross],offset=padding+(align==='center'?spare/2:align==='end'?spare:0);const b={...i,x:x+(horizontal?cursor:offset),y:y+(horizontal?offset:cursor)};cursor+=i[main]+gap;return b;});
 const length=items.length?cursor-gap+padding:2*padding;
 return {boxes,width:horizontal?length:extent+2*padding,height:horizontal?extent+2*padding:length};
}
