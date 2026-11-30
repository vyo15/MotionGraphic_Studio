import {test,after} from 'node:test';
import {createHash} from 'node:crypto';
import {inspectWav} from '../tools/sfx-local.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {checkSoundCues} from '../tools/qa-sound-cues.mjs';
import {stripTypeScriptTypes} from 'node:module';
const {typingFrames,visibleCount}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(fs.readFileSync(new URL('../templates/sound-cue-track/SoundTyping.ts',import.meta.url),'utf8'))).toString('base64'));
const liveProject=path.resolve('projects/sharing-printer-lan');
const json=(dir,p)=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'));
const installed=fs.existsSync(liveProject);
const liveDoc=installed?json(liveProject,'production/sound-cues.json'):null;
const liveManifest=installed?json(liveProject,'motiongraphic-video.json'):null;
const liveRules=liveDoc?.cues.filter(c=>c.typing)??[];
const writeJson=(dir,p,value)=>fs.writeFileSync(path.join(dir,p),JSON.stringify(value,null,2)+'\n');
const hash=b=>createHash('sha256').update(b).digest('hex');
// Fixed recorded excerpts are a supported Living Editorial choice. Validate the
// live project independently; do not make adaptive regression coverage vacuous
// when the creative mix switches to fixed clips. The old synthetic key samples
// below are used ONLY inside an ephemeral regression fixture, never in playback.
function adaptiveFixture(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-adaptive-fixture-'));
 try {
  fs.cpSync(liveProject,dir,{recursive:true});
  const m=json(dir,'motiongraphic-video.json'),d=json(dir,'production/sound-cues.json');
  const t3=json(dir,'src/config/scene03-timing.json').actions,t5=json(dir,'src/config/scene05-timing.json'),t7=json(dir,'src/config/scene07-timing.json');
  const definitions=[
   ['runCommand','S03','round',t3.typingStart,t3.typingEnd],
   ['hostAddress','S05','offsets',t5.actions.type,t5.actions.type+t5.typingOffsets.at(-1)],
   ['ctaComment','S07','round',t7.typeStart,t7.typeEnd],
  ];
  // Replace only fixed keyboard cues in the fixture; retain the remainder of
  // the actual project, including its segment layout and source timing maps.
  d.cues=d.cues.filter(c=>!/^keyboard-typing-/.test(c.assetId??''));
  const mapPath=path.join(dir,'src/components/SoundAssets.ts');
  let map=fs.readFileSync(mapPath,'utf8');
  for(const [i,[prop,id,mode,a,b]] of definitions.entries()){
   const index=m.segments.findIndex(s=>s.id===m.id+'-'+id),seg=m.segments[index];assert.ok(seg);
   const keys=id==='S05'?t5.previewFrameMap:id==='S07'?t7.previewFrameMap:undefined;
   assert.ok(Number.isInteger(a)&&Number.isInteger(b),'Fixed excerpt fixture requires actual explicit typing window');
   const localStart=crossing(keys,a,seg.durationInFrames),localEnd=crossing(keys,b,seg.durationInFrames);
   const typing={prop,mode,originFrame:seg.startFrame,localStart,localEnd,...(mode==='offsets'?{offsets:t5.typingOffsets.map(n=>crossing(keys,a+n,seg.durationInFrames)-localStart)}:{})};
   const file=`audio/sfx/editorial-key-${i+1}.wav`;
   fs.copyFileSync(new URL(`../templates/sfx-library/audio/editorial-key-${i+1}.wav`,import.meta.url),path.join(dir,'public',file));
   d.cues.push({id:`fixture-adaptive-${i+1}`,scene:'S'+String(index+1).padStart(2,'0'),action:`Regression fixture ${prop}`,startFrame:seg.startFrame+localStart,impactFrame:seg.startFrame+localStart,endFrame:seg.startFrame+localEnd,status:'ready',file,gainDb:-23,source:{kind:'own',title:'Legacy synthetic regression sample',creator:'MotionGraphic Studio',license:'CC0-1.0',sourceUrl:'https://creativecommons.org/publicdomain/zero/1.0/'},typing});
   if(!map.includes(`'${file}':`))map=map.replace(/};\s*$/,`  '${file}': staticFile('videos/${m.slug}/${file}'),\n};\n`);
  }
  d.cues.sort((a,b)=>a.startFrame-b.startFrame);
  m.soundTrackVariant='text-adaptive-v1';
  writeJson(dir,'motiongraphic-video.json',m);writeJson(dir,'production/sound-cues.json',d);fs.writeFileSync(mapPath,map);
  for(const [src,dst] of [['SoundCueTrack.text-adaptive-v1.tsx','SoundCueTrack.tsx'],['SoundTyping.ts','SoundTyping.ts']])fs.copyFileSync(new URL('../templates/sound-cue-track/'+src,import.meta.url),path.join(dir,'src/components',dst));
  const wire='textProps={{'+d.cues.filter(c=>c.typing).map(c=>`${c.typing.prop}:p.${c.typing.prop}`).join(',')+'}}';
  for(const rel of [m.entry,'src/SegmentVideo.tsx']){const f=path.join(dir,rel),src=fs.readFileSync(f,'utf8');assert.match(src,/<SoundCueTrack enabled=\{p.showSfx\} gain=\{p.sfxGain\}/);fs.writeFileSync(f,src.replace(/(<SoundCueTrack enabled=\{p.showSfx\} gain=\{p.sfxGain\})(?: textProps=\{\{[^}]*\}\})?/,`$1 ${wire}`));}
  return dir;
 }catch(e){fs.rmSync(dir,{recursive:true,force:true});throw e;}
}
const fixture=installed&&liveRules.length===0?adaptiveFixture():null;
if(fixture)after(()=>fs.rmSync(fixture,{recursive:true,force:true}));
const project=fixture??liveProject;
const doc=installed?json(project,'production/sound-cues.json'):null;
const manifest=installed?json(project,'motiongraphic-video.json'):null;
const rules=doc?.cues.filter(c=>c.typing)??[];
test('live printer mix retains real recorded typing or all three adaptive rules; cue windows and WAV identity', {skip:!installed},()=>{
 assert.equal(checkSoundCues(liveProject,{strict:true}).ok,true);
 if(liveRules.length){assert.equal(liveRules.length,3);return;}
 const t3=json(liveProject,'src/config/scene03-timing.json').actions,t5=json(liveProject,'src/config/scene05-timing.json'),t7=json(liveProject,'src/config/scene07-timing.json');
 const windows=[['S03',t3.typingStart,t3.typingEnd,undefined],['S05',t5.actions.type,t5.actions.type+t5.typingOffsets.at(-1),t5.previewFrameMap],['S07',t7.typeStart,t7.typeEnd,t7.previewFrameMap]];
 const clips=liveDoc.cues.filter(c=>/^keyboard-typing-/.test(c.assetId??''));assert.ok(clips.length>=3,'missing recorded typing cues');
 const checked=new Set();
 for(const [id,a,b,keys] of windows){const seg=liveManifest.segments.find(s=>s.id===liveManifest.id+'-'+id);assert.ok(seg);
  const start=seg.startFrame+crossing(keys,a,seg.durationInFrames),end=seg.startFrame+crossing(keys,b,seg.durationInFrames);
  const group=clips.filter(c=>c.startFrame>=seg.startFrame&&c.startFrame<seg.startFrame+seg.durationInFrames).sort((a,b)=>a.startFrame-b.startFrame);assert.ok(group.length,`${id}: missing recorded typing`);
  for(const [i,c] of group.entries()){
   assert.equal(c.status,'ready');assert.equal(c.source.kind,'real-recording');assert.match(c.source.license,/^CC0(?:-1\.0)?$/i);assert.ok(c.startFrame>=start&&c.endFrame<=end,`${c.id}: outside typing window ${start}–${end}`);
   if(i)assert.ok(group[i-1].endFrame<c.startFrame,`${c.id}: duplicate/overlapping typing`);
   const bytes=fs.readFileSync(path.join(liveProject,'public',c.file));assert.equal(hash(bytes),c.assetSha256);assert.equal(Math.ceil(inspectWav(bytes).duration*liveManifest.fps),c.endFrame-c.startFrame+1);checked.add(c.id);
  }
 }
 assert.equal(checked.size,clips.length,'unexpected fixed typing outside the three visual actions');
});
test('adaptive rate uses actual visible character frames; empty text stays silent',()=>{
 const r={prop:'x',mode:'rate',originFrame:606,localStart:84,localEnd:166,startSeconds:3.27,charsPerSecond:9};
 assert.equal(typingFrames(r,'control',30).length,7);assert.deepEqual(typingFrames(r,'',30),[]);
 assert.equal(typingFrames(r,'a',30)[0],708);assert.equal(typingFrames(r,'a'.repeat(100),30).length,20);
});
test('adaptive offsets only sound when visible text grows, not every offset',()=>{
 const r={prop:'x',mode:'offsets',originFrame:100,localStart:5,localEnd:15,offsets:[0,4,8]};
 assert.deepEqual(typingFrames(r,'x',30),[113]);assert.deepEqual(typingFrames(r,'abc',30),[105,109,113]);
 assert.deepEqual(typingFrames(r,'abcdefghijk',30),[105,109,113]);
});
test('adaptive round emits at most one tap per frame and follows final reveal',()=>{
 const r={prop:'x',mode:'round',originFrame:100,localStart:10,localEnd:20};
 assert.equal(visibleCount(r,'abcd',20,30),4);assert.equal(typingFrames(r,'abcd',30).length,4);
 assert.deepEqual(typingFrames(r,'',30),[]);assert.equal(typingFrames(r,'a'.repeat(100),30).length,10);
});
// The legacy visual may map current local frames back to its original motion frames.
// Compare actual reveal frames, not the old local timing constants. A rounded
// inverse keyframe mapping can land one frame before the visual's ceil crossing.
function sourceFrame(keys,frame){
 if(!keys?.length)return frame;
 for(let i=1;i<keys.length;i++){const [a,b]=keys[i-1],[c,d]=keys[i];assert.ok(d>b,'invalid retime map');if(frame<=d)return a+(c-a)*Math.max(0,frame-b)/(d-b);}
 return keys.at(-1)[0];
}
function crossing(keys,target,duration){
 for(let f=0;f<duration;f++)if(sourceFrame(keys,f)>=target)return f;
 assert.fail(`typing source boundary ${target} is unreachable`);
}
function checkRevealFrames(actual,expected,tolerance=0){
 assert.equal(actual.length,expected.length,'typing event count mismatch');
 for(let i=0;i<actual.length;i++)assert.ok(Math.abs(actual[i]-expected[i])<=tolerance,`typing event ${i}: ${actual[i]} vs visual ${expected[i]} (max ${tolerance} frame)`);
}
test('retimed typing reference detects extra, missing and multi-frame drift',()=>{
 const keys=[[0,0],[20,10],[40,25]];
 assert.equal(sourceFrame(keys,10),20);assert.equal(sourceFrame(keys,13),24);
 checkRevealFrames([10,13],[10,14],1);
 assert.throws(()=>checkRevealFrames([10,12],[10,14],1),/max 1 frame/);
 assert.throws(()=>checkRevealFrames([10],[10,14],1),/count mismatch/);
 assert.throws(()=>checkRevealFrames([10,13],[10,14]),/max 0 frame/);
 // Retimed round typing (CTA): verify boundaries and reveal parity independent
 // of whether the production project is installed or later archived.
 const ctaMap=[[0,0],[143,132],[195,191],[224,217]];
 const rule={prop:'ctaComment',mode:'round',originFrame:0,localStart:132,localEnd:191};
 assert.equal(crossing(ctaMap,143,218),132);
 assert.equal(crossing(ctaMap,195,218),191);
 assert.equal(crossing(undefined,143,218),143);
 assert.throws(()=>crossing(ctaMap,225,218),/unreachable/);
 for(const text of ['komentar','x','','1234567890'.repeat(10)]){
   const count=f=>Math.round(text.length*Math.min(1,Math.max(0,(sourceFrame(ctaMap,f)-143)/52)));
   const expected=[];for(let f=0;f<218;f++)if(count(f)>count(f-1))expected.push(f);
   checkRevealFrames(typingFrames(rule,text,30),expected);
 }

});
test('printer rules reproduce current visual formulas and default/edited/empty Props; full vs segment timing', {skip:!installed},t=>{
 // Identify the action by its editable prop, not by mode: S03 and CTA both use round.
 assert.equal(rules.length,3);
 assert.deepEqual(rules.map(c=>c.typing.prop).sort(),['ctaComment','hostAddress','runCommand']);
 const t3=json(project,'src/config/scene03-timing.json').actions;
 const t5=json(project,'src/config/scene05-timing.json'),t7=json(project,'src/config/scene07-timing.json');
 const byProp=Object.fromEntries(rules.map(c=>[c.typing.prop,c]));
 const r3=byProp.runCommand.typing,r5=byProp.hostAddress.typing,r7=byProp.ctaComment.typing;
 // Keep compatibility with the original rate-based S03 and the new direct-command S03.
 const direct=Number.isInteger(t3.typingStart)&&Number.isInteger(t3.typingEnd);
 if(direct){assert.equal(r3.mode,'round');assert.equal(r3.localStart,t3.typingStart);assert.equal(r3.localEnd,t3.typingEnd);}
 else{assert.equal(r3.mode,'rate');assert.equal(r3.startSeconds,3.27);assert.equal(r3.charsPerSecond,9);}
 assert.equal(r5.mode,'offsets');
 if(!t5.previewFrameMap?.length){assert.equal(r5.localStart,t5.actions.type);assert.deepEqual(r5.offsets,t5.typingOffsets);}
 else {assert.equal(r5.offsets.length,t5.typingOffsets.length);}
 let maxRetimeDrift=0;
 assert.equal(r7.mode,'round');
 // CTA may also run on a legacy source-frame map after an approved retime.
 // Bounds are current local frames; the artwork still uses source frames.
 const seg7=manifest.segments.find(s=>s.id===manifest.id+'-S07');assert.ok(seg7);
 assert.equal(r7.localStart,crossing(t7.previewFrameMap,t7.typeStart,seg7.durationInFrames));
 assert.equal(r7.localEnd,crossing(t7.previewFrameMap,t7.typeEnd,seg7.durationInFrames));
 const segmentIds={runCommand:'S03',hostAddress:'S05',ctaComment:'S07'};
 for(const c of rules){const r=c.typing;
   const seg=manifest.segments.find(s=>s.id===manifest.id+'-'+segmentIds[r.prop]);assert.ok(seg,r.prop+': segment missing');
   assert.equal(r.originFrame,seg.startFrame);assert.equal(c.startFrame,seg.startFrame+r.localStart);assert.equal(c.endFrame,seg.startFrame+r.localEnd);
   assert.ok(r.localEnd<seg.durationInFrames);
   for(const text of [manifest.defaultProps[r.prop],'x','', '1234567890'.repeat(10)]){
     // Independent reference: reproduce the corresponding visual source expression.
     const count=f=>r.prop==='runCommand'?(f<r.localStart?0:(direct?text.slice(0,Math.round(text.length*Math.min(1,Math.max(0,(f-t3.typingStart)/(t3.typingEnd-t3.typingStart))))).length:text.slice(0,Math.max(0,Math.floor((f/manifest.fps-3.27)*9))).length)):r.prop==='hostAddress'?text.slice(0,Math.floor(text.length*t5.typingOffsets.filter(n=>sourceFrame(t5.previewFrameMap,f)>=t5.actions.type+n).length/t5.typingOffsets.length)).length:text.slice(0,Math.round(text.length*Math.min(1,Math.max(0,(sourceFrame(t7.previewFrameMap,f)-t7.typeStart)/(t7.typeEnd-t7.typeStart))))).length;
     const expected=[];for(let f=0;f<seg.durationInFrames;f++)if(count(f)>count(f-1))expected.push(f+seg.startFrame);
     const actual=typingFrames(r,text,manifest.fps);
     const tolerance=r.prop==='hostAddress'&&t5.previewFrameMap?.length?1:0;
     checkRevealFrames(actual,expected,tolerance);
     if(tolerance)for(let i=0;i<actual.length;i++)maxRetimeDrift=Math.max(maxRetimeDrift,Math.abs(actual[i]-expected[i]));
     assert.ok(actual.every(f=>f>=c.startFrame&&f<=c.endFrame));
     // Match the canonical track's full and segment frame offsets independently.
     const localActual=actual.map(f=>f-seg.startFrame),localExpected=expected.map(f=>f-seg.startFrame);
     checkRevealFrames(localActual,localExpected,tolerance);
   }
 }
 if(maxRetimeDrift)t.diagnostic(`Legacy retimed hostAddress: ${maxRetimeDrift} frame quantization difference; review sound against actual motion before ACC.`);
});
test('validator accepts opt-in variant and rejects invalid prop, mode, canonical source and long sample',{skip:!installed},()=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'sfx-adaptive-'));try{fs.cpSync(project,d,{recursive:true});assert.equal(checkSoundCues(d,{strict:true}).ok,true);
 const f=path.join(d,'production/sound-cues.json'),original=fs.readFileSync(f,'utf8');
 for(const mut of [c=>c.typing.prop='unknown',c=>c.typing.mode='bad',c=>c.typing.localEnd+=1,c=>c.file='audio/sfx/editorial-paper-hook.wav']){const x=JSON.parse(original);mut(x.cues.find(c=>c.typing));fs.writeFileSync(f,JSON.stringify(x));assert.equal(checkSoundCues(d,{strict:true}).ok,false);}
 fs.writeFileSync(f,original);fs.appendFileSync(path.join(d,'src/components/SoundTyping.ts'),'\n// modified');assert.equal(checkSoundCues(d,{strict:true}).ok,false);
 }finally{fs.rmSync(d,{recursive:true,force:true});}
});

