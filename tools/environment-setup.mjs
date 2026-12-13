#!/usr/bin/env node
/** One operator-facing setup entry. npm handles JS deps; use existing media discovery,
 * official Remotion ASR/font installer and browser CLI. No elevation or global PATH edits. */
import {enterWorkspace} from './production-lock.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {inspectDependencies} from './dependency-integrity.mjs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {discoverMediaTool,mediaToolDetails} from './media-executables.mjs';
import {installFonts,verifyFontPack} from './font-library.mjs';
import {provisionWithHint,treeIdentity,sha256} from './startup-runtime-cache.mjs';
import {ensureRuntime,runtimeStore} from './chatgpt-preview-runtime.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function requireNode(version=process.versions.node){const [major,minor]=version.split('.').map(Number);if(![22,24].includes(major)||(major===22&&!(minor>=16)))throw Error('Node.js 22 or 24 LTS required (22.16.0 minimum on 22); use an approved release. Other majors are not supported until tested.');}
const envValue=(env,key)=>env[key]??Object.entries(env).find(([k])=>k.toUpperCase()===key.toUpperCase())?.[1];
const unquote=v=>String(v??'').trim().replace(/^"(.*)"$/,'$1');
const probeOptions=env=>({cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','pipe'],windowsHide:true,shell:false,timeout:15000,maxBuffer:1024*1024,env});
const psArgs=script=>['-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(script,'utf16le').toString('base64')];
const failed=r=>r.error?.message??r.signal??('exit '+r.status);
function run(cmd,args,{cwd=ROOT,timeout=900000,env=process.env}={}){const r=spawnSync(cmd,args,{cwd,stdio:'inherit',windowsHide:true,shell:false,timeout,env});if(r.error||r.status!==0)throw Error(`${path.basename(cmd)}: ${failed(r)}`);}

const WINGET_INSTALL=['install','--id','Gyan.FFmpeg','--exact','--source','winget','--scope','user','--disable-interactivity','--accept-package-agreements','--accept-source-agreements'];
// App Execution Aliases may be reparse points that fail fs.existsSync even when
// the shell can launch them. Probe actual absolute commands; never search cwd,
// use shell:true, evaluate an environment value as script, or change global PATH.
export function discoverWinGet({env=process.env,probe=spawnSync}={}){
 const local=unquote(envValue(env,'LOCALAPPDATA'));
 const aliases=[],candidates=[],seen=new Set(),attempts=[];
 const add=(folder,via)=>{folder=unquote(folder);if(!path.isAbsolute(folder))return;const cmd=path.join(folder,'winget.exe'),key=cmd.toLowerCase();if(seen.has(key))return;seen.add(key);candidates.push({cmd,via});if(path.basename(folder).toLowerCase()==='windowsapps')aliases.push(cmd);};
 if(local&&path.isAbsolute(local))add(path.join(local,'Microsoft','WindowsApps'),'Windows App Execution Alias');
 for(const [key,value] of Object.entries(env))if(key.toUpperCase()==='PATH')for(const folder of String(value??'').split(';'))add(folder,'absolute PATH');
 const invoke=(cmd,args,childEnv=env)=>{try{return probe(cmd,args,probeOptions(childEnv));}catch(error){return {error};}};
 const check=(cmd,pre,via,childEnv=env)=>{
  const r=invoke(cmd,pre,childEnv);
  if(!r.error&&r.status===0&&/\bv?\d+\.\d+(?:\.\d+)?\b/i.test(String(r.stdout??'')))return {ok:true,cmd,via,version:String(r.stdout).trim(),env:childEnv,attempts};
  attempts.push({via,cmd,error:!r.error&&r.status===0?'unexpected --version output':failed(r)});return null;
 };
 const direct=(cmd,via)=>{const result=check(cmd,['--version'],via);return result&&{...result,args:[...WINGET_INSTALL]};};
 for(const {cmd,via} of candidates){const result=direct(cmd,via);if(result)return result;}
 // Use only the Windows-provided PowerShell binary. The script is fixed and
 // the alias is passed as an environment value, not interpolated into code.
 const system=unquote(envValue(env,'SystemRoot')||envValue(env,'WINDIR'));
 if(system&&path.isAbsolute(system)){
  const ps=path.join(system,'System32','WindowsPowerShell','v1.0','powershell.exe');
  const aliasScript=args=>psArgs(`[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $ErrorActionPreference='Stop'; & $env:MG_WINGET_ALIAS_PATH ${args.map(a=>"'"+a+"'").join(' ')}; exit $LASTEXITCODE`);
  for(const alias of aliases){const childEnv={...Object.fromEntries(Object.entries(env).filter(([key])=>key.toUpperCase()!=='MG_WINGET_ALIAS_PATH')),MG_WINGET_ALIAS_PATH:alias};const result=check(ps,aliasScript(['--version']),'Windows alias via PowerShell',childEnv);if(result)return {...result,args:aliasScript(WINGET_INSTALL)};}
  // Alias disabled or missing from PATH: ask Windows for the registered App
  // Installer package, then probe its exact binary (no WindowsApps globbing).
  const lookup=invoke(ps,psArgs("[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $ErrorActionPreference='Stop'; Get-AppxPackage -Name Microsoft.DesktopAppInstaller | ForEach-Object { if ($_.InstallLocation) { Join-Path $_.InstallLocation 'winget.exe' } }"));
  if(!lookup.error&&lookup.status===0){
   for(const line of String(lookup.stdout??'').split(/\r?\n/)){const cmd=unquote(line);if(!path.isAbsolute(cmd)||path.basename(cmd).toLowerCase()!=='winget.exe')continue;const result=direct(cmd,'registered App Installer');if(result)return result;}
   attempts.push({via:'registered App Installer',cmd:ps,error:'no usable registered winget.exe'});
  }else attempts.push({via:'registered App Installer',cmd:ps,error:failed(lookup)});
 }
 return {ok:false,attempts};
}
export function mediaSetup({platform=process.platform,env=process.env,discover=discoverMediaTool,execute=run,probe=spawnSync,notify=console.log}={}){
 const names=['ffmpeg','ffprobe'];const inspect=()=>names.map(n=>discover(n,{platform,env}));let results=inspect();
 if(results.every(x=>x.ok))return results;
 if(platform!=='win32')throw Error('FFmpeg/FFprobe missing; use approved OS package manager (no automatic sudo).');
 if(names.some((n,i)=>!results[i].ok&&unquote(envValue(env,'MG_'+n.toUpperCase()))))throw Error('Explicit MG_FFMPEG/MG_FFPROBE override must be repaired; no silent replacement.');
 if(envValue(env,'MG_ALLOW_WINGET')==='0')throw Error('WinGet provisioning disabled by operator.');
 const winget=discoverWinGet({env,probe});
 if(!winget.ok){const details=winget.attempts.map(a=>`${a.via}: ${a.cmd} (${a.error})`).join('; ')||'no absolute candidates';throw Error(`WinGet unavailable (no usable --version probe: ${details}); obtain approved IT FFmpeg portable binaries, place both ffmpeg.exe and ffprobe.exe in %LOCALAPPDATA%\\MotionGraphicStudio\\ffmpeg\\bin (or set absolute MG_FFMPEG/MG_FFPROBE), then retry. No automatic download.`);}
 notify(`[ENV] WinGet ${winget.version} via ${winget.via}; installing Gyan.FFmpeg (user scope)...`);
 try{execute(winget.cmd,winget.args,{env:winget.env});}catch(e){throw Error(`WinGet found, Gyan.FFmpeg installation failed: ${e.message}. Check installer output, source/network or policy; no automatic fallback download.`);}
 // WinGet updates the user PATH outside this process. The existing resolver
 // scans the installed package/Links directories directly, no shell restart.
 results=inspect();if(!results.every(x=>x.ok))throw Error('FFmpeg install did not produce usable FFmpeg and FFprobe: '+results.filter(x=>!x.ok).map(x=>mediaToolDetails(x).error).join('; ')+'. Check policy or reopen terminal.');return results;
}
// A small real encode/probe round trip; no project assets or generated registry.
export function verifyMediaRuntime(tools,{probe=spawnSync}={}){
 const [ff,fp]=tools; if(!ff?.ok||!fp?.ok)throw Error('Media tools not available');
 const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'mg-media-smoke-'));
 try{
  const wav=path.join(scratch,'silence.wav');
  const invoke=(tool,args)=>{const r=probe(tool.cmd,[...(tool.pre??[]),...args],{encoding:'utf8',windowsHide:true,shell:false,timeout:30000,maxBuffer:1024*1024});if(r.error||r.status!==0)throw Error(tool.name+': '+(r.error?.message??r.stderr??r.status));return r.stdout;};
  invoke(ff,['-hide_banner','-loglevel','error','-nostdin','-n','-f','lavfi','-i','anullsrc=r=16000:cl=mono','-t','0.25','-c:a','pcm_s16le',wav]);
  const info=JSON.parse(invoke(fp,['-v','error','-select_streams','a:0','-show_entries','stream=codec_name,sample_rate,channels,duration','-of','json',wav]));
  const a=info.streams?.[0];if(a?.codec_name!=='pcm_s16le'||Number(a.sample_rate)!==16000||a.channels!==1||Math.abs(Number(a.duration)-0.25)>0.01||!Number.isFinite(Number(a.duration)))throw Error('Unexpected media smoke result');
  return {duration:Number(a.duration),codec:a.codec_name};
 }finally{fs.rmSync(scratch,{recursive:true,force:true});}
}
export function systemPreflight(root,{platform=process.platform,arch=process.arch,cache=path.resolve(process.env.MG_CAPTION_CACHE??path.join(os.homedir(),'.motiongraphic-caption'))}={}){
 requireNode();const volumes=[],targets=[['Master',root],['ASR cache',cache],['Temporary files',os.tmpdir()]];if(root===ROOT){try{targets.push(['ChatGPT runtime cache',runtimeStore(root)]);}catch(e){volumes.push({name:'ChatGPT runtime cache',error:e.message});}}for(const [name,folder] of targets){
  try{let existing=folder;while(!fs.existsSync(existing)&&path.dirname(existing)!==existing)existing=path.dirname(existing);const st=fs.statfsSync(existing);let writable=true;try{fs.accessSync(existing,fs.constants.W_OK);}catch{writable=false;}volumes.push({name,folder,freeBytes:st.bavail*st.bsize,writable});}catch(e){volumes.push({name,folder,error:e.message});}
 }
 return {platform,arch,node:process.version,volumes,warnings:[...(!['win32','linux','darwin'].includes(platform)?['Platform not verified by Master']:[]),...(!['x64','arm64'].includes(arch)?['Architecture not verified by Master']:[]),...volumes.filter(v=>v.error||v.freeBytes<2*1024**3||!v.writable).map(v=>v.name+': '+(v.error??(!v.writable?'write access check failed':'less than 2 GiB free; provisioning may need more')))]};
}
export async function setupEnvironment({root=ROOT,checkOnly=false,renderOnly=false,verifyRuntime=false,media=()=>mediaSetup({notify}),execute=run,fonts=installFonts,verify=verifyFontPack,dependencies=inspectDependencies,mediaSmoke=verifyMediaRuntime,inspectAsr=async()=> (await import('./vo-caption.mjs')).captionIntegrity('small'),notify=console.log,preflight=systemPreflight(root),editingHintsDir=null,editingOnly=false,previewRuntime=root===ROOT?ensureRuntime:null,signal}={}){
 requireNode();const issues=[],checks=[],runtimeEvidence={};const record=(name,status,detail)=>{checks.push({name,status,...(detail?{detail}:{})});notify('[ENV] '+name+' '+status+(detail?': '+detail:''));};
 const step=async(name,fn)=>{const started=Date.now();try{const r=await fn();record(name,r?.reused?'REUSED':'READY');return true;}catch(e){const status=/disabled by operator|policy|permission denied|EACCES|EPERM/i.test(e.message)?'BLOCKED':/checksum|invalid.*(?:cache|file size)|cache invalid/i.test(e.message)?'INVALID':/version.*differ|!=|incompatible/i.test(e.message)?'INCOMPATIBLE':'PENDING';issues.push({name,error:e.message,status});record(name,status,e.message);return false;}finally{notify(`[PROFILE] env/${name} | ${((Date.now()-started)/1000).toFixed(3)}s`);}};
 notify('[ENV] System preflight '+JSON.stringify(preflight));
 const cli=path.join(root,'node_modules','@remotion','cli','remotion-cli.js');
 const captionCache=path.resolve(process.env.MG_CAPTION_CACHE??path.join(os.homedir(),'.motiongraphic-caption'));
 const captionPaths=[path.join(captionCache,'opensans'),path.join(captionCache,'runtime-4.0.538'),path.join(captionCache,'whisper-1.5.5')];
 const browserPaths=[path.join(root,'node_modules/.remotion/chrome-headless-shell'),cli];
 const hint=(name,paths,action)=>{
  if(!editingHintsDir||checkOnly||verifyRuntime||renderOnly)return action();
  const signature=()=>sha256(JSON.stringify([process.version,process.platform,process.arch,treeIdentity(paths),
   ...['package-lock.json','tools/environment-setup.mjs','tools/startup-runtime-cache.mjs','tools/vo-caption.mjs'].map(f=>sha256(fs.readFileSync(path.join(root,f)))),
   sha256(JSON.stringify(Object.entries(process.env).filter(([k])=>/^(MG_(CAPTION|FFMPEG|FFPROBE)|PATH$|PATHEXT$|SYSTEMROOT$|LOCALAPPDATA$|HOME$|USERPROFILE$|NODE_|REMOTION_)/i.test(k)).sort(([a],[b])=>a.localeCompare(b))))]));
  return provisionWithHint({file:path.join(editingHintsDir,name+'.json'),signature,action,notify:s=>notify('[ENV] '+name+': '+s)}).then(r=>{runtimeEvidence[name]=r.signature??null;return r;});
 };
 const depsOK=await step('Node/npm dependencies',()=>{const r=dependencies(root);if(!r.ok)throw Error(r.issues.slice(0,5).join('; ')+'; run npm run dev for locked dependency repair.');});
 let tools;
 const mediaOK=await step('FFmpeg / FFprobe',()=>{tools=checkOnly?['ffmpeg','ffprobe'].map(n=>discoverMediaTool(n)):media();for(const t of tools)if(!t.ok)throw Error(mediaToolDetails(t).error);});
 if(mediaOK&&!checkOnly&&!editingOnly)await step('Media encode/probe smoke',()=>mediaSmoke(tools));else record('Media encode/probe smoke',mediaOK?'NOT VERIFIED':'SKIPPED','No functional media claim');
 await step('SFX library',()=>execute(process.execPath,[path.join(root,'tools/sfx-local.mjs'),'verify'],{cwd:root}));
 await step('Local font library',async()=>{const dest=path.join(root,'library/fonts/official');if(!fs.existsSync(dest)&&!checkOnly)await fonts(root);verify(dest);});
 if(checkOnly){await step('ASR cache integrity',async()=>{const d=await inspectAsr();notify('[ENV] ASR cache '+JSON.stringify(d));if(!d.ok)throw Error(d.issues.join('; '));});record('Remotion browser','NOT VERIFIED','No download or launch in --check');}
 else{
  if(!renderOnly){const cache=path.resolve(process.env.MG_CAPTION_CACHE??path.join(os.homedir(),'.motiongraphic-caption'));
   await step('Whisper / model / Open Sans',()=>hint('caption-provisioning',[path.join(cache,'opensans'),path.join(cache,'runtime-4.0.538'),path.join(cache,'whisper-1.5.5'),...(tools??[]).filter(t=>t.ok&&t.cmd).map(t=>fs.realpathSync(t.cmd))],()=>execute(process.execPath,[path.join(root,'tools/vo-caption.mjs'),'setup','small'],{cwd:root})));}else record('Whisper / model / Open Sans','SKIPPED','Render-only setup');
  if(depsOK){const browser=await step('Remotion browser',()=>hint('browser-provisioning',[path.join(root,'node_modules/.remotion/chrome-headless-shell'),cli],()=>execute(process.execPath,[cli,'browser','ensure'],{cwd:root})));
   if(browser&&!editingOnly&&(verifyRuntime||editingHintsDir&&!renderOnly))await step('Browser launch smoke',()=>hint('browser-smoke',browserPaths,()=>execute(process.execPath,['--input-type=module','-e',"import {openBrowser} from '@remotion/renderer'; const b=await openBrowser('chrome',{}); await b.close({silent:true});"],{cwd:root,timeout:90000})));
   else record('Browser launch smoke','NOT VERIFIED','Provisioning is not a launch or render test');
  }else record('Remotion browser','SKIPPED','Dependency integrity failed');
  if(!renderOnly&&!editingOnly&&(verifyRuntime||editingHintsDir)&&!issues.some(x=>x.name==='Whisper / model / Open Sans'))await step('ASR smoke (silent fixture)',()=>hint('asr-smoke',[...captionPaths,...(tools??[]).filter(t=>t.ok&&t.cmd).map(t=>fs.realpathSync(t.cmd))],()=>execute(process.execPath,[path.join(root,'tools/vo-caption.mjs'),'smoke'],{cwd:root,timeout:180000})));
  else record('ASR smoke','NOT VERIFIED','Use Smart Maintenance; no speech accuracy or listening claim');
 }
 let handoff={ok:false,status:'NOT CHECKED'};
 if(previewRuntime&&!renderOnly){const started=Date.now();try{handoff=await previewRuntime(root,{checkOnly,signal,notify});}catch(e){handoff={ok:false,status:'PENDING',reason:e.message};}
  record('ChatGPT Linux offline dependencies',handoff.ok?(handoff.reused?'REUSED':'READY'):handoff.status,handoff.ok?'Package tree only; native cloud render NOT VERIFIED':handoff.reason);notify(`[PROFILE] env/ChatGPT Linux runtime | ${((Date.now()-started)/1000).toFixed(3)}s`);}
 const ready=n=>['READY','REUSED'].includes(checks.find(c=>c.name===n)?.status);
 const failedStep=n=>issues.some(x=>x.name===n);
 const readiness={editing:depsOK&&ready('Local font library')&&ready('SFX library')?'STATIC PREREQUISITES READY':'PENDING',render:failedStep('Browser launch smoke')?'PENDING (browser launch failed)':mediaOK&&ready('Media encode/probe smoke')&&ready('Remotion browser')?(ready('Browser launch smoke')?(checks.find(c=>c.name==='Browser launch smoke').status==='REUSED'?'BROWSER SMOKE RECEIPT REUSED (native render not verified)':'BROWSER SMOKE PASS (native render not verified)'):'PROVISIONED (native render not verified)'):'NOT VERIFIED / PENDING',asr:failedStep('ASR smoke (silent fixture)')?'PENDING (ASR smoke failed)':ready('ASR smoke (silent fixture)')?(checks.find(c=>c.name==='ASR smoke (silent fixture)').status==='REUSED'?'ASR SMOKE RECEIPT REUSED (speech accuracy not verified)':'SMOKE PASS (speech accuracy not verified)'):ready('Whisper / model / Open Sans')||ready('ASR cache integrity')?'PROVISIONED (transcription not verified)':'NOT VERIFIED / PENDING'};
 readiness.chatgptPreview=handoff.ok?'OFFLINE DEPENDENCIES READY (cloud render NOT VERIFIED)':handoff.status;
 notify('[ENV] Readiness '+JSON.stringify(readiness));return {ok:issues.length===0,issues,checks,readiness,handoff,preflight,runtimeEvidence,mediaPaths:(tools??[]).filter(t=>t.ok).map(t=>t.cmd)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const args=process.argv.slice(2);if(args.some(a=>!['--check','--render','--verify-runtime'].includes(a))||args.length>1){console.error('Use --check, --render, --verify-runtime or no arguments');process.exitCode=2;}else try{if(!args.includes('--check'))enterWorkspace(ROOT);const r=await setupEnvironment({checkOnly:args.includes('--check'),renderOnly:args.includes('--render'),verifyRuntime:args.includes('--verify-runtime')});if(!r.ok||(!args.includes('--render')&&!r.handoff.ok))process.exitCode=1;}catch(e){console.error('[ENV] '+e.message);process.exitCode=1;}
}
