import test from 'node:test';import assert from 'node:assert/strict';import {port,layoutRow,orthogonal,seShapes,Scene} from './scene.mjs';
test('ports and row spacing',()=>{const [a,b]=layoutRow([{w:20,h:10},{w:30,h:10}],{x:0,y:0,gap:10});assert.deepEqual(port(a,'right'),[20,5]);assert.equal(b.x,30);assert.equal(orthogonal(a,b),'M20 5 L30 5');});
test('SE dimensions',()=>{assert.deepEqual(seShapes([2,64,56,56],8),[[2,64,56,56],[2,64,1,1],[2,8,1,1],[2,64,1,1],[2,64,56,56]]);assert.throws(()=>seShapes([2,4,8],8));});
test('reject dangling edges',()=>{const s=new Scene(100,100);s.node('a',{x:0,y:0,w:10,h:10});assert.throws(()=>s.edge('a','b'));});
