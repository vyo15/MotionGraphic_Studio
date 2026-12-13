import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const snapshot=()=>{
 const files=['src/Root.tsx','library/catalog.json','library/.studio-generated-state.json'];
 return Object.fromEntries(files.map(f=>{
  const p=path.join(ROOT,f);return [f,fs.existsSync(p)?createHash('sha256').update(fs.readFileSync(p)).digest('hex'):null];
 }));
};
test('sync-state audit is read-only on isolated fixture',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-readonly-'));
 try{
  for(const d of ['tools','projects/sample','library','src'])fs.mkdirSync(path.join(root,d),{recursive:true});
  fs.copyFileSync(path.join(ROOT,'tools/check-sync-state.mjs'),path.join(root,'tools/check-sync-state.mjs'));
  fs.copyFileSync(path.join(ROOT,'tools/project-paths.mjs'),path.join(root,'tools/project-paths.mjs'));
  fs.writeFileSync(path.join(root,'projects/sample/motiongraphic-video.json'),JSON.stringify({id:'SampleVideo',slug:'sample',width:1080,height:1920,fps:30,durationInFrames:30}));
  fs.writeFileSync(path.join(root,'library/catalog.json'),JSON.stringify({videos:[{id:'SampleVideo',slug:'sample',width:1080,height:1920,fps:30,durationInFrames:30}]}));
  fs.writeFileSync(path.join(root,'src/Root.tsx'),'// fixture');
  const before=['projects/sample/motiongraphic-video.json','library/catalog.json','src/Root.tsx'].map(f=>fs.readFileSync(path.join(root,f)));
  const r=spawnSync(process.execPath,[path.join(root,'tools/check-sync-state.mjs')],{cwd:root,encoding:'utf8'});
  assert.equal(r.status,0,r.stderr+r.stdout);
  ['projects/sample/motiongraphic-video.json','library/catalog.json','src/Root.tsx'].forEach((f,i)=>assert.deepEqual(fs.readFileSync(path.join(root,f)),before[i]));
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});
test('studio-check no longer invokes project sync',()=>{
 const code=fs.readFileSync(path.join(ROOT,'tools/studio-check.mjs'),'utf8');
 assert.match(code,/log\.staticChecks\(\{full:true,collect:true\}\)/);
 assert.match(fs.readFileSync(path.join(ROOT,'tools/prepare-studio.mjs'),'utf8'),/runFullStaticAudit\(log\)/);
 const preflight=fs.readFileSync(path.join(ROOT,'tools/studio-preflight.mjs'),'utf8');
 assert.match(preflight,/check-sync-state\.mjs/);
 assert.doesNotMatch(preflight,/sync-projects\.mjs/);
 assert.doesNotMatch(code,/step\('sync-projects\.mjs'\)/);
});
test('real Remotion smoke command requires CLI locally and reports absence as blocker',()=>{
 const script=fs.readFileSync(path.join(ROOT,'tools/smoke-remotion.mjs'),'utf8');
 assert.match(script,/node_modules/);assert.match(script,/compositions/);assert.match(script,/belum membuktikan keseluruhan MP4/i);
});
test('library validator uses project-local original assets, not absent generated mirrors',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-asset-mirror-'));
 try{
  for(const d of ['tools','projects/sample/src','projects/sample/public/audio','library','src'])fs.mkdirSync(path.join(root,d),{recursive:true});
  for(const name of ['validate-library.mjs','file-tree.mjs'])fs.copyFileSync(path.join(ROOT,'tools',name),path.join(root,'tools',name));
  fs.writeFileSync(path.join(root,'projects/sample/src/Video.tsx'),"const asset=staticFile('videos/sample/audio/test.wav');");
  fs.writeFileSync(path.join(root,'projects/sample/public/audio/test.wav'),'example audio');
  fs.writeFileSync(path.join(root,'library/catalog.json'),JSON.stringify({videos:[{id:'SampleVideo',slug:'sample',source:'projects/sample/src/Video.tsx',projectDir:'projects/sample',segments:[]}]}));
  fs.writeFileSync(path.join(root,'src/Root.tsx'),'<Composition id="SampleVideo" />');
  const run=()=>spawnSync(process.execPath,[path.join(root,'tools/validate-library.mjs')],{cwd:root,encoding:'utf8'});
  let r=run();assert.equal(r.status,0,r.stderr+r.stdout);assert.match(r.stderr,/MIRROR BELUM SYNC/);
  fs.rmSync(path.join(root,'projects/sample/public/audio/test.wav'));
  r=run();assert.notEqual(r.status,0);assert.match(r.stderr,/Aset sumber hilang/);
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});

