import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {createHash} from 'node:crypto';
import {recognize,planObservation,collectCoverRoleEvidence} from '../tools/master-brain-observe.mjs';
import {appendBrainEvent,readJournal,summarizeProjectHistory,checkAssessment} from '../tools/master-brain-ledger.mjs';
const caps=JSON.parse(fs.readFileSync(new URL('../contracts/studio-capabilities.json',import.meta.url)));
const board={rows:[],warnings:[],warningDetails:[],fullVideoApproval:'pending',progress:{stage:'script-review'},nextActions:[]};
const manifest={slug:'mbh-op-test',channelProfile:'titipkan-kisah',segments:[{id:'P-S01',title:'S01 Hook'},{id:'P-S03',title:'S03 At home'},{id:'P-S04',title:'S04 Living room'},{id:'P-S05',title:'S05 Doubt'},{id:'P-S06',title:'S06 Cover'},{id:'P-Outro',title:'S07 Outro Logo'}]};
const get=(q,m=manifest)=>planObservation(m,q,board,caps);
const pairs=o=>o.target.pairs.map(x=>[x.aspect,x.sceneIds]);
test('audit and recommendation scopes cannot propose edit and protection does not suppress diagnosis',()=>{
 for(const q of ['audit tangan S03','audit hook S01, jangan ubah apa pun','jangan revisi dulu, audit tangan S03','cek S03, jangan ubah S05']){
  const o=get(q);assert.equal(o.target.ambiguous,false,q);assert.equal(o.requestPurpose,'DIAGNOSIS',q);assert.match(o.scope.permittedProposal,/no edit scope authorized/i,q);
 }
 const rec=get('sarankan ekspresi S05');assert.equal(rec.requestPurpose,'RECOMMENDATION');assert.equal(rec.requestMode,'RECOMMENDATION_ONLY');assert.match(rec.scope.permittedProposal,/no edit scope authorized/i);
});
test('opaque labels retain original letter, references remain unbound unless a valid current project registry exists',()=>{
 for(const [q,labels] of [['Z lebih bagus dari X dan Y',['Z','X','Y']],['saya mau preview yang Z dulu',['Z']],['Z belum saya ACC',['Z']],['bandingkan X dan Y, jangan pilih dulu',['X','Y']]]){
  const o=get(q);assert.deepEqual(o.candidateReferences,labels,q);assert.deepEqual(o.approvalClaims,[],q);assert.equal(o.candidateEvidenceStatus,'REFERENCE_ONLY_NOT_BOUND',q);
 }
 const m={...manifest,candidateReview:{schemaVersion:1,projectSlug:manifest.slug,labels:['X','Y','Z']}};
 const o=get('Z lebih bagus dari X dan Y',m);assert.equal(o.candidateEvidenceStatus,'REGISTERED_LABELS_ONLY_NOT_EVIDENCE_VERIFIED');assert.equal(o.approval.finalStatus,'pending');
 const stale=get('Z lebih bagus dari X dan Y',{...m,candidateReview:{...m.candidateReview,projectSlug:'other'}});assert.equal(stale.candidateEvidenceStatus,'REFERENCE_ONLY_NOT_BOUND');
 const unknown=get('bandingkan X dan W',m);assert.equal(unknown.candidateEvidenceStatus,'REFERENCE_ONLY_NOT_BOUND');
 const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'mb-op-label-')),'journal.jsonl');
 try{const realRoot=path.resolve(process.cwd());const body={projectSlug:'mbh-op-test',candidateReferences:['X','Y','Z'],approvalClaims:[]};
 assert.equal(appendBrainEvent(realRoot,file,{kind:'OBSERVATION',jobId:'a',planId:'b',body}).status,'APPENDED');assert.deepEqual(readJournal(realRoot,file)[0].body.candidateReferences,['X','Y','Z']);}finally{fs.rmSync(path.dirname(file),{recursive:true,force:true});}
});
test('hook, cover, title, outro are distinct and a wrong explicit scene remains a conflict',()=>{
 const h=get('cek hook S01');assert.equal(h.intent,'hook');assert.equal(h.target.scene,'P-S01');
 const c=get('judul cover S07 masih jelek');assert.equal(c.intent,'cover');assert.deepEqual(c.target.scenes,['P-Outro']);assert.ok(c.target.reasonCodes.includes('SCENE_ROLE_CONFLICT'));assert.equal(c.target.ambiguous,true);
 assert.equal(get('revisi cover S06').target.scene,'P-S06');
 const only=get('revisi cover saja, isi video jangan diubah');assert.equal(only.intent,'cover');assert.deepEqual(only.target.scenes,['P-S06']);assert.ok(only.scope.constraints.some(x=>x.aspect==='content'&&x.global));assert.equal(only.target.ambiguous,false);
 assert.equal(get('audit outro S07').intent,'outro');assert.equal(get('audit judul S06').intent,'title');
 const ambiguous=get('revisi cover saja',{...manifest,segments:manifest.segments.filter(x=>x.id!=='P-S06')});assert.equal(ambiguous.target.ambiguous,true);assert.deepEqual(ambiguous.target.scenes,[]);
});
test('colloquial complaint stays diagnosis; explicit edit stays revision; repair shorthand resolves complaint scope',()=>{
 let o=get('gerakan kamera S03 bikin pusing');assert.equal(o.intent,'geometry');assert.equal(o.requestPurpose,'DIAGNOSIS');assert.equal(o.speechActs[0].type,'COMPLAINT');
 assert.equal(get('bikin gerakan kamera S03 lebih halus').requestPurpose,'REVISION');
 o=get('tangannya S03 gk nyatu sama bajunya');assert.equal(o.speechActs[0].type,'COMPLAINT');assert.equal(o.requestPurpose,'DIAGNOSIS');
 o=get('tangan S03 melengkung, tolong beresin');assert.equal(o.requestPurpose,'REVISION');assert.equal(o.target.scene,'P-S03');
 assert.equal(get('tangan S05 ngambang; tolong betulkan').target.scene,'P-S05');
});
test('mixed targets as independent pairs; no Cartesian combinations or implicit edit',()=>{
 const o=get('perbaiki tangan S03 dan ekspresi S05');assert.deepEqual(pairs(o),[['hand',['P-S03']],['expression',['P-S05']]]);assert.equal(o.target.diagnosticOnly,true);assert.equal(o.target.ambiguous,true);
 assert.match(o.scope.permittedProposal,/no edit scope authorized/i);
 const no=get('perbaiki tangan S03 dan ekspresi S99');assert.equal(no.target.diagnosticOnly,false);assert.ok(no.target.unresolvedSceneNumbers.includes(99));
 const correlated=get('perbaiki warna S03 dan S04, ekspresi S05 jelek');assert.deepEqual(pairs(correlated),[['color',['P-S03','P-S04']],['expression',['P-S05']]]);
 const malformed=get('perbaiki warna dan tangan S03 dan S05');assert.equal(malformed.target.diagnosticOnly,false);assert.ok(malformed.target.reasonCodes.includes('PAIRING_UNRESOLVED'));
});
test('cross-scene protection supported only where scope is explicit and unrelated',()=>{
 const o=get('jangan blur mukanya S05, perbaiki warna S03');assert.equal(o.target.scene,'P-S03');assert.ok(o.scope.constraints.some(x=>x.aspect==='expression'&&x.sceneIds.includes('P-S05')));
 const p=get('perbaiki tangan S03 tanpa mengubah ekspresi');assert.equal(p.target.ambiguous,true);
 const q=get('jangan blur mukanya S99, perbaiki warna S03');assert.equal(q.target.ambiguous,true);
 const r=get('ekspresi S03 udah pas, audit ekspresi S03');assert.equal(r.target.ambiguous,false);assert.match(r.scope.permittedProposal,/no edit scope authorized/i);
});

