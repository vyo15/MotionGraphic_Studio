/** Source-bound directed performance proposals. No project write, renderer, or ACC authority.
 * Source markers are authored references, not proof of projected geometry, acting quality or emotion. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(x).digest('hex'),digest=x=>sha(JSON.stringify(x));
const channels={
 gazeX:{limits:[-1,1],delta:2,prop:'gaze'},gazeY:{limits:[-1,1],delta:2,prop:'acting.gazeY'},
 upperLid:{limits:[-2,2],delta:.8,prop:'acting.upperLid'},lowerLid:{limits:[-2,2],delta:.8,prop:'acting.lowerLid'},
 headTilt:{limits:[-15,15],delta:3,prop:'tilt'},nod:{limits:[-10,10],delta:2.5,prop:'nod'},
 breath:{limits:[-3,3],delta:2.5,prop:'breath'},bodyLean:{limits:[-18,18],delta:8,prop:'posture.bodyLean'},
 shoulderRotation:{limits:[-10,10],delta:3,prop:'posture.shoulderRotation'},weightShift:{limits:[-12,12],delta:4,prop:'posture.weightShift'}
};
const definitions={
 GAZE_SHIFT:{channels:['gazeX','gazeY'],why:'After the event is understood and face reaction settles, redirect attention to an already established target, not toward an invented event.',support:false,settle:1},
 EYELID_RESPONSE:{channels:['upperLid','lowerLid'],why:'One modest eyelid tension/release after understanding; compare alertness against the held expression, not automatic sadness.',support:false,settle:.6},
 HEAD_RESPONSE:{channels:['headTilt','nod'],why:'A small delayed head response can follow attention; do not create a nod as filler or change camera.',support:true,settle:.7},
 BREATH_RELEASE:{channels:['breath'],why:'One breath release after comprehension, with supported body and return to authored baseline; no periodic new idle loop.',support:true,settle:0},
 POSTURE_RESPONSE:{channels:['bodyLean','shoulderRotation','weightShift'],why:'One small torso response after comprehension; fixed base/support remains, verify apparent weight and no floating contact.',support:true,settle:.875}
};
const intents=new Set(['creative','expression']);
const blockedModes=new Set(['APPROVAL_REVIEW_ONLY','CANDIDATE_REVIEW_ONLY','PREVIEW_REVIEW_ONLY','FEEDBACK_ONLY','PROTECTION_ONLY']);
const text=(v,min=1)=>typeof v==='string'&&v.trim().length>=min&&v.length<=256;
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const fail=(reason,extra={})=>({status:'ACTING_DIRECTION_BLOCKED',reason,variants:[],autoApply:false,autoRender:false,autoApproval:false,...extra});
function sourceFile(projectDir,ref){
 if(!projectDir||!ref||!hex(ref.sha256)||typeof ref.path!=='string'||!/^src\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:tsx|ts|mjs|jsx|js)$/u.test(ref.path)||ref.path.split('/').some(x=>x==='.'||x==='..'))throw Error('Explicit project-local renderer source path and SHA256 required');
 const root=fs.realpathSync(projectDir),file=path.resolve(root,...ref.path.split('/')),real=fs.realpathSync(file),rel=path.relative(root,real);
 if(rel.startsWith('..'+path.sep)||rel==='..'||path.isAbsolute(rel)||path.relative(file,real)!=='')throw Error('Renderer source escapes project or follows alias');
 const st=fs.lstatSync(real);if(!st.isFile()||st.isSymbolicLink()||st.size>2*1024*1024)throw Error('Renderer source must be a bounded regular file');
 const bytes=fs.readFileSync(real);if(sha(bytes)!==ref.sha256)throw Error('Renderer source hash mismatch');
 return bytes.toString('utf8');
}
function anchor(src,a,requiresId=true){return a&&(!requiresId||text(a.id))&&text(a.marker,3)&&src.includes(a.marker);}
function control(src,ch,c){
 const l=channels[ch];if(!l||!c||!text(c.marker,3)||!src.includes(c.marker)||!Array.isArray(c.baselineRange)||c.baselineRange.length!==2||!Number.isFinite(c.delta)||Math.abs(c.delta)>l.delta||c.delta===0)return false;
 const [a,b]=c.baselineRange;return Number.isFinite(a)&&Number.isFinite(b)&&a<=b&&a>=l.limits[0]&&b<=l.limits[1]&&a+Math.min(c.delta,0)>=l.limits[0]&&b+Math.max(c.delta,0)<=l.limits[1];
}
const sourceRef=(src,a)=>({id:a.id??null,kind:a.kind??null,markerSha256:sha(a.marker),status:'AUTHORED_SOURCE_MARKER_VERIFIED'});
function tracksFor(id,controls,scene,fps,comprehension,reactionEnd){
 const def=definitions[id],last=scene.endFrameExclusive-1;
 const start=['GAZE_SHIFT','BREATH_RELEASE'].includes(id)?reactionEnd:comprehension+Math.round(.37*fps);
 const peak=start+Math.max(2,Math.round((id==='POSTURE_RESPONSE'?.7:.5)*fps));
 const settle=id==='GAZE_SHIFT'?peak:peak+Math.max(2,Math.round(.5*fps));
 if(start<comprehension||start<=scene.startFrame||settle>=last)throw Error('Insufficient scene room for bounded response and final hold');
 const selected=def.channels.filter(ch=>Object.hasOwn(controls,ch));
 return {start,peak,settle,tracks:selected.map(ch=>{
   const d=controls[ch].delta,keys=[{frame:scene.startFrame,value:0,ease:'hold'},{frame:start,value:0,ease:'smooth'},{frame:peak,value:d,ease:id==='GAZE_SHIFT'?'hold':'smooth'}];
   if(settle!==peak)keys.push({frame:settle,value:Number((d*def.settle).toFixed(6)),ease:'hold'});
   keys.push({frame:last,value:keys[keys.length-1].value,ease:'hold'});
   return {channel:ch,prop:channels[ch].prop,domain:'ADDITIVE_DELTA_TO_AUTHORED_BASELINE',baselineRange:controls[ch].baselineRange,keys};
 })};
}
function protectedScope(obs,scene,extra=[]){
 const aspects=new Set(['all','creative','expression','motion','timing','other',...extra]);
 return (obs.scope?.constraints??[]).some(c=>aspects.has(c.aspect)&&(c.global===true||!Array.isArray(c.sceneIds)||c.sceneIds.length===0||c.sceneIds.includes(scene)));
}
export function compileActingDirection(observation,story,decision,experiment,brief,{projectDir}={}){
 if(!intents.has(observation.intent)||blockedModes.has(observation.requestMode)||observation.candidateReferences?.length||observation.approvalClaims?.length)return null;
 if(observation.requestPurpose==='EXPLANATION')return {status:'EXPLANATION_ONLY_NO_ACTING_EXPERIMENT',variants:[],autoApply:false,autoRender:false,autoApproval:false};
 if(observation.requestPurpose==='REVISION')return {status:'REVISION_SCOPE_REQUIRES_SOURCE_ASSESSMENT_NOT_EXPERIMENT',variants:[],autoApply:false,autoRender:false,autoApproval:false};
 if(!brief?.actingDirection)return {status:'ACTING_DIRECTION_EVIDENCE_REQUIRED',reason:'Explicit actor, cue, support, editable controls and source-bound director input are required before generating tracks.',variants:[],autoApply:false,autoRender:false,autoApproval:false};
 if(!decision?.canAssess||observation.target?.ambiguous||observation.target?.scenes?.length!==1||observation.target.scenes[0]!==brief.sceneId||brief.project!==observation.target.project||!brief.project?.startsWith('mbh-pilot-')||experiment?.status!=='EXPERIMENT_PROPOSED_NOT_APPLIED')return fail('Scoped synthetic experiment and valid current assessment required; no source revision or production automation');
 const s=brief.actingDirection,scene=story.scenes.find(x=>x.id===brief.sceneId);
 if(s.schemaVersion!==1||!scene||!text(s.actorId)||!['reader','listener'].includes(s.actorRole)||observation.requestPurpose==='REVISION')return fail('Invalid actor/role/scope, or actual revision request not an explicit experiment');
 if(protectedScope(observation,scene.id))return fail('Protected acting/timing scope');
 if((observation.approval?.rows??[]).some(r=>(r.id===scene.id||r.parentId===scene.id)&&[r.visualStatus,r.finalStatus].some(v=>typeof v==='string'&&/^(?:ACC\b|LOCKED\b|TERKUNCI\b|FINAL ACC\b)/iu.test(v))))return fail('Existing approved/locked visual or final scene; do not open ACC');
 let src;try{src=sourceFile(projectDir,s.source)}catch(e){return fail(e.message)}
 const cueKind=s.actorRole==='reader'?'readable-message':'readable-reply';
 if(!src.includes(s.actorId)||s.cue?.kind!==cueKind||!anchor(src,s.cue)||!anchor(src,s.focus?.from)||!anchor(src,s.support,false)||!['bust-fixed-base','seated-fixed-base','standing-fixed-feet'].includes(s.support?.kind)||typeof s.support.activeContact!=='boolean')return fail('Actor, cue, established attention and support must be verified source references');
 const templateKind=brief.emotionalHypothesis==='restrained-disappointment'?'readable-message':brief.emotionalHypothesis==='quiet-concern'?'readable-reply':null;
 if(cueKind!==templateKind)return fail('Actor role/cue conflicts with explicit story hypothesis');
 const controls=s.controls??{},keys=Object.keys(controls);
 if(!keys.length||keys.some(ch=>!control(src,ch,controls[ch])))return fail('Unsupported control, missing marker or additive pose exceeds authored range');
 const requested=s.requestedVariants??Object.keys(definitions).filter(id=>definitions[id].channels.some(ch=>Object.hasOwn(controls,ch)));
 if(!Array.isArray(requested)||!requested.length||requested.length>Object.keys(definitions).length||new Set(requested).size!==requested.length||requested.some(x=>!Object.hasOwn(definitions,x)))return fail('Explicit bounded variant set required');
 const fps=brief.fps,comprehension=experiment.readingHypothesis.proposedReactionFrame,reactionEnd=comprehension+brief.reactionDurationFrames;
 if(!Number.isSafeInteger(comprehension)||!Number.isSafeInteger(reactionEnd)||reactionEnd>=scene.endFrameExclusive)return fail('Invalid source-bound comprehension/reaction range');
 const unchanged=['story/cue/readable text','camera','color and lighting','audio/VO/subtitles','character identity','support anchor','unrelated actor or scene','ACC/LOCK'];
 const variants=[{id:'CONTROL_HOLD',status:'AUTHORED_BASELINE_NOT_MODIFIED',reason:'Keep original performance, not a newly generated neutral face or motion.',tracks:[],preserve:unchanged}];
 const rejected=[];
 for(const id of requested){
  const def=definitions[id],ch=def.channels.filter(k=>Object.hasOwn(controls,k));
  if(!ch.length){rejected.push({id,reason:'No supported editable control'});continue;}
  if(id==='POSTURE_RESPONSE'&&ch.length!==1){rejected.push({id,reason:'Choose one body response per comparison'});continue;}
  if(id==='GAZE_SHIFT'&&(!anchor(src,s.focus?.to)||s.focus.to.id===s.focus.from.id)){rejected.push({id,reason:'A distinct established destination is needed; preserve current gaze or deliberate hold'});continue;}
  if(def.support&&(s.support.activeContact||protectedScope(observation,scene.id,['hand','geometry']))){rejected.push({id,reason:'Active contact or protected geometry requires rig/contact assessment first'});continue;}
  if(def.support&&s.support.kind!=='bust-fixed-base'){rejected.push({id,reason:'Non-bust support/body weight needs source-bound contact/foot proof; this bounded study does not infer it'});continue;}
  try{const v=tracksFor(id,controls,scene,fps,comprehension,reactionEnd);variants.push({id,status:'PROPOSED_NOT_RENDERED',reason:def.why,actorId:s.actorId,role:s.actorRole,onset:v.start,peak:v.peak,settle:v.settle,tracks:v.tracks,attention:id==='GAZE_SHIFT'?{from:s.focus.from.id,to:s.focus.to.id}:{hold:s.focus.from.id},support:s.support.kind,needsActualSupportReview:def.support,preserve:unchanged});}catch(e){rejected.push({id,reason:e.message});}
 }
 if(variants.length===1)return fail('No safely authored, relevant alternative fits the scene',{rejected});
 const binding={project:brief.project,scene:scene.id,sceneRange:[scene.startFrame,scene.endFrameExclusive],fps,source:{path:s.source.path,sha256:s.source.sha256},observationProjectSha256:observation.binding?.projectSha256??null,directorInputSha256:digest(s),cue:sourceRef(src,s.cue),focusFrom:sourceRef(src,s.focus.from),focusTo:s.focus.to&&anchor(src,s.focus.to)?sourceRef(src,s.focus.to):null,support:sourceRef(src,s.support)};
 const beatRefs=(story.beats??[]).filter(b=>b.startFrame<scene.endFrameExclusive&&b.endFrame>scene.startFrame).map(({scene,startFrame,endFrame,textSha256})=>({scene,startFrame,endFrame,textSha256}));
 const channelPlan=Object.keys(channels).map(channel=>({channel,alternativeIds:variants.filter(v=>v.tracks.some(t=>t.channel===channel)).map(v=>v.id),otherwise:'KEEP_AUTHORED_BASELINE'}));
 return {status:'ACTING_DIRECTION_PROPOSED_NOT_APPLIED',binding,bindingSha256:digest(binding),storyComprehension:{cueFrame:brief.triggerFrame,authorReadingHypothesisFrame:comprehension,reactionEndFrame:reactionEnd,sourceBeatRefs:beatRefs,proof:'READING_TIMING_HYPOTHESIS_NOT_AUDIENCE_TEST'},actor:{id:s.actorId,role:s.actorRole,focus:s.focus.from.id,listenerResponse:s.actorRole==='listener'?'Wait for reply comprehension; keep speaker unchanged; compare one supported response against deliberate held performance':null},channelPlan,variants,rejected,review:{required:['Native frames before/onset/peak/settle/hold','Normal-speed silent playback, then actual combined audio if provided','Phone-sized text/face readability','Source identity and control/variant diff','Support/contact and adjacent continuity','Independent creative evaluation; no ACC inferred'],rendered:false,geometryVerified:false,listenerInterpretationVerified:false,actualListeningVerified:false},autoApply:false,autoRender:false,autoApproval:false};
}

