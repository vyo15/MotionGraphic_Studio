import {spawnSync} from 'node:child_process';
import {fileSha} from './director-delivery-review.mjs';
import {discoverMediaTool} from './media-executables.mjs';

function tool(t,args,maxBuffer=64*1024*1024){
 const r=spawnSync(t.cmd,[...t.pre,...args],{windowsHide:true,timeout:120000,maxBuffer});
 if(r.status!==0)throw Error(r.error?.message??String(r.stderr).slice(0,600));
 return r.stdout;
}
export function validatePixelPlan(p,scope){
 if(p?.schemaVersion!==1||!p.reason?.trim()||!p.rendererProfile?.trim()||!/^([a-f0-9]{64})$/.test(p.baselineSha256??'')||!Array.isArray(p.checks)||p.checks.length>36||p.checks.length<3||typeof p.protectAudio!=='boolean')throw Error('Regression plan: bind baseline hash, same renderer profile, protected audio decision and 3–36 frames');
 const end=scope.start+scope.frames, seen=new Set();
 for(const f of p.checks){
  if(!Number.isInteger(f.frame)||f.frame<scope.start||f.frame>=end||seen.has(f.frame)||typeof f.protect!=='string'||f.protect.trim().length<8)throw Error('Regression plan: unique global frames inside render scope and concrete protected target');
  seen.add(f.frame);
  if(f.editRect!==undefined){
   const {x,y,w,h}=f.editRect??{};
   if(![x,y,w,h].every(Number.isFinite)||x<0||y<0||w<=0||h<=0||x+w>1||y+h>1||w*h>.4)throw Error('editRect is normalized, must stay on canvas and must not exceed 40%');
  }
 }
 if(p.checks.filter(f=>f.editRect===undefined).length<2||Math.max(...seen)-Math.min(...seen)<Math.min(scope.frames-1,Math.max(2,Math.floor(scope.frames*.25))))throw Error('Regression needs at least two full-frame controls and meaningful timeline coverage');
 return p;
}
export function pixelDelta(a,b,w,h,rect){
 let sum=0,large=0,n=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const px=(x+.5)/w,py=(y+.5)/h;
  if(rect&&px>=rect.x&&px<rect.x+rect.w&&py>=rect.y&&py<rect.y+rect.h)continue;
  const i=(y*w+x)*3;
  const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
  sum+=d;large+=Number(d>20);n++;
 }
 const mean=sum/n,changedRatio=large/n;
 return {mean,changedRatio,pass:mean<=1.5&&changedRatio<=.006};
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
 const rows=checks.map((f,i)=>({...f,...pixelDelta(l.subarray(i*bytes,(i+1)*bytes),r.subarray(i*bytes,(i+1)*bytes),w,h,f.editRect)}));
 let audio=null;
 if(plan.protectAudio){const pcm=f=>tool(ff,['-v','error','-i',f,'-map','0:a:0','-vn','-ar','16000','-ac','1','-f','s16le','-']);audio=pcm(baseline).equals(pcm(video));}
 return {schemaVersion:1,baselineSha256,videoSha256,scope,rendererProfile:plan.rendererProfile,rows,audio,status:rows.every(x=>x.pass)&&audio!==false?'PASS_PROTECTED_SAMPLES':'FAIL_PROTECTED_SAMPLES'};
}