test('unseen natural-language variants retain safe scope and labels',()=>{
 const o=get('warna S03 sudah bagus kok, jangan ubah ya, S05 masih kurang feelnya');
 assert.equal(o.target.scene,'P-S05');assert.equal(o.requestPurpose,'DIAGNOSIS');assert.ok(o.scope.constraints.some(c=>c.aspect==='all'&&c.sceneIds.includes('P-S03')));
 for(const q of ['Z blm di-ACC','Z belum di-ACC','Z tidak ACC']){const p=get(q);assert.deepEqual(p.candidateReferences,['Z'],q);assert.deepEqual(p.approvalClaims,[],q);}
 const rec=get('apa saran ekspresi S05?');assert.equal(rec.requestPurpose,'RECOMMENDATION');assert.match(rec.scope.permittedProposal,/no edit/);
 const mixed=get('perbaiki tangan S03 dan ekspresi S05, jangan ubah warna S04');assert.equal(mixed.target.diagnosticOnly,true);assert.equal(mixed.target.scene,null);assert.deepEqual(pairs(mixed),[['hand',['P-S03']],['expression',['P-S05']]]);
 const overlap=get('ubah tangan S03 dan ekspresi S05 tapi jangan ubah ekspresi S05');assert.equal(overlap.target.diagnosticOnly,false);assert.ok(overlap.target.reasonCodes.includes('PROTECTED_SCOPE_OVERLAP'));
 const hardWarning=planObservation(manifest,'perbaiki tangan S03 dan ekspresi S05',{...board,warningDetails:[{code:'SOURCE_CONFLICT'}]},caps);assert.equal(hardWarning.target.diagnosticOnly,false);
 const stale=get('bandingkan X dan Y',{...manifest,candidateReview:{schemaVersion:1,projectSlug:manifest.slug,labels:['X','Y','Y']}});assert.equal(stale.candidateEvidenceStatus,'REFERENCE_ONLY_NOT_BOUND');
});
test('journal rejects hardlink aliases before any append and never accepts non-opaque candidate identity',()=>{
 const outside=fs.mkdtempSync(path.join(os.tmpdir(),'mb-op-hardlink-')),root=path.join(outside,'master');fs.mkdirSync(root);const source=path.join(root,'protected.json'),alias=path.join(outside,'journal.jsonl');fs.writeFileSync(source,'protected fixture');
 try{fs.linkSync(source,alias);assert.throws(()=>appendBrainEvent(root,alias,{kind:'OBSERVATION',jobId:'x',planId:'y',body:{candidateReferences:['X']}}),/Invalid journal/);assert.equal(fs.readFileSync(source,'utf8'),'protected fixture');
 assert.throws(()=>appendBrainEvent(root,path.join(outside,'unknown.jsonl'),{kind:'OBSERVATION',jobId:'x',planId:'y',body:{candidateReferences:['X-key-secret']}}),/Invalid candidate reference/);}
 finally{fs.rmSync(outside,{recursive:true,force:true});}
});


