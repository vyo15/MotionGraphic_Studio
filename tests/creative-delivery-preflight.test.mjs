import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {collectCreativeDelivery} from '../tools/creative-delivery-preflight.mjs';
import {discoverMediaTool} from '../tools/media-executables.mjs';

const manifest={fps:30,durationInFrames:240,segments:[{id:'DemoS01',startFrame:0,durationInFrames:240}]};
const claim=kind=>({scenes:[{scene:'DemoS01',shortScene:'S01',reference:'TK-INSERT',proof:{kind,frames:kind==='N/A'?[]:[40,85,110]}}]});
const valid=[
 '### Creative Preflight: S01',
 '- Intent: Anak menunggu jawaban dan mulai ragu.',
 '- Alternatif: Tahan tatapan sebelum ibu menyela.',
 '- Pilihan: Tahan dahulu, baru ungkap wajah ibu.',
 '- Perhatian: Lihat arah mata sebelum cut.',
 '- Kritik: Cek kursi tetap di lokasi sama.',
 '- Benchmark: TK-INSERT | benda memberi informasi | cek keterbacaan pada layar kecil',
 '- Proof pose: CONTACT f40/f85/f110 | grip dibaca pada fase gerak',
].join('\n');
const fixture=fn=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'creative-preflight-'));
 try{
  fs.mkdirSync(path.join(dir,'production'));fs.mkdirSync(path.join(dir,'src','config'),{recursive:true});
  const set=s=>fs.writeFileSync(path.join(dir,'STORYBOARD.md'),s);
  const get=(kind='CONTACT',o={})=>collectCreativeDelivery(dir,dir,manifest,claim(kind),{evidenceDir:dir,strict:true,...o});
  set(valid);return fn({dir,set,get});
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
};
test('bound Creative Preflight needs all five real scoped rows and pairs correction fields',()=>fixture(({set,get})=>{
 const a=get();assert.equal(a.status,'COMPLETE');assert.equal(a.scenes[0].animatic,null);assert.match(a.scenes[0].receiptSha256,/^[a-f0-9]{64}$/);
 set(valid.replace('Anak menunggu jawaban dan mulai ragu.','Wajah ibu menjadi fokus setelah jeda.'));assert.notEqual(a.scenes[0].receiptSha256,get().scenes[0].receiptSha256);
 for(const row of ['Intent','Alternatif','Pilihan','Perhatian','Kritik']){set(valid.split('\n').filter(x=>!x.startsWith('- '+row+':')).join('\n'));assert.throws(()=>get(),new RegExp(row));}
 set(valid+'\n- Koreksi: Ubah jeda kecil sebelum reveal.');assert.throws(()=>get(),/Akar masalah/);
 assert.equal(get('CONTACT',{strict:false}).status,'INCOMPLETE');
}));
test('movement metadata requires planned animatic; no extra evidence for simple hold or legacy',()=>fixture(({dir,set,get})=>{
 assert.equal(get().scenes[0].animatic,null);
 const p=path.join(dir,'production','motion-plan.json');
 fs.writeFileSync(p,JSON.stringify({beats:[{beatIndex:0,motion:'path-motion',pov:{contactMode:'contact'},phases:{action:5,reaction:16}}]}));
 fs.writeFileSync(path.join(dir,'src','config','narration.json'),JSON.stringify({beats:[{startFrame:25,endFrame:116}]}));
 assert.throws(()=>get(),/Animatic required/);
 assert.equal(collectCreativeDelivery(dir,dir,manifest,null),null);
 set(valid+'\n- Animatic: f100/f190 | short.mp4 | periksa wrist dan jeda pada puncak');assert.throws(()=>get(),/planned range does not cover/);
 set(valid+'\n- Animatic: f30/f120 | ../short.mp4 | periksa wrist dan jeda pada puncak');assert.throws(()=>get(),/relative/);
}));
const ffmpeg=discoverMediaTool('ffmpeg'),ffprobe=discoverMediaTool('ffprobe');
test('animatic requires real MP4, exact decoded frames, scoped 3–10s and hash',{skip:!ffmpeg.ok||!ffprobe.ok},()=>fixture(({dir,set,get})=>{
 const file=path.join(dir,'shot.mp4');
 function nativeFixture(n,rate=30,size='180x320',source='testsrc2'){
  const r=spawnSync(ffmpeg.cmd,[...ffmpeg.pre,'-hide_banner','-loglevel','error','-y','-f','lavfi','-i',source+'=s='+size+':r='+rate,'-frames:v',String(n),'-c:v','libx264','-threads','1',file],{encoding:'utf8',timeout:15000});
  assert.equal(r.status,0,r.stderr);
 }
 set(valid+'\n- Animatic: f30/f120 | shot.mp4 | periksa wrist dan jeda pada puncak');
 nativeFixture(90);
 const a=get().scenes[0].animatic;assert.equal(a.frames,90);assert.equal(a.width,180);assert.equal(a.height,320);assert.equal(a.fps,30);assert.match(a.sha256,/^[a-f0-9]{64}$/);
 const bound=get().scenes[0]; nativeFixture(90,30,'180x320','smptebars'); const rerendered=get().scenes[0];
 assert.notEqual(bound.animatic.sha256,rerendered.animatic.sha256);assert.notEqual(bound.receiptSha256,rerendered.receiptSha256);
 nativeFixture(89);assert.throws(()=>get(),/exact decoded range/);
 nativeFixture(90,25);assert.throws(()=>get(),/matching fps/);
 nativeFixture(90,30,'100x100');assert.throws(()=>get(),/dimensions/);
 fs.writeFileSync(file,'not an MP4');assert.throws(()=>get(),/ffprobe failed/);
}));

