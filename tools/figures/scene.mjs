import {alignBoxes} from './layout.mjs';
import {route,pathData} from './routing.mjs';
import {Figure,theme} from './core.mjs';
export function port(n,side){const {x,y,w,h}=n;switch(side){case 'left':return [x,y+h/2];case 'right':return [x+w,y+h/2];case 'top':return [x+w/2,y];case 'bottom':return [x+w/2,y+h];default:throw Error('unknown port '+side);}}
export function layoutRow(nodes,{x=20,y=60,gap=28,align='start'}={}){return alignBoxes(nodes,{gap,align}).boxes.map(b=>({...b,x:b.x+x,y:b.y+y}));}
export function orthogonal(a,b,from='right',to='left'){const [x,y]=port(a,from),[u,v]=port(b,to);if(y===v||x===u)return 'M'+x+' '+y+' L'+u+' '+v;if(['top','bottom'].includes(from)&&['top','bottom'].includes(to)){const mid=(y+v)/2;return 'M'+x+' '+y+' V'+mid+' H'+u+' V'+v;}const mid=(x+u)/2;return 'M'+x+' '+y+' H'+mid+' V'+v+' H'+u;}
export function seShapes(shape,reduction){if(shape.length<3||!shape.every(v=>Number.isInteger(v)&&v>0)||!Number.isInteger(reduction)||reduction<1||shape[1]<reduction)throw Error('invalid SE shape');const [n,c,...spatial]=shape,tail=spatial.map(()=>1);return [shape,[n,c,...tail],[n,Math.floor(c/reduction),...tail],[n,c,...tail],shape];}
const normals={left:[-1,0],right:[1,0],top:[0,-1],bottom:[0,1]};
export function directedRoute(a,b,from,to,obstacles=[]){const start=port(a,from),end=port(b,to),offset=(p,s)=>p.map((v,i)=>v+normals[s][i]*8);return [start,...route(offset(start,from),offset(end,to),[a,b,...obstacles],4),end];}
export class Scene {
 constructor(w,h){this.figure=new Figure(w,h);this.nodes=new Map();this.edges=[];this.obstacles=[];this.rendered=false;}
 node(id,box){if(this.nodes.has(id)||!['x','y','w','h'].every(k=>Number.isFinite(box[k]))||box.w<=0||box.h<=0)throw Error('invalid node '+id);this.nodes.set(id,box);return box;}
 obstacle(box){this.obstacles.push(box);}
 edge(a,b,from='right',to='left'){if(!this.nodes.has(a)||!this.nodes.has(b))throw Error('unknown edge endpoint');this.edges.push({a,b,from,to});}
 render(){if(this.rendered)throw Error('scene already rendered');this.rendered=true;for(const e of this.edges)this.figure.path(pathData(directedRoute(this.nodes.get(e.a),this.nodes.get(e.b),e.from,e.to,[...this.obstacles,...[...this.nodes].filter(([id])=>id!==e.a&&id!==e.b).map(([,box])=>box)])),true);return this.figure;}
}
