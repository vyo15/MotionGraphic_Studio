import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {runRegression} from '../tools/run-regression.mjs';
import {completionNextAction} from '../tools/list-videos.mjs';
function fixture(t,source){const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-regression-ui-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));const file=path.join(root,'fixture.test.mjs'),logFile=path.join(root,'startup.log');fs.writeFileSync(file,source);fs.writeFileSync(logFile,'previous startup gate\n');let text='';const output={isTTY:false,write:s=>{text+=s;}};return {root,tests:[file],logFile,output,heartbeatMs:20,text:()=>text,log:()=>fs.readFileSync(logFile,'utf8')};}
test('regression progress uses actual TAP summary, heartbeat, preserved full log and skip count',async t=>{const f=fixture(t,`import {test} from 'node:test'; test('slow actual',async()=>{await new Promise(r=>setTimeout(r,150)); console.log('fixture-detail')});test('skip actual',{skip:true},()=>{});`);const r=await runRegression(f);assert.equal(r.ok,true);assert.equal(r.summary.tests,2);assert.equal(r.summary.pass,1);assert.equal(r.summary.skipped,1);assert.match(f.text(),/Sedang proses/);assert.ok(f.text().split('Sedang proses').length>2);assert.match(f.text(),/2 test \| 1 pass \| 0 fail \| 1 skip/);assert.doesNotMatch(f.text(),/fixture-detail|TAP version/);assert.match(f.log(),/previous startup gate/);assert.match(f.log(),/fixture-detail/);assert.match(f.log(),/TAP version/);});
test('regression fail remains failure, names shown but stack only in full log',async t=>{const f=fixture(t,`import {test} from 'node:test'; test('broken actual',()=>{throw Error('fixture-stack-marker')});`);const r=await runRegression(f);assert.equal(r.ok,false);assert.equal(r.summary.fail,1);assert.match(f.text(),/\[FAILED\] broken actual/);assert.doesNotMatch(f.text(),/fixture-stack-marker|stack:/);assert.match(f.log(),/fixture-stack-marker/);assert.match(f.log(),/stack:/);});
test('verbose streams TAP and does not display heartbeat',async t=>{const f=fixture(t,`import {test} from 'node:test'; test('ok actual',()=>{});`);assert.equal((await runRegression({...f,verbose:true})).ok,true);assert.match(f.text(),/TAP version/);assert.doesNotMatch(f.text(),/Sedang proses/);});
test('completion guidance distinguishes review, final active, stale and unverified without modifying state',()=>{assert.match(completionNextAction('HQ REVIEW'),/FINAL ACC & ARSIPKAN/);assert.match(completionNextAction('COMPLETED'),/selesai produksi/);assert.match(completionNextAction('IN PROGRESS'),/bukan FINAL ACC/);assert.match(completionNextAction('RENDER OUTDATED'),/ulang/);assert.match(completionNextAction('UNVERIFIED'),/jangan hapus/);});

// Test the observable contract, not Node's version-specific TAP failureType/error fields.
// Abort is synchronous inside the test body, with the event listener installed before
// registration. No unresolved Promise, competing timers, or dependence on empty event loop.
test('interactive terminal replaces heartbeat line and cancellation cannot pass',async t=>{
 const f=fixture(t,`import {test} from 'node:test';
 const controller=new AbortController();
 controller.signal.addEventListener('abort',()=>{if(controller.signal.aborted)console.log('MG_FIXTURE_ABORT_OBSERVED');},{once:true});
 test('cancelled actual',{signal:controller.signal},()=>{controller.abort(new Error('MG_FIXTURE_ABORT_REASON'));});`);
 f.output.isTTY=true;
 const r=await runRegression({...f,testTimeoutMs:10000});
 assert.equal(r.ok,false);assert.equal(r.code,1);assert.equal(r.signal,null);
 assert.equal(r.summary.tests,1);assert.equal(r.summary.pass,0);assert.equal(r.summary.skipped,0);assert.equal(r.summary.todo,0);
 assert.ok(Number.isInteger(r.summary.fail)&&Number.isInteger(r.summary.cancelled));
 assert.equal(r.summary.fail+r.summary.cancelled,1);
 assert.deepEqual(r.failures,['cancelled actual']);
 assert.match(f.log(),/^# MG_FIXTURE_ABORT_OBSERVED\s*$/m);
 assert.match(f.log(),/^not ok 1 - cancelled actual\s*$/m);
 assert.match(f.text(),/\r/);assert.match(f.text(),/\[GAGAL\]/);
});

// Keep a real event-loop handle alive; require the actual timeout diagnostic, not a
// match against the fixture name, runner configuration, or log header.
test('bounded child timeout cannot pass and retains TAP diagnostics',async t=>{
 const f=fixture(t,`import {test} from 'node:test'; test('bounded pending actual',async t=>{const handle=setInterval(()=>{},20);t.after(()=>clearInterval(handle));await new Promise(()=>{});});`);
 const r=await runRegression({...f,testTimeoutMs:1500,concurrency:1});
 assert.equal(r.ok,false);assert.equal(r.code,1);assert.equal(r.signal,null);
 assert.ok(r.summary.fail+r.summary.cancelled>0);assert.equal(r.summary.pass,0);
 assert.match(f.text(),/1 worker.*timeout Node 1500ms/);assert.match(f.text(),/\[GAGAL\]/);
 assert.match(f.log(),/test timed out after 1500ms/i);
 assert.match(f.log(),/^not ok \d+ - /m);
});

// An empty or completely skipped run does not establish regression readiness.
test('all skipped suite cannot establish regression PASS',async t=>{
 const f=fixture(t,`import {test} from 'node:test'; test('skipped actual',{skip:true},()=>{});`);
 const r=await runRegression(f);assert.equal(r.code,0);assert.equal(r.summary.tests,1);
 assert.equal(r.summary.pass,0);assert.equal(r.summary.skipped,1);assert.equal(r.ok,false);
 assert.match(f.text(),/\[GAGAL\]/);assert.match(f.text(),/Tidak ada test PASS/);
});

test('missing test file remains failure without a complete successful TAP run',async t=>{
 const f=fixture(t,`import {test} from 'node:test'; test('never runs',()=>{});`);
 fs.unlinkSync(f.tests[0]);const r=await runRegression(f);
 assert.equal(r.ok,false);assert.notEqual(r.code,0);assert.match(f.text(),/\[GAGAL\]/);
 assert.match(f.log(),/fixture\.test\.mjs/);
});

// Aggregate file results without confusing an entirely skipped file with a failed suite.
test('multiple files show actual active names, aggregate counts and preserve separate TAP evidence',async t=>{
 const f=fixture(t,`import {test} from 'node:test';test('first actual',async()=>{await new Promise(r=>setTimeout(r,150));});`);
 const second=path.join(f.root,'second.test.mjs');fs.writeFileSync(second,`import {test} from 'node:test';test('second skipped',{skip:true},()=>{});`);
 const r=await runRegression({...f,tests:[...f.tests,second],concurrency:2});
 assert.equal(r.ok,true);assert.equal(r.summary.tests,2);assert.equal(r.summary.pass,1);assert.equal(r.summary.skipped,1);
 assert.equal(r.files['fixture.test.mjs'].summary.pass,1);assert.equal(r.files['second.test.mjs'].summary.skipped,1);
 assert.match(f.text(),/fixture\.test\.mjs/);assert.match(f.text(),/second\.test\.mjs/);assert.match(f.log(),/=== File fixture\.test\.mjs ===/);assert.match(f.log(),/=== File second\.test\.mjs ===/);
});
