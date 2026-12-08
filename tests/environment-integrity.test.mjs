import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {inspectDependencies,ensureDependencies,resolveNpmCli} from '../tools/dependency-integrity.mjs';
import {mediaSetup,verifyMediaRuntime,setupEnvironment,systemPreflight} from '../tools/environment-setup.mjs';
import {recoverCacheEntry,probeWhisper} from '../tools/vo-caption.mjs';
import {discoverMediaTool} from '../tools/media-executables.mjs';
const root=path.resolve(import.meta.dirname,'..');
const temp=t=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'mg-integrity-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));return d;};
const put=(f,b)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);};
const json=(f,b)=>put(f,JSON.stringify(b));
function npmFixture(dir){const deps={'@remotion/cli':'1.0.0',react:'2.0.0'},dev={typescript:'3.0.0'};json(path.join(dir,'package.json'),{dependencies:deps,devDependencies:dev});json(path.join(dir,'package-lock.json'),{packages:{'':{dependencies:deps,devDependencies:dev},'node_modules/@remotion/cli':{version:'1.0.0'},'node_modules/react':{version:'2.0.0'},'node_modules/typescript':{version:'3.0.0'},'node_modules/transitive':{version:'4.0.0'},'node_modules/platform-optional':{version:'5.0.0',optional:true}}});for(const [name,version] of Object.entries({...deps,...dev,transitive:'4.0.0'}))json(path.join(dir,'node_modules',name,'package.json'),{version});put(path.join(dir,'node_modules/@remotion/cli/remotion-cli.js'),'fixture');put(path.join(dir,'node_modules/typescript/bin/tsc'),'fixture');}
test('partial, mismatched and missing transitive installs fail despite old marker files; exact lock fixture passes',t=>{
 const dir=temp(t);npmFixture(dir);const probe=()=>({status:0});const opt={npm:'/fake/npm-cli.js',probe};assert.equal(inspectDependencies(dir,opt).ok,true);
 fs.unlinkSync(path.join(dir,'node_modules/react/package.json'));assert.match(inspectDependencies(dir,opt).issues.join(),/react: missing/);json(path.join(dir,'node_modules/react/package.json'),{version:'1.0.0'});assert.match(inspectDependencies(dir,opt).issues.join(),/1.0.0 != 2.0.0/);
 json(path.join(dir,'node_modules/react/package.json'),{version:'2.0.0'});fs.unlinkSync(path.join(dir,'node_modules/transitive/package.json'));assert.match(inspectDependencies(dir,opt).issues.join(),/transitive/);npmFixture(dir);
 let calls=0;assert.match(inspectDependencies(dir,{...opt,probe:()=>({status:++calls===1?0:1,stderr:'missing binary'})}).issues.join(),/esbuild probe/);
});
test('dependency repair uses locked npm ci once, validates after install and never repairs source lock mismatch',t=>{
 const dir=temp(t);npmFixture(dir);const npm='/fake/npm-cli.js';const inspect=(r,o)=>inspectDependencies(r,{...o,probe:()=>({status:0})});let runs=0;fs.unlinkSync(path.join(dir,'node_modules/react/package.json'));
 const opts={npm,inspect,notify:()=>{},execute:(_c,args)=>{runs++;assert.deepEqual(args,[npm,'ci','--no-audit','--no-fund','--include=dev']);npmFixture(dir);return {status:0};}};
 assert.equal(ensureDependencies(dir,opts).repaired,true);assert.equal(ensureDependencies(dir,opts).repaired,false);assert.equal(runs,1);
 fs.unlinkSync(path.join(dir,'node_modules/react/package.json'));assert.throws(()=>ensureDependencies(dir,{...opts,execute:()=>({status:0})}),/integrity failed/);assert.throws(()=>ensureDependencies(dir,{...opts,execute:()=>({status:1})}),/npm ci failed/);
 json(path.join(dir,'package.json'),{dependencies:{new:'1'}});assert.throws(()=>ensureDependencies(dir,opts),/Source package\/lock mismatch/);assert.equal(runs,1);
});
test('npm executable discovery works from direct menu without npm_execpath',t=>{const dir=temp(t),exe=path.join(dir,'node.exe'),npm=path.join(dir,'node_modules/npm/bin/npm-cli.js');put(npm,'fixture');assert.equal(resolveNpmCli({env:{},execPath:exe}),npm);assert.throws(()=>resolveNpmCli({env:{npm_execpath:'relative/npm-cli.js'},execPath:path.join(dir,'missing','node')}),/npm CLI not found/);});
test('valid FFmpeg override does not prevent installing missing FFprobe; broken explicit override still stops',t=>{
 const dir=temp(t),env={LOCALAPPDATA:dir,MG_FFMPEG:path.join(dir,'approved-ffmpeg.exe')};let installed=false,calls=0;const discover=n=>({name:n,ok:n==='ffmpeg'||installed,cmd:n==='ffmpeg'?env.MG_FFMPEG:'ffprobe',attempts:[]});const opts={platform:'win32',env,discover,probe:()=>({status:0,stdout:'v1.29.380'}),execute:()=>{calls++;installed=true;},notify:()=>{}};const result=mediaSetup(opts);assert.equal(result[0].cmd,env.MG_FFMPEG);assert.equal(calls,1);mediaSetup(opts);assert.equal(calls,1);assert.throws(()=>mediaSetup({...opts,discover:n=>({name:n,ok:false,attempts:[]})}),/override/);
});
test('cache repair preserves old bytes, reuses valid cache, restores original on failed repair, refuses outside scope',async t=>{
 const dir=temp(t),dest=path.join(dir,'opensans');put(path.join(dest,'data'),'old');const validate=d=>{assert.equal(fs.readFileSync(path.join(d,'data'),'utf8'),'valid');};let calls=0;
 const r=await recoverCacheEntry(dir,dest,{validate,repair:d=>{calls++;put(path.join(d,'data'),'valid');},notify:()=>{}});assert.equal(fs.readFileSync(path.join(r.backup,'data'),'utf8'),'old');assert.equal((await recoverCacheEntry(dir,dest,{validate,repair:()=>assert.fail('no repair')})).repaired,false);assert.equal(calls,1);
 put(path.join(dest,'data'),'broken');await assert.rejects(recoverCacheEntry(dir,dest,{validate,repair:d=>{put(path.join(d,'data'),'failed');throw Error('network blocked');},notify:()=>{}}),/network blocked/);assert.equal(fs.readFileSync(path.join(dest,'data'),'utf8'),'broken');assert.ok(fs.readdirSync(dir).some(f=>f.startsWith('.recovery-')));await assert.rejects(recoverCacheEntry(dir,path.join(dir,'projects'),{validate,repair:()=>assert.fail()}),/outside known/);
});
test('Whisper executable probe rejects missing and nonfunctional binary; doctor rejects 2 KB fake model and wrong adapter',t=>{
 const dir=temp(t),whisper=path.join(dir,'whisper-1.5.5'),exe=path.join(whisper,process.platform==='win32'?'main.exe':'main');put(path.join(whisper,'models/ggml-small.bin'),Buffer.alloc(2048));assert.equal(probeWhisper(whisper).ok,false);put(exe,'fixture');assert.equal(probeWhisper(whisper,{probe:()=>({status:1})}).ok,false);assert.equal(probeWhisper(whisper,{probe:()=>({status:0,stdout:'whisper usage'})}).ok,true);fs.unlinkSync(exe);
 const r=spawnSync(process.execPath,[path.join(root,'tools/vo-caption.mjs'),'doctor','small'],{env:{...process.env,MG_CAPTION_CACHE:dir},encoding:'utf8'});assert.equal(r.status,1,r.stderr);const d=JSON.parse(r.stdout);assert.equal(d.modelFilePresent,false);assert.equal(d.whisperExecutableReady,false);assert.equal(d.runtimePackage,false);assert.equal(d.modelChecksum,'FAIL');assert.equal(d.ok,false);
});
const ff=discoverMediaTool('ffmpeg'),fp=discoverMediaTool('ffprobe');
test('real media smoke encodes PCM and probes exact format; false success rejected',{skip:!ff.ok||!fp.ok},()=>{assert.equal(verifyMediaRuntime([ff,fp]).codec,'pcm_s16le');assert.throws(()=>verifyMediaRuntime([ff,fp],{probe:()=>({status:0,stdout:'{"streams":[]}'})}),/Unexpected media/);});
test('check mode is non-provisioning and distinguishes unverified browser and ASR integrity',async t=>{
 const dir=temp(t),calls=[];const r=await setupEnvironment({root:dir,checkOnly:true,dependencies:()=>({ok:true}),inspectAsr:async()=>({ok:false,issues:['bad model checksum']}),execute:(_c,a)=>calls.push(a),verify:()=>{},fonts:()=>assert.fail('no font install'),media:()=>assert.fail('no media install'),notify:()=>{}});assert.equal(r.ok,false);assert.ok(r.checks.some(c=>c.name==='Remotion browser'&&c.status==='NOT VERIFIED'));assert.ok(r.issues.some(c=>c.name==='ASR cache integrity'));assert.ok(calls.every(a=>a.includes('verify')));assert.ok(systemPreflight(dir).volumes.length===3);
});
test('maintenance tests browser and silent ASR independently; regular dev does not claim native verification',async t=>{
 const dir=temp(t),calls=[];const opts={root:dir,dependencies:()=>({ok:true}),media:()=>[{ok:true},{ok:true}],mediaSmoke:()=>{},execute:(_c,a)=>{calls.push(a);if(a.includes('smoke'))throw Error('ASR execution blocked');},fonts:()=>{},verify:()=>{},notify:()=>{}};
 const regular=await setupEnvironment(opts);assert.equal(regular.ok,true);assert.match(regular.readiness.asr,/transcription not verified/);assert.ok(!calls.some(a=>a.includes('smoke')));const maintenance=await setupEnvironment({...opts,verifyRuntime:true});assert.ok(calls.some(a=>a.includes('smoke')));assert.ok(calls.some(a=>a.some(x=>x.includes('openBrowser'))));assert.equal(maintenance.ok,false);assert.match(maintenance.readiness.asr,/PENDING/);assert.ok(maintenance.issues.some(x=>x.name==='ASR smoke (silent fixture)'));
});

