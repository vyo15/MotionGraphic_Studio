import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,rmdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {discoverMediaTool} from '../tools/media-executables.mjs';
import {fileSha} from '../tools/director-delivery-review.mjs';
import {validatePixelPlan,pixelDelta,compareProtectedRender,protectedVisualScope} from '../tools/visual-regression.mjs';

const scope={start:100,frames:12,fps:12};
const plan=sha=>({schemaVersion:1,reason:'Lembutkan pergelangan tanpa mengubah ruangan',rendererProfile:'Same fixed renderer and preset',baselineSha256:sha,protectAudio:false,checks:[{frame:100,protect:'Keep all background'},{frame:106,protect:'Keep outside wrist',editRect:{x:0,y:0,w:.25,h:.25}},{frame:111,protect:'Keep other objects'}]});
test('Regression plan rejects whole-frame exemptions and early clustered frames',()=>{
 const p=plan('a'.repeat(64));
 assert.equal(validatePixelPlan(p,scope),p);
 const q=structuredClone(p);q.checks[1].editRect={x:0,y:0,w:1,h:1};assert.throws(()=>validatePixelPlan(q,scope),/40%/);
 const r=structuredClone(p);r.checks[1].frame=101;r.checks[2].frame=102;assert.throws(()=>validatePixelPlan(r,scope),/coverage/);
});
test('Same pixels pass, changed protected pixels fail, bounded wrist mask does not hide nearby damage',()=>{
 const a=Buffer.alloc(64*64*3),b=Buffer.from(a);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++)b.fill(255,(y*64+x)*3,(y*64+x+1)*3);
 assert.equal(pixelDelta(a,b,64,64).pass,false);
 assert.equal(pixelDelta(a,b,64,64,{x:0,y:0,w:.25,h:.25}).pass,true);
 b.fill(255,64*32*3,64*37*3);
 assert.equal(pixelDelta(a,b,64,64,{x:0,y:0,w:.25,h:.25}).pass,false);
});
const ff=discoverMediaTool('ffmpeg'),fp=discoverMediaTool('ffprobe');
test('Actual FFmpeg output: approved edit passes, unrelated change and stale baseline fail',{skip:!ff.ok||!fp.ok},()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'mg-pixel-'));
 try{
  const a=path.join(dir,'base.mkv'),b=path.join(dir,'wrist.mkv'),c=path.join(dir,'room.mkv');
  function render(out,filter){const args=['-v','error','-f','lavfi','-i','color=c=black:s=64x64:r=12:d=1',...(filter?['-vf',filter]:[]),'-c:v','ffv1',out];const r=spawnSync(ff.cmd,[...ff.pre,...args],{windowsHide:true});assert.equal(r.status,0,String(r.stderr));}
  render(a);render(b,"drawbox=x=0:y=0:w=16:h=16:color=white:t=fill:enable='eq(n,6)'");
  render(c,"drawbox=x=32:y=32:w=16:h=16:color=white:t=fill:enable='eq(n,6)'");
  const p=plan(fileSha(a));
  assert.equal(compareProtectedRender(a,b,p,scope).status,'PASS_PROTECTED_SAMPLES');
  assert.equal(compareProtectedRender(a,c,p,scope).status,'FAIL_PROTECTED_SAMPLES');
  assert.throws(()=>compareProtectedRender(c,b,p,scope),/hash mismatch/);
 }finally{
  for(const name of ['base.mkv','wrist.mkv','room.mkv'])rmSync(path.join(dir,name),{force:true});rmdirSync(dir);
 }
});

