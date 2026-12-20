import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {qaSelection} from '../tools/studio-check.mjs';
import {staticGatePlan} from '../tools/studio-preflight.mjs';
import {recordOperatorStatus} from '../tools/operator-status.mjs';
import {resolveSpatialProfile} from '../tools/spatial-profiles.mjs';
import {contains} from '../templates/production-toolkit/src/animations/camera.mjs';

test('Active and historical QA partition project checks while keeping technical gates',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-scope-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const create=slug=>{
  const dir=path.join(root,'projects','titipkan-kisah',slug);
  const m={id:slug,slug,productionStage:'draft',channelProfile:'titipkan-kisah'};
  fs.mkdirSync(path.join(dir,'production'),{recursive:true});
  fs.writeFileSync(path.join(dir,'motiongraphic-video.json'),JSON.stringify(m));
  fs.writeFileSync(path.join(dir,'production/spatial-plan.json'),'{}');
  return [dir,m];
 };
 const done=create('published');create('working');
 const plan=scope=>staticGatePlan(root,{full:true,excluded:qaSelection(root,scope)}).gates;
 const spatial=scope=>plan(scope).filter(g=>g.script==='qa-spatial.mjs').map(g=>path.basename(g.args[0])).sort();
 recordOperatorStatus(...done,'UPLOAD');
 assert.deepEqual(spatial('active'),['working']);
 assert.deepEqual(spatial('history'),['published']);
 assert.deepEqual(spatial('all'),['published','working']);
 assert.ok(plan('active').some(g=>g.script==='check-typescript.mjs'));
 assert.throws(()=>qaSelection(root,'unknown'));
 recordOperatorStatus(...done,'BUKA');
 assert.deepEqual(spatial('active'),['published','working']);
 assert.deepEqual(spatial('history'),[]);
 recordOperatorStatus(...done,'SELESAI');
 assert.deepEqual(spatial('history'),['published']);
 fs.writeFileSync(path.join(done[0],'OPERATOR-STATUS.json'),'{}');
 assert.throws(()=>qaSelection(root,'active'));
});
test('Only cinematic phrase subtitles use the taller band. Clipping remains a failure',()=>{
 for(const scale of [1,0.5]){
  const resolve=captionContract=>resolveSpatialProfile({width:1080*scale,height:1920*scale,designContract:'compact-balanced-v1',captionContract});
  const box={x:120*scale,y:1450*scale,w:800*scale,h:110*scale};
  for(const contract of ['cinematic-phrase-preview-v1','cinematic-phrase-v1','cinematic-phrase-preview-v2','cinematic-phrase-v2']){
   const {caption,guide}=resolve(contract);
   assert.deepEqual(caption,box);
   assert.ok(!contains(guide,box));
   assert.ok(!contains(caption,{...box,y:box.y-2}));
   assert.ok(!contains(caption,{...box,h:box.h+2}));
  }
  for(const contract of ['word-caption-v1',undefined]){
   assert.deepEqual(resolve(contract).caption,resolve(contract).guide);
   assert.ok(!contains(resolve(contract).caption,box));
  }
 }
});
