import test from 'node:test';import assert from 'node:assert/strict';import {port,layoutRow,orthogonal,seShapes,Scene} from './scene.mjs';
test('ports and row spacing',()=>{const [a,b]=layoutRow([{w:20,h:10},{w:30,h:10}],{x:0,y:0,gap:10});assert.deepEqual(port(a,'right'),[20,5]);assert.equal(b.x,30);assert.equal(orthogonal(a,b),'M20 5 L30 5');});
test('SE dimensions',()=>{assert.deepEqual(seShapes([2,64,56,56],8),[[2,64,56,56],[2,64,1,1],[2,8,1,1],[2,64,1,1],[2,64,56,56]]);assert.throws(()=>seShapes([2,4,8],8));});
test('reject dangling edges',()=>{const s=new Scene(100,100);s.node('a',{x:0,y:0,w:10,h:10});assert.throws(()=>s.edge('a','b'));});

test('vertical ports and one-shot rendering',()=>{const a={x:0,y:0,w:20,h:10},b={x:20,y:30,w:20,h:10};assert.equal(orthogonal(a,b,'bottom','top'),'M10 10 V20 H30 V30');const s=new Scene(100,100);s.node('a',a);s.node('b',b);s.edge('a','b','bottom','top');s.render();assert.throws(()=>s.render());});

import {layoutLabels,layoutColumn} from './layout.mjs';
const mockMeasure=(label,size)=>({width:label.length*size/2,height:size});
test('row wraps without overlapping',()=>{const b=layoutLabels([{label:'1234567890'},{label:'abcdefghij'}],mockMeasure,{maxWidth:150});assert.ok(b[1].y>=b[0].y+b[0].h);});
test('column fits longest label and keeps gap',()=>{const b=layoutColumn([{label:'a'},{label:'longer label'}],mockMeasure);assert.equal(b[0].w,b[1].w);assert.ok(b[1].y>b[0].y+b[0].h);assert.ok(b[0].w>=96);});
test('reject oversized row label',()=>assert.throws(()=>layoutLabels([{label:'x'.repeat(100)}],mockMeasure,{maxWidth:150})));

import {route} from './routing.mjs';
test('obstacle route detours around rectangle',()=>{const p=route([0,10],[100,10],[{x:40,y:0,w:20,h:20}]);assert.deepEqual(p[0],[0,10]);assert.deepEqual(p.at(-1),[100,10]);assert.ok(p.some(([,y])=>y<=-6||y>=26));});

import {directedRoute} from './scene.mjs';
test('directed route respects port normals',()=>{const p=directedRoute({x:10,y:10,w:20,h:20},{x:60,y:50,w:20,h:20},'right','top');assert.deepEqual(p[0],[30,20]);assert.deepEqual(p[1],[38,20]);assert.deepEqual(p.at(-2),[70,42]);assert.deepEqual(p.at(-1),[70,50]);});

import {convWeights,convOutput,residualStages,correlate2d} from './semantic.mjs';
import {wrapLabel,stack} from './compose.mjs';
test('convolution parameter counts and geometry',()=>{assert.equal(convWeights(4,8,[3]),96);assert.equal(convWeights(4,8,[3,3]),288);assert.equal(convOutput(224,7,2,3),112);assert.throws(()=>convWeights(3,8,[3],2));});
test('residual stage shapes',()=>assert.deepEqual(residualStages({expansion:4}),[[64,56,56],[256,56,56],[512,28,28],[1024,14,14],[2048,7,7]]));
test('valid cross correlation example',()=>assert.deepEqual(correlate2d([[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]],[[1,1,1],[1,1,1],[1,1,1]]),[[54,63],[90,99]]));
test('wrap and auto sized stack',()=>{const l=wrapLabel('alpha beta gamma',mockMeasure,{size:10,maxWidth:30});assert.deepEqual(l.lines,['alpha','beta','gamma']);const s=stack([{w:20,h:10},{w:40,h:20}],{gap:5,padding:10});assert.equal(s.width,60);assert.equal(s.height,55);assert.equal(s.boxes[1].y,25);});

