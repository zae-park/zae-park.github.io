export const theme={ink:'#23394b',muted:'#526779',blue:'#b9d8e9',green:'#b9e1d3',orange:'#f3d09b',line:'#587487'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export class Figure {
 constructor(w,h){this.w=w;this.h=h;this.parts=[];}
 add(s){this.parts.push(s);}
 text(x,y,s,{size=16,anchor='middle',weight=400}={}){this.add('<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'" fill="'+theme.ink+'">'+esc(s)+'</text>');}
 rect(x,y,w,h,fill=theme.blue){this.add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+fill+'" stroke="'+theme.line+'"/>');return {x,y,w,h};}
 path(d,arrow=false){this.add('<path d="'+d+'" fill="none" stroke="'+theme.line+'" stroke-width="1.7" stroke-linejoin="round"'+(arrow?' marker-end="url(#arrow)"':'')+'/>');}
 connect(a,b){this.path('M'+(a.x+a.w)+' '+(a.y+a.h/2)+' H'+(b.x-2),true);}
 tensor(x,y,w,h,depth){for(let i=depth-1;i>=0;i--)this.rect(x+i*4,y-i*4,w,h);return {x,y:y-(depth-1)*4,w:w+(depth-1)*4,h:h+(depth-1)*4};}
 matrix(x,y,rows,cols,cell,selected=[]){for(let i=0;i<rows*cols;i++)this.rect(x+i%cols*cell,y+Math.floor(i/cols)*cell,cell-1,cell-1,selected.includes(i)?theme.orange:theme.blue);}
 svg(){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+this.w+' '+this.h+'" font-family="Arial, Noto Sans, sans-serif"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="'+theme.line+'"/></marker></defs><rect width="100%" height="100%" fill="#fff"/>'+this.parts.join('')+'</svg>\n';}
}
