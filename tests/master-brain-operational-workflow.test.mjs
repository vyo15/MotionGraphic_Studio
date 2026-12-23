import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cli=path.join(ROOT,'tools','project-flow.mjs');
const run=args=>spawnSync(process.execPath,[cli,...args],{cwd:ROOT,encoding:'utf8',windowsHide:true,maxBuffer:10*1024*1024,timeout:120000,env:{...process.env,MOTIONGRAPHIC_BRAIN_JOURNAL:''}});
const json=args=>{const p=run([...args,'--json']);assert.equal(p.status,0,p.stderr);return JSON.parse(p.stdout);};
const effects=x=>assert.deepEqual(x.execution,{autoApply:false,autoRender:false,autoApproval:false,autoCorrect:false,productionWrites:false});
function files(dir){const out={};function walk(d,r=''){for(const e of fs.readdirSync(d,{withFileTypes:true})){const n=r?r+'/'+e.name:e.name,f=path.join(d,e.name);if(e.isDirectory())walk(f,n);else if(e.isFile())out[n]=createHash('sha256').update(fs.readFileSync(f)).digest('hex');}}walk(dir);return out;}
test('new brief from ordinary flow invokes canonical observation once, preserves legacy stdout, no invented project/scene',()=>{
 const before=fs.readdirSync(path.join(ROOT,'projects'));
 const out=json(['--new','Anak rindu keluarga','--channel','titipkan-kisah','--stdout']);
 assert.equal(out.status,'OBSERVED');assert.equal(out.invocationCount,1);assert.equal(out.brain.target.project,null);assert.deepEqual(out.brain.target.scenes,[]);assert.equal(out.brain.scope.sceneStatus,'NO_MANIFEST_NO_SCENES');assert.ok(out.brain.context.sections.some(s=>s.path==='docs/rules/titipkan-kisah/aturan.md'));assert.equal(out.brain.evidence.status,'NOT_TESTED');effects(out);
 assert.deepEqual(fs.readdirSync(path.join(ROOT,'projects')),before);
 const legacy=run(['--new','Cara Kerja DNS','--stdout']);assert.equal(legacy.status,0,legacy.stderr);assert.match(legacy.stdout,/Slug usulan: cara-kerja-dns/);assert.match(legacy.stdout,/BRAIN WORKFLOW.*OBSERVED/);assert.match(legacy.stdout,/Profil: PERLU DIPILIH/);
});
test('failed Brain is explicit, manual fallback never authorizes automatic actions',async()=>{
 const {observeWorkflow}=await import('../tools/master-brain-workflow.mjs');
 let calls=0;const result=await observeWorkflow(ROOT,{project:'example',request:'Audit tangan S03'},{runExisting:async()=>{calls++;throw Error('synthetic missing evidence');}});
 assert.equal(calls,1);assert.equal(result.invocationCount,1);assert.equal(result.status,'MANUAL_FALLBACK');assert.match(result.warning,/missing evidence/);assert.equal(result.decision.canPropose,false);effects(result);
 const missing=json(['--project','zz-never-existing','--request','revisi tangan S01']);assert.equal(missing.invocationCount,1);assert.equal(missing.status,'MANUAL_FALLBACK');effects(missing);
});
test('ordinary ZIP handoff lifecycle observes only supplied natural request, never double-runs render or a plain backup',async()=>{
 const {observeHandoff}=await import('../tools/master-brain-workflow.mjs');let calls=0,asked=0;const printed=[];
 const observe=async(_r,input)=>{calls++;return {invocationCount:1,status:'MANUAL_FALLBACK',requestId:'probe',request:input.request,warning:'probe only',nextAction:'manual'};};
 const call=(args,answers)=>observeHandoff(ROOT,args,{ask:async()=>{asked++;return answers.shift()??'';},print:s=>printed.push(s),observe});
 assert.equal(await call(['--workspace-audit'],[]),null);assert.equal(asked,0);
 assert.equal(await call(['--context','story'],['']),null);assert.equal(calls,0);assert.match(printed.at(-1),/SKIP_NO_REQUEST/);
 await call(['--context','story'],['Warna S03 pas, S05 kurang feel']);assert.equal(calls,1);
 await call(['--context','new'],['Brief baru','titipkan-kisah']);assert.equal(calls,2);
});
test('ordinary flow Mama diagnosis is one actual Brain call + scoped memory and explicit external journal; source immutable',t=>{
 const dir=path.join(ROOT,'projects','titipkan-kisah','apa-mama-beneran-bangga');if(!fs.existsSync(path.join(dir,'motiongraphic-video.json')))return t.skip('Mama not included in engine-only checkout');
 const before=files(dir),temp=fs.mkdtempSync(path.join(os.tmpdir(),'mbh-operational-flow-'));t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));const journal=path.join(temp,'operator.jsonl');
 const out=json(['--project','apa-mama-beneran-bangga','--request','Warna S03 udah pas, S05 kurang feelnya','--journal',journal,'--include-narration']);
 assert.equal(out.status,'OBSERVED');assert.equal(out.invocationCount,1);effects(out);
 assert.equal(out.brain.observation.requestPurpose,'DIAGNOSIS');assert.equal(out.brain.decision.canPropose,false);
 const id=out.brain.observation.target.scenes;assert.equal(id.length,1);assert.match(id[0],/S05$/);
 const protections=out.brain.observation.scope.constraints;assert.ok(protections.some(c=>c.aspect==='color'&&c.sceneIds.some(s=>s.endsWith('S03'))));
 assert.ok(out.brain.story.beats.length);assert.equal(out.brain.story.narrationIncluded,true);
 assert.ok(out.brain.productionMemory.selected.every(e=>e.project==='apa-mama-beneran-bangga'));assert.equal(out.brain.productionMemory.noCrossProject,true);
 assert.equal(out.memoryPolicy.journal,'EXPLICIT_EXTERNAL_JOURNAL');
 const rows=fs.readFileSync(journal,'utf8').trim().split(/\r?\n/).map(JSON.parse);assert.equal(rows.length,1);assert.equal(rows[0].kind,'OBSERVATION');assert.equal(rows[0].body.projectSlug,'apa-mama-beneran-bangga');assert.deepEqual(rows[0].body.targets,id);
 const repeat=json(['--project','apa-mama-beneran-bangga','--request','Warna S03 udah pas, S05 kurang feelnya','--journal',journal,'--include-narration']);
 assert.equal(repeat.invocationCount,1);assert.equal(repeat.brain.planId,out.brain.planId);assert.equal(repeat.brain.memory.observation.status,'REUSED_NO_WRITE');assert.equal(fs.readFileSync(journal,'utf8').trim().split(/\r?\n/).length,1);
 assert.deepEqual(files(dir),before);
});