import {Figure} from './core.mjs';
import {numericMatrix,seriesPoints,convolutionExample,neighborhood} from './renderers.mjs';
import {layeredLayout} from './graph-layout.mjs';
test('numeric matrix renderer uses values and bounds',()=>{const f=new Figure(100,100);assert.deepEqual(numericMatrix(f,[[1,2],[3,4]],{cell:32}),{x:0,y:0,w:64,h:64});assert.match(f.svg(),/>4<\/text>/);assert.throws(()=>numericMatrix(f,[[1],[2,3]]));});
test('signal scale and constant domain',()=>{assert.deepEqual(seriesPoints([0,10],{w:100,h:50}),[[0,50],[100,0]]);assert.deepEqual(seriesPoints([2,2],{w:100,h:50}),[[0,25],[100,25]]);});
test('convolution renderer data is computed',()=>assert.deepEqual(convolutionExample([[1,2],[3,4]],[[1,1],[1,1]]).output,[[10]]));
test('neighborhood geometry',()=>{const f=new Figure(100,100);assert.equal(neighborhood(f,{x:0,y:0,rows:3,cols:3,cell:20,kernelRows:1,kernelCols:1}).w,60);assert.throws(()=>neighborhood(f,{x:0,y:0,rows:1,cols:1,cell:20,kernelRows:2,kernelCols:2}));});
test('layered DAG layout and cycle rejection',()=>{const nodes=['a','b','c','d'].map(id=>({id,w:40,h:20}));const l=layeredLayout(nodes,[['a','b'],['a','c'],['b','d'],['c','d']]);const b=l.boxes.find(n=>n.id==='b'),c=l.boxes.find(n=>n.id==='c');assert.equal(b.x,c.x);assert.ok(c.y>=b.y+b.h);assert.throws(()=>layeredLayout(nodes,[['a','b'],['b','a']]));});

import {scientificPlot,equationFraction} from './renderers.mjs';
test('scientific plot labels and ticks',()=>{const f=new Figure(480,300);scientificPlot(f,[0,1,2],{xLabel:'Time (s)',yLabel:'Amplitude'});assert.match(f.svg(),/Time \(s\)/);assert.match(f.svg(),/Amplitude/);});
test('fraction renderer',()=>{const f=new Figure(480,300);assert.equal(equationFraction(f,{x:20,y:20,numerator:'a',denominator:'b'}).w,160);assert.match(f.svg(),/>b<\/text>/);});

import {equationMarkup} from './equation.mjs';
test('strict equation rendering',()=>{assert.match(equationMarkup(String.raw`\frac{a}{b}`),/katex/);assert.throws(()=>equationMarkup(String.raw`\notARealCommand{x}`));});

import {tensorGeometry,featureMap,channelVector} from './architecture.mjs';
test('feature geometry reflects spatial extent and channel depth',()=>{assert.ok(tensorGeometry([64,56,56]).w>tensorGeometry([64,7,7]).w);assert.ok(tensorGeometry([64,56,56]).depth<=tensorGeometry([512,56,56]).depth);assert.throws(()=>tensorGeometry([0,1,1]));const f=new Figure(480,480);assert.ok(featureMap(f,[64,56,56],{x:20,y:30}).w>52);assert.throws(()=>channelVector(f,[1.1],{x:0,y:0}));});

import {registeredFigures} from './projects.mjs';
test('registry supports unrelated projects and rejects duplicates',()=>{const p={id:'demo',figures:[{id:'state',article:'intro',kind:'state'}]};assert.equal(registeredFigures([p])[0].output,'source/diagrams/demo/state.svg');assert.throws(()=>registeredFigures([p,p]));});

import {alignBoxes} from './layout.mjs';
test('shared alignment handles mixed sizes',()=>{const r=alignBoxes([{w:20,h:10},{w:30,h:30}],{gap:10,padding:5});assert.deepEqual(r.boxes.map(b=>[b.x,b.y]),[[5,15],[35,5]]);assert.equal(r.width,70);assert.equal(r.height,40);assert.throws(()=>alignBoxes([{w:0,h:1}]));});
