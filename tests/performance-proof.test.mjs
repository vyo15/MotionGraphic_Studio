import test from 'node:test';import assert from 'node:assert/strict';import {buildSync} from 'esbuild';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
import {parsePerformanceProof} from '../tools/performance-proof.mjs';import {inspectCreativePreflight} from '../tools/qa-motion-plan.mjs';
const source=buildSync({entryPoints:[fileURLToPath(new URL('../templates/production-toolkit/src/pov/performance-beat.ts',import.meta.url))],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text;const m={exports:{}};new Function('require','module','exports',source)(createRequire(import.meta.url),m,m.exports);
const {compilePerformance,performanceAtFrame}=m.exports;
test('performance keyframes are authored, deterministic, phase ordered; gaze precedes body and hold stays still',()=>{
 const p=compilePerformance([{frame:0,pose:{gazeX:0},ease:'hold'},{frame:12,pose:{gazeX:.5}},{frame:20,pose:{bodyLean:8,handIntent:.6},ease:'hold'},{frame:42,pose:{bodyLean:0,handIntent:0,gazeY:.6}},{frame:60,pose:{cameraPitch:3}}]);
 assert.equal(performanceAtFrame(p,8).gazeX,0);assert.equal(performanceAtFrame(p,12).gazeX,.5);assert.equal(performanceAtFrame(p,12).bodyLean,0);assert.equal(performanceAtFrame(p,20).bodyLean,8);assert.equal(performanceAtFrame(p,39).handIntent,.6);assert.equal(performanceAtFrame(p,42).handIntent,0);assert.equal(performanceAtFrame(p,60).cameraPitch,3);
 assert.deepEqual(performanceAtFrame(p,18),performanceAtFrame(p,18));const z=performanceAtFrame(p,20);z.bodyLean=0;assert.equal(performanceAtFrame(p,20).bodyLean,8);
 assert.throws(()=>compilePerformance([{frame:0,pose:{}},{frame:0,pose:{}}]),/ordered/);assert.throws(()=>compilePerformance([{frame:0,pose:{}},{frame:8,pose:{gazeX:NaN}}]),/Invalid/);assert.throws(()=>compilePerformance([{frame:0,pose:{}},{frame:8,pose:{cameraPitch:88}}]),/Invalid/);
});
const actor={actor:'mama',frames:[0,30,60,89]};
const line='dialogue | mama | f0/f30/f60/f89 | provisional | wants to answer but another family member speaks | gaze turns before shoulder settles and hands stop | listener glances once then stays quietly seated | narrator viewpoint lowers a little after interruption | uncertainty belongs to narrator; do not assert motive';
test('performance proof distinguishes grounded intention, focal actor/POV, reaction, body and subtext, prevents placeholder or missing phase',()=>{
 const opts={required:true,actors:[actor],proofFrames:actor.frames};assert.equal(parsePerformanceProof({'Performance beat':line},opts).ok,true);assert.equal(parsePerformanceProof({},opts).ok,false);
 for(const v of [line.replace('mama','uncle'),line.replace('f60','f61'),line.replace('/f60',''),line.replace('provisional','verified'),line.replace('uncertainty belongs to narrator; do not assert motive','TBD')])assert.equal(parsePerformanceProof({'Performance beat':v},opts).ok,false);
 assert.equal(parsePerformanceProof({'Performance absent':'insert letter with no actor or narrator movement'},opts).ok,false);
 assert.equal(parsePerformanceProof({'Performance beat':line.replace('mama','pov')},{...opts,actors:[]}).ok,true);
 assert.equal(parsePerformanceProof({'Performance absent':'quiet exterior skyline before the logo, no actor'},{required:true,actors:[]}).ok,true);
 assert.equal(parsePerformanceProof({},{}).ok,true);
});