test('Old global averages miss native 10/20/40 px patches; spatial metric catches them at comparison scale',()=>{
 const w=540,h=960,a=Buffer.alloc(w*h*3,108);
 for(const nativeSize of [10,20,40]){
  const side=nativeSize/2,b=Buffer.from(a),ox=153,oy=282;
  for(let y=oy;y<oy+side;y++)for(let x=ox;x<ox+side;x++)b.fill(168,(y*w+x)*3,(y*w+x+1)*3);
  const oldMean=60*side*side/(w*h),oldChanged=side*side/(w*h);
  assert.ok(oldMean<=1.5&&oldChanged<=.006,'old gate really misses '+nativeSize);
  const r=pixelDelta(a,b,w,h);
  assert.equal(r.pass,false,'local gate should detect '+nativeSize);
  assert.ok(r.local.score>1);
  const editRect={x:ox/w,y:oy/h,w:(side+1)/w,h:(side+1)/h};
  assert.equal(pixelDelta(a,b,w,h,editRect).pass,true,'authorized mark is masked');
 }
});
test('Codec-sized small variation and sparse high outliers do not look like coherent edits',()=>{
 const w=540,h=960,a=Buffer.alloc(w*h*3,100),b=Buffer.from(a);
 for(let i=0;i<b.length;i+=3){
  const d=(i*19)%13-6;b[i]=100+d;b[i+1]=100-d;b[i+2]=100+(d>>1);
  if(i%6003===0)b[i]=127;
 }
 assert.equal(pixelDelta(a,b,w,h).pass,true);
 const roi={kind:'caption',x:.1,y:.76,w:.12,h:.08};
 for(let y=753;y<778;y++)for(let x=65;x<90;x++)b.fill(150,(y*w+x)*3,(y*w+x+1)*3);
 const r=pixelDelta(a,b,w,h,undefined,[roi]);assert.equal(r.pass,false);assert.equal(r.protectedRois[0].kind,'caption');
});
test('Official selected/locked visual state and explicit storyboard cells attach protection to render overlap only',()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'mg-protection-'));
 try{
  const manifest={id:'Test',segments:[{id:'Test-S01',startFrame:0,durationInFrames:24},{id:'Test-S02',startFrame:24,durationInFrames:24},{id:'Test-S03',startFrame:48,durationInFrames:24}]};
  writeFileSync(path.join(dir,'PRODUCTION-STATE.json'),JSON.stringify({projectId:'Test',scenes:[{id:'S01',scriptApproval:'approved',visualApproval:'pending'},{id:'S02',visualApproval:'selected'},{id:'S03',visualApproval:'pending'}]}));
  writeFileSync(path.join(dir,'STORYBOARD.md'),'| Scene | Visual Approval |\n|---|---|\n| `Test-S03` - ending | LOCKED |\n');
  assert.deepEqual(protectedVisualScope(dir,manifest,{start:0,frames:24}),[]);
  assert.deepEqual(protectedVisualScope(dir,manifest,{start:26,frames:8}).map(s=>s.id),['Test-S02']);
  assert.deepEqual(protectedVisualScope(dir,manifest,{start:0,frames:72}).map(s=>s.id),['Test-S02','Test-S03']);
  const p=plan('a'.repeat(64));
  const scene={id:'Protected',startFrame:107,durationInFrames:2};
  assert.throws(()=>validatePixelPlan(p,{...scope,protectedScenes:[scene]}),/protected scene Protected/);
  p.checks[1].protectedRois=[{kind:'face',x:.04,y:.04,w:.12,h:.1}];
  assert.throws(()=>validatePixelPlan(p,scope),/outside editRect/);
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('Review Ready CLI blocks missing automatic baseline for protected scope, not for unrelated draft scope',()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'mg-regression-gate-'));
 try{
  const out=path.join(dir,'qa'),src=path.join(dir,'project'),mp4=path.join(dir,'candidate.mp4'),receipt=path.join(dir,'receipt.json');
  mkdirSync(out);mkdirSync(src);
  const manifest={id:'Fixture',width:540,height:960,fps:30,durationInFrames:24,segments:[{id:'S01',startFrame:0,durationInFrames:12},{id:'S02',startFrame:12,durationInFrames:12}]};
  writeFileSync(path.join(src,'motiongraphic-video.json'),JSON.stringify(manifest));
  writeFileSync(path.join(src,'PRODUCTION-STATE.json'),JSON.stringify({projectId:'Fixture',scenes:[{id:'S01',visualApproval:'selected'},{id:'S02',visualApproval:'pending'}]}));
  writeFileSync(mp4,'placeholder for negative gate testing');writeFileSync(receipt,'{}');
  const cli=fileURLToPath(new URL('../tools/qa-render.mjs',import.meta.url));
  const run=(start,end,extra=[])=>{
   writeFileSync(path.join(out,'report.json'),JSON.stringify({frameOffset:start,frames:end-start}));
   return spawnSync(process.execPath,[cli,mp4,'--src',src,'--out',out,'--frame-range',start+':'+end,'--review-ready',receipt,...extra],{windowsHide:true,encoding:'utf8'});
  };
  const selected=run(0,12);
  assert.equal(selected.status,1);assert.match(selected.stderr,/Protected visual scenes require --baseline and --regression-plan: S01/);
  const partial=run(0,12,['--baseline',mp4]);
  assert.equal(partial.status,1);assert.match(partial.stderr,/Supply --src, --baseline and --regression-plan/);
  const self=run(0,12,['--baseline',mp4,'--regression-plan',receipt]);
  assert.equal(self.status,1);assert.match(self.stderr,/not the candidate itself/);
  const draft=run(12,24);
  assert.equal(draft.status,1);assert.doesNotMatch(draft.stderr,/Protected visual scenes require/);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
