/** Selection metadata only; no audio mutation, no implicit user approval. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
export const POLICY='audition-v1';
export const functions=Object.freeze({
 'single-click':['mouse','single-click'],'double-click':['mouse','double-click'],'right-click':['mouse','right-click'],'scroll-normal':['mouse','scroll-normal'],'scroll-slow':['mouse','scroll-slow'],
 typing:['keyboard','typing'],'key-tap':['keyboard','key-tap'],reveal:['motion','reveal'],pop:['motion','pop'],whoosh:['motion','whoosh'],transition:['motion','transition'],transform:['motion','transform'],impact:['motion','impact'],confirm:['feedback','confirm'],warning:['feedback','warning'],riser:['motion','riser'],camera:['camera','shutter'],technology:['technology'],foley:['foley']
});
// Candidate categories are hints for explicit audition, never automatic function approval.
export const candidateMap=Object.freeze({reveal:['pop-reveal','micro-accent'],pop:['pop-reveal'],whoosh:['transition','transition-accent'],transition:['transition','transition-accent'],transform:['tonal-feedback','transition-accent'],impact:['impact-low'],confirm:['tonal-feedback'],warning:['tonal-feedback'],riser:['anticipation'],camera:['camera'],technology:['rhythmic-motion','tonal-feedback']});
export const categoryCandidate=(a,role)=>pending(a)&&(candidateMap[role]??[]).includes(a.category);
export const intensities=['subtle','normal','strong'];
// Authoring hints, not acoustic classification or final listening approval.
export const motionScales=['micro','small','medium','large'];
export const motionEvents=['reveal','move','contact','reaction','transform','settle','result','transition','typing','hold'];
export function validMotionSound(m){
 return !!m&&typeof m.target==='string'&&m.target.trim().length>0&&motionEvents.includes(m.event)&&motionScales.includes(m.scale)&&typeof m.reason==='string'&&m.reason.trim().length>0&&typeof m.required==='boolean';
}
export function suggestedMotionGain(asset,hint,intensity='normal'){
 if(!validMotionSound(hint))throw Error('motionSound invalid');
 const scale={micro:-5,small:-2,medium:0,large:3}[hint.scale];
 const accent={subtle:-2,normal:0,strong:2}[intensity]??0;
 // Peak 20 ms RMS is only a signal-level proxy: bounded trim, not loudness normalization.
 const correction=Number.isFinite(asset.shortRmsDb)?Math.max(-4,Math.min(4,-12-asset.shortRmsDb)):0;
 return Math.round(Math.max(-80,Math.min(0,asset.gainDb+scale+accent+correction))*10)/10;
}
export const pending=a=>['pending-listening','pending-function'].includes(a.reviewStatus);
export const external=a=>!!a.rightsEvidence&&['cc0','cc0-1.0','public-domain'].includes(a.source?.license?.toLowerCase())&&!['own','earshot'].includes(a.source?.kind);
export const roleOf=tags=>Object.keys(functions).filter(k=>functions[k].every(t=>tags?.includes(t)));
const check=(v,m)=>{if(!v)throw Error(m)};
export function validatePreferences(doc,assets){
 check(doc?.schemaVersion===1&&Array.isArray(doc.entries),'SFX preferences invalid');const seen=new Set();
 for(const e of doc.entries){const a=assets.find(x=>x.id===e.assetId);check(a&&external(a)&&a.sha256===e.sha256,'Preference asset missing/changed: '+e.assetId);check(Object.hasOwn(functions,e.role)&&['preferred','alternative','dont-use'].includes(e.preference)&&intensities.includes(e.intensity),'Preference fields invalid');check(!seen.has(e.assetId+'|'+e.role),'Duplicate preference');seen.add(e.assetId+'|'+e.role);
 if(a.tags.includes('mouse')||functions[e.role].includes('mouse'))check(a.tags.includes('mouse')&&functions[e.role].includes('mouse')&&functions[e.role].every(t=>a.tags.includes(t)),'Mouse role mismatch');
 if(a.tags.includes('keyboard')||e.role==='typing'||e.role==='key-tap')check(['typing','key-tap'].includes(e.role)&&a.character==='recorded'&&functions[e.role].every(t=>a.tags.includes(t)),'Keyboard role mismatch');
 }
 return doc;
}
export function loadPreferences(root,assets){const f=path.join(root,'library/sfx/audition-preferences.json');return validatePreferences(fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{schemaVersion:1,entries:[]},assets);}
export function eligible(a,request,{audition=false}={}){
 if(!external(a))return false;
 const role=request.role;const tags=request.tags??functions[role];
 if((a.tags.includes('mouse')||functions[role]?.includes('mouse'))&&!(a.tags.includes('mouse')&&functions[role]?.includes('mouse')&&functions[role].every(t=>a.tags.includes(t))))return false;
 if((a.tags.includes('keyboard')||['typing','key-tap'].includes(role))&&!(['typing','key-tap'].includes(role)&&a.character==='recorded'&&functions[role].every(t=>a.tags.includes(t))))return false;
 const p=a.auditionPreferences?.find(e=>e.role===role);
 if(p?.preference==='dont-use')return false;
 if(request.character!=='either'&&request.character!==a.character)return false;
 if(request.intensity&&p&&p.intensity!==request.intensity&&!audition)return false;
 if(request.maxDurationFrames!==undefined&&Math.ceil(a.duration*request.fps)>request.maxDurationFrames)return false;
 // Explicitly reviewed role can supplement candidate metadata, not physical mouse/keyboard tags.
 const exact=Array.isArray(tags)&&tags.length>0&&tags.every(t=>a.tags.includes(t));
 const reviewed=!!p&&(!tags||tags.every(t=>a.tags.includes(t)||functions[role]?.includes(t)));
 if(audition&&request.candidateIds?.includes(a.id)&&categoryCandidate(a,role))return true;
 if(!exact&&!reviewed)return false;
 return audition||!pending(a)||reviewed;
}
export function ranked(assets,request,opts){return assets.filter(a=>eligible(a,request,opts)).sort((a,b)=>{
 const weight=x=>{const p=x.auditionPreferences?.find(e=>e.role===request.role);return p?.preference==='preferred'?2:p?.preference==='alternative'?1:0;};
 return weight(b)-weight(a)||(request.character==='either'?Number(b.character==='recorded')-Number(a.character==='recorded'):0)||(request.preferSoftEditorial?Number(b.tags.includes('soft')&&b.tags.includes('editorial'))-Number(a.tags.includes('soft')&&a.tags.includes('editorial')):0)||(request.targetDurationFrames?(request.motionSound?Math.floor(Math.abs(a.duration*request.fps-request.targetDurationFrames)/2)-Math.floor(Math.abs(b.duration*request.fps-request.targetDurationFrames)/2):Math.abs(a.duration*request.fps-request.targetDurationFrames)-Math.abs(b.duration*request.fps-request.targetDurationFrames)):0)||(request.motionSound&&request.usage? (request.usage.get(a.id)??0)-(request.usage.get(b.id)??0):0)||a.id.localeCompare(b.id);
 });}
export function fit(a,impact,fps,segment){const startFrame=impact-Math.round(a.impactSample/a.sampleRate*fps);const endFrame=startFrame+Math.max(1,Math.ceil(a.duration*fps))-1;return startFrame>=segment.startFrame&&endFrame<segment.startFrame+segment.durationInFrames&&impact<=endFrame?{startFrame,endFrame}:null;}

/** Approval identity is independent of visual/VO ACC; drift invalidates the cue only. */
export function cueApprovalFingerprint(c,assetSha256,typingText){return createHash('sha256').update(JSON.stringify([c.cueId??c.id,c.action,c.status,c.startFrame,c.impactFrame,c.endFrame,c.status==='ready'?assetSha256:null,c.status==='ready'?c.gainDb:null,...(c.status==='ready'&&c.typing&&typeof typingText==='string'?[c.typing,typingText]:[])])).digest('hex');}
export function soundApprovalRows(dir,state){
 if(!state?.soundApprovals||typeof state.soundApprovals!=='object'||Array.isArray(state.soundApprovals))return null;
 const f=path.join(dir,'production/sound-cues.json');if(!fs.existsSync(f))return [];const doc=JSON.parse(fs.readFileSync(f,'utf8'));
 return (doc.cues??[]).map(c=>{const a=Object.hasOwn(state.soundApprovals,c.id)?state.soundApprovals[c.id]:null;let hash=null;
  if(c.status==='ready'){try{if(!/^audio\/sfx\/[\w./-]+\.(?:wav|mp3|ogg)$/i.test(c.file)||c.file.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('path');const publicDir=fs.realpathSync(path.join(dir,'public')),full=fs.realpathSync(path.join(publicDir,c.file));if(!full.startsWith(publicDir+path.sep))throw Error('path');hash=createHash('sha256').update(fs.readFileSync(full)).digest('hex');}catch{}}
  let typingText; if(c.typing){try{typingText=JSON.parse(fs.readFileSync(path.join(dir,'motiongraphic-video.json'),'utf8')).defaultProps?.[c.typing.prop];}catch{}}
  const matches=a?.status==='approved'&&(c.status==='omit'||c.status==='ready'&&hash)&&a.fingerprint===cueApprovalFingerprint(c,hash,typingText);return {id:c.id,scene:c.scene,action:c.action,status:matches?'ACC SOUND':a?'STALE / REVIEW':'BELUM ACC SOUND'};
 });
}
