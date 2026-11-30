import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {discoverMediaTool,requireMediaTool,mediaToolError} from '../tools/media-executables.mjs';
function fixture(fn){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-media-'));try{return fn(dir);}finally{fs.rmSync(dir,{recursive:true,force:true});}}
function make(dir,name){fs.mkdirSync(dir,{recursive:true});const p=path.join(dir,name);fs.writeFileSync(p,'not a real executable — mock probe only');return p;}
const good=(cmd,args,opts)=>{assert.equal(args.at(-1),'-version');assert.equal(opts.shell,false);assert.equal(opts.timeout,10000);return {status:0};};
test('Windows case-insensitive PATH finds absolute exe; spaces and shell characters are literal',()=>fixture(d=>{
 const bin=path.join(d,'Custom & Tools','bin');const f=make(bin,'ffmpeg.exe');let calls=0;const r=discoverMediaTool('ffmpeg',{platform:'win32',env:{Path:`"${bin}"`},probe:(cmd,args,opts)=>{calls++;assert.equal(cmd,f);return good(cmd,args,opts);}});assert.equal(calls,1);assert.equal(r.ok,true);assert.equal(r.via,'PATH');assert.equal(r.cmd,f);
}));
test('WinGet Gyan package recovers both tools without PATH or known username/version',()=>fixture(d=>{
 const local=path.join(d,'Local AppData');const base=path.join(local,'Microsoft','WinGet','Packages','Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe');const bin=path.join(base,'ffmpeg-9.1-full_build','bin');const f=make(bin,'ffmpeg.exe'),p=make(bin,'ffprobe.exe');const bad=path.join(base,'ffmpeg-10.0-full_build','bin');make(bad,'ffmpeg.exe');const env={LOCALAPPDATA:local,PATH:'missing;.'};const probe=(cmd,args,opts)=>cmd.startsWith(bad)?{status:1}:good(cmd,args,opts);for(const [name,expected] of [['ffmpeg',f],['ffprobe',p]]){const r=discoverMediaTool(name,{platform:'win32',env,probe});assert.equal(r.ok,true);assert.equal(r.cmd,expected);assert.equal(r.via,'WinGet package');}
}));
test('Explicit path takes precedence; invalid override never silently falls back',()=>fixture(d=>{
 const bin=path.join(d,'bin'),f=make(bin,'ffmpeg.exe'),custom=make(path.join(d,'custom'),'ffmpeg.exe');const opts={platform:'win32',env:{PATH:bin,MG_FFMPEG:custom},probe:good};assert.equal(discoverMediaTool('ffmpeg',opts).cmd,custom);const missing=path.join(d,'missing.exe');const bad={...opts,env:{...opts.env,MG_FFMPEG:missing}};assert.equal(discoverMediaTool('ffmpeg',bad).ok,false);assert.throws(()=>requireMediaTool('ffmpeg',bad),/MG_FFMPEG.*not found/);assert.throws(()=>requireMediaTool('ffmpeg',{...opts,env:{PATH:bin,MG_FFMPEG:'relative.exe'}}),/absolute/);assert.equal(discoverMediaTool('ffmpeg',{...opts,env:{PATH:bin}}).cmd,f);
}));
test('WinGet machine scope and links supported; unrelated packages and relative PATH ignored',()=>fixture(d=>{
 const pf=path.join(d,'Program Files'),base=path.join(pf,'WinGet');make(path.join(base,'Packages','Unrelated.FFmpeg_fake','bin'),'ffmpeg.exe');const link=make(path.join(base,'Links'),'ffmpeg.exe');const r=discoverMediaTool('ffmpeg',{platform:'win32',env:{ProgramFiles:pf,PATH:'.;relative'},probe:good});assert.equal(r.cmd,link);assert.equal(r.via,'WinGet link');assert.equal(discoverMediaTool('ffprobe',{platform:'win32',env:{ProgramFiles:pf,PATH:'.;relative'},probe:()=>assert.fail('unexpected probe')}).ok,false);
}));
test('QA-only local Remotion fallback uses argument array, never invokes npx or shell',()=>fixture(d=>{
 const cli=make(path.join(d,'node_modules','@remotion','cli'),'remotion-cli.js');const opts={root:d,platform:process.platform,env:{PATH:''},probe:(cmd,args,opts)=>{assert.equal(cmd,process.execPath);assert.deepEqual(args,[cli,'ffprobe','-version']);return good(cmd,args,opts);}};assert.equal(discoverMediaTool('ffprobe',opts).ok,false);const r=discoverMediaTool('ffprobe',{...opts,allowRemotion:true});assert.equal(r.via,'local Remotion CLI');assert.deepEqual(r.pre,[cli,'ffprobe']);
}));
test('Failed probe produces diagnostics; existence alone is not success',()=>fixture(d=>{
 const exe=make(d,'ffprobe.exe');const r=discoverMediaTool('ffprobe',{platform:'win32',env:{Path:d},probe:()=>({error:new Error('EACCES fixture')})});assert.equal(r.ok,false);assert.match(mediaToolError(r),/EACCES fixture/);assert.equal(r.attempts[0].cmd,exe);
}));
const ff=discoverMediaTool('ffmpeg'),fp=discoverMediaTool('ffprobe');
test('Actual native tools: synthesize and probe PCM with absolute paths',{skip:!ff.ok||!fp.ok},()=>fixture(d=>{
 const out=path.join(d,'audio with spaces.wav');const a=spawnSync(ff.cmd,['-v','error','-f','lavfi','-i','sine=frequency=440','-t','0.25','-ac','1','-ar','16000','-c:a','pcm_s16le',out],{encoding:'utf8',windowsHide:true});assert.equal(a.status,0,a.stderr);const b=spawnSync(fp.cmd,['-v','error','-show_entries','stream=codec_name,sample_rate,channels','-of','json',out],{encoding:'utf8',windowsHide:true});assert.equal(b.status,0,b.stderr);assert.deepEqual(JSON.parse(b.stdout).streams[0],{codec_name:'pcm_s16le',sample_rate:'16000',channels:1});
}));

test('approved portable directory works without WinGet or PATH; missing or failed probe is not READY',()=>fixture(d=>{
 const bin=path.join(d,'MotionGraphicStudio','ffmpeg','bin');const f=make(bin,'ffmpeg.exe'),p=make(bin,'ffprobe.exe');
 const opts={platform:'win32',env:{LOCALAPPDATA:d,PATH:''},probe:good};
 assert.equal(discoverMediaTool('ffmpeg',opts).cmd,f);assert.equal(discoverMediaTool('ffprobe',opts).cmd,p);
 assert.equal(discoverMediaTool('ffmpeg',opts).via,'approved portable directory');
 assert.equal(discoverMediaTool('ffprobe',{...opts,probe:()=>({status:1})}).ok,false);
 fs.unlinkSync(p);assert.equal(discoverMediaTool('ffprobe',opts).ok,false);
 assert.equal(discoverMediaTool('ffmpeg',{...opts,env:{...opts.env,MG_FFMPEG:'relative.exe'}}).ok,false);
}));
