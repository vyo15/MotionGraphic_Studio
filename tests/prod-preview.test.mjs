import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {assertSafeEditingRegistry,isEditingQualityFailure} from '../tools/prod-preflight.mjs';
const master=fileURLToPath(new URL('../',import.meta.url));
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-prod-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const put=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s);};
 const json=(p,o)=>put(p,JSON.stringify(o));
 for(const f of ['production-lock.mjs','start-studio.mjs','prod-preflight.mjs','check-sync-state.mjs','project-paths.mjs','validate-library.mjs','file-tree.mjs'])put('tools/'+f,fs.readFileSync(path.join(master,'tools',f)));
 const manifest={id:'Demo',slug:'demo',entry:'src/Video.tsx',width:1080,height:1920,fps:30,durationInFrames:90,defaultProps:{title:'ok'}};
 json('projects/demo/motiongraphic-video.json',manifest);
 put('projects/demo/src/Video.tsx',"staticFile('videos/demo/asset.txt')");
 put('projects/demo/public/asset.txt','asset');put('public/videos/demo/asset.txt','asset');
 json('library/catalog.json',{videos:[{...manifest,projectDir:'projects/demo',source:'projects/demo/src/Video.tsx',segments:[]}]});
 put('src/index.ts','');const rootText='<Composition id="Demo" />';put('src/Root.tsx',rootText);json('library/.studio-generated-state.json',{rootText});
 put('node_modules/@remotion/cli/remotion-cli.js',"console.log('MOCK CLI '+JSON.stringify(process.argv.slice(2)));process.exit(0)");
 // Mock preparation only to prove launcher routing; real prepare is covered separately.
 put('tools/prepare-studio.mjs',"console.log('MOCK PREPARE'); if(process.env.MG_TEST_PREP_FAIL==='1')process.exit(1); if(process.env.MG_TEST_SYNC_PENDING==='1')process.send({kind:'studio-sync-pending'});");
 put('tools/run-regression.mjs','export function terminateOwnedChild(c){c.kill()}');
 put('tools/studio-preflight.mjs','export function createPreparationHeartbeat(){return {activity(){},tick(){}}}');
 for(const [file,fn] of [['auto-sync-watch','startAutoSync'],['auto-spatial','startAutoSpatial'],['auto-vo-asr','startAutoVoAsr']])put('tools/'+file+'.mjs',`export function ${fn}(opts){console.log('${fn} started',opts.initialPending);return {isIdle:()=>true,close(){console.log('${fn} closed')}}}`);
 put('tools/auto-chatgpt-export.mjs',"throw Error('Auto ZIP must not run')");
 const run=(flags=['--prod'],env={})=>spawnSync(process.execPath,['tools/start-studio.mjs',...flags],{cwd:root,encoding:'utf8',timeout:10000,env:{...process.env,...env}});
 return {root,put,json,manifest,run};
}
test('prod is only a compatibility alias to the single prepared dev launcher',()=>{
 const pkg=JSON.parse(fs.readFileSync(path.join(master,'package.json'),'utf8'));
 assert.equal(pkg.scripts.prod,'npm run dev');assert.equal(pkg.scripts.preprod,undefined);assert.equal(pkg.scripts.postprod,undefined);
 assert.equal(pkg.scripts.predev,undefined);assert.equal(pkg.scripts.dev,'node tools/start-studio.mjs --prepare');
});
test('all launcher paths prepare once and start the same watchers/native CLI',t=>{
 const f=fixture(t);const before=fs.readFileSync(path.join(f.root,'library/catalog.json'));
 for(const flags of [[],['--prepare'],['--prod']]){const r=f.run(flags);assert.equal(r.status,0,r.stdout+r.stderr);assert.equal((r.stdout.match(/MOCK PREPARE/g)||[]).length,1);assert.match(r.stdout,/MOCK CLI/);for(const fn of ['startAutoSync','startAutoSpatial','startAutoVoAsr']){assert.match(r.stdout,new RegExp(fn+' started'));assert.match(r.stdout,new RegExp(fn+' closed'));}assert.doesNotMatch(r.stdout,/Auto ZIP must not run/);}
 assert.deepEqual(fs.readFileSync(path.join(f.root,'library/catalog.json')),before);
});
test('preparation safety failure prevents launching CLI; degraded readiness reaches watcher',t=>{
 const f=fixture(t);let r=f.run(['--prod'],{MG_TEST_PREP_FAIL:'1'});assert.notEqual(r.status,0);assert.doesNotMatch(r.stdout,/MOCK CLI|startAutoSync started/);
 r=f.run(['--prepare'],{MG_TEST_SYNC_PENDING:'1'});assert.equal(r.status,0,r.stdout+r.stderr);assert.match(r.stdout,/startAutoSync started true/);
});
for(const [name,change] of [
 ['missing CLI',f=>fs.rmSync(path.join(f.root,'node_modules'),{recursive:true})],
 ['missing mirror',f=>fs.rmSync(path.join(f.root,'public/videos/demo/asset.txt'))],
 ['missing source asset',f=>fs.rmSync(path.join(f.root,'projects/demo/public/asset.txt'))],
 ['unregistered project',f=>f.json('projects/new/motiongraphic-video.json',{id:'New'})],
 ['changed Root',f=>f.put('src/Root.tsx','changed')],
 ['changed Props',f=>f.json('projects/demo/motiongraphic-video.json',{...f.manifest,defaultProps:{title:'changed'}})],
 ['wrong root',f=>f.json('motiongraphic-video.json',{})],
])test('strict read-only readiness still rejects '+name,t=>{const f=fixture(t);change(f);const r=spawnSync(process.execPath,['--input-type=module','-e',"import {checkProdReady} from './tools/prod-preflight.mjs';checkProdReady(process.cwd());"],{cwd:f.root,encoding:'utf8'});assert.notEqual(r.status,0,r.stdout+r.stderr);assert.doesNotMatch(r.stdout,/MOCK CLI/);});
test('degraded editing only accepts a safe registered identity and the exact editable failure',t=>{
 const f=fixture(t);assert.equal(assertSafeEditingRegistry(f.root),true);
 f.json('projects/demo/motiongraphic-video.json',{...f.manifest,defaultProps:{title:'changed'}});assert.equal(assertSafeEditingRegistry(f.root),true);
 const output='[FOLDER SYNC ERROR] Preflight project demo gagal: Native editable: Target native hilang: src/scenes/S03.tsx -> object';
 assert.equal(isEditingQualityFailure({exitCode:65,output}),true);assert.equal(isEditingQualityFailure({exitCode:1,output}),false);assert.equal(isEditingQualityFailure({exitCode:65,output:output+'; missing asset'}),false);
 f.put('src/Root.tsx','unsaved Root');assert.throws(()=>assertSafeEditingRegistry(f.root),/Root memiliki perubahan/);
});
