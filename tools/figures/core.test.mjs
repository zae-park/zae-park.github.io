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