test('adaptive scene review uses canonical frames, gain pattern, no long sample substitutions; selection is read-only and text-bound', {skip:!installed},async()=>{
 const {sceneReview,validateSelection,projectFingerprint}=await import('../tools/sound-review.mjs');
 const {soundApprovalRows}=await import('../tools/sfx-audition-policy.mjs');
 const before=projectFingerprint(project);let seen=0;
 for(const s of manifest.segments){const {model}=sceneReview(project,s.id);for(const c of model.cues.filter(x=>x.typing)){seen++;const original=doc.cues.find(x=>x.id===c.id),opt=c.options.find(o=>o.current),expected=typingFrames(original.typing,manifest.defaultProps[original.typing.prop],manifest.fps);assert.deepEqual(opt.events.map(e=>e.frame),expected);assert.deepEqual(opt.events.map(e=>e.gainOffsetDb),expected.map((_,i)=>[-1,0,-2,1,-1][i%5]));assert.ok(c.options.every(o=>o.playDuration<=1/manifest.fps+1e-9));
 const choices=model.cues.map(x=>{const o=x.options.find(y=>y.current);return {cueId:x.id,assetId:o?.id??null,sha256:o?.sha256??null,gainDb:x.originalGain,approved:x.id===c.id};});const selection={schemaVersion:1,context:model.context,choices,preferences:[]};const r=validateSelection(selection,{dir:project});assert.equal(r.proposals.length,1);assert.deepEqual(r.proposals[0].typing,original.typing);assert.equal(r.proposals[0].assetId,original.assetId??null);assert.equal(soundApprovalRows(project,{soundApprovals:r.soundApprovals}).find(x=>x.id===c.id).status,'ACC SOUND');
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mg-review-typing-'));try{fs.cpSync(project,d,{recursive:true});const f=path.join(d,'motiongraphic-video.json'),m=JSON.parse(fs.readFileSync(f));m.defaultProps[c.typing.prop]='';fs.writeFileSync(f,JSON.stringify(m));assert.equal(soundApprovalRows(d,{soundApprovals:r.soundApprovals}).find(x=>x.id===c.id).status,'STALE / REVIEW');assert.throws(()=>validateSelection(selection,{dir:d}),/STALE/);const empty=sceneReview(d,s.id).model.cues.find(x=>x.id===c.id);assert.deepEqual(empty.options[0].events,[]);}finally{fs.rmSync(d,{recursive:true,force:true});}
 choices.find(x=>x.cueId===c.id).assetId=null;choices.find(x=>x.cueId===c.id).sha256=null;const omit=validateSelection(selection,{dir:project}).proposals[0];assert.equal(omit.status,'omit');assert.equal(omit.typing,undefined);
 }}assert.equal(seen,rules.length);assert.equal(projectFingerprint(project),before);
});
