import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {copyFixtureTools} from './fixture-tools.mjs';
import {inspectSyncState} from '../tools/check-sync-state.mjs';
import {assetTreesMatch,stageAssetTree} from '../tools/file-tree.mjs';
import {registrySignature} from '../tools/auto-sync-watch.mjs';
const MASTER=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const generated=['src/Root.tsx','library/catalog.json','library/.studio-generated-state.json','projects/smart-demo/production/SCENE-VO-ACC-BOARD.md'];
const snapshot=(root,files=generated)=>Object.fromEntries(files.map(f=>[f,fs.existsSync(path.join(root,f))?hash(path.join(root,f)):null]));
const initialRoot="import React from 'react';\nimport {Folder} from 'remotion';\n/** Initial empty registry. npm run sync generates the actual Root. */\nexport const Root: React.FC = () => <Folder name=\"Videos\">{null}</Folder>;\n";
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-smart-sync-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 copyFixtureTools(MASTER,root);
 fs.cpSync(path.join(MASTER,'templates/production-toolkit'),path.join(root,'templates/production-toolkit'),{recursive:true});
 const modules=path.dirname(path.dirname(createRequire(import.meta.url).resolve('typescript/package.json')));
 fs.symlinkSync(modules,path.join(root,'node_modules'),process.platform==='win32'?'junction':'dir');
 const p='projects/smart-demo',put=(f,value)=>{const dest=path.join(root,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,typeof value==='string'?value:JSON.stringify(value,null,2)+'\n');};
 const manifest={id:'SmartDemo',slug:'smart-demo',title:'Smart Demo',entry:'src/Video.tsx',exportName:'Video',width:1080,height:1920,fps:30,durationInFrames:60,defaultProps:{title:'original'},segments:[{id:'SmartDemoA',title:'A',startFrame:0,durationInFrames:30},{id:'SmartDemoB',title:'B',startFrame:30,durationInFrames:30}]};
 const narration={schemaVersion:1,status:'draft',beats:[{scene:'A',text:'A',startFrame:0,endFrame:30},{scene:'B',text:'B',startFrame:30,endFrame:60}]};
 const mf=p+'/motiongraphic-video.json',nf=p+'/src/config/narration.json',state=p+'/PRODUCTION-STATE.json';
 put('package.json',{dependencies:{}});put('library/catalog.json',{schemaVersion:1,videos:[]});put('src/Root.tsx',initialRoot);
 put(mf,manifest);put(nf,narration);put(p+'/src/Video.tsx','export const Video=()=>null;\n');
 put(p+'/public/a.wav','abcd');put(p+'/public/b.wav','keep');put(p+'/public/remove.wav','remove');
 const run=(args=[])=>spawnSync(process.execPath,[path.join(root,'tools/sync-projects.mjs'),...args],{cwd:root,encoding:'utf8',timeout:30000,env:{...process.env,NODE_PATH:modules}});
 const ok=r=>assert.equal(r.status,0,r.stdout+'\n'+r.stderr);
 ok(run());
 const authored=()=>{const files=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())walk(f);else if(e.isFile()&&e.name!=='SCENE-VO-ACC-BOARD.md')files.push(path.relative(root,f));}}walk(path.join(root,p));return snapshot(root,files);};
 const retime=()=>{const m=structuredClone(manifest),n=structuredClone(narration);m.durationInFrames=90;m.segments[1].durationInFrames=60;n.beats[1].endFrame=90;put(mf,m);put(nf,n);};
 return {root,p,put,run,ok,authored,retime,mf,nf,state,manifest,narration};
}
test('generated-only sync repairs stale duration/segments/guide, updates mirror incrementally, preserves source and no-op mtimes',async t=>{
 const f=fixture(t),{root,p,put,run,ok,retime,authored}=f;retime();
 const oldMirror=path.join(root,'public/videos/smart-demo');const unchanged=fs.statSync(path.join(oldMirror,'b.wav'));const a=path.join(root,p,'public/a.wav'),beforeStat=fs.statSync(a);
 put(p+'/public/a.wav','abce');fs.utimesSync(a,beforeStat.atime,beforeStat.mtime);fs.rmSync(path.join(root,p,'public/remove.wav'));put(p+'/public/add.wav','new');
 const before=authored();const stale=await inspectSyncState(root);assert.equal(stale.classification,'REGISTRY_STALE');assert.ok(stale.issues.length>=3);
 const r=run(['--generated-only']);ok(r);assert.match(r.stdout,/UPDATED/);assert.deepEqual(authored(),before);assert.equal((await inspectSyncState(root)).ok,true);
 assert.equal(JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'))).videos[0].durationInFrames,90);
 assert.ok(assetTreesMatch(path.join(root,p,'public'),oldMirror));assert.ok(!fs.existsSync(path.join(oldMirror,'remove.wav')));assert.notEqual(fs.statSync(path.join(oldMirror,'a.wav')).ino,fs.statSync(a).ino);
 if(/1 reused, 2 copied/.test(r.stdout))assert.equal(fs.statSync(path.join(oldMirror,'b.wav')).ino,unchanged.ino);else assert.match(r.stdout,/0 reused, 3 copied/); // platform hardlink fallback
 const mtimes=generated.map(x=>fs.statSync(path.join(root,x),{bigint:true}).mtimeNs);const noOp=run(['--generated-only']);ok(noOp);assert.match(noOp.stdout,/UP TO DATE/);assert.deepEqual(generated.map(x=>fs.statSync(path.join(root,x),{bigint:true}).mtimeNs),mtimes);assert.deepEqual(authored(),before);
});
test('generated-only sync refuses pending Save Props, missing narration and invalid timing without changing authored or derived bytes',async t=>{
 const f=fixture(t),{root,put,run,authored,nf,narration}=f;const rootFile=path.join(root,'src/Root.tsx'),original=fs.readFileSync(rootFile,'utf8');
 put('src/Root.tsx',original.replace('"original"','"pending edit"'));let b=snapshot(root),a=authored();let r=run(['--generated-only']);assert.notEqual(r.status,0);assert.match(r.stderr,/Save Props/);assert.deepEqual(snapshot(root),b);assert.deepEqual(authored(),a);assert.equal((await inspectSyncState(root)).classification,'REGISTRY_BLOCKED');
 put('src/Root.tsx',original);fs.rmSync(path.join(root,nf));b=snapshot(root);a=authored();r=run(['--generated-only']);assert.notEqual(r.status,0);assert.match(r.stderr,/narration/i);assert.deepEqual(snapshot(root),b);assert.deepEqual(authored(),a);
 put(nf,{...narration,beats:[{...narration.beats[0],endFrame:61}]});b=snapshot(root);a=authored();r=run(['--generated-only']);assert.notEqual(r.status,0);assert.match(r.stderr,/narration/i);assert.deepEqual(snapshot(root),b);assert.deepEqual(authored(),a);
});
test('generated-only rollback restores registry/state/board/mirror after a late board failure without undoing the requested source revision',t=>{
 const f=fixture(t),{root,p,put,run,retime,authored}=f;retime();put(p+'/public/a.wav','changed');const prior=snapshot(root),before=authored(),mirror=path.join(root,'public/videos/smart-demo/a.wav'),old=hash(mirror);
 // Fault injection in the disposable fixture only; actual production board is tested elsewhere.
 put('tools/scene-approval-board.mjs',"export const BOARD='SCENE-VO-ACC-BOARD.md';export function analyze(){throw Error('injected board failure');}export function markdown(){return '';}\n");
 const r=run(['--generated-only']);assert.notEqual(r.status,0);assert.match(r.stderr,/injected board failure/);assert.deepEqual(snapshot(root),prior);assert.deepEqual(authored(),before);assert.equal(hash(mirror),old);
 assert.ok(!fs.readdirSync(path.dirname(path.dirname(mirror))).some(n=>n.startsWith('.stage-')||n.startsWith('.backup-')));
});
test('rollback does not overwrite an external Root edit detected during generated transaction',t=>{
 const f=fixture(t),{root,put,run,retime,authored}=f;retime();const before=authored(),prior=snapshot(root);const rootFile=path.join(root,'src/Root.tsx');
 put('tools/scene-approval-board.mjs',`import fs from 'node:fs';export const BOARD='SCENE-VO-ACC-BOARD.md';export function analyze(){fs.writeFileSync(${JSON.stringify(rootFile)},'EXTERNAL EDIT');throw Error('late failure');}export function markdown(){return '';}`);
 const r=run(['--generated-only']);assert.notEqual(r.status,0);assert.match(r.stderr,/ROLLBACK CONFLICT/);assert.equal(fs.readFileSync(rootFile,'utf8'),'EXTERNAL EDIT');assert.deepEqual(snapshot(root,generated.slice(1)),Object.fromEntries(Object.entries(prior).slice(1)));assert.deepEqual(authored(),before);
});
test('asset stage never removes pre-existing unrelated staging folder on collision',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-stage-collision-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));for(const d of ['source','mirror','stage'])fs.mkdirSync(path.join(root,d));fs.writeFileSync(path.join(root,'source/a'),'new');fs.writeFileSync(path.join(root,'stage/keep'),'keep');assert.throws(()=>stageAssetTree(path.join(root,'source'),path.join(root,'mirror'),path.join(root,'stage')),/EEXIST/);assert.equal(fs.readFileSync(path.join(root,'stage/keep'),'utf8'),'keep');
});
test('watcher signature notices cue and caption receipt changes but not generated board or ordinary HMR',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-smart-watch-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));const dir=path.join(root,'projects/demo');for(const d of ['production','src'])fs.mkdirSync(path.join(dir,d),{recursive:true});fs.writeFileSync(path.join(dir,'motiongraphic-video.json'),'{}');let sig=registrySignature(root);
 fs.writeFileSync(path.join(dir,'production/SCENE-VO-ACC-BOARD.md'),'generated');fs.writeFileSync(path.join(dir,'src/Scene.tsx'),'HMR');assert.equal(registrySignature(root),sig);
 fs.writeFileSync(path.join(dir,'production/sound-cues.json'),'{}');assert.notEqual(registrySignature(root),sig);sig=registrySignature(root);fs.writeFileSync(path.join(dir,'production/caption-approval.json'),'{}');assert.notEqual(registrySignature(root),sig);
});
