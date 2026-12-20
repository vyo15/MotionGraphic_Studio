/** Shared runtime gates. No test suite, render, cleanup or approval mutation. */
import { projectFolders } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {redactSecrets} from './credential-security.mjs';
import {ROOT} from './menu-helper.mjs';
import {ensureExportDirs} from './export-paths.mjs';
export const STATIC_GATE_TIMEOUT_MS=300000;
export const STATIC_GATES=[['Creative module integrity','check-skill-integrity.mjs'],['Registrasi','check-sync-state.mjs'],['Strict TypeScript','check-typescript.mjs'],['Source dan aset','validate-library.mjs'],['Sintaks','check-source-syntax.mjs'],['Teks dan style','check-direct-studio-text.mjs'],['Native editable','qa-native-editable.mjs'],['Layout','check-layout-flow.mjs']];
/** Shared read-only gate plan for startup, handoff and full maintenance QA. */
export function staticGatePlan(root=ROOT,{full=false,excluded=new Set()}={}){
 const gates=STATIC_GATES.map(([label,script])=>({label,script,args:[]}));
 const drafts=[];
 const extra=[];
 const projects=path.join(root,'projects');
 for(const d of projectFolders(root)){
  const dir=d.dir,mf=d.manifest;
  if(!fs.existsSync(mf))continue;
  const stage=JSON.parse(fs.readFileSync(mf,'utf8')).productionStage;
  if(stage==='review')gates.push({label:'Production gate '+d.name,script:'validate-addon.mjs',args:[dir,'--production','--syntax']});
  else if(stage==='draft')drafts.push(d.name);
  if(full&&!excluded.has(d.slug)&&stage!=='review'){
   extra.push({label:'Sound '+d.name,script:'qa-sound-cues.mjs',args:[dir,'--strict']});
   if(fs.existsSync(path.join(dir,'production','spatial-plan.json')))extra.push({label:'Spatial '+d.name,script:'qa-spatial.mjs',args:[dir]});
  }
 }
 if(full)gates.push(
  {label:'Release',script:'check-release.mjs',args:[]},
  {label:'Legacy editable inventory',script:'check-editability.mjs',args:['--strict']},
  {label:'Layer instances',script:'check-layer-instances.mjs',args:[]},
  {label:'Motion plans',script:'qa-motion-plan.mjs',args:['--all']},
  {label:'Approval state',script:'production-scope.mjs',args:[]},
  {label:'Approval board freshness',script:'scene-approval-board.mjs',args:['--all','--check']},
  {label:'SFX library',script:'sfx-local.mjs',args:['verify']},...extra);
 return {gates,drafts};
}
/** Read-only summary for doctor/maintenance. Only authored PROFILE lines are parsed. */
export function latestStartupProfile(logs){
 try{const entries=fs.readdirSync(logs,{withFileTypes:true}).filter(e=>e.isFile()&&/^Studio-startup-.*\.log$/.test(e.name)).map(e=>({file:path.join(logs,e.name),mtime:fs.statSync(path.join(logs,e.name)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime);
 for(const {file} of entries.slice(0,10)){if(fs.statSync(file).size>32*1024*1024)continue;const rows=[...fs.readFileSync(file,'utf8').matchAll(/^\[PROFILE\] ([^\r\n|]+) \| (\d+(?:\.\d+)?)s[ \t]*\r?$/gm)].map(m=>({label:m[1],seconds:Number(m[2])}));if(rows.length)return {file,rows};}return null;
 }catch{return null;}
}
export function printStartupProfile(logs,notify=console.log){const p=latestStartupProfile(logs);if(!p){notify('[PROFILE] No measured startup profile yet.');return;}notify('[PROFILE] '+p.file);for(const r of p.rows)notify(`[PROFILE] ${r.label}: ${r.seconds.toFixed(3)}s`);}
/** Parent launcher owns the clock; synchronous child gates cannot freeze it.
 * Activity is elapsed time only, never a fabricated completion percentage. */
export function createPreparationHeartbeat({notify=console.log,now=Date.now,intervalMs=5000}={}){
 let label='Initial preflight',started=now(),last=started;
 return {activity(event){if(event?.kind!=='studio-preparation-activity')return;
  if(event.action==='begin'&&typeof event.label==='string'){label=event.label;started=last=now();}
  else if(event.action==='pulse'){last=now();}
  else if(event.action==='end'){label=null;last=now();}
 },tick(){const t=now();if(!label||t-last<intervalMs)return;last=t;notify(`[STUDIO] CHECKING ${label} | ${((t-started)/1000).toFixed(1)}s elapsed | waiting for actual result`);}};
}
export function createPreflightLog(name='Studio-startup.log',{activity=()=>{},compact=false}={}){
 const file=path.join(ensureExportDirs().logs,name.replace(/\.log$/, '')+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,8)+'.log');
 fs.writeFileSync(file,`[${new Date().toISOString()}] ${name}\n`);
 const results=[];
 const run=(label,script,args=[])=>{
  const started=Date.now();if(!compact)console.log('[STUDIO] '+label+'...');activity('begin',label);
  try{const r=spawnSync(process.execPath,[path.join(ROOT,'tools',script),...args],{cwd:ROOT,encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true,timeout:STATIC_GATE_TIMEOUT_MS});
  fs.appendFileSync(file,`\n=== ${label} ===\n${redactSecrets([r.stdout,r.stderr,r.error?.message].filter(Boolean).join('\n'))}\nexit=${r.status}\n`);
  const ok=r.status===0&&!r.error&&!r.signal;
  results.push({label,script,status:ok?'PASS':'FAIL',durationSeconds:(Date.now()-started)/1000,exitCode:r.status,signal:r.signal??null,output:redactSecrets([r.stdout,r.stderr,r.error?.message,r.signal].filter(Boolean).join('\n'))});
  if(!ok){if(!compact)console.error(`[GAGAL] ${label}\n${redactSecrets([r.stdout,r.stderr,r.error?.message,r.signal].filter(Boolean).join('\n')||'Proses berhenti')}\nLog: ${file}`);throw Object.assign(Error(`${label} gagal`),{gateResult:results.at(-1)})}
  const warning=redactSecrets(r.stderr).trim();
  if(warning&&!compact)console.warn(`[PERHATIAN] ${label}:\n${warning}`);
  const secs=((Date.now()-started)/1000).toFixed(2);if(!compact)console.log('[STUDIO] '+label+' OK | '+secs+'s');fs.appendFileSync(file,'duration_s='+secs+'\n'+`[PROFILE] gate/${label} | ${secs}s\n`);
  return r;
  }finally{activity('end',label);}
 };
 const profile=(label,seconds)=>{const text=`[PROFILE] ${label} | ${seconds.toFixed(3)}s`;console.log(text);fs.appendFileSync(file,text+'\n');};
 const measure=async(label,fn)=>{const start=Date.now();activity('begin',label);try{return await fn();}finally{activity('end',label);profile(label,(Date.now()-start)/1000);}};
 const environmentLog=s=>{console.log(s);activity('pulse');if(s.startsWith('[PROFILE] '))fs.appendFileSync(file,s+'\n');};
 return {file,run,profile,measure,environmentLog,results,staticChecks({collect=false,full=false,excluded}={}){
  let plan;try{plan=staticGatePlan(ROOT,{full,excluded});}catch(e){if(!collect)throw e;results.push({label:'Static gate discovery',status:'FAIL',output:redactSecrets(e.message)});plan={gates:STATIC_GATES.map(([label,script])=>({label,script,args:[]})),drafts:[]};}
  const {gates,drafts}=plan;
  for(const {label,script,args} of gates){
   // Registry consumers cannot produce trustworthy readiness on stale inputs.
   if(collect&&results.some(r=>r.script==='check-sync-state.mjs'&&r.status==='FAIL'&&r.phase!=='EARLIER_ATTEMPT')&&['check-typescript.mjs','validate-library.mjs','check-layout-flow.mjs'].includes(script)){
    const message='Registrasi gagal; periksa ulang setelah sync. Tidak dijalankan.';results.push({label,script,status:'BLOCKED',output:message});fs.appendFileSync(file,`\n=== ${label} ===\n[BLOCKED] ${message}\n`);continue;
   }
   try{run(label,script,args);}catch(e){if(!collect||!e.gateResult)throw e;}
  }
  if(!compact)for(const name of drafts)console.log('[DRAFT] '+name+' — bukan preview produksi yang tervalidasi.');
  return results;
 }};
}
