import {test} from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import fs from 'node:fs';import os from 'node:os';import {fileURLToPath} from 'node:url';
import {recognize,observationBinding,observeProject,makeCheckpoint,resumeObservation,saveCheckpoint} from '../tools/master-brain-observe.mjs';
const MASTER=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function fixture(fn){const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mb-observe-'));try{const root=path.join(temp,'Master'),project=path.join(root,'projects/titipkan-kisah/synthetic-story');fs.mkdirSync(project,{recursive:true});
 const put=(base,p,data)=>{let f=path.join(base,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,typeof data==='string'?data:JSON.stringify(data))};
 const cap=JSON.parse(fs.readFileSync(path.join(MASTER,'contracts/studio-capabilities.json')));
 for(const file of [...Object.keys(cap.creativeModuleIntegrity.modules),'contracts/studio-capabilities.json','package.json','package-lock.json','tools/approval-identity.mjs','tools/scene-approval-board.mjs','tools/master-brain-observe.mjs','tools/master-brain-intent.mjs','tools/director-delivery-review.mjs','tools/preview-candidate.mjs','tools/check-skill-integrity.mjs','tools/project-paths.mjs'])put(root,file,fs.readFileSync(path.join(MASTER,file),'utf8'));
 const m={id:'Synthetic',slug:'synthetic-story',title:'Synthetic testing only',channelProfile:'titipkan-kisah',fps:30,durationInFrames:60,segments:[{id:'Synthetic-S01',title:'First scene',startFrame:0,durationInFrames:30},{id:'Synthetic-S02',title:'Second scene',startFrame:30,durationInFrames:30}]};
 put(project,'motiongraphic-video.json',m);put(project,'src/config/narration.json',{beats:[{scene:'S01',startFrame:0,endFrame:30,text:'Synthetic test phrase one.'},{scene:'S02',startFrame:30,endFrame:60,text:'Synthetic test phrase two.'}]});
 put(project,'PRODUCTION-STATE.json',{schemaVersion:1,phase:'script-review',scenes:[{id:'Synthetic-S01',visualApproval:'approved'},{id:'Synthetic-S02',visualApproval:'selected'}],decisionLog:[]});
 put(project,'src/Video.tsx','// synthetic source');put(project,'public/audio/voiceover/final.wav','synthetic fixture only');put(project,'public/object.svg','<svg/>');
 const output=path.join(temp,'synthetic-output.mp4');put(temp,'synthetic-output.mp4','synthetic output, not video');return fn({root,project,temp,output,put,m});
 }finally{fs.rmSync(temp,{recursive:true,force:true})}}
