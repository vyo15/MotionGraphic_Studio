import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {createHash} from 'node:crypto';
import {compileActingDirection} from '../tools/master-brain-acting-direction.mjs';
import {compileCreativeExperiment,createCreativeDirection} from '../tools/master-brain-creative.mjs';
import {sampleActingTrack,sampleActingVariant} from '../templates/production-toolkit/src/pov/directed-acting-track.mjs';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mbh71-acting-'));
fs.mkdirSync(path.join(dir,'src/scenes'),{recursive:true});
const renderer=path.join(dir,'src/scenes/Fixture.tsx'),src='id="mother" id="child" cue-message cue-reply focus-phone focus-cup fixed-bust gaze-X gaze-Y upper-lid lower-lid tilt nod breath lean shoulder weight';
fs.writeFileSync(renderer,src);
const source={path:'src/scenes/Fixture.tsx',sha256:createHash('sha256').update(src).digest('hex')};
const scene='PilotS03',story={timeline:{fps:30},scenes:[{id:scene,startFrame:0,endFrameExclusive:180}],beats:[{scene:'S03',startFrame:30,endFrame:80,textSha256:'source-beat'}]};
const o={intent:'expression',requestPurpose:'EXPERIMENT',requestMode:'EXPERIMENT_PROPOSAL_ONLY',target:{project:'mbh-pilot-acting',scenes:[scene],ambiguous:false},scope:{constraints:[]},candidateReferences:[],approvalClaims:[]};
const brief={schemaVersion:1,kind:'synthetic-comprehension-pilot',project:o.target.project,sceneId:scene,startFrame:0,endFrameExclusive:180,fps:30,triggerFrame:30,readableText:'Ma, malam ini aku nggak bisa pulang.',readingWordsPerSecond:4.2,controlReactionFrame:48,reactionDurationFrames:24,facts:['Provided message arrived'],unknowns:['Reason for absence'],emotionalHypothesis:'restrained-disappointment',character:Object.fromEntries(['identity','silhouette','prop','continuity','habit','proportion','expressionBaseline'].map(x=>[x,'fixture '+x])),
 actingDirection:{schemaVersion:1,actorId:'mother',actorRole:'reader',source,cue:{id:'message',marker:'cue-message',kind:'readable-message'},focus:{from:{id:'phone',marker:'focus-phone'},to:{id:'cup',marker:'focus-cup'}},support:{kind:'bust-fixed-base',marker:'fixed-bust',activeContact:false},controls:{
 gazeX:{delta:1.5,baselineRange:[-.72,-.72],marker:'gaze-X'},gazeY:{delta:.2,baselineRange:[.72,.72],marker:'gaze-Y'},upperLid:{delta:.4,baselineRange:[0,0],marker:'upper-lid'},headTilt:{delta:2,baselineRange:[-1.5,-1.5],marker:'tilt'},breath:{delta:2,baselineRange:[-.72,.72],marker:'breath'},bodyLean:{delta:4.5,baselineRange:[0,0],marker:'lean'}},requestedVariants:['GAZE_SHIFT','EYELID_RESPONSE','HEAD_RESPONSE','BREATH_RELEASE','POSTURE_RESPONSE']}};
