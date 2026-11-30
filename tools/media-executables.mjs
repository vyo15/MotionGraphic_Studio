/** Shared, read-only executable discovery. No shell, network, PATH mutation or installation. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const names=['ffmpeg','ffprobe'];
const envValue=(env,key)=>env[key]??Object.entries(env).find(([k])=>k.toLowerCase()===key.toLowerCase())?.[1];
const stripQuotes=s=>String(s??'').trim().replace(/^"(.*)"$/,'$1');
const isFile=f=>{try{return fs.statSync(f).isFile();}catch{return false;}};
const dirs=f=>{try{return fs.readdirSync(f,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}));}catch{return [];}};

/** Options are injectable for deterministic Windows-layout tests on other OSes. */
export function discoverMediaTool(name,{env=process.env,platform=process.platform,root=ROOT,allowRemotion=false,probe=spawnSync}={}){
 if(!names.includes(name))throw Error('Unknown media tool: '+name);
 const win=platform==='win32',exe=name+(win?'.exe':''),key='MG_'+name.toUpperCase(),override=stripQuotes(envValue(env,key));
 const candidates=[],attempts=[],seen=new Set();
 const add=(cmd,via,pre=[])=>{if(!path.isAbsolute(cmd))return;const id=JSON.stringify([win?cmd.toLowerCase():cmd,pre]);if(!seen.has(id)){seen.add(id);candidates.push({cmd,via,pre});}};
 // An explicit override is authoritative. A broken override is reported, never silently replaced.
 if(override){if(!path.isAbsolute(override))return {ok:false,name,attempts:[{via:key,cmd:override,error:'Use an absolute executable path'}]};add(override,key);}
 else{
  // Resolve PATH entries ourselves rather than relying on Windows executable lookup in npm.
  // Do not search empty/relative PATH entries or the current working directory.
  const pathValues=Object.entries(env).filter(([k])=>win?k.toLowerCase()==='path':k==='PATH').map(([,v])=>v);
  for(const value of pathValues)for(const item of String(value??'').split(win?';':':')){const folder=stripQuotes(item);if(path.isAbsolute(folder))add(path.join(folder,exe),'PATH');}
  if(win){
   // WinGet portable packages (current user and machine scope). No username or build version hardcoded.
   const local=stripQuotes(envValue(env,'LOCALAPPDATA')),programFiles=stripQuotes(envValue(env,'ProgramFiles'));
   // Exact, operator-provisioned portable location outside the repo; no download or PATH edits.
   if(local&&path.isAbsolute(local))add(path.join(local,'MotionGraphicStudio','ffmpeg','bin',exe),'approved portable directory');
   const bases=[local&&path.join(local,'Microsoft','WinGet'),programFiles&&path.join(programFiles,'WinGet')].filter(b=>b&&path.isAbsolute(b));
   for(const base of bases){
    const packages=path.join(base,'Packages');
    for(const pkg of dirs(packages).filter(n=>/^Gyan\.FFmpeg(?:\.[a-z0-9-]+)?_/i.test(n)||/^BtbN\.FFmpeg(?:\.[a-z0-9-]+)?_/i.test(n))){
     const folder=path.join(packages,pkg);add(path.join(folder,'bin',exe),'WinGet package');add(path.join(folder,exe),'WinGet package');
     for(const child of dirs(folder).filter(n=>/^ffmpeg(?:[-_.]|$)/i.test(n))){add(path.join(folder,child,'bin',exe),'WinGet package');add(path.join(folder,child,exe),'WinGet package');}
    }
    add(path.join(base,'Links',exe),'WinGet link');
   }
  }
  // Retain existing QA-only fallback, using the installed CLI directly instead of npx/shell.
  if(allowRemotion){const cli=path.join(root,'node_modules','@remotion','cli','remotion-cli.js');if(isFile(cli))add(process.execPath,'local Remotion CLI',[cli,name]);}
 }
 for(const tool of candidates){
  if(!isFile(tool.cmd)){if(override)attempts.push({...tool,error:'Executable file not found'});continue;}
  try{
   const r=probe(tool.cmd,[...tool.pre,'-version'],{encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','pipe'],timeout:10000,maxBuffer:1024*1024,env,shell:false});
   if(!r.error&&r.status===0){return {ok:true,name,...tool,attempts};}
   attempts.push({...tool,error:r.error?.message??`exit ${r.status??r.signal??'unknown'}`});
  }catch(e){attempts.push({...tool,error:e.message});}
 }
 return {ok:false,name,attempts};
}
export function mediaToolError(tool){return `${tool.name} unavailable; ${tool.attempts.map(a=>`${a.via}: ${a.cmd} (${a.error})`).join('; ')||'no executable found in absolute PATH, approved portable directory or supported WinGet locations'}. Install FFmpeg or set MG_${tool.name.toUpperCase()} to an absolute executable path.`;}
export function requireMediaTool(name,options){const tool=discoverMediaTool(name,options);if(!tool.ok)throw Error(mediaToolError(tool));return tool;}
export function mediaToolDetails(tool){return tool.ok?{path:tool.cmd,via:tool.via}:{error:mediaToolError(tool)};}
