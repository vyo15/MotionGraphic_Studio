import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {collectRuntimeBinding} from '../tools/master-brain-freshness.mjs';
import {runFixture} from '../tools/master-brain-fixture-run.mjs';
import {observationBinding,makeCheckpoint,resumeObservation} from '../tools/master-brain-observe.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const cases=['src/index.ts','src/Root.tsx','src/shared/helper.ts','templates/production-toolkit/src/geometry.mjs','tools/master-brain.mjs','tools/qa-spatial.mjs','tools/validator-helper.mjs','tsconfig.json','remotion.config.ts','package-lock.json','node_modules/fixture-dep/package.json','node_modules/fixture-dep/index.js','node_modules/fixture-dep/dist/helper.js','node_modules/typescript/lib/ts-helper.js','node_modules/.remotion/browser/browser.exe','public/videos/mbh-pilot-handoff-amplop/sound.wav'];
function fixture(t){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mbh-freshness-'));
 t.after(()=>fs.rmSync(d,{recursive:true,force:true}));
 const root=path.join(d,'candidate'),active=path.join(d,'active'),scratch=path.join(d,'scratch');[root,active,scratch].forEach(x=>fs.mkdirSync(x));
 const slug='mbh-pilot-handoff-amplop',p=path.join(root,'projects','titipkan-kisah',slug);
 const put=(base,file,b)=>{const dest=path.join(base,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,b);return dest};
 const before='export const FAULT=true;\n',after=before.replace('true','false'),target=put(p,'src/config/rig-sampler.mjs',before);
 put(p,'motiongraphic-video.json',JSON.stringify({slug,id:'MbhPilotHandoffAmplop',channelProfile:'titipkan-kisah',productionStage:'draft'}));
 put(root,'MBH-FIXTURE-ONLY.json',JSON.stringify({schemaVersion:1,candidateRoot:fs.realpathSync(root),protectedRoot:fs.realpathSync(active),allowedSlug:slug,authority:'SYNTHETIC_FIXTURE_ONLY'}));
 put(root,'contracts/studio-capabilities.json',JSON.stringify({creativeModuleIntegrity:{modules:{}}}));
 put(root,'package.json','{}');for(const f of cases)put(root,f,'original bytes');
 const spec={schemaVersion:1,slug,candidateRoot:root,protectedRoot:active,recipe:'P2_CONTACT_SINGLE_FRAME',allowedPaths:['src/config/rig-sampler.mjs'],beforeSha256:sha(before),afterSha256:sha(after),maxAttempts:2,timeoutMs:5000};
 const calls=[],adapter={review:async(c,phase)=>{calls.push(phase);return phase==='before'?{ok:false,findings:[{code:'CONTACT_GAP',frame:83,actor:'receiver'}]}:{ok:true,findings:[]}},render:async(c,out)=>{calls.push('render');fs.writeFileSync(out,'synthetic media bytes');return {ok:true}}};
 return {root,active,scratch,p,put,target,before,after,spec,adapter,calls};
}
test('runtime source, template, renderer, validation, config, dependency, native and mirror byte changes invalidate actual fixture receipt; identical reuses',async t=>{
 const f=fixture(t),opts={execute:true,adapter:f.adapter};
 assert.equal((await runFixture(f.root,f.spec,f.scratch,opts)).status,'RENDERED');
 assert.equal((await runFixture(f.root,f.spec,f.scratch,opts)).status,'REUSED_VERIFIED_RENDER');
 for(const rel of cases){
  const p=path.join(f.root,rel),original=fs.readFileSync(p),oldTime=fs.statSync(p).mtime;
  fs.writeFileSync(p,'modified bytes');fs.utimesSync(p,oldTime,oldTime);
  await assert.rejects(runFixture(f.root,f.spec,f.scratch,opts),/STALE_SCOPE|STALE_RENDER_RECEIPT/,rel);
  fs.writeFileSync(p,original);
  assert.equal((await runFixture(f.root,f.spec,f.scratch,opts)).status,'REUSED_VERIFIED_RENDER',rel);
 }
 const props=f.put(f.scratch,'silent-props.json',JSON.stringify({showSfx:true,sfxGain:1}));
 await assert.rejects(runFixture(f.root,f.spec,f.scratch,opts),/STALE_RENDER_PROPS/);
 fs.unlinkSync(props);
 assert.deepEqual(f.calls,['before','after','render']);
 assert.equal(fs.readFileSync(f.target,'utf8'),f.after);
 // Mutable bundler cache is not a renderer input or a delivery artifact.
 f.put(f.root,'node_modules/.cache/webpack/cache.pack','new cache');
 assert.equal((await runFixture(f.root,f.spec,f.scratch,opts)).status,'REUSED_VERIFIED_RENDER');
});
test('canonical props/options are bound by value, key reordering has no effect',t=>{
 const f=fixture(t),options={renderEntry:'src/index.ts',renderProps:{showSfx:false,sfxGain:1},renderScale:.5,codec:'h264'};
 const get=o=>collectRuntimeBinding(f.root,{fixtureProjectDir:f.p,options:o}).sha256;
 const a=get(options);
 assert.equal(a,get({...options,renderProps:{sfxGain:1,showSfx:false}}));
 assert.notEqual(a,get({...options,renderProps:{showSfx:true,sfxGain:1}}));
 assert.notEqual(a,get({...options,renderScale:1}));
});
test('new validator and removed shared input invalidate observation checkpoint, identical recovers',t=>{
 const f=fixture(t);
 const current=()=>{const binding=observationBinding(f.root,f.p);return {project:'fixture',requestSha256:'r',binding,observationId:sha(JSON.stringify(binding))}};
 const a=current(),cp=makeCheckpoint(a);
 assert.equal(resumeObservation(cp,current()).status,'REUSE_OBSERVATION_NO_DUPLICATE_EFFECT');
 for(const rel of cases.filter(x=>!x.includes('/.remotion/')&&!x.includes('fixture-dep/dist/helper.js'))){
  const p=path.join(f.root,rel),b=fs.readFileSync(p);fs.writeFileSync(p,'changed');
  assert.equal(resumeObservation(cp,current()).status,'STALE_EVIDENCE',rel);
  fs.writeFileSync(p,b);
  assert.equal(resumeObservation(cp,current()).status,'REUSE_OBSERVATION_NO_DUPLICATE_EFFECT',rel);
 }
 const newFile=f.put(f.root,'tools/brand-new-validator.mjs','new validator');
 assert.equal(resumeObservation(cp,current()).status,'STALE_EVIDENCE');
 fs.unlinkSync(newFile);assert.equal(resumeObservation(cp,current()).status,'REUSE_OBSERVATION_NO_DUPLICATE_EFFECT');
});

