import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
import {fingerprintStartup,planStartupRegression,runStartupRegression,MAX_RECEIPT_AGE} from '../tools/startup-qa.mjs';
import {snapshotEditorSource,verifyEditorSnapshot,recoverEditorSnapshot,editorSnapshotOverview} from '../tools/studio-session-backup.mjs';
import {createHash} from 'node:crypto';
import {runRegression} from '../tools/run-regression.mjs';
function fixture(t){const home=fs.mkdtempSync(path.join(os.tmpdir(),'mg-hybrid-'));t.after(()=>fs.rmSync(home,{recursive:true,force:true}));const root=path.join(home,'master'),store=path.join(home,'receipt'),sessionLog=path.join(home,'startup.log');fs.mkdirSync(root);fs.writeFileSync(sessionLog,'');const put=(p,b)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);return f;};return {home,root,store,sessionLog,put};}
const pure="import {test} from 'node:test';test('ok',()=>{});";
const summary={tests:1,pass:1,fail:0,cancelled:0,skipped:0,todo:0};
const result={ok:true,code:0,signal:null,summary};
const hash=c=>c.repeat(64);
const a={engine:hash('a'),project:hash('b'),runtime:hash('c')};
const keys=['tests/narration-silence.test.mjs','tests/unknown.test.mjs'];
test('planner fail closed: fresh/expired/invalid/forced, shared changes full, project changes only audited independence',()=>{
 const now=Date.now(),receipt={version:1,fullAt:now,fingerprint:a,files:Object.fromEntries(keys.map(k=>[k,result]))};const plan=(x={})=>planStartupRegression({fingerprint:a,receipt,keys,now,...x});
 assert.equal(plan().mode,'REUSE');assert.equal(plan({receipt:null}).mode,'FULL');assert.equal(plan({now:now+MAX_RECEIPT_AGE}).mode,'FULL');assert.equal(plan({now:now-1}).mode,'FULL');assert.equal(plan({force:true}).mode,'FULL');assert.equal(plan({fingerprint:{...a,runtime:hash('d')}}).mode,'FULL');assert.equal(plan({fingerprint:{...a,engine:hash('d')}}).mode,'FULL');assert.deepEqual(plan({fingerprint:{...a,project:hash('d')}}).run,[keys[1]]);assert.equal(plan({keys:[...keys,'tests/new.test.mjs']}).mode,'FULL');
 const skip={...result,summary:{...summary,pass:0,skipped:1}};assert.deepEqual(plan({receipt:{...receipt,files:{...receipt.files,[keys[1]]:skip}}}).run,[keys[1]]);assert.equal(plan({receipt:{...receipt,files:{...receipt.files,[keys[1]]:{...result,code:1}}}}).mode,'FULL');
});
test('fingerprints detect bytes even with same size and restored mtime; generated registry is project, shared and dependency runtime separate',t=>{const f=fixture(t);f.put('package-lock.json','{}');const dep=f.put('node_modules/demo/index.js','a'),p=f.put('projects/demo/src/a.ts','a');f.put('tools/engine.mjs','a');f.put('src/Root.tsx','a');const get=()=>fingerprintStartup(f.root,{env:{}});const old=get(),st=fs.statSync(p);fs.writeFileSync(p,'b');fs.utimesSync(p,st.atime,st.mtime);const next=get();assert.equal(old.engine,next.engine);assert.equal(old.runtime,next.runtime);assert.notEqual(old.project,next.project);f.put('src/Root.tsx','b');assert.notEqual(next.project,get().project);const b=get();fs.writeFileSync(dep,'b');assert.notEqual(b.runtime,get().runtime);f.put('tools/engine.mjs','b');assert.notEqual(b.engine,get().engine);});
test('actual startup regression receipt lifecycle: unchanged reuse, project selective, tampered log forces full, failure consumes receipt',async t=>{const f=fixture(t);for(const k of keys)f.put(k,pure);let fp=a;const opt={...f,environmentReady:true,fingerprintFn:()=>fp,notify:()=>{}};const run=()=>runStartupRegression(opt);assert.equal((await run()).plan.mode,'FULL');const receipt=()=>JSON.parse(fs.readFileSync(path.join(f.store,'receipt.json'),'utf8'));const fullAt=receipt().fullAt;assert.equal((await run()).plan.mode,'REUSE');fp={...a,project:hash('d')};const selective=await run();assert.equal(selective.plan.mode,'SELECTIVE');assert.equal(receipt().fullAt,fullAt);const oldEvidence=receipt().files[keys[0]].evidence.path;fs.appendFileSync(oldEvidence,'tampered');assert.equal((await run()).plan.mode,'FULL');const altered=receipt();altered.files[keys[0]].summary={...summary,tests:2,pass:2};fs.writeFileSync(path.join(f.store,'receipt.json'),JSON.stringify(altered));assert.equal((await run()).plan.mode,'FULL');fp={...fp,engine:hash('e')};f.put(keys[1],"import {test} from 'node:test';test('bad',()=>{throw Error('fixture')});");await assert.rejects(run(),/Regression test gagal/);assert.equal(fs.existsSync(path.join(f.store,'receipt.json')),false);});
test('changed source during regression fails without publishing receipt; disabled environment forces full',async t=>{const f=fixture(t);f.put(keys[0],pure);let calls=0;const opt={...f,environmentReady:true,notify:()=>{},fingerprintFn:()=>calls++?{...a,project:hash('d')}:a};await assert.rejects(runStartupRegression(opt),/Source changed/);assert.equal(fs.existsSync(path.join(f.store,'receipt.json')),false);assert.equal((await runStartupRegression({...opt,environmentReady:false})).plan.mode,'FULL');});
function snapshotFixture(t){const f=fixture(t),base=path.join(f.home,'snapshots');f.put('library/catalog.json',JSON.stringify({videos:[{projectDir:'projects/demo'},{projectDir:'projects/immersive-pov-flat-vector/story'}]}));for(const rel of ['projects/demo','projects/immersive-pov-flat-vector/story']){f.put(rel+'/motiongraphic-video.json','{}');f.put(rel+'/src/Video.tsx','same source');f.put(rel+'/PRODUCTION-STATE.json','{"visual":"ACC"}');f.put(rel+'/production/state.json','{}');}return {...f,base,run:()=>snapshotEditorSource({root:f.root,base,notify:()=>{}})};}
const digest=b=>createHash('sha256').update(b).digest('hex');
const metadata=dir=>JSON.parse(fs.readFileSync(path.join(dir,'snapshot.json'),'utf8'));
test('snapshot deduplicates exact bytes across revisions/channels and restores original state without touching active source',t=>{const f=snapshotFixture(t),first=f.run();assert.equal(first.status,'CREATED');assert.equal(first.newObjects,3);assert.equal(f.run().dest,first.dest);f.put('projects/demo/src/Video.tsx','updated source');const second=f.run();assert.equal(second.newObjects,1);assert.equal(second.newObjectBytes,14);assert.equal(metadata(second.dest).version,3);assert.ok(metadata(first.dest).entries.some(r=>r.path.endsWith('/PRODUCTION-STATE.json')));assert.ok(verifyEditorSnapshot(first.dest,metadata(first.dest).entries));const dest=path.join(f.home,'recover');recoverEditorSnapshot({root:f.root,base:f.base,name:path.basename(first.dest),dest});assert.equal(fs.readFileSync(path.join(dest,'projects/demo/src/Video.tsx'),'utf8'),'same source');assert.equal(fs.readFileSync(path.join(dest,'projects/demo/PRODUCTION-STATE.json'),'utf8'),'{"visual":"ACC"}');assert.equal(fs.readFileSync(path.join(f.root,'projects/demo/src/Video.tsx'),'utf8'),'updated source');fs.writeFileSync(path.join(dest,'projects/demo/src/Video.tsx'),'local edit');assert.ok(verifyEditorSnapshot(first.dest));assert.throws(()=>recoverEditorSnapshot({root:f.root,base:f.base,name:path.basename(first.dest),dest}),/new folder/);const stats=editorSnapshotOverview(f.base);assert.equal(stats.verified.length,2);assert.ok(stats.savedPayloadBytes>0);assert.equal(stats.invalid.length,0);});
test('legacy v2 snapshots remain recoverable; corrupt, missing and extra bytes are detected without deleting originals',t=>{const f=snapshotFixture(t),legacy=path.join(f.base,'legacy-v2'),rel='projects/demo/src/Video.tsx',bytes='legacy';const entries=[{path:rel,size:bytes.length,sha256:digest(bytes)}];fs.mkdirSync(path.join(legacy,'files/projects/demo/src'),{recursive:true});fs.writeFileSync(path.join(legacy,'files',rel),bytes);fs.writeFileSync(path.join(legacy,'snapshot.json'),JSON.stringify({version:2,files:1,entries,sha256:digest(JSON.stringify(entries))}));assert.ok(verifyEditorSnapshot(legacy,entries));const dest=path.join(f.home,'legacy-restore');recoverEditorSnapshot({root:f.root,base:f.base,name:'legacy-v2',dest});assert.equal(fs.readFileSync(path.join(dest,rel),'utf8'),bytes);fs.writeFileSync(path.join(legacy,'files',rel),'corrupt');assert.equal(verifyEditorSnapshot(legacy,entries),false);fs.unlinkSync(path.join(legacy,'files',rel));assert.equal(verifyEditorSnapshot(legacy,entries),false);fs.writeFileSync(path.join(legacy,'files',rel),bytes);fs.writeFileSync(path.join(legacy,'files/extra.txt'),'extra');assert.equal(verifyEditorSnapshot(legacy,entries),false);assert.ok(fs.existsSync(legacy));const first=f.run();fs.writeFileSync(path.join(first.dest,'extra.txt'),'extra');assert.equal(verifyEditorSnapshot(first.dest),false);const second=f.run();assert.notEqual(first.dest,second.dest);assert.equal(second.newObjects,0);assert.ok(fs.existsSync(first.dest));});
test('shared object corruption fails closed; restore and startup cannot pretend backup is valid',t=>{const f=snapshotFixture(t),first=f.run(),r=metadata(first.dest).entries.find(e=>e.path.endsWith('/src/Video.tsx'));const blob=path.join(f.base,'.objects-v3',r.sha256,'bytes');fs.writeFileSync(blob,'corrupted');assert.equal(verifyEditorSnapshot(first.dest),false);assert.throws(f.run,/checksum mismatch/);assert.throws(()=>recoverEditorSnapshot({root:f.root,base:f.base,name:path.basename(first.dest),dest:path.join(f.home,'bad-recover')}),/checksum mismatch/);assert.equal(fs.readFileSync(blob,'utf8'),'corrupted');assert.equal(editorSnapshotOverview(f.base).invalid.length,1);});
test('snapshot preserves all older revisions and refuses recovery inside Master, traversal and unsafe credentials',t=>{const f=snapshotFixture(t);const first=f.run();for(let i=0;i<5;i++){f.put('projects/demo/src/Video.tsx','revision '+i);f.run();}const stats=editorSnapshotOverview(f.base);assert.equal(stats.verified.length,6);assert.equal(stats.recentReview.length,3);assert.equal(stats.olderReview.length,3);assert.ok(verifyEditorSnapshot(first.dest));assert.throws(()=>recoverEditorSnapshot({root:f.root,base:f.base,name:path.basename(first.dest),dest:path.join(f.root,'recover')}),/outside Master/);assert.throws(()=>recoverEditorSnapshot({root:f.root,base:f.base,name:'../other',dest:path.join(f.home,'recover')}),/Unknown snapshot/);f.put('projects/demo/production/token.json','{}');assert.throws(f.run,/Credential gate/);assert.equal(editorSnapshotOverview(f.base).verified.length,6);});
test('runner file watchdog interrupts CPU-bound fixture and global cancellation prevents success',async t=>{const f=fixture(t),bad=f.put('tests/bad.test.mjs',"import {test} from 'node:test';test('blocked',()=>{for(;;){}});");const output={write:()=>{}};const opts={root:f.root,tests:[bad],logFile:f.sessionLog,testTimeoutMs:10000,fileTimeoutMs:1000,globalTimeoutMs:10000,output};const r=await runRegression(opts);assert.equal(r.ok,false);assert.match(fs.readFileSync(f.sessionLog,'utf8'),/file watchdog timeout 1000ms/);const good=f.put('tests/good.test.mjs',pure),controller=new AbortController();controller.abort();const aborted=await runRegression({...opts,tests:[good],signal:controller.signal});assert.equal(aborted.ok,false);});

