#!/usr/bin/env node
/** One operator-facing setup entry. npm handles JS deps; use existing media discovery,
 * official Remotion ASR/font installer and browser CLI. No elevation or global PATH edits. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {discoverMediaTool,mediaToolDetails} from './media-executables.mjs';
import {installFonts,verifyFontPack} from './font-library.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function requireNode(version=process.versions.node){if(Number(version.split('.')[0])<22)throw Error('Node.js 22+ required; install an approved LTS release before npm.');}
function run(cmd,args,{cwd=ROOT,timeout=900000}={}){const r=spawnSync(cmd,args,{cwd,stdio:'inherit',windowsHide:true,shell:false,timeout});if(r.error||r.status!==0)throw Error(`${path.basename(cmd)}: ${r.error?.message??r.signal??'exit '+r.status}`);}
export function mediaSetup({platform=process.platform,env=process.env,discover=discoverMediaTool,execute=run}={}){
 const names=['ffmpeg','ffprobe'];const inspect=()=>names.map(n=>discover(n,{platform,env}));let results=inspect();
 if(results.every(x=>x.ok))return results;
 if(platform!=='win32')throw Error('FFmpeg/FFprobe missing; use approved OS package manager (no automatic sudo).');
 if(names.some(n=>Object.entries(env).some(([k,v])=>k.toUpperCase()==='MG_'+n.toUpperCase()&&v)))throw Error('Explicit MG_FFMPEG/MG_FFPROBE override must be repaired; no silent replacement.');
 if(env.MG_ALLOW_WINGET==='0')throw Error('WinGet provisioning disabled by operator.');
 const envValue=k=>Object.entries(env).find(([name])=>name.toUpperCase()===k)?.[1];const local=envValue('LOCALAPPDATA')??'';const folders=[local&&path.join(local,'Microsoft','WindowsApps'),...String(envValue('PATH')??'').split(';')].map(f=>f.trim().replace(/^"(.*)"$/,'$1')).filter(f=>f&&path.isAbsolute(f));
 const winget=folders.map(f=>path.join(f,'winget.exe')).find(f=>fs.existsSync(f));if(!winget)throw Error('WinGet unavailable; obtain approved IT FFmpeg portable binaries, place both ffmpeg.exe and ffprobe.exe in %LOCALAPPDATA%\\MotionGraphicStudio\\ffmpeg\\bin (or set absolute MG_FFMPEG/MG_FFPROBE), then retry. No automatic download.');
 execute(winget,['install','--id','Gyan.FFmpeg','--exact','--source','winget','--scope','user','--disable-interactivity','--accept-package-agreements','--accept-source-agreements']);
 results=inspect();if(!results.every(x=>x.ok))throw Error('FFmpeg install did not produce usable FFmpeg and FFprobe. Check policy or reopen terminal.');return results;
}
export async function setupEnvironment({root=ROOT,checkOnly=false,renderOnly=false,media=mediaSetup,execute=run,fonts=installFonts,verify=verifyFontPack,notify=console.log}={}){
 requireNode();const issues=[];const step=async(name,fn)=>{try{await fn();notify('[ENV] '+name+' READY');}catch(e){issues.push({name,error:e.message});notify('[ENV] '+name+' PENDING: '+e.message);}};
 const cli=path.join(root,'node_modules','@remotion','cli','remotion-cli.js');
 await step('Node/npm dependencies',()=>{if(!fs.existsSync(cli)||!fs.existsSync(path.join(root,'node_modules/typescript/package.json')))throw Error('Run npm install (or npm run dev with npm available)');});
 await step('FFmpeg / FFprobe',()=>{const result=checkOnly?['ffmpeg','ffprobe'].map(n=>discoverMediaTool(n)):media();for(const t of result)if(!t.ok)throw Error(mediaToolDetails(t).error);});
 await step('SFX library',()=>execute(process.execPath,[path.join(root,'tools/sfx-local.mjs'),'verify'],{cwd:root}));
 await step('Local font library',async()=>{const dest=path.join(root,'library/fonts/official');if(!fs.existsSync(dest)&&!checkOnly)await fonts(root);verify(dest);});
 if(!checkOnly){
  if(!renderOnly)await step('Whisper / model / Open Sans',()=>execute(process.execPath,[path.join(root,'tools/vo-caption.mjs'),'setup','small'],{cwd:root}));
  await step('Remotion browser',()=>execute(process.execPath,[cli,'browser','ensure'],{cwd:root}));
 }else {const {captionDoctor}=await import('./vo-caption.mjs');const d=captionDoctor('small');notify('[ENV] ASR availability (presence only): '+JSON.stringify(d));await step('ASR cache presence',()=>{if(!d.font||!d.runtimePackage||!d.whisperFolderPresent||!d.modelFilePresent)throw Error('ASR/font cache incomplete');});notify('[ENV] Browser launch not tested; use Check & Repair Environment for provisioning.');}
 return {ok:issues.length===0,issues};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const args=process.argv.slice(2);if(args.some(a=>!['--check','--render'].includes(a))||args.length>1){console.error('Use --check, --render or no arguments');process.exitCode=2;}else try{const r=await setupEnvironment({checkOnly:args.includes('--check'),renderOnly:args.includes('--render')});if(!r.ok)process.exitCode=1;}catch(e){console.error('[ENV] '+e.message);process.exitCode=1;}
}
