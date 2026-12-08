#!/usr/bin/env node
/** ZIP native Node streaming: satu proses, satu sesi input, tanpa PowerShell/WinRAR. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {ROOT,readCatalog} from './menu-helper.mjs';
import {ensureExportDirs,availableFile,timestamp,backupTimestamp} from './export-paths.mjs';
import {collectEntries,createZip,progressLogger} from './zip-core.mjs';
import {inspectRelease} from './check-release.mjs';
import {createPreflightLog} from './studio-preflight.mjs';
import {masterSources,masterEntries,entrySignature,exportIgnoreName,engineSourceNames,verifyEngineAssets,ignoreRelative,selectContextEntries} from './master-export-inputs.mjs';
import {randomUUID} from 'node:crypto';
import {refreshAutoVoAsr,validateHandoffAsr} from './auto-vo-asr.mjs';
import {acquireProductionLock,enterWorkspace} from './production-lock.mjs';
import {inspectZip} from './zip-preflight.mjs';
import {verifyFontPack} from './font-library.mjs';
import {loadLibrary} from './sfx-local.mjs';
import {lifecycleSnapshot} from './list-videos.mjs';
import {previewHandoff} from './chatgpt-preview-runtime.mjs';

const IGNORE=exportIgnoreName;
const controller=new AbortController();
process.on('SIGINT',()=>{console.error('\n[ZIP] Permintaan batal diterima, membersihkan file sementara...');controller.abort()});
const report=progressLogger();
const assert=(ok,message)=>{if(!ok)throw Error(message)};
const exportDirs=()=>ensureExportDirs();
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
  const origin=path.resolve(ROOT,video.projectDir);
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
      if(fs.lstatSync(entry).isSymbolicLink())throw Error('Linked source in engine export: '+part);
      return true;
    }});
  };
  try{
    for(const rel of engineSourceNames)copy(rel);
    verifyFontPack(path.join(target,'library/fonts/official'));
    loadLibrary(target); // validate packaged PCM, source hashes and catalog before publishing
    fs.writeFileSync(path.join(target,'ENGINE-ONLY.json'),JSON.stringify({schemaVersion:1,status:'ENGINE_ONLY_DISTRIBUTION',testScope:'engine-smoke-only',sourcePolicy:'Core, starter CC0 dependencies and official fonts only; no project or personal preferences; not a full Master backup/regression.'},null,2)+'\n');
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
// Dated Master backup doubles as manual ChatGPT handoff; never replace previous backups.
async function chatgptZip(scope=null){
 const log=createPreflightLog('ChatGPT-export.log');
 log.run('Versi Master','check-release.mjs');
 const initial=entrySignature(await masterEntries(ROOT));
 log.staticChecks();
 assert(initial===entrySignature(await masterEntries(ROOT)),'Source changed during initial static gate');
 await refreshAutoVoAsr(ROOT);
 const release=acquireProductionLock(ROOT,'vo-asr');
 try{
 const before=entrySignature(await masterEntries(ROOT));
 validateHandoffAsr(ROOT);
 if(before!==initial)log.staticChecks();
 const entries=await masterEntries(ROOT);
 assert(before===entrySignature(entries),'Source berubah selama validasi; ekspor ditunda.');
 const pkg=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
 const out=availableFile(exportDirs().master,scope===null?`MotionGraphic-Studio-Backup-v${pkg.version}-${backupTimestamp()}`:`CHATGPT-CONTEXT-${scope}-${backupTimestamp()}`,'.zip');
 const contextTemp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-context-'));
 const pending=path.join(path.dirname(out),`.chatgpt-${randomUUID()}.zip`);
 try{
  let payload=entries;
  if(scope!==null){const selected=selectContextEntries(entries,scope);const marker=path.join(contextTemp,'CHATGPT-CONTEXT.json');fs.writeFileSync(marker,JSON.stringify({schemaVersion:1,status:'CONTEXT_ONLY_NOT_BACKUP',scope,omittedProjects:selected.omittedProjects,generatedRegistryOmitted:true,assetPolicy:'All active shared audition WAVs, catalogs, fonts and selected project bytes retained losslessly. Shared SFX archival originals omitted; their paths/hashes are not evidence of local availability. Full backup retains originals. No local files removed.',omittedAssets:selected.omittedAssets,omittedAssetBytes:selected.omittedAssetBytes,usage:'Read CHATGPT-READ-FIRST.md. Create FILE CHANGE ONLY against actual source; do not replace Master with this context. Request full backup for cross-project or Master-wide audit if needed.'},null,2));payload=[...selected.entries,...await collectEntries([{absolute:marker,name:'MotionGraphic-Studio/CHATGPT-CONTEXT.json'}])];}
  const store=exportDirs().root;
  const lifecycle=lifecycleSnapshot(ROOT,store);
  const lifecycleFile=path.join(contextTemp,'PROJECT-LIFECYCLE.json');
  fs.writeFileSync(lifecycleFile,JSON.stringify({...lifecycle,exportedAt:new Date().toISOString()},null,2)+'\n');
  payload=[...payload,...await collectEntries([{absolute:lifecycleFile,name:'MotionGraphic-Studio/PROJECT-LIFECYCLE.json'}])];
  const runtime=await previewHandoff(ROOT,contextTemp,{signal:controller.signal});
  console.log(`[CHATGPT] ${runtime.marker.status}${runtime.marker.reason?': '+runtime.marker.reason:''}`);
  payload=[...payload,...runtime.entries];
  await createZip(payload,pending,{signal:controller.signal,onProgress:report,publicNpmLock:path.join(ROOT,'package-lock.json')});
  runtime.verify();
  assert(JSON.stringify(lifecycle)===JSON.stringify(lifecycleSnapshot(ROOT,store)),'Project lifecycle changed during export; retry');
  inspectZip(pending);
  validateHandoffAsr(ROOT);
  assert(before===entrySignature(await masterEntries(ROOT)),'Source berubah saat ekspor; ZIP lama dipertahankan.');
  fs.linkSync(pending,out);
  console.log((scope===null?'[BACKUP MASTER]':'[CONTEXT ONLY — BUKAN BACKUP]')+' ZIP siap upload ke ChatGPT: '+out);
 }finally{fs.rmSync(pending,{force:true});if(contextTemp)fs.rmSync(contextTemp,{recursive:true,force:true});}
 }finally{release();}
}
// Explicit diagnostic snapshot: no static gate bypass for normal handoff, no overwrite of valid ZIP.
async function diagnosticZip(){
 const sources=masterSources(ROOT),collect=()=>collectEntries(sources,{ignoreNames:IGNORE,ignoreRelative:n=>ignoreRelative(n,true)});
 const entries=await collect(),before=entrySignature(entries);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-diagnostic-'));
 const out=availableFile(exportDirs().master,'CHATGPT-DIAGNOSTIC-'+timestamp(),'.zip');
 const pending=path.join(path.dirname(out),'.diagnostic-'+randomUUID()+'.zip');
 try{
  const log=createPreflightLog('ChatGPT-diagnostic.log');let validation='STATIC_PASS';
  try{log.run('Versi Master','check-release.mjs');log.staticChecks();}catch(e){validation='STATIC_FAIL: '+e.message;}
  assert(before===entrySignature(await collect()),'Source changed during diagnostic preflight');
  const marker=path.join(temp,'DIAGNOSTIC-NOT-PRODUCTION.json');fs.writeFileSync(marker,JSON.stringify({status:'DIAGNOSTIC_ONLY',validation,verification:'Source snapshot for repair. Not a valid production handoff or approval.'},null,2));
  const additions=await collectEntries([{absolute:marker,name:'MotionGraphic-Studio/DIAGNOSTIC-NOT-PRODUCTION.json'},{absolute:log.file,name:'MotionGraphic-Studio/diagnostic-static-report.txt'}]);
  await createZip([...entries,...additions],pending,{signal:controller.signal});
  assert(before===entrySignature(await collect()),'Source changed during diagnostic ZIP');
  // Hard-link publication is exclusive; never replace another archive.
  fs.linkSync(pending,out);console.log('[DIAGNOSTIC ONLY] '+out);
 }finally{fs.rmSync(pending,{force:true});fs.rmSync(temp,{recursive:true,force:true});}
}
function matchVideo(videos,input){return videos.find((v,i)=>input===String(i+1)||input===v.id||input===v.slug)}
async function run(){
  const args=process.argv.slice(2);
  if(!args.length||args.length===1&&args[0]==='--chatgpt')return chatgptZip();
  if(args[0]==='--context'){assert(args.length===2&&(args[1]==='new'||/^[a-z][a-z0-9-]{1,48}$/.test(args[1])),'Pakai --context new atau --context <slug>');return chatgptZip(args[1]);}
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
try{enterWorkspace(ROOT);await run()}catch(e){console.error('[ERROR ZIP] '+(e?.message||e));process.exitCode=e?.transientHandoff?75:1}
