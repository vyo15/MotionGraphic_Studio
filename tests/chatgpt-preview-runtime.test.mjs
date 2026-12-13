import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {offlineRuntimeInvocation,recoverLegacyRuntime,runtimeInfo,runtimeKey,ensureRuntime,inspectRuntime,previewHandoff,stageRuntimeHandoff,previewPlan,previewAudioExpectation,validatePreviewProbe,previewChromeMode} from '../tools/chatgpt-preview-runtime.mjs';
import {setupEnvironment} from '../tools/environment-setup.mjs';
import {collectEntries,createZip} from '../tools/zip-core.mjs';
import {extractVerifiedZip,inspectZip} from '../tools/zip-preflight.mjs';
import {resolveNpmCli} from '../tools/dependency-integrity.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const put=(f,b)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);};
const json=(f,d)=>put(f,JSON.stringify(d));
function fixture(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-offline-runtime-test-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const root=path.join(dir,'master'),store=path.join(dir,'store'),blob=gzipSync('public package fixture — cache lifecycle only'),digest=createHash('sha512').update(blob).digest('hex'),pkg={name:'motiongraphic-studio-master',version:'2.0.0',dependencies:{remotion:'4.0.538','@remotion/cli':'4.0.538'}};
 const lock={name:pkg.name,version:pkg.version,lockfileVersion:3,packages:{'':{...pkg},'node_modules/remotion':{version:'4.0.538',resolved:'https://registry.npmjs.org/remotion/-/remotion-4.0.538.tgz',integrity:'sha512-'+Buffer.from(digest,'hex').toString('base64')}}};
 json(path.join(root,'package.json'),pkg);json(path.join(root,'package-lock.json'),lock);
 const rel=path.join('_cacache','content-v2','sha512',digest.slice(0,2),digest.slice(2,4),digest.slice(4));let builds=0;
 const builder=(r,tmp)=>{builds++;const cache=path.join(tmp,'cache');put(path.join(cache,rel),blob);json(path.join(cache,'runtime-receipt.json'),{...runtimeInfo(r),offlineInstallCheck:true});return cache;};
 return {dir,root,store,blob,rel,pkg,lock,builder,get builds(){return builds;},options:{store,builder,notify:()=>{},allowBuild:true}};
}
test('real Master lock is pinned public Linux x64 identity; package and lock hashes independently invalidate',t=>{const real=runtimeInfo(ROOT);assert.equal(real.version,'4.0.538');assert.equal(real.target,'linux-x64-glibc');const f=fixture(t),before=runtimeKey(runtimeInfo(f.root));json(path.join(f.root,'package.json'),{...f.pkg,description:'changed'});assert.notEqual(runtimeKey(runtimeInfo(f.root)),before);json(path.join(f.root,'package.json'),f.pkg);json(path.join(f.root,'package-lock.json'),{...f.lock,description:'changed'});assert.notEqual(runtimeKey(runtimeInfo(f.root)),before);json(path.join(f.root,'package.json'),{...f.pkg,dependencies:{}});assert.throws(()=>runtimeInfo(f.root),/exact|mismatch/);});
test('fresh build, verified reuse, source-only check is read-only, corrupt cache repair retains prior bytes, mismatch builds independently',async t=>{const f=fixture(t);assert.equal((await ensureRuntime(f.root,{...f.options,checkOnly:true})).ok,false);assert.equal(fs.existsSync(f.store),false);let r=await ensureRuntime(f.root,f.options);assert.equal(r.ok,true);assert.equal(f.builds,1);assert.equal((await ensureRuntime(f.root,f.options)).reused,true);assert.equal(f.builds,1);const file=path.join(r.cache,f.rel);put(file,'corrupt');assert.equal(inspectRuntime(f.root,{store:f.store}).status,'INVALID');await assert.rejects(ensureRuntime(f.root,{...f.options,builder:()=>{throw Error('network offline');}}),/network offline/);assert.equal(fs.readFileSync(file,'utf8'),'corrupt');r=await ensureRuntime(f.root,f.options);assert.equal(r.ok,true);assert.equal(f.builds,2);assert.ok(fs.readdirSync(f.store).some(x=>x.includes('.invalid-')));json(path.join(f.root,'package.json'),{...f.pkg,description:'new package identity'});assert.equal(inspectRuntime(f.root,{store:f.store}).ok,false);assert.equal((await ensureRuntime(f.root,f.options)).ok,true);assert.equal(f.builds,3);});
test('cancelled generation does not publish or remove prior generations; invalid receipt not accepted',async t=>{const f=fixture(t),c=new AbortController();await assert.rejects(ensureRuntime(f.root,{...f.options,signal:c.signal,builder:(r,tmp)=>{const result=f.builder(r,tmp);c.abort();return result;}}),/cancelled/);assert.equal(inspectRuntime(f.root,{store:f.store}).ok,false);assert.ok(!fs.readdirSync(f.store).some(n=>n.startsWith('.pending-')));const result=await ensureRuntime(f.root,f.options);json(result.receipt,{...result.metadata,packageSha256:'wrong'});assert.equal(inspectRuntime(f.root,{store:f.store}).status,'INVALID');});
test('actual ZIP handoff contains only pinned npm public content and receipts, cloud staging checks exact bytes, no index/log/token',async t=>{const f=fixture(t),tmp=path.join(f.dir,'handoff');fs.mkdirSync(tmp);const ready=await ensureRuntime(f.root,f.options);put(path.join(ready.cache,'_cacache','index-v5','private'),'not exported');const h=await previewHandoff(f.root,tmp,f.options);assert.equal(h.marker.status,'OFFLINE_DEPENDENCIES_READY');assert.ok(h.entries.every(e=>!e.name.includes('index-v5')));const zip=path.join(f.dir,'handoff.zip');await createZip(h.entries,zip,{publicNpmLock:path.join(f.root,'package-lock.json')});h.verify();assert.ok(inspectZip(zip).paths.includes('CHATGPT-PREVIEW/runtime.json'));const extracted=path.join(f.dir,'extracted');await extractVerifiedZip(zip,extracted);const folder=path.join(extracted,'CHATGPT-PREVIEW');const stage=stageRuntimeHandoff(f.root,folder,path.join(f.dir,'install-cache'));assert.deepEqual(fs.readFileSync(path.join(stage,f.rel)),f.blob);put(path.join(folder,'cache',f.rel),'corrupt');assert.throws(()=>stageRuntimeHandoff(f.root,folder,path.join(f.dir,'bad')),/checksum/);put(path.join(ready.cache,f.rel),'changed');assert.throws(()=>h.verify(),/checksum/);});
test('missing cache or network failure yields explicit SOURCE_ONLY marker, never false runtime-ready',async t=>{const f=fixture(t),tmp=path.join(f.dir,'handoff');fs.mkdirSync(tmp);const h=await previewHandoff(f.root,tmp,{...f.options,builder:()=>{throw Error('network unavailable');}});assert.equal(h.marker.status,'SOURCE_ONLY');assert.match(h.marker.reason,/network unavailable/);assert.deepEqual(h.entries.map(e=>e.name),['CHATGPT-PREVIEW/runtime.json']);h.verify();});
test('credential gate rejects unpinned opaque cache bytes, normal ZIP nested file still blocked',async t=>{const f=fixture(t),r=await ensureRuntime(f.root,f.options),blob=path.join(r.cache,f.rel),name='CHATGPT-PREVIEW/cache/'+f.rel.split(path.sep).join('/'),entries=await collectEntries([{absolute:blob,name}]);await assert.rejects(createZip(entries,path.join(f.dir,'missing-lock.zip')),/explicit lockfile/);put(blob,'not pinned');await assert.rejects(createZip(await collectEntries([{absolute:blob,name}]),path.join(f.dir,'bad.zip'),{publicNpmLock:path.join(f.root,'package-lock.json')}),/checksum/);const nested=path.join(f.dir,'nested.zip');put(nested,Buffer.from([80,75,3,4,0,0,0,0]));await assert.rejects(createZip(await collectEntries([{absolute:nested,name:'other.zip'}]),path.join(f.dir,'outer.zip'),{publicNpmLock:path.join(f.root,'package-lock.json')}),/nested ZIP/);});
test('native plan uses shared full/scene ID, offset and profile; output probe rejects wrong duration and absent expected audio',()=>{const folder=path.join(ROOT,'projects/sample-startup-windows-director');if(!fs.existsSync(folder))return;const m=JSON.parse(fs.readFileSync(path.join(folder,'motiongraphic-video.json'),'utf8')),full=previewPlan(m),job=previewPlan(m,{scene:'2'});assert.equal(full.id,m.id);assert.equal(job.id,m.segments[1].id);assert.equal(job.offset,m.segments[1].startFrame);assert.deepEqual(job.props,full.props);assert.throws(()=>previewPlan(m,{scene:'999'}),/tidak ditemukan/);assert.throws(()=>previewPlan(m,{profile:'social'}),/final gate/);const audio=previewAudioExpectation(folder,job,m);assert.equal(audio.expected,true);const silent=previewPlan(m,{scene:'6'});assert.equal(previewAudioExpectation(folder,silent,m).expected,false);const probe={streams:[{codec_type:'video',width:m.width/2,height:m.height/2,avg_frame_rate:m.fps+'/1',nb_read_frames:job.frames}],format:{duration:job.frames/m.fps}};assert.throws(()=>validatePreviewProbe(probe,m,job,audio),/audio/);probe.streams.push({codec_type:'audio'});assert.equal(validatePreviewProbe(probe,m,job,audio).audioStream,true);probe.format.duration=100;assert.throws(()=>validatePreviewProbe(probe,m,job,audio),/duration/);});
test('environment calls handoff provisioning for dev/maintenance/check, skips render-only, cloud failure is separate',async t=>{const f=fixture(t),calls=[];const opts={root:f.root,dependencies:()=>({ok:true}),media:()=>[{ok:true},{ok:true}],mediaSmoke:()=>{},execute:()=>{},fonts:()=>{},verify:()=>{},inspectAsr:async()=>({ok:true}),notify:()=>{},previewRuntime:async(_r,o)=>{calls.push(o.checkOnly);return {ok:false,status:'PENDING',reason:'offline'};}};let r=await setupEnvironment(opts);assert.equal(r.ok,true);assert.equal(r.readiness.chatgptPreview,'PENDING');await setupEnvironment({...opts,verifyRuntime:true});await setupEnvironment({...opts,checkOnly:true});await setupEnvironment({...opts,renderOnly:true});assert.deepEqual(calls,[false,false,true]);});
// Generate a deterministic POSIX ustar fixture in memory. No npm pack, external
// tar executable, default global cache, or user configuration is needed.
function packageFixtureTar(files){
 const chunks=[];
 for(const [name,content] of Object.entries(files)){
  const body=Buffer.from(content),header=Buffer.alloc(512);
  const oct=(n,width)=>n.toString(8).padStart(width-1,'0')+'\0';
  header.write(name,0,100);header.write(oct(0o644,8),100,8);
  header.write(oct(0,8),108,8);header.write(oct(0,8),116,8);
  header.write(oct(body.length,12),124,12);header.write(oct(0,12),136,12);
  header.fill(32,148,156);header.write('0',156);header.write('ustar\0',257,6);header.write('00',263,2);
  header.write(header.reduce((a,b)=>a+b,0).toString(8).padStart(6,'0')+'\0 ',148,8);
  chunks.push(header,body,Buffer.alloc((512-body.length%512)%512));
 }
 chunks.push(Buffer.alloc(1024));return gzipSync(Buffer.concat(chunks));
}
// Still execute real npm ci, with precisely the production offline arguments.
// Only the pinned package bytes exist in the cache at invocation time.
test('real npm ci offline installs one pinned tarball from content-only cache',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-ci-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100}));
 const work=path.join(dir,'work'),cache=path.join(dir,'cache'),name='mg-public-cache-fixture',code='module.exports = 42;';
 const blob=packageFixtureTar({'package/package.json':JSON.stringify({name,version:'1.0.0',main:'index.js'}),'package/index.js':code});
 const digest=createHash('sha512').update(blob).digest(),hex=digest.toString('hex');
 put(path.join(cache,'_cacache','content-v2','sha512',hex.slice(0,2),hex.slice(2,4),hex.slice(4)),blob);
 const pkg={name:'mg-cache-test',version:'1.0.0',private:true,dependencies:{[name]:'1.0.0'}};
 json(path.join(work,'package.json'),pkg);
 json(path.join(work,'package-lock.json'),{name:pkg.name,version:pkg.version,lockfileVersion:3,packages:{'':pkg,['node_modules/'+name]:{version:'1.0.0',resolved:`https://registry.npmjs.org/${name}/-/${name}-1.0.0.tgz`,integrity:'sha512-'+digest.toString('base64')}}});
 assert.deepEqual(fs.readdirSync(path.join(cache,'_cacache')),['content-v2']);
 const npm=resolveNpmCli(),invocation=offlineRuntimeInvocation(dir,cache,{...process.env,NPM_CONFIG_REGISTRY:'https://invalid.example/',npm_config_omit:'dev',NPM_CONFIG_USERCONFIG:path.join(dir,'invalid.npmrc'),NODE_AUTH_TOKEN:'fixture-not-a-real-token'});
 assert.equal(Object.keys(invocation.env).some(k=>/^npm_config_|^npm_token$|^node_auth_token$/i.test(k)),false);
 assert.ok(invocation.args.includes('--offline'));assert.ok(invocation.args.includes('--os=linux'));assert.ok(invocation.args.includes('--registry=https://registry.npmjs.org/'));
 const r=spawnSync(process.execPath,[npm,...invocation.args],{cwd:work,env:invocation.env,encoding:'utf8',windowsHide:true,shell:false,timeout:120000,maxBuffer:2*1024*1024});
 assert.equal(r.status,0,`npm ci offline failed: ${r.error?.message??r.signal??r.status}\n${r.stderr??''}\n${r.stdout??''}`);
 assert.equal(fs.readFileSync(path.join(work,'node_modules',name,'index.js'),'utf8'),code);
 assert.equal(JSON.parse(fs.readFileSync(path.join(work,'node_modules',name,'package.json'),'utf8')).version,'1.0.0');
});

