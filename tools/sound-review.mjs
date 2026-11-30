#!/usr/bin/env node
/** Offline audition artifacts, read-only Master. No second renderer or project auto-write. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import * as nodeModule from 'node:module';
import {loadLibrary,inspectWav} from './sfx-local.mjs';
import {POLICY,functions,intensities,external,pending,roleOf,ranked,fit,validatePreferences,loadPreferences,cueApprovalFingerprint,validMotionSound,suggestedMotionGain,categoryCandidate} from './sfx-audition-policy.mjs';
import {checkSoundCues,localAsset} from './qa-sound-cues.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const assert=(x,m)=>{if(!x)throw Error(m)};
const sha=b=>createHash('sha256').update(b).digest('hex');
const json=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const read=(d,f)=>fs.readFileSync(path.join(d,f));
const digest=o=>sha(JSON.stringify(o));
const safe=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(s);
const gain=x=>Number.isFinite(x)&&x>=-80&&x<=0;
function walk(dir,base=dir){const files=[];for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const p=path.join(dir,e.name);assert(!e.isSymbolicLink(),'Symlink project dilarang: '+p);if(e.isDirectory())files.push(...walk(p,base));else if(e.isFile())files.push([path.relative(base,p).split(path.sep).join('/'),sha(fs.readFileSync(p))]);}return files;}
export function projectFingerprint(dir){return digest(walk(dir));}
function assetMeta(a){return {id:a.id,title:a.source?.title??a.id,sha256:a.sha256,duration:a.duration,impactSeconds:a.impactSample/a.sampleRate,gainDb:a.gainDb??-15,character:a.character,tags:a.tags??[],sourceKind:a.source?.kind,license:a.source?.license,category:a.category??'',reviewStatus:a.reviewStatus??'not-rated',external:external(a)&&!a.projectLocal,preferences:a.auditionPreferences??[]};}
function rolesFor(a){return [...new Set([...roleOf(a.tags),...(a.auditionPreferences??[]).filter(x=>x.preference!=='dont-use').map(x=>x.role)])];}
// Import the exact canonical scheduler, not an independent implementation.
const typingSource=fs.readFileSync(path.join(ROOT,'templates/sound-cue-track/SoundTyping.ts'),'utf8');
const typingJs=typeof nodeModule.stripTypeScriptTypes==='function'?nodeModule.stripTypeScriptTypes(typingSource):nodeModule.createRequire(import.meta.url)('typescript').transpileModule(typingSource,{compilerOptions:{module:99,target:9}}).outputText;
const {typingFrames}=await import('data:text/javascript;base64,'+Buffer.from(typingJs).toString('base64'));
const trackSource=fs.readFileSync(path.join(ROOT,'templates/sound-cue-track/SoundCueTrack.text-adaptive-v1.tsx'),'utf8');
const gainMatch=trackSource.match(/\+(\[[-0-9, ]+\])\[i%(\d+)\]/);
assert(gainMatch,'Canonical typing gain pattern missing');const typingGain=JSON.parse(gainMatch[1]);assert(typingGain.length===Number(gainMatch[2]),'Canonical typing gain pattern invalid');
export function typingReviewEvents(c,m){return typingFrames(c.typing,m.defaultProps[c.typing.prop]??'',m.fps).filter(f=>f>=c.startFrame&&f<=c.endFrame).map((frame,i)=>({frame,gainOffsetDb:typingGain[i%typingGain.length]}));}
function physicallyCompatible(a,role){const tags=functions[role]??[];if(tags.includes('mouse')||a.tags.includes('mouse'))return tags.includes('mouse')&&a.tags.includes('mouse')&&tags.every(t=>a.tags.includes(t));if(['typing','key-tap'].includes(role)||a.tags.includes('keyboard'))return ['typing','key-tap'].includes(role)&&a.character==='recorded'&&tags.every(t=>a.tags.includes(t));return true;}
function inferIntent(c,a){if(c.auditionIntent){const r=c.auditionIntent;assert(Object.hasOwn(functions,r.role)&&['recorded','synthetic','either'].includes(r.character),'Invalid auditionIntent: '+c.id);assert(r.intensity===undefined||intensities.includes(r.intensity),'Intensity invalid');assert(r.maxDurationFrames===undefined||Number.isInteger(r.maxDurationFrames)&&r.maxDurationFrames>0,'Invalid max duration');assert(r.targetDurationFrames===undefined||Number.isInteger(r.targetDurationFrames)&&r.targetDurationFrames>0,'Invalid target duration');assert(r.tags===undefined||Array.isArray(r.tags)&&r.tags.every(s=>typeof s==='string')&&functions[r.role].every(t=>r.tags.includes(t)),'Invalid intent tags');return {...r,tags:r.tags??functions[r.role]};}if(!a)return null;const role=rolesFor(a)[0];return role?{role,character:role.includes('click')||role==='typing'?'recorded':'either',tags:functions[role]}:null;}
function projectAsset(dir,c,assets){assert(/^audio\/sfx\/[\w./-]+\.wav$/i.test(c.file)&&!c.file.split('/').some(p=>p==='.'||p==='..'||!p),'Review supports PCM WAV only: '+c.id);const full=path.join(dir,'public',c.file),b=fs.readFileSync(full),hash=sha(b),audio=inspectWav(b);const found=assets.find(a=>a.id===c.assetId&&a.sha256===hash)??assets.find(a=>a.sha256===hash);let local=null;if(!found&&c.assetId){try{local={...localAsset(dir,c,assets),projectLocal:true};}catch{}}return {...(found??local??{id:c.assetId??'current-'+c.id,source:c.source,tags:[],character:'unknown',sha256:hash,impactSample:0}),...audio,full,local:true};}
function makeOption(a,c,m,segment,current=false){const t=current||c.typing?{startFrame:c.startFrame,endFrame:c.endFrame}:fit(a,c.impactFrame,m.fps,segment);if(!t)return null;const maxFrames=c.typing?1:t.endFrame-t.startFrame+1;if(!current&&c.auditionIntent?.maxDurationFrames&&maxFrames>c.auditionIntent.maxDurationFrames)return null;return {id:a.id,sha256:a.sha256,...t,gainDb:current?Math.min(0,c.gainDb??a.gainDb??-15):validMotionSound(c.motionSound)?suggestedMotionGain(a,c.motionSound,c.auditionIntent?.intensity):a.gainDb,playDuration:Math.min(a.duration,c.typing?1/m.fps:maxFrames/m.fps),...(c.typing?{events:typingReviewEvents(c,m)}:{}),current,roleApproved:!pending(a)||!!a.auditionPreferences?.some(x=>x.role===c.auditionIntent?.role&&x.preference!=='dont-use')};}
export function sceneReview(dir,sceneId,assets=loadLibrary(),{videoHash=null}={}){
 const m=json(path.join(dir,'motiongraphic-video.json')),doc=json(path.join(dir,'production/sound-cues.json'));
 assert(m.soundImplementationContract==='cue-track-v1'&&m.defaultProps?.showSfx===true&&m.defaultProps?.sfxGain===1,'Review membutuhkan canonical cue-track-v1, showSfx:true, sfxGain:1');
 const qa=checkSoundCues(dir,{strict:true});assert(qa.ok,'Sound QA: '+qa.issues.join('; '));
 const segments=m.segments?.length?m.segments:[{id:m.id,startFrame:0,durationInFrames:m.durationInFrames}];
 const i=segments.findIndex(s=>s.id===sceneId);assert(i>=0,'Scene tidak ditemukan');const segment=segments[i];
 const used=new Map(),cues=[];
 const sceneCues=doc.cues.filter(c=>c.scene==='S'+String(i+1).padStart(2,'0'));
 for(const c of sceneCues){
  assert(['ready','omit'].includes(c.status),'Cue belum siap: '+c.id);
  assert(safe(c.id),'Invalid cue ID');let original=null;
  if(c.status==='ready'){original=projectAsset(dir,c,assets);if(!assets.some(a=>a.id===original.id))original.impactSample=Math.round((c.impactFrame-c.startFrame)*original.sampleRate/m.fps);assert(gain(c.gainDb),'Review gain out of range: '+c.id);}
  const intent=c.typing?{role:'typing',character:'recorded',tags:functions.typing}:inferIntent(c,original);const options=[];
  if(original){used.set(original.id,original);options.push(makeOption(original,c,m,segment,true));}
  if(intent){const usage=new Map();for(const other of sceneCues)if(other!==c&&other.status==='ready'){const id=other.assetId??assets.find(a=>a.sha256===other.assetSha256)?.id;if(id)usage.set(id,(usage.get(id)??0)+1);}
   const req={...intent,policy:POLICY,fps:m.fps,...(validMotionSound(c.motionSound)?{motionSound:c.motionSound,usage,targetDurationFrames:intent.targetDurationFrames??(c.status==='ready'?c.endFrame-c.startFrame+1:undefined)}:{})};const candidates=assets.filter(a=>physicallyCompatible(a,intent.role)&&external(a)&&(c.typing?(a.bitsPerSample===16&&a.duration<=1/m.fps+1e-9):fit(a,c.impactFrame,m.fps,segment))&&(!intent.maxDurationFrames||Math.ceil(a.duration*m.fps)<=intent.maxDurationFrames));
   const candidateIds=candidates.filter(a=>categoryCandidate(a,intent.role)).map(a=>a.id);
   const preferred=ranked(candidates,{...req,candidateIds},{audition:true});
   for(const a of preferred){if(options.length>=5||options.some(o=>o.id===a.id))continue;const opt=makeOption(a,c,m,segment);if(opt){used.set(a.id,a);options.push(opt);}}
  }
  cues.push({id:c.id,action:c.action,impactFrame:c.impactFrame,originalId:original?.id??null,originalGain:c.gainDb??-15,originalIntent:c.auditionIntent??null,originalSource:c.source??null,originalAssetId:c.assetId??null,...(c.typing?{typing:c.typing,typingText:m.defaultProps[c.typing.prop]}:{}),intent,motionSound:c.motionSound??null,reason:c.reason??null,options});
 }
 assert(cues.length,'Scene tidak memiliki cue/omit');const metadata=[...used.values()].map(assetMeta);
 const context={schemaVersion:1,kind:'scene',slug:m.slug,sceneId,fps:m.fps,segmentStart:segment.startFrame,frames:segment.durationInFrames,projectHash:projectFingerprint(dir),videoHash,catalogHash:digest(assets.map(assetMeta)),reviewOptionsHash:digest(cues)};
 const model={context,cues,assets:metadata};return {model,used};
}
export function libraryReview(assets=loadLibrary()){const used=new Map(assets.filter(external).map(a=>[a.id,a]));const metadata=[...used.values()].map(assetMeta);return {model:{context:{schemaVersion:1,kind:'library',catalogHash:digest(assets.map(assetMeta))},assets:metadata,cues:[]},used};}
const escapeScript=s=>JSON.stringify(s).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
export function writeReview(bundle,out,video=null){assert(bundle.model.context.kind!=='scene'||Buffer.isBuffer(video)&&sha(video)===bundle.model.context.videoHash,'Scene review requires its exact MP4 bytes');const f=path.resolve(out);assert(!fs.existsSync(f),'Output exists; no overwrite');assert(!f.split(path.sep).some(x=>['projects','templates','library','src'].includes(x.toLowerCase())),'Output review harus di luar source');assert(fs.realpathSync(path.dirname(f))!==ROOT&&!fs.realpathSync(path.dirname(f)).startsWith(ROOT+path.sep),'Output review harus di luar Master');
 const payload={...bundle.model,functions,intensities,audio:Object.fromEntries([...bundle.used].map(([id,a])=>{const b=fs.readFileSync(a.full);assert(sha(b)===a.sha256,'Audio changed: '+id);return [id,b.toString('base64')];})),video:video?video.toString('base64'):null};
 const template=fs.readFileSync(path.join(ROOT,'templates/sound-review/player.html'),'utf8');const html=template.replace('/*__REVIEW_DATA__*/',()=>escapeScript(payload));fs.writeFileSync(f,html,{flag:'wx'});return f;
}
export function generateSceneReview(dir,sceneId,videoFile,out,assets=loadLibrary()){
 const v=fs.readFileSync(videoFile);assert(v.length>=12&&v.toString('ascii',4,8)==='ftyp','Input must be MP4 from same scene, SFX OFF');assert(v.length<=100_000_000,'MP4 >100 MB; gunakan profil preview');return writeReview(sceneReview(dir,sceneId,assets,{videoHash:sha(v)}),out,v);
}
export function validateSelection(selection,{dir,assets=loadLibrary(),root=ROOT}={}){
 assert(selection?.schemaVersion===1&&selection.context&&Array.isArray(selection.choices)&&Array.isArray(selection.preferences),'Selection invalid');const ctx=selection.context;let bundle;
 if(ctx.kind==='scene'){assert(dir,'Project dir required');bundle=sceneReview(dir,ctx.sceneId,assets,{videoHash:ctx.videoHash});}else if(ctx.kind==='library')bundle=libraryReview(assets);else throw Error('Unknown review kind');
 assert(digest(bundle.model.context)===digest(ctx),'STALE selection: project or catalogue changed; regenerate review');const seen=new Set(),proposals=[];
 for(const c of selection.choices){const base=bundle.model.cues.find(x=>x.id===c.cueId);assert(base&&!seen.has(c.cueId)&&typeof c.approved==='boolean'&&gain(c.gainDb),'Invalid/duplicate cue selection');seen.add(c.cueId);const opt=c.assetId===null?null:base.options.find(o=>o.id===c.assetId&&o.sha256===c.sha256);assert(c.assetId===null||opt,'Unknown candidate/checksum');if(!c.approved)continue;
  const a=opt?bundle.used.get(opt.id):null;const mouse=a?.tags?.includes('mouse')?a.tags.find(t=>functions[t]?.includes('mouse')):null;proposals.push({cueId:c.cueId,action:base.action,...((opt?.current?base.originalIntent:base.intent)?{auditionIntent:opt?.current?base.originalIntent:base.intent}:{}),...(base.motionSound?{motionSound:{...base.motionSound,...(!opt?{required:false}:{})},assetGap:false}:{}),assetId:opt?.current?base.originalAssetId:opt?.id??null,sha256:opt?.sha256??null,impactFrame:base.impactFrame,startFrame:opt?.startFrame??base.impactFrame,endFrame:opt?.endFrame??base.impactFrame,gainDb:c.gainDb,status:opt?'ready':'omit',...(base.typing&&opt?{typing:base.typing}:{}),...(a?{source:opt.current?base.originalSource:{...a.source,...(a.rightsEvidence?{rightsEvidence:a.rightsEvidence}:{}),...(mouse?{mouseAction:mouse}:{})},...(mouse?{mouseAction:mouse}:{}),assetPath:path.relative(root,a.full).split(path.sep).join('/'),keepOriginalFile:opt.current,requiresFunctionReview:!opt.current&&pending(a)&&!a.auditionPreferences?.some(p=>p.role===base.intent?.role&&p.preference!=='dont-use')}:{reason:'User approved silent in Sound Review'})});
 }
 if(ctx.kind==='library')assert(selection.choices.length===0,'Library has no scene cues');else assert(seen.size===bundle.model.cues.length,'Missing cue choice');
 const old=loadPreferences(root,assets),entries=new Map(old.entries.map(e=>[e.assetId+'|'+e.role,e]));const prefSeen=new Set();
 for(const p of selection.preferences){assert(bundle.used.has(p.assetId)&&assets.some(a=>a.id===p.assetId),'Preference asset not in global review catalogue');const k=p.assetId+'|'+p.role;assert(!prefSeen.has(k),'Duplicate preference');prefSeen.add(k);if(ctx.kind==='scene')assert(selection.choices.some(c=>c.approved&&c.assetId===p.assetId&&bundle.model.cues.find(x=>x.id===c.cueId)?.intent?.role===p.role),'Preference requires approved matching cue');entries.set(k,p);}
 const preferences=validatePreferences({schemaVersion:1,entries:[...entries.values()].sort((a,b)=>(a.assetId+'|'+a.role).localeCompare(b.assetId+'|'+b.role))},assets);
 const soundApprovals=Object.fromEntries(proposals.map(p=>[p.cueId,{status:'approved',fingerprint:cueApprovalFingerprint(p,p.sha256,bundle.model.cues.find(c=>c.id===p.cueId)?.typingText)}]));
 return {ok:true,scope:ctx,proposals,preferences,soundApprovals,warning:'Proposal only. User ACC per checked cue; no source writes. Recheck locks, sound map, hashes, timing, mixing and render before FILE CHANGE ONLY. For omit remove ready-only file/source/asset/typing fields; for current legacy preserve absent assetId and auditionIntent. Video hash is supplied by review; playback and render provenance not independently certified.'};
}
function main(){const [cmd,...args]=process.argv.slice(2);if(cmd==='library'&&args.length===1){console.log(writeReview(libraryReview(),args[0]));}else if(cmd==='scene'&&args.length===4){console.log(generateSceneReview(...args));}else if(cmd==='check'&&(args.length===1||args.length===2)){console.log(JSON.stringify(validateSelection(json(args[0]),{dir:args[1]}),null,2));}else{console.log('node tools/sound-review.mjs library <new-html> | scene <project-dir> <composition-id> <SFX-OFF.mp4> <new-html> | check <selection.json> [project-dir]');if(cmd&&cmd!=='--help')process.exitCode=1;}}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{main()}catch(e){console.error('[SOUND REVIEW] '+e.message);process.exitCode=1;}}