test('default external journal per workspace identity, no scope bleed; opt out and unavailable path survive one call',async t=>{
 const {observeWorkflow,defaultWorkflowJournal}=await import('../tools/master-brain-workflow.mjs');
 const top=fs.mkdtempSync(path.join(os.tmpdir(),'mbh-workflow-memory-'));t.after(()=>fs.rmSync(top,{recursive:true,force:true}));
 const roots=['MasterOne','MasterTwo'].map(name=>{const root=path.join(top,name),project=path.join(root,'projects','project-demo');fs.mkdirSync(project,{recursive:true});fs.writeFileSync(path.join(project,'motiongraphic-video.json'),JSON.stringify({slug:'project-demo'}));return root;});
 const journals=roots.map(r=>defaultWorkflowJournal(r,'project-demo'));assert.notEqual(journals[0],journals[1]);assert.ok(journals.every(j=>j.startsWith(path.join(top,'MotionGraphic-Studio-Backups','ProductionMemory')+path.sep)));assert.ok(!journals.some(j=>roots.some(r=>j.startsWith(r+path.sep))));
 let calls=0,received=[];const runExisting=async(_root,req)=>{calls++;received.push(req);return {execution:{autoApply:false,autoRender:false,autoApproval:false},observation:{evidence:{status:'NOT_TESTED'}}};};
 const common={project:'project-demo',request:'audit geometri S03'};
 const a=await observeWorkflow(roots[0],common,{runExisting});assert.equal(a.memoryPolicy.journal,'DEFAULT_EXTERNAL_WORKSPACE_JOURNAL');assert.equal(a.memoryPolicy.journalPath,journals[0]);assert.equal(received.at(-1).journal,journals[0]);assert.equal(received.at(-1).memoryQuery,common.request);
 const b=await observeWorkflow(roots[0],{...common,noJournal:true},{runExisting});assert.equal(b.memoryPolicy.journal,'READ_ONLY_SCOPED_INDEX');assert.equal(received.at(-1).journal,undefined);
 const c=await observeWorkflow(roots[0],{...common,journal:path.join(roots[0],'forbidden.jsonl')},{runExisting});assert.equal(c.memoryPolicy.journal,'JOURNAL_UNAVAILABLE_READ_ONLY');assert.match(c.memoryPolicy.warning,/outside Master/);assert.equal(received.at(-1).journal,undefined);assert.equal(fs.existsSync(path.join(roots[0],'forbidden.jsonl')),false);
 assert.equal(calls,3);assert.equal(c.invocationCount,1);effects(c);
});

