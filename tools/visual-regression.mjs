import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {resolveSceneId,resolveStateRows} from './approval-identity.mjs';
import {fileSha} from './director-delivery-review.mjs';
import {discoverMediaTool} from './media-executables.mjs';

function tool(t,args,maxBuffer=64*1024*1024){
 const r=spawnSync(t.cmd,[...t.pre,...args],{windowsHide:true,timeout:120000,maxBuffer});
 if(r.status!==0)throw Error(r.error?.message??String(r.stderr).slice(0,600));
 return r.stdout;
}
const protectedStatus=s=>/^(?:selected|dipilih|approved|acc|locked|terkunci)$/i.test(typeof s==='string'?s.trim():'');
const overlaps=(scene,scope)=>scene.startFrame<scope.start+scope.frames&&scene.startFrame+scene.durationInFrames>scope.start;
const inScope=(scene,f)=>f>=scene.startFrame&&f<scene.startFrame+scene.durationInFrames;
/** Only explicit visual status, never narration approvals or arbitrary Markdown prose. */
export function protectedVisualScope(project,manifest,scope){
 if(!project||!manifest)return [];
 const read=name=>{const p=path.join(project,name);return fs.existsSync(p)?fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''):''};
 const stateText=read('PRODUCTION-STATE.json'),state=stateText?JSON.parse(stateText):{};
 if(state.projectId&&state.projectId!==manifest.id)throw Error('Regression protection: production state project mismatch');
 const scenes=(manifest.segments??[]).filter(s=>overlaps(s,scope));
 const {map,warnings}=resolveStateRows(manifest,state.scenes??[]);
 if(warnings.some(x=>/Konflik id\/sceneId|Duplikat state/.test(x)))throw Error('Regression protection: ambiguous scene approvals');
 const protectedIds=new Set(scenes.filter(s=>protectedStatus(state.fullVideoApproval)||protectedStatus(map.get(s.id)?.visualApproval??map.get(s.id)?.status)||s.id===resolveSceneId(manifest,state.referenceSceneId)&&protectedStatus(state.referenceSceneApproval)).map(s=>s.id));
 let sceneCol=-1,approvalCol=-1;
 for(const ln of read('STORYBOARD.md').split(/\r?\n/)){
  if(!/^\s*\|/.test(ln)){sceneCol=approvalCol=-1;continue;}
  const cells=ln.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
  const header=cells.map(x=>x.toLowerCase().replace(/[*_]/g,''));
  const sc=header.findIndex(x=>/^(?:scene|scene id|id scene|adegan)$/.test(x));
  const ac=header.findIndex(x=>/^(?:visual approval|visual status|approval visual|status visual|protection|proteksi)$/.test(x));
  if(sc>=0&&ac>=0){sceneCol=sc;approvalCol=ac;continue;}
  if(sceneCol<0||(!protectedStatus(cells[approvalCol])&&!/^protected$/i.test(cells[approvalCol]??'')))continue;
  const cell=cells[sceneCol]??'',id=resolveSceneId(manifest,cell.match(/^`([^`]+)`/)?.[1]??cell.split(/\s+-\s+/)[0]);
  if(!id)throw Error('Regression protection: unknown storyboard scene '+cell);
  protectedIds.add(id);
 }
 return scenes.filter(s=>protectedIds.has(s.id)).map(s=>({id:s.id,startFrame:s.startFrame,durationInFrames:s.durationInFrames}));
}
const validRect=(r,max=1)=>{const {x,y,w,h}=r??{};return [x,y,w,h].every(Number.isFinite)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=1&&y+h<=1&&w*h<=max};
const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const kinds=new Set(['face','hand','caption','prop','contact','other']);
export function validatePixelPlan(p,scope){
 if(p?.schemaVersion!==1||!p.reason?.trim()||!p.rendererProfile?.trim()||!/^([a-f0-9]{64})$/.test(p.baselineSha256??'')||!Array.isArray(p.checks)||p.checks.length>36||p.checks.length<Math.min(3,scope.frames)||typeof p.protectAudio!=='boolean')throw Error('Regression plan: bind baseline hash, same renderer profile, protected audio decision and 3–36 frames');
 const end=scope.start+scope.frames, seen=new Set();
 for(const f of p.checks){
  if(!Number.isInteger(f.frame)||f.frame<scope.start||f.frame>=end||seen.has(f.frame)||typeof f.protect!=='string'||f.protect.trim().length<8)throw Error('Regression plan: unique global frames inside render scope and concrete protected target');
  seen.add(f.frame);
  if(f.editRect!==undefined&&!validRect(f.editRect,.4))throw Error('editRect is normalized, must stay on canvas and must not exceed 40%');
  if(f.protectedRois!==undefined&&(!Array.isArray(f.protectedRois)||f.protectedRois.length>12||f.protectedRois.some(r=>!validRect(r)||!kinds.has(r.kind)||f.editRect&&intersects(r,f.editRect))))throw Error('Protected ROI needs kind and bounded canvas region outside editRect');
 }
 if(p.checks.filter(f=>f.editRect===undefined).length<Math.min(2,scope.frames)||Math.max(...seen)-Math.min(...seen)<Math.min(scope.frames-1,Math.max(2,Math.floor(scope.frames*.25))))throw Error('Regression needs full-frame controls and meaningful timeline coverage');
 for(const scene of scope.protectedScenes??[])if(!p.checks.some(f=>inScope(scene,f.frame)))throw Error('Missing regression sample for protected scene '+scene.id);
 return p;
}
/** Integral maps give local high-contrast density and coherent mid-tone differences.
 * The codec deadband and minimum support suppress ordinary quantization and isolated speckles. */
export function pixelDelta(a,b,w,h,rect,rois=[]){
 let sum=0,large=0,n=0;
 const stride=w+1,size=stride*(h+1),hits=new Uint32Array(size),signal=new Uint32Array(size),valid=new Uint32Array(size);
 for(let y=0;y<h;y++){
  let rowHits=0,rowSignal=0,rowValid=0;
  for(let x=0;x<w;x++){
   const px=(x+.5)/w,py=(y+.5)/h,active=!rect||px<rect.x||px>=rect.x+rect.w||py<rect.y||py>=rect.y+rect.h;
   const k=(y+1)*stride+x+1;
   if(active){
    const i=(y*w+x)*3,d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
    sum+=Math.max(0,d-4);large+=Number(d>20);n++;
    rowHits+=Number(d>=25);rowSignal+=Math.max(0,d-12);rowValid++;
   }
   hits[k]=hits[k-stride]+rowHits;signal[k]=signal[k-stride]+rowSignal;valid[k]=valid[k-stride]+rowValid;
  }
 }
 const total=(v,x,y,x2,y2)=>v[y2*stride+x2]-v[y2*stride+x]-v[y*stride+x2]+v[y*stride+x];
 const check=(x,y,x2,y2)=>{
  const count=total(valid,x,y,x2,y2);
  if(count<Math.min(25,(x2-x)*(y2-y)))return null;
  const changed=total(hits,x,y,x2,y2),excess=total(signal,x,y,x2,y2);
  const ratio=changed/count,mean=excess/count;
  const score=Math.max(changed>=12?ratio/.18:0,mean/7);
  return {x,y,w:x2-x,h:y2-y,count,changed,ratio,mean,score};
 };
 let worst=null;
 // 10px cell catches a 10x10 edit in the 1080 original even after 2:1 downsample.
 for(const window of [10,20,40])for(let y=0;y<h;y+=Math.max(2,window>>2))for(let x=0;x<w;x+=Math.max(2,window>>2)){
  const x2=Math.min(w,x+window),y2=Math.min(h,y+window);
  if((x2-x)*(y2-y)<window*window*.5)continue;
  const q=check(x,y,x2,y2);if(q&&(!worst||q.score>worst.score))worst=q;
 }
 const protectedRois=rois.map(roi=>{
  const x=Math.floor(roi.x*w),y=Math.floor(roi.y*h),x2=Math.ceil((roi.x+roi.w)*w),y2=Math.ceil((roi.y+roi.h)*h);
  const q=check(x,y,x2,y2);
  return {kind:roi.kind,...(q??{}),pass:Boolean(q&&q.score<=1)};
 });
 const mean=sum/n,changedRatio=large/n;
 return {mean,changedRatio,local:worst,protectedRois,pass:mean<=1.5&&changedRatio<=.006&&(!worst||worst.score<=1)&&protectedRois.every(r=>r.pass)};
}
export function compareProtectedRender(baseline,video,plan,scope){
 validatePixelPlan(plan,scope);
 const baselineSha256=fileSha(baseline),videoSha256=fileSha(video);
 if(baselineSha256!==plan.baselineSha256)throw Error('Regression baseline hash mismatch');
 const ff=discoverMediaTool('ffmpeg'),probe=discoverMediaTool('ffprobe');
 if(!ff.ok||!probe.ok)throw Error('Regression requires FFmpeg and FFprobe');
 const meta=f=>{
  const p=JSON.parse(tool(probe,['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate,nb_read_frames','-of','json',f],1024*1024)).streams?.[0];
  if(!p||Number(p.nb_read_frames)!==scope.frames||!p.width||!p.height)throw Error('Regression render range mismatch');
  return p;
 };
 const a=meta(baseline),b=meta(video);
 if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Regression renders must have matching resolution, FPS, length and global offset');
 const [num,den]=b.avg_frame_rate.split('/').map(Number);
 if(!Number.isFinite(num/den)||(scope.fps&&Math.abs(num/den-scope.fps)>.001))throw Error('Regression render FPS mismatch');
 const w=Math.min(b.width,540),h=Math.max(1,Math.round(b.height*w/b.width)),bytes=w*h*3;
 if(!Number.isSafeInteger(bytes)||bytes*plan.checks.length>60*1024*1024)throw Error('Regression sample buffer too large');
 const checks=[...plan.checks].sort((u,v)=>u.frame-v.frame);
 const expr=checks.map(f=>'eq(n,'+(f.frame-scope.start)+')').join('+');
 const decode=f=>tool(ff,['-v','error','-i',f,'-an','-vf',"select='"+expr+"',scale="+w+':'+h,'-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-']);
 const l=decode(baseline),r=decode(video);
 if(l.length!==bytes*checks.length||r.length!==l.length)throw Error('Regression could not decode requested frames');
 const rows=checks.map((f,i)=>({...f,...pixelDelta(l.subarray(i*bytes,(i+1)*bytes),r.subarray(i*bytes,(i+1)*bytes),w,h,f.editRect,f.protectedRois)}));
 let audio=null;
 if(plan.protectAudio){const pcm=f=>tool(ff,['-v','error','-i',f,'-map','0:a:0','-vn','-ar','16000','-ac','1','-f','s16le','-']);audio=pcm(baseline).equals(pcm(video));}
 return {schemaVersion:2,algorithm:"local-roi-v1",comparisonDimensions:{width:w,height:h},baselineSha256,videoSha256,scope,rendererProfile:plan.rendererProfile,rows,audio,status:rows.every(x=>x.pass)&&audio!==false?'PASS_PROTECTED_SAMPLES':'FAIL_PROTECTED_SAMPLES'};
}

