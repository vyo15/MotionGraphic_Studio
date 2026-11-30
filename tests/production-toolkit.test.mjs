import test from 'node:test';import assert from 'node:assert/strict';
import {fitCamera,cameraAt,projectRect,cameraTransform} from '../templates/production-toolkit/src/animations/camera.mjs';
import {inspectSpatial} from '../tools/qa-spatial.mjs';import {proposeAlignment} from '../tools/vo-align.mjs';import {fingerprint} from '../tools/qa-motion-plan.mjs';import {resolveSceneId,resolveStateRows} from '../tools/approval-identity.mjs';import {classifyStaticRuns} from '../tools/planned-holds.mjs';
const m={width:1080,height:1920,fps:30,durationInFrames:60},n={beats:[{scene:'S01',text:'Lihat folder.',startFrame:0,endFrame:30},{scene:'S02',text:'',startFrame:30,endFrame:60}]};
const r=(x,y,w,h)=>({x,y,w,h});const keys=(a,b)=>[{frame:0,value:a},{frame:59,value:b,ease:'linear'}];
const spatial=()=>({schemaVersion:1,narrationHash:fingerprint(n.beats),safeRect:r(50,250,980,1320),worlds:[],tracks:[{id:'A',space:'screen',protected:true,start:0,end:60,keys:keys(r(100,400,100,100),r(700,400,100,100))},{id:'B',space:'screen',protected:true,start:0,end:60,keys:keys(r(700,400,100,100),r(100,400,100,100))}],allowedOverlaps:[]});
test('camera fits original aspect ratio and maps target exactly',()=>{const v=r(60,300,960,900),t=r(0,0,640,360),p=fitCamera(t,v);assert.equal(p.zoom,1.5);assert.deepEqual(projectRect(t,p,v),r(60,480,960,540));const tr=cameraTransform(p,v);assert.equal(tr.x,0);assert.equal(tr.y,180);});
test('camera samples the same global frame for full/segment, endpoints clamp',()=>{const a={cx:0,cy:0,zoom:1},b={cx:100,cy:40,zoom:2},k=[{frame:10,value:a},{frame:30,value:b,ease:'smooth'}];assert.deepEqual(cameraAt(k,0),a);assert.deepEqual(cameraAt(k,20),{cx:50,cy:20,zoom:1.5});assert.deepEqual(cameraAt(k,10+10),cameraAt(k,20));assert.deepEqual(cameraAt(k,45),b);assert.throws(()=>cameraAt([{frame:0,value:{...a,zoom:0}}],0));});
test('spatial detects midpoint collision missed by endpoints',()=>{const p=spatial(),q=inspectSpatial(m,n,p);assert.equal(q.checkedFrames,60);assert.equal(q.ok,false);assert.match(q.issues[0].issue,/OVERLAP/);assert.ok(q.issues[0].first>0&&q.issues[0].last<59);});
test('spatial allows documented intentional overlap and rejects stale hash/crop',()=>{const p=spatial();p.allowedOverlaps=[{a:'A',b:'B',reason:'Intentional illustrated UI'}];assert.equal(inspectSpatial(m,n,p).ok,true);p.tracks[0].keys[1].value.x=1000;assert.match(inspectSpatial(m,n,p).issues[0].issue,/CLIP/);p.narrationHash='bad';assert.equal(inspectSpatial(m,n,p).checkedFrames,0);});
test('camera-space clip is checked each frame',()=>{const p=spatial();p.tracks=[{id:'A',space:'world',worldId:'w',protected:true,start:0,end:60,keys:keys(r(100,100,80,60),r(100,100,80,60))}];p.worlds=[{id:'w',viewport:r(60,300,960,900),keys:keys({cx:140,cy:130,zoom:1},{cx:1000,cy:130,zoom:2})}];assert.match(inspectSpatial(m,n,p).issues[0].issue,/CLIP/);});
test('alignment produces read-only proposal and preserves silent beat',()=>{const input={schemaVersion:1,narrationHash:fingerprint(n.beats),audioDurationMs:1000,phrases:[{beatIndex:0,text:'Lihat folder',startMs:100,endMs:900}]};const before=JSON.stringify(n);const out=proposeAlignment(m,n,input);assert.equal(out.beats[0].speechStart,3);assert.equal(out.beats[0].speechEnd,27);assert.equal(out.beats[1].silent,true);assert.equal(JSON.stringify(n),before);input.phrases[0].text='wrong';assert.throws(()=>proposeAlignment(m,n,input),/differs/);});
test('approval resolves explicit alias only and rejects ambiguous rows',()=>{const x={id:'Demo',segments:[{id:'Demo-S01',startFrame:0,durationInFrames:30},{id:'Demo-S02',startFrame:30,durationInFrames:30}]};assert.equal(resolveSceneId(x,'S01'),'Demo-S01');assert.equal(resolveSceneId(x,'Other-S01'),null);assert.equal(resolveStateRows(x,[{id:'S01',status:'approved'},{id:'Demo-S01',status:'draft'}]).map.size,0);});
test('planned static holds do not hide unplanned frozen frames',()=>{const d=[0,0,0,0,0,0,0,0];const q=classifyStaticRuns(d,.15,[{start:3,end:6}]);assert.equal(q.planned,2);assert.equal(q.unplanned,5);assert.deepEqual(q.runs,[{from:1,len:3},{from:6,len:2}]);});
test('automatic exact word-to-beat alignment rejects transcript drift',()=>{const input={schemaVersion:1,narrationHash:fingerprint(n.beats),audioDurationMs:1000,words:[{text:'Lihat',startMs:100,endMs:400},{text:'folder.',startMs:400,endMs:900}]};const result=proposeAlignment(m,n,input);assert.equal(result.beats[0].cues.length,2);assert.equal(result.beats[0].speechEnd,27);input.words[1].text='file';assert.throws(()=>proposeAlignment(m,n,input),/mismatch/);});

