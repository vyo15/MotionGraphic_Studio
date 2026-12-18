import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {runtimeHashMemo,readHint,writeHint,treeIdentity,provisionWithHint,sha256,EDITING_CACHE_AGE} from '../tools/startup-runtime-cache.mjs';
import {fingerprintStartup,runStartupRegression} from '../tools/startup-qa.mjs';
import {regressionWorkers,runRegression} from '../tools/run-regression.mjs';
import {latestStartupProfile,createPreparationHeartbeat} from '../tools/studio-preflight.mjs';
function fixture(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-startup-v2-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));const put=(p,b)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);return f;};return {root,put};}
const hash=f=>sha256(fs.readFileSync(f));
test('runtime memo rehashes changed bytes with restored mtime and replaced files',t=>{const f=fixture(t),file=f.put('runtime/a','aa');const a=runtimeHashMemo({},hash);assert.equal(a.hash(file),hash(file));const b=runtimeHashMemo(a.entries,hash);assert.equal(b.hash(file),hash(file));assert.equal(b.stats().hits,1);const old=fs.statSync(file);fs.writeFileSync(file,'bb');fs.utimesSync(file,old.atime,old.mtime);assert.equal(b.hash(file),hash(file));assert.equal(b.stats().misses,1);fs.unlinkSync(file);f.put('runtime/a','cc');assert.equal(b.hash(file),hash(file));assert.equal(b.stats().misses,2);});
test('corrupt, expired and future hints do not become readiness evidence',t=>{const f=fixture(t),file=path.join(f.root,'hint.json'),now=Date.now();writeHint(file,{signature:'a'},now);assert.equal(readHint(file,{now}).data.signature,'a');assert.equal(readHint(file,{now:now+EDITING_CACHE_AGE}),null);assert.equal(readHint(file,{now:now-1}),null);const r=JSON.parse(fs.readFileSync(file));r.data.signature='b';fs.writeFileSync(file,JSON.stringify(r));assert.equal(readHint(file),null);});
test('provisioning only reuses unchanged trees and failure invalidates readiness',async t=>{
 const f=fixture(t),runtime=f.put('runtime/model','abc'),file=path.join(f.root,'hints','a.json');
 // Keep the same byte length, but make the metadata change explicit even on coarse clocks.
 const start=1700000000;
 fs.utimesSync(runtime,start,start);
 let runs=0;
 const opt={file,signature:()=>treeIdentity([runtime]),action:()=>{runs++;}};
 const first=await provisionWithHint(opt);
 assert.equal(first.reused,false);
 assert.equal((await provisionWithHint(opt)).reused,true);
 assert.equal(runs,1);

 f.put('runtime/model','xyz');
 fs.utimesSync(runtime,start,start+10);
 assert.notEqual(opt.signature(),first.signature,'modified model must invalidate the cached signature');
 await assert.rejects(provisionWithHint({...opt,action:()=>{throw Error('bad runtime');}}),/bad runtime/);
 assert.equal(readHint(file),null);
 assert.equal((await provisionWithHint(opt)).reused,false);
 fs.unlinkSync(runtime);
 assert.equal((await provisionWithHint(opt)).reused,false);
 assert.equal(readHint(file),null);
});
test('memo only affects runtime; strict source hashes remain active',t=>{const f=fixture(t);f.put('package-lock.json','{}');f.put('node_modules/demo/index.js','a');const p=f.put('projects/x/src/a.ts','a');const a=runtimeHashMemo({},hash),before=fingerprintStartup(f.root,{env:{},runtimeMemo:a}),b=runtimeHashMemo(a.entries,hash);const st=fs.statSync(p);fs.writeFileSync(p,'b');fs.utimesSync(p,st.atime,st.mtime);const after=fingerprintStartup(f.root,{env:{},runtimeMemo:b});assert.equal(before.runtime,after.runtime);assert.notEqual(before.project,after.project);assert.ok(b.stats().hits>=1);});
test('real regression receipt uses bound runtime index and rechecks damaged index and changed runtime',async t=>{const f=fixture(t),root=path.join(f.root,'master');f.put('master/package-lock.json','{}');const dep=f.put('master/node_modules/demo/index.js','a');f.put('master/tests/fixture.test.mjs',"import {test} from 'node:test';test('ok',()=>{});");const store=path.join(f.root,'store'),sessionLog=f.put('session.log','');const options={root,store,sessionLog,environmentReady:true,notify:()=>{}};assert.equal((await runStartupRegression(options)).plan.mode,'FULL');assert.equal((await runStartupRegression(options)).plan.mode,'REUSE');const receipt=JSON.parse(fs.readFileSync(path.join(store,'receipt.json')));assert.match(receipt.runtimeIndexSha256,/^[a-f0-9]{64}$/);fs.writeFileSync(path.join(store,'runtime-hashes.json'),'bad');assert.equal((await runStartupRegression(options)).plan.mode,'REUSE');fs.writeFileSync(dep,'b');assert.equal((await runStartupRegression(options)).plan.mode,'FULL');assert.match(fs.readFileSync(sessionLog,'utf8'),/Runtime hashes:/);});
test('worker bounds, low-memory fallback and compact log evidence',async t=>{assert.equal(regressionWorkers({platform:'win32',cpus:16,memory:8*1024**3}),2);assert.equal(regressionWorkers({platform:'linux',cpus:8,memory:512*1024**2}),1);const f=fixture(t),file=f.put('tests/a.test.mjs',"import {test} from 'node:test';test('ok',()=>{});");const log=f.put('log.txt','');let text='';const r=await runRegression({root:f.root,tests:[file],logFile:log,compact:true,output:{write:s=>{text+=s;}}});assert.equal(r.ok,true);assert.doesNotMatch(text,/a\.test\.mjs DONE/);assert.match(fs.readFileSync(log,'utf8'),/\[FILE TIMING\] tests\/a.test.mjs \| \d+ms/);assert.ok(r.files['tests/a.test.mjs'].durationMs>=0);});
test('profile reader is read-only and reports measured rows',t=>{const f=fixture(t),log=f.put('Studio-startup-1.log','[PROFILE] env/FFmpeg | 1.250s\n[PROFILE] preparation total | 5.000s\nnoise\n');const old=hash(log);assert.deepEqual(latestStartupProfile(f.root).rows,[{label:'env/FFmpeg',seconds:1.25},{label:'preparation total',seconds:5}]);assert.equal(hash(log),old);});

