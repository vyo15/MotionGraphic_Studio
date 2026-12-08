import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {requireNode,discoverWinGet,mediaSetup,setupEnvironment} from '../tools/environment-setup.mjs';
import {validateCandidateWords,validateWords,hashFile} from '../tools/caption-contract.mjs';
import {verifySmallModel,durationMs} from '../tools/vo-caption.mjs';
import {mapTimeline} from '../tools/vo-timeline.mjs';
import {discoverMediaTool} from '../tools/media-executables.mjs';
const ROOT=path.resolve(import.meta.dirname,'..');
const temp=t=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'mg setup & test-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));return d;};
const put=(f,b)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);};
test('Node baseline and usable media avoid installation; missing overrides and offline policy are explicit',()=>{
 assert.throws(()=>requireNode('20.0.0'),/22/);assert.doesNotThrow(()=>requireNode('22.16.0'));
 let calls=0;const execute=()=>calls++;const discover=n=>({name:n,ok:true});assert.equal(mediaSetup({platform:'win32',discover,execute}).length,2);assert.equal(calls,0);
 const missing=n=>({name:n,ok:false});assert.throws(()=>mediaSetup({platform:'win32',env:{MG_FFMPEG:'bad'},discover:missing,execute}),/override/);
 assert.throws(()=>mediaSetup({platform:'win32',env:{MG_ALLOW_WINGET:'0'},discover:missing,execute}),/disabled/);assert.equal(calls,0);
 assert.throws(()=>mediaSetup({platform:'linux',discover:missing,execute}),/no automatic sudo/);
});
test('Windows user-scope WinGet command and re-probe, no shell or repeated install (mocked)',t=>{
 const root=temp(t),bin=path.join(root,'Microsoft/WindowsApps/winget.exe');put(bin,'fixture');let installed=false,calls=0;
 const discover=n=>({name:n,ok:installed,attempts:[]});const execute=(cmd,args)=>{calls++;assert.equal(cmd,bin);assert.deepEqual(args.slice(0,7),['install','--id','Gyan.FFmpeg','--exact','--source','winget','--scope']);assert.equal(args[7],'user');installed=true;};
 const opt={platform:'win32',env:{LOCALAPPDATA:root,PATH:''},discover,execute,probe:(cmd,args)=>{assert.equal(cmd,bin);assert.deepEqual(args,['--version']);return {status:0,stdout:'v1.29.380'};},notify:()=>{}};assert.equal(mediaSetup(opt).every(x=>x.ok),true);mediaSetup(opt);assert.equal(calls,1);
 installed=false;assert.throws(()=>mediaSetup({...opt,execute:()=>{}}),/did not produce usable/);
});
test('fresh environment orchestration reports partial failure and reuses existing fonts (mocked runtime)',async t=>{
 const root=temp(t);put(path.join(root,'node_modules/@remotion/cli/remotion-cli.js'),'fixture');put(path.join(root,'node_modules/typescript/package.json'),'{}');let installed=0;const calls=[];
 const opt={root,dependencies:()=>({ok:true}),mediaSmoke:()=>{},media:()=>[{ok:true},{ok:true}],execute:(cmd,args)=>{calls.push(args);if(args.includes('ensure'))throw Error('browser policy');},fonts:async r=>{installed++;put(path.join(r,'library/fonts/official/font-lock.json'),'{}');},verify:d=>assert.ok(fs.existsSync(d)),notify:()=>{}};
 let r=await setupEnvironment(opt);assert.equal(r.ok,false);assert.deepEqual(r.issues.map(x=>x.name),['Remotion browser']);assert.equal(installed,1);assert.ok(calls.some(a=>a.includes('setup')&&a.includes('small')));
 await setupEnvironment(opt);assert.equal(installed,1);
 const bad=path.join(root,'partial-model.bin');put(bad,'partial');await assert.rejects(verifySmallModel(bad),/size\/type/);assert.equal(fs.readFileSync(bad,'utf8'),'partial');
});
test('raw EOF overrun remains reviewable; bounded mapping is a proposal; final rejects raw',t=>{
 const root=temp(t),dir=path.join(root,'project'),source='public/audio/voiceover/s02.wav';const a=path.join(dir,source);put(a,'audio fixture');const sha=hashFile(a),candidate='production/vo-asr/'+sha,folder=path.join(dir,candidate),wav=path.join(folder,'final-vo.wav');put(wav,'playback fixture');const w={text:'sama.',startMs:9870,endMs:10240,timestampMs:null,confidence:null};const raw={durationMs:10104,originalAudioSha256:sha,audioSha256:hashFile(wav),words:[w]};const f=path.join(folder,'caption-asr.json');put(f,JSON.stringify(raw));const row={file:source,sourceSha256:sha,status:'TRANSCRIBED_UNVERIFIED',candidate,asrSha256:hashFile(f),playbackSha256:hashFile(wav)};const inventory={fps:30,durationInFrames:400,issues:[],tracks:[{composition:'full',file:source,startFrame:0,endFrame:304,sourceStartFrame:0}],assets:[{file:source,sha256:sha}]};
 assert.ok(validateCandidateWords(raw.words,10104).issues.length);assert.throws(()=>validateWords(raw.words,{durationMs:10104}));const mapped=mapTimeline(dir,inventory,[row]);assert.deepEqual(mapped.issues,[]);assert.equal(mapped.words[0].endMs,10104);assert.equal(mapped.timingReview[0].originalEndMs,10240);assert.equal(JSON.parse(fs.readFileSync(f)).words[0].endMs,10240);assert.doesNotThrow(()=>validateWords(mapped.words,{durationMs:10104}));
 inventory.tracks[0].endFrame=303;assert.ok(mapTimeline(dir,inventory,[row]).issues.length); // trim before physical EOF
});
const ff=discoverMediaTool('ffmpeg'),fp=discoverMediaTool('ffprobe');
test('reproduced S02 duration + supplied log timestamp, external fixture retains unverified EOF overrun',{skip:!ff.ok||!fp.ok},t=>{
 const root=temp(t),audio=path.join(root,'s02-duration-fixture.wav');
 const gen=spawnSync(ff.cmd,['-v','error','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t','10.104','-c:a','pcm_s16le',audio],{encoding:'utf8'});assert.equal(gen.status,0,gen.stderr);const d=durationMs(audio);assert.ok(Math.abs(d-10104)<2);
 const input=path.join(root,'captions.json'),out=path.join(root,'candidate');put(input,JSON.stringify([{text:'sama.',startMs:9870,endMs:10240,timestampMs:null,confidence:null}]));
 for(const dir of ['tools','contracts','templates'])fs.cpSync(path.join(ROOT,dir),path.join(root,dir),{recursive:true});
 const r=spawnSync(process.execPath,[path.join(root,'tools/vo-caption.mjs'),'import',audio,input,out],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);const c=JSON.parse(fs.readFileSync(path.join(out,'caption-asr.json')));assert.equal(c.provider,'external-asr');assert.equal(c.status,'TRANSCRIBED_UNVERIFIED');assert.equal(c.words[0].endMs,10240);assert.ok(c.timingReview.issues.length);
});

