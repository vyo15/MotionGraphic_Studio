#!/usr/bin/env node
/** Bounded fixture-only correction controller. No production writer, arbitrary patch command or ACC. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createHash,randomUUID} from 'node:crypto';import {spawnSync} from 'node:child_process';import {createRequire} from 'node:module';
import {projectFolders} from './project-paths.mjs';import {candidateInventory} from './preview-candidate.mjs';import {enterWorkspace} from './production-lock.mjs';import {verifyRigTrace,rigSourceTreeSha256} from './rig-geometry-proof.mjs';import {runBrain} from './master-brain.mjs';
import {collectRuntimeBinding} from './master-brain-freshness.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),sha=b=>createHash('sha256').update(b).digest('hex'),digest=x=>sha(JSON.stringify(x)),hashFile=p=>sha(fs.readFileSync(p));
const slug='mbh-pilot-handoff-amplop',target='src/config/rig-sampler.mjs';const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const renderProps={showSfx:false,sfxGain:1};
const recipes=Object.freeze({
 P2_CONTACT_SINGLE_FRAME:Object.freeze({anchor:'export const FAULT=true;',replacement:'export const FAULT=false;',code:'CONTACT_GAP',frame:83,actor:'receiver',hypothesis:'Correct only injected receiver grip offset on frame 83',permitted:f=>f.actor==='receiver'&&((f.code==='CONTACT_GAP'&&f.frame===83)||(f.code==='WRIST_JUMP'&&[83,84].includes(f.frame))||(f.code==='WRIST_ACCELERATION'&&[83,84,85].includes(f.frame)))}),
 P2_ELBOW_SIDE_SINGLE_FRAME:Object.freeze({anchor:'export const ELBOW_FAULT=true;',replacement:'export const ELBOW_FAULT=false;',code:'ELBOW_SIDE',frame:120,actor:'receiver',hypothesis:'Restore receiver elbow bend sign on frame 120; wrist and grip remain unchanged',permitted:f=>f.actor==='receiver'&&f.code==='ELBOW_SIDE'&&f.frame===120})
});
const exists=p=>{try{fs.lstatSync(p);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}};
const regular=p=>{const st=fs.lstatSync(p);return st.isFile()&&!st.isSymbolicLink()&&st.nlink===1;};
function validateRenderProps(scratch){const p=path.join(scratch,'silent-props.json');if(exists(p))check(regular(p)&&fs.readFileSync(p,'utf8')===JSON.stringify(renderProps),'STALE_RENDER_PROPS');}
function correction(before,recipe,spec){check(before.split(recipe.anchor).length===2,'Recipe anchor missing or ambiguous');const next=before.replace(recipe.anchor,recipe.replacement);check(sha(next)===spec.afterSha256,'Recipe after hash mismatch');return next;}
function exactSourceWrite(file,bytes,expected){check(regular(file)&&hashFile(file)===expected,'STALE_TARGET - no overwrite');const tmp=file+'.'+randomUUID()+'.tmp';const fd=fs.openSync(tmp,'wx');try{fs.writeFileSync(fd,bytes);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}try{check(regular(file)&&hashFile(file)===expected,'STALE_TARGET - no overwrite');fs.renameSync(tmp,file);}catch(e){if(exists(tmp))fs.unlinkSync(tmp);throw e;}}
function assertKnownFinding(finding,recipe){const rows=finding?.findings;check(finding?.ok===false&&Array.isArray(rows)&&rows.some(f=>f.code===recipe.code&&f.frame===recipe.frame&&f.actor===recipe.actor),'Known root cause not reproduced; no edit');check(rows.every(recipe.permitted)&&!(finding.errors??[]).length,'Finding outside recipe scope; no edit');}
function check(c,m){if(!c)throw Error(m);}const inside=(a,b)=>{const r=path.relative(a,b);return r===''||(!r.startsWith('..'+path.sep)&&r!=='..'&&!path.isAbsolute(r));};
function realFile(base,rel){check(typeof rel==='string'&&!path.isAbsolute(rel)&&!rel.includes('\\')&&rel.split('/').every(p=>p&&p!=='.'&&p!=='..'),'Invalid path');const p=path.resolve(base,rel),real=fs.realpathSync(p);check(inside(base,real)&&!fs.lstatSync(p).isSymbolicLink()&&fs.statSync(real).isFile(),'Unsafe linked or escaped source');return real;}
function context(root,spec,scratch){
 root=fs.realpathSync(root);scratch=fs.realpathSync(scratch);const active=fs.realpathSync(spec.protectedRoot);check(!inside(root,active)&&!inside(active,root)&&!inside(root,scratch)&&!inside(active,scratch)&&!inside(scratch,root)&&!inside(scratch,active),'Candidate, active and scratch must be separate');check(fs.realpathSync(spec.candidateRoot)===root,'Candidate root mismatch');
 const marker=read(realFile(root,'MBH-FIXTURE-ONLY.json'));check(marker.schemaVersion===1&&marker.candidateRoot===root&&marker.protectedRoot===active&&marker.allowedSlug===slug&&marker.authority==='SYNTHETIC_FIXTURE_ONLY','Fixture isolation marker invalid');
 check(spec.schemaVersion===1&&spec.slug===slug&&Object.hasOwn(recipes,spec.recipe)&&Array.isArray(spec.allowedPaths)&&spec.allowedPaths.length===1&&spec.allowedPaths[0]===target,'Unapproved fixture recipe/scope');
 check(Number.isSafeInteger(spec.maxAttempts)&&spec.maxAttempts>=1&&spec.maxAttempts<=2&&Number.isSafeInteger(spec.timeoutMs)&&spec.timeoutMs>=5000&&spec.timeoutMs<=300000,'Invalid fixture budget');
 check([spec.beforeSha256,spec.afterSha256].every(x=>/^[a-f0-9]{64}$/.test(x))&&spec.beforeSha256!==spec.afterSha256,'Invalid source hashes');
 const p=projectFolders(root).find(x=>x.slug===slug);check(p,'Fixture project missing');const dir=fs.realpathSync(p.dir),m=read(realFile(dir,'motiongraphic-video.json'));check(inside(root,dir)&&m.slug===slug&&m.productionStage==='draft'&&m.id==='MbhPilotHandoffAmplop','Only synthetic draft fixture');
 const file=realFile(dir,target);check(regular(file),'Unsafe linked target');validateRenderProps(scratch);const inventory=candidateInventory(dir).filter(x=>x.path!==target);const runtime=collectRuntimeBinding(root,{fixtureProjectDir:dir,options:{renderEntry:'src/index.ts',renderProps,renderScale:0.5,codec:'h264',concurrency:2}});
 return {root,active,scratch,dir,m,file,recipe:recipes[spec.recipe],scopeHash:digest({inventory,runtime}),specHash:digest(spec),currentHash:hashFile(file)};
}
function atomic(p,v){const tmp=p+'.'+randomUUID()+'.tmp';const fd=fs.openSync(tmp,'wx');try{fs.writeFileSync(fd,JSON.stringify(v,null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}fs.renameSync(tmp,p);}
function checkpoint(p){if(!exists(p))return null;check(regular(p),'Invalid checkpoint');const {receipt,...body}=read(p);check(receipt===digest(body),'Corrupt checkpoint; stop without edits');return body;}
function save(p,row){atomic(p,{...row,receipt:digest(row)});}
function safeNewFile(p,b){check(!exists(p),'Output already exists');fs.writeFileSync(p,b,{flag:'wx'});}
export async function runFixture(root,spec,scratch,{execute=false,stopAfterApply=false,adapter}={}){
 let c=context(root,spec,scratch);
 const baseView={mode:execute?'FIXTURE_EXECUTION_ONLY':'OBSERVATION_ONLY',slug,source:target,recipe:spec.recipe,planId:digest({scope:c.scopeHash,spec:c.specHash}),canApplyProduction:false,autoApproval:false};
 if(!execute)return {...baseView,status:'PROPOSED_NOT_APPLIED',currentHash:c.currentHash,protectedScopeHash:c.scopeHash};
 const release=enterWorkspace(c.root);let row,checkpointOwned=false,cp=path.join(c.scratch,'fixture-checkpoint.json'),backup=path.join(c.scratch,'fixture-original.mjs'),out=path.join(c.scratch,'fixture-corrected.mp4');
 const persist=()=>save(cp,row);
 try{
  c=context(root,spec,scratch);row=checkpoint(cp);
  if(row){check(row.planId===baseView.planId&&row.scopeHash===c.scopeHash,'STALE_SCOPE - source/VO/assets/rules/runtime changed; no overwrite');if(row.status==='RENDERED'){check(c.currentHash===spec.afterSha256&&exists(backup)&&regular(backup)&&hashFile(backup)===spec.beforeSha256&&exists(out)&&regular(out)&&hashFile(out)===row.outputSha256,'STALE_RENDER_RECEIPT');return {...baseView,status:'REUSED_VERIFIED_RENDER',attempts:row.attempts,outputSha256:row.outputSha256,creativeVerified:false};}
   check(['PREPARED','APPLIED','VERIFIED'].includes(row.status),'Checkpoint terminal; stop');check(exists(backup)&&regular(backup)&&hashFile(backup)===spec.beforeSha256,'Recovery original missing or changed');checkpointOwned=true;
  }else{
   check(!exists(out),'Existing output without verified receipt; do not overwrite');check(!exists(backup),'Recovery backup already exists; stop');check(c.currentHash===spec.beforeSha256,'Baseline target hash mismatch');const before=fs.readFileSync(c.file,'utf8');correction(before,c.recipe,spec);
   // Cheap source and authored rig gate before writing; require a known reproducible contact defect.
   const finding=await adapter.review(c,'before');assertKnownFinding(finding,c.recipe);
   safeNewFile(backup,Buffer.from(before,'utf8'));row={schemaVersion:1,planId:baseView.planId,scopeHash:c.scopeHash,status:'PREPARED',attempts:0,beforeSha256:spec.beforeSha256,afterSha256:spec.afterSha256,hypothesis:c.recipe.hypothesis,diagnosis:{recipe:spec.recipe,code:c.recipe.code,frame:c.recipe.frame,actor:c.recipe.actor},beforeFinding:finding.findings,history:[]};persist();checkpointOwned=true;
  }
  if(row.status==='PREPARED'){
   c=context(root,spec,scratch);check(c.scopeHash===row.scopeHash,'STALE_SCOPE_BEFORE_WRITE');
   if(c.currentHash===spec.beforeSha256){check(row.attempts<spec.maxAttempts,'Attempt budget exhausted');const next=correction(fs.readFileSync(c.file,'utf8'),c.recipe,spec);exactSourceWrite(c.file,next,spec.beforeSha256);row.attempts++;row.history.push('APPLIED_ONE_SOURCE');}
   else if(c.currentHash===spec.afterSha256){row.attempts=Math.max(1,row.attempts);row.history.push('RESUMED_ALREADY_APPLIED');}
   else throw Error('STALE_TARGET - no overwrite');
   row.status='APPLIED';persist();
  }
  if(stopAfterApply)return {...baseView,status:'CHECKPOINTED_AFTER_APPLY',attempts:row.attempts};
  c=context(root,spec,scratch);check(c.scopeHash===row.scopeHash&&c.currentHash===spec.afterSha256,'STALE_INPUT_AFTER_APPLY');
  if(row.status==='APPLIED'){const review=await adapter.review(c,'after');if(!review.ok||!Array.isArray(review.findings)||review.findings.length!==0||(review.errors??[]).length)throw Error('REGRESSION_OR_NO_PROGRESS');row.afterFindingCount=review.findings.length;row.status='VERIFIED';row.history.push('STATIC_RIG_VERIFIED_NOT_CREATIVE');persist();}
  c=context(root,spec,scratch);check(c.scopeHash===row.scopeHash&&c.currentHash===spec.afterSha256,'STALE_BEFORE_RENDER');check(!exists(out),'Existing output without verified receipt; do not overwrite');const start=Date.now();const result=await adapter.render(c,out,spec.timeoutMs);check(result.ok&&exists(out)&&regular(out)&&fs.statSync(out).size>0,'RENDER_FAILED');
  const after=context(root,spec,scratch);check(after.scopeHash===row.scopeHash&&after.currentHash===spec.afterSha256,'STALE_AFTER_RENDER - no overwrite');row.status='RENDERED';row.renderMs=Date.now()-start;row.outputSha256=hashFile(out);row.history.push('NATIVE_OUTPUT_BOUND_NOT_CREATIVE_APPROVAL');persist();return {...baseView,status:row.status,attempts:row.attempts,outputSha256:row.outputSha256,creativeVerified:false};
 }catch(e){
  // Roll back only our exact source if protected inventory still matches. Never replace intervening edits.
  if(checkpointOwned&&row&&['PREPARED','APPLIED','VERIFIED'].includes(row.status)){let recovery='NOT_SAFE_TO_RESTORE';try{const now=context(root,spec,scratch);if(now.scopeHash===row.scopeHash&&now.currentHash===spec.afterSha256&&exists(backup)&&regular(backup)&&hashFile(backup)===spec.beforeSha256){exactSourceWrite(now.file,fs.readFileSync(backup),spec.afterSha256);recovery=hashFile(now.file)===spec.beforeSha256?'RESTORED_EXACT':'RESTORE_MISMATCH';}}catch{}row.status='STOP_FAILED';row.reason=e.message;row.recovery=recovery;persist();}
  throw e;
 }finally{release();}
}
async function reviewActual(c,phase){const sampler=await import(pathToFileURL(c.file)+'?'+hashFile(c.file));const srcFile=p=>({path:p,sha256:hashFile(realFile(c.dir,p))});let trace={schemaVersion:1,sceneId:c.m.segments[0].id,start:0,end:c.m.durationInFrames,fps:c.m.fps,sourceTreeSha256:rigSourceTreeSha256(c.dir),source:srcFile(target),sources:[srcFile('src/scenes/HandoffScene.tsx'),srcFile('src/Video.tsx'),srcFile('src/pov/HumanVector.tsx')],frames:Array.from({length:c.m.durationInFrames},(_,i)=>sampler.rigAt(i)),rigs:sampler.calibration,layerRules:sampler.layerRules};const file=path.join(c.scratch,'rig-'+phase+'.json');safeNewFile(file,JSON.stringify(trace));const proof=verifyRigTrace(c.dir,c.m,file);const observation=await runBrain(c.root,{slug,request:'audit tangan S01',rigTrace:file});safeNewFile(path.join(c.scratch,'brain-'+phase+'.json'),JSON.stringify(observation,null,2));if(phase==='after'&&!observation.gates.every(x=>x.status==='PASS'))return {...proof,ok:false};return proof;}
function renderActual(c,out,timeoutMs){const require=createRequire(path.join(c.root,'package.json'));const pkgpath=require.resolve('@remotion/cli/package.json'),pkg=read(pkgpath),bin=typeof pkg.bin==='string'?pkg.bin:pkg.bin.remotion;const cli=path.resolve(path.dirname(pkgpath),bin);const props=path.join(c.scratch,'silent-props.json');validateRenderProps(c.scratch);if(!exists(props))safeNewFile(props,JSON.stringify(renderProps));const result=spawnSync(process.execPath,[cli,'render','src/index.ts',c.m.id,out,'--props='+props,'--scale=0.5','--concurrency=2','--codec=h264','--log=error'],{cwd:c.root,windowsHide:true,timeout:timeoutMs,encoding:'utf8',maxBuffer:8*1024*1024});safeNewFile(path.join(c.scratch,'render.log'),String(result.stdout??'')+'\n'+String(result.stderr??''));return {ok:result.status===0};}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const [specFile,scratch,...flags]=process.argv.slice(2);check(specFile&&scratch&&flags.every(f=>['--execute-fixture','--stop-after-apply'].includes(f)),'Usage: node tools/master-brain-fixture-run.mjs SPEC.json SCRATCH [--execute-fixture] [--stop-after-apply]');console.log(JSON.stringify(await runFixture(ROOT,read(specFile),scratch,{execute:flags.includes('--execute-fixture'),stopAfterApply:flags.includes('--stop-after-apply'),adapter:{review:reviewActual,render:renderActual}}),null,2));}catch(e){console.error('[FIXTURE STOP]',e.message);process.exitCode=1;}}
