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
 hook:{because:'Opening story function; evaluate attention and story stakes against actual beat and timing.',modules:['docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/audio/WORKFLOW-VO-UNIVERSAL.md'],scope:'Opening hook only; preserve story facts and selected VO; no implicit rewrite.',checks:['actual opening and context comprehension','qa:motion','normal-speed pacing']},
 cover:{because:'Video cover/title composition is distinct from narrative scene and brand outro.',modules:['docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'],scope:'Identified cover only; preserve story contents, brand outro, VO and ACC.',checks:['explicit cover role','actual phone-sized cover readability and pacing']},
 title:{because:'Title typography/content is distinct from a cover or outro identity.',modules:['docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'],scope:'Explicit title only; preserve underlying visual, narration and timing.',checks:['actual title readability and content review']},
 outro:{because:'Brand outro is a separate ending segment; not an inferred cover.',modules:['docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'],scope:'Identified outro only; preserve cover and narrative content.',checks:['explicit outro identity','actual end handoff and brand timing']},
 audit:{because:'An explicit scene-only audit requests diagnosis; do not infer an edit component.',modules:['docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/visual/POV-AUTHORING-STANDARD.md','docs/audio/SOUND-DIRECTION-RULES.md'],scope:'Read-only scene diagnosis; no component-level edit authorized.',checks:['review actual scene for story, visual and sound']},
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
function segmentRole(s){
 const role=typeof s.role==='string'?s.role.toLowerCase():null,roles=new Set();
 if(['cover','hook','outro'].includes(role))roles.add(role);
 const title=String(s.title??''),id=String(s.id??'');
 if(/\b(?:outro|logo)\b/i.test(title)||/outro$/i.test(id))roles.add('outro');
 if(/\b(?:cover|sampul)\b/i.test(title)||/cover$/i.test(id))roles.add('cover');
 if(/\b(?:hook|opening|pembuka)\b/i.test(title)||/hook$/i.test(id))roles.add('hook');
 return roles.size>1?'conflict':roles.size===1?[...roles][0]:null;
}
// Narrow fallback for legacy closing-title projects. A native, named headline
// track must be in the actual manifest range, its literal source identity must
// exist, and the next temporal segment must explicitly be the brand outro.
// This binds declaration/source bytes, not visual proof or an ACC.
export function collectCoverRoleEvidence(project,manifest){
 const evidence={};try{
  const root=fs.realpathSync(project),spatialPath=path.join(root,'production/spatial-plan.json');
  const localFile=rel=>{
   if(typeof rel!=='string'||!/^src\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:tsx|jsx|ts|js|mjs)$/u.test(rel)||rel.split('/').some(x=>x==='.'||x==='..'))return null;
   const f=path.join(root,rel),st=fs.lstatSync(f),actual=fs.realpathSync(f),r=path.relative(root,actual);
   if(!st.isFile()||st.isSymbolicLink()||st.size>2*1024*1024||r==='..'||r.startsWith('..'+path.sep)||path.isAbsolute(r))return null;
   return {bytes:fs.readFileSync(f,'utf8'),sha256:hashFile(f)};
  };
  if(!fs.existsSync(spatialPath)||fs.lstatSync(spatialPath).isSymbolicLink()||fs.lstatSync(spatialPath).size>2*1024*1024)return evidence;
  const spatial=readJSON(spatialPath),segments=manifest.segments??[];
  if(!Array.isArray(spatial.tracks))return evidence;
  for(const seg of segments){
   if(segmentRole(seg)||!/\b(?:penutup|closing|ending|akhir)\b/i.test(seg.title??'')||!Number.isSafeInteger(seg.startFrame)||!Number.isSafeInteger(seg.durationInFrames)||seg.durationInFrames<=0)continue;
   const end=seg.startFrame+seg.durationInFrames,next=segments.filter(s=>s.startFrame===end);
   if(next.length!==1||segmentRole(next[0])!=='outro')continue;
   const n=/^(?:s|scene|scane|adegan)\s*0*(\d{1,3})\b/i.exec(seg.title??'');
   if(!n||resolveSceneNumbers(segments,[Number(n[1])]).resolved[0]!==seg.id)continue;
   const tracks=[];
   for(const t of spatial.tracks){
    if(t.role!=='headline'||t.native!==true||typeof t.nativeName!=='string'||t.nativeName!==t.id||!/^S\s*0*\d{1,3}\s*[\u2013\u2014-]\s*(?:judul|title)\b[ A-Za-z0-9_-]*$/iu.test(t.nativeName)||Number(/^S\s*0*(\d+)/i.exec(t.nativeName)?.[1])!==Number(n[1])||!Number.isSafeInteger(t.start)||!Number.isSafeInteger(t.end)||t.start<seg.startFrame||t.end>end||t.start>=t.end)continue;
    const f=localFile(t.source);if(!f)continue;
    const literal=(attr)=>f.bytes.includes(attr+'="'+t.nativeName+'"')||f.bytes.includes(attr+"='"+t.nativeName+"'");
    if(!literal('name')||!literal('data-qa-track'))continue;
    tracks.push({trackId:t.id,source:t.source,sourceSha256:f.sha256,start:t.start,endExclusive:t.end});
   }
   if(tracks.length>0)evidence[seg.id]={role:'cover',status:'SOURCE_DECLARATION_BOUND_NOT_RENDER_VERIFIED',spatialPlanSha256:hashFile(spatialPath),nextOutroId:next[0].id,tracks};
  }
 }catch{return {};}return evidence;
}
function registryStatus(manifest,refs,mode){
 if(!refs.length&&!['CANDIDATE_REVIEW_ONLY'].includes(mode))return 'NOT_REQUESTED';
 const r=manifest.candidateReview;
 // A project-local explicit registry can resolve an opaque review label, never its
 // creative identity, artifact validity, or approval. Unknown/stale labels remain unbound.
 const valid=r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).every(k=>['schemaVersion','projectSlug','labels'].includes(k))&&r.schemaVersion===1&&r.projectSlug===manifest.slug&&Array.isArray(r.labels)&&r.labels.length>0&&r.labels.length<=26&&new Set(r.labels).size===r.labels.length&&r.labels.every(x=>typeof x==='string'&&/^[A-Z]$/.test(x));
 return valid&&refs.length&&refs.every(x=>r.labels.includes(x))?'REGISTERED_LABELS_ONLY_NOT_EVIDENCE_VERIFIED':'REFERENCE_ONLY_NOT_BOUND';
}
export function planObservation(manifest,request,board,caps,{coverRoleEvidence={}}={}){
 const parsed=recognize(request),roleOf=seg=>segmentRole(seg)??(coverRoleEvidence[seg.id]?.role==='cover'?'cover':null);
 const scenes=manifest.segments??[],selection=resolveSceneNumbers(scenes,parsed.sceneNumbers),targets=selection.resolved;
 let inferredRole=null;
 if(!parsed.sceneNumbers.length&&['hook','cover','outro'].includes(parsed.kind)){
  const hits=scenes.filter(s=>roleOf(s)===parsed.kind);
  if(hits.length===1&&typeof hits[0].id==='string'&&scenes.filter(s=>s.id===hits[0].id).length===1){targets.push(hits[0].id);inferredRole=parsed.kind;}
 }
 const activeTypes=['DIRECTIVE','AUDIT','QUESTION','COMPLAINT','UNRESOLVED','RECOMMENDATION','EXPERIMENT_REQUEST','APPROVAL_STATUS'];
 const pairs=[];let pairingUnresolved=false;
 if(!['APPROVAL_REVIEW_ONLY','CANDIDATE_REVIEW_ONLY','PREVIEW_REVIEW_ONLY','FEEDBACK_ONLY','PROTECTION_ONLY'].includes(parsed.requestMode)){
  for(const a of parsed.speechActs.filter(a=>activeTypes.includes(a.type))){
   // Negative approval history accompanying an actual action is not a second target.
   if(a.type==='APPROVAL_STATUS'&&parsed.speechActs.some(x=>['DIRECTIVE','AUDIT','COMPLAINT','QUESTION','EXPERIMENT_REQUEST','RECOMMENDATION'].includes(x.type)))continue;
   const aspects=a.aspects.filter(x=>POSITIVE.has(x));
   if(!aspects.length)continue;
   const r=resolveSceneNumbers(scenes,a.sceneNumbers);
   if(aspects.length>1&&a.sceneNumbers.length>1){pairingUnresolved=true;continue;}
   if(!a.sceneNumbers.length&&inferredRole&&aspects.length===1&&aspects[0]===inferredRole)r.resolved.push(...targets);
   if(!r.resolved.length||r.unresolved.length){pairingUnresolved=true;continue;}
   for(const aspect of aspects)if(!pairs.some(x=>x.aspect===aspect&&JSON.stringify(x.sceneIds)===JSON.stringify(r.resolved)))pairs.push({aspect,clause:a.clause,type:a.type,sceneNumbers:a.sceneNumbers,sceneIds:r.resolved,unresolvedSceneNumbers:r.unresolved,referenceMode:a.sceneNumbers.length?a.referenceMode:'MANIFEST_ROLE'});
  }
 }
 const route=routes[parsed.kind],pairRoutes=parsed.kind==='unknown'?[...new Set(pairs.map(x=>x.aspect))].map(x=>routes[x]):[];
 const constraints=parsed.constraints.map(c=>{const r=resolveSceneNumbers(scenes,c.sceneNumbers);return {...c,sceneIds:r.resolved,unresolvedSceneNumbers:r.unresolved};});
 const approvalClaims=parsed.approvalClaims.map(c=>{const r=resolveSceneNumbers(scenes,c.sceneNumbers);return {...c,sceneIds:r.resolved,unresolvedSceneNumbers:r.unresolved};});
 const permitsProposal=parsed.requestMode==='PROPOSAL_ONLY';
 const matchesConstraint=(c,aspect,ids)=>(c.global||c.sceneIds.some(id=>ids.includes(id)))&&(c.aspect==='all'||c.aspect===aspect||(c.aspect==='content'&&aspect!=='cover'));
 const overlaps=c=>matchesConstraint(c,parsed.kind,targets)||pairs.some(p=>matchesConstraint(c,p.aspect,p.sceneIds));
 const reasonCodes=[...parsed.issues];
 if(parsed.kind==='unknown')reasonCodes.push('NO_UNIQUE_SUPPORTED_INTENT');
 if(approvalClaims.some(c=>c.unresolvedSceneNumbers.length))reasonCodes.push('APPROVAL_TARGET_UNRESOLVED');
 if(parsed.sceneNumbers.length>1)reasonCodes.push('MULTI_TARGET_DIAGNOSIS_ONLY');
 if(selection.unresolved.length||constraints.some(c=>c.unresolvedSceneNumbers.length))reasonCodes.push('UNRESOLVED_OR_CONFLICTING_SCENE_IDENTITY');
 if(POSITIVE.has(parsed.kind)&&targets.length===0)reasonCodes.push('TARGET_REQUIRED');
 if((permitsProposal||parsed.requestPurpose==='EXPERIMENT')&&constraints.some(overlaps))reasonCodes.push('PROTECTED_SCOPE_OVERLAP');
 if(pairingUnresolved&&(parsed.sceneNumbers.length>1||parsed.kind==='unknown'&&pairs.length))reasonCodes.push('PAIRING_UNRESOLVED');
 for(const p of pairs.filter(x=>['cover','outro','hook'].includes(x.aspect)))for(const id of p.sceneIds){
  const role=roleOf(scenes.find(x=>x.id===id));
  if(role&&role!==p.aspect)reasonCodes.push('SCENE_ROLE_CONFLICT');
  else if(!role&&(p.aspect!=='hook'||!p.sceneNumbers.includes(1)))reasonCodes.push('SCENE_ROLE_UNVERIFIED');
 }
 const ambiguous=reasonCodes.length>0,target=!ambiguous&&targets.length===1?targets[0]:null;
 const profile=manifest.channelProfile??null;
 const channelRule=caps.channelRouting?.rulesByProfile?.[profile];
 const registry=caps.creativeModuleIntegrity?.modules??{};
 const selectedKinds=[parsed.kind,...pairs.map(p=>p.aspect)];
 const contractOwners=selectedKinds.some(k=>['hand','expression','geometry','creative','motion','hook','audit'].includes(k))?['docs/motion/MOTION-PLAN-CONTRACT.md','docs/production/EDITABLE-CONTRACT.md']:parsed.kind==='caption'?['docs/production/EDITABLE-CONTRACT.md']:[];
 const channelOwners=profile==='titipkan-kisah'?selectedKinds.some(k=>['creative','expression','hook','audit'].includes(k))?['docs/rules/titipkan-kisah/brief-emosi.md']:parsed.kind==='sound'?['docs/rules/titipkan-kisah/rencana-musik-sfx.md']:[]:[];
 const requested=[...new Set([...CORE,...(channelRule?[channelRule]:[]),...route.modules,...pairRoutes.flatMap(r=>r.modules),...contractOwners,...channelOwners])];
 const modules=requested.map(p=>({path:p,required:true,status:Object.hasOwn(registry,p)?'REGISTERED_SELECTED':'UNREGISTERED',available:Object.hasOwn(registry,p),selected:true,digest:registry[p]??null,loadedForCreativeWork:false,executed:false,applied:false,verified:false}));
 const approvalRows=board.rows.map(r=>({id:r.id,parentId:r.parentId??null,visualStatus:r.visual,recordingStatus:r.recording,finalStatus:r.final,approvalSource:r.approvalSource,appliedStatus:'NOT_INFERRED_FROM_APPROVAL',verifiedStatus:'NOT_INFERRED_FROM_APPROVAL'}));
 const codes=(board.warningDetails??board.warnings.map(message=>({code:'UNKNOWN_WARNING',message}))).map(w=>w.code);
 if(modules.some(m=>m.status==='UNREGISTERED'))reasonCodes.push('REQUIRED_MODULE_UNREGISTERED');
 if(!channelRule)reasonCodes.push('CHANNEL_RULE_UNRESOLVED');
 const blocked=reasonCodes.length>0;
 const readOnlyMixedReasons=new Set(['MULTIPLE_POSITIVE_INTENTS','NO_UNIQUE_SUPPORTED_INTENT','MULTI_TARGET_DIAGNOSIS_ONLY']);
 const diagnosticOnly=blocked&&pairs.length>0&&!pairingUnresolved&&targets.length>0&&targets.every(id=>pairs.some(p=>p.sceneIds.includes(id)))&&reasonCodes.every(x=>readOnlyMixedReasons.has(x))&&!codes.some(x=>['SOURCE_CONFLICT','SOURCE_MISSING','TIMING_CONFLICT','UNKNOWN_WARNING'].includes(x))&&['PROPOSAL_ONLY','AUDIT_PROPOSAL','DIAGNOSIS_ONLY','RECOMMENDATION_ONLY'].includes(parsed.requestMode);
 return {intent:parsed.kind,requestMode:parsed.requestMode,requestPurpose:parsed.requestPurpose,speechActs:parsed.speechActs,approvalClaims,candidateReferences:parsed.candidateReferences,candidateEvidenceStatus:registryStatus(manifest,parsed.candidateReferences,parsed.requestMode),interpretation:parsed.interpretation,requestSha256:parsed.requestSha256,target:{project:manifest.slug,channel:profile,scene:blocked?null:target,scenes:targets,requestedSceneNumbers:parsed.sceneNumbers,unresolvedSceneNumbers:selection.unresolved,pairs,diagnosticOnly,roleResolution:inferredRole,roleEvidence:targets.filter(id=>Object.hasOwn(coverRoleEvidence,id)).map(id=>({sceneId:id,...coverRoleEvidence[id]})),ambiguous:blocked,reasonCodes:[...new Set(reasonCodes)]},selectionReason:route.because,decisionSources:['motiongraphic-video.json','PRODUCTION-STATE.json (decisionLog and explicit approval)','src/config/narration.json','generated board as view only','existing QA-REPORT and bound evidence'],scope:{permittedProposal:blocked?'Diagnosis only; no edit scope authorized.':parsed.requestPurpose==='EXPERIMENT'?'Experiment proposal only; no edit scope authorized.':!permitsProposal?'Diagnosis only; no edit scope authorized.':route.scope,constraints,unsupportedIntents:parsed.unsupportedIntents,protected:['Narration and selected/original VO','Unrelated scene source, assets and timing','State/decisionLog and ACC/LOCK (no auto-promotion)','Master dependencies and renderer']},modules,checks:[...new Set([...route.checks,...pairRoutes.flatMap(r=>r.checks),...commonChecks])],approval:{rows:approvalRows,finalStatus:board.fullVideoApproval,selectedCount:approvalRows.filter(r=>r.visualStatus.startsWith('DIPILIH')).length,stage:board.progress.stage},warningCodes:[...new Set(codes)],openFindings:board.nextActions,proposedAction:parsed.requestMode==='APPROVAL_REVIEW_ONLY'?'User statement recorded as unverified; verify actual scoped artifact and decision before any ACC.':parsed.requestMode==='CANDIDATE_REVIEW_ONLY'?'Resolve actual candidate identity and bound evidence; no apply or ACC.':parsed.requestMode==='PREVIEW_REVIEW_ONLY'?'Clarify preview target and scope; do not change source.':blocked?'Diagnose or clarify target before any edit.':parsed.requestPurpose==='EXPLANATION'?'Explain using scoped evidence; no edit or experiment authorized.':['DIAGNOSIS_ONLY','AUDIT_PROPOSAL','RECOMMENDATION_ONLY'].includes(parsed.requestMode)?'Review scoped evidence and feedback; no edit scope authorized.':parsed.requestPurpose==='EXPERIMENT'?'Prepare a bounded experiment proposal; no production edit or render authorized.':codes.includes('TIMING_CONFLICT')?'Review actual timing conflict before relying on approval.':codes.some(c=>['SOURCE_CONFLICT','SOURCE_MISSING','UNKNOWN_WARNING'].includes(c))?'Diagnose unresolved source or warning.':parsed.kind==='continue'?board.nextActions[0]:'Inspect target and relevant actual evidence before proposing a patch.'};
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
 const coverRoleEvidence=/\b(?:cover|sampul)(?:nya)?\b/iu.test(req.request)?collectCoverRoleEvidence(p.dir,m):{};
 const plan=planObservation(m,req.request,board,caps,{coverRoleEvidence}),binding=observationBinding(root,p.dir,req.output,req.onInventory);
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
 if(evidence.status==='REVIEW_BLOCKED'){
  plan.scope={...plan.scope,permittedProposal:'Diagnosis only; no edit scope authorized. Review blocked evidence before relying on QA.'};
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