test('legacy GNU tar migration copies only matching public blobs; preserves source archive',t=>{const f=fixture(t),source=f.builder(f.root,path.join(f.dir,'legacy')),archive=path.join(f.dir,'old.tar.gz'),dest=path.join(f.dir,'recovered');put(path.join(source,'_cacache','index-v5','secret'),'never exported');const parts=[];const add=(name,body,type='0')=>{const h=Buffer.alloc(512);h.write(name,0,100);h.write('0000644\0',100);h.write('0000000\0',108);h.write('0000000\0',116);h.write(body.length.toString(8).padStart(11,'0')+'\0',124);h.write('00000000000\0',136);h.fill(32,148,156);h.write(type,156);const sum=h.reduce((a,b)=>a+b,0);h.write(sum.toString(8).padStart(6,'0')+'\0 ',148);parts.push(h,body,Buffer.alloc((512-body.length%512)%512));};const rel=f.rel.split(path.sep).join('/');add('././@LongLink',Buffer.from(rel+'\0'),'L');add(rel.slice(0,100),f.blob);add('runtime-receipt.json',fs.readFileSync(path.join(source,'runtime-receipt.json')));add('_cacache/index-v5/secret',Buffer.from('never exported'));add('../../outside',Buffer.from('never extracted'));parts.push(Buffer.alloc(1024));const bytes=gzipSync(Buffer.concat(parts));put(archive,bytes);assert.equal(recoverLegacyRuntime(f.root,archive,dest),1);assert.deepEqual(fs.readFileSync(path.join(dest,f.rel)),f.blob);assert.equal(fs.existsSync(path.join(dest,'_cacache','index-v5')),false);assert.deepEqual(fs.readFileSync(archive),bytes);});

