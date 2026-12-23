import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recognize,planObservation} from '../tools/master-brain-observe.mjs';
import {buildDecisionState} from '../tools/master-brain.mjs';
import {createCreativeDirection} from '../tools/master-brain-creative.mjs';
const caps=JSON.parse(fs.readFileSync(new URL('../contracts/studio-capabilities.json',import.meta.url)));
const manifest={slug:'mbh-pilot-test',channelProfile:'titipkan-kisah',segments:[7,5,1,6,4,3].map(n=>({id:'PilotS0'+n,title:'S0'+n+' synthetic'}))};
const board={rows:[],warnings:[],warningDetails:[],fullVideoApproval:'pending',progress:{},nextActions:[]};
const story={timeline:{fps:30},scenes:[{id:'PilotS03',startFrame:0,endFrameExclusive:180}],beats:[]};
const brief={schemaVersion:1,kind:'synthetic-comprehension-pilot',project:manifest.slug,sceneId:'PilotS03',startFrame:0,endFrameExclusive:180,fps:30,triggerFrame:30,readableText:'Ma, malam ini aku nggak bisa pulang.',readingWordsPerSecond:4.2,controlReactionFrame:48,reactionDurationFrames:24,facts:['Message sent'],unknowns:['Reason for absence'],emotionalHypothesis:'restrained-disappointment',character:Object.fromEntries(['identity','silhouette','prop','continuity','habit','proportion','expressionBaseline'].map(x=>[x,'fixture '+x]))};
const get=q=>planObservation(manifest,q,board,caps);
const decision=o=>buildDecisionState(o,[{status:'PASS'}],[]);
for(const [q,kind,targets] of [
 ['VO S03 belum di-ACC','voice',[3]],['VO S03 belum saya ACC','voice',[3]],['Saya belum kasih ACC untuk S03','unknown',[3]],
 ['VO S03 blm diacc','voice',[3]],['VO S03 belom di-ACC','voice',[3]],['VO S03 belum resmi dikasih ACC','voice',[3]],
 ['VO scene 3 hingga 5 nggak di-approve','voice',[3,4,5]],['narasi S03, S05 dan S07 belum diberi ACC','voice',[3,5,7]],
 ['saya belum pernah ACC S03','unknown',[3]],['visual S03 gak dapat ACC','unknown',[3]],
 ['VO S03 belum ada ACC','voice',[3]],['VO S03 belum saya setujui','voice',[3]],['saya belum menerima approval S03','unknown',[3]],['VO S03 belum di setujui','voice',[3]]
])test('negative approval: '+q,()=>{
 const r=recognize(q);assert.equal(r.kind,kind);assert.equal(r.requestPurpose,'DIAGNOSIS');assert.equal(r.requestMode,'DIAGNOSIS_ONLY');assert.deepEqual(r.sceneNumbers,targets);assert.deepEqual(r.approvalClaims,[]);assert.equal(r.speechActs[0].type,'APPROVAL_STATUS');
 const p=get(q);assert.deepEqual(p.target.scenes,targets.map(n=>'PilotS0'+n));assert.equal(p.approval.finalStatus,'pending');assert.equal(decision(p).canPropose,false);assert.equal(decision(p).autoApproval,false);
});
test('mixed negative approval and later action preserves status without expanding revision scope',()=>{
 const p=get('VO S03 belum di-ACC, revisi ekspresi S05');assert.equal(p.intent,'expression');assert.deepEqual(p.target.scenes,['PilotS05']);assert.deepEqual(p.approvalClaims,[]);assert.equal(p.speechActs[0].type,'APPROVAL_STATUS');assert.deepEqual(p.speechActs[0].aspects,['voice']);assert.deepEqual(p.speechActs[0].sceneNumbers,[3]);
});
for(const [q,kind,targets,protectedScenes] of [
 ['Warna S03 udah pas, S05 kurang feelnya','creative',[5],[3]],
 ['warna S03 udah pas, yang kurang feelnya','creative',[3],[3]],
 ['warna S03 udah pas, S05-S07 kurang feelnya','creative',[5,6,7],[3]],
 ['warna S03 udah pas, S05, S07 kurang feelnya','creative',[5,7],[3]],
 ['warna S03 udah pas dan S05, S06 dan S07 kurang feelnya','creative',[5,6,7],[3]],
 ['warna S03, S05 dan S07 sudah pas, S04 kurang feelnya','creative',[4],[3,5,7]],
 ['warna S03 udah pas dan S05 kurang','unknown',[5],[3]],
 ['warna S03 udah pas, S05 kurang','unknown',[5],[3]]
])test('scene-scoped praise and complaint: '+q,()=>{
 const p=get(q);assert.equal(p.intent,kind);assert.equal(p.requestMode,'DIAGNOSIS_ONLY');assert.deepEqual(p.target.requestedSceneNumbers,targets);assert.ok(p.scope.constraints.some(c=>c.aspect==='color'&&JSON.stringify(c.sceneNumbers)===JSON.stringify(protectedScenes)&&!c.global));assert.equal(decision(p).canPropose,false);
});
for(const [q,nums] of [
 ['perbaiki tangan S03, S05 dan S07',[3,5,7]], ['perbaiki tangan S03 sampai S05',[3,4,5]],
 ['audit tangan scene 3, 5 dan 7',[3,5,7]], ['audit tangan S03-S05, S07',[3,4,5,7]]
])test('scene list/range retained as one clause: '+q,()=>{
 const p=get(q);assert.equal(p.intent,'hand');assert.deepEqual(p.target.requestedSceneNumbers,nums);assert.equal(p.speechActs.length,1);assert.ok(p.target.reasonCodes.includes('MULTI_TARGET_DIAGNOSIS_ONLY'));assert.equal(decision(p).canPropose,false);
});
test('invalid or alternative range fails closed and preserves explicit scope',()=>{
 const a=get('perbaiki tangan S05-S03');assert.ok(a.target.reasonCodes.includes('INVALID_OR_OVERSIZED_RANGE'));assert.equal(decision(a).canPropose,false);const b=get('audit tangan S03 atau S05');assert.ok(b.target.reasonCodes.includes('ALTERNATIVE_SCENE_TARGETS'));assert.deepEqual(b.target.requestedSceneNumbers,[3,5]);
});
test('explanation, diagnosis, explicit experiment and revision are distinct',()=>{
 const cases=[
 ['Kenapa ekspresi S03 sedih?','EXPLANATION','DIAGNOSIS_ONLY','BRIEF_NOT_RELEVANT'],
 ['jelaskan kenapa ekspresi S03 sedih','EXPLANATION','DIAGNOSIS_ONLY','BRIEF_NOT_RELEVANT'],
 ['audit feel S03','DIAGNOSIS','AUDIT_PROPOSAL','EXPERIMENT_PROPOSED_NOT_APPLIED'],
 ['buat eksperimen ekspresi S03','EXPERIMENT','EXPERIMENT_PROPOSAL_ONLY','EXPERIMENT_PROPOSED_NOT_APPLIED'],
 ['revisi ekspresi S03','REVISION','PROPOSAL_ONLY','BRIEF_NOT_RELEVANT']
 ];
 for(const [q,purpose,mode,expected] of cases){const p=get(q),d=decision(p),e=createCreativeDirection(p,story,d,brief);assert.equal(p.requestPurpose,purpose,q);assert.equal(p.requestMode,mode,q);assert.equal(e.experiment.status,expected,q);assert.equal(e.autoApply,false);assert.equal(e.autoRender,false);assert.equal(e.autoApproval,false);if(expected==='BRIEF_NOT_RELEVANT')assert.equal(e.experiment.renderParameters,null);if(purpose==='EXPERIMENT'){assert.equal(d.canAssess,true);assert.equal(d.canPropose,false);assert.match(p.scope.permittedProposal,/Experiment proposal only/);}}
});
test('no explicit director brief -> no generated parameters; mixed experiment/revision fails closed',()=>{
 const q=get('buat eksperimen ekspresi S03');assert.equal(createCreativeDirection(q,story,decision(q)).experiment,null);const mixed=get('buat eksperimen ekspresi S03, revisi ekspresi S03');assert.ok(mixed.target.reasonCodes.includes('MIXED_EXPERIMENT_AND_REVISION'));assert.equal(decision(mixed).canPropose,false);
});


test('uncertain negative and approval language does not infer a positive claim',()=>{const o=get('VO S03 belum yakin hasilnya layak ACC');assert.deepEqual(o.approvalClaims,[]);assert.equal(o.speechActs[0].type,'APPROVAL_STATUS');assert.ok(o.target.reasonCodes.includes('AMBIGUOUS_APPROVAL_SCOPE'));assert.equal(decision(o).canPropose,false);});
