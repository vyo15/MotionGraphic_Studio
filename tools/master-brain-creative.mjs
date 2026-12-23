/** Phase 3: scoped editorial proposal, not an automated performance/approval engine.
 * Story evidence and authored hypothesis must remain distinct. Existing narrative & motion plan are authority. */
import {createHash} from 'node:crypto';
import {compileActingDirection} from './master-brain-acting-direction.mjs';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const VALID_INTENTS=new Set(['creative','expression','motion','geometry','hand','sound','voice','hook','cover','title','outro','audit']);
const laneMap={creative:['story','acting','reaction-hold','camera','sound','readability'],expression:['acting','reaction-hold','story'],motion:['reaction-hold','acting','camera','handoff'],geometry:['camera','geometry','contact','readability'],hand:['contact','geometry','acting'],sound:['sound','reaction-hold','voice'],voice:['voice','reaction-hold','sound','readability'],hook:['story','readability','reaction-hold','camera','sound'],cover:['story','readability','camera','geometry','handoff'],title:['story','readability','geometry'],outro:['story','readability','handoff','sound'],audit:['story','readability','geometry','sound']};
const evidenceFor={story:'Read source/narration and identify event; no invented motive',acting:'Native risk frames and silent playback; compare gaze, eyelids, brow, mouth, body support', 'reaction-hold':'Frame-by-frame trigger, comprehension window, reaction, hold and transition; review normal speed',camera:'Explain new story information or hold camera; inspect before/after continuity',sound:'Existing sound-cue validator if applicable, decoded mix and listening; never infer quality from amplitude alone',readability:'Read text at phone size and test focal order',geometry:'Existing spatial and motion validators plus actual frame geometry',contact:'Check hand/prop anchor, occlusion, grip and release on relevant frames',handoff:'Check adjacent scene and visual/audio continuity',voice:'Selected VO or explicit silent beat; listening and timing against actual audio'};
const ownerFor={story:'docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md',acting:'docs/visual/POV-AUTHORING-STANDARD.md','reaction-hold':'docs/motion/MOTION-DIRECTION-RULES.md',camera:'docs/visual/PORTRAIT-CAMERA-STANDARD.md',sound:'docs/audio/SOUND-DIRECTION-RULES.md',readability:'docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md',geometry:'tools/qa-spatial.mjs',contact:'docs/visual/POV-AUTHORING-STANDARD.md',handoff:'docs/motion/MOTION-DIRECTION-RULES.md',voice:'docs/audio/WORKFLOW-VO-UNIVERSAL.md'};
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const str=(v,n=1)=>typeof v==='string'&&v.trim().length>=n&&v.length<=1000;
function fail(reason){return {status:'BRIEF_BLOCKED',reason,renderParameters:null};}
// Bounded comprehension studies, never a universal emotion predictor.
const templates={
 'restrained-disappointment':{
 id:'READABLE_MESSAGE_RESTRAINED_DISAPPOINTMENT',emotion:'disappointed',strength:0.9,subtle:0.48,browLeft:0.55,browRight:-0.18,lipLeft:0.20,
 understand:'A provided message changes the expectation',feel:'Quiet disappointment (hypothesis, not fact)',avoid:['invented motive','anger','tears','guilt'],trigger:'Provided readable message',cue:'One authored notification or silence',signal:'Smile releases, subtle asymmetry and lowered gaze; body held'
 },
 'quiet-concern':{
 id:'READABLE_DIALOGUE_QUIET_CONCERN',emotion:'worry',strength:0.60,subtle:0.38,browLeft:0.30,browRight:0.05,lipLeft:0,
 understand:'The listener understands the provided reply',feel:'Quiet concern (hypothesis, not fact)',avoid:['invented reason for the reply','dramatic panic','unmotivated gesture'],trigger:'Provided readable reply',cue:'Preserve dialogue context; no invented dialogue or cue',signal:'Small brow shift; keep gaze on speaker and grounded body'
 }
};
const experimentIntents=new Set(['creative','expression']);
const incompatibleProtection=new Set(['all','expression','motion','creative','timing','other']);
function overlapsExperiment(c,id){
 if(!incompatibleProtection.has(c.aspect))return false;
 return c.global===true||!Array.isArray(c.sceneIds)||c.sceneIds.length===0||c.sceneIds.includes(id);
}
export function compileCreativeExperiment(observation,story,brief){
 if(!brief)return {status:'NO_EXPLICIT_DIRECTOR_BRIEF',renderParameters:null};
 if(brief.schemaVersion!==1||brief.kind!=='synthetic-comprehension-pilot'||brief.project!==observation.target.project||!brief.project.startsWith('mbh-pilot-'))return fail('Synthetic fixture only; no authority to write production');
 if(observation.target.ambiguous||observation.target.scenes?.length!==1||observation.target.scenes[0]!==brief.sceneId)return fail('Explicit unique scene required');
 if(observation.candidateReferences?.length||['CANDIDATE_REVIEW_ONLY','APPROVAL_REVIEW_ONLY','PROTECTION_ONLY','FEEDBACK_ONLY','PREVIEW_REVIEW_ONLY'].includes(observation.requestMode))return fail('Unbound reference or non-revision mode; no experiment');
 if(!experimentIntents.has(observation.intent))return {status:'BRIEF_NOT_RELEVANT',reason:'Diagnosis allowed, but this timing/acting experiment does not answer the selected component',renderParameters:null};
 // A brief supplies explicit parameters for a diagnosis or experiment proposal, not a warrant to turn an explanation or actual revision request into an acting study.
 if(['EXPLANATION','REVISION'].includes(observation.requestPurpose)||(!observation.requestPurpose&&(observation.speechActs??[]).some(a=>a.type==='QUESTION')&&!(observation.speechActs??[]).some(a=>['COMPLAINT','AUDIT','EXPERIMENT_REQUEST'].includes(a.type))))return {status:'BRIEF_NOT_RELEVANT',reason:observation.requestPurpose==='EXPLANATION'?'Answer the explanation first; no creative experiment requested':'Revision scope is not an experiment request; ask for an explicit study if needed',renderParameters:null};
 if((observation.scope?.constraints??[]).some(c=>overlapsExperiment(c,brief.sceneId)))return fail('Acting/reaction timing overlaps protected scope');
 if(!Object.hasOwn(templates,brief.emotionalHypothesis))return fail('Unsupported emotional hypothesis; no generic fallback');
 const template=templates[brief.emotionalHypothesis];
 const scene=story.scenes.find(s=>s.id===brief.sceneId);if(!scene||scene.startFrame!==brief.startFrame||scene.endFrameExclusive!==brief.endFrameExclusive)return fail('Manifest scene range differs');
 const {fps,triggerFrame,readableText,readingWordsPerSecond,controlReactionFrame,reactionDurationFrames}=brief;
 if(!integer(fps,1,60)||story.timeline?.fps!==fps||!integer(triggerFrame,scene.startFrame,scene.endFrameExclusive-1)||!str(readableText,4)||!Number.isFinite(readingWordsPerSecond)||readingWordsPerSecond<2||readingWordsPerSecond>6||!integer(controlReactionFrame,triggerFrame,scene.endFrameExclusive-1)||!integer(reactionDurationFrames,6,60))return fail('Invalid declared timing or text');
 if(!Array.isArray(brief.facts)||!brief.facts.length||!brief.facts.every(x=>str(x))||!Array.isArray(brief.unknowns)||!brief.unknowns.length||!brief.unknowns.every(x=>str(x))||!brief.character||!['identity','silhouette','prop','continuity','habit','proportion','expressionBaseline'].every(x=>str(brief.character[x])))return fail('Grounding/character hypothesis incomplete');
 const wordCount=readableText.trim().split(/\s+/u).length,readFrames=Math.ceil(wordCount/readingWordsPerSecond*fps),proposedReactionFrame=triggerFrame+readFrames;
 if(controlReactionFrame+reactionDurationFrames>=scene.endFrameExclusive||proposedReactionFrame+reactionDurationFrames>=scene.endFrameExclusive)return fail('Insufficient duration; protect timing, do not auto-retime');
 const control={reactionStart:controlReactionFrame,reactionDuration:reactionDurationFrames,emotion:template.emotion,strength:template.strength,browLeft:0,browRight:0,lipLeft:0,lipRight:0};
 const timing={...control,reactionStart:proposedReactionFrame};
 const acting={...timing,strength:template.subtle,browLeft:template.browLeft,browRight:template.browRight,lipLeft:template.lipLeft,lipRight:0};
 return {status:'EXPERIMENT_PROPOSED_NOT_APPLIED',template:template.id,templateScope:'BOUNDED_READABLE_TRIGGER_FIXTURE_ONLY',briefSha256:digest(brief),subject:'SYNTHETIC_DIRECTOR_INPUT_NOT_PRODUCTION_FACT',facts:brief.facts,unknowns:brief.unknowns,assumption:brief.emotionalHypothesis,characterBible:brief.character,kunciRasa:{understand:template.understand,feel:template.feel,avoid:template.avoid},readingHypothesis:{wordCount,wordsPerSecond:readingWordsPerSecond,readFrames,triggerFrame,proposedReactionFrame,universalThreshold:false},beats:[{from:scene.startFrame,to:triggerFrame,trigger:'Before readable event',attention:brief.character.identity+' / '+brief.character.prop,signal:'Settled baseline',sound:'No narrative VO required'},{from:triggerFrame,to:proposedReactionFrame,trigger:template.trigger,attention:readableText,signal:'Gaze follows event; do not prematurely declare emotion',sound:template.cue},{from:proposedReactionFrame,to:proposedReactionFrame+reactionDurationFrames,trigger:'Reading hypothesis',attention:'Face',signal:template.signal},{from:proposedReactionFrame+reactionDurationFrames,to:scene.endFrameExclusive,trigger:'No new event',attention:'Expression/hold',signal:'No forced zoom or new action',sound:'No emotional sting'}],renderParameters:{control,timing,acting},creativeProof:'NOT_RENDERED_OR_REVIEWED',authority:'Proposal only; fixture execution requires operator action'};
}
export function createCreativeDirection(observation,story,decision,brief=null,localEvidence={}){
 const lanes=observation.target.diagnosticOnly&&Array.isArray(observation.target.pairs)?[...new Set(observation.target.pairs.flatMap(p=>laneMap[p.aspect]??[]))]:laneMap[observation.intent]??[];
 const facts=(story.beats??[]).map(b=>({scene:b.scene,startFrame:b.startFrame,endFrame:b.endFrame,textSha256:b.textSha256,source:'src/config/narration.json',status:'SOURCE_BOUND_BEAT_NOT_MOTIVE'}));
 const scope={project:observation.target.project,scenes:observation.target.scenes??[],constraints:observation.scope.constraints??[],approvalAuthority:'Existing state/decisionLog only',unknownTarget:observation.target.ambiguous};
 const result={schemaVersion:1,status:!VALID_INTENTS.has(observation.intent)&&!observation.target.diagnosticOnly?'NOT_APPLICABLE':observation.target.ambiguous&&!observation.target.diagnosticOnly?'RESOLVE_REFERENCE_DIAGNOSIS_ONLY':!decision.canAssess?'EVIDENCE_REQUIRED':'PLAN_DIAGNOSIS_ONLY',scope,storyGrounding:{facts,assumptions:[],unknowns:['Internal motive and audience interpretation cannot be inferred from narration hash or user feedback'],sourceFactsNotInvented:true},reviewLanes:lanes.map(id=>({id,owner:ownerFor[id],evidence:evidenceFor[id],selected:true,executed:false,verified:false})),experiment:null,autoApply:false,autoRender:false,autoApproval:false};
 if(brief){result.experiment=decision.evidenceStatus==='REVIEW_BLOCKED'?fail('Review evidence is blocked; diagnose and recover receipt before proposing experiment'):observation.target.diagnosticOnly||observation.requestPurpose==='RECOMMENDATION'?fail('Diagnosis/recommendation scope does not authorize an experiment'):decision.canAssess?compileCreativeExperiment(observation,story,brief):fail('Current observation does not authorize scoped assessment');}
 result.actingDirection=compileActingDirection(observation,story,decision,result.experiment,brief,localEvidence);
 return result;
}