test('new project gate accepts complete starter-derived review and rejects geometry or narration drift',async()=>{
 const fs=await import('node:fs'),os=await import('node:os'),path=await import('node:path');const {validateAddon}=await import('../tools/validate-addon.mjs');
 const root=path.resolve('.'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-prod-'));
 try{
  const d=path.join(tmp,'contoh-video-reels');fs.cpSync(path.join(root,'templates/addon-starter'),d,{recursive:true});
  const read=f=>JSON.parse(fs.readFileSync(path.join(d,f),'utf8'));const write=(f,v)=>fs.writeFileSync(path.join(d,f),JSON.stringify(v));
  const mf='motiongraphic-video.json',manifest=read(mf);manifest.productionStage='review';write(mf,manifest);
  const missingFont=validateAddon(d,{root,strict:true,production:true});assert.equal(missingFont.ok,false);assert.match(missingFont.errors.join(' '),/Font lokal belum tersedia/);
  // Missing caption is allowed; missing design is not. Provision exact official fonts, not a bypass.
  delete manifest.designContract;delete manifest.captionContract;write(mf,manifest);
  assert.match(validateAddon(d,{root,production:true}).errors.join(' '),/designContract compact-balanced-v1 wajib/);
  manifest.designContract='compact-balanced-v1';write(mf,manifest);
  const {provisionProjectFonts}=await import('../tools/font-library.mjs');assert.equal(provisionProjectFonts(root,d),true);
  const good=validateAddon(d,{root,strict:true,production:true});assert.equal(good.ok,true,good.errors.join('\n'));
  const sf='production/spatial-plan.json',sp=read(sf);sp.tracks[0].keys[0].value.x=2000;write(sf,sp);
  const bad=validateAddon(d,{root,sourceCheck:false});assert.equal(bad.ok,false);assert.match(bad.errors.join(' '),/CLIP/);
  sp.tracks[0].keys[0].value.x=120;write(sf,sp);const nf='src/config/narration.json',narr=read(nf);narr.beats[0].text+=' drift';write(nf,narr);assert.match(validateAddon(d,{root}).errors.join(' '),/narrationHash/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
test('measured spatial trace detects missing/colliding layers and distinguishes sampled coverage',async()=>{
 const {inspectSpatialTrace}=await import('../tools/qa-spatial-trace.mjs');const p=spatial();const trace={schemaVersion:1,narrationHash:fingerprint(n.beats),width:1080,height:1920,fps:30,source:'test fixture',frames:[{frame:30,rects:[{id:'A',...r(300,400,100,100)},{id:'B',...r(320,400,100,100)}]}]};
 const result=inspectSpatialTrace(m,n,p,trace);assert.equal(result.ok,false);assert.equal(result.coverage,'sampled-only');assert.match(result.issues[0].issue,/OVERLAP/);trace.frames[0].rects.pop();assert.match(inspectSpatialTrace(m,n,p,trace).issues[0].issue,/MISSING/);
 trace.frames=Array.from({length:60},(_,frame)=>({frame,rects:[{id:'A',...r(100,400,100,100)},{id:'B',...r(700,400,100,100)}]}));assert.equal(inspectSpatialTrace(m,n,p,trace).coverage,'all-frames');assert.equal(inspectSpatialTrace(m,n,p,trace).ok,true);
});
