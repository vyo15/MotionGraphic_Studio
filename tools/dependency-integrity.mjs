/** Canonical npm readiness for dev/menu/doctor. No global installs or shell lookup. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
export function resolveNpmCli({env=process.env,execPath=process.execPath}={}){
 const bin=path.dirname(execPath);
 for(const f of [env.npm_execpath,path.join(bin,'node_modules/npm/bin/npm-cli.js'),path.join(bin,'../lib/node_modules/npm/bin/npm-cli.js')]){
  if(!f||!path.isAbsolute(f)||path.basename(f)!=='npm-cli.js')continue;
  try{if(fs.statSync(f).isFile())return f;}catch{}
 }
 throw Error('npm CLI not found beside Node or npm_execpath; install approved Node LTS/npm or run npm run dev.');
}
export function inspectDependencies(root,{npm,probe=spawnSync,notify=()=>{}}={}){
 const issues=[];
 const phase=(label,fn)=>{notify('[ENV] Dependency: '+label+'...');const start=Date.now();try{return fn();}finally{notify(`[PROFILE] dependency/${label} | ${((Date.now()-start)/1000).toFixed(3)}s`);}};
 try{
  const {pkg,lock}=phase('read lockfile',()=>({pkg:read(path.join(root,'package.json')),lock:read(path.join(root,'package-lock.json'))}));
  if(!lock.packages?.[''])throw Error('Missing package-lock root');
  for(const group of ['dependencies','devDependencies']){
   const spec=pkg[group]??{},locked=lock.packages?.['']?.[group]??{};
   if(JSON.stringify(Object.entries(spec).sort())!==JSON.stringify(Object.entries(locked).sort()))throw Error('Source package/lock mismatch: '+group);
  }
  // Every required physical lock entry, including nested transitives. Platform-specific
  // optional packages are handled by npm ls and runtime probes, not demanded on all OSes.
  phase('physical package versions',()=>{for(const [rel,meta] of Object.entries(lock.packages??{})){
   if(!rel||meta.optional||meta.devOptional||meta.link)continue;
   if(!rel.startsWith('node_modules/')||rel.split('/').includes('..'))throw Error('Unexpected lock package path: '+rel);
   if(meta.os&&!meta.os.includes(process.platform)||meta.cpu&&!meta.cpu.includes(process.arch))continue;
   try{const actual=read(path.join(root,rel,'package.json'));if(actual.version!==meta.version)issues.push(`${rel}: ${actual.version} != ${meta.version}`);}catch{issues.push(`${rel}: missing or unreadable`);}
  }
  for(const f of ['node_modules/@remotion/cli/remotion-cli.js','node_modules/typescript/bin/tsc'])if(!fs.existsSync(path.join(root,f)))issues.push(f+' missing');});
  if(!issues.length){
   const r=phase('npm ls offline',()=>probe(process.execPath,[npm??resolveNpmCli(),'ls','--all','--offline','--json','--include=dev'],{cwd:root,encoding:'utf8',windowsHide:true,shell:false,timeout:60000,maxBuffer:16*1024*1024}));
   if(r.error||r.status!==0)issues.push('npm dependency tree: '+(r.error?.message??String(r.stderr||r.stdout||r.status).slice(0,1200)));
   else {const smoke=phase('runtime import and esbuild',()=>probe(process.execPath,['-e',"for(const n of ['react','react-dom','remotion','typescript','@remotion/renderer'])require(n); require('esbuild').transformSync('const x: number = 1',{loader:'ts'});"],{cwd:root,encoding:'utf8',windowsHide:true,shell:false,timeout:30000,maxBuffer:1024*1024}));if(smoke.error||smoke.status!==0)issues.push('npm runtime import/esbuild probe: '+(smoke.error?.message??String(smoke.stderr||smoke.status).slice(0,1200)));}
  }
  return {ok:!issues.length,issues,repairable:true};
 }catch(e){return {ok:false,issues:[e.message],repairable:false};}
}
export function ensureDependencies(root,{inspect=inspectDependencies,npm,execute=spawnSync,notify=console.log}={}){
 const before=inspect(root,{npm,notify});if(before.ok)return {repaired:false};
 if(!before.repairable)throw Error(before.issues.join('; '));
 try{const st=fs.lstatSync(path.join(root,'node_modules'));if(st.isSymbolicLink()||!st.isDirectory())throw Error('Refusing npm ci on linked/non-directory node_modules; inspect the location first.');}catch(e){if(e.code!=='ENOENT')throw e;}
 notify('[ENV] npm dependency repair required: '+before.issues.slice(0,5).join('; '));
 const r=execute(process.execPath,[npm??resolveNpmCli(),'ci','--no-audit','--no-fund','--include=dev'],{cwd:root,stdio:'inherit',windowsHide:true,shell:false,timeout:900000});
 if(r.error||r.status!==0)throw Error('npm ci failed: '+(r.error?.message??r.status));
 const after=inspect(root,{npm,notify});if(!after.ok)throw Error('npm ci finished but dependency integrity failed: '+after.issues.slice(0,5).join('; '));
 return {repaired:true};
}
