#!/usr/bin/env node
/** Explicitly approved, isolated candidate experiment only. No production writer or artistic scoring. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {projectFolders} from './project-paths.mjs';
import {candidateInventory} from './preview-candidate.mjs';
import {collectRuntimeBinding} from './master-brain-freshness.mjs';
import {verifyRigTrace} from './rig-geometry-proof.mjs';
import {enterWorkspace} from './production-lock.mjs';
import {requireMediaTool} from './media-executables.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),sha=b=>createHash('sha256').update(b).digest('hex'),digest=x=>sha(JSON.stringify(x)),hash=f=>sha(fs.readFileSync(f));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),need=(x,msg)=>{if(!x)throw Error(msg);},exists=p=>{try{fs.lstatSync(p);return true}catch(e){if(e.code==='ENOENT')return false;throw e;}};
const regular=p=>{const s=fs.lstatSync(p);return s.isFile()&&!s.isSymbolicLink()&&s.nlink===1;};
const dir=p=>{const s=fs.lstatSync(p);need(s.isDirectory()&&!s.isSymbolicLink(),'Unsafe directory');return fs.realpathSync(p);};
function inside(a,b){const p=path.relative(a,b);return p===''||(!path.isAbsolute(p)&&p!=='..'&&!p.startsWith('..'+path.sep));}
function distinct(a,b){return !inside(a,b)&&!inside(b,a);}
function safeFile(base,rel){need(typeof rel==='string'&&!path.isAbsolute(rel)&&!rel.includes('\\')&&rel.split('/').every(x=>x&&x!=='.'&&x!=='..'),'Unsafe relative path');const p=path.resolve(base,rel);need(inside(base,p)&&fs.realpathSync(p)===p&&regular(p),'Escaped, linked or nonregular file: '+rel);return p;}
function read(p){need(regular(p)&&fs.statSync(p).size<=50*1024*1024,'Unsafe JSON evidence');return JSON.parse(fs.readFileSync(p,'utf8'));}
function freshEvidence(c,ref){need(ref&&hex(ref.sha256),'Evidence SHA256 required');const f=safeFile(c.scratch,ref.path);need(hash(f)===ref.sha256,'STALE_TRACE');return f;}
function getProject(root,slug){const p=projectFolders(root).find(x=>x.slug===slug);need(p&&dir(p.dir)===p.dir&&inside(root,p.dir),'Registered project missing/unsafe');const m=read(p.manifest);need(m.slug===slug&&typeof m.id==='string','Project identity mismatch');return {p,m};}
const knownCodes=new Set(['CONTACT_GAP','ELBOW_SIDE','JOINT_LIMIT','SEGMENT_LENGTH','WRIST_JUMP','WRIST_ACCELERATION','WORLD_TRANSFORM','PERSPECTIVE_MISMATCH']);
function validateSpec(s){
 need(s?.schemaVersion===1&&s.kind==='BOUNDED_CANDIDATE_RIG_SCALAR'&&/^[A-Za-z0-9_-]{4,80}$/.test(s.experimentId??'')&&typeof s.slug==='string'&&typeof s.sceneId==='string','Invalid experiment identity');
 need(/^src\/(?:scenes|config)\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_-]+\.(?:mjs|js|ts|tsx|jsx)$/.test(s.target??'')&&!s.target.split('/').some(x=>x==='.'||x==='..'),'Target must be one scene/config source, not manifest, VO, public assets, approval or shared renderer');
 need(s.rootCause?.kind==='DETERMINISTIC_RIG'&&typeof s.rootCause.actor==='string'&&s.rootCause.actor.length>0&&Array.isArray(s.rootCause.codes)&&s.rootCause.codes.length>0&&s.rootCause.codes.every(x=>knownCodes.has(x))&&Array.isArray(s.rootCause.frames)&&s.rootCause.frames.length>0&&s.rootCause.frames.every(Number.isSafeInteger),'Explicit mechanical root cause and frame scope required');
 need(Number.isSafeInteger(s.maxRounds)&&s.maxRounds>=1&&s.maxRounds<=3&&Array.isArray(s.steps)&&s.steps.length>=1&&s.steps.length<=s.maxRounds,'Round budget must be 1–3');
 need(Number.isSafeInteger(s.timeoutMs)&&s.timeoutMs>=5000&&s.timeoutMs<=300000,'Invalid render timeout');
 for(const [i,r] of s.steps.entries()){
  need(r&&hex(r.beforeSha256)&&hex(r.afterSha256)&&r.beforeSha256!==r.afterSha256&&/^[A-Za-z_$][A-Za-z0-9_$]{0,60}$/.test(r.identifier??'')&&Number.isSafeInteger(r.from)&&Number.isSafeInteger(r.to)&&r.from!==r.to&&Math.abs(r.from-r.to)<=50&&Math.abs(r.from)<=10000&&Math.abs(r.to)<=10000,'Only exact small integer scalar substitutions allowed');
  if(i)need(s.steps[i-1].afterSha256===r.beforeSha256&&s.steps[i-1].identifier===r.identifier&&s.steps[i-1].to===r.from,'Unchained correction recipe');
 }
}
function context(root,spec,scratch){
 validateSpec(spec);root=dir(root);const active=dir(spec.protectedRoot);scratch=dir(scratch);
 need([root,active,scratch].every((a,i,arr)=>arr.every((b,j)=>i===j||distinct(a,b))),'Candidate, protected production and scratch must be disjoint (including ancestors)');
 need(root===spec.candidateRoot&&active===spec.protectedRoot,'Canonical root identity mismatch');
 const marker=read(safeFile(root,'MBH-CANDIDATE-EXPERIMENT.json'));
 need(marker.schemaVersion===1&&['ISOLATED_PRODUCTION_COPY','ISOLATED_SYNTHETIC_COPY'].includes(marker.kind)&&marker.candidateRoot===root&&marker.protectedRoot===active&&marker.slug===spec.slug&&marker.experimentId===spec.experimentId,'Explicit isolated copy marker required');
 const synthetic=marker.kind==='ISOLATED_SYNTHETIC_COPY';need(!synthetic||spec.slug.startsWith('mbh-op-test-'),'Synthetic marker requires test-only project identity');
 const {p,m}=getProject(root,spec.slug),ap=getProject(active,spec.slug);
 need(ap.m.id===m.id&&hash(p.manifest)===hash(ap.p.manifest),'Production/candidate manifest identity conflict');
 const segment=m.segments?.find(x=>x.id===spec.sceneId);
 need(segment&&Number.isSafeInteger(segment.startFrame)&&Number.isSafeInteger(segment.durationInFrames)&&segment.durationInFrames>0&&Number.isFinite(m.fps)&&m.fps>0&&spec.rootCause.frames.every(n=>n>=segment.startFrame&&n<segment.startFrame+segment.durationInFrames),'Root cause outside actual manifest segment');
 need(/^[A-Za-z0-9_-]+$/.test(m.id),'Unsafe composition identifier');
 const file=safeFile(p.dir,spec.target),activeFile=safeFile(ap.p.dir,spec.target);
 need(hash(activeFile)===spec.steps[0].beforeSha256,'Protected source not matched to approved original');
 const original=candidateInventory(ap.p.dir),rows=candidateInventory(p.dir),withoutTarget=x=>x.filter(r=>r.path!==spec.target);
 need(digest(withoutTarget(original))===digest(withoutTarget(rows)),'Protected project inventory mismatch from source copy');
 const runtime=collectRuntimeBinding(root,{fixtureProjectDir:p.dir,options:{renderEntry:'src/index.ts',composition:m.id,range:[segment.startFrame,segment.startFrame+segment.durationInFrames-1],scale:0.5,codec:'h264',concurrency:2}});
 const scopeHash=digest({candidateRoot:root,protectedRoot:active,scratch,markerSha256:hash(path.join(root,'MBH-CANDIDATE-EXPERIMENT.json')),activeProject:original,candidateProtected:withoutTarget(rows),runtime});
 const c={root,active,scratch,dir:p.dir,m,segment,file,synthetic,currentHash:hash(file),scopeHash,specHash:digest(spec)};
 for(const e of [spec.beforeTrace,...spec.steps.map(x=>x.afterTrace)])freshEvidence(c,e);
 return c;
}
function plan(c,s){return {schemaVersion:1,mode:'OBSERVATION_ONLY',status:'EXPERIMENT_PERMISSION_REQUIRED',experimentId:s.experimentId,project:s.slug,sceneId:s.sceneId,target:s.target,scopeSha256:c.scopeHash,specSha256:c.specHash,planId:digest([c.scopeHash,c.specHash]),currentSha256:c.currentHash,budget:s.maxRounds,canApplyProduction:false,autoRender:false,autoApproval:false,creativeVerified:false};}
export function planCandidateCorrection(root,spec,scratch){const c=context(root,spec,scratch);need(c.currentHash===spec.steps[0].beforeSha256,'Baseline candidate must match protected original');return plan(c,spec);}
function approvalCheck(a,p,{fixture=false}={}){
 need(a?.schemaVersion===1&&a.authority===(fixture?'TEST_FIXTURE_ONLY':'EXPLICIT_USER_EXPERIMENT')&&a.decision==='APPROVED_ISOLATED_EXPERIMENT'&&typeof a.operatorMessageId==='string'&&a.operatorMessageId.length>=8&&a.operatorMessageId.length<=160&&a.experimentId===p.experimentId&&a.planId===p.planId&&a.specSha256===p.specSha256&&a.scopeSha256===p.scopeSha256&&a.maxRounds===p.budget&&a.productionWrites===false,'Separate explicit scope- and hash-bound experiment permission required');
}
function scalarChange(bytes,r){
 const src=bytes.toString('utf8'),anchor='const '+r.identifier+' = '+r.from+';',replacement='const '+r.identifier+' = '+r.to+';';
 // Only a standalone const declaration; not comment, string, or arbitrary patch.
 const esc=s=>s.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
 const re=new RegExp('^([ \\t]*(?:export\\s+)?)'+esc(anchor)+'([ \\t]*\\r?)$','gm');
 const matches=[...src.matchAll(re)];need(matches.length===1,'Exact standalone scalar anchor missing/ambiguous');
 const after=Buffer.from(src.replace(re,(_,a,b)=>a+replacement+b),'utf8');need(sha(bytes)===r.beforeSha256&&sha(after)===r.afterSha256,'Unapproved before/after scalar bytes');return after;
}
function atomicJson(file,row){const tmp=file+'.'+randomUUID()+'.tmp';const fd=fs.openSync(tmp,'wx');try{fs.writeFileSync(fd,JSON.stringify({...row,receiptSha256:digest(row)},null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}try{if(exists(file))need(regular(file),'Unsafe checkpoint');fs.renameSync(tmp,file);}catch(e){if(exists(tmp))fs.unlinkSync(tmp);throw e;}}
function loadCheckpoint(file){if(!exists(file))return null;const doc=read(file),{receiptSha256,...body}=doc;need(receiptSha256===digest(body),'Checkpoint corrupted');return body;}
function safeWrite(file,bytes){fs.writeFileSync(file,bytes,{flag:'wx'});}
function writeExpected(file,bytes,beforeHash){need(regular(file)&&hash(file)===beforeHash,'Concurrent target edit');const tmp=file+'.'+randomUUID()+'.tmp';const fd=fs.openSync(tmp,'wx');try{fs.writeFileSync(fd,bytes);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}try{need(regular(file)&&hash(file)===beforeHash,'Concurrent target edit');fs.renameSync(tmp,file);}catch(e){if(exists(tmp))fs.unlinkSync(tmp);throw e;}}
function inspect(c,s,ref){const trace=freshEvidence(c,ref),result=verifyRigTrace(c.dir,c.m,trace);need(result.verification==='AUTHORED_RIG_TRACE_SOURCE_BOUND_NOT_RENDERED_PIXEL_PROOF'&&result.checkedFrames===c.segment.durationInFrames&&!(result.errors??[]).length&&['PASS','FAIL'].includes(result.status),'Incomplete/stale rig evidence');need(result.findings.every(f=>f.actor===s.rootCause.actor&&s.rootCause.codes.includes(f.code)&&s.rootCause.frames.includes(f.frame)),'Finding outside approved mechanical cause');return {traceSha256:hash(trace),keys:[...new Set(result.findings.map(f=>[f.code,f.frame,f.actor].join(':')))].sort(),status:result.status,checkedFrames:result.checkedFrames,verification:result.verification};}
function nativeRender(c,out,timeout){
 const cli=safeFile(c.root,'node_modules/@remotion/cli/remotion-cli.js'),last=c.segment.startFrame+c.segment.durationInFrames-1;
 const r=spawnSync(process.execPath,[cli,'render','src/index.ts',c.m.id,out,'--frames='+c.segment.startFrame+'-'+last,'--scale=0.5','--codec=h264','--concurrency=2','--log=error'],{cwd:c.root,timeout,windowsHide:true,shell:false,encoding:'utf8',maxBuffer:8*1024*1024});
 safeWrite(out+'.log',String(r.stdout??'')+'\n'+String(r.stderr??''));need(r.status===0,'Native render failed');
 const tool=requireMediaTool('ffprobe',{root:c.root,allowRemotion:true}),p=spawnSync(tool.cmd,[...tool.pre,'-v','error','-count_frames','-show_streams','-of','json',out],{encoding:'utf8',timeout:60000,windowsHide:true,shell:false});
 need(p.status===0,'Native media probe failed');const streams=JSON.parse(p.stdout).streams,v=streams.find(x=>x.codec_type==='video'),audio=streams.filter(x=>x.codec_type==='audio');
 need(v&&Number(v.nb_read_frames)===c.segment.durationInFrames&&v.width>0&&v.height>0,'Native frame coverage mismatch');
 let audioSha256=null; if(audio.length){need(audio.length===1,'Unexpected audio stream count');const ff=requireMediaTool('ffmpeg',{root:c.root,allowRemotion:true}),a=spawnSync(ff.cmd,[...ff.pre,'-v','error','-i',out,'-map','0:a:0','-c:a','pcm_s16le','-f','hash','-hash','sha256','-'],{encoding:'utf8',timeout:60000,windowsHide:true,shell:false});need(a.status===0,'Audio identity probe failed');audioSha256=a.stdout.trim().match(/SHA256=([a-f0-9]{64})/i)?.[1]?.toLowerCase();need(hex(audioSha256),'Audio digest unavailable');}
 return {kind:'NATIVE_RENDER_AND_PROBE',frames:Number(v.nb_read_frames),audioStreams:audio.length,audioSha256};
}
const safeSummary={canApplyProduction:false,autoApproval:false,creativeVerified:false,visualQuality:'OPERATOR_REVIEW_REQUIRED'};
/** Native rendering is fixed; adapter injection is limited to explicitly synthetic test pairs. */
export async function executeCandidateCorrection(root,spec,scratch,approval,{fixtureAdapter=null}={}){
 let c=context(root,spec,scratch),p=plan(c,spec),fixture=c.synthetic;
 if(fixtureAdapter!==null)need(fixture&&spec.slug.startsWith('mbh-op-test-'),'Test adapter forbidden on production identities');
 approvalCheck(approval,p,{fixture});const authorizationSha256=digest(approval);
 const cp=path.join(c.scratch,'candidate-correction-checkpoint.json'),release=enterWorkspace(c.root);
 let row;
 const refresh=()=>{const d=context(root,spec,scratch);need(d.scopeHash===p.scopeSha256&&d.specHash===p.specSha256,'STALE_SCOPE');return d;};
 const save=()=>atomicJson(cp,row);
 const ensureBest=()=>{
  const best=row.best,step=spec.steps.findIndex(x=>x.afterSha256===best?.sourceSha256)+1;
  const expectedSource=step?'best-source-'+step+'.bin':'control-source.bin',expectedOutput=step?'round-'+step+'.mp4':'control.mp4';
  need(best&&[spec.steps[0].beforeSha256,...spec.steps.map(x=>x.afterSha256)].includes(best.sourceSha256)&&best.sourceFile===expectedSource&&best.outputFile===expectedOutput&&hex(best.outputSha256)&&best.diagnosis&&Array.isArray(best.diagnosis.keys),'Invalid best candidate reference');
  const source=safeFile(c.scratch,best.sourceFile),output=safeFile(c.scratch,best.outputFile);
  need(hash(source)===best.sourceSha256&&hash(output)===best.outputSha256,'Best candidate artifact missing or changed');return best;
 };
 const render=async(label,expected)=>{
  c=refresh();need(c.currentHash===expected,'STALE_TARGET_BEFORE_RENDER');const out=path.join(c.scratch,label+'.mp4');need(!exists(out)&&!exists(out+'.log'),'Render output exists; never overwrite');
  const start=Date.now(),meta=fixtureAdapter?await fixtureAdapter.render(c,out):nativeRender(c,out,spec.timeoutMs);
  need(regular(out)&&fs.statSync(out).size>0&&meta&&meta.frames===c.segment.durationInFrames&&Number.isSafeInteger(meta.audioStreams)&&meta.audioStreams>=0&&(meta.audioStreams===0&&meta.audioSha256===null||meta.audioStreams===1&&hex(meta.audioSha256)),'Render evidence invalid');
  c=refresh();need(c.currentHash===expected,'STALE_TARGET_AFTER_RENDER');return {outputFile:label+'.mp4',outputSha256:hash(out),renderMs:Date.now()-start,media:meta};
 };
 const restorePending=()=>{
  const pending=row.pending;need(pending&&Number.isSafeInteger(pending.round)&&pending.round>=1&&pending.round<=spec.steps.length,'Invalid pending attempt');const approved=spec.steps[pending.round-1],best=ensureBest();
  need(pending.beforeSha256===approved.beforeSha256&&pending.afterSha256===approved.afterSha256&&pending.beforeSha256===best.sourceSha256,'Pending attempt outside approved chain');
  c=refresh();need([pending.beforeSha256,pending.afterSha256].includes(c.currentHash),'External/concurrent change; manual recovery only');
  if(c.currentHash===pending.afterSha256)writeExpected(c.file,fs.readFileSync(safeFile(c.scratch,best.sourceFile)),pending.afterSha256);
  need(hash(c.file)===best.sourceSha256,'Rollback hash mismatch');row.pending=null;return 'RESTORED_BEST_EXACT';
 };
 try{
  c=refresh();row=loadCheckpoint(cp);
  if(row){need(row.schemaVersion===1&&row.planId===p.planId&&row.authorizationSha256===authorizationSha256&&row.scopeSha256===p.scopeSha256&&row.experimentId===spec.experimentId&&row.project===spec.slug&&row.sceneId===spec.sceneId&&Number.isSafeInteger(row.attempts)&&row.attempts>=0&&row.attempts<=spec.maxRounds&&Array.isArray(row.history)&&row.history.length<=row.attempts,'Checkpoint permission or scope changed');ensureBest();
   if(row.pending){const recovered=restorePending();row.status='STOP_INTERRUPTED';row.recovery=recovered;save();return {...safeSummary,...row};}
   need(c.currentHash===row.best.sourceSha256,'STALE_BEST');if(row.status!=='RUNNING')return {...safeSummary,...row,reused:true};
   // Never resume unattended work after an interruption; retain proven best.
   row.status='STOP_INTERRUPTED';save();return {...safeSummary,...row};
  }
  need(c.currentHash===spec.steps[0].beforeSha256,'Initial target not approved baseline');
  const diagnosis=inspect(c,spec,spec.beforeTrace);need(diagnosis.keys.length>0,'No reproducible mechanical finding; diagnosis/review only');
  // Validate every exact source transformation before any write.
  let bytes=fs.readFileSync(c.file);for(const r of spec.steps)bytes=scalarChange(bytes,r);
  need(!exists(path.join(c.scratch,'control-source.bin')),'Recovery file exists; use clean scratch');safeWrite(path.join(c.scratch,'control-source.bin'),fs.readFileSync(c.file));
  const control=await render('control',c.currentHash);
  row={schemaVersion:1,mode:fixture?'TEST_FIXTURE_ONLY':'AUTHORIZED_ISOLATED_CANDIDATE_ONLY',experimentId:spec.experimentId,project:spec.slug,sceneId:spec.sceneId,planId:p.planId,authorizationSha256,scopeSha256:p.scopeSha256,status:'RUNNING',attempts:0,history:[],control:{...control,sourceSha256:c.currentHash,diagnosis},best:{...control,sourceFile:'control-source.bin',sourceSha256:c.currentHash,diagnosis},pending:null};
  save();
  for(const [i,r] of spec.steps.entries()){
   if(row.attempts>=spec.maxRounds){row.status='STOP_BUDGET';break;}
   c=refresh();const best=ensureBest();need(c.currentHash===r.beforeSha256&&best.sourceSha256===r.beforeSha256,'Recipe does not match retained best');
   const newBytes=scalarChange(fs.readFileSync(c.file),r);
   row.attempts++;row.pending={round:i+1,beforeSha256:r.beforeSha256,afterSha256:r.afterSha256};save();
   try{
    writeExpected(c.file,newBytes,r.beforeSha256);c=refresh();
    const next=inspect(c,spec,r.afterTrace);
    const trial=await render('round-'+(i+1),r.afterSha256); // Keep both render artifacts for operator comparison.
    const before=best.diagnosis.keys,after=next.keys;
    const equalAudio=trial.media.audioStreams===row.control.media.audioStreams&&trial.media.audioSha256===row.control.media.audioSha256;
    const regressed=after.some(k=>!before.includes(k))||!equalAudio;
    const improved=!regressed&&after.length<before.length;
    row.history.push({round:i+1,beforeCount:before.length,afterCount:after.length,sourceSha256:r.afterSha256,diagnosis:next,render:trial,audioIdentityPreserved:equalAudio,outcome:regressed?'REGRESSION':improved?'MEASURED_RIG_IMPROVEMENT':'NO_PROGRESS'});
    if(!improved){row.recovery=restorePending();row.status=regressed?'STOP_REGRESSION':'STOP_NO_PROGRESS';save();break;}
    const src='best-source-'+(i+1)+'.bin';safeWrite(path.join(c.scratch,src),newBytes);
    row.best={...trial,sourceFile:src,sourceSha256:r.afterSha256,diagnosis:next};row.pending=null;row.status=after.length===0?'TECHNICAL_BEST_AWAITING_CREATIVE_REVIEW':'RUNNING';save();
    if(after.length===0)break;
   }catch(e){row.reason=e.message;try{row.recovery=restorePending();row.status='STOP_FAILED';}catch(recoveryError){row.recovery='FAIL_CLOSED_MANUAL_RECOVERY_REQUIRED';row.recoveryReason=recoveryError.message;row.status='STOP_SCOPE_CONFLICT';}save();break;}
  }
  if(row.status==='RUNNING')row.status='STOP_BUDGET';save();
  return {...safeSummary,...row};
 }finally{release();}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{const [specFile,scratch,flag,approvalFile]=process.argv.slice(2);need(specFile&&scratch&&(!flag||['--execute-authorized-candidate','--execute-synthetic-test'].includes(flag)&&approvalFile),'Usage: node tools/master-brain-candidate-correction.mjs SPEC.json SCRATCH [--execute-authorized-candidate APPROVAL.json | --execute-synthetic-test APPROVAL.json]');const s=read(path.resolve(specFile));
 if(flag){const c=context(ROOT,s,scratch);need(c.synthetic===(flag==='--execute-synthetic-test'),'Explicit production-copy vs synthetic test execution flag required');}
 const result=flag?await executeCandidateCorrection(ROOT,s,scratch,read(path.resolve(approvalFile))):planCandidateCorrection(ROOT,s,scratch);console.log(JSON.stringify(result,null,2));
 if(result.status?.startsWith('STOP_'))process.exitCode=2;
 }catch(e){console.error('[CANDIDATE STOP]',e.message);process.exitCode=1;}
}
