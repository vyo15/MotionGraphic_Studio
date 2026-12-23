import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createHash} from 'node:crypto';
import {selectRuleContext, scopedProjectContext, auditRuleOwnership} from '../tools/master-brain-context.mjs';
import {readJournal,appendBrainEvent,reduceEvaluationLoop,checkAssessment} from '../tools/master-brain-ledger.mjs';
import {evaluateGateSet,buildDecisionState} from '../tools/master-brain.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
function fixture(fn){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mb-arch-'));try{const root=path.join(tmp,'Master'),project=path.join(root,'projects/titipkan-kisah/fixture');fs.mkdirSync(project,{recursive:true});const put=(base,file,data)=>{let p=path.join(base,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof data==='string'?data:JSON.stringify(data));return p};return fn({tmp,root,project,put})}finally{fs.rmSync(tmp,{recursive:true,force:true})}}
test('retrieval reads only selected canonical modules; bounded excerpts retain exact line/hash provenance',()=>fixture(({root,put})=>{
 const a='# Shared\n## Lighting\nKeep light controlled and material hue.\n## Hand contact\nWrist and fingers must meet the supported object.';

 const b='# Motion\n## Hand and contact\nCheck shoulder, wrist, elbow and physical contact.';
 put(root,'a.md',a);put(root,'b.md',b);put(root,'unselected.md','secret test marker not selected');
 const modules=[{path:'a.md',digest:sha(a),status:'REGISTERED_SELECTED'},{path:'b.md',digest:sha(b),status:'REGISTERED_SELECTED'}];
 const c=selectRuleContext(root,modules,'hand','perbaiki tangan S03',{maxChars:400,maxPerModule:200});
 assert.equal(c.sections.length,2);assert.ok(c.usedChars<=400);assert.equal(c.sections[0].sourceSha256,sha(a));assert.ok(c.sections[0].text.includes('Wrist'));assert.ok(!JSON.stringify(c).includes('secret test marker'));assert.equal(c.fullModuleReadClaim,false);
 for(const sec of c.sections){const text=fs.readFileSync(path.join(root,sec.path),'utf8').split(/\r?\n/).slice(sec.startLine-1,sec.endLine).join('\n');assert.equal(sec.text,text);assert.equal(sec.excerptSha256,sha(text))}
 put(root,'a.md','changed');assert.throws(()=>selectRuleContext(root,modules,'hand','tangan',{maxChars:400,maxPerModule:200}),/integrity/i);
}));
test('scoped story context retrieves only explicit target and adjacent continuity pointers, not unrelated narration',()=>fixture(({project,put})=>{
 const m={segments:[{id:'StoryS01',startFrame:0,durationInFrames:30},{id:'StoryS03',startFrame:30,durationInFrames:30},{id:'StoryS04',startFrame:60,durationInFrames:30}]};
 put(project,'motiongraphic-video.json',m);put(project,'src/config/narration.json',{beats:[{startFrame:0,endFrame:30,text:'unrelated first'},{startFrame:30,endFrame:60,text:'target phrase'},{startFrame:60,endFrame:90,text:'unrelated after'}]});
 put(project,'PRODUCTION-STATE.json',{phase:'script-review',decisionLog:[]});const c=scopedProjectContext(project,m,['StoryS03'],{includeNarration:true});
 assert.deepEqual(c.scenes.map(s=>s.id),['StoryS03']);assert.ok(JSON.stringify(c).includes('target phrase'));assert.ok(!JSON.stringify(c).includes('unrelated first'));assert.deepEqual(c.handoffs.map(x=>x.id),['StoryS01','StoryS04']);assert.ok(c.sources.some(x=>x.path==='PRODUCTION-STATE.json'));
 const no=scopedProjectContext(project,m,[],{includeNarration:true});assert.equal(no.beats.length,0);
}));
test('owner audit flags exact repeated policy candidates and uncovered selectors, never deletes rules',()=>fixture(({root,put})=>{
 const text='A deliberately long duplicated policy paragraph with explicit ownership and approval instructions which must never be deleted from a repository by a lexical audit; review the actual content and purpose before consolidation.';
 const a=put(root,'docs/a.md',text),b=put(root,'docs/b.md',text);put(root,'docs/README.md','a.md');put(root,'CHATGPT-READ-FIRST.md','a.md');
 const out=auditRuleOwnership(root,{'docs/a.md':sha(text),'docs/b.md':sha(text)},new Set(['docs/a.md']));
 assert.equal(out.moduleCount,2);assert.equal(out.exactParagraphDuplicates.length,1);assert.equal(out.modules.find(x=>x.path==='docs/b.md').brainRouteCovered,false);assert.equal(fs.readFileSync(a,'utf8'),text);assert.equal(fs.readFileSync(b,'utf8'),text);
}));
test('journal is external, hash chained, idempotent, tamper and partial writes rejected',()=>fixture(({root,tmp})=>{
 const f=path.join(tmp,'memory.jsonl'),e={kind:'OBSERVATION',jobId:'job',planId:'p1',body:{status:'WAITING_EVIDENCE'}};
 const a=appendBrainEvent(root,f,e);assert.equal(a.status,'APPENDED');const after=fs.readFileSync(f,'utf8');assert.equal(appendBrainEvent(root,f,e).status,'REUSED_NO_WRITE');assert.equal(fs.readFileSync(f,'utf8'),after);assert.equal(readJournal(root,f).length,1);
 assert.throws(()=>appendBrainEvent(root,path.join(root,'memory.jsonl'),e),/outside/i);
 fs.appendFileSync(f,'{');assert.throws(()=>readJournal(root,f),/journal|partial|invalid/i);fs.writeFileSync(f,after.replace('WAITING_EVIDENCE','EDIT_APPROVED'));assert.throws(()=>readJournal(root,f),/hash|integrity/i);
}));
test('controlled loop stops on two distinct no-progress evidence records or immediate regression; duplicate evidence not counted',()=>{
 const e=(outcome,digest)=>({kind:'EVALUATION',jobId:'job',body:{rootCause:'CONTACT',outcome,evidenceSha256:digest}});
 assert.equal(reduceEvaluationLoop([e('NO_PROGRESS','a'),e('NO_PROGRESS','a')],'job','CONTACT').state,'RECHECK');
 assert.equal(reduceEvaluationLoop([e('NO_PROGRESS','a'),e('NO_PROGRESS','b')],'job','CONTACT').state,'STOP_NO_PROGRESS');
 assert.equal(reduceEvaluationLoop([e('NO_PROGRESS','a'),e('IMPROVED','b'),e('NO_PROGRESS','c')],'job','CONTACT').state,'RECHECK');
 assert.equal(reduceEvaluationLoop([e('REGRESSION','a')],'job','CONTACT').state,'STOP_REGRESSION');
});
test('assessment is explicit, current-plan bound and verified by actual evidence hash, not ACC',()=>fixture(({root,tmp,put})=>{
 const evidence=put(tmp,'evidence.txt','actual fixture bytes'),f=put(tmp,'assessment.json',{jobId:'j',planId:'p',rootCause:'CONTACT',outcome:'NO_PROGRESS',evidenceFile:'evidence.txt',evidenceSha256:sha('actual fixture bytes')});
 const a=checkAssessment(root,f,{jobId:'j',planId:'p'});assert.equal(a.evidenceSha256,sha('actual fixture bytes'));assert.equal(a.visualVerified,false);assert.throws(()=>checkAssessment(root,f,{jobId:'j',planId:'changed'}),/stale/i);
 fs.writeFileSync(evidence,'changed');assert.throws(()=>checkAssessment(root,f,{jobId:'j',planId:'p'}),/hash/i);
}));
test('gate selection is intent scoped; failures and unknown targets fail closed without mutation',async()=>{
 const calls=[];const f=n=>async()=>{calls.push(n);return {ok:n!=='spatial'}};const validators={addon:f('addon'),motion:f('motion'),spatial:f('spatial'),sound:f('sound'),caption:f('caption'),sync:f('sync')};
 const o={intent:'hand',requestMode:'PROPOSAL_ONLY',requestPurpose:'REVISION',target:{ambiguous:false,scenes:['S03']},scope:{constraints:[]},evidence:{status:'NOT_TESTED'}};
 const g=await evaluateGateSet(o,validators);assert.deepEqual(calls,['addon','motion','spatial']);assert.equal(g.find(x=>x.id==='spatial').status,'FAIL');assert.equal(buildDecisionState(o,g,[]).status,'BLOCKED_STATIC');
 calls.length=0;const blocked={...o,target:{ambiguous:true,scenes:['S03','S04']}};const q=await evaluateGateSet(blocked,validators);assert.equal(calls.length,0);assert.equal(buildDecisionState(blocked,q,[]).status,'BLOCKED_SCOPE');
 const pass=await evaluateGateSet({...o,intent:'color'},{...validators,spatial:async()=>({ok:true})});assert.equal(buildDecisionState({...o,intent:'color'},pass,[]).status,'PROPOSAL_READY_NOT_EDITED');
});


import {recognize} from '../tools/master-brain-observe.mjs';
test('phase 2 adds explicit acting, sound and spatial routes but never combines positive and protected intent implicitly',async()=>{
 const examples=[['revisi ekspresi S03','expression',['addon','motion','spatial']],['revisi sfx S03','sound',['addon','sound']],['audit geometri S03','geometry',['addon','motion','spatial']]];
 for(const [request,kind,expected] of examples){
  assert.equal(recognize(request).kind,kind);
  const calls=[];const validators=Object.fromEntries(['addon','motion','spatial','sound','caption','sync'].map(id=>[id,()=>{calls.push(id);return {ok:true}}]));
  const gates=await evaluateGateSet({intent:kind,target:{ambiguous:false,scenes:['S03']},scope:{constraints:[]},evidence:{status:'NOT_TESTED'}},validators);
  assert.deepEqual(calls,expected);assert.ok(gates.every(g=>g.status==='PASS'));
 }
 assert.notEqual(recognize('jangan ubah warna S03, perbaiki ekspresinya').kind,'color');
 assert.equal(recognize('perbaiki tangan S03 dan ekspresi').kind,'unknown');
 assert.equal(recognize('perbaiki tangan S03 tanpa mengubah ekspresi').issues.includes('UNSUPPORTED_PROTECTION'),true);
});


test('phase 2 consolidates identical excerpts without losing provenance, audit line locations are exact',()=>fixture(({root,put})=>{
 const paragraph='A deliberately long identical production instruction that remains a canonically protected handoff when both selected documents contain it; only context delivery may avoid repeating identical text.';
 const a='\n\n'+paragraph,b='\n\n\n\n'+paragraph;put(root,'docs/a.md',a);put(root,'docs/b.md',b);
 const modules=[{path:'docs/a.md',digest:sha(a),status:'REGISTERED_SELECTED'},{path:'docs/b.md',digest:sha(b),status:'REGISTERED_SELECTED'}];
 const c=selectRuleContext(root,modules,'hand','production instruction',{maxChars:1000,maxPerModule:400});
 // Same exact paragraph is returned once, the second module keeps its own source/line reference.
 assert.equal(c.sections.filter(s=>s.referenceOnly).length,1);assert.equal(c.sections.filter(s=>!s.referenceOnly).length,1);assert.equal(c.coverageComplete,true);
 const audit=auditRuleOwnership(root,{'docs/a.md':sha(a),'docs/b.md':sha(b)},new Set());assert.deepEqual(audit.exactParagraphDuplicates[0].locations.map(x=>x.line),[3,5]);
}));
test('phase 2 routes emotional intent and VO audit without turning a protected script into permission',async()=>{
 for(const [request,kind] of [['audit feel S03','creative'],['audit VO S03','voice']])assert.equal(recognize(request).kind,kind);
 const calls=[];const validators=Object.fromEntries(['addon','motion','spatial','sound','caption','sync'].map(id=>[id,()=>{calls.push(id);return {ok:true}}]));
 let g=await evaluateGateSet({intent:'creative',target:{ambiguous:false,scenes:['S03']},evidence:{status:'NOT_TESTED'}},validators);assert.deepEqual(calls,['addon','motion','spatial']);assert.ok(g.every(x=>x.status==='PASS'));
 calls.length=0;g=await evaluateGateSet({intent:'voice',target:{ambiguous:false,scenes:['S03']},evidence:{status:'NOT_TESTED'}},validators);assert.deepEqual(calls,['addon','sound','caption']);assert.ok(g.every(x=>x.status==='PASS'));
 assert.equal(recognize('ubah naskah dan VO S03').kind,'unknown');
});


import {summarizeProjectHistory} from '../tools/master-brain-ledger.mjs';
test('production memory retains typed preference/partial claims as historical evidence, not an approval or auto rule',()=>fixture(({root,tmp})=>{
 const file=path.join(tmp,'memory.jsonl');const body={projectSlug:'fixture',intent:'creative',requestMode:'DIAGNOSIS_ONLY',targets:['StoryS03'],status:'DIAGNOSIS_READY_NOT_EDITED',constraints:[{aspect:'color',sceneIds:['StoryS03'],global:false,origin:'POSITIVE_FEEDBACK'}],approvalClaims:[{components:['visual'],sceneIds:['StoryS03'],partial:true,conditional:false,status:'USER_STATEMENT_UNVERIFIED'}],candidateReferences:['A'],evidenceStatus:'NOT_TESTED'};
 appendBrainEvent(root,file,{kind:'OBSERVATION',jobId:'job1',planId:'p1',body});appendBrainEvent(root,file,{kind:'OBSERVATION',jobId:'job2',planId:'p2',body:{...body,projectSlug:'other'}});
 const history=summarizeProjectHistory(readJournal(root,file),'fixture','different-plan');assert.equal(history.length,1);assert.equal(history[0].authority,'HISTORICAL_ONLY_NOT_ACC_OR_CURRENT_SCOPE');assert.equal(history[0].freshness,'HISTORICAL_RECHECK_REQUIRED');assert.ok(history[0].constraints.some(c=>c.aspect==='color'));assert.equal(history[0].approvalClaims[0].status,'USER_STATEMENT_UNVERIFIED');
 assert.equal(summarizeProjectHistory(readJournal(root,file),'fixture','p1')[0].freshness,'CURRENT_PLAN_REFERENCE_ONLY');
 assert.throws(()=>appendBrainEvent(root,file,{kind:'OBSERVATION',jobId:'bad',planId:'bad',body:{...body,rawNarration:'do not store'}}),/excessive/);
}));

