// Rectilinear visibility graph; obstacles are expanded by clearance.
export function route(start,end,obstacles=[],clearance=6){
 const boxes=obstacles.map(b=>({x:b.x-clearance,y:b.y-clearance,r:b.x+b.w+clearance,b:b.y+b.h+clearance}));
 const inside=([x,y])=>boxes.some(b=>x>b.x&&x<b.r&&y>b.y&&y<b.b);
 const clear=([x,y],[u,v])=>!boxes.some(b=>x===u?x>b.x&&x<b.r&&Math.max(y,v)>b.y&&Math.min(y,v)<b.b:y===v&&y>b.y&&y<b.b&&Math.max(x,u)>b.x&&Math.min(x,u)<b.r);
 const xs=[...new Set([start[0],end[0],...boxes.flatMap(b=>[b.x,b.r])])],ys=[...new Set([start[1],end[1],...boxes.flatMap(b=>[b.y,b.b])])];
 const points=xs.flatMap(x=>ys.map(y=>[x,y])).filter(p=>!inside(p));const key=p=>p.join(',');const source=key(start),target=key(end),dist=new Map([[source,0]]),prev=new Map(),todo=new Set(points.map(key)),byKey=new Map(points.map(p=>[key(p),p]));
 while(todo.size){let k=[...todo].reduce((a,b)=>(dist.get(a)??Infinity)<=(dist.get(b)??Infinity)?a:b);if(!dist.has(k))break;todo.delete(k);if(k===target){const path=[];while(k){path.unshift(byKey.get(k));k=prev.get(k);}return path;}const a=byKey.get(k);for(const n of todo){const b=byKey.get(n);if(a[0]!==b[0]&&a[1]!==b[1]||!clear(a,b))continue;const d=dist.get(k)+Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);if(d<(dist.get(n)??Infinity)){dist.set(n,d);prev.set(n,k);}}}throw Error('No obstacle-free route');
}
export const pathData=points=>points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
