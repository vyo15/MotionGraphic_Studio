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
 continue:{because:'Resume existing project state and evidence; no implicit rewrite.',modules:['docs/audio/SCENE-VO-ACC-WORKFLOW.md','docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md'],scope:'Read state, decisionLog, relevant existing QA and board; no edits.',checks:['scene-approval-board','check:sync','current evidence freshness']},
 unknown:{because:'No unique supported intent. Do not infer a production task from ambiguous words.',modules:[],scope:'Diagnosis only; confirm target before changes.',checks:['Resolve intent and scope']}
};
// A deliberately conservative local grammar. Negative clauses never contribute positive intent.
// Coordinated scene labels are collected, but multi-target edits stay diagnosis-only in Phase 1.1.
const ASPECTS={
 hand:/\b(tangan|jari|pergelangan|lengan|grip|hand|kontak fisik)\b/u,
 color:/\b(warna|grading|lighting|highlight|shadow|material|color|pencahayaan|bayangan)\b/u,
 caption:/\b(caption|subtitle|subtitel)\b/u,
 expression:/\b(ekspresi(?:nya)?|acting|mimik|tatapan|facial|expression)\b/u,
 other:/\b(komposisi|kamera|camera|pose|audio|musik|suara|vo|durasi|timing|naskah|cerita|karakter|motion|animasi|transisi|background|latar|objek)\b/u
};
const POSITIVE=new Set(['hand','color','caption']);
const NEGATIVE=/^(?:jangan|jgn|tidak\s+boleh|(?:tidak|nggak|gak|enggak|ga)\s+(?:usah|perlu|boleh)|dilarang|hindari|kecuali|tanpa(?:\s+mengubah|\s+merubah)?|pertahankan|tetap(?:kan)?|do\s+not|don't|never|without(?:\s+changing)?|preserve|keep)\b/u;
const NEGATIVE_SPLIT=/\s+(?=(?:jangan|jgn|tidak\s+boleh|(?:tidak|nggak|gak|enggak|ga)\s+(?:usah|perlu|boleh)|dilarang|hindari|kecuali|tanpa(?:\s+mengubah|\s+merubah)?|pertahankan|tetap(?:kan)?|do\s+not|don't|never|without(?:\s+changing)?|preserve|keep)\b)/gu;
const REFERENCE=/\b(?:scene|scane|adegan|s)\s*0*(\d{1,3})\b/gu;
const nextNumber=/^\s*(?:(?:scene|scane|adegan|s)\s*)?0*(\d{1,3})\b/u;
const listJoin=/^\s*(,|dan\b|and\b|&|\/|atau\b|or\b|sampai\b|hingga\b|to\b|-)\s*/u;
const isRange=j=>['sampai','hingga','to','-'].includes(j);
function collectSceneNumbers(text){
 const numbers=new Set(),issues=[];const add=n=>{if(n<1||n>999)issues.push('INVALID_SCENE_NUMBER');else numbers.add(n);};
 for(const match of text.matchAll(REFERENCE)){
  let previous=Number(match[1]);add(previous);
  let rest=text.slice(match.index+match[0].length);
  while(true){
   const join=listJoin.exec(rest);if(!join)break;
   const tail=rest.slice(join[0].length),next=nextNumber.exec(tail);
   if(!next){if(isRange(join[1])||/^(?:berikutnya|selanjutnya|sebelumnya|next|previous|semua|all|lainnya)\b/u.test(tail))issues.push('UNRESOLVED_SCENE_COORDINATION');break;}
   const n=Number(next[1]);
   if(isRange(join[1])){
    if(n<previous||n-previous>100){issues.push('INVALID_OR_OVERSIZED_RANGE');}
    else for(let i=previous+1;i<=n;i++)add(i);
   }
   add(n);previous=n;rest=tail.slice(next[0].length);
   if(['atau','or','/'].includes(join[1]))issues.push('ALTERNATIVE_SCENE_TARGETS');
  }
 }
 // Expressions such as "scene berikutnya" or "scene 3 dan berikutnya" are never ordinal guesses.
 if(/\b(?:scene|scane|adegan)\s+(?:berikutnya|selanjutnya|sebelumnya|next|previous|semua|all|lainnya)\b/u.test(text))issues.push('UNRESOLVED_SCENE_REFERENCE');
 return {numbers:[...numbers],issues:[...new Set(issues)]};
}
function clauses(text){
 return text.split(/[\n;.!?]+|,\s*(?=[\p{L}])(?!\s*(?:s\s*\d|scene\s*\d|scane\s*\d|adegan\s*\d))|\s+(?:tapi|tetapi|namun|melainkan|but)\s+/gu)
  .flatMap(part=>{
   const pieces=part.trim().split(NEGATIVE_SPLIT);
   // "warna S03 jangan diubah": a leading noun/scene phrase is the protected object.
   if(pieces.length>1&&!NEGATIVE.test(pieces[0])&&NEGATIVE.test(pieces[1])&&!/\b(perbaiki|revisi|ubah|ganti|edit|fix|revise|change|lanjut(?:kan)?)\b/u.test(pieces[0])&&(aspects(pieces[0]).length||collectSceneNumbers(pieces[0]).numbers.length))return [pieces[1]+' '+pieces[0],...pieces.slice(2)];
   return pieces;
  }).map(s=>s.trim()).filter(Boolean);
}
function aspects(text){
 const found=Object.entries(ASPECTS).filter(([,r])=>r.test(text)).map(([key])=>key);
 if(found.includes('caption')&&/\b(posting|instagram|tiktok|hashtag)\b/u.test(text))return [...found.filter(x=>x!=='caption'),'other'];
 return found;
}
export function recognize(request){
 if(typeof request!=='string'||!request.trim())throw Error('Request is required');
 const s=request.normalize('NFKC').toLowerCase().trim().replace(/[–—−]/gu,'-');
 const positive=new Set(),sceneNumbers=new Set(),constraints=[],issues=[];
 let resume=false;
 for(const part of clauses(s)){
  const neg=NEGATIVE.test(part),ref=collectSceneNumbers(part),found=aspects(part);
  issues.push(...ref.issues);
  if(neg){
   // Unrecognized negation (including "don't forget") is not a positive instruction.
   const any=/\b(?:apa pun|apapun|semua|seluruh|anything|everything)\b/u.test(part);
   const onlyScene=ref.numbers.length>0&&/^(?:jangan|tidak boleh|dilarang|tanpa|do not|don't|never|preserve|pertahankan|keep)\s+(?:(?:ubah|mengubah|merubah|change|edit|revisi)\s+)?(?:scene|scane|adegan|s)\s*\d/u.test(part);
   const protectedAspects=any||onlyScene?['all']:found.length?found:['unresolved'];
   for(const aspect of protectedAspects)constraints.push({aspect,sceneNumbers:ref.numbers,global:ref.numbers.length===0});
   if(protectedAspects.some(x=>!POSITIVE.has(x)&&x!=='all')||/\b(?:jangan lupa|don't forget|kecuali)\b/u.test(part))issues.push('UNSUPPORTED_PROTECTION');
   continue;
  }
  for(const aspect of found)positive.add(aspect);
  for(const n of ref.numbers)sceneNumbers.add(n);
  if(/\b(lanjut|lanjutkan|continue|resume)\b/u.test(part))resume=true;
 }
 const matches=[...positive],unsupported=matches.filter(x=>!POSITIVE.has(x));
 if(unsupported.length)issues.push('UNSUPPORTED_POSITIVE_INTENT');
 if(matches.length>1||resume&&matches.length)issues.push('MULTIPLE_POSITIVE_INTENTS');
 const kind=matches.length===1&&!unsupported.length&&!resume?matches[0]:matches.length===0&&resume?'continue':'unknown';
 return {kind,sceneNumbers:[...sceneNumbers],constraints,issues:[...new Set(issues)],unsupportedIntents:unsupported,requestSha256:sha(s)};
}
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
 const overlaps=c=>(c.global||c.sceneIds.some(id=>targets.includes(id)))&&(c.aspect==='all'||c.aspect===parsed.kind);
 const reasonCodes=[...parsed.issues];
 if(parsed.kind==='unknown')reasonCodes.push('NO_UNIQUE_SUPPORTED_INTENT');
 if(parsed.sceneNumbers.length>1)reasonCodes.push('MULTI_TARGET_DIAGNOSIS_ONLY');
 if(selection.unresolved.length||constraints.some(c=>c.unresolvedSceneNumbers.length))reasonCodes.push('UNRESOLVED_OR_CONFLICTING_SCENE_IDENTITY');
 if(POSITIVE.has(parsed.kind)&&targets.length===0)reasonCodes.push('TARGET_REQUIRED');
 if(POSITIVE.has(parsed.kind)&&constraints.some(overlaps))reasonCodes.push('PROTECTED_SCOPE_OVERLAP');
 const ambiguous=reasonCodes.length>0,target=!ambiguous&&targets.length===1?targets[0]:null;
 const profile=manifest.channelProfile??null;
 const channelRule=caps.channelRouting?.rulesByProfile?.[profile];
 const registry=caps.creativeModuleIntegrity?.modules??{};
 const requested=[...new Set([...CORE,...(channelRule?[channelRule]:[]),...route.modules])];
 const modules=requested.map(p=>({path:p,required:true,status:Object.hasOwn(registry,p)?'REGISTERED_SELECTED':'UNREGISTERED',digest:registry[p]??null,loadedForCreativeWork:false,applied:false,verified:false}));
 const approvalRows=board.rows.map(r=>({id:r.id,parentId:r.parentId??null,visualStatus:r.visual,recordingStatus:r.recording,finalStatus:r.final,approvalSource:r.approvalSource,appliedStatus:'NOT_INFERRED_FROM_APPROVAL',verifiedStatus:'NOT_INFERRED_FROM_APPROVAL'}));
 const codes=(board.warningDetails??board.warnings.map(message=>({code:'UNKNOWN_WARNING',message}))).map(w=>w.code);
 if(modules.some(m=>m.status==='UNREGISTERED'))reasonCodes.push('REQUIRED_MODULE_UNREGISTERED');
 if(!channelRule)reasonCodes.push('CHANNEL_RULE_UNRESOLVED');
 const blocked=reasonCodes.length>0;
 return {intent:parsed.kind,requestSha256:parsed.requestSha256,target:{project:manifest.slug,channel:profile,scene:blocked?null:target,scenes:targets,requestedSceneNumbers:parsed.sceneNumbers,unresolvedSceneNumbers:selection.unresolved,ambiguous:blocked,reasonCodes:[...new Set(reasonCodes)]},selectionReason:route.because,decisionSources:['motiongraphic-video.json','PRODUCTION-STATE.json (decisionLog and explicit approval)','src/config/narration.json','generated board as view only','existing QA-REPORT and bound evidence'],scope:{permittedProposal:blocked?'Diagnosis only; no edit scope authorized.':route.scope,constraints,unsupportedIntents:parsed.unsupportedIntents,protected:['Narration and selected/original VO','Unrelated scene source, assets and timing','State/decisionLog and ACC/LOCK (no auto-promotion)','Master dependencies and renderer']},modules,checks:[...route.checks,...commonChecks],approval:{rows:approvalRows,finalStatus:board.fullVideoApproval,selectedCount:approvalRows.filter(r=>r.visualStatus.startsWith('DIPILIH')).length,stage:board.progress.stage},warningCodes:[...new Set(codes)],openFindings:board.nextActions,proposedAction:blocked?'Diagnose or clarify target before any edit.':codes.includes('TIMING_CONFLICT')?'Review actual timing conflict before relying on approval.':codes.some(c=>['SOURCE_CONFLICT','SOURCE_MISSING','UNKNOWN_WARNING'].includes(c))?'Diagnose unresolved source or warning.':parsed.kind==='continue'?board.nextActions[0]:'Inspect target and relevant actual evidence before proposing a patch.'};
}
const exempt=new Set(['QA-REPORT.md','production/SCENE-VO-ACC-BOARD.md','production/AUDIO-INVENTORY.json','production/VO-TIMELINE.json']);
export function observationBinding(root,project,output=null){
 const rows=candidateInventory(project).filter(r=>!exempt.has(r.path));
 const caps=readJSON(path.join(root,'contracts/studio-capabilities.json'));
 const ruleFiles=Object.keys(caps.creativeModuleIntegrity.modules).sort().map(rel=>[rel,hashFile(path.join(root,rel))]);
 // Record source/assets/VO together; classify no permission from their presence. Also bind current rules, policy code and video bytes.
 const runtimeFiles=['package.json','package-lock.json','contracts/studio-capabilities.json','tools/approval-identity.mjs','tools/scene-approval-board.mjs','tools/master-brain-observe.mjs','tools/director-delivery-review.mjs','tools/preview-candidate.mjs','tools/check-skill-integrity.mjs','tools/project-paths.mjs'].map(rel=>[rel,hashFile(path.join(root,rel))]);
 return {projectSha256:hashJSON(rows),rulesSha256:hashJSON(ruleFiles),runtimeSha256:hashJSON(runtimeFiles),outputSha256:output?hashFile(output):null,qaReportSha256:fs.existsSync(path.join(project,'QA-REPORT.md'))?hashFile(path.join(project,'QA-REPORT.md')):null,files:rows.length};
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
 const plan=planObservation(m,req.request,board,caps),binding=observationBinding(root,p.dir,req.output);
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
 const base={project:m.slug,requestSha256:plan.requestSha256,binding,evidenceStatus:evidence.status,decisionSha256:hashJSON({target:plan.target,scope:plan.scope,approval:plan.approval,findings:plan.openFindings,next:plan.proposedAction,evidence})};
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
