import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {scoreCreativePairs} from '../tools/creative-pair-score.mjs';
import {discoverMediaTool} from '../tools/media-executables.mjs';
const ff=discoverMediaTool('ffmpeg'),probe=discoverMediaTool('ffprobe');
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
test('schema v1 and empty pair are not verified evidence',()=>{
 assert.throws(()=>scoreCreativePairs({schemaVersion:1,pairs:[{}]}),/schemaVersion 2/);
 assert.throws(()=>scoreCreativePairs({schemaVersion:2,mode:'blind-comparison',pairs:[]}));
});
test('real MP4 pair: positive, out-of-bounds, fake hash, mismatched samples, nonblind separation',{skip:!ff.ok||!probe.ok},t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-pair-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 for(const [file,color] of [['a.mp4','red'],['b.mp4','blue']]){
  const r=spawnSync(ff.cmd,[...ff.pre,'-v','error','-f','lavfi','-i','color=c='+color+':s=64x64:r=30','-frames:v','18','-c:v','mpeg4',path.join(root,file)],{encoding:'utf8',windowsHide:true});
  assert.equal(r.status,0,r.stderr);
 }
 const record=f=>({videoPath:f,videoSha256:digest(path.join(root,f)),frameCount:18,firstPreviewPass:false,revisionRounds:2,reviewedFrames:[0,5,17],reviewNotes:'Reviewed first middle and last frame of the clip.',findings:[]});
 const a=record('a.mp4'),b=record('b.mp4');a.findings=[{type:'depth',frame:5,observed:'Foreground sleeve blends into the background plane.'}];b.firstPreviewPass=true;b.revisionRounds=0;
 const report={schemaVersion:2,mode:'blind-comparison',pairs:[{caseId:'case',brief:'Matched scope and identical timeline',after:'B',reviewerBlinded:true,a,b}]};
 const score=r=>scoreCreativePairs(r,{baseDir:root});
 assert.equal(score(report).before.findings.depth,1);
 assert.equal(score(report).after.firstPreviewRate,1);
 let bad=structuredClone(report);bad.pairs[0].a.findings[0].frame=999999999;assert.throws(()=>score(bad),/actual reviewed frame/);
 bad=structuredClone(report);bad.pairs[0].a.videoSha256='a'.repeat(64);assert.throws(()=>score(bad),/hash/);
 bad=structuredClone(report);bad.pairs[0].a.videoPath='missing.mp4';assert.throws(()=>score(bad));
 bad=structuredClone(report);bad.pairs[0].a.reviewedFrames=[0,5,18];assert.throws(()=>score(bad),/outside actual/);
 bad=structuredClone(report);bad.pairs[0].b.reviewedFrames=[0,6,17];assert.throws(()=>score(bad),/matched frame samples/);
 bad=structuredClone(report);bad.mode='revision-diagnostic';bad.pairs[0].reviewerBlinded=false;assert.throws(()=>score(bad),/cannot claim/);
 for(const r of [bad.pairs[0].a,bad.pairs[0].b]){r.firstPreviewPass=null;r.revisionRounds=null;}
 assert.equal(score(bad).after.firstPreviewRate,undefined);
 assert.equal(score(bad).mode,'revision-diagnostic');
});