test('four dry routes, explicit target and no implicit approval or media effects',()=>fixture(({root,project})=>{
 const before=fs.readFileSync(path.join(project,'PRODUCTION-STATE.json'),'utf8');
 for(const [request,kind] of [['perbaiki tangan scene 2','hand'],['ubah warna S02','color'],['revisi subtitle adegan 2','caption'],['lanjutkan project','continue']]){
  const o=observeProject(root,{slug:'synthetic-story',request});
  assert.equal(o.intent,kind);assert.equal(o.target.scene,kind==='continue'?null:'Synthetic-S02');assert.equal(o.evidence.status,'NOT_TESTED');assert.equal(o.approval.selectedCount,1);
  assert.equal(o.execution.autoApply,false);assert.equal(o.execution.autoApproval,false);assert.equal(o.execution.autoRender,false);
  assert.ok(o.modules.every(m=>!m.loadedForCreativeWork&&!m.applied&&!m.verified));assert.ok(o.checks.length>0);assert.equal(o.approval.rows[1].visualStatus,'DIPILIH / BELUM LOCKED');
  assert.ok(!JSON.stringify(o).includes('Synthetic test phrase'));
 }
 assert.equal(fs.readFileSync(path.join(project,'PRODUCTION-STATE.json'),'utf8'),before);
}));
test('ambiguous intent or multiple scene IDs remain diagnosis only',()=>{
 assert.equal(recognize('perbaiki warna dan tangan scene 2').kind,'unknown');
 assert.equal(recognize('caption posting Instagram').kind,'unknown');
 assert.deepEqual(recognize('ubah warna scene 1 dan scane 2').sceneNumbers,[1,2]);
});
test('freshness binds source, rule bytes, asset, VO, output, runtime; changed input rejects old checkpoint',()=>fixture(({root,project,output,put})=>{
 const request='revisi tangan scene 2',base=observeProject(root,{slug:'synthetic-story',request,output}),bind=base.binding;
 for(const [file,content] of [['src/Video.tsx','// new source'],['public/object.svg','<svg><circle/></svg>'],['public/audio/voiceover/final.wav','different synthetic audio']]){
  const f=path.join(project,file),old=fs.readFileSync(f);put(project,file,content);
  const o=observeProject(root,{slug:'synthetic-story',request,output,previous:base.checkpoint});assert.equal(o.recovery.status,'STALE_EVIDENCE');assert.equal(o.execution.status,'NO_EFFECTS_EXECUTED');fs.writeFileSync(f,old);
 }
 const oldOutput=fs.readFileSync(output);fs.writeFileSync(output,'changed');assert.equal(observeProject(root,{slug:'synthetic-story',request,output,previous:base.checkpoint}).recovery.status,'STALE_EVIDENCE');fs.writeFileSync(output,oldOutput);
 const rule=path.join(root,'AGENTS.md'),old=fs.readFileSync(rule);fs.appendFileSync(rule,'\nCHANGED');assert.notEqual(observationBinding(root,project,output).rulesSha256,bind.rulesSha256);
 assert.throws(()=>observeProject(root,{slug:'synthetic-story',request,output,previous:base.checkpoint}),/integrity/i);fs.writeFileSync(rule,old);
 const f=path.join(root,'tools/master-brain-observe.mjs');fs.appendFileSync(f,'\n// runtime change');assert.equal(observeProject(root,{slug:'synthetic-story',request,output,previous:base.checkpoint}).recovery.status,'STALE_EVIDENCE');
}));
test('checkpoint round-trip reuses same observation without duplicate effect or write; tampering blocked',()=>fixture(({root,temp,output})=>{
 const request='lanjutkan project',a=observeProject(root,{slug:'synthetic-story',request,output});
 const f=path.join(temp,'checkpoint.json');assert.equal(saveCheckpoint(root,f,a.checkpoint),'CREATED');const bytes=fs.readFileSync(f);
 const previous=JSON.parse(bytes.toString()),b=observeProject(root,{slug:'synthetic-story',request,output,previous});assert.equal(b.recovery.status,'REUSE_OBSERVATION_NO_DUPLICATE_EFFECT');assert.equal(b.recovery.mayExecute,false);
 assert.equal(saveCheckpoint(root,f,b.checkpoint),'REUSED_NO_WRITE');assert.deepEqual(fs.readFileSync(f),bytes);
 assert.throws(()=>saveCheckpoint(root,path.join(root,'receipt.json'),a.checkpoint),/outside Master/);
 previous.payload.project='other';assert.equal(resumeObservation(previous,b.checkpoint.payload).status,'INVALID_CHECKPOINT');
 assert.equal(observeProject(root,{slug:'synthetic-story',request:'ubah warna S01',output,previous:a.checkpoint}).recovery.status,'DIFFERENT_REQUEST');
}));import {createHash} from 'node:crypto';import {reviewBinding,reviewTemplate,validateDeliveryReview} from '../tools/director-delivery-review.mjs';