test('typed target pairs persist without raw note or invented candidate authorization',()=>{
 const outside=fs.mkdtempSync(path.join(os.tmpdir(),'mb-op-pairs-')),root=path.join(outside,'master');fs.mkdirSync(root);const file=path.join(outside,'journal.jsonl');
 const a=get('perbaiki tangan S03 dan ekspresi S05'),targetPairs=a.target.pairs.map(({aspect,sceneIds,clause,type})=>({aspect,sceneIds,clause,type}));
 try{assert.equal(appendBrainEvent(root,file,{kind:'OBSERVATION',jobId:'p',planId:'current',body:{projectSlug:manifest.slug,intent:a.intent,targetPairs}}).status,'APPENDED');
 const history=summarizeProjectHistory(readJournal(root,file),manifest.slug,'current');assert.deepEqual(history[0].targetPairs,targetPairs);assert.equal(history[0].authority,'HISTORICAL_ONLY_NOT_ACC_OR_CURRENT_SCOPE');
 assert.throws(()=>appendBrainEvent(root,file,{kind:'OBSERVATION',jobId:'q',planId:'current',body:{projectSlug:manifest.slug,targetPairs:[{...targetPairs[0],raw:'private free text'}]}}),/Invalid typed target pairs/);}
 finally{fs.rmSync(outside,{recursive:true,force:true});}
});
test('contradictory manifest role cannot silently replace outro or infer an opening at an unrelated scene',()=>{
 const m={...manifest,segments:manifest.segments.map(s=>s.id==='P-Outro'?{...s,role:'cover'}:s)};
 assert.ok(get('revisi cover S07',m).target.reasonCodes.includes('SCENE_ROLE_CONFLICT'));
 assert.ok(get('audit hook S05').target.reasonCodes.includes('SCENE_ROLE_UNVERIFIED'));
});