test('new cache install failure preserves partial bytes and rejects symlink parent without touching external files',async t=>{
 const dir=temp(t),target=path.join(dir,'runtime-4.0.538');await assert.rejects(recoverCacheEntry(dir,target,{validate:()=>{},repair:d=>{put(path.join(d,'partial'),'download');throw Error('interrupted');},notify:()=>{}}),/interrupted/);assert.equal(fs.existsSync(target),false);const backup=fs.readdirSync(dir).find(f=>f.startsWith('.recovery-'));assert.equal(fs.readFileSync(path.join(dir,backup,'runtime-4.0.538.failed-repair','partial'),'utf8'),'download');
 const external=temp(t);put(path.join(external,'ggml-small.bin'),'outside');const parent=path.join(dir,'whisper-1.5.5');fs.mkdirSync(parent);fs.symlinkSync(external,path.join(parent,'models'),process.platform==='win32'?'junction':'dir');await assert.rejects(recoverCacheEntry(dir,path.join(parent,'models','ggml-small.bin'),{validate:()=>assert.fail(),repair:()=>assert.fail()}),/Unsafe cache parent/);assert.equal(fs.readFileSync(path.join(external,'ggml-small.bin'),'utf8'),'outside');
});
test('dependency repair refuses linked node_modules instead of modifying a shared install',t=>{const dir=temp(t),external=temp(t);put(path.join(external,'sentinel'),'untouched');fs.symlinkSync(external,path.join(dir,'node_modules'),process.platform==='win32'?'junction':'dir');assert.throws(()=>ensureDependencies(dir,{inspect:()=>({ok:false,repairable:true,issues:['missing']}),execute:()=>assert.fail('no install'),notify:()=>{}}),/Refusing npm ci/);assert.equal(fs.readFileSync(path.join(external,'sentinel'),'utf8'),'untouched');});