test('evidence-bound operator lesson and historical preference remain scoped, never approval or reusable action',async t=>{
 const {buildProjectMemory,retrieveProjectMemory}=await import('../tools/master-brain-memory-index.mjs');
 const top=fs.mkdtempSync(path.join(os.tmpdir(),'mbh-operational-lessons-'));t.after(()=>fs.rmSync(top,{recursive:true,force:true}));
 const project=path.join(top,'story');fs.mkdirSync(project);const manifest={slug:'story',id:'Story',channelProfile:'titipkan-kisah',segments:[{id:'StoryS01',title:'S01'},{id:'StoryS02',title:'S02'}]};fs.writeFileSync(path.join(project,'motiongraphic-video.json'),JSON.stringify(manifest));
 const lesson={solutionCode:'ALIGN_ELBOW',component:'hand',sceneIds:['StoryS01'],limits:['FIXED_POSE_ONLY','NOT_ARTISTIC_APPROVAL'],projectSlug:'story',authority:'OPERATOR_ASSESSMENT_BOUND_NOT_ARTISTIC_PROOF'};
 const records=[{kind:'OBSERVATION',jobId:'j1',id:'o1',hash:'hash1',planId:'p1',body:{projectSlug:'story',constraints:[{aspect:'color',sceneIds:['StoryS02'],global:false,origin:'POSITIVE_FEEDBACK'}],approvalClaims:[{components:['visual'],sceneIds:['StoryS02'],status:'USER_STATEMENT_UNVERIFIED',partial:true,conditional:false,candidateReferences:['Z']}] }},{kind:'EVALUATION',jobId:'j1',id:'e1',hash:'hash2',planId:'p1',body:{outcome:'IMPROVED',rootCause:'ELBOW_CONTOUR',evidenceSha256:'a'.repeat(64),visualVerified:false,lesson}},{kind:'OBSERVATION',jobId:'j2',id:'o2',hash:'hash3',body:{projectSlug:'other'}},{kind:'EVALUATION',jobId:'j2',id:'e2',hash:'hash4',body:{outcome:'IMPROVED',rootCause:'ELBOW_CONTOUR',evidenceSha256:'b'.repeat(64),lesson:{...lesson,projectSlug:'other'}}},{kind:'EVALUATION',jobId:'j1',id:'e3',hash:'hash5',body:{outcome:'IMPROVED',rootCause:'ELBOW_CONTOUR',evidenceSha256:'c'.repeat(64),lesson:{...lesson,sceneIds:['MissingScene']}}}];
 const idx=buildProjectMemory(project,manifest,{journalRows:records});
 const a=retrieveProjectMemory(idx,{query:'tangan align elbow',sceneIds:['StoryS01']});const ref=a.selected.find(e=>e.id==='experience:e1');
 assert.ok(ref);assert.equal(ref.rootCause,'ELBOW_CONTOUR');assert.equal(ref.lesson.solutionCode,'ALIGN_ELBOW');assert.deepEqual(ref.lesson.limits,lesson.limits);assert.equal(ref.authority,'HISTORICAL_ONLY_NOT_ACC');assert.equal(ref.eligibleForAutomaticReuse,false);assert.equal(ref.lesson.authority,lesson.authority);
 const different=retrieveProjectMemory(idx,{query:'align elbow',sceneIds:['StoryS02']});assert.ok(!different.selected.some(e=>e.id==='experience:e1'));assert.ok(!idx.entries.some(e=>['experience:e2','experience:e3'].includes(e.id)));assert.ok(idx.warnings.includes('STALE_LESSON_SCOPE'));
 const preference=retrieveProjectMemory(idx,{query:'warna pas',sceneIds:['StoryS02']});assert.ok(preference.selected.some(e=>e.kind==='HISTORICAL_CONSTRAINT'&&e.component==='color'&&e.authority==='HISTORICAL_ONLY_NOT_ACC'));
 const claims=retrieveProjectMemory(idx,{query:'visual approval',sceneIds:['StoryS02']});assert.ok(claims.selected.some(e=>e.kind==='HISTORICAL_APPROVAL_CLAIM'&&e.status==='USER_STATEMENT_UNVERIFIED'&&e.eligibleForAutomaticReuse===false));assert.equal(claims.autoApproval,false);
 const repeatIndex=buildProjectMemory(project,manifest,{journalRows:records,excludeObservationJobId:'j1'});
 assert.equal(repeatIndex.entries.some(e=>e.kind==='HISTORICAL_CONSTRAINT'||e.kind==='HISTORICAL_APPROVAL_CLAIM'),false);
 assert.ok(repeatIndex.entries.some(e=>e.id==='experience:e1'));
 assert.equal(buildProjectMemory(project,manifest,{journalRows:[...records,{...records[0],id:'o99',hash:'new-hash'}],excludeObservationJobId:'j1'}).indexHash,repeatIndex.indexHash);
});
