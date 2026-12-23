/** Minimal local production-memory journal: evidence/decision references, never an approval store. */
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {acquireLockFile} from './production-lock.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),digest=x=>sha(JSON.stringify(x));
function outside(root,file){
 const base=fs.realpathSync(root),abs=path.resolve(file),parent=fs.realpathSync(path.dirname(abs)),relative=path.relative(base,parent);
 if(relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw Error('Journal and assessment must be outside Master');
 const f=path.join(parent,path.basename(abs));if(fs.existsSync(f)&&(!fs.lstatSync(f).isFile()||fs.lstatSync(f).isSymbolicLink()||fs.lstatSync(f).nlink!==1))throw Error('Invalid journal or assessment file');return f;
}
const allowedKeys={OBSERVATION:new Set(['projectSlug','intent','targets','contextHash','bindingHash','status','gateStatuses','warningCodes','loopState','requestMode','constraints','approvalClaims','candidateReferences','evidenceStatus','targetPairs','requestPurpose']),EVALUATION:new Set(['rootCause','outcome','evidenceSha256','visualVerified','lesson'])};
const safeLabels=v=>Array.isArray(v)&&v.length<=26&&new Set(v).size===v.length&&v.every(x=>typeof x==='string'&&/^[A-Z]$/.test(x));
const safeString=s=>typeof s==='string'&&s.length>0&&s.length<=128&&/^[a-zA-Z0-9_.:/-]+$/.test(s);
const purposes=new Set(['REVISION','EXPERIMENT','DIAGNOSIS','EXPLANATION','RECOMMENDATION','APPROVAL_REVIEW_ONLY','CANDIDATE_REVIEW_ONLY','PREVIEW_REVIEW_ONLY','FEEDBACK_ONLY','PROTECTION_ONLY','RESUME_ONLY','BRIEF']);
const components=new Set(['hand','color','caption','expression','sound','geometry','creative','voice','motion','hook','cover','title','outro']);
const lessonAuthority='OPERATOR_ASSESSMENT_BOUND_NOT_ARTISTIC_PROOF';
const code=x=>typeof x==='string'&&/^[A-Z0-9_]{1,60}$/.test(x);
const boundedUnique=(a,p)=>Array.isArray(a)&&a.length>0&&a.length<=30&&new Set(a).size===a.length&&a.every(p);
function validLesson(x,persisted=false){
 const keys=persisted?['solutionCode','component','sceneIds','limits','projectSlug','authority']:['solutionCode','component','sceneIds','limits'];
 return x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&Object.keys(x).every(k=>keys.includes(k))&&code(x.solutionCode)&&components.has(x.component)&&boundedUnique(x.sceneIds,safeString)&&boundedUnique(x.limits,code)&&(!persisted||typeof x.projectSlug==='string'&&/^[a-z0-9][a-z0-9-]{0,127}$/.test(x.projectSlug)&&x.authority===lessonAuthority);
}
function validateEvent(e){
 if(!e||!allowedKeys[e.kind]||!safeString(e.jobId)||!safeString(e.planId)||!e.body||typeof e.body!=='object'||Array.isArray(e.body)||Object.keys(e.body).some(k=>!allowedKeys[e.kind].has(k)))throw Error('Invalid or excessive journal event');
 if(JSON.stringify(e.body).length>5000)throw Error('Journal body exceeds minimal memory policy');
 if(e.kind==='OBSERVATION'){
  const list=v=>Array.isArray(v)&&v.length<=30&&v.every(safeString),keys=(x,allowed)=>x&&typeof x==='object'&&Object.keys(x).every(k=>allowed.includes(k));
  if(e.body.constraints!==undefined&&(!Array.isArray(e.body.constraints)||e.body.constraints.length>30||e.body.constraints.some(c=>!keys(c,['aspect','sceneIds','global','origin'])||!safeString(c.aspect)||!list(c.sceneIds)||typeof c.global!=='boolean'||!['POSITIVE_FEEDBACK','EXPLICIT_PROTECTION'].includes(c.origin))))throw Error('Invalid typed memory constraints');
  if(e.body.approvalClaims!==undefined&&(!Array.isArray(e.body.approvalClaims)||e.body.approvalClaims.length>15||e.body.approvalClaims.some(c=>!keys(c,['components','sceneIds','partial','conditional','status','candidateReferences'])||!list(c.components)||!list(c.sceneIds)||typeof c.partial!=='boolean'||typeof c.conditional!=='boolean'||c.status!=='USER_STATEMENT_UNVERIFIED'||c.candidateReferences!==undefined&&!safeLabels(c.candidateReferences))))throw Error('Invalid unverified approval memory');
  if(e.body.requestPurpose!==undefined&&!purposes.has(e.body.requestPurpose))throw Error('Invalid request purpose');
  if(e.body.targetPairs!==undefined&&(!Array.isArray(e.body.targetPairs)||e.body.targetPairs.length>30||e.body.targetPairs.some(p=>!keys(p,['aspect','sceneIds','clause','type'])||!safeString(p.aspect)||!list(p.sceneIds)||p.sceneIds.length===0||new Set(p.sceneIds).size!==p.sceneIds.length||!Number.isSafeInteger(p.clause)||p.clause<1||p.clause>1000||!['DIRECTIVE','AUDIT','QUESTION','COMPLAINT','UNRESOLVED','RECOMMENDATION','EXPERIMENT_REQUEST','APPROVAL_STATUS'].includes(p.type))))throw Error('Invalid typed target pairs');
  if(e.body.candidateReferences!==undefined&&!safeLabels(e.body.candidateReferences))throw Error('Invalid candidate reference memory');
 }
 if(e.kind==='EVALUATION'&&(!/^[A-Z0-9_]{1,60}$/.test(e.body.rootCause??'')||!['NO_PROGRESS','IMPROVED','REGRESSION','BLOCKED'].includes(e.body.outcome)||!/^([a-f0-9]{64})$/.test(e.body.evidenceSha256??'')||e.body.visualVerified!==false))throw Error('Invalid assessment evidence binding');
 if(e.kind==='EVALUATION'&&e.body.lesson!==undefined&&(e.body.outcome!=='IMPROVED'||!validLesson(e.body.lesson,true)))throw Error('Invalid typed operator lesson');
}
export function readJournal(root,file){
 const f=outside(root,file);if(!fs.existsSync(f))return [];const stat=fs.statSync(f);if(stat.size>10*1024*1024)throw Error('Journal exceeds local review limit');const raw=fs.readFileSync(f,'utf8');if(raw&&!raw.endsWith('\n'))throw Error('Partial journal record; stop and recover');
 const rows=[],seen=new Set();let prev=null;
 for(const line of raw.split('\n').filter(Boolean)){
  let e;try{e=JSON.parse(line)}catch{throw Error('Invalid journal JSON')};const {hash,...data}=e;validateEvent(e);
  const identity=digest({kind:e.kind,jobId:e.jobId,planId:e.planId,body:e.body});
  if(e.schemaVersion!==1||e.id!==identity||e.prevHash!==prev||seen.has(e.id)||hash!==digest(data))throw Error('Journal hash chain integrity mismatch');
  seen.add(e.id);rows.push(e);prev=hash;
 }
 return rows;
}
export function appendBrainEvent(root,file,e){
 validateEvent(e);const f=outside(root,file),lease=acquireLockFile(f+'.lock',{kind:'master-brain journal'});
 try{const rows=readJournal(root,f),id=digest({kind:e.kind,jobId:e.jobId,planId:e.planId,body:e.body});if(rows.some(r=>r.id===id))return {status:'REUSED_NO_WRITE',id,events:rows.length};
  if(e.kind==='EVALUATION'&&rows.some(r=>r.kind==='EVALUATION'&&r.jobId===e.jobId&&r.body.rootCause===e.body.rootCause&&r.body.evidenceSha256===e.body.evidenceSha256))return {status:'REUSED_EVIDENCE_NO_WRITE',id,events:rows.length};
  const event={schemaVersion:1,id,prevHash:rows.at(-1)?.hash??null,at:new Date().toISOString(),kind:e.kind,jobId:e.jobId,planId:e.planId,body:e.body},record={...event,hash:digest(event)};
  const fd=fs.openSync(f,'a');try{const st=fs.fstatSync(fd);if(!st.isFile()||st.nlink!==1)throw Error('Unsafe journal link');fs.writeSync(fd,JSON.stringify(record)+'\n');fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
  return {status:'APPENDED',id,events:rows.length+1};
 }finally{lease.release()}
}
export function reduceEvaluationLoop(events,jobId,rootCause){
 let noProgress=0,state='WAITING_EVALUATION';const seen=new Set();for(const e of events){if(e.kind!=='EVALUATION'||e.jobId!==jobId||e.body.rootCause!==rootCause||seen.has(e.body.evidenceSha256))continue;seen.add(e.body.evidenceSha256);
  if(e.body.outcome==='REGRESSION')return {state:'STOP_REGRESSION',noProgress,mayExecute:false};if(e.body.outcome==='BLOCKED')return {state:'STOP_BLOCKED',noProgress,mayExecute:false};
  if(e.body.outcome==='IMPROVED'){noProgress=0;state='RECHECK'}else if(e.body.outcome==='NO_PROGRESS'){noProgress++;state='RECHECK';if(noProgress>=2)return {state:'STOP_NO_PROGRESS',noProgress,mayExecute:false};}
 }
 return {state,noProgress,mayExecute:false};
}
export function checkAssessment(root,file,{jobId,planId,lessonScope}){
 const f=outside(root,file);const raw=JSON.parse(fs.readFileSync(f,'utf8'));if(raw.jobId!==jobId||raw.planId!==planId)throw Error('Stale assessment plan binding');
 if(typeof raw.evidenceFile!=='string'||path.isAbsolute(raw.evidenceFile)||raw.evidenceFile.includes('\\')||raw.evidenceFile.split('/').some(x=>!x||x==='..'||x==='.'))throw Error('Evidence file must be relative to assessment directory');
 const dir=path.dirname(f),e=path.resolve(dir,raw.evidenceFile),r=fs.realpathSync(e),rel=path.relative(dir,r);if(!rel||rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel)||!fs.lstatSync(e).isFile()||fs.lstatSync(e).isSymbolicLink())throw Error('Unsafe assessment evidence');
 if(sha(fs.readFileSync(r))!==raw.evidenceSha256)throw Error('Assessment evidence hash mismatch');
 const body={rootCause:raw.rootCause,outcome:raw.outcome,evidenceSha256:raw.evidenceSha256,visualVerified:false};
 if(raw.lesson!==undefined){
  const x=raw.lesson;
  if(raw.outcome!=='IMPROVED'||!validLesson(x)||!lessonScope||!Array.isArray(lessonScope.sceneIds)||!Array.isArray(lessonScope.components)||!lessonScope.components.includes(x.component)||x.sceneIds.some(id=>!lessonScope.sceneIds.includes(id)))throw Error('Operator lesson requires an improved assessment and current scene/component scope');
  if(lessonScope.pairs!==undefined&&(!Array.isArray(lessonScope.pairs)||x.sceneIds.some(id=>!lessonScope.pairs.some(p=>p.aspect===x.component&&Array.isArray(p.sceneIds)&&p.sceneIds.includes(id)))))throw Error('Operator lesson exceeds current paired scene/component scope');
  body.lesson={solutionCode:x.solutionCode,component:x.component,sceneIds:x.sceneIds,limits:x.limits,projectSlug:lessonScope.projectSlug,authority:lessonAuthority};
 }
 validateEvent({kind:'EVALUATION',jobId,planId,body});return body;
}

export function summarizeProjectHistory(events,projectSlug,currentPlanId){const seen=new Set(),out=[];for(const e of [...events].reverse()){if(e.kind!=='OBSERVATION'||e.body.projectSlug!==projectSlug||seen.has(e.jobId))continue;seen.add(e.jobId);out.push({jobId:e.jobId,planId:e.planId,requestMode:e.body.requestMode??null,requestPurpose:e.body.requestPurpose??null,intent:e.body.intent??null,targets:e.body.targets??[],targetPairs:e.body.targetPairs??[],status:e.body.status,constraints:e.body.constraints??[],approvalClaims:e.body.approvalClaims??[],candidateReferences:e.body.candidateReferences??[],evidenceStatus:e.body.evidenceStatus??'UNKNOWN',authority:'HISTORICAL_ONLY_NOT_ACC_OR_CURRENT_SCOPE',freshness:e.planId===currentPlanId?'CURRENT_PLAN_REFERENCE_ONLY':'HISTORICAL_RECHECK_REQUIRED'});if(out.length>=5)break;}return out.reverse();}
