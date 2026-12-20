import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewTemplate,validateDeliveryReview} from '../tools/director-delivery-review.mjs';
// Synthetic fixture tests structure only, never actual visual approval.
const binding={sourceSha256:'a',videoSha256:'b',masterRulesSha256:'c'};
const manifest={segments:[{id:'S01',startFrame:0,durationInFrames:30},{id:'S02',startFrame:30,durationInFrames:30},{id:'S03',startFrame:60,durationInFrames:30}]};
const report={reviewBinding:binding,frameOffset:27,frames:35,results:[{level:'OK',area:'render',msg:'Matches requested duration'}],directorEvidence:{status:'generated_for_manual_review',pages:[{page:1,frames:[27,29,30,45,59,60,61].map(globalFrame=>({globalFrame}))}]}};
function good(){const t=reviewTemplate(report,manifest);t.playback={status:'PASS',observed:'Synthetic fixture observation, not real inspection'};t.reviewedPages=[1];for(const c of t.checks){c.status='PASS';c.openMajor=false;c.observed=c.scene+' '+c.lens+' foreground shadow frames the character and draws attention to the window';c.frames=c.scene==='S01'?[27,29]:c.scene==='S02'?[30,45,59]:[60,61]}return t}
test('new template always blocks until real review evidence supplied',()=>assert.equal(validateDeliveryReview(report,manifest,reviewTemplate(report,manifest),binding).ok,false));
test('synthetic complete evidence permits scoped review only',()=>assert.equal(validateDeliveryReview(report,manifest,good(),binding).ok,true));
test('major or failed lens blocks technically valid output',()=>{let r=good();r.checks[0].status='FAIL';r.checks[0].openMajor=true;assert.equal(validateDeliveryReview(report,manifest,r,binding).ok,false)});
test('stale source, rules, or MP4 cannot reuse approval evidence',()=>{for(const k of Object.keys(binding))assert.equal(validateDeliveryReview(report,manifest,good(),{...binding,[k]:'changed'}).ok,false)});
test('missing frame/page/lens/playback and false N/A block',()=>{for(const mutate of [r=>r.reviewedPages=[],r=>r.checks.pop(),r=>r.checks[0].frames=[999],r=>r.playback.status='NOT_TESTED',r=>r.checks[0].status='N/A',r=>r.checks[0].openMajor=true]){const r=good();mutate(r);assert.equal(validateDeliveryReview(report,manifest,r,binding).ok,false)}});
test('technical fail or wrong scope remains blocked',()=>{assert.equal(validateDeliveryReview({...report,results:[{level:'FAIL'}]},manifest,good(),binding).ok,false);let r=good();r.frames=34;assert.equal(validateDeliveryReview(report,manifest,r,binding).ok,false)});

test('generic notes and notes duplicated despite punctuation block',()=>{
 for (const observed of ['Semua sudah bagus sesuai standar',good().playback.observed.toUpperCase()+'!!!']){
  const t=good();t.checks[0].observed=observed;
  assert.match(validateDeliveryReview(report,manifest,t,binding).errors.join(' '),/Generic or duplicate/);
 }
});
test('continuity requires time-separated proof',()=>{
 const t=good();t.checks.find(x=>x.scene==='S02'&&x.lens==='motion-continuity').frames=[30];
 assert.match(validateDeliveryReview(report,manifest,t,binding).errors.join(' '),/temporally separated/);
});
test('anatomy N/A needs a distinct scene-specific absence reason',()=>{
 const t=good(),row=t.checks.find(x=>x.lens==='anatomy-contact');row.status='N/A';
 assert.match(validateDeliveryReview(report,manifest,t,binding).errors.join(' '),/scene-specific absence/);
 row.naReason='Tidak ada karakter atau anggota tubuh di insert cangkir';
 assert.equal(validateDeliveryReview(report,manifest,t,binding).ok,true);
});
test('empty and warning-only render results cannot pass',()=>{
 for(const results of [[],[{level:'WARN',area:'scope',msg:'Synthetic warning'}]])assert.match(validateDeliveryReview({...report,results},manifest,good(),binding).errors.join(' '),/Technical render QA/);
});
test('rendered risk proof binds all phases to proper lens and receipt digest',()=>{
 const r={...report,directorRiskProof:[{scene:'S02',kind:'CONTACT',frames:[30,45,59]}]},t={...good(),evidenceSha256:reviewTemplate(r,manifest).evidenceSha256};
 assert.equal(validateDeliveryReview(r,manifest,t,binding).ok,true);
 t.checks.find(x=>x.scene==='S02'&&x.lens==='anatomy-contact').frames=[30,45];
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Required rendered risk frames/);
 assert.match(validateDeliveryReview(r,manifest,good(),binding).errors.join(' '),/scope\/hash mismatch/);
});
test('benchmark binds source identity and candidate frames',()=>{
 const r={...report,directorBenchmark:{registrySha256:'fixture',scenes:[{scene:'S02',reference:'REF-01',referenceFrames:[100,115],proof:{frames:[30,59]}}]}};
 const t={...good(),evidenceSha256:reviewTemplate(r,manifest).evidenceSha256,benchmarkComparisons:[{scene:'S02',reference:'REF-01',referenceFrames:[100,115],frames:[30,59],observed:'Candidate preserves soft falloff on the doorway while keeping Mama readable',decision:'PASS'}]};
 assert.equal(validateDeliveryReview(r,manifest,t,binding).ok,true);
 t.benchmarkComparisons[0].referenceFrames=[999];
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Benchmark comparison/);
});