const d={canAssess:true};
const run=(b=brief,obs=o,st=story)=>createCreativeDirection(obs,st,d,b,{projectDir:dir});
const get=(r,id)=>r.actingDirection.variants.find(x=>x.id===id);
test('source-bound alternatives: comprehension, separate gaze/eyelid/head/breath/posture, support and original legacy experiment unchanged',()=>{
 const r=run();assert.equal(r.experiment.renderParameters.control.reactionStart,48);assert.equal(r.experiment.renderParameters.timing.reactionStart,80);assert.equal(r.experiment.renderParameters.acting.strength,.48);const a=r.actingDirection;
 assert.equal(a.status,'ACTING_DIRECTION_PROPOSED_NOT_APPLIED');assert.equal(a.binding.source.sha256,source.sha256);assert.equal(a.storyComprehension.authorReadingHypothesisFrame,80);assert.equal(a.storyComprehension.cueFrame,30);assert.equal(a.storyComprehension.sourceBeatRefs.length,1);
 assert.deepEqual(a.variants.map(v=>v.id),['CONTROL_HOLD','GAZE_SHIFT','EYELID_RESPONSE','HEAD_RESPONSE','BREATH_RELEASE','POSTURE_RESPONSE']);assert.deepEqual(get(r,'CONTROL_HOLD').tracks,[]);
 const gaze=get(r,'GAZE_SHIFT');assert.equal(gaze.onset,104);assert.equal(gaze.peak,119);assert.deepEqual(gaze.attention,{from:'phone',to:'cup'});assert.deepEqual(gaze.tracks.map(t=>t.channel),['gazeX','gazeY']);
 assert.equal(get(r,'POSTURE_RESPONSE').tracks.length,1);assert.ok(get(r,'POSTURE_RESPONSE').needsActualSupportReview);assert.equal(a.review.rendered,false);assert.equal(a.review.geometryVerified,false);assert.equal(a.review.listenerInterpretationVerified,false);assert.equal(a.autoApproval,false);assert.equal(a.autoApply,false);assert.equal(a.autoRender,false);
 for(const v of a.variants.slice(1))for(const t of v.tracks){assert.equal(sampleActingTrack(t,79),0);assert.equal(sampleActingTrack(t,v.onset),0);assert.equal(t.keys.at(-1).frame,179);}
});
test('deterministic additive sampler; no camera/hand/audio channels, duplicate controls rejected',()=>{
 const g=get(run(),'GAZE_SHIFT');assert.deepEqual(sampleActingVariant(g,103),{gazeX:0,gazeY:0});const peak=sampleActingVariant(g,119);assert.deepEqual(peak,{gazeX:1.5,gazeY:.2});const mid=sampleActingVariant(g,112);assert.ok(mid.gazeX>0&&mid.gazeX<1.5);assert.deepEqual(sampleActingVariant(g,112),mid);assert.throws(()=>sampleActingVariant({...g,tracks:[g.tracks[0],g.tracks[0]]},112),/Duplicate/);
});
test('listener response follows the reply and uses one body channel only',()=>{
 const b={...brief,emotionalHypothesis:'quiet-concern',triggerFrame:78,readableText:'Belum, Ma.',controlReactionFrame:80,endFrameExclusive:240,actingDirection:{...brief.actingDirection,actorRole:'listener',cue:{id:'reply',kind:'readable-reply',marker:'cue-reply'},focus:{from:{id:'child',marker:'id="child"'}},controls:{bodyLean:{delta:8,baselineRange:[0,0],marker:'lean'}},requestedVariants:['POSTURE_RESPONSE']}};
 const st={...story,scenes:[{id:scene,startFrame:0,endFrameExclusive:240}]},r=run(b,o,st),p=get(r,'POSTURE_RESPONSE');
 assert.equal(r.actingDirection.actor.role,'listener');assert.match(r.actingDirection.actor.listenerResponse,/reply comprehension/);assert.equal(p.onset,104);assert.equal(p.peak,125);assert.equal(p.settle,140);assert.equal(sampleActingVariant(p,125).bodyLean,8);assert.equal(sampleActingVariant(p,140).bodyLean,7);assert.deepEqual(p.attention,{hold:'child'});
});
test('wrong source, source marker or role fail, no render parameters produced',()=>{
 for(const change of [{source:{...source,sha256:'0'.repeat(64)}},{source:{...source,path:'src/../../Fixture.tsx'}},{cue:{id:'message',kind:'readable-message',marker:'nonexistent'}},{actorRole:'listener'},{actorId:'unknown'}]){
 const r=run({...brief,actingDirection:{...brief.actingDirection,...change}});assert.equal(r.actingDirection.status,'ACTING_DIRECTION_BLOCKED');assert.deepEqual(r.actingDirection.variants,[]);}
});
test('body contact, protected geometry and unsupported destinations reject only unsafe alternatives',()=>{
 const s=brief.actingDirection,contact=run({...brief,actingDirection:{...s,support:{...s.support,activeContact:true}}}).actingDirection;assert.equal(contact.status,'ACTING_DIRECTION_PROPOSED_NOT_APPLIED');assert.ok(contact.rejected.some(v=>v.id==='POSTURE_RESPONSE'));assert.ok(contact.variants.some(v=>v.id==='GAZE_SHIFT'));
 const protectedGeom=run(brief,{...o,scope:{constraints:[{aspect:'geometry',sceneIds:[scene],global:false}]}}).actingDirection;assert.ok(protectedGeom.rejected.some(v=>v.id==='POSTURE_RESPONSE'));
 const noTarget=run({...brief,actingDirection:{...s,focus:{from:s.focus.from},requestedVariants:['GAZE_SHIFT']}}).actingDirection;assert.equal(noTarget.status,'ACTING_DIRECTION_BLOCKED');assert.equal(noTarget.variants.length,0);
});
test('scope and approval prevent proposals; no experiment for explanations, revisions or unrelated sound/geometry',()=>{
 for(const obs of [{...o,intent:'sound'},{...o,intent:'geometry'},{...o,requestMode:'APPROVAL_REVIEW_ONLY'},{...o,candidateReferences:['A']},{...o,approvalClaims:[{status:'USER_STATEMENT_UNVERIFIED'}]}])assert.equal(run(brief,obs).actingDirection,null);
 assert.equal(run(brief,{...o,requestPurpose:'EXPLANATION'}).actingDirection.status,'EXPLANATION_ONLY_NO_ACTING_EXPERIMENT');
 assert.equal(run(brief,{...o,requestPurpose:'REVISION'}).actingDirection.status,'REVISION_SCOPE_REQUIRES_SOURCE_ASSESSMENT_NOT_EXPERIMENT');
 assert.equal(run(brief,{...o,approval:{rows:[{id:scene,visualStatus:'ACC / LOCKED'}]}}).actingDirection.status,'ACTING_DIRECTION_BLOCKED');
 assert.equal(run(brief,{...o,scope:{constraints:[{aspect:'expression',global:true}]}}).actingDirection.status,'ACTING_DIRECTION_BLOCKED');
 assert.equal(createCreativeDirection(o,story,d).actingDirection.status,'ACTING_DIRECTION_EVIDENCE_REQUIRED');
});
test('invalid baseline/control, insufficient duration and missing projectDir fail closed',()=>{
 const s=brief.actingDirection,bad={...brief,actingDirection:{...s,controls:{...s.controls,gazeX:{delta:1.9,baselineRange:[-.1,.1],marker:'gaze-X'}}}};assert.equal(run(bad).actingDirection.status,'ACTING_DIRECTION_BLOCKED');
 const shortB={...brief,endFrameExclusive:110},shortSt={...story,scenes:[{id:scene,startFrame:0,endFrameExclusive:110}]};assert.equal(run(shortB,o,shortSt).actingDirection.status,'ACTING_DIRECTION_BLOCKED');
 assert.equal(compileActingDirection(o,story,d,compileCreativeExperiment(o,story,brief),brief).status,'ACTING_DIRECTION_BLOCKED');
});
test.after(()=>fs.rmSync(dir,{recursive:true,force:true}));