test('Windows without WinGet reuses approved portable pair, otherwise reports exact manual recovery',t=>{
 const root=temp(t),bin=path.join(root,'MotionGraphicStudio','ffmpeg','bin');
 for(const n of ['ffmpeg','ffprobe'])put(path.join(bin,n+'.exe'),'fixture');
 const env={LOCALAPPDATA:root,PATH:''};const discover=(n,opts)=>discoverMediaTool(n,{...opts,probe:()=>({status:0})});
 const execute=()=>assert.fail('must not install');
 assert.equal(mediaSetup({platform:'win32',env,discover,execute}).every(x=>x.ok),true);
 fs.unlinkSync(path.join(bin,'ffprobe.exe'));
 assert.throws(()=>mediaSetup({platform:'win32',env,discover,execute,probe:()=>({error:new Error('ENOENT')})}),/WinGet unavailable.*MotionGraphicStudio.*No automatic download/);
});

// Regression of the reported fresh clone: the executable alias can run even
// though file existence is false. The host filesystem is not used as a gate.
const versionOK=()=>({status:0,stdout:'v1.29.380\r\n'});
const missing=()=>({error:new Error('ENOENT')});
const psText=args=>Buffer.from(args.at(-1),'base64').toString('utf16le');
test('WinGet alias is probed without a file existence precondition; Git Bash Path variants supported',t=>{
 const root=temp(t),alias=path.join(root,'Microsoft','WindowsApps','winget.exe');
 assert.equal(fs.existsSync(alias),false);const env={LocalAppData:root,Path:'.;relative;"'+path.dirname(alias)+'"'};
 const calls=[];const r=discoverWinGet({env,probe:(cmd,args,opts)=>{calls.push(cmd);assert.equal(opts.shell,false);assert.deepEqual(args,['--version']);return cmd===alias?versionOK():missing();}});
 assert.equal(r.ok,true);assert.equal(r.cmd,alias);assert.equal(r.via,'Windows App Execution Alias');assert.deepEqual(calls,[alias]);assert.deepEqual(r.args.slice(0,8),['install','--id','Gyan.FFmpeg','--exact','--source','winget','--scope','user']);
});
test('failed direct aliases use the same probed absolute PowerShell route for version and install',t=>{
 const root=temp(t),alias=path.join(root,'Local & Data','Microsoft','WindowsApps','winget.exe'),system=path.join(root,'Windows'),ps=path.join(system,'System32','WindowsPowerShell','v1.0','powershell.exe');
 const env={LOCALAPPDATA:path.join(root,'Local & Data'),SystemRoot:system,Path:'.;relative',mg_winget_alias_path:'must not shadow'};const before={...env};let installed=false,execCount=0;
 const discover=n=>({name:n,ok:installed,attempts:[]});
 const probe=(cmd,args,opts)=>{assert.equal(opts.shell,false);if(cmd===alias)return missing();assert.equal(cmd,ps);assert.match(psText(args),/& \$env:MG_WINGET_ALIAS_PATH '--version'/);assert.equal(opts.env.MG_WINGET_ALIAS_PATH,alias);assert.equal(opts.env.mg_winget_alias_path,undefined);return versionOK();};
 const execute=(cmd,args,opts)=>{execCount++;assert.equal(cmd,ps);assert.match(psText(args),/'install' '--id' 'Gyan.FFmpeg' '--exact' '--source' 'winget' '--scope' 'user'/);assert.equal(opts.env.MG_WINGET_ALIAS_PATH,alias);installed=true;};
 const opts={platform:'win32',env,discover,probe,execute,notify:()=>{}};
 assert.ok(mediaSetup(opts).every(x=>x.ok));assert.ok(mediaSetup(opts).every(x=>x.ok));assert.equal(execCount,1);assert.deepEqual(env,before);
});
test('registered App Installer fallback rejects relative results and probes exact registered path',t=>{
 const root=temp(t),system=path.join(root,'Windows'),ps=path.join(system,'System32','WindowsPowerShell','v1.0','powershell.exe'),app=path.join(root,'App Installer','winget.exe');
 const r=discoverWinGet({env:{SystemRoot:system,PATH:'.;relative'},probe:(cmd,args,opts)=>{assert.equal(opts.shell,false);if(cmd===ps){assert.match(psText(args),/Get-AppxPackage -Name Microsoft.DesktopAppInstaller/);return {status:0,stdout:'winget.exe\r\n'+app+'\r\n'};}assert.equal(cmd,app);assert.deepEqual(args,['--version']);return versionOK();}});
 assert.equal(r.ok,true);assert.equal(r.cmd,app);assert.equal(r.via,'registered App Installer');
});
test('version failures are distinguished from installer failures and incomplete media; opt-out is case-insensitive',t=>{
 const root=temp(t);let count=0;const discover=n=>({name:n,ok:false,attempts:[]});const env={LOCALAPPDATA:root,PATH:''};const opts={platform:'win32',env,discover,notify:()=>{},execute:()=>{count++;throw Error('exit 23');}};
 assert.throws(()=>mediaSetup({...opts,probe:()=>({status:0,stdout:'not a version'})}),/WinGet unavailable.*unexpected --version output/);assert.equal(count,0);
 assert.throws(()=>mediaSetup({...opts,probe:versionOK}),/WinGet found.*installation failed.*exit 23/);assert.equal(count,1);
 assert.throws(()=>mediaSetup({...opts,probe:versionOK,execute:()=>{count++;}}),/did not produce usable FFmpeg and FFprobe/);assert.equal(count,2);
 assert.throws(()=>mediaSetup({...opts,env:{...env,mg_allow_winget:'0'},probe:()=>assert.fail('no probe when disabled')}),/disabled/);assert.equal(count,2);
});
test('fresh clone media discovery reuses real resolver after simulated WinGet package install with unchanged PATH',t=>{
 const root=temp(t),env={LOCALAPPDATA:root,PATH:''},base=path.join(root,'Microsoft','WinGet','Packages','Gyan.FFmpeg_Microsoft.Winget.Source_fixture','ffmpeg-9.1-full_build','bin');let count=0;
 const discover=(n,opts)=>discoverMediaTool(n,{...opts,probe:(_cmd,args)=>{assert.deepEqual(args,['-version']);return {status:0};}});
 const opts={platform:'win32',env,discover,probe:versionOK,notify:()=>{},execute:()=>{count++;for(const n of ['ffmpeg','ffprobe'])put(path.join(base,n+'.exe'),'fixture');}};
 const found=mediaSetup(opts);assert.ok(found.every(x=>x.ok&&x.via==='WinGet package'));assert.equal(env.PATH,'');assert.equal(count,1);mediaSetup(opts);assert.equal(count,1);
});

