import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {discoverMediaTool} from '../tools/media-executables.mjs';
import {fileSha} from '../tools/director-delivery-review.mjs';
import {validatePixelPlan,pixelDelta,compareProtectedRender} from '../tools/visual-regression.mjs';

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
