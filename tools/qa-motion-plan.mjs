#!/usr/bin/env node
/** Read-only metadata QA. No render, no automatic motion selection, no write. */
import {resolveSpatialProfile} from './spatial-profiles.mjs';
import { projectFolders } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {collectVisualBenchmark} from './visual-benchmark.mjs';
export const INTENTS=['introduce','detail','point','shift-focus','click','drag','type','change','flow','sequence','compare','result','recap','bridge','pause'];
export const MOTIONS=['establish','focus-zoom','selective-emphasis','focus-handoff','cursor-action','drag-tracking','natural-typing','state-transform','path-motion','progressive-build','spatial-reflow','result-hold','context-zoom-out','shared-element','hold','camera-pan','target-tracking','adaptive-reframe','controlled-exit','motivated-cut'];
export const fingerprint=beats=>createHash('sha256').update(JSON.stringify(beats)).digest('hex');
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=v=>typeof v==='string'&&v.trim().length>0;
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const pos=v=>finite(v)&&v>0;
const dims=v=>object(v)&&pos(v.w)&&pos(v.h);
const rect=v=>dims(v)&&finite(v.x)&&finite(v.y);
const pose=v=>object(v)&&finite(v.cx)&&finite(v.cy)&&pos(v.zoom);
const close=(a,b,keys)=>keys.every(k=>Math.abs(a[k]-b[k])<=.001);
const inRect=(a,b)=>a.x>=b.x-.001&&a.y>=b.y-.001&&a.x+a.w<=b.x+b.w+.001&&a.y+a.h<=b.y+b.h+.001;
const projectRect=(t,p,v)=>({x:v.x+v.w/2+(t.x-p.cx)*p.zoom,y:v.y+v.h/2+(t.y-p.cy)*p.zoom,w:t.w*p.zoom,h:t.h*p.zoom});
const read=(root,rel)=>JSON.parse(fs.readFileSync(path.join(root,rel),'utf8'));
export function inspectMotionPlan(manifest,narration,plan){
 const errors=[],warnings=[];const need=(ok,msg)=>{if(!ok)errors.push(msg);return ok};
 if(!need(object(manifest),'Manifest object wajib')||!need(object(narration)&&Array.isArray(narration.beats),'Narration beats wajib')||!need(object(plan),'Motion plan object wajib'))return {ok:false,errors,warnings};
 const beats=narration.beats;
 need(manifest.motionPlanContract==='focus-driven-v1','motionPlanContract harus focus-driven-v1');
 need(Number.isInteger(manifest.durationInFrames)&&manifest.durationInFrames>0&&pos(manifest.width)&&pos(manifest.height),'Dimensi/durasi manifest tidak valid');
 need(plan.schemaVersion===1,'schemaVersion harus 1');
 need(['draft','aligned'].includes(plan.status),'status harus draft/aligned');
 if(plan.status==='aligned')warnings.push('Status aligned adalah deklarasi; rekaman dan sinkronisasi aktual wajib dibuktikan terpisah.');
 need(plan.narrationHash===fingerprint(beats),'narrationHash tidak cocok; review plan setelah perubahan VO/timing');
 need(beats.length>0,'Narration kosong');
 let cursor=0;
 for(const [i,b] of beats.entries()){
  if(!need(object(b),`Narration beat ${i} bukan object`))continue;
  need(text(b.scene)&&typeof b.text==='string',`Narration beat ${i}: scene/text tidak valid`);
  if(need(Number.isInteger(b.startFrame)&&Number.isInteger(b.endFrame)&&b.startFrame===cursor&&b.endFrame>b.startFrame&&b.endFrame<=manifest.durationInFrames,`Narration beat ${i}: range tidak contiguous/valid`))cursor=b.endFrame;
 }
 need(cursor===manifest.durationInFrames,'Narration harus mencakup 0 sampai durasi manifest termasuk silent beat');
 if(!need(Array.isArray(plan.beats)&&plan.beats.length===beats.length,'Jumlah plan beats harus sama dengan narration'))return {ok:false,errors,warnings};
 let previous=null;
 for(const [i,b] of plan.beats.entries()){
  const tag=`Beat ${i}: `,n=beats[i];
  if(!need(object(b)&&object(n),tag+'item tidak valid')){previous=null;continue;}
  const len=n.endFrame-n.startFrame;
  need(b.beatIndex===i,tag+'beatIndex harus urut');
  for(const k of ['focusTarget','reason','stateIn','stateOut','collisionPolicy'])need(text(b[k]),tag+k+' wajib');
  for(const k of ['text','startFrame','endFrame','fps','durationInFrames'])need(!Object.hasOwn(b,k),tag+k+' duplikasi sumber narration/manifest dilarang');
  need(INTENTS.includes(b.intent),tag+'intent tidak dikenal');need(MOTIONS.includes(b.motion),tag+'motion tidak dikenal');
  need(Array.isArray(b.editableTargets)&&b.editableTargets.length>0&&b.editableTargets.every(text)&&new Set(b.editableTargets).size===b.editableTargets.length,tag+'editableTargets harus nama unik nonkosong');
  const hand=b.handoff;
  need(object(hand)&&text(hand.reason)&&(i===0?hand.type==='start':['carry','match','cut'].includes(hand.type)),tag+'handoff tidak valid');
  const ph=b.phases;
  if(need(object(ph),tag+'phases wajib')){
   const offset=v=>Number.isInteger(v)&&v>=0&&v<len;
   const noAction=ph.action===null&&ph.reaction===null;
   const action=offset(ph.action)&&offset(ph.reaction)&&ph.action<=ph.reaction;
   need(noAction||action,tag+'action/reaction harus null keduanya atau offset berurutan dalam beat');
   need(Number.isInteger(ph.holdStart)&&ph.holdStart>=0&&ph.holdStart<=len&&(!action||ph.holdStart>=ph.reaction),tag+'holdStart tidak valid/lebih awal dari reaksi');
  }
  // Optional editorial bound on an explicitly identified silent beat after voiced narration.
  // It does not infer acoustic EOF or impose a universal silence limit.
  if(Object.hasOwn(b,'postVoHold')){
   const v=b.postVoHold;
   if(need(object(v)&&Number.isInteger(v.maxFrames)&&v.maxFrames>=1&&text(v.reason),tag+'postVoHold maxFrames/reason invalid')){
    need(!text(n.text)&&b.motion==='hold'&&i>0&&text(beats[i-1]?.text),tag+'postVoHold must be a silent hold immediately after a voiced narration beat');
    need(len<=v.maxFrames,tag+`postVoHold ${len} frames exceeds selected ${v.maxFrames} frames`);
   }
  }
  // Conditional Theme 3 authoring samples, not a new timeline or visual proof.
  if(Object.hasOwn(b,'pov')){
   const v=b.pov;
   if(need(object(v),tag+'pov harus object')){
    for(const k of ['worldId','eyeTarget','poseIn','poseOut','assetStateIn','assetStateOut','cameraReason'])need(text(v[k]),tag+'pov.'+k+' wajib');
    need(['none','contact','point'].includes(v.contactMode),tag+'pov.contactMode invalid');
    need(['none','projected','ui-cut'].includes(v.screenMode),tag+'pov.screenMode invalid');
    const pt=p=>object(p)&&finite(p.x)&&finite(p.y);
    const sample=(key,required,check)=>{
     const samples=v[key];if(!required&&samples===undefined)return;
     if(!need(Array.isArray(samples)&&samples.length>=Math.min(2,len),tag+'pov.'+key+' perlu sample offset berbeda'))return;
     const offsets=new Set();for(const q of samples){
      if(!need(object(q)&&Number.isInteger(q.offset)&&q.offset>=0&&q.offset<len&&!offsets.has(q.offset)&&pos(q.tolerancePx)&&q.tolerancePx<=3,tag+'pov.'+key+' offset/tolerance invalid'))continue;
      offsets.add(q.offset);check(q);
     }
    };
    const closePt=(a,b,t)=>pt(a)&&pt(b)&&Math.hypot(a.x-b.x,a.y-b.y)<=t;
    sample('contactSamples',v.contactMode==='contact',q=>need(q.reachable===true&&closePt(q.actual,q.target,q.tolerancePx),tag+'pov contact unreachable/mismatch at '+q.offset));
    sample('screenSamples',v.screenMode==='projected',q=>need(Array.isArray(q.expected)&&q.expected.length===4&&Array.isArray(q.actual)&&q.actual.length===4&&q.expected.every((p,i)=>closePt(p,q.actual[i],q.tolerancePx)),tag+'pov display corner mismatch at '+q.offset));
    warnings.push(tag+'POV declared samples metadata only; verify source, continuity, occlusion and rendered frame manually.');
   }
  }
  const c=b.camera;
  let validCamera=false;
  if(c!==null){
   validCamera=need(object(c)&&text(c.worldId)&&dims(c.world)&&rect(c.viewport)&&pose(c.start)&&pose(c.end),tag+'camera pose/world/viewport tidak valid');
   if(validCamera){
    const canvas={x:0,y:0,w:manifest.width,h:manifest.height};
    need(inRect(c.viewport,canvas),tag+'viewport keluar canvas');
    const povFull=c.framing==='pov-full-bleed';
    if(c.framing!==undefined)need(povFull&&manifest.designContract==='compact-balanced-v1'&&object(b.pov)&&b.pov.worldId===c.worldId&&text(c.framingReason)&&Array.isArray(c.focusSamples)&&c.focusSamples.length>0,tag+'explicit POV full-bleed framing requires POV metadata and focus samples');
    if(!povFull&&(manifest.designContract==='compact-balanced-v1'||manifest.width===1080&&manifest.height===1920))need(inRect(c.viewport,resolveSpatialProfile(manifest).safe),tag+'viewport di luar safe zone');
    if(c.focusSamples!==undefined){
     if(need(Array.isArray(c.focusSamples),tag+'focusSamples harus array'))for(const [j,s] of c.focusSamples.entries()){
      const st=tag+`focusSample ${j}: `;
      if(need(object(s)&&Number.isInteger(s.offset)&&s.offset>=0&&s.offset<len&&pose(s.pose)&&rect(s.target),st+'sample tidak valid')){
       need(inRect(s.target,{x:0,y:0,w:c.world.w,h:c.world.h}),st+'target di luar world');
       need(inRect(projectRect(s.target,s.pose,c.viewport),c.viewport),st+'target terpotong viewport');if(povFull)need(inRect(projectRect(s.target,s.pose,c.viewport),resolveSpatialProfile(manifest).visual),st+'POV focus outside visual zone');
       if(s.offset===0)need(close(s.pose,c.start,['cx','cy','zoom']),st+'pose offset 0 berbeda dari camera.start');
      }
     }
    }
    if(!Array.isArray(c.focusSamples)||!c.focusSamples.length)warnings.push(tag+'Belum ada declared focus sample; inspeksi framing manual wajib.');
   }
  }
  if(hand?.type==='carry'&&previous){
   const p=previous.camera;
   if(c===null||p===null)need(c===null&&p===null,tag+'carry tidak boleh reset/menghilangkan kamera');
   else if(validCamera&&previous.validCamera)need(c.worldId===p.worldId&&(c.framing??null)===(p.framing??null)&&close(c.world,p.world,['w','h'])&&close(c.viewport,p.viewport,['x','y','w','h'])&&close(c.start,p.end,['cx','cy','zoom']),tag+'carry camera discontinuity');
  }
  previous={camera:c,validCamera};
 }
 return {ok:errors.length===0,errors,warnings};
}
export function validateMotionPlan(dir){
 try{return inspectMotionPlan(read(dir,'motiongraphic-video.json'),read(dir,'src/config/narration.json'),read(dir,'production/motion-plan.json'));}
 catch(e){return {ok:false,errors:[e.message],warnings:[]};}
}
// Scope-specific storyboard evidence, not creative review or ACC.
import {performanceProofKey,parsePerformanceProof} from './performance-proof.mjs';
import {characterProofKey,parseCharacterProof,bindCharacterProof} from './character-proof.mjs';
export function inspectCreativePreflight(storyboard,scene,{afterRejection=false,benchmark=false,character=false,performance=false}={}){
 character=character||performance;benchmark=benchmark||character;
 if(typeof scene!=='string'||!/^S\d{2,}$/.test(scene))return {ok:false,errors:['Use S01-style scene ID.']};
 if(typeof storyboard!=='string')return {ok:false,errors:['STORYBOARD.md must be text.']};
 const heading='### Creative Preflight: '+scene;
 let fence=null;
 const lines=storyboard.split(/\r?\n/).map(line=>{
  const mark=/^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line);
  if(mark){if(!fence)fence=mark[1];else if(mark[1][0]===fence[0]&&mark[1].length>=fence.length&&!mark[2].trim())fence=null;return '';}
  return fence?'':line;
 });
 const index=lines.flatMap((line,i)=>line.trimEnd()===heading?[i]:[]);
 if(index.length!==1)return {ok:false,errors:['Expected exactly one storyboard heading: '+heading]};
 const fields=['Intent','Alternatif','Pilihan','Perhatian','Kritik',...(afterRejection?['Akar masalah','Koreksi']:[]),...(benchmark?['Benchmark','Proof pose']:[])];
 const rows=new Map(),errors=[];
 for(let i=index[0]+1;i<lines.length&&!/^ {0,3}#{1,3}(?:\s|$)/.test(lines[i]);i++){
  const m=/^ {0,3}[-*]\s+([^:]+):\s*(.*)$/.exec(lines[i]);
  if(m&&([...fields,'Akar masalah','Koreksi','Animatic','Risk stills outside animatic'].includes(m[1])||/^Animatic [2-9]$/.test(m[1])||characterProofKey(m[1])||m[1]==='Character absent'||performanceProofKey(m[1]))){
   if(rows.has(m[1]))errors.push(scene+': duplicate '+m[1]);
   rows.set(m[1],m[2].trim());
  }
 }
 if(!afterRejection&&(rows.has('Akar masalah')||rows.has('Koreksi')))fields.push('Akar masalah','Koreksi');
 for(const key of fields){
  const val=rows.get(key)??'';
  if(!/[\p{L}\p{N}]/u.test(val)||/^(?:tbd|todo|n\/?a|placeholder|pending|isi nanti|belum diisi|lorem ipsum)[.! ]*$/i.test(val)||/^<[^>]+>$/.test(val))errors.push(scene+': complete '+key);
 }
 if(benchmark){
  // Shape only here; collectVisualBenchmark owns catalog membership and asset integrity.
  const benchmarkRow=(rows.get('Benchmark')??'').split('|').map(s=>s.trim());
  if(benchmarkRow.length!==3||!/^TK-[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(benchmarkRow[0])||benchmarkRow.slice(1).some(x=>x.length<8))errors.push(scene+': Benchmark needs catalog-native ID | matching function | concrete comparison');
  const pose=(rows.get('Proof pose')??'').split('|').map(s=>s.trim());
  const f=/^(?:POSE|CONTACT|CUT|GAZE|OCCLUSION) (f\d+(?:\/f\d+){2,})$/.exec(pose[0]);
  const nums=(f?.[1]??'').split('/').map(x=>Number(x.slice(1)));
  if(pose.length!==2||pose[1].length<12||!(pose[0]==='N/A'||f&&nums.every((n,i)=>Number.isSafeInteger(n)&&(i===0||n>nums[i-1]))))errors.push(scene+': Proof pose needs ordered 3+ global frames and concrete check, or justified N/A');
 }
 const actor=parseCharacterProof(Object.fromEntries(rows),{required:character});
 errors.push(...actor.errors.map(e=>scene+': '+e));
 const frames=(rows.get('Proof pose')??'').split('|')[0].match(/f\d+/g)?.map(x=>Number(x.slice(1)))??[];
 if(actor.actors.some(a=>a.frames.some(f=>!frames.includes(f))))errors.push(scene+': Character proof frames must be in Proof pose.');
 const perf=parsePerformanceProof(Object.fromEntries(rows),{required:performance,actors:actor.actors,proofFrames:frames});errors.push(...perf.errors.map(e=>scene+': '+e));
 return {ok:errors.length===0,errors,fields:Object.fromEntries(rows)};
}
export function validateCreativePreflight(dir,scene,options){
 try{
  const manifest=read(dir,'motiongraphic-video.json');const result=inspectCreativePreflight(fs.readFileSync(path.join(dir,'STORYBOARD.md'),'utf8'),scene,{...options,character:options?.character||manifest.characterProofContract==='actor-scoped-v1',performance:options?.performance||manifest.performanceProofContract==='directed-performance-v1'});
  if(result.ok&&(options?.benchmark||options?.character||options?.performance||manifest.performanceProofContract==='directed-performance-v1'||manifest.characterProofContract==='actor-scoped-v1'||Object.keys(result.fields).some(characterProofKey))){const m=read(dir,'motiongraphic-video.json'),b=collectVisualBenchmark(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dir,m,{onlyScene:scene});const ref=b.scenes?.[0],seg=m.segments.find(s=>s.id===ref?.scene);if(!seg)throw Error('Missing benchmark scene for character evidence');bindCharacterProof(dir,result.fields,{required:options?.character,proofFrames:ref.proof.frames,sceneStart:seg.startFrame,sceneEnd:seg.startFrame+seg.durationInFrames});}
  return result;
 }
 catch(e){return {ok:false,errors:[e.message]};}
}
export function inspectProjectMotionPlans(projectsDir){
 const results=[];
 for(const ent of projectFolders(path.dirname(projectsDir),{projectsDir})){
  const dir=ent.dir;
  try{
   const m=read(dir,'motiongraphic-video.json');
   if(!object(m))throw Error('Manifest harus object');
   if(!Object.hasOwn(m,'motionPlanContract')){results.push({slug:ent.name,status:fs.existsSync(path.join(dir,'production/motion-plan.json'))?'FAIL':'SKIP',errors:fs.existsSync(path.join(dir,'production/motion-plan.json'))?['Motion plan ada tetapi kontrak manifest belum dideklarasikan']:[],warnings:[]});continue;}
   const v=validateMotionPlan(dir);results.push({slug:ent.name,status:v.ok?'PASS':'FAIL',errors:v.errors,warnings:v.warnings});
  }catch(e){results.push({slug:ent.name,status:'FAIL',errors:[e.message],warnings:[]});}
 }
 return results;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const args=process.argv.slice(2),dir=args[0];
 if(args.length===1&&dir==='--all'){
  try{
   const root=path.dirname(path.dirname(path.resolve(process.argv[1])));
   const results=inspectProjectMotionPlans(path.join(root,'projects'));
   for(const r of results){console.log(`[${r.status}] ${r.slug}${r.status==='SKIP'?' — legacy tanpa deklarasi; tidak dinilai':''}`);for(const w of r.warnings)console.warn('[WARN] '+w);for(const e of r.errors)console.error('[FAIL] '+e);}
   const count=s=>results.filter(r=>r.status===s).length;
   console.log(`[MOTION] ${count('PASS')} PASS, ${count('FAIL')} FAIL, ${count('SKIP')} SKIP; metadata only; visual/GUI/render/VO sync NOT VERIFIED`);
   process.exitCode=count('FAIL')?1:0;
  }catch(e){console.error('[FAIL] '+e.message);process.exitCode=1;}
 }
 else if(dir&&!dir.startsWith('--')&&args[1]==='--creative-preflight'&&args.length>=3&&new Set(args.slice(3)).size===args.length-3&&args.slice(3).every(x=>['--after-rejection','--benchmark','--character','--performance'].includes(x))){
  const scene=args[2],r=validateCreativePreflight(dir,scene,{afterRejection:args.includes('--after-rejection'),benchmark:args.includes('--benchmark'),character:args.includes('--character'),performance:args.includes('--performance')});
  for(const e of r.errors)console.error('[FAIL] '+e);
  console.log('['+(r.ok?'PASS':'FAIL')+'] Creative Preflight '+scene+'; storyboard/registered reference metadata only, creative review/render/ACC NOT VERIFIED');
  process.exitCode=r.ok?0:1;
 }
 else if(!dir||dir.startsWith('--')||args.slice(1).some(x=>x!=='--fingerprint')){console.error('Pakai: npm run qa:motion -- <folder-addon> [--fingerprint | --creative-preflight S01 [--after-rejection] [--benchmark] [--character] [--performance]] | --all');process.exitCode=2;}
 else if(args.includes('--fingerprint')){try{const n=read(dir,'src/config/narration.json');if(!Array.isArray(n.beats))throw Error('Narration beats wajib');console.log(fingerprint(n.beats));}catch(e){console.error(e.message);process.exitCode=1;}}
 else {const r=validateMotionPlan(dir);for(const w of r.warnings)console.warn('[WARN] '+w);for(const e of r.errors)console.error('[FAIL] '+e);console.log(`[${r.ok?'PASS':'FAIL'}] Motion plan metadata only; visual/collision/render/GUI/VO sync NOT VERIFIED`);process.exitCode=r.ok?0:1;}
}
