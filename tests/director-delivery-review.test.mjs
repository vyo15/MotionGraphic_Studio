import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewTemplate,validateDeliveryReview} from '../tools/director-delivery-review.mjs';
// Synthetic fixture tests structure only, never actual visual approval.
const binding={sourceSha256:'a',videoSha256:'b',masterRulesSha256:'c'};
const manifest={segments:[{id:'S01',startFrame:0,durationInFrames:30},{id:'S02',startFrame:30,durationInFrames:30},{id:'S03',startFrame:60,durationInFrames:30}]};
const report={reviewBinding:binding,frameOffset:27,frames:35,results:[{level:'OK',area:'render',msg:'Matches requested duration'}],directorEvidence:{status:'generated_for_manual_review',pages:[{page:1,frames:[27,29,30,45,59,60,61].map(globalFrame=>({globalFrame}))}]}};
const notes={
 'story-attention':['Window reflection steers the eye toward the unopened letter','Dark shape on the table becomes clear before the camera moves','Glance toward the empty doorway gives focus to the pause'],
 'world-camera':['First frame shows the left chair standing beyond the threshold','A low aligned horizon keeps the viewer seated beside Mama','After the cut the door hinge stays on the original axis'],
 'anatomy-contact':['The thumb follows the curved edge of the nearest cup','Bent sleeve meets the visible wrist without intersecting the dish','Flat palm rests over cloth but remains clear of the folder'],
 'material-depth':['The rim catches a pale reflection over the pottery shadow','Diffuse lamp strikes table grain without flattening the layered cloth','Layered shading distinguishes the scarf edge from the plain wall'],
 'caption-composition':['The opening subtitle fits between the viewer and the sheet','Speech line remains below the illuminated edge of her jacket','The final caption leaves clear breathing space above the cup'],
 'motion-continuity':['The stationery remains still when the hands enter the frame','Framing remains fixed while the narrator slowly moves the paper','The dark door stays anchored through the short closing hold'],
};
function good(){const t=reviewTemplate(report,manifest);t.playback={status:'PASS',observed:'Synthetic fixture observation, not real inspection'};t.reviewedPages=[1];for(const c of t.checks){c.status='PASS';c.openMajor=false;const i=manifest.segments.findIndex(x=>x.id===c.scene);c.observed=notes[c.lens][i];c.frames=c.scene==='S01'?[27,29]:c.scene==='S02'?[30,45,59]:[60,61]}return t}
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
 const r={...report,directorCreativePreflight:{status:'COMPLETE',storyboardSha256:'c'.repeat(64),scenes:[{scene:'S02',receiptSha256:'a'.repeat(64),animatic:null}]},directorBenchmark:{registrySha256:'fixture',scenes:[{scene:'S02',reference:'REF-01',referenceFrames:[100,115],proof:{frames:[30,59]}}]}};
 const t={...good(),evidenceSha256:reviewTemplate(r,manifest).evidenceSha256,creativePreflight:reviewTemplate(r,manifest).creativePreflight,benchmarkComparisons:[{scene:'S02',reference:'REF-01',referenceFrames:[100,115],frames:[30,59],observed:'Candidate preserves soft falloff on the doorway while keeping Mama readable',decision:'PASS'}]};
 assert.equal(validateDeliveryReview(r,manifest,t,binding).ok,true);
 const b=r.directorBenchmark.scenes[0],limited={...b,referenceStatus:'limited-draft-study',referenceScope:'Thumb on paper and visible edge contact only.',referenceExclusions:'Not a model of cylindrical grip or scene approval.'};
 const rr={...r,directorBenchmark:{...r.directorBenchmark,scenes:[limited]}},lt=reviewTemplate(rr,manifest),row=lt.benchmarkComparisons[0];
 Object.assign(row,{frames:[30,59],observed:t.benchmarkComparisons[0].observed,decision:'PASS'});
 const bounded={...t,evidenceSha256:lt.evidenceSha256,benchmarkComparisons:[row]};
 assert.match(validateDeliveryReview(rr,manifest,bounded,binding).errors.join(' '),/scope\/exclusions not acknowledged/);
 Object.assign(row,{scopeApplied:'The visible thumb overlaps the report edge only as a paper contact',limitations:'This does not establish how fingers should wrap around a cylindrical cup'});
 assert.equal(validateDeliveryReview(rr,manifest,bounded,binding).ok,true);
 row.referenceExclusions='all grips approved';assert.match(validateDeliveryReview(rr,manifest,bounded,binding).errors.join(' '),/scope\/exclusions not acknowledged/);
 t.benchmarkComparisons[0].referenceFrames=[999];
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Benchmark comparison/);
});

