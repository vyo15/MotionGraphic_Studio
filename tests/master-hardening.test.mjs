import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createHash} from 'node:crypto';
import {validateAddon} from '../tools/validate-addon.mjs';
import {provisionProjectFonts} from '../tools/font-library.mjs';
import {checkSoundCues} from '../tools/qa-sound-cues.mjs';
import {loadLibrary} from '../tools/sfx-local.mjs';
import {sceneReview,validateSelection,projectFingerprint} from '../tools/sound-review.mjs';
import {suggestedMotionGain} from '../tools/sfx-audition-policy.mjs';
import {masterEntries,selectContextEntries} from '../tools/master-export-inputs.mjs';
import {syncOperationalCapabilities,operationalMetadata} from '../tools/check-release.mjs';
const root=path.resolve('.'),read=f=>JSON.parse(fs.readFileSync(f,'utf8')),write=(f,d)=>fs.writeFileSync(f,JSON.stringify(d,null,2)),sha=b=>createHash('sha256').update(b).digest('hex');
function pilot(t){const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-hardening-'));t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));const dir=path.join(temp,'contoh-video-reels');fs.cpSync(path.join(root,'templates/addon-starter'),dir,{recursive:true});const mf=path.join(dir,'motiongraphic-video.json'),m=read(mf);m.productionStage='review';write(mf,m);assert.equal(provisionProjectFonts(root,dir),true);return {dir,mf,m,cf:path.join(dir,'production/sound-cues.json'),pf:path.join(dir,'production/SOUND-PLAN.md')};}
test('modern production pilot validates real font, design, native, motion, spatial, sound and caption contract; no approval or live registration',t=>{
 const p=pilot(t);const good=validateAddon(p.dir,{root,production:true});assert.equal(good.ok,true,good.errors.join('\n'));assert.equal(p.m.captionContract,'word-caption-v1');assert.equal(p.m.defaultProps.showVoiceOver,false);assert.equal(p.m.defaultProps.showFinalCaptions,false);
 const original=structuredClone(p.m);delete p.m.captionContract;write(p.mf,p.m);assert.equal(validateAddon(p.dir,{root,production:true}).ok,true);delete p.m.designContract;write(p.mf,p.m);assert.match(validateAddon(p.dir,{root,production:true}).errors.join(' '),/designContract compact-balanced-v1 wajib/);delete p.m.productionStage;write(p.mf,p.m);assert.match(validateAddon(p.dir,{root,production:true}).errors.join(' '),/productionStage review/);write(p.mf,original);
});
test('modern sound gate rejects empty/missing cue inventory, missing motion context, provenance, wrong SHA and fake physical role; no implicit ACC',t=>{
 const p=pilot(t),base=read(p.cf),plan=fs.readFileSync(p.pf,'utf8');assert.equal(checkSoundCues(p.dir).ok,true);
 fs.writeFileSync(p.pf,'   ');assert.match(checkSoundCues(p.dir).issues.join(' '),/inventaris/);fs.writeFileSync(p.pf,plan.replace('run-reveal','not-the-id'));assert.match(checkSoundCues(p.dir).issues.join(' '),/ID cue tidak tercatat/);fs.writeFileSync(p.pf,plan);
 for(const [mutate,expected] of [[d=>delete d.cues[0].motionSound,/motionSound wajib/],[d=>delete d.cues[2].source.rightsEvidence,/provenance wajib/],[d=>d.cues[2].assetSha256='0'.repeat(64),/SHA mismatch/],[d=>delete d.cues[2].auditionIntent,/auditionIntent/],[d=>d.cues[2].auditionIntent={role:'single-click',character:'recorded',tags:['mouse','single-click']},/mouse action/],[d=>d.cues[2].assetGap=true,/assetGap/],[d=>d.cues[2].auditionIntent.targetDurationFrames=-1,/auditionIntent invalid/]]){const d=structuredClone(base);mutate(d);write(p.cf,d);assert.match(checkSoundCues(p.dir).issues.join(' '),expected);}
 write(p.cf,base);assert.equal(checkSoundCues(p.dir).ok,true);
});
test('scene review keeps current gain, gives motion-aware alternatives, preserves context and only proposes explicitly approved silence',t=>{
 const p=pilot(t),assets=loadLibrary(root,{contextAudition:true}),doc=read(p.cf),before=projectFingerprint(p.dir),bundle=sceneReview(p.dir,p.m.segments[3].id,assets),cue=bundle.model.cues.find(c=>c.id==='cover-hero-reveal');assert.ok(cue.motionSound);const original=doc.cues.find(c=>c.id===cue.id);assert.equal(cue.options.find(o=>o.current).gainDb,original.gainDb);const alt=cue.options.find(o=>!o.current);assert.ok(alt,'expected at least one alternative');assert.equal(alt.gainDb,suggestedMotionGain(assets.find(a=>a.id===alt.id),cue.motionSound,cue.intent.intensity));
 const choices=bundle.model.cues.map(c=>({cueId:c.id,assetId:null,sha256:null,gainDb:-15,approved:c.id===cue.id}));const r=validateSelection({schemaVersion:1,context:bundle.model.context,choices,preferences:[]},{dir:p.dir,assets,root});assert.equal(r.proposals.length,1);assert.equal(r.proposals[0].motionSound.required,false);assert.equal(r.proposals[0].assetGap,false);assert.equal(projectFingerprint(p.dir),before);
});
test('context keeps active WAV and exact catalog, indexes archival originals, supports candidate-only lookup and blocks full library validation',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-context-real-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const all=await masterEntries(root),sel=selectContextEntries(all,'new');const contextFile=path.join(root,'CHATGPT-CONTEXT.json'),isContext=fs.existsSync(contextFile);
 const omissions=isContext?read(contextFile).omittedAssets:sel.omittedAssets;
 assert.ok(omissions.length>0);assert.ok(omissions.reduce((n,a)=>n+a.bytes,0)>0);const included=new Set(sel.entries.map(e=>e.name));
 for(const a of omissions){assert.ok(!included.has('MotionGraphic-Studio/'+a.path));if(isContext)assert.equal(fs.existsSync(path.join(root,a.path)),false);else assert.equal(sha(fs.readFileSync(path.join(root,a.path))),a.sha256);}
 for(const e of sel.entries.filter(e=>!e.isDirectory&&(/\/library\/sfx\//.test(e.name)||/\/templates\/sfx-library\//.test(e.name)))){const dest=path.join(dir,e.name.slice('MotionGraphic-Studio/'.length));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(e.absolute,dest);}
 const marker=path.join(dir,'CHATGPT-CONTEXT.json');write(marker,{status:'CONTEXT_ONLY_NOT_BACKUP',omittedAssets:omissions});assert.throws(()=>loadLibrary(dir),/Context only/);const available=loadLibrary(dir,{contextAudition:true});assert.equal(available.length,loadLibrary(root,{contextAudition:isContext}).length);assert.ok(available.some(a=>a.originalVerification==='omitted-not-verified'));const bad=read(marker);bad.omittedAssets=bad.omittedAssets.filter(a=>!available.some(x=>x.originalVerification==='omitted-not-verified'&&x.source.originalSha256===a.sha256));write(marker,bad);assert.throws(()=>loadLibrary(dir,{contextAudition:true}));
});
test('operational capabilities reflect canonical rules and menu, stale metadata cannot round-trip unchanged',()=>{const caps=read(path.join(root,'contracts/studio-capabilities.json')),m=operationalMetadata(root);assert.deepEqual(syncOperationalCapabilities(caps,m),caps);const bad=structuredClone(caps);bad.productionStandards.soundDirection='2.3';bad.operations.storage='menu 10';assert.notDeepEqual(syncOperationalCapabilities(bad,m),bad);});

test('catalog identity rejects invented ID, wrong hash role character and provenance, including explicit pending candidates',t=>{
 const p=pilot(t),base=read(p.cf),plan=fs.readFileSync(p.pf,'utf8');
 for(const [mutate,expected] of [[c=>c.assetId='invented-id',/project-local/],[c=>c.assetId='pop-cartoon-clean-01',/asset ID\/hash mismatch/],[c=>c.auditionIntent.character='synthetic',/function\/character mismatch/],[c=>{c.auditionIntent.role='pop';c.auditionIntent.tags=['motion','pop'];},/function\/character mismatch/],[c=>c.source.creator='wrong creator',/provenance mismatch/],[c=>c.source.originalSha256='0'.repeat(64),/provenance mismatch/]]){
  const d=structuredClone(base);mutate(d.cues[2]);write(p.cf,d);assert.match(checkSoundCues(p.dir).issues.join(' '),expected);
 }
 write(p.cf,base);assert.equal(checkSoundCues(p.dir).ok,true);fs.writeFileSync(p.pf,base.cues.map(c=>c.id).join('\n'));assert.match(checkSoundCues(p.dir).issues.join(' '),/inventaris table/);fs.writeFileSync(p.pf,plan.replace('Win + R ditekan','random action'));assert.match(checkSoundCues(p.dir).issues.join(' '),/inventory mismatch/);fs.writeFileSync(p.pf,plan+ '\n');assert.equal(checkSoundCues(p.dir).ok,true);
 p.m.defaultProps.showSubtitles=true;write(p.mf,p.m);assert.match(validateAddon(p.dir,{root,production:true}).errors.join(' '),/preview showSubtitles harus false/);
});

test('project-local receipt accepts checked exact original bytes, rejects missing/tampered original and catalogue impersonation',t=>{
 const p=pilot(t),doc=read(p.cf),c=doc.cues[2],file=path.join(p.dir,'public',c.file),b=fs.readFileSync(file); // Test-only mutated WAV, no new production asset or real license claim.
 b[b.length-1]^=1;fs.writeFileSync(file,b);c.assetId='test-local-recording';c.assetSha256=sha(b);c.source={...c.source,originalFile:'production/sfx-originals/test.wav',originalFilename:'test.wav',originalSha256:sha(b)};
 const original=path.join(p.dir,c.source.originalFile);fs.mkdirSync(path.dirname(original),{recursive:true});fs.writeFileSync(original,b);
 const log=path.join(p.dir,'production/sfx-provider-log.json'),d=read(log);d.projectLocalAssets=[{id:c.assetId,sha256:c.assetSha256,character:'recorded',tags:['motion','whoosh'],rightsEvidence:c.source.rightsEvidence,checkedDate:'2026-11-30',transform:'identity',source:c.source}];write(log,d);write(p.cf,doc);
 assert.equal(checkSoundCues(p.dir).ok,true,checkSoundCues(p.dir).issues.join('; '));const bundle=sceneReview(p.dir,p.m.segments[1].id,loadLibrary(root,{contextAudition:true}));const model=bundle.model.cues.find(x=>x.id===c.id);assert.equal(model.originalId,c.assetId);assert.equal(bundle.model.assets.find(x=>x.id===c.assetId).external,false); // not eligible for global preference
 fs.appendFileSync(original,'broken');assert.match(checkSoundCues(p.dir).issues.join(' '),/original SHA mismatch/);fs.writeFileSync(original,b);fs.unlinkSync(log);assert.equal(checkSoundCues(p.dir).ok,false);
});