test('sync-state detects retiming with unchanged total, Props drift and invalid narration before handoff',async t=>{
 const {inspectSyncState}=await import('../tools/check-sync-state.mjs');
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-registration-parity-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const put=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s))};
 const m={id:'Demo',slug:'demo',width:1080,height:1920,fps:30,durationInFrames:60,defaultProps:{title:'original'},segments:[{id:'A',title:'A',startFrame:0,durationInFrames:30},{id:'B',title:'B',startFrame:30,durationInFrames:30}]};
 const narr={schemaVersion:1,beats:[{scene:'A',text:'one',startFrame:0,endFrame:60}]};
 const p='projects/demo/motiongraphic-video.json',n='projects/demo/src/config/narration.json';
 put(p,m);put(n,narr);put('src/Root.tsx','// fixture');put('library/catalog.json',{videos:[{...m,voiceGuideCompositionId:'DemoVOGuide'}]});
 assert.equal((await inspectSyncState(root)).ok,true);
 put(p,{...m,segments:[{...m.segments[0],durationInFrames:20},{...m.segments[1],startFrame:20,durationInFrames:40}]});assert.ok((await inspectSyncState(root)).issues.some(x=>x.includes('(segments)')));
 put(p,{...m,defaultProps:{title:'edited'}});assert.ok((await inspectSyncState(root)).issues.some(x=>x.includes('(defaultProps)')));
 put(p,m);put(n,{...narr,beats:[{...narr.beats[0],endFrame:59}]});assert.ok((await inspectSyncState(root)).issues.some(x=>x.includes('menutup semua frame')));
 put(n,narr);put('library/.studio-generated-state.json',{rootText:'// synced'});assert.ok((await inspectSyncState(root)).issues.some(x=>x.includes('Root berubah')));
});

test('sync-state detects stale generated Root segment duration and guide text even with matching state bytes',async t=>{
 const {inspectSyncState}=await import('../tools/check-sync-state.mjs');
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-root-parity-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const put=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s))};
 const m={id:'Demo',slug:'demo',width:1080,height:1920,fps:30,durationInFrames:60,defaultProps:{title:'original'},segments:[{id:'DemoA',title:'A',startFrame:0,durationInFrames:30},{id:'DemoB',title:'B',startFrame:30,durationInFrames:30}]};
 const beats=[{scene:'A',text:'one',startFrame:0,endFrame:60}];
 put('projects/demo/motiongraphic-video.json',m);put('projects/demo/src/config/narration.json',{schemaVersion:1,beats});put('library/catalog.json',{videos:[{...m,voiceGuideCompositionId:'DemoVOGuide'}]});
 const compose=(id,frames,props)=>`<Composition id="${id}" width={1080} height={1920} fps={30} durationInFrames={${frames}} defaultProps={${JSON.stringify(props)}} />`;
 const source=({wrongFrames=false,wrongGuide=false}={})=>`< >${compose(m.id,60,m.defaultProps)}${compose('DemoA',wrongFrames?29:30,m.defaultProps)}${compose('DemoB',30,m.defaultProps)}${compose('DemoVOGuide',60,{...m.defaultProps,voiceGuide:{status:'draft',beats:wrongGuide?[{...beats[0],text:'old text'}]:beats}})}</ >`.replace('< >','<>').replace('</ >','</>');
 const install=s=>{put('src/Root.tsx',s);put('library/.studio-generated-state.json',{version:2,rootText:s});};
 install(source());assert.equal((await inspectSyncState(root)).ok,true);
 install(source({wrongFrames:true}));assert.ok((await inspectSyncState(root)).issues.some(x=>x.includes('Root metadata belum sinkron: DemoA')));
 install(source({wrongGuide:true}));assert.ok((await inspectSyncState(root)).issues.some(x=>x.includes('Root VO Guide belum sinkron: demo')));
});