test('daily editing defers only project change or optional runtime pending; no reuse claimed',()=>{
 const now=Date.now(),receipt={version:1,fullAt:now,fingerprint:a,files:Object.fromEntries(keys.map(k=>[k,result]))};
 const plan=(extra={})=>planStartupRegression({fingerprint:a,receipt,keys,now,editing:true,...extra});
 assert.equal(plan().mode,'REUSE');
 const project=plan({fingerprint:{...a,project:hash('d')}});
 assert.equal(project.mode,'DEFERRED');assert.deepEqual(project.run,[]);assert.deepEqual(project.reuse,[]);
 assert.equal(plan({fingerprint:{...a,engine:hash('d')}}).mode,'FULL');
 assert.equal(plan({fingerprint:{...a,runtime:hash('d')}}).mode,'FULL');
 assert.equal(plan({receipt:null}).mode,'FULL');assert.equal(plan({now:now+MAX_RECEIPT_AGE}).mode,'FULL');
 assert.equal(plan({environmentReady:false}).mode,'DEFERRED');
 assert.equal(plan({environmentReady:false,force:true}).mode,'FULL');
});
test('daily project deferral preserves historical evidence without running or publishing tests',async t=>{
 const f=fixture(t);for(const k of keys)f.put(k,pure);
 const options={...f,environmentReady:true,fingerprintFn:()=>a,notify:()=>{}};
 await runStartupRegression(options);
 const file=path.join(f.store,'receipt.json'),before=fs.readFileSync(file,'utf8');
 const forbid=()=>{throw Error('unexpected runner');};
 const r=await runStartupRegression({...options,editing:true,fingerprintFn:()=>({...a,project:hash('d')}),runner:forbid});
 assert.equal(r.plan.mode,'DEFERRED');assert.equal(r.regressionVerified,false);assert.equal(fs.readFileSync(file,'utf8'),before);
 const pending=await runStartupRegression({...options,editing:true,environmentReady:false,runner:forbid});
 assert.equal(pending.plan.mode,'DEFERRED');assert.equal(fs.readFileSync(file,'utf8'),before);
});

