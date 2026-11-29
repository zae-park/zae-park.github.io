// Keep wide tables horizontally scrollable while centering their natural width.
export default function tableScroll(){
  return tree=>{
    function walk(node){
      if(!Array.isArray(node.children))return;
      node.children=node.children.map(child=>{
        if(child.type==='element'&&child.tagName==='table'){
          return {type:'element',tagName:'div',properties:{className:['table-scroll'],tabIndex:0,role:'region',ariaLabel:'표 (가로로 스크롤할 수 있습니다)'},children:[child]};
        }
        walk(child);return child;
      });
    }
    walk(tree);
  };
}
