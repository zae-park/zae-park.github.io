export default function publicAssets({base='/'}={}) {
return tree=>{function visit(node){if(node.type==='element'){for(const key of ['src','href','poster']){const v=node.properties?.[key];if(typeof v==='string'&&/^\/(?:resource|img|image|diagrams)\//.test(v))node.properties[key]=base.replace(/\/$/,'')+v;}
if(node.tagName==='table'){const images=[];function scan(n){if(n.tagName==='img')images.push(n);for(const child of n.children??[])scan(child);}scan(node);if(images.length===2&&images.every(n=>/\.png$/.test(n.properties?.src??''))){node.properties??={};node.properties.className=[...(node.properties.className??[]),'figure-pair-table'];}}}for(const child of node.children??[])visit(child)}visit(tree);
function group(node){
  if(!node.children)return;
  const out=[];
  for(let i=0;i<node.children.length;i++){
    const c=node.children[i];
    let j=i+1;
    while(j<node.children.length&&node.children[j].type==='text'&&!node.children[j].value.trim())j++;
    const next=node.children[j];
    const significant=n=>(n?.children??[]).filter(x=>x.type!=='text'||x.value.trim());
    const only=significant(c);
    const img=only.length===1&&(only[0].tagName==='img'?only[0]:only[0].tagName==='a'&&significant(only[0]).length===1&&significant(only[0])[0].tagName==='img'?significant(only[0])[0]:null);
    const cap=significant(next);
    const caption=next?.tagName==='p'&&cap[0]?.tagName==='strong'&&cap.slice(1).some(x=>x.type==='text'&&/^\s*[—–]/.test(x.value));
    if(c.tagName==='p'&&img&&/\/diagrams\//.test(img.properties?.src??'')&&caption){
      if(only[0]===img){
        only[0]={type:'element',tagName:'a',properties:{href:img.properties.src,
          target:'_blank',rel:['noopener'],ariaLabel:(img.properties.alt||'그림')+' 확대 보기'},children:[img]};
      }
      out.push({type:'element',tagName:'figure',properties:{className:['article-figure']},children:[...only,{type:'element',tagName:'figcaption',properties:{},children:next.children}]});i=j;continue;
    }
    group(c);out.push(c);
  }
  node.children=out;
}
group(tree);
}}