test('phase 1.1: coordinated targets and ranges cannot silently narrow scope',()=>fixture(({root,project,put,m})=>{
 m.segments=[1,2,3,4,5].map(n=>({id:'Synthetic-S0'+n,title:'S0'+n+' Synthetic',startFrame:(n-1)*30,durationInFrames:30}));m.durationInFrames=150;put(project,'motiongraphic-video.json',m);
 for(const [request,ids] of [['perbaiki tangan scene 3 dan 4',[3,4]],['perbaiki tangan S03–S05',[3,4,5]],['perbaiki tangan scene 3 sampai 5',[3,4,5]],['perbaiki tangan scene 3, 4 dan 5',[3,4,5]]]){
  const r=observeProject(root,{slug:'synthetic-story',request});assert.deepEqual(recognize(request).sceneNumbers,ids);assert.deepEqual(r.target.scenes,ids.map(n=>'Synthetic-S0'+n));assert.equal(r.target.scene,null);assert.equal(r.target.ambiguous,true);assert.equal(r.scope.permittedProposal,'Diagnosis only; no edit scope authorized.');assert.equal(r.execution.status,'NO_EFFECTS_EXECUTED');
 }
 for(const request of ['perbaiki tangan S05–S03','perbaiki tangan S03–S99','perbaiki tangan scene 3 dan berikutnya','perbaiki tangan S99']){
  const r=observeProject(root,{slug:'synthetic-story',request});assert.equal(r.target.ambiguous,true);assert.equal(r.target.scene,null);
 }
}));
test('phase 1.1: negatives are constraints, unsupported acting stays diagnosis-only',()=>fixture(({root,project,put,m})=>{
 m.segments.push({id:'Synthetic-S03',title:'S03 Synthetic',startFrame:60,durationInFrames:30},{id:'Synthetic-S04',title:'S04 Synthetic',startFrame:90,durationInFrames:30});m.durationInFrames=120;put(project,'motiongraphic-video.json',m);
 const read=request=>observeProject(root,{slug:'synthetic-story',request});
 let r=read('jangan ubah warna S03, perbaiki ekspresinya');
 assert.notEqual(r.intent,'color');assert.equal(r.target.ambiguous,true);assert.equal(r.target.scene,null);assert.ok(r.scope.constraints.some(c=>c.aspect==='color'&&c.sceneIds.includes('Synthetic-S03')));assert.equal(r.scope.permittedProposal,'Diagnosis only; no edit scope authorized.');
 r=read('perbaiki tangan S03 tanpa mengubah warna');assert.equal(r.intent,'hand');assert.equal(r.target.scene,'Synthetic-S03');assert.equal(r.target.ambiguous,false);assert.ok(r.scope.constraints.some(c=>c.aspect==='color'&&c.global));
 r=read('perbaiki tangan S03, jangan ubah S04');assert.equal(r.target.scene,'Synthetic-S03');assert.ok(r.scope.constraints.some(c=>c.aspect==='all'&&c.sceneIds.includes('Synthetic-S04')));
 for(const request of ['jangan ubah tangan S03','perbaiki tangan S03, jangan ubah tangan S03','perbaiki tangan S03 tanpa mengubah ekspresi','perbaiki tangan S03 dan ekspresi','jangan ubah warna S99, perbaiki tangan S03','jangan lupa perbaiki tangan S03','perbaiki tangan S03, jangan ubah apa pun S03']){
  assert.equal(read(request).target.ambiguous,true,request);
 }
 assert.equal(read('perbaiki tangan S03').target.scene,'Synthetic-S03');
}));
test('phase 1.1: scene identity is explicit, not ordinal; gaps/conflicts are fail closed',()=>fixture(({root,project,put,m})=>{
 m.segments=[{id:'Synthetic-S01',title:'S01 First',startFrame:0,durationInFrames:30},{id:'Synthetic-S03',title:'S03 Third',startFrame:30,durationInFrames:30},{id:'Synthetic-S04',title:'S04 Fourth',startFrame:60,durationInFrames:30}];m.durationInFrames=90;put(project,'motiongraphic-video.json',m);
 const read=request=>observeProject(root,{slug:'synthetic-story',request});
 assert.equal(read('perbaiki tangan S03').target.scene,'Synthetic-S03');assert.equal(read('perbaiki tangan S02').target.ambiguous,true);
 m.segments[2].title='S03 Conflicting';put(project,'motiongraphic-video.json',m);assert.equal(read('perbaiki tangan S03').target.ambiguous,true);
 m.segments[2].title='S04 Fourth';m.segments.push({id:'SyntheticOutro',title:'S05 Logo',startFrame:90,durationInFrames:30});m.durationInFrames=120;put(project,'motiongraphic-video.json',m);assert.equal(read('perbaiki tangan S05').target.scene,'SyntheticOutro');
}));
test('phase 1.1: QA report changes invalidate observation checkpoint even without supplied receipt',()=>fixture(({root,project,put})=>{
 const request='lanjutkan project',a=observeProject(root,{slug:'synthetic-story',request});put(project,'QA-REPORT.md','New synthetic finding: review required');
 const b=observeProject(root,{slug:'synthetic-story',request,previous:a.checkpoint});assert.equal(b.recovery.status,'STALE_EVIDENCE');assert.notEqual(b.binding.qaReportSha256,a.binding.qaReportSha256);assert.equal(b.execution.autoRender,false);
}));
test('phase 1.1: a structurally valid receipt is not actual file verification or visual ACC',()=>fixture(({root,project,temp,output,put,m})=>{
 const reportPath=path.join(temp,'report.json'),receiptPath=path.join(temp,'receipt.json');
 const binding=reviewBinding(root,project,output),page={page:1,frames:[0,15,29].map(globalFrame=>({globalFrame})),color:'color.fixture',grayscale:'gray.fixture'};
 const hash=s=>createHash('sha256').update(s).digest('hex');page.colorSha256=hash('color bytes');page.grayscaleSha256=hash('gray bytes');
 const report={reviewBinding:binding,frameOffset:0,frames:30,results:[{level:'OK',area:'render',msg:'Synthetic fixture only'}],directorEvidence:{status:'generated_for_manual_review',pages:[page]}};
 const receipt=reviewTemplate(report,m);receipt.playback={status:'PASS',observed:'Synthetic playback observation only for testing this policy'};receipt.reviewedPages=[1];
 const notes={'story-attention':'Window reflection guides the eye toward the unopened envelope','world-camera':'The aligned chair sits visibly beside the open doorway','anatomy-contact':'Thumb overlaps the rim without crossing the ceramic dish','material-depth':'Diffuse soft light reveals fabric folds along the shoulder','caption-composition':'Subtitle leaves breathing room beneath the copper brass lamp','motion-continuity':'The fixed door hinge remains anchored across the cut'};
 for(const c of receipt.checks){c.status='PASS';c.openMajor=false;c.observed=notes[c.lens];c.frames=[0,15,29]}
 assert.equal(validateDeliveryReview(report,m,receipt,binding).ok,true);
 put(temp,'report.json',report);put(temp,'receipt.json',receipt);
 const req={slug:'synthetic-story',request:'lanjutkan project',output,report:reportPath,receipt:receiptPath};
 let r=observeProject(root,req);assert.equal(r.evidence.receiptStructureValid,true);assert.equal(r.evidence.evidenceFilesVerified,false);assert.equal(r.evidence.verified,false);assert.equal(r.evidence.status,'REVIEW_BLOCKED');
 const blockedEdit=observeProject(root,{...req,request:'revisi tangan S01'});
 assert.equal(blockedEdit.evidence.status,'REVIEW_BLOCKED');assert.match(blockedEdit.scope.permittedProposal,/no edit scope authorized/);assert.match(blockedEdit.nextAction,/Review receipt structure/);assert.equal(blockedEdit.execution.autoApply,false);
 put(temp,'color.fixture','color bytes');put(temp,'gray.fixture','gray bytes');r=observeProject(root,{...req,previous:r.checkpoint});
 assert.equal(r.evidence.receiptStructureValid,true);assert.equal(r.evidence.evidenceFilesVerified,true);assert.equal(r.evidence.verified,false);assert.equal(r.recovery.status,'STALE_EVIDENCE');
 const previous=r.checkpoint;put(temp,'gray.fixture','altered fixture');r=observeProject(root,{...req,previous});assert.equal(r.evidence.evidenceFilesVerified,false);assert.equal(r.recovery.status,'STALE_EVIDENCE');
}));


