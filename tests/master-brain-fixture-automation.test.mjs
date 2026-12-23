import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {createHash} from 'node:crypto';import {runFixture} from '../tools/master-brain-fixture-run.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
function fixture(t){const d=fs.mkdtempSync(path.join(os.tmpdir(),'mbh-automation-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));const root=path.join(d,'candidate'),active=path.join(d,'active'),scratch=path.join(d,'scratch');[root,active,scratch].forEach(x=>fs.mkdirSync(x));const slug='mbh-pilot-handoff-amplop',p=path.join(root,'projects','titipkan-kisah',slug);fs.mkdirSync(path.join(p,'src/config'),{recursive:true});let target=path.join(p,'src/config/rig-sampler.mjs'),before='export const FAULT=true;\n',after=before.replace('true','false');fs.writeFileSync(target,before);fs.writeFileSync(path.join(p,'voice.wav'),'protected original');fs.writeFileSync(path.join(p,'motiongraphic-video.json'),JSON.stringify({slug,id:'MbhPilotHandoffAmplop',channelProfile:'titipkan-kisah',productionStage:'draft'}));fs.writeFileSync(path.join(root,'MBH-FIXTURE-ONLY.json'),JSON.stringify({schemaVersion:1,candidateRoot:fs.realpathSync(root),protectedRoot:fs.realpathSync(active),allowedSlug:slug,authority:'SYNTHETIC_FIXTURE_ONLY'}));let spec={schemaVersion:1,slug,candidateRoot:root,protectedRoot:active,recipe:'P2_CONTACT_SINGLE_FRAME',allowedPaths:['src/config/rig-sampler.mjs'],beforeSha256:sha(before),afterSha256:sha(after),maxAttempts:2,timeoutMs:5000};let calls=[];const adapter={review:async(c,phase)=>{calls.push(phase);return phase==='before'?{ok:false,findings:[{code:'CONTACT_GAP',frame:83,actor:'receiver'}]}:{ok:true,findings:[]}},render:async(c,out)=>{calls.push('render');fs.writeFileSync(out,'test bytes, no real render');return {ok:true}}};return {root,active,scratch,p,target,before,after,spec,adapter,calls}}
test('default fixture observation only, no checkpoint or mutation; resume skips already applied and verified render',async t=>{let f=fixture(t);let d=await runFixture(f.root,f.spec,f.scratch,{adapter:f.adapter});assert.equal(d.status,'PROPOSED_NOT_APPLIED');assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.equal(fs.readdirSync(f.scratch).length,0);let r=await runFixture(f.root,f.spec,f.scratch,{execute:true,stopAfterApply:true,adapter:f.adapter});assert.equal(r.status,'CHECKPOINTED_AFTER_APPLY');assert.equal(fs.readFileSync(f.target,'utf8'),f.after);r=await runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter});assert.equal(r.status,'RENDERED');assert.equal(r.attempts,1);assert.deepEqual(f.calls,['before','after','render']);r=await runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter});assert.equal(r.status,'REUSED_VERIFIED_RENDER');assert.deepEqual(f.calls,['before','after','render']);});
test('render failure restores exact own source without touching protected bytes',async t=>{let f=fixture(t);await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:{...f.adapter,render:async()=>({ok:false})}}),/RENDER_FAILED/);assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.equal(fs.readFileSync(path.join(f.p,'voice.wav'),'utf8'),'protected original');});
test('new VO/edit, path escape, tampered checkpoint fail closed',async t=>{let f=fixture(t);await assert.rejects(runFixture(f.root,{...f.spec,allowedPaths:['../x']},f.scratch,{execute:true,adapter:f.adapter}),/scope/);await runFixture(f.root,f.spec,f.scratch,{execute:true,stopAfterApply:true,adapter:f.adapter});fs.writeFileSync(path.join(f.p,'voice.wav'),'new local voice');await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter}),/STALE_SCOPE/);assert.equal(fs.readFileSync(f.target,'utf8'),f.after);assert.equal(fs.readFileSync(path.join(f.p,'voice.wav'),'utf8'),'new local voice');fs.writeFileSync(path.join(f.scratch,'fixture-checkpoint.json'),'{"receipt":"wrong"}');await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter}),/Corrupt checkpoint/);});

test('protected VO changed during before-review stops before any target write',async t=>{const f=fixture(t);await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:{...f.adapter,review:async(c,phase)=>{if(phase==='before')fs.writeFileSync(path.join(f.p,'voice.wav'),'new recording');return {ok:false,findings:[{code:'CONTACT_GAP',frame:83,actor:'receiver'}]}}}}),/STALE_SCOPE_BEFORE_WRITE/);assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.equal(fs.readFileSync(path.join(f.p,'voice.wav'),'utf8'),'new recording');});
test('worse correction stops and rolls back; budget over two rejected',async t=>{const f=fixture(t);await assert.rejects(runFixture(f.root,{...f.spec,maxAttempts:3},f.scratch,{execute:true,adapter:f.adapter}),/budget/);await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:{...f.adapter,review:async(c,phase)=>({ok:false,findings:[{code:phase==='before'?'CONTACT_GAP':'ELBOW_SIDE',frame:83,actor:'receiver'}]})}}),/REGRESSION_OR_NO_PROGRESS/);assert.equal(fs.readFileSync(f.target,'utf8'),f.before);});

