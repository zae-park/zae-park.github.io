// Project adapters declare outputs; shared orchestration does not infer a visual grammar.
export const projects=[{id:'zae-engine',generator:'tools/figures/engine.mjs',figures:[
 {id:'builder',article:'model-builder',kind:'architecture'},
 {id:'residual',article:'model-builder',kind:'architecture'},
 {id:'correlation',article:'dimension-converter',kind:'numeric-operation'},
 {id:'attention',article:'model-builder',kind:'tensor-operation'},
 {id:'dimension',article:'dimension-converter',kind:'numeric-neighborhood'},
 {id:'trainer',article:'trainer-addons',kind:'execution-flow'},
 {id:'addons',article:'trainer-addons',kind:'inheritance'}
]}];
export function registeredFigures(registry=projects){
 const seen=new Set();
 return registry.flatMap(p=>p.figures.map(f=>{
  if(!/^[a-z0-9-]+$/.test(p.id)||!/^[a-z0-9-]+$/.test(f.id)||!/^[a-z0-9-]+$/.test(f.article))throw Error('invalid figure registration');
  const key=p.id+'/'+f.id;if(seen.has(key))throw Error('duplicate '+key);seen.add(key);
  return {...f,project:p.id,key,output:'source/diagrams/'+key+'.svg',slug:p.id+'-'+f.article};
 }));
}