test('Windows setup entry delegates npm dependency install to canonical predev',()=>{
 const batch=fs.readFileSync(path.join(ROOT,'SETUP-WINDOWS.bat'),'utf8');const pkg=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
 assert.match(batch,/^call npm run dev\s*$/m);assert.doesNotMatch(batch,/^call npm ci\b/m);assert.equal(pkg.scripts.predev,undefined);assert.equal(pkg.scripts.dev,'node tools/start-studio.mjs --prepare');
 assert.match(fs.readFileSync(path.join(ROOT,'tools/prepare-studio.mjs'),'utf8'),/ensureDependencies\(root,\{notify:log\.environmentLog\}\)/);assert.match(fs.readFileSync(path.join(ROOT,'tools/dependency-integrity.mjs'),'utf8'),/'ci','--no-audit','--no-fund','--include=dev'/);
});

// Regression for the supplied ASR log: zero-duration lexical word and EOF overshoot.
test('raw zero-duration lexical word is retained; reversed/negative/nonfinite and final zero duration are rejected',()=>{
 const words=[{text:'disk',startMs:7710,endMs:8000},{text:'tadi',startMs:8000,endMs:8000},{text:'setelah',startMs:8000,endMs:8580},{text:'terdeteksi',startMs:13360,endMs:14000}];
 const before=JSON.stringify(words);const d=13366.667;assert.ok(validateCandidateWords(words,d).issues.length);assert.equal(JSON.stringify(words),before);assert.throws(()=>validateWords(words,{durationMs:d}),/word 2/);
 for(const w of [{text:'x',startMs:100,endMs:99},{text:'x',startMs:-1,endMs:0},{text:'x',startMs:0,endMs:Infinity}])assert.throws(()=>validateCandidateWords([w],d),/Invalid candidate word/);
});
test('actual CLI import retains zero-duration token and EOF overrun for review',{skip:!ff.ok||!fp.ok},t=>{
 const root=temp(t),audio=path.join(root,'duration-fixture.wav');const r=spawnSync(ff.cmd,['-v','error','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t','13.366667','-c:a','pcm_s16le',audio],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
 const input=path.join(root,'captions.json'),out=path.join(root,'candidate'),words=[{text:'disk',startMs:7710,endMs:8000},{text:'tadi',startMs:8000,endMs:8000},{text:'setelah',startMs:8000,endMs:8580},{text:'terdeteksi',startMs:13360,endMs:14000}];put(input,JSON.stringify(words));for(const dir of ['tools','contracts','templates'])fs.cpSync(path.join(ROOT,dir),path.join(root,dir),{recursive:true});
 const run=spawnSync(process.execPath,[path.join(root,'tools/vo-caption.mjs'),'import',audio,input,out],{cwd:root,encoding:'utf8'});assert.equal(run.status,0,run.stderr);const c=JSON.parse(fs.readFileSync(path.join(out,'caption-asr.json')));assert.equal(c.status,'TRANSCRIBED_UNVERIFIED');assert.equal(c.words[1].startMs,8000);assert.equal(c.words[1].endMs,8000);assert.equal(c.words[3].endMs,14000);assert.ok(c.timingReview.issues.length);assert.throws(()=>validateWords(c.words,{durationMs:c.durationMs}));
});