test('generated registry backup created by a project sync does not invalidate the engine baseline',t=>{
 const f=fixture(t);f.put('package-lock.json','{}');f.put('node_modules/demo/index.js','a');f.put('tools/engine.mjs','a');
 const before=fingerprintStartup(f.root,{env:{}});
 f.put('library/backups/Root-generated.txt','generated registry backup');
 const after=fingerprintStartup(f.root,{env:{}});
 assert.equal(before.engine,after.engine);assert.equal(before.runtime,after.runtime);assert.notEqual(before.project,after.project);
});

test('optional runtime cannot mask engine change or missing baseline, and forced maintenance produces reusable evidence',async t=>{
 const f=fixture(t);for(const k of keys)f.put(k,pure);
 const opt={...f,environmentReady:true,fingerprintFn:()=>a,notify:()=>{}};
 const r=await runStartupRegression({...opt,force:true});assert.equal(r.plan.mode,'FULL');
 assert.equal((await runStartupRegression(opt)).plan.mode,'REUSE');
 const pending=await runStartupRegression({...opt,editing:true,environmentReady:false,fingerprintFn:()=>({...a,engine:hash('d')})});
 assert.equal(pending.plan.mode,'FULL');assert.equal(fs.existsSync(path.join(f.store,'receipt.json')),false);
 assert.equal(planStartupRegression({fingerprint:a,receipt:null,keys,editing:true,environmentReady:false}).mode,'FULL');
});
