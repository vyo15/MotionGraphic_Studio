import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parsePerformanceProof} from './performance-proof.mjs';
import {bindCharacterProof} from './character-proof.mjs';
import {inspectCreativePreflight} from './qa-motion-plan.mjs';
import {discoverMediaTool} from './media-executables.mjs';

const sha=data=>createHash('sha256').update(data).digest('hex');
const enough=s=>typeof s==='string'&&s.trim().length>=16&&new Set(s.trim().toLowerCase().match(/[\p{L}\p{N}]+/gu)).size>=4;
const optionalJson=(root,name)=>{const file=path.join(root,name);return fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null;};
const mediaRate=s=>{const [a,b]=String(s??'').split('/').map(Number);return b?a/b:a;};
function verifyClip(base,relative,{start,end,fps,criterion,shortScene=false},ffprobe){
 if(!base||typeof relative!=='string'||! /^(?:[\w-]+\/)*[\w.-]+\.mp4$/i.test(relative)||relative.split('/').some(x=>x==='.'||x==='..'))throw Error('Animatic must be a relative .mp4 under the QA evidence directory');
 const root=fs.realpathSync(base),file=path.resolve(root,relative);
 if(!fs.lstatSync(file).isFile())throw Error('Animatic must be a regular MP4, no links');
 const actual=fs.realpathSync(file),r=path.relative(root,actual);
 if(!r||r==='..'||r.startsWith('..'+path.sep)||path.isAbsolute(r))throw Error('Animatic escapes QA evidence directory');
 const media=typeof ffprobe==='string'?{cmd:ffprobe,pre:[]}:ffprobe??discoverMediaTool('ffprobe');
 if(!media?.cmd)throw Error('ffprobe unavailable for animatic verification');
 const before=sha(fs.readFileSync(actual));
 const res=spawnSync(media.cmd,[...(media.pre??[]),'-v','error','-count_frames','-show_streams','-show_format','-of','json',actual],{encoding:'utf8',timeout:20000,windowsHide:true,maxBuffer:1048576});
 if(res.status!==0||res.error)throw Error('Animatic ffprobe failed or cannot decode frame data');
 const payload=JSON.parse(res.stdout),video=payload.streams?.filter(s=>s.codec_type==='video')??[],v=video[0],count=Number(v?.nb_read_frames),duration=Number(v?.duration??payload.format?.duration);
 if(!String(payload.format?.format_name??'').split(',').includes('mp4')||video.length!==1||v.disposition?.attached_pic||!Number.isInteger(v.width)||!Number.isInteger(v.height)||v.width<160||v.height<160||!Number.isFinite(duration)||Math.abs(duration-count/fps)>1/fps||Math.abs(mediaRate(v.avg_frame_rate)-fps)>.001||Math.abs(mediaRate(v.r_frame_rate)-fps)>.001||count!==end-start||count<(shortScene?2:Math.ceil(3*fps))||count>Math.floor(10*fps))throw Error('Animatic actual MP4 needs matching fps, valid duration, dimensions and exact decoded range');
 if(before!==sha(fs.readFileSync(actual)))throw Error('Animatic changed during QA');
 return {path:relative,sha256:before,startFrame:start,endFrameExclusive:end,frames:count,width:v.width,height:v.height,fps,criterion};
}
function activeMovement(project,scene,kind){
 if(['CUT','GAZE','OCCLUSION'].includes(kind))return true;
 const plan=optionalJson(project,'production/motion-plan.json'),narr=optionalJson(project,'src/config/narration.json');
 const end=scene.startFrame+scene.durationInFrames;
 return (plan?.beats??[]).some((b,i)=>{
  const n=narr?.beats?.[b.beatIndex??i];
  if(!Number.isInteger(n?.startFrame)||!Number.isInteger(n?.endFrame)||n.startFrame>=end||n.endFrame<=scene.startFrame)return false;
  const contact=b.pov?.contactMode==='contact'||kind==='CONTACT';
  const movingContact=contact&&(b.pov?.contactSamples?.length>1||Number.isFinite(b.phases?.action)&&Number.isFinite(b.phases?.reaction)&&b.phases.reaction>b.phases.action||['path-motion','drag-tracking','target-tracking','state-transform','focus-handoff','motivated-cut'].includes(b.motion));
  const cueHandoff=(b.handoff?.type==='cut'&&b.motion==='motivated-cut')||['shift-focus','bridge'].includes(b.intent)&&['focus-handoff','target-tracking','motivated-cut','camera-pan'].includes(b.motion);
  return movingContact||cueHandoff;
 });
}
const reasonOf=e=>e instanceof Error?e.message:String(e);
const collectRows=(rows,run,label)=>{
 const values=[],errors=[];
 for(const [index,row] of rows.entries()){
  try{values.push(run(row,index));}
  catch(e){errors.push(label(row,index)+': '+reasonOf(e));}
 }
 return {values,errors};
};
export function collectCreativeDelivery(root,project,manifest,benchmark,{frameOffset=0,frames=manifest.durationInFrames,fps=manifest.fps,evidenceDir,ffprobe,strict=false}={}){
 if(!benchmark?.scenes?.length){if(manifest.characterProofContract==='actor-scoped-v1'||manifest.performanceProofContract==='directed-performance-v1'){const message='Character proof contract requires scoped storyboard benchmark and character/absence evidence';if(strict)throw Error(message);return {status:'INCOMPLETE',scenes:[],errors:[message]};}return null;} // Legacy and unclaimed diagnostics remain compatible.
 try{
  const storyboard=fs.readFileSync(path.join(project,'STORYBOARD.md'),'utf8');
  const storyboardSha256=sha(storyboard);
  const collected=collectRows(benchmark.scenes,b=>{
   const scene=manifest.segments.find(s=>s.id===b.scene);
   if(!scene)throw Error('Creative Preflight scene unavailable: '+b.scene);
   const checked=inspectCreativePreflight(storyboard,b.shortScene,{benchmark:true,character:manifest.characterProofContract==='actor-scoped-v1',performance:manifest.performanceProofContract==='directed-performance-v1'});
   if(!checked.ok)throw Error(checked.errors.join('; '));
   const risk=b.proof.kind,fields=checked.fields,absence=fields['Character absent'],characters=bindCharacterProof(project,fields,{proofFrames:b.proof.frames,sceneStart:Math.max(scene.startFrame,frameOffset),sceneEnd:Math.min(scene.startFrame+scene.durationInFrames,frameOffset+frames)}),performance=parsePerformanceProof(fields,{required:manifest.performanceProofContract==='directed-performance-v1',actors:characters,proofFrames:b.proof.frames}),plans=Object.keys(fields).filter(k=>/^Animatic(?: [2-9])?$/.test(k)).sort();
   if(plans.some((k,i)=>k!==(i?'Animatic '+(i+1):'Animatic')))throw Error('Animatic windows must be numbered consecutively: '+b.shortScene);
   if(!performance.ok)throw Error(performance.errors.join('; '));
   if(!plans.length&&(activeMovement(project,scene,risk)||characters.some(a=>a.mode==='moving')||performance.plan&&performance.plan.mode!=='hold'))throw Error('Animatic required for moving contact/cut/gaze/occlusion: '+b.shortScene+'; add planned global range, MP4 and review criterion');
   const planned=collectRows(plans,k=>{
    const [range,relative,criterion,...extra]=fields[k].split('|').map(x=>x.trim());
    const m=/^f(\d+)\/f(\d+)$/.exec(range??'');
    const start=Number(m?.[1]),end=Number(m?.[2]);
    const safe=Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&Number.isFinite(fps)&&fps>0;
    const sceneEnd=scene.startFrame+scene.durationInFrames,shortScene=scene.durationInFrames<3*fps;
    const durationOK=shortScene?start===scene.startFrame&&end===sceneEnd&&end-start>=2:end-start>=3*fps&&end-start<=10*fps;
    if(!safe||!enough(criterion)||extra.length||!durationOK||start<scene.startFrame||end>sceneEnd||start<frameOffset||end>frameOffset+frames)throw Error('Animatic planned range or criterion invalid: '+b.shortScene+' (absolute frames, exclusive end; 3-10s, or whole short scene with at least 2 frames)');
    return {relative,start,end,fps,criterion,shortScene};
   },k=>k);
   if(planned.errors.length)throw Error(planned.errors.join('; '));
   const clips=planned.values;
   if(clips.length>1&&clips[0].shortScene)throw Error('Short scene requires exactly one whole-scene animatic: '+b.shortScene);
   if(new Set(clips.map(c=>c.relative.toLowerCase())).size!==clips.length||clips.some((c,i)=>i>0&&c.start<=clips[i-1].start))throw Error('Animatic windows must be distinct with ordered starts: '+b.shortScene);
   const proof=b.proof.frames??[],covered=f=>clips.some(c=>f>=c.start&&f<c.end),outside=proof.filter(f=>!covered(f));
   const exception=fields['Risk stills outside animatic'];
   if(exception){
    const [values,reason,...extra]=exception.split('|').map(t=>t.trim());
    const listed=/^f\d+(?:\/f\d+)?$/.test(values)?values.split('/').map(x=>Number(x.slice(1))):[];
    if(!clips.length||!['CONTACT','POSE'].includes(risk)||!enough(reason)||extra.length||outside.length===0||JSON.stringify(outside)!==JSON.stringify(listed)||outside.some(f=>f!==proof[0]&&f!==proof.at(-1))||proof.length-outside.length<2)throw Error('Risk still exception only covers explicit first/last endpoints; keep two moving proof frames in animatic: '+b.shortScene);
   }else if(clips.length&&outside.length)throw Error('Animatic planned range does not cover every critical risk frame; add a focused window or explicit endpoint stills: '+b.shortScene);
   if(performance.plan&&performance.plan.mode!=='hold'&&performance.plan.frames.some(f=>!covered(f)))throw Error('Performance progression needs all phases in actual animatic');
   if(characters.some(a=>a.mode==='moving'&&a.frames.some(f=>!covered(f))))throw Error('Moving character proof needs every actor risk frame in an actual animatic');
   if(proof.length&&clips.some(c=>!proof.some(f=>f>=c.start&&f<c.end)))throw Error('Animatic window covers no planned risk frames: '+b.shortScene);
   const evidence=collectRows(clips,c=>verifyClip(evidenceDir,c.relative,c,ffprobe),(c,i)=>'Animatic '+(i+1)+' ('+c.relative+')');
   if(evidence.errors.length)throw Error(evidence.errors.join('; '));
   const verified=evidence.values,animatic=verified.length===1?verified[0]:null;
   return {scene:b.scene,receiptSha256:sha(JSON.stringify([storyboardSha256,b,fields,verified,characters,performance])),animatic,...(characters.length?{characters}:{}),...(absence?{characterAbsence:absence}:{}),...(performance.plan?{performance:performance.plan}:{}),...(performance.absence?{performanceAbsence:performance.absence}:{}),...(verified.length>1?{animatics:verified}:{}),...(exception?{riskStillsOutside:outside}:{})};
  },b=>b?.shortScene??b?.scene??'Unknown scene');
  const knownActors=new Map();
  for(const v of collected.values)for(const a of v.characters??[]){const key=a.actor.toLowerCase(),prior=knownActors.get(key);if(prior&&prior!==a.source)collected.errors.push('Actor '+a.actor+' changed authored source across scenes; use shared model source or intentional distinct era ID');knownActors.set(key,a.source);}
  if(collected.errors.length){
   if(strict)throw Error('Creative Preflight has '+collected.errors.length+' incomplete scene(s):\n'+collected.errors.join('\n'));
   return {status:'INCOMPLETE',scenes:[],errors:collected.errors};
  }
  return {status:'COMPLETE',storyboardSha256,scenes:collected.values};
 }catch(e){if(strict)throw e;return {status:'INCOMPLETE',scenes:[],errors:[reasonOf(e)]};}
}