test('lens and scene relabeling cannot distinguish otherwise duplicated synthetic observations',()=>{
 const t=good();
 for(const row of t.checks)row.observed=row.scene+' '+row.lens+' foreground shadow frames the character and draws attention to the window';
 assert.match(validateDeliveryReview(report,manifest,t,binding).errors.join(' '),/Generic or duplicate observation/);
});
test('benchmark receipts require bound scoped creative preflight and actual animatic inspection',()=>{
 const r={...report,directorBenchmark:{scenes:[{scene:'S02',reference:'TK-INSERT',referenceFrames:[3],proof:{frames:[30,45,59]}}]},directorCreativePreflight:{status:'COMPLETE',storyboardSha256:'c'.repeat(64),scenes:[{scene:'S02',receiptSha256:'a'.repeat(64),animatic:{sha256:'b'.repeat(64),startFrame:30,endFrameExclusive:60,frames:30}}]}};
 const tpl=reviewTemplate(r,manifest),t={...good(),evidenceSha256:tpl.evidenceSha256,creativePreflight:tpl.creativePreflight,benchmarkComparisons:[{scene:'S02',reference:'TK-INSERT',referenceFrames:[3],frames:[30,45,59],observed:'Candidate keeps the sheet visible while using quieter area to hold attention',decision:'PASS'}]};
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Animatic actual/);
 Object.assign(t.creativePreflight[0].animatic,{status:'PASS',reviewedRange:[30,60],observed:'The first tilt drifts off the reader and then the eye settles before speech enters',decision:'KEEP'});
 assert.equal(validateDeliveryReview(r,manifest,t,binding).ok,true);
 t.creativePreflight[0].receiptSha256='g'.repeat(64);assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Stale\/missing Creative Preflight/);
 const missing={...r,directorCreativePreflight:null},mt=reviewTemplate(missing,manifest);
 assert.match(validateDeliveryReview(missing,manifest,{...t,evidenceSha256:mt.evidenceSha256,creativePreflight:[]},binding).errors.join(' '),/Missing\/invalid bound Creative/);
});