test('phase 1.1: common Indonesian negation, postposed protection and exceptions fail closed',()=>fixture(({root,project,put,m})=>{
 m.segments.push({id:'Synthetic-S03',title:'S03 Synthetic',startFrame:60,durationInFrames:30},{id:'Synthetic-S04',title:'S04 Synthetic',startFrame:90,durationInFrames:30});m.durationInFrames=120;put(project,'motiongraphic-video.json',m);
 const read=request=>observeProject(root,{slug:'synthetic-story',request});
 for(const request of ['tidak usah ubah warna S03, perbaiki tangan S04','gak perlu ubah warna S03, perbaiki tangan S04','warna S03 jangan diubah, perbaiki tangan S04']){
  const r=read(request);assert.equal(r.intent,'hand',request);assert.equal(r.target.scene,'Synthetic-S04',request);assert.ok(r.scope.constraints.some(c=>c.aspect==='color'&&c.sceneIds.includes('Synthetic-S03')),request);
 }
 for(const request of ['perbaiki tangan S03 kecuali bagian jari','perbaiki tangan S03 kecuali 4','perbaiki tangan S03, jangan ubah scene berikutnya']){
  assert.equal(read(request).target.ambiguous,true,request);
 }
 const r=read('jangan ubah warna S03 dan 4');assert.equal(r.intent,'unknown');assert.deepEqual(r.scope.constraints[0].sceneIds,['Synthetic-S03','Synthetic-S04']);
}));

