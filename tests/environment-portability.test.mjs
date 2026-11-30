import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {requireNode,mediaSetup,setupEnvironment} from '../tools/environment-setup.mjs';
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
 const discover=n=>({name:n,ok:installed});const execute=(cmd,args)=>{calls++;assert.equal(cmd,bin);assert.deepEqual(args.slice(0,7),['install','--id','Gyan.FFmpeg','--exact','--source','winget','--scope']);assert.equal(args[7],'user');installed=true;};
 const opt={platform:'win32',env:{LOCALAPPDATA:root,PATH:''},discover,execute};assert.equal(mediaSetup(opt).every(x=>x.ok),true);mediaSetup(opt);assert.equal(calls,1);
 installed=false;assert.throws(()=>mediaSetup({...opt,execute:()=>{}}),/did not produce usable/);
});
test('fresh environment orchestration reports partial failure and reuses existing fonts (mocked runtime)',async t=>{
 const root=temp(t);put(path.join(root,'node_modules/@remotion/cli/remotion-cli.js'),'fixture');put(path.join(root,'node_modules/typescript/package.json'),'{}');let installed=0;const calls=[];
 const opt={root,media:()=>[{ok:true},{ok:true}],execute:(cmd,args)=>{calls.push(args);if(args.includes('ensure'))throw Error('browser policy');},fonts:async r=>{installed++;put(path.join(r,'library/fonts/official/font-lock.json'),'{}');},verify:d=>assert.ok(fs.existsSync(d)),notify:()=>{}};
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
 const r=spawnSync(process.execPath,[path.join(ROOT,'tools/vo-caption.mjs'),'import',audio,input,out],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);const c=JSON.parse(fs.readFileSync(path.join(out,'caption-asr.json')));assert.equal(c.provider,'external-asr');assert.equal(c.status,'TRANSCRIBED_UNVERIFIED');assert.equal(c.words[0].endMs,10240);assert.ok(c.timingReview.issues.length);
});

test('Windows without WinGet reuses approved portable pair, otherwise reports exact manual recovery',t=>{
 const root=temp(t),bin=path.join(root,'MotionGraphicStudio','ffmpeg','bin');
 for(const n of ['ffmpeg','ffprobe'])put(path.join(bin,n+'.exe'),'fixture');
 const env={LOCALAPPDATA:root,PATH:''};const discover=(n,opts)=>discoverMediaTool(n,{...opts,probe:()=>({status:0})});
 const execute=()=>assert.fail('must not install');
 assert.equal(mediaSetup({platform:'win32',env,discover,execute}).every(x=>x.ok),true);
 fs.unlinkSync(path.join(bin,'ffprobe.exe'));
 assert.throws(()=>mediaSetup({platform:'win32',env,discover,execute}),/WinGet unavailable.*MotionGraphicStudio.*No automatic download/);
});
