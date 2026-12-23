#!/usr/bin/env node
/** Master Brain observation foundation. Not a renderer, executor, approval store, or production gate. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {projectFolders} from './project-paths.mjs';
import {analyze} from './scene-approval-board.mjs';
import {checkSkillIntegrity} from './check-skill-integrity.mjs';
import {candidateInventory} from './preview-candidate.mjs';
import {collectRuntimeBinding} from './master-brain-freshness.mjs';
import {reviewBinding,validateDeliveryReview,verifyEvidenceFiles} from './director-delivery-review.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sha=x=>createHash('sha256').update(x).digest('hex');
const hashJSON=x=>sha(JSON.stringify(x));
function readJSON(file){return JSON.parse(fs.readFileSync(file,'utf8'))}
function hashFile(file){const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink())throw Error('Evidence must be a regular file');return sha(fs.readFileSync(file))}
const CORE=['CHATGPT-READ-FIRST.md','AGENTS.md','PRODUCTION-RULES.md','docs/rules/core.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md'];
const commonChecks=['scope/ACC protection (existing approval and regression tools)','review actual scoped output and affected scene handoffs'];
const routes={
 hand:{because:'Intent refers to human hand/contact; use anatomy and physical-contact guidance.',modules:['docs/visual/POV-AUTHORING-STANDARD.md','docs/visual/CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/production/PRODUCTION-TOOLKIT.md'],scope:'Affected actor hand/arm/contact plus motivated adjacent handoff.',checks:['qa:spatial (declared geometry, not limb proof)','qa:motion','native risk frames and actual contact/pose playback']},
 color:{because:'Intent refers to color/lighting/material; preserve geometry, timing and identities.',modules:['docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/visual/CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL.md','docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md'],scope:'Target material/light/grade only; preserve frame geometry and motion.',checks:['source-diff for non-color changes','native color/grayscale comparison and protected regression']},
 caption:{because:'Intent refers to caption/subtitle, not social posting metadata.',modules:['docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/caption/WORKFLOW-FINAL-CAPTION.md','docs/audio/SCENE-VO-ACC-WORKFLOW.md'],scope:'Target caption layout/timing using selected VO; preserve narrative and camera.',checks:['qa:captions (applicable contract only)','qa:spatial','actual subtitle read/timing review at phone size']},
 expression:{because:'Acting/expression is a scoped emotional proposal; actual facial and body reaction review still required.',modules:['docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md','docs/visual/POV-AUTHORING-STANDARD.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'],scope:'Explicit target expression/acting only; retain story ambiguity, narration, color and locked timing.',checks:['qa:motion','qa:spatial metadata only','silent/audio/combined actual reaction review']},
 sound:{because:'Sound design uses the existing local-first SFX and sound rules; VO is protected.',modules:['docs/audio/SOUND-DIRECTION-RULES.md','docs/audio/SFX-LOCAL-FIRST.md','docs/audio/WORKFLOW-VO-UNIVERSAL.md'],scope:'Target cue or BGM mix only; preserve selected narration and motion timing.',checks:['qa:sound','actual listening and gain/cue review, not inferred from metadata']},
 geometry:{because:'Spatial composition and geometry need existing POV, camera and spatial proof.',modules:['docs/visual/POV-AUTHORING-STANDARD.md','docs/visual/PORTRAIT-CAMERA-STANDARD.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/production/PRODUCTION-TOOLKIT.md'],scope:'Explicit target geometric/staging proposal; protect story, VO, ACC and adjoining handoff.',checks:['qa:motion','qa:spatial','actual frames, occlusion and normal speed playback']},
 motion:{because:'Motion rhythm and expressive movement are diagnostic proposals; use the current motion plan and performance evidence.',modules:['docs/motion/MOTION-DIRECTION-RULES.md','docs/visual/POV-AUTHORING-STANDARD.md','docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md','docs/visual/PORTRAIT-CAMERA-STANDARD.md'],scope:'Explicit target motion only; preserve existing VO, locked timing, geometry and approval.',checks:['qa:motion','qa:spatial metadata only','normal-speed playback, hold and continuity']},
 creative:{because:'Explicit emotional intent and viewer interpretation route to Creative Intelligence and existing storyboard; no motive invented.',modules:['docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/visual/POV-AUTHORING-STANDARD.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/visual/PORTRAIT-CAMERA-STANDARD.md','docs/audio/SOUND-DIRECTION-RULES.md','docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md'],scope:'Target emotional beat proposal only; preserve story facts, ambiguity, selected VO, and ACC.',checks:['qa:motion','qa:spatial metadata only','actual audio-only, silent visual, combined and audience interpretation review']},
 voice:{because:'VO audit routes to existing naturalization/pacing and recording workflow; do not regenerate selected recording.',modules:['docs/audio/CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL.md','docs/audio/WORKFLOW-VO-UNIVERSAL.md','docs/audio/SCENE-VO-ACC-WORKFLOW.md','docs/caption/WORKFLOW-FINAL-CAPTION.md'],scope:'Review target VO timing/prosody and recording evidence; preserve selected VO bytes and approved narration.',checks:['qa:sound','qa:captions (non-final contract)','actual listening and recording/ACC review']},
 continue:{because:'Resume existing project state and evidence; no implicit rewrite.',modules:['docs/audio/SCENE-VO-ACC-WORKFLOW.md','docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md'],scope:'Read state, decisionLog, relevant existing QA and board; no edits.',checks:['scene-approval-board','check:sync','current evidence freshness']},
 unknown:{because:'No unique supported intent. Do not infer a production task from ambiguous words.',modules:[],scope:'Diagnosis only; confirm target before changes.',checks:['Resolve intent and scope']}
};
import {recognize,POSITIVE} from './master-brain-intent.mjs';
export {recognize} from './master-brain-intent.mjs';
function resolveSceneNumbers(segments,numbers){
 const resolved=[],unresolved=[];
 const mapped=segments.map(s=>{
  const id=/s0*(\d{1,3})$/i.exec(s.id??''),title=/^(?:s|scene|scane|adegan)\s*0*(\d{1,3})\b/i.exec((s.title??'').trim());
  const markers=[...new Set([id?.[1],title?.[1]].filter(Boolean).map(Number))];
  return {id:s.id,markers,conflict:markers.length>1};
 });
 for(const number of numbers){
  const hits=mapped.filter(x=>x.markers.includes(number));
  if(hits.length!==1||hits[0].conflict||typeof hits[0].id!=='string'||mapped.filter(x=>x.id===hits[0].id).length!==1)unresolved.push(number);
  else resolved.push(hits[0].id);
 }
 return {resolved:[...new Set(resolved)],unresolved};
}
export function planObservation(manifest,request,board,caps){
 const parsed=recognize(request),route=routes[parsed.kind];
 const scenes=manifest.segments??[],selection=resolveSceneNumbers(scenes,parsed.sceneNumbers),targets=selection.resolved;
 const constraints=parsed.constraints.map(c=>{const r=resolveSceneNumbers(scenes,c.sceneNumbers);return {...c,sceneIds:r.resolved,unresolvedSceneNumbers:r.unresolved};});
 const approvalClaims=parsed.approvalClaims.map(c=>{const r=resolveSceneNumbers(scenes,c.sceneNumbers);return {...c,sceneIds:r.resolved,unresolvedSceneNumbers:r.unresolved};});
 const permitsProposal=['PROPOSAL_ONLY','AUDIT_PROPOSAL'].includes(parsed.requestMode);
 const overlaps=c=>(c.global||c.sceneIds.some(id=>targets.includes(id)))&&(c.aspect==='all'||c.aspect===parsed.kind);
 const reasonCodes=[...parsed.issues];
 if(parsed.kind==='unknown')reasonCodes.push('NO_UNIQUE_SUPPORTED_INTENT');
 if(approvalClaims.some(c=>c.unresolvedSceneNumbers.length))reasonCodes.push('APPROVAL_TARGET_UNRESOLVED');
 if(parsed.sceneNumbers.length>1)reasonCodes.push('MULTI_TARGET_DIAGNOSIS_ONLY');
 if(selection.unresolved.length||constraints.some(c=>c.unresolvedSceneNumbers.length))reasonCodes.push('UNRESOLVED_OR_CONFLICTING_SCENE_IDENTITY');
 if(POSITIVE.has(parsed.kind)&&targets.length===0)reasonCodes.push('TARGET_REQUIRED');
 if(POSITIVE.has(parsed.kind)&&constraints.some(overlaps))reasonCodes.push('PROTECTED_SCOPE_OVERLAP');
 const ambiguous=reasonCodes.length>0,target=!ambiguous&&targets.length===1?targets[0]:null;
 const profile=manifest.channelProfile??null;
 const channelRule=caps.channelRouting?.rulesByProfile?.[profile];
 const registry=caps.creativeModuleIntegrity?.modules??{};
 const contractOwners=['hand','expression','geometry','creative','motion'].includes(parsed.kind)?['docs/motion/MOTION-PLAN-CONTRACT.md','docs/production/EDITABLE-CONTRACT.md']:parsed.kind==='caption'?['docs/production/EDITABLE-CONTRACT.md']:[];
 const channelOwners=profile==='titipkan-kisah'?['creative','expression'].includes(parsed.kind)?['docs/rules/titipkan-kisah/brief-emosi.md']:parsed.kind==='sound'?['docs/rules/titipkan-kisah/rencana-musik-sfx.md']:[]:[];
 const requested=[...new Set([...CORE,...(channelRule?[channelRule]:[]),...route.modules,...contractOwners,...channelOwners])];
 const modules=requested.map(p=>({path:p,required:true,status:Object.hasOwn(registry,p)?'REGISTERED_SELECTED':'UNREGISTERED',available:Object.hasOwn(registry,p),selected:true,digest:registry[p]??null,loadedForCreativeWork:false,executed:false,applied:false,verified:false}));
 const approvalRows=board.rows.map(r=>({id:r.id,parentId:r.parentId??null,visualStatus:r.visual,recordingStatus:r.recording,finalStatus:r.final,approvalSource:r.approvalSource,appliedStatus:'NOT_INFERRED_FROM_APPROVAL',verifiedStatus:'NOT_INFERRED_FROM_APPROVAL'}));
 const codes=(board.warningDetails??board.warnings.map(message=>({code:'UNKNOWN_WARNING',message}))).map(w=>w.code);
 if(modules.some(m=>m.status==='UNREGISTERED'))reasonCodes.push('REQUIRED_MODULE_UNREGISTERED');
 if(!channelRule)reasonCodes.push('CHANNEL_RULE_UNRESOLVED');
 const blocked=reasonCodes.length>0;
 return {intent:parsed.kind,requestMode:parsed.requestMode,requestPurpose:parsed.requestPurpose,speechActs:parsed.speechActs,approvalClaims,candidateReferences:parsed.candidateReferences,candidateEvidenceStatus:(parsed.candidateReferences.length||parsed.requestMode==='CANDIDATE_REVIEW_ONLY')?'REFERENCE_ONLY_NOT_BOUND':'NOT_REQUESTED',interpretation:parsed.interpretation,requestSha256:parsed.requestSha256,target:{project:manifest.slug,channel:profile,scene:blocked?null:target,scenes:targets,requestedSceneNumbers:parsed.sceneNumbers,unresolvedSceneNumbers:selection.unresolved,ambiguous:blocked,reasonCodes:[...new Set(reasonCodes)]},selectionReason:route.because,decisionSources:['motiongraphic-video.json','PRODUCTION-STATE.json (decisionLog and explicit approval)','src/config/narration.json','generated board as view only','existing QA-REPORT and bound evidence'],scope:{permittedProposal:blocked?'Diagnosis only; no edit scope authorized.':parsed.requestPurpose==='EXPERIMENT'?'Experiment proposal only; no edit scope authorized.':!permitsProposal?'Diagnosis only; no edit scope authorized.':route.scope,constraints,unsupportedIntents:parsed.unsupportedIntents,protected:['Narration and selected/original VO','Unrelated scene source, assets and timing','State/decisionLog and ACC/LOCK (no auto-promotion)','Master dependencies and renderer']},modules,checks:[...route.checks,...commonChecks],approval:{rows:approvalRows,finalStatus:board.fullVideoApproval,selectedCount:approvalRows.filter(r=>r.visualStatus.startsWith('DIPILIH')).length,stage:board.progress.stage},warningCodes:[...new Set(codes)],openFindings:board.nextActions,proposedAction:parsed.requestMode==='APPROVAL_REVIEW_ONLY'?'User statement recorded as unverified; verify actual scoped artifact and decision before any ACC.':parsed.requestMode==='CANDIDATE_REVIEW_ONLY'?'Resolve actual candidate identity and bound evidence; no apply or ACC.':parsed.requestMode==='PREVIEW_REVIEW_ONLY'?'Clarify preview target and scope; do not change source.':blocked?'Diagnose or clarify target before any edit.':parsed.requestPurpose==='EXPLANATION'?'Explain using scoped evidence; no edit or experiment authorized.':parsed.requestMode==='DIAGNOSIS_ONLY'?'Review scoped evidence and feedback; no edit scope authorized.':parsed.requestPurpose==='EXPERIMENT'?'Prepare a bounded experiment proposal; no production edit or render authorized.':codes.includes('TIMING_CONFLICT')?'Review actual timing conflict before relying on approval.':codes.some(c=>['SOURCE_CONFLICT','SOURCE_MISSING','UNKNOWN_WARNING'].includes(c))?'Diagnose unresolved source or warning.':parsed.kind==='continue'?board.nextActions[0]:'Inspect target and relevant actual evidence before proposing a patch.'};
}
const exempt=new Set(['QA-REPORT.md','production/SCENE-VO-ACC-BOARD.md','production/AUDIO-INVENTORY.json','production/VO-TIMELINE.json']);
export function observationBinding(root,project,output=null,onInventory=null){
 const rows=candidateInventory(project).filter(r=>!exempt.has(r.path));if(typeof onInventory==='function')onInventory(rows.map(r=>Object.freeze({...r})));
 const caps=readJSON(path.join(root,'contracts/studio-capabilities.json'));
 const ruleFiles=Object.keys(caps.creativeModuleIntegrity.modules).sort().map(rel=>[rel,hashFile(path.join(root,rel))]);
 // Record source/assets/VO together; classify no permission from their presence. Also bind current rules, policy code and video bytes.
 const runtime=collectRuntimeBinding(root,{fixtureProjectDir:project});
 return {projectSha256:hashJSON(rows),rulesSha256:hashJSON(ruleFiles),runtimeSha256:runtime.sha256,runtimeBinding:runtime,outputSha256:output?hashFile(output):null,qaReportSha256:fs.existsSync(path.join(project,'QA-REPORT.md'))?hashFile(path.join(project,'QA-REPORT.md')):null,files:rows.length};
}
export function resumeObservation(previous,current){
 if(!previous)return {status:'NEW_OBSERVATION',mayExecute:false};
 if(previous.schemaVersion!==1||previous.mode!=='OBSERVATION_ONLY'||previous.receiptSha256!==hashJSON(previous.payload))return {status:'INVALID_CHECKPOINT',mayExecute:false};
 const p=previous.payload;
 if(!p||p.requestSha256!==current.requestSha256||p.project!==current.project)return {status:'DIFFERENT_REQUEST',mayExecute:false};
 if(hashJSON(p.binding)!==hashJSON(current.binding))return {status:'STALE_EVIDENCE',mayExecute:false};
 if(p.observationId!==current.observationId)return {status:'STALE_EVIDENCE',mayExecute:false};
 return {status:'REUSE_OBSERVATION_NO_DUPLICATE_EFFECT',mayExecute:false};
}
export function makeCheckpoint(payload){return {schemaVersion:1,mode:'OBSERVATION_ONLY',payload,receiptSha256:hashJSON(payload)}}
export function observeProject(root,req){
 checkSkillIntegrity(root); // Integrity check only, not proof rules were applied by the producer.
 const p=projectFolders(root).find(x=>x.slug===req.slug);if(!p)throw Error('Project slug is not registered');
 const m=readJSON(p.manifest),caps=readJSON(path.join(root,'contracts/studio-capabilities.json')),board=analyze(p.dir);
 const plan=planObservation(m,req.request,board,caps),binding=observationBinding(root,p.dir,req.output,req.onInventory);
 const stateFile=path.join(p.dir,'PRODUCTION-STATE.json'),state=fs.existsSync(stateFile)?readJSON(stateFile):null;
 plan.approval.statePhase=state?.phase??null;plan.approval.decisionLogCount=Array.isArray(state?.decisionLog)?state.decisionLog.length:null;
 let evidence={status:req.output?'OUTPUT_BOUND_NOT_REVIEWED':'NOT_TESTED',outputPresent:!!req.output,receiptStructureValid:false,evidenceFilesVerified:false,verified:false};
 if(req.report||req.receipt){
  if(!req.report||!req.receipt||!req.output)throw Error('Review requires output + actual report + receipt');
  binding.reportSha256=hashFile(req.report);binding.receiptSha256=hashFile(req.receipt);
  const rb=reviewBinding(root,p.dir,req.output);
  const report=readJSON(req.report),result=validateDeliveryReview(report,m,readJSON(req.receipt),rb);
  let filesVerified=false;
  if(result.ok){try{verifyEvidenceFiles(report,path.dirname(path.resolve(req.report)));filesVerified=true}catch{filesVerified=false}}
  // Only verify referenced file bytes and receipt structure; never infer actual review/ACC from these.
  evidence={status:result.ok&&filesVerified?'RECEIPT_STRUCTURE_VALID_EVIDENCE_FILES_VERIFIED':'REVIEW_BLOCKED',outputPresent:true,receiptStructureValid:result.ok,evidenceFilesVerified:filesVerified,verified:false,errorCount:(result.errors?.length??0)+(result.ok&&!filesVerified?1:0)};
 }
 const base={project:m.slug,requestSha256:plan.requestSha256,binding,evidenceStatus:evidence.status,decisionSha256:hashJSON({target:plan.target,requestMode:plan.requestMode,speechActs:plan.speechActs,approvalClaims:plan.approvalClaims,candidateReferences:plan.candidateReferences,scope:plan.scope,approval:plan.approval,findings:plan.openFindings,next:plan.proposedAction,evidence})};
 const payload={...base,observationId:hashJSON(base)},checkpoint=makeCheckpoint(payload);
 const recovery=resumeObservation(req.previous,payload);
 const currentNext=evidence.status==='REVIEW_BLOCKED'?'Review receipt structure and actual evidence files before relying on QA; no edit or ACC inferred.':plan.proposedAction;
 const nextAction=['STALE_EVIDENCE','INVALID_CHECKPOINT'].includes(recovery.status)?'Recheck current source/rules/assets/VO/output/QA findings; old receipt not reusable. '+currentNext:recovery.status==='REUSE_OBSERVATION_NO_DUPLICATE_EFFECT'?'Reuse observation; '+currentNext:currentNext;
 return {schemaVersion:1,mode:'OBSERVATION_ONLY',...plan,evidence,binding,recovery,nextAction,checkpoint,execution:{autoApply:false,autoRender:false,autoApproval:false,status:'NO_EFFECTS_EXECUTED'}};
}
function outsideRoot(root,file){
 const p=path.resolve(file),parent=fs.realpathSync(path.dirname(p)),relative=path.relative(fs.realpathSync(root),parent);
 if(relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw Error('Checkpoint must be outside Master');
 return path.join(parent,path.basename(p));
}
export function saveCheckpoint(root,file,checkpoint){
 const p=outsideRoot(root,file),data=JSON.stringify(checkpoint,null,2)+'\n';
 try{fs.writeFileSync(p,data,{flag:'wx'});return 'CREATED';}catch(e){if(e.code!=='EEXIST')throw e;const stat=fs.lstatSync(p);if(!stat.isFile()||stat.isSymbolicLink()||fs.readFileSync(p,'utf8')!==data)throw Error('Checkpoint already exists with different or unsafe content; choose a new file');return 'REUSED_NO_WRITE';}
}
function cli(){
 const args=process.argv.slice(2),map={};if(args.length===1&&args[0]==='--help'){console.log('Observation only: node tools/master-brain-observe.mjs --project SLUG --request "revisi tangan Scene 3" [--output FILE --report FILE --receipt FILE] [--resume CHECKPOINT] [--save CHECKPOINT_OUTSIDE_MASTER]');return;}
 const valid=new Set(['--project','--request','--output','--report','--receipt','--resume','--save']);
 for(let i=0;i<args.length;i+=2){if(!valid.has(args[i])||map[args[i]]||!args[i+1]||args[i+1].startsWith('--'))throw Error('Invalid or duplicate argument');map[args[i]]=args[i+1]}
 const result=observeProject(ROOT,{slug:map['--project'],request:map['--request'],output:map['--output'],report:map['--report'],receipt:map['--receipt'],previous:map['--resume']?readJSON(outsideRoot(ROOT,map['--resume'])):null});
 if(map['--save'])result.checkpointStatus=saveCheckpoint(ROOT,map['--save'],result.checkpoint);
 console.log(JSON.stringify(result,null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{cli()}catch(e){console.error('[OBSERVATION BLOCKED] '+e.message);process.exitCode=1}}