test('typed lesson binds current assessment bytes and exact scene/component pairs; no artistic authority',()=>{
 const outside=fs.mkdtempSync(path.join(os.tmpdir(),'mb-op-lesson-')),root=path.join(outside,'master');fs.mkdirSync(root);const file=path.join(outside,'assessment.json'),evidenceFile=path.join(outside,'evidence.txt'),journal=path.join(outside,'journal.jsonl');
 const content='fixture evidence, no artistic review';fs.writeFileSync(evidenceFile,content);const evidenceSha256=createHash('sha256').update(content).digest('hex');
 const lesson={solutionCode:'ALIGN_CONTACT_SUPPORT',component:'hand',sceneIds:['P-S03'],limits:['SOURCE_BOUND_ONLY','REVIEW_REQUIRED']},raw={jobId:'p',planId:'current',rootCause:'CONTACT',outcome:'IMPROVED',evidenceFile:'evidence.txt',evidenceSha256,lesson},lessonScope={projectSlug:manifest.slug,sceneIds:['P-S03','P-S05'],components:['hand','expression'],pairs:[{aspect:'hand',sceneIds:['P-S03']},{aspect:'expression',sceneIds:['P-S05']}]};
 const options={jobId:'p',planId:'current',lessonScope},put=x=>fs.writeFileSync(file,JSON.stringify(x));
 try{put(raw);const body=checkAssessment(root,file,options);assert.equal(body.visualVerified,false);assert.deepEqual(body.lesson,{...lesson,projectSlug:manifest.slug,authority:'OPERATOR_ASSESSMENT_BOUND_NOT_ARTISTIC_PROOF'});
 assert.equal(appendBrainEvent(root,journal,{kind:'EVALUATION',jobId:'p',planId:'current',body}).status,'APPENDED');
 assert.deepEqual(readJournal(root,journal)[0].body.lesson,body.lesson);
 for(const invalid of [{...raw,outcome:'NO_PROGRESS'},{...raw,lesson:{...lesson,sceneIds:['P-S05']}},{...raw,lesson:{...lesson,component:'expression'}},{...raw,lesson:{...lesson,authority:'FAKE_ACC'}},{...raw,lesson:{...lesson,limits:[]}},{...raw,lesson:{...lesson,sceneIds:['OtherScene']}}]){put(invalid);assert.throws(()=>checkAssessment(root,file,options),/Operator lesson/);}
 put(raw);assert.throws(()=>checkAssessment(root,file,{jobId:'p',planId:'current'}),/Operator lesson/);fs.writeFileSync(evidenceFile,'tampered');assert.throws(()=>checkAssessment(root,file,options),/hash mismatch/);
 }finally{fs.rmSync(outside,{recursive:true,force:true});}
});

test('legacy closing title role binds native track range/source and explicit contiguous outro, no redirect',()=>{
 const project=fs.mkdtempSync(path.join(os.tmpdir(),'mb-op-cover-'));const m={...manifest,segments:[{id:'P-S06',title:'S06 Penutup',startFrame:150,durationInFrames:50},{id:'P-Outro',title:'S07 Outro Logo',startFrame:200,durationInFrames:25}]};
 const f='src/Closing.tsx',name='S06 \u2014 Judul baris 1',track={id:name,role:'headline',native:true,nativeName:name,source:f,start:160,end:200},spatial=path.join(project,'production/spatial-plan.json');
 try{fs.mkdirSync(path.join(project,'src'));fs.mkdirSync(path.join(project,'production'));fs.writeFileSync(path.join(project,f),'<Interactive.Div name="'+name+'" data-qa-track="'+name+'"/>');fs.writeFileSync(spatial,JSON.stringify({tracks:[track]}));
 const proof=collectCoverRoleEvidence(project,m);assert.equal(proof['P-S06'].status,'SOURCE_DECLARATION_BOUND_NOT_RENDER_VERIFIED');assert.equal(proof['P-S06'].tracks[0].source,f);
 const observe=q=>planObservation(m,q,board,caps,{coverRoleEvidence:proof});
 assert.equal(observe('audit cover S06').target.scene,'P-S06');assert.equal(observe('revisi cover saja').target.scene,'P-S06');assert.ok(observe('judul cover S07 masih jelek').target.reasonCodes.includes('SCENE_ROLE_CONFLICT'));
 fs.writeFileSync(spatial,JSON.stringify({tracks:[{...track,end:201}]}));assert.deepEqual(collectCoverRoleEvidence(project,m),{});
 fs.writeFileSync(spatial,JSON.stringify({tracks:[track]}));fs.writeFileSync(path.join(project,f),'other');assert.deepEqual(collectCoverRoleEvidence(project,m),{});
 }finally{fs.rmSync(project,{recursive:true,force:true});}
});
