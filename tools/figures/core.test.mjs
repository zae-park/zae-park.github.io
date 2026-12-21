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
