#!/usr/bin/env node
/** ZIP native Node streaming: satu proses, satu sesi input, tanpa PowerShell/WinRAR. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {registeredProjectDirectory, projectFolders} from './project-paths.mjs';
import {ROOT,readCatalog,chooseZipArgs} from './menu-helper.mjs';
import {createInterface} from 'node:readline/promises';
import {ensureExportDirs,availableFile,timestamp,backupTimestamp} from './export-paths.mjs';
import {collectEntries,createZip,progressLogger} from './zip-core.mjs';
import {inspectRelease} from './check-release.mjs';
import {createPreflightLog} from './studio-preflight.mjs';
import {masterSources,masterEntries,entrySignature,exportIgnoreName,engineSourceNames,verifyEngineAssets,ignoreRelative,selectContextEntries,contextIdentity,masterAuditEntries,masterAuditInventory} from './master-export-inputs.mjs';
import {randomUUID} from 'node:crypto';
import {refreshAutoVoAsr,validateHandoffAsr} from './auto-vo-asr.mjs';
import {acquireProductionLock,enterWorkspace} from './production-lock.mjs';
import {inspectZip} from './zip-preflight.mjs';
import {redactSecrets} from './credential-security.mjs';
import {verifyFontPack} from './font-library.mjs';
import {loadLibrary} from './sfx-local.mjs';
import {lifecycleSnapshot} from './list-videos.mjs';
import {previewHandoff} from './chatgpt-preview-runtime.mjs';
import {studioHandoffEvidence} from './studio-source-integrity.mjs';
import {storageOverview,generatedMirrorAudit} from './project-storage.mjs';

const IGNORE=exportIgnoreName;
const controller=new AbortController();
process.on('SIGINT',()=>{console.error('\n[ZIP] Permintaan batal diterima, membersihkan file sementara...');controller.abort()});
const report=progressLogger();
let activeHandoffLog=null;
const assert=(ok,message)=>{if(!ok)throw Error(message)};
const exportDirs=()=>ensureExportDirs();
// Only quality/preflight failures may produce a repair-only handoff. Unsafe
// source, lock conflicts, cancellation, packing and integrity failures remain fatal.
class HandoffValidationError extends Error {constructor(message,log,sourceSignature){super(message);this.log=log;this.sourceSignature=sourceSignature;}}
function validationFailure(log,message,sourceSignature=null){throw new HandoffValidationError(message,log,sourceSignature);}
function failed(log){return log.results.some(r=>r.phase!=='EARLIER_ATTEMPT'&&['FAIL','BLOCKED'].includes(r.status));}
function checkForHandoff(log,{release=false}={}){
 if(release)try{log.run('Versi Master','check-release.mjs');}catch(e){if(!e.gateResult)throw e;}
 log.staticChecks({collect:true});
}
async function handoff(scope=null,options={}){
 try{return await chatgptZip(scope,options)}catch(e){
  if(!(e instanceof HandoffValidationError)||controller.signal.aborted)throw e;
  console.warn('[ZIP] Ada temuan validasi; laporan lengkap akan disertakan. Finalisasi belum lulus.');
  return diagnosticZip(scope,{...options,existingLog:e.log,expectedSignature:e.sourceSignature,reason:e.message});
 }
}
// One destination policy for normal and repair handoff. Historical archives remain untouched.
function handoffLocation(scope,{masterOnly=false,repair=false}={}){
 const dirs=exportDirs();
 const project=scope&&scope!=='new'?projectFolders(ROOT).find(p=>p.slug===scope):null;
 const style=project?.style??null;
 const group=project?.channel?project.relative.split('/')[1]:style;
 const parts=masterOnly||scope===null?['Master']:['Projects',...(group?[group]:[]),scope==='new'?'New-Project':scope];
 let dest=dirs.root;
 for(const part of parts){dest=path.join(dest,part);fs.mkdirSync(dest,{recursive:true});const st=fs.lstatSync(dest);assert(st.isDirectory()&&!st.isSymbolicLink(),'Unsafe handoff destination: '+dest);}
 const label=masterOnly?'MASTER':scope??'FULL';
 const base=repair?`CHATGPT-${label.toUpperCase()}-DIAGNOSTIC-${backupTimestamp()}`:masterOnly?`CHATGPT-MASTER-v${readMetadata('package.json')?.version??'unknown'}-${backupTimestamp()}`:scope===null?`MotionGraphic-Studio-Backup-v${readMetadata('package.json')?.version??'unknown'}-${backupTimestamp()}`:`CHATGPT-CONTEXT-${scope}-${backupTimestamp()}`;
 return {style,dest,out:availableFile(dest,base,'.zip')};
}
function readMetadata(rel){try{return JSON.parse(fs.readFileSync(path.join(ROOT,rel),'utf8'));}catch{return null;}}
function contextDocument(scope,masterOnly,style,selected,identity,repair=false){
 const pkg=readMetadata('package.json'),caps=readMetadata('contracts/studio-capabilities.json');
 return {schemaVersion:1,status:'CONTEXT_ONLY_NOT_BACKUP',packageType:masterOnly?'MASTER_CONTEXT':scope==='new'?'NEW_PROJECT_CONTEXT':'PROJECT_CONTEXT',scope:masterOnly?'master':scope,style,masterVersion:pkg?.version??null,remotionVersion:pkg?.dependencies?.remotion??null,identity,creativeModuleHashes:caps?.creativeModuleIntegrity?.modules??null,omittedProjects:selected.omittedProjects,generatedRegistryOmitted:true,assetPolicy:masterOnly?'Master source, shared library and unclassified safe workspace files retained for audit; exclusions listed in MASTER-EXPORT-INVENTORY.json; project sources omitted.':'Active shared audition WAVs, catalogs, fonts and selected project bytes retained losslessly. Shared SFX archival originals omitted; paths/hashes are not evidence of local availability.',omittedAssets:selected.omittedAssets,omittedAssetBytes:selected.omittedAssetBytes,...(masterOnly?{exportInventory:'MASTER-EXPORT-INVENTORY.json'}:{}),repairOnly:repair,validationReport:'CHATGPT-HANDOFF-REPORT.json',usage:'Read CHATGPT-READ-FIRST.md and CHATGPT-HANDOFF-REPORT.json. FILE CHANGE ONLY against actual source; do not replace Master with this context. Full backup required for cross-project audit.'};
}
async function jsonEntry(temp,name,doc){const file=path.join(temp,name);fs.writeFileSync(file,JSON.stringify(doc,null,2)+'\n');return collectEntries([{absolute:file,name:'MotionGraphic-Studio/'+name}]);}
// Only static checks are rerun below; unresolved ASR findings are not retired.
function earlierAttempt(log){for(const r of log.results)if(!['ASR refresh','ASR freshness','Smart Sync (generated only)'].includes(r.label))r.phase='EARLIER_ATTEMPT';}
async function reportEntries(temp,log,{scope,masterOnly,identity,selected,repair,reason,runtime}){
 const checks=log.results.map(r=>({...r,output:redactSecrets(r.output??'')}));
 const current=checks.filter(r=>r.phase!=='EARLIER_ATTEMPT');
 const doc={schemaVersion:1,createdAt:new Date().toISOString(),scope:masterOnly?'master':scope??'full',packageType:masterOnly?'MASTER_CONTEXT':scope==='new'?'NEW_PROJECT_CONTEXT':scope?'PROJECT_CONTEXT':repair?'FULL_DIAGNOSTIC':'FULL_BACKUP',identity,omittedProjects:selected?.omittedProjects??[],status:repair?'REPAIR_ONLY':'STATIC_HANDOFF_PASS',productionApproval:false,reason:reason??null,validationScope:'Global shared static checks on exporting PC, not just the selected project. Other project source may be omitted.',checks,summary:Object.fromEntries(['PASS','FAIL','BLOCKED'].map(s=>[s,current.filter(r=>r.status===s).length])),runtime:runtime??'NOT_PROVISIONED_DIAGNOSTIC',studioRevision:studioHandoffEvidence(ROOT),notRun:['Full regression','Native render / GUI / listening',...(repair?['ASR refresh / runtime provisioning not certified for repair snapshot']:[])],transcript:redactSecrets(fs.readFileSync(log.file,'utf8')),routing:'Start from current FAIL/BLOCKED and source owner; earlier attempts are history. Group related failures only after checking source and dependencies. Compare verified fixes before repeating; do not edit generated registry or reset ACC. If source is omitted request selected Project ZIP, not a speculative fix.'};
 return jsonEntry(temp,'CHATGPT-HANDOFF-REPORT.json',doc);
}
function publishedHandoff(log,out,repair){
 const current=log.results.filter(r=>r.phase!=='EARLIER_ATTEMPT');
 const fail=current.filter(r=>r.status==='FAIL').length,blocked=current.filter(r=>r.status==='BLOCKED').length;
 console.log(`[ZIP BERHASIL] ${out}\n[QA] ${fail} pemeriksaan FAIL, ${blocked} BLOCKED. ${repair?'Perlu perbaikan; bukan production PASS.':'Static handoff selesai; bukan final QA.'}\n[ZIP] Laporan pemeriksaan ada di dalam ZIP. Upload paket ini ke ChatGPT.`);
 // Only this operation's temporary preflight transcript, after verified publication.
 // Preserve prior logs, startup/regression receipts, QA evidence, and failed export logs.
 try{fs.unlinkSync(log.file);}catch(e){console.warn('[ZIP] Log sementara tetap disimpan: '+log.file+' ('+e.code+')');}
}
async function pack(sources,out,{lean=false}={}){
  const collect=()=>collectEntries(sources,{ignoreNames:IGNORE,ignoreRelative:name=>ignoreRelative(name,lean)});
  const entries=await collect(),before=entrySignature(entries);
  console.log(`[ZIP] Menyiapkan ${entries.length} entri tanpa memuat seluruh file ke RAM.`);
  const pending=path.join(path.dirname(out),`.backup-${randomUUID()}.zip`);
  let result;
  try{result=await createZip(entries,pending,{signal:controller.signal,onProgress:report});inspectZip(pending);assert(before===entrySignature(await collect()),'Source changed during backup');fs.linkSync(pending,out);result.out=out;}finally{fs.rmSync(pending,{force:true});}
  console.log(`\n[ZIP BERHASIL] ${result.out} (${(result.compressedBytes/1048576).toFixed(2)} MB)`);
  console.log(`[ZIP] ${result.files} entri | Hasil dapat diekstrak sebagai folder utuh.`);
  return result;
}
async function videoZip(video){
  assert(video.projectDir,'Video tidak berada dalam projects/. Jalankan npm run sync.');
  const origin=registeredProjectDirectory(ROOT,video);
  const projectRoot=path.join(ROOT,'projects')+path.sep;
  assert(origin.startsWith(projectRoot),'Path project di luar projects/: '+video.projectDir);
  assert(fs.existsSync(path.join(origin,'motiongraphic-video.json')),'Manifest video tidak ditemukan: '+video.slug);
  const out=availableFile(exportDirs().videos,`${video.slug}-Backup-${backupTimestamp()}`,'.zip');
  console.log(`\n[ZIP VIDEO] ${video.title} (${video.id})`);
  return pack([{absolute:origin,name:video.slug}],out);
}
// Explicit legacy --studio export: independent, empty engine.
// It never mutates the user's active Master or projects.
async function engineOnlyZip(){
  verifyEngineAssets(ROOT);
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-engine-export-'));
  const target=path.join(temp,'MotionGraphic-Studio');
  const copy=(rel)=>{
    const from=path.join(ROOT,rel),to=path.join(target,rel);
    if(!fs.existsSync(from))return;
    fs.mkdirSync(path.dirname(to),{recursive:true});
    fs.cpSync(from,to,{recursive:true,filter:(entry)=>{
      const part=path.relative(ROOT,entry).replaceAll('\\','/');
      const bits=part.split('/');
      if(bits.some((n,i)=>IGNORE(n,'MotionGraphic-Studio/'+bits.slice(0,i+1).join('/'))))return false;
      if(part==='src/Root.tsx'||part==='library/.studio-generated-state.json')return false;
      // This registry and every media excerpt are private editorial evidence,
      // not runtime dependencies or engine documentation.
      if(/^docs\/visual\/benchmarks(?:\/|$)/i.test(part))return false;
      if(fs.lstatSync(entry).isSymbolicLink())throw Error('Linked source in engine export: '+part);
      return true;
    }});
  };
  try{
    for(const rel of engineSourceNames)copy(rel);
    const benchmarkDir=path.join(target,'docs','visual','benchmarks');
    fs.mkdirSync(benchmarkDir,{recursive:true});
    fs.writeFileSync(path.join(benchmarkDir,'catalog.json'),JSON.stringify({
      schemaVersion:1,status:'OMITTED_ENGINE_ONLY',sources:{},entries:{},
      note:'Private visual references and their provenance are not distributed with this engine. Import separately authorized benchmark references to verify reference claims.'
    },null,2)+'\n',{flag:'wx'});
    verifyFontPack(path.join(target,'library/fonts/official'));
    loadLibrary(target); // validate packaged PCM, source hashes and catalog before publishing
    fs.writeFileSync(path.join(target,'ENGINE-ONLY.json'),JSON.stringify({schemaVersion:1,status:'ENGINE_ONLY_DISTRIBUTION',testScope:'engine-smoke-only',visualBenchmarkStatus:'OMITTED_ENGINE_ONLY',sourcePolicy:'Core, starter CC0 dependencies and official fonts only; no project or personal preferences; not a full Master backup/regression.'},null,2)+'\n');
    fs.mkdirSync(path.join(target,'projects'),{recursive:true});
    fs.mkdirSync(path.join(target,'library/masuk'),{recursive:true});
    fs.mkdirSync(path.join(target,'public'),{recursive:true});
    fs.writeFileSync(path.join(target,'library/catalog.json'),'{'+'"schemaVersion":1,"videos":[]'+'}\n');
    // Regenerate Root.tsx from the same sync code as the real Master.
    const sync=spawnSync(process.execPath,[path.join(target,'tools','sync-projects.mjs')],{cwd:target,encoding:'utf8',timeout:20000});
    if(sync.status!==0)throw Error('Engine kosong gagal registrasi: '+(sync.stderr||sync.stdout));
    // No generated backups or mirror is necessary in the distributed empty engine.
    fs.rmSync(path.join(target,'library/backups'),{recursive:true,force:true});
    // Engine-only export must not ship any generated-studio state from export-time sync.
    // On the destination PC, the first sync will safely create a fresh state for its projects.
    fs.rmSync(path.join(target,'library/.studio-generated-state.json'),{force:true});
    fs.rmSync(path.join(target,'public/videos'),{recursive:true,force:true});
    const pkg=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
    const out=availableFile(exportDirs().master,`MotionGraphic-Studio-ENGINE-ONLY-v${pkg.version}-${timestamp()}`,'.zip');
    console.log('\n[ZIP ENGINE ONLY] Starter CC0/font; smoke subset, bukan regression penuh. Tanpa project/backup historis/preferensi; Master aktif tidak diubah.');
    return await pack([{absolute:target,name:'MotionGraphic-Studio'}],out,{lean:true});
  }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
async function studioZip({full=false}={}){
  const sources=masterSources(ROOT);
  const pkg=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
  const out=availableFile(exportDirs().master,`MotionGraphic-Studio-${full?'FULL':'WITH-PROJECTS'}-v${pkg.version}-${timestamp()}`,'.zip');
  console.log(`\n[ZIP MASTER] Seluruh project disertakan. Backup historis ${full?'disertakan':'dikecualikan'} dari ZIP.`);
  return pack(sources,out,{lean:!full});
}
// Read-only, complete active source audit. No generated sync, runtime provision,
 // ASR refresh, release gate or production approval. Same ZIP/credential checks.
async function workspaceAuditZip(){
 const dirs=exportDirs();
 const out=availableFile(dirs.master,`MotionGraphic-Studio-WORKSPACE-AUDIT-v${readMetadata('package.json')?.version??'unknown'}-${backupTimestamp()}`,'.zip');
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-workspace-audit-')),pending=path.join(dirs.master,`.audit-${randomUUID()}.zip`);
 try{
  const snapshot=await masterAuditEntries(ROOT),selected={entries:snapshot.entries,omittedProjects:[]},before=entrySignature(snapshot.entries);
  const inventory=masterAuditInventory(snapshot,selected,{scope:'workspace-audit'});
  const identity=await contextIdentity(snapshot.entries);
  const observe=fn=>{try{return {status:'OBSERVED',result:fn()};}catch(e){return {status:'BLOCKED',reason:redactSecrets(e.message)};}};
  const doc={schemaVersion:1,packageType:'WORKSPACE_AUDIT',status:'AUDIT_ONLY_NOT_PRODUCTION_NOT_BACKUP',createdAt:new Date().toISOString(),masterVersion:readMetadata('package.json')?.version??null,remotionVersion:readMetadata('package.json')?.dependencies?.remotion??null,identity,scope:'All active project source, canonical Master, shared originals and safe unclassified files; global registry retained as snapshot evidence.',excluded:'See MASTER-EXPORT-INVENTORY.json; generated mirror, git history, runtime/cache, output and historical/private archives not included.',storage:observe(()=>storageOverview(ROOT)),mirror:observe(()=>generatedMirrorAudit(ROOT)),qa:'NOT_RUN; no native runtime, sync, ASR, render, listening or approval claimed'};
  const additions=[...await jsonEntry(temp,'WORKSPACE-AUDIT.json',doc),...await jsonEntry(temp,'MASTER-EXPORT-INVENTORY.json',inventory)];
  await createZip([...snapshot.entries,...additions],pending,{signal:controller.signal,onProgress:report});
  inspectZip(pending);
  const latest=await masterAuditEntries(ROOT);
  assert(before===entrySignature(latest.entries)&&JSON.stringify(inventory)===JSON.stringify(masterAuditInventory(latest,{entries:latest.entries,omittedProjects:[]},{scope:'workspace-audit'}))&&JSON.stringify(identity)===JSON.stringify(await contextIdentity(latest.entries)),'Workspace source changed during audit export');
  fs.linkSync(pending,out);
  const bytes=fs.statSync(out).size;
  console.log(`[ZIP AUDIT BERHASIL] ${out} (${(bytes/1048576).toFixed(2)} MiB) | AUDIT ONLY; source tidak disinkronkan, QA tidak dijalankan.`);
  if(bytes>450*1048576)console.warn('[ZIP AUDIT] Lebih dari 450 MiB. Simpan lokal; jika melebihi batas upload, gunakan Master + Project context terpisah. Tidak ada file yang dikurangi otomatis.');
  else console.log('[ZIP AUDIT] Upload manual; lihat WORKSPACE-AUDIT.json dan MASTER-EXPORT-INVENTORY.json.');
 }finally{fs.rmSync(pending,{force:true});fs.rmSync(temp,{recursive:true,force:true});}
}
// Dated Master backup doubles as manual ChatGPT handoff; never replace previous backups.
async function chatgptZip(scope=null,{masterOnly=false}={}){
 const log=createPreflightLog('ChatGPT-export.log',{compact:true});activeHandoffLog=log;
 console.log('[ZIP] Memeriksa source dan aturan Master...');
 // Capture the raw source before checks (even if lifecycle/evidence is stale).
 const audit=()=>masterAuditEntries(ROOT);
 const raw=async()=>masterOnly?(await audit()).entries:collectEntries(masterSources(ROOT),{ignoreNames:IGNORE,ignoreRelative:n=>ignoreRelative(n,true)});
 const current=async()=>masterOnly?(await audit()).entries:masterEntries(ROOT);
 // Normal handoff only: safe generated sync under the already-held workspace lease.
 // Explicit diagnostic and backup-only paths remain read-only toward project source.
 try{log.run('Versi Master','check-release.mjs');}catch(e){if(!e.gateResult)throw e;}
 if(!failed(log))try{log.run('Creative module integrity (before sync)','check-skill-integrity.mjs');}catch(e){if(!e.gateResult)throw e;}
 const safeToSync=!failed(log);
 if(safeToSync){
  const checksBeforeSync=[...log.results];
  try{const result=log.run('Smart Sync (generated only)','sync-projects.mjs',['--generated-only']);console.log(result.stdout.trim());}
  catch(e){if(!e.gateResult)throw e;console.warn('[SMART SYNC] BLOCKED — see diagnostic report; authored source preserved.');}
  for(const check of checksBeforeSync)check.phase='EARLIER_ATTEMPT';
 }
 assert(!controller.signal.aborted,'Export cancelled');
 const initialRaw=entrySignature(await raw());
 checkForHandoff(log,{release:safeToSync});
 assert(initialRaw===entrySignature(await raw()),'Source changed during initial static gate');
 if(failed(log))validationFailure(log,'Static handoff checks FAIL/BLOCKED',initialRaw);
 const initial=entrySignature(await current());
 try{await refreshAutoVoAsr(ROOT)}catch(e){
  // Explicit ASR pending is a repairable condition; unknown errors and locks stay fatal.
  if(!/^ASR belum stabil atau sedang berjalan\./.test(e.message))throw e;
  log.results.push({label:'ASR refresh',status:'BLOCKED',output:redactSecrets(e.message)});validationFailure(log,'ASR pending');
 }
 const release=acquireProductionLock(ROOT,'vo-asr');
 try{
 const before=entrySignature(await current());
 try{validateHandoffAsr(ROOT);}catch(e){log.results.push({label:'ASR freshness',status:'FAIL',output:redactSecrets(e.message)});validationFailure(log,'ASR freshness FAIL');}
 if(before!==initial){earlierAttempt(log);checkForHandoff(log,{release:true});if(failed(log))validationFailure(log,'Static gate after ASR refresh FAIL/BLOCKED');}
 const auditSnapshot=masterOnly?await audit():null;
 const entries=auditSnapshot?.entries??await current();
 assert(before===entrySignature(entries),'Source berubah selama validasi; ekspor ditunda.');
 const {style:targetStyle,out}=handoffLocation(scope,{masterOnly});
 const contextTemp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-context-'));
 const pending=path.join(path.dirname(out),`.chatgpt-${randomUUID()}.zip`);
 try{
  let payload=entries, identity=null, selected=null;
  if(scope!==null||masterOnly){
   selected=selectContextEntries(entries,scope,{masterOnly});identity=await contextIdentity(selected.entries);
   payload=[...selected.entries,...await jsonEntry(contextTemp,'CHATGPT-CONTEXT.json',contextDocument(scope,masterOnly,targetStyle,selected,identity))];
  }
  const inventory=auditSnapshot?masterAuditInventory(auditSnapshot,selected):null;
  if(inventory){payload.push(...await jsonEntry(contextTemp,'MASTER-EXPORT-INVENTORY.json',inventory));console.log(`[ZIP AUDIT] ${inventory.unclassifiedRoots.length} root tambahan, ${inventory.legacyFlatDocs.length} dokumen datar perlu audit, ${inventory.omitted.length} batas pengecualian; lihat MASTER-EXPORT-INVENTORY.json`);}
  identity??=await contextIdentity(entries);
  const store=exportDirs().root;
  const lifecycle=lifecycleSnapshot(ROOT,store);
  const lifecycleFile=path.join(contextTemp,'PROJECT-LIFECYCLE.json');
  fs.writeFileSync(lifecycleFile,JSON.stringify({...lifecycle,exportedAt:new Date().toISOString()},null,2)+'\n');
  payload=[...payload,...await collectEntries([{absolute:lifecycleFile,name:'MotionGraphic-Studio/PROJECT-LIFECYCLE.json'}])];
  const runtime=await previewHandoff(ROOT,contextTemp,{signal:controller.signal});
  console.log(`[CHATGPT] ${runtime.marker.status}${runtime.marker.reason?': '+runtime.marker.reason:''}`);
  payload=[...payload,...runtime.entries,...await reportEntries(contextTemp,log,{scope,masterOnly,identity,selected,repair:false,runtime:runtime.marker.status})];
  await createZip(payload,pending,{signal:controller.signal,onProgress:report,publicNpmLock:path.join(ROOT,'package-lock.json')});
  runtime.verify();
  assert(JSON.stringify(lifecycle)===JSON.stringify(lifecycleSnapshot(ROOT,store)),'Project lifecycle changed during export; retry');
  inspectZip(pending);
  assert(identity.payloadSha256===(await contextIdentity(selected?.entries??entries)).payloadSha256,'Handoff bytes changed during export');
  validateHandoffAsr(ROOT);
  assert(before===entrySignature(await current()),'Source berubah saat ekspor; ZIP lama dipertahankan.');
  if(inventory){const latest=await audit();assert(JSON.stringify(inventory)===JSON.stringify(masterAuditInventory(latest,selectContextEntries(latest.entries,scope,{masterOnly}))), 'Master audit inventory changed during export');}
  assert(!controller.signal.aborted,'Export cancelled');
  fs.linkSync(pending,out);
  publishedHandoff(log,out,false);
 }finally{fs.rmSync(pending,{force:true});if(contextTemp)fs.rmSync(contextTemp,{recursive:true,force:true});}
 }finally{release();}
}
// Repair-only snapshot, same selected scope. Never mark a failed gate PASS.
// Deliberately does not refresh ASR, regenerate registry or provision runtime.
async function diagnosticZip(scope=null,{masterOnly=false,existingLog=null,expectedSignature=null,reason='Explicit diagnostic request'}={}){
 const audit=()=>masterAuditEntries(ROOT);
 const collect=async()=>masterOnly?(await audit()).entries:collectEntries(masterSources(ROOT),{ignoreNames:IGNORE,ignoreRelative:n=>ignoreRelative(n,true)});
 const auditSnapshot=masterOnly?await audit():null;
 const entries=auditSnapshot?.entries??await collect(),before=entrySignature(entries);
 if(expectedSignature!==null)assert(before===expectedSignature,'Source changed after failed gate; rerun ZIP on quiet source');
 const selected=(scope!==null||masterOnly)?selectContextEntries(entries,scope,{masterOnly}):null;
 const payload=selected?.entries??entries,identity=await contextIdentity(payload);
 const {style,out}=handoffLocation(scope,{masterOnly,repair:true});
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-diagnostic-'));
 const pending=path.join(path.dirname(out),'.diagnostic-'+randomUUID()+'.zip');
 try{
  const log=existingLog??createPreflightLog('ChatGPT-diagnostic.log',{compact:true});activeHandoffLog=log;
  if(!existingLog||expectedSignature===null){if(existingLog){earlierAttempt(log);fs.appendFileSync(log.file,'\n[DIAGNOSTIC] Rechecking static gates against final snapshot after ASR/phase change. Earlier entries remain historical attempts.\n');}checkForHandoff(log,{release:true});}
  assert(before===entrySignature(await collect()),'Source changed during diagnostic preflight');
  assert(!controller.signal.aborted,'Export cancelled');
  const doc={schemaVersion:1,status:'DIAGNOSTIC_ONLY',validation:log.results.some(r=>r.phase!=='EARLIER_ATTEMPT'&&!['ASR refresh','ASR freshness'].includes(r.label)&&['FAIL','BLOCKED'].includes(r.status))?'STATIC_FAIL':failed(log)?'HANDOFF_FAIL':'STATIC_CHECKS_PASS_DIAGNOSTIC_ONLY',reason,scope:masterOnly?'master':scope??'full',packageType:masterOnly?'MASTER_CONTEXT':scope==='new'?'NEW_PROJECT_CONTEXT':scope?'PROJECT_CONTEXT':'FULL_DIAGNOSTIC',identity,omittedProjects:selected?.omittedProjects??[],omittedAssets:selected?.omittedAssets??[],generatedRegistryOmitted:Boolean(selected),checks:log.results.map(({output,...r})=>r),notRun:['Native render / GUI / listening','Full regression','ASR refresh / runtime provisioning not certified'],verification:'Repair input only. Not production approval, not QA PASS, not automatic apply. Read CHATGPT-HANDOFF-REPORT.json and canonical Master files. Other project source intentionally omitted when scope is selected.'};
  const additions=[...await jsonEntry(temp,'DIAGNOSTIC-NOT-PRODUCTION.json',doc),...await reportEntries(temp,log,{scope,masterOnly,identity,selected,repair:true,reason})];
  if(selected)additions.push(...await jsonEntry(temp,'CHATGPT-CONTEXT.json',contextDocument(scope,masterOnly,style,selected,identity,true)));
  const inventory=auditSnapshot?masterAuditInventory(auditSnapshot,selected):null;
  if(inventory){additions.push(...await jsonEntry(temp,'MASTER-EXPORT-INVENTORY.json',inventory));console.log(`[ZIP AUDIT] ${inventory.unclassifiedRoots.length} root tambahan, ${inventory.legacyFlatDocs.length} dokumen datar perlu audit, ${inventory.omitted.length} batas pengecualian; lihat MASTER-EXPORT-INVENTORY.json`);}
  await createZip([...payload,...additions],pending,{signal:controller.signal});
  inspectZip(pending);
  const after=await collect();assert(before===entrySignature(after),'Source changed during diagnostic ZIP');
  const selectedAfter=(scope!==null||masterOnly)?selectContextEntries(after,scope,{masterOnly}).entries:after;
  assert(identity.payloadSha256===(await contextIdentity(selectedAfter)).payloadSha256,'Diagnostic source bytes changed during export');
  if(inventory){const latest=await audit();assert(JSON.stringify(inventory)===JSON.stringify(masterAuditInventory(latest,selectContextEntries(latest.entries,scope,{masterOnly}))), 'Master audit inventory changed during diagnostic export');}
  assert(!controller.signal.aborted,'Export cancelled');
  fs.linkSync(pending,out);publishedHandoff(log,out,true);
 }finally{fs.rmSync(pending,{force:true});fs.rmSync(temp,{recursive:true,force:true});}
}
function matchVideo(videos,input){return videos.find((v,i)=>input===String(i+1)||input===v.id||input===v.slug)}
async function run(){
  let args=process.argv.slice(2);
  if(!args.length&&process.stdin.isTTY){const rl=createInterface({input:process.stdin,output:process.stdout});try{args=await chooseZipArgs({ask:q=>rl.question(q)});}finally{rl.close();}if(!args)return;}
  if(!args.length||args.length===1&&args[0]==='--chatgpt')return handoff(); // legacy non-interactive full backup
  if(args.length===1&&args[0]==='--master-context')return handoff(null,{masterOnly:true});
  if(args.length===1&&args[0]==='--workspace-audit')return workspaceAuditZip();
  if(args[0]==='--context'){assert(args.length===2&&(args[1]==='new'||/^[a-z][a-z0-9-]{1,48}$/.test(args[1])),'Pakai --context new atau --context <slug>');return handoff(args[1]);}
  if(args.length===1&&args[0]==='--diagnostic')return diagnosticZip();
  if(args.includes('--studio')||args.includes('--master')){
    const release=inspectRelease(ROOT);assert(release.ok,'Versi release tidak konsisten: '+release.errors.join('; '));
    if(args.includes('--full'))return studioZip({full:true});
    if(args.includes('--with-projects'))return studioZip({full:false});
    return engineOnlyZip();
  }
  if(args.includes('--all')){
    for(const video of readCatalog().videos)await videoZip(video);
    return;
  }
  if(args.length){
    const videos=readCatalog().videos;
    const selected=matchVideo(videos,args[0]);
    assert(selected,'Video tidak dikenali: '+args[0]);
    return videoZip(selected);
  }

}
try{enterWorkspace(ROOT);await run()}catch(e){console.error('[ERROR ZIP] '+(e?.message||e));if(activeHandoffLog&&fs.existsSync(activeHandoffLog.file))console.error('[ZIP] Log kegagalan disimpan: '+activeHandoffLog.file);process.exitCode=e?.transientHandoff?75:1}
