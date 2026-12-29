import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
const upstream=process.argv[2];
if(!upstream||!existsSync(resolve(upstream,'.git'))) throw Error('Usage: node tools/figures/session.mjs /path/to/upstream-checkout');
function run(cmd,args,env={}){const r=spawnSync(cmd,args,{stdio:'inherit',env:{...process.env,...env}});if(r.error)throw r.error;if(r.status!==0)throw Error(cmd+' failed: '+r.status);}
run('node',['--test','tools/figures/core.test.mjs']);
run(process.env.PYTHON||'python',['tools/figures/runtime-check.py',resolve(upstream)]);
run('node',['tools/figures/runtime-compare.mjs']);
run('node',['tools/figures/engine.mjs']);
run('node',['tools/figures/validate.mjs']);
console.log('Generated assets require direct visual acceptance before publication.');
