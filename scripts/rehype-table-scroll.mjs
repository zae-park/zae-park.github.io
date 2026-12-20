// Keep data tables scrollable; convert screenshot comparisons to responsive figures.
export default function tableScroll(){
  return tree=>{
    const el=(tagName,properties={},children=[])=>({type:'element',tagName,properties,children});
    const rows=node=>(node.children??[]).flatMap(c=>c.tagName==='tr'?[c]:['thead','tbody','tfoot'].includes(c.tagName)?rows(c):[]);
    const cells=row=>(row?.children??[]).filter(c=>['th','td'].includes(c.tagName));
    const hasImage=node=>node?.tagName==='img'||(node?.children??[]).some(hasImage);
    function walk(node){
      if(!Array.isArray(node.children))return;
      node.children=node.children.map(child=>{
        if(child.type==='element'&&child.tagName==='table'){
          const rs=rows(child), headings=cells(rs[0]), images=cells(rs[1]), captions=cells(rs[2]);
          if(child.properties?.className?.includes('figure-pair-table')&&rs.length===3&&headings.length===2&&images.length===2&&captions.length===2&&images.every(hasImage)){
            return el('div',{className:['figure-pair']},images.map((cell,i)=>el('figure',{className:['paired-screenshot']},[
              el('div',{className:['paired-screenshot-title']},headings[i].children),
              ...cell.children,
              el('figcaption',{},captions[i].children)
            ])));
          }
          return el('div',{className:['table-scroll'],tabIndex:0,role:'region',ariaLabel:'표 (가로로 스크롤할 수 있습니다)'},[child]);
        }
        walk(child);return child;
      });
    }
    walk(tree);
  };
}