test('editing provisioning hints reuse only unchanged verified trees; render and maintenance ignore hints',async t=>{
 const dir=temp(t),cache=temp(t),hints=temp(t),old=process.env.MG_CAPTION_CACHE;process.env.MG_CAPTION_CACHE=cache;t.after(()=>{if(old===undefined)delete process.env.MG_CAPTION_CACHE;else process.env.MG_CAPTION_CACHE=old;});
 for(const f of ['package-lock.json','tools/environment-setup.mjs','tools/startup-runtime-cache.mjs','tools/vo-caption.mjs','node_modules/@remotion/cli/remotion-cli.js','node_modules/.remotion/chrome-headless-shell/browser'])put(path.join(dir,f),'fixture');
 for(const f of ['opensans/font','runtime-4.0.538/module','whisper-1.5.5/models/ggml-small.bin'])put(path.join(cache,f),'fixture');
 const calls=[],opts={root:dir,editingHintsDir:hints,dependencies:()=>({ok:true}),media:()=>[{ok:true},{ok:true}],mediaSmoke:()=>{},execute:(_c,a)=>{calls.push(a);},fonts:()=>{},verify:()=>{},notify:()=>{}};
 const first=await setupEnvironment(opts);assert.equal(first.ok,true);assert.ok(first.runtimeEvidence['caption-provisioning']);assert.ok(first.runtimeEvidence['browser-provisioning']);
 calls.length=0;const second=await setupEnvironment(opts);assert.equal(second.ok,true);assert.equal(second.checks.find(c=>c.name==='Whisper / model / Open Sans').status,'REUSED');assert.equal(second.checks.find(c=>c.name==='Remotion browser').status,'REUSED');assert.deepEqual(second.runtimeEvidence,first.runtimeEvidence);assert.ok(!calls.some(a=>a.includes('setup')||a.includes('ensure')));
 put(path.join(cache,'whisper-1.5.5/models/ggml-small.bin'),'changed');calls.length=0;const changed=await setupEnvironment(opts);assert.notEqual(changed.runtimeEvidence['caption-provisioning'],first.runtimeEvidence['caption-provisioning']);assert.ok(calls.some(a=>a.includes('setup')));
 calls.length=0;await setupEnvironment({...opts,renderOnly:true});assert.ok(calls.some(a=>a.includes('ensure')));assert.ok(!calls.some(a=>a.includes('setup')));
 calls.length=0;await setupEnvironment({...opts,verifyRuntime:true});assert.ok(calls.some(a=>a.includes('setup')));assert.ok(calls.some(a=>a.includes('ensure')));assert.ok(calls.some(a=>a.includes('smoke')));
});

test('dependency profiling preserves both actual probes and reports failed stages',t=>{
 const dir=temp(t);npmFixture(dir);const calls=[],logs=[];const options={npm:'/fake/npm-cli.js',probe:(_exe,args)=>{calls.push(args);return {status:calls.length===2?1:0,stderr:'fixture failure'};},notify:s=>logs.push(s)};const r=inspectDependencies(dir,options);assert.equal(r.ok,false);assert.equal(calls.length,2);assert.match(r.issues.join(),/esbuild probe/);for(const phase of ['read lockfile','physical package versions','npm ls offline','runtime import and esbuild'])assert.ok(logs.some(s=>s.startsWith('[PROFILE] dependency/'+phase+' | ')));
});