test('failed or interrupted regression retains hash hints but never PASS; retry still runs full',async t=>{
 const f=fixture(t),root=path.join(f.root,'master');f.put('master/package-lock.json','{}');const dep=f.put('master/node_modules/demo/index.js','original');const script='master/tests/fixture.test.mjs';f.put(script,"import {test} from 'node:test';test('bad',()=>{throw Error('fixture')});");
 const store=path.join(f.root,'store'),sessionLog=f.put('session.log',''),receipt=path.join(store,'receipt.json'),index=path.join(store,'runtime-hashes.json');const messages=[];const options={root,store,sessionLog,environmentReady:true,notify:s=>messages.push(s)};
 await assert.rejects(runStartupRegression(options),/Regression test gagal/);assert.equal(fs.existsSync(receipt),false);const first=readHint(index);assert.ok(first);assert.ok(first.data[fs.realpathSync(dep)]);
 f.put(script,"import {test} from 'node:test';test('ok',()=>{});");messages.length=0;assert.equal((await runStartupRegression(options)).plan.mode,'FULL');assert.ok(messages.some(s=>/Runtime hashes: .*"misses":0/.test(s)));assert.equal(readHint(index).at,first.at);
 const r=JSON.parse(fs.readFileSync(receipt));fs.unlinkSync(receipt);fs.writeFileSync(dep,'modified');messages.length=0;assert.equal((await runStartupRegression(options)).plan.mode,'FULL');assert.ok(messages.some(s=>/Runtime hashes: .*"misses":[1-9]/.test(s)));assert.notEqual(JSON.parse(fs.readFileSync(receipt)).fingerprint.runtime,r.fingerprint.runtime);
 fs.unlinkSync(receipt);const ac=new AbortController();await assert.rejects(runStartupRegression({...options,signal:ac.signal,runner:async()=>{ac.abort();return {ok:false};}}),/Regression test gagal/);assert.equal(fs.existsSync(receipt),false);assert.ok(readHint(index));
});
test('fingerprint progress reports actual completed entries and memo counters without changing hashes',t=>{
 const f=fixture(t);f.put('package-lock.json','{}');f.put('node_modules/demo/index.js','a');f.put('projects/x/src/a.ts','b');const progress=[],memo=runtimeHashMemo({},hash);const actual=fingerprintStartup(f.root,{env:{},runtimeMemo:memo,onProgress:p=>progress.push(p),progressIntervalMs:0});assert.deepEqual(actual,fingerprintStartup(f.root,{env:{}}));assert.equal(progress[0].checked,0);assert.equal(progress.at(-1).phase,'complete');assert.equal(progress.at(-1).checked,3);assert.equal(progress.at(-1).misses,2);assert.ok(progress.every((p,i)=>!i||p.checked>=progress[i-1].checked));
});
test('parent heartbeat tracks elapsed activity and stops after end, with no invented percentage',()=>{
 let time=0;const rows=[],h=createPreparationHeartbeat({now:()=>time,notify:s=>rows.push(s),intervalMs:5000});const send=(action,label)=>h.activity({kind:'studio-preparation-activity',action,label});send('begin','dependency integrity');time=4999;h.tick();assert.equal(rows.length,0);time=5000;h.tick();assert.match(rows[0],/dependency integrity \| 5.0s elapsed/);time=9000;send('pulse');time=12000;h.tick();assert.equal(rows.length,1);time=14000;h.tick();assert.equal(rows.length,2);send('end');time=30000;h.tick();assert.equal(rows.length,2);assert.ok(rows.every(s=>!s.includes('%')));
});
