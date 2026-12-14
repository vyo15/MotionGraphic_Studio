import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {createRequire} from 'node:module';
import {sourceSnapshot,revisionChanges,checkBuildReceipt,studioBuildPlugin,studioSourceModule,studioHandoffEvidence,prepareStudioRevision,assertStudioPortFree,windowsListeningPort,revisionAsset,observeStudioRevision} from '../tools/studio-source-integrity.mjs';
import {readHint,writeHint,sha256} from '../tools/startup-runtime-cache.mjs';
const require=createRequire(import.meta.url);
const master=path.resolve(import.meta.dirname,'..');
const session='11111111-1111-1111-1111-111111111111';
function fixture(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-source-revision-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));const put=(p,text)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,text);return f;};put('src/index.ts',"import './Root.tsx';");put('src/Root.tsx',"import content from '../projects/immersive-pov-flat-vector/demo/src/caption.json'; console.log(content.text);");put('projects/immersive-pov-flat-vector/demo/motiongraphic-video.json','{}');put('projects/immersive-pov-flat-vector/demo/src/caption.json','{"text":"A"}');return {root,put};}
function finalReceipt(snapshot){const compiledFiles=['src/Root.tsx','src/index.ts'];const data={schemaVersion:1,session,buildId:'22222222-2222-2222-2222-222222222222',revision:snapshot.revision,stable:true,mismatchedInputs:0,entryObserved:true,compiledInputs:compiledFiles.length,compiledGraph:sha256(JSON.stringify(compiledFiles))};return {data,final:{...data,compiledFiles,errors:0,hasErrors:false}};}
test('same-size same-mtime JSON replacement, style-first path, additions/removals and byte-identical copy',t=>{const {root,put}=fixture(t);const a=sourceSnapshot(root),p=path.join(root,'projects/immersive-pov-flat-vector/demo/src/caption.json'),stat=fs.statSync(p);fs.writeFileSync(p,'{"text":"B"}');fs.utimesSync(p,stat.atime,stat.mtime);const b=sourceSnapshot(root);assert.notEqual(a.revision,b.revision);assert.deepEqual(revisionChanges(a.files,b.files),[{path:'projects/immersive-pov-flat-vector/demo/src/caption.json',kind:'MODIFIED'}]);fs.writeFileSync(p,'{"text":"B"}');assert.equal(sourceSnapshot(root).revision,b.revision);put('src/New.ts','new');fs.rmSync(p);assert.deepEqual(revisionChanges(b.files,sourceSnapshot(root).files).map(x=>x.kind),['REMOVED','ADDED']);});
test('receipt rejects old session, stale bytes, errors, missing final proof and mismatched graph',t=>{const {root}=fixture(t),s=sourceSnapshot(root),{data,final}=finalReceipt(s);assert.ok(checkBuildReceipt(data,session,s,final));for(const bad of [{...data,session:'other'},{...data,revision:'a'.repeat(64)},{...data,stable:false},{...data,mismatchedInputs:1},{...data,entryObserved:false}])assert.equal(checkBuildReceipt(bad,session,s,final),false);assert.equal(checkBuildReceipt(data,session,s,null),false);assert.equal(checkBuildReceipt(data,session,s,{...final,hasErrors:true}),false);assert.equal(checkBuildReceipt(data,session,s,{...final,compiledFiles:['other']}),false);});
test('startup cache only reused after matched native evidence; stale or failed build forces bypass',t=>{const {root,put}=fixture(t);const s=sourceSnapshot(root),{data,final}=finalReceipt(s),state=path.join(root,'tmp/studio-source-revision.json'),native=path.join(root,'tmp/studio-native-build.json');const prepare=()=>prepareStudioRevision(root,{log:()=>{}});assert.equal(prepare().disableCache,true);writeHint(state,{...s,compiledInputs:data.compiledInputs,session,buildId:data.buildId});writeHint(native,final);assert.equal(prepare().disableCache,false);assert.equal(studioHandoffEvidence(root).status,'LAST_NATIVE_BUILD_MATCH');writeHint(native,{...final,errors:1,hasErrors:true});assert.equal(prepare().disableCache,true);assert.equal(studioHandoffEvidence(root).status,'LAST_BUILD_NOT_CONFIRMED');writeHint(native,final);put('src/Root.tsx','changed');assert.equal(prepare().disableCache,true);assert.equal(studioHandoffEvidence(root).status,'SOURCE_CHANGED_SINCE_LAST_BUILD');});
test('occupied port is not reused or killed',async t=>{
 for(const host of ['127.0.0.1','0.0.0.0']){
  const server=net.createServer();await new Promise((r,j)=>{server.once('error',j);server.listen(0,host,r)});t.after(()=>{if(server.listening)server.close()});
  const port=server.address().port;await assert.rejects(assertStudioPortFree(port),/Port .* tidak tersedia/);assert.equal(server.listening,true);
  await new Promise((r,j)=>server.close(e=>e?j(e):r()));await assertStudioPortFree(port);
 }
});
test('Windows TCP inventory detects listeners independent of localized state and ignores remote or UDP ports',()=>{
 const line=(local,remote,state='LISTENING',pid=42)=>`  TCP    ${local}    ${remote}    ${state}   ${pid}\r\n`;
 assert.equal(windowsListeningPort(line('127.0.0.1:3000','0.0.0.0:0'),3000),true);
 assert.equal(windowsListeningPort(line('[::]:3000','[::]:0','ABHÖREN'),3000),true);
 assert.equal(windowsListeningPort(line('0.0.0.0:3000','0.0.0.0:0'),3000),true);
 assert.equal(windowsListeningPort(line('127.0.0.1:30001','0.0.0.0:0')+line('127.0.0.1:4000','127.0.0.1:3000','ESTABLISHED')+' UDP 0.0.0.0:3000 *:* 42',3000),false);
});
test('real Webpack attests raw TS and JSON, recompile matches new bytes, errors do not pass',async t=>{
 const {root,put}=fixture(t);put('src/Root.tsx',"import content from '../projects/immersive-pov-flat-vector/demo/src/caption.json'; console.log(content.text);");put('src/index.ts',"import './Root.tsx';");
 const {webpack}=require('@remotion/bundler');const compiler=webpack({mode:'development',devtool:false,context:root,entry:'./src/index.ts',output:{path:path.join(root,'out'),filename:'bundle.js'},module:{rules:[{enforce:'pre',include:f=>studioSourceModule(root,f),use:path.join(master,'tools/studio-source-digest-loader.cjs')}]},plugins:[studioBuildPlugin(root,session,{disableCache:true})]});
 t.after(()=>new Promise(r=>compiler.close(r)));const build=()=>new Promise((resolve,reject)=>compiler.run((e,stats)=>e?reject(e):resolve(stats)));const proof=()=>readHint(path.join(root,'tmp/studio-native-build.json'))?.data;const asset=()=>JSON.parse(fs.readFileSync(path.join(root,'out',revisionAsset),'utf8'));
 let stats=await build();assert.equal(stats.hasErrors(),false,stats.toString({errors:true}));const a=asset();assert.ok(checkBuildReceipt(a,session,sourceSnapshot(root),proof()));
 put('projects/immersive-pov-flat-vector/demo/src/caption.json','{"text":"B"}');stats=await build();assert.equal(stats.hasErrors(),false);const b=asset();assert.notEqual(a.revision,b.revision);assert.ok(checkBuildReceipt(b,session,sourceSnapshot(root),proof()));assert.match(fs.readFileSync(path.join(root,'out/bundle.js'),'utf8'),/"B"/);
 put('src/Root.tsx','not valid [ syntax');stats=await build();assert.equal(stats.hasErrors(),true);assert.equal(checkBuildReceipt(asset(),session,sourceSnapshot(root),proof()),false);
});