/** Distinct elbow-side diagnosis, bounded best-output retention and scratch tamper defense. */
function elbowFixture(t){
 const f=fixture(t);
 f.before='export const ELBOW_FAULT=true;\n';f.after=f.before.replace('true','false');
 fs.writeFileSync(f.target,f.before);f.spec={...f.spec,recipe:'P2_ELBOW_SIDE_SINGLE_FRAME',beforeSha256:sha(f.before),afterSha256:sha(f.after)};
 f.adapter={review:async(c,phase)=>{f.calls.push(phase);return phase==='before'?{ok:false,findings:[{code:'ELBOW_SIDE',frame:120,actor:'receiver'}]}:{ok:true,findings:[]}},render:f.adapter.render};return f;
}
test('second recipe diagnoses elbow bend inversion F120, not a grip fault',async t=>{
 const f=elbowFixture(t);
 const r=await runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter});
 assert.equal(r.status,'RENDERED');assert.equal(r.attempts,1);assert.equal(r.recipe,'P2_ELBOW_SIDE_SINGLE_FRAME');assert.equal(fs.readFileSync(f.target,'utf8'),f.after);
 const cp=JSON.parse(fs.readFileSync(path.join(f.scratch,'fixture-checkpoint.json'),'utf8'));
 assert.equal(cp.diagnosis.code,'ELBOW_SIDE');assert.equal(cp.diagnosis.frame,120);assert.equal(cp.diagnosis.actor,'receiver');assert.equal(cp.afterFindingCount,0);
 assert.deepEqual(f.calls,['before','after','render']);
});
test('second recipe refuses wrong diagnoses, no writes or evidence of progress',async t=>{
 const f=elbowFixture(t);
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:{...f.adapter,review:async()=>({ok:false,findings:[{code:'CONTACT_GAP',frame:83,actor:'receiver'}]})}}),/Known root cause not reproduced/);
 assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.equal(fs.readdirSync(f.scratch).length,0);
});
test('second recipe rejects unrelated competing findings before apply',async t=>{
 const f=elbowFixture(t);
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:{...f.adapter,review:async()=>({ok:false,findings:[{code:'ELBOW_SIDE',frame:120,actor:'receiver'},{code:'CONTACT_GAP',frame:83,actor:'receiver'}]})}}),/outside recipe/);
 assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.equal(fs.readdirSync(f.scratch).length,0);
});
test('no-progress candidate rollback stops retries even with budget remaining',async t=>{
 const f=elbowFixture(t);
 let n=0;const adapter={...f.adapter,review:async()=>{n++;return {ok:false,findings:[{code:'ELBOW_SIDE',frame:120,actor:'receiver'}]}}};
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter}),/REGRESSION_OR_NO_PROGRESS/);
 assert.equal(fs.readFileSync(f.target,'utf8'),f.before);
 const cp=JSON.parse(fs.readFileSync(path.join(f.scratch,'fixture-checkpoint.json'),'utf8'));
 assert.equal(cp.status,'STOP_FAILED');assert.equal(cp.recovery,'RESTORED_EXACT');assert.equal(cp.attempts,1);assert.equal(n,2);
 const bytes=fs.readFileSync(path.join(f.scratch,'fixture-checkpoint.json'));
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter}),/Checkpoint terminal/);
 assert.deepEqual(fs.readFileSync(path.join(f.scratch,'fixture-checkpoint.json')),bytes);assert.equal(n,2);
});
test('completed best candidate output is preserved on stale input and never replaced',async t=>{
 const f=elbowFixture(t);
 await runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter});
 const cp=path.join(f.scratch,'fixture-checkpoint.json'),out=path.join(f.scratch,'fixture-corrected.mp4');
 const saved=fs.readFileSync(cp),movie=fs.readFileSync(out);
 fs.writeFileSync(path.join(f.p,'voice.wav'),'local changed');
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter}),/STALE_SCOPE/);
 assert.deepEqual(fs.readFileSync(cp),saved);assert.deepEqual(fs.readFileSync(out),movie);assert.equal(fs.readFileSync(f.target,'utf8'),f.after);
 assert.deepEqual(f.calls,['before','after','render']);
});
test('reject pre-existing output (including linked output) before mutating source',async t=>{
 const f=fixture(t);const out=path.join(f.scratch,'fixture-corrected.mp4');
 fs.writeFileSync(out,'pre-existing best candidate');
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter}),/Existing output/);
 assert.equal(fs.readFileSync(out,'utf8'),'pre-existing best candidate');assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.deepEqual(f.calls,[]);
});
test('scratch render props tamper is blocked before apply or verified reuse',async t=>{
 const f=fixture(t);fs.writeFileSync(path.join(f.scratch,'silent-props.json'),'{"showSfx":true}');
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter}),/STALE_RENDER_PROPS/);
 assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.deepEqual(f.calls,[]);
});

test('candidate source hardlinked into active tree is rejected, protected bytes unchanged',async t=>{
 const f=fixture(t),external=path.join(f.active,'protected-source.mjs');
 try{fs.linkSync(f.target,external)}catch(e){if(['EPERM','ENOTSUP','EACCES'].includes(e.code))return t.skip('Hardlinks unavailable: '+e.code);throw e;}
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,{execute:true,adapter:f.adapter}),/Unsafe linked target/);
 assert.equal(fs.readFileSync(external,'utf8'),f.before);assert.deepEqual(f.calls,[]);
});
test('scratch ancestor of candidate or protected root is rejected',async t=>{
 const f=fixture(t);
 await assert.rejects(runFixture(f.root,f.spec,path.dirname(f.root),{execute:true,adapter:f.adapter}),/must be separate/);
 assert.equal(fs.readFileSync(f.target,'utf8'),f.before);assert.deepEqual(f.calls,[]);
});