test('long scene accepts two focused native windows, rejects proof gaps and permits explicit static endpoints',{skip:!ffmpeg.ok||!ffprobe.ok},()=>fixture(({dir,set})=>{
 const long={fps:30,durationInFrames:330,segments:[{id:'DemoS01',startFrame:0,durationInFrames:330}]};
 const c=claim('CONTACT');c.scenes[0].proof.frames=[0,75,250,329];
 const a='\n- Animatic: f0/f120 | early.mp4 | periksa pendekatan tangan dan jeda sebelum kontak';
 const b='\n- Animatic 2: f210/f330 | late.mp4 | periksa lepas tangan sebelum kamera berpindah';
 const clip=(file,src)=>{
  const r=spawnSync(ffmpeg.cmd,[...ffmpeg.pre,'-hide_banner','-loglevel','error','-y','-f','lavfi','-i',src+'=s=180x320:r=30','-frames:v','120','-c:v','libx264','-threads','1',path.join(dir,file)],{encoding:'utf8',timeout:15000});
  assert.equal(r.status,0,r.stderr);
 };
 clip('early.mp4','testsrc2');clip('late.mp4','smptebars');
 const get=()=>collectCreativeDelivery(dir,dir,long,c,{evidenceDir:dir,strict:true});
 set(valid+a+b);
 assert.deepEqual(get().scenes[0].animatics.map(x=>[x.startFrame,x.endFrameExclusive]),[[0,120],[210,330]]);
 set(valid+a);assert.throws(()=>get(),/does not cover every critical risk frame/);
 set(valid+a+'\n- Animatic 2: f120/f240 | gap.mp4 | periksa apakah cut benar benar terlihat'+b.replace('Animatic 2','Animatic 3'));
 assert.throws(()=>get(),/covers no planned risk frames/);
 c.scenes[0].proof.frames=[0,75,100,329];
 set(valid+a+'\n- Risk stills outside animatic: f329 | tangan diam dan sudah bertumpu sesudah aksi');
 assert.deepEqual(get().scenes[0].riskStillsOutside,[329]);assert.equal(get().scenes[0].animatic.frames,120);
 set(valid+a+'\n- Risk stills outside animatic: f100 | tangan diam dan sudah bertumpu sesudah aksi');
 assert.throws(()=>get(),/first\/last endpoints/);
}));
test('strict and diagnostic preflight report all failing scenes and unreadable clips in one run',()=>fixture(({dir,set})=>{
 const both={fps:30,durationInFrames:600,segments:[{id:'DemoS01',startFrame:0,durationInFrames:300},{id:'DemoS02',startFrame:300,durationInFrames:300}]};
 const a=claim('CUT').scenes[0],b={...claim('CONTACT').scenes[0],scene:'DemoS02',shortScene:'S02',proof:{kind:'CONTACT',frames:[305,360,520,570]}};
 const two=valid.replace('S01','S02').replace('f40/f85/f110','f305/f360/f520/f570')+'\n- Animatic: f300/f420 | missing-early.mp4 | periksa tangan masuk sebelum kontak\n- Animatic 2: f490/f600 | missing-late.mp4 | periksa mengangkat dan melepas tangan';
 set(valid.split('\n').filter(s=>!s.startsWith('- Intent:')).join('\n')+'\n'+two);
 const get=strict=>collectCreativeDelivery(dir,dir,both,{scenes:[a,b]},{evidenceDir:dir,strict});
 const result=get(false);assert.equal(result.status,'INCOMPLETE');assert.deepEqual(result.scenes,[]);assert.equal(result.errors.length,2);
 assert.match(result.errors[0],/S01.*Intent/);assert.match(result.errors[1],/S02.*missing-early\.mp4.*missing-late\.mp4/);
 assert.throws(()=>get(true),/2 incomplete scene\(s\):\nS01[^\n]*Intent[^\n]*\nS02[^\n]*missing-early\.mp4[^\n]*missing-late\.mp4/);
}));
test('short scene accepts exact full scene only, never arbitrary short clips in longer scenes',{skip:!ffmpeg.ok||!ffprobe.ok},()=>fixture(({dir,set})=>{
 const short={fps:30,durationInFrames:175,segments:[{id:'DemoS01',startFrame:100,durationInFrames:75}]};
 const a={...claim('CUT').scenes[0],proof:{kind:'CUT',frames:[100,130,174]}};
 const base=valid.replace('CONTACT f40/f85/f110','CUT f100/f130/f174');
 const full=base+'\n- Animatic: f100/f175 | short.mp4 | periksa cut dan reaksi akhir karakter';
 const r=spawnSync(ffmpeg.cmd,[...ffmpeg.pre,'-hide_banner','-loglevel','error','-y','-f','lavfi','-i','testsrc2=s=180x320:r=30','-frames:v','75','-c:v','libx264','-threads','1',path.join(dir,'short.mp4')],{encoding:'utf8',timeout:15000});
 assert.equal(r.status,0,r.stderr);
 const get=(m=short,o={})=>collectCreativeDelivery(dir,dir,m,{scenes:[a]},{evidenceDir:dir,strict:true,...o});
 set(full);const row=get().scenes[0].animatic;assert.deepEqual([row.startFrame,row.endFrameExclusive,row.frames],[100,175,75]);
 assert.throws(()=>get(short,{frameOffset:105,frames:65}),/planned range/);
 set(full.replace('f100/f175','f110/f175'));assert.throws(()=>get(),/planned range/);
 set(full);assert.throws(()=>get({fps:30,durationInFrames:280,segments:[{id:'DemoS01',startFrame:100,durationInFrames:180}]}),/planned range/);
}));
test('new actor contract requires every scene proof or explicit absent; legacy stays compatible',()=>fixture(({dir,set,get})=>{
 const modern={...manifest,characterProofContract:'actor-scoped-v1'},run=(kind='CONTACT')=>collectCreativeDelivery(dir,dir,modern,claim(kind),{evidenceDir:dir,strict:true});
 assert.throws(()=>run(),/Character proof required/);assert.throws(()=>collectCreativeDelivery(dir,dir,modern,null,{strict:true}),/requires scoped storyboard/);
 set(valid+'\n- Character absent: insert paper without visible hand or face');assert.equal(run().scenes[0].characterAbsence,'insert paper without visible hand or face');
 fs.writeFileSync(path.join(dir,'src','Actor.tsx'),'export const Actor=()=>null');
 const row='\n- Character proof: actor | src/Actor.tsx | f40/f85/f110 | moving | round mature jaw and broad shoulders | cuff joins hand and seat supports hip | window lighting shades fabric softly | eye holds still before mouth closes | covered scarf conceals both ears';
 set(valid+row);assert.throws(()=>run(),/Animatic required/);
 set(valid+row.replace('moving','still'));assert.equal(run().scenes[0].characters[0].actor,'actor');
 set(valid+row+'\n- Character absent: no actor or visible hands on screen');assert.throws(()=>run(),/mutually exclusive/);
}));
test('new performance contract rejects missing actor choreography and moving beat without native clip; genuine insert allowed',()=>fixture(({dir,set})=>{
 const modern={...manifest,characterProofContract:'actor-scoped-v1',performanceProofContract:'directed-performance-v1'},c=claim('POSE');c.scenes[0].proof.frames=[40,65,85,110];
 const b=valid.replace('CONTACT f40/f85/f110','POSE f40/f65/f85/f110');
 const get=()=>collectCreativeDelivery(dir,dir,modern,c,{evidenceDir:dir,strict:true});fs.writeFileSync(path.join(dir,'src','Actor.tsx'),'export const Actor=()=>null');
 const proof='\n- Character proof: actor | src/Actor.tsx | f40/f65/f85/f110 | moving | mature jaw and broad shoulder shape | wrist overlaps cuff and seat bears weight | window light across fabric follows room | eyes pause before mouth becomes neutral | covered scarf conceals both ears';
 const beat='\n- Performance beat: dialogue | actor | f40/f65/f85/f110 | provisional | she wants to answer the question | gaze moves before shoulders and hand stop | listener holds still then looks down | narrator viewpoint holds before dropping | doubt is narrator interpretation not actual motive';
 set(b+proof);assert.throws(()=>get(),/Performance beat required/);
 set(b+proof+beat);assert.throws(()=>get(),/Animatic required/);
 set(b+'\n- Character absent: no visible actor in the still letter insert\n- Performance absent: static empty letter insert before next actor');assert.equal(get().scenes[0].performanceAbsence,'static empty letter insert before next actor');
}));
