import {Figure,theme} from './core.mjs';
export function port(n,side){const {x,y,w,h}=n;switch(side){case 'left':return [x,y+h/2];case 'right':return [x+w,y+h/2];case 'top':return [x+w/2,y];case 'bottom':return [x+w/2,y+h];default:throw Error('unknown port '+side);}}
export function layoutRow(nodes,{x=20,y=60,gap=28}={}){let cursor=x;return nodes.map(n=>{const v={...n,x:cursor,y};cursor+=n.w+gap;return v;});}
export function orthogonal(a,b,from='right',to='left'){const [x,y]=port(a,from),[u,v]=port(b,to);if(y===v||x===u)return 'M'+x+' '+y+' L'+u+' '+v;const mid=(x+u)/2;return 'M'+x+' '+y+' H'+mid+' V'+v+' H'+u;}
export function seShapes(shape,reduction){if(shape.length<3||!shape.every(v=>Number.isInteger(v)&&v>0)||!Number.isInteger(reduction)||reduction<1||shape[1]<reduction)throw Error('invalid SE shape');const [n,c,...spatial]=shape,tail=spatial.map(()=>1);return [shape,[n,c,...tail],[n,Math.floor(c/reduction),...tail],[n,c,...tail],shape];}
export class Scene {
 constructor(w,h){this.figure=new Figure(w,h);this.nodes=new Map();this.edges=[];}
 node(id,box){if(this.nodes.has(id)||!['x','y','w','h'].every(k=>Number.isFinite(box[k]))||box.w<=0||box.h<=0)throw Error('invalid node '+id);this.nodes.set(id,box);return box;}
 edge(a,b,from='right',to='left'){if(!this.nodes.has(a)||!this.nodes.has(b))throw Error('unknown edge endpoint');this.edges.push({a,b,from,to});}
 render(){for(const e of this.edges)this.figure.path(orthogonal(this.nodes.get(e.a),this.nodes.get(e.b),e.from,e.to),true);return this.figure;}
}
