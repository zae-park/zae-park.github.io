// Project adapters declare outputs; shared orchestration does not infer a visual grammar.
export const projects=[{id:'zae-engine',generator:'experiments/engine-series/integration/series.mjs',figures:[
 {id:'branches',article:'preprocessing',kind:'flow'},
 {id:'ecg',article:'preprocessing',kind:'signal'},
 {id:'batch',article:'preprocessing',kind:'batch'},
 {id:'stages',article:'model-builder',kind:'architecture'},
 {id:'blocks',article:'model-builder',kind:'architecture'},
 {id:'injection',article:'model-builder',kind:'module-tree'},
 {id:'encoder',article:'autoencoder',kind:'module-tree'},
 {id:'skip',article:'autoencoder',kind:'architecture'},
 {id:'latent',article:'autoencoder',kind:'latent'},
 {id:'se-tree',article:'dimension-converter',kind:'module-tree'},
 {id:'gates',article:'dimension-converter',kind:'tensor-operation'},
 {id:'mean',article:'dimension-converter',kind:'matrix'},
 {id:'transfer',article:'dimension-converter',kind:'architecture'},
 {id:'trainer-hierarchy',article:'trainer',kind:'execution-flow'},
 {id:'trainer',article:'trainer',kind:'execution-flow'},
 {id:'addons',article:'trainer-addons',kind:'inheritance'},
 {id:'precision-mixer',article:'trainer-addons',kind:'execution-flow'},
 {id:'schedule',article:'trainer-addons',kind:'concept'},
 {id:'accuracy',article:'bijective-metrics',kind:'interval'},
 {id:'giou',article:'bijective-metrics',kind:'interval'},
 {id:'matching',article:'bijective-metrics',kind:'graph'},
 {id:'detection',article:'bijective-metrics',kind:'metrics'}
]},{id:'zae-vis-phase5',generator:'tools/figures/zae-vis-phase5/generate.mjs',figures:[
 {id:'memo-vs-task-r1-v21',article:'handoff',kind:'comparison'},
 {id:'ownership-timeline-r1-v21',article:'handoff',kind:'timeline'},
 {id:'receipt-recovery-r1-v21',article:'handoff',kind:'decision'},
 {id:'phase5-file-continuity-r1',article:'handoff',kind:'comparison'}
]},{id:'inductive-bias',generator:'tools/figures/inductive-bias/generate.mjs',figures:[
 {id:'fit',article:'introduction',kind:'plot'},
 {id:'space',article:'introduction',kind:'comparison'},
 {id:'weights',article:'introduction',kind:'graph'},
 {id:'shift',article:'introduction',kind:'signal'},
 {id:'margin',article:'introduction',kind:'plot'},
 {id:'plan',article:'introduction',kind:'comparison'}
]}];
export function registeredFigures(registry=projects){
 const seen=new Set();
 return registry.flatMap(p=>p.figures.map(f=>{
  if(!/^[a-z0-9-]+$/.test(p.id)||!/^[a-z0-9-]+$/.test(f.id)||!/^[a-z0-9-]+$/.test(f.article))throw Error('invalid figure registration');
  const key=p.id+'/'+f.id;if(seen.has(key))throw Error('duplicate '+key);seen.add(key);
  return {...f,project:p.id,key,output:'source/diagrams/'+key+'.svg',slug:p.id+'-'+f.article};
 }));
}