test('multi-window review requires distinct observations and evidence for every window',()=>{
 const base={scene:'S02',receiptSha256:'a'.repeat(64),animatic:null,animatics:[
  {sha256:'b'.repeat(64),startFrame:30,endFrameExclusive:48,frames:18},
  {sha256:'d'.repeat(64),startFrame:44,endFrameExclusive:60,frames:16},
 ]};
 const r={...report,directorBenchmark:{scenes:[{scene:'S02',reference:'TK-INSERT',referenceFrames:[3],proof:{frames:[30,45,59]}}]},directorCreativePreflight:{status:'COMPLETE',storyboardSha256:'c'.repeat(64),scenes:[base]}};
 const tpl=reviewTemplate(r,manifest),t={...good(),evidenceSha256:tpl.evidenceSha256,creativePreflight:tpl.creativePreflight,benchmarkComparisons:[{scene:'S02',reference:'TK-INSERT',referenceFrames:[3],frames:[30,45,59],observed:'Candidate keeps the sheet visible while using quieter area to hold attention',decision:'PASS'}]};
 const windows=t.creativePreflight[0].animatics;
 Object.assign(windows[0],{status:'PASS',reviewedRange:[30,48],observed:'The first tilt drifts off the reader before speech enters',decision:'KEEP'});
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/window 2/);
 Object.assign(windows[1],{status:'PASS',reviewedRange:[44,60],observed:'Her shoulder settles while the paper stops moving beside the lamp',decision:'KEEP'});
 assert.equal(validateDeliveryReview(r,manifest,t,binding).ok,true);
 windows[1].observed=windows[0].observed;
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/window 2/);
});
test('actual per-actor review rejects blank template, stale source, missing frames and duplicated observation',()=>{
 const character={actor:'mama',sourceSha256:'d'.repeat(64),frames:[30,45,59],mode:'still'};
 const r={...report,directorBenchmark:{scenes:[{scene:'S02',reference:'TK-REACTION',referenceFrames:[3],proof:{frames:[30,45,59]}}]},directorCreativePreflight:{status:'COMPLETE',storyboardSha256:'c'.repeat(64),scenes:[{scene:'S02',receiptSha256:'a'.repeat(64),animatic:null,characters:[character]}]}};
 const tpl=reviewTemplate(r,manifest),t={...good(),evidenceSha256:tpl.evidenceSha256,creativePreflight:tpl.creativePreflight,benchmarkComparisons:[{scene:'S02',reference:'TK-REACTION',referenceFrames:[3],frames:[30,45,59],observed:'Candidate keeps the jaw readable throughout the quiet response near the lamp',decision:'PASS'}]};
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Actual character proof incomplete/);
 const a=t.creativePreflight[0].characters[0];Object.assign(a,{status:'PASS',openMajor:false,frames:[30,45,59],identity:'The mature jaw and wider rounded shoulders remain unique after the head turns',mechanics:'Neck overlap remains visible and both palms sit directly on the sofa cushion',material:'Window key illumination crosses the cloth while the inner elbow shading fades gradually',acting:'Eyes lower after the sentence and both shoulders stop before the silence',headwear:'The scarf wraps over both ears and hangs across the chest without sharp folds'});
 assert.equal(validateDeliveryReview(r,manifest,t,binding).ok,true);
 a.frames=[30,45];assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Actual character proof incomplete/);
 a.frames=[30,45,59];a.sourceSha256='e'.repeat(64);assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Actual character proof incomplete/);
 a.sourceSha256=character.sourceSha256;a.headwear=a.identity;assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Character headwear/);
});
test('performance review requires actual silent, VO/provisional, listener, POV and subtext evidence',()=>{
 const perf={mode:'hold',focal:'pov',frames:[30,45,59],audioMode:'provisional'};
 const r={...report,directorBenchmark:{scenes:[{scene:'S02',reference:'TK-SUBTEXT',referenceFrames:[3],proof:{frames:[30,45,59]}}]},directorCreativePreflight:{status:'COMPLETE',storyboardSha256:'c'.repeat(64),scenes:[{scene:'S02',receiptSha256:'a'.repeat(64),animatic:null,performance:perf}]}};
 const tpl=reviewTemplate(r,manifest),t={...good(),evidenceSha256:tpl.evidenceSha256,creativePreflight:tpl.creativePreflight,benchmarkComparisons:[{scene:'S02',reference:'TK-SUBTEXT',referenceFrames:[3],frames:[30,45,59],observed:'Candidate holds the uncertainty as the eyes search across a quiet face',decision:'PASS'}]};
 assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Actual performance evaluation incomplete/);
 const v=t.creativePreflight[0].performance;Object.assign(v,{frames:[30,45,59],status:'PASS',openMajor:false,silentStatus:'PASS',silentObserved:'Without narration the little look down reads as hesitation before the response',audioStatus:'PROVISIONAL',audioObserved:'Guide timing retains the pause before words arrive; recorded audio remains unverified',reactionObserved:'The second listener glances toward the speaker but leaves the hands quiet',povObserved:'The narrator framing stays at seated eye level while the paper is held steady',subtextObserved:'No inserted payment or facial villain cue assigns a hidden motive to the parent'});
 assert.equal(validateDeliveryReview(r,manifest,t,binding).ok,true);
 v.audioStatus='PASS';assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Actual performance evaluation incomplete/);
 v.audioStatus='PROVISIONAL';v.subtextObserved=v.povObserved;assert.match(validateDeliveryReview(r,manifest,t,binding).errors.join(' '),/Performance subtextObserved/);
});