test('approved full Chromium uses modern headless; dedicated shell retains shell mode',()=>{
 assert.equal(previewChromeMode('/usr/bin/chromium'),'chrome-for-testing');
 assert.equal(previewChromeMode('/usr/bin/google-chrome'),'chrome-for-testing');
 assert.equal(previewChromeMode('/opt/chrome-headless-shell'),'headless-shell');
 assert.equal(previewChromeMode('/usr/bin/chromium-headless-shell'),'headless-shell');
});

test('preview candidate delta retains exact base, source/output binding and all unchanged bytes',async t=>{
 const {candidateInventory,createPreviewCandidate,recoverPreviewCandidate}=await import('../tools/preview-candidate.mjs');
 const f=fixture(t),base=path.join(f.dir,'base'),candidate=path.join(f.dir,'candidate'),preview=path.join(f.dir,'fixture.mp4'),archive=path.join(f.dir,'review.zip'),dest=path.join(f.dir,'recovered');
 const m={slug:'test-story',id:'TestStory'};json(path.join(base,'motiongraphic-video.json'),m);put(path.join(base,'src/Scene.tsx'),'old');put(path.join(base,'public/audio/original.wav'),Buffer.alloc(256*1024,3));put(path.join(base,'obsolete.txt'),'old review');fs.cpSync(base,candidate,{recursive:true});put(path.join(candidate,'src/Scene.tsx'),'new');put(path.join(candidate,'src/Extra.tsx'),'new helper');fs.unlinkSync(path.join(candidate,'obsolete.txt'));put(preview,'fixture output identity only, not a real MP4');
 const before=candidateInventory(base),expected=candidateInventory(candidate),r=await createPreviewCandidate({root:f.root,base,candidate,preview,out:archive,scope:'Scene 1 visual DRAFT',engine:runtimeInfo(f.root),expectedInventory:expected});
 assert.deepEqual(r.changed,['src/Extra.tsx','src/Scene.tsx']);assert.deepEqual(r.removed,['obsolete.txt']);assert.ok(fs.statSync(archive).size<10000);
 assert.deepEqual(inspectZip(archive).paths.sort(),['PREVIEW-CANDIDATE.json','files/src/Extra.tsx','files/src/Scene.tsx'].sort());
 const recovered=await recoverPreviewCandidate({root:f.root,base,archive,preview,dest});assert.equal(recovered.revisionId,r.revisionId);assert.deepEqual(candidateInventory(dest),expected);assert.deepEqual(candidateInventory(base),before);
 await assert.rejects(recoverPreviewCandidate({root:f.root,base,archive,preview,dest:path.join(f.root,'unsafe')}),/outside source/);
 await assert.rejects(recoverPreviewCandidate({root:f.root,base,archive,preview,dest}),/new scratch/);
 put(preview,'different preview');await assert.rejects(recoverPreviewCandidate({root:f.root,base,archive,preview,dest:path.join(f.dir,'wrong-preview')}),/receipt mismatch/);put(preview,'fixture output identity only, not a real MP4');
 put(path.join(base,'src/Scene.tsx'),'newer unrelated PC edit');await assert.rejects(recoverPreviewCandidate({root:f.root,base,archive,preview,dest:path.join(f.dir,'wrong-base')}),/Exact retained base/);
 await assert.rejects(recoverPreviewCandidate({root:f.root,archive,preview,dest:path.join(f.dir,'no-base')}),/Exact retained base/);
 put(path.join(candidate,'src/Scene.tsx'),'different from reviewed candidate');await assert.rejects(createPreviewCandidate({root:f.root,base,candidate,preview,out:path.join(f.dir,'changed.zip'),scope:'Scene 1',engine:runtimeInfo(f.root),expectedInventory:expected}),/changed since preview/);
});
test('standalone candidate recovery has no invented baseline and cannot overwrite source',async t=>{
 const {candidateInventory,createPreviewCandidate,recoverPreviewCandidate}=await import('../tools/preview-candidate.mjs');const f=fixture(t),candidate=path.join(f.dir,'candidate'),preview=path.join(f.dir,'fixture.mp4'),archive=path.join(f.dir,'review.zip');json(path.join(candidate,'motiongraphic-video.json'),{slug:'test-story',id:'TestStory'});put(path.join(candidate,'src/Scene.tsx'),'exact source');put(preview,'test fixture only');
 const r=await createPreviewCandidate({root:f.root,candidate,preview,out:archive,scope:'new scene',engine:runtimeInfo(f.root)});assert.equal(r.baseSha256,null);const dest=path.join(f.dir,'restored');await recoverPreviewCandidate({root:f.root,archive,preview,dest});assert.deepEqual(candidateInventory(dest),candidateInventory(candidate));
 await assert.rejects(createPreviewCandidate({root:f.root,candidate,preview,out:path.join(candidate,'bad.zip'),scope:'new scene',engine:runtimeInfo(f.root)}),/outside source/);
});
test('preview audio uses actual legacy prop, selected composition, source ranges and gain; no metadata-only silent claim',t=>{
 const f=fixture(t),project=path.join(f.dir,'legacy-story');const m={id:'LegacyStory',slug:'legacy-story',entry:'src/Video.tsx',fps:30,durationInFrames:120,defaultProps:{showVoiceover:true,showSfx:false,gain:1},segments:[{id:'LegacyS01',title:'S01',startFrame:0,durationInFrames:90},{id:'LegacyS02',title:'Cover',startFrame:90,durationInFrames:30}]};json(path.join(project,'motiongraphic-video.json'),m);put(path.join(project,'public/audio/voiceover/actual.wav'),'fixture audio');put(path.join(project,'src/Video.tsx'),`import {Audio,Sequence,staticFile} from 'remotion';export const Video=(p:any)=><>{p.showVoiceover!==false?<Sequence from={0} durationInFrames={80}><Audio src={staticFile('videos/legacy-story/audio/voiceover/actual.wav')} volume={p.gain}/></Sequence>:null}</>`);put(path.join(project,'src/SegmentVideo.tsx'),`import {Audio,staticFile} from 'remotion';export const SegmentVideo=(p:any)=><>{p.segmentIndex===0&&p.showVoiceover!==false?<Audio src={staticFile('videos/legacy-story/audio/voiceover/actual.wav')} endAt={80} volume={p.gain}/>:null}</>`);
 const j=previewPlan(m);assert.equal(previewAudioExpectation(project,j,m).vo,true);assert.equal(previewAudioExpectation(project,previewPlan(m,{scene:'1'}),m).tracks[0].endFrame,80);assert.equal(previewAudioExpectation(project,previewPlan(m,{scene:'2'}),m).expected,false);j.props.showVoiceover=false;assert.equal(previewAudioExpectation(project,j,m).expected,false);j.props.showVoiceover=true;j.props.gain=0;assert.equal(previewAudioExpectation(project,j,m).expected,false);
});
