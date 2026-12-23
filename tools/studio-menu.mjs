#!/usr/bin/env node
/**
 * Menu interaktif satu-proses: SEMUA input diterima oleh proses ini.
 * Anak proses tidak pernah membaca stdin; penting untuk npm.cmd + Git Bash/MinTTY.
 * Pemanggilan script Node secara langsung juga menghindari shell:true / DEP0190.
 * Remotion Studio tetap SATU-SATUNYA editor; menu hanya utilitas CLI.
 */
import {enterWorkspace,workspaceStatus} from './production-lock.mjs';
import { projectFolders, projectDirectory } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
import {spawnSync} from 'node:child_process';
import {ROOT,readCatalog,chooseZipArgs,MAIN_MENU,menuUI,studioVersion,askChoice,chooseEntry,handoffProjects,orderProjects,printProjects,projectPresentation,boardSnapshotSummary,lastHandoffSummary} from './menu-helper.mjs';
import {chooseInteractiveRenderScope,printSceneList,makeRenderPlan} from './render-plan.mjs';
import {chooseInteractiveRenderProfile,RENDER_PROFILES,renderProfileChoices} from './render-profiles.mjs';
import {classifyRenderProject} from './spatial-render-gate.mjs';
import {completionStatus,approveCompletion} from './project-completion.mjs';
import {exportPaths} from './export-paths.mjs';
import {observeWorkflow,formatWorkflow,observeHandoff} from './master-brain-workflow.mjs';
import {inspectRuntime} from './chatgpt-preview-runtime.mjs';
import {preservePreviewCandidate,recoverStoredPreviewCandidate} from './preview-candidate.mjs';
import {printStartupProfile} from './studio-preflight.mjs';
import {editorSnapshotOverview,recoverEditorSnapshot} from './studio-session-backup.mjs';
import {storageOverview,generatedMirrorAudit,cleanupPlan,verifyArchive,duplicateAssetOverview,archiveCompatibility,externalStorageOverview,createMigrationCopy,verifyMigrationCopy,rebindMigrationLineage,archiveProject} from './project-storage.mjs';
import {operatorLabel,recordOperatorStatus} from './operator-status.mjs';
import {printVideoList,completionNextAction} from './list-videos.mjs';
import {driveMode,authorizeDesktopClient,driveSetupStatus,migrateDrivePolicy,listCloudArchives,migrateLocalProtection,syncConnectedCheckpoint} from './drive-archive.mjs';
import {redactSecrets,hookStatus,pushHookStatus,gitPortabilityStatus,syncCurrentBranch} from './credential-security.mjs';
import {createPortable,openPortable,PORTABLE_NAME,rotatePortable} from './drive-portable-credential.mjs';

if(!process.stdin.isTTY){
  console.error('[MENU] Gunakan terminal interaktif untuk npm run menu. Untuk otomatisasi gunakan npm run zip atau npm run zip -- IDVideo.');
  process.exit(1);
}

const ui=menuUI();
const showMenu=items=>ui.options(items);
const heading=title=>ui.heading(title,studioVersion());
// Satu sesi input untuk semua menu: tidak berganti readline antar proses.
let hideInput=false;
const menuOutput=new Writable({write(chunk,encoding,done){if(!hideInput)process.stdout.write(chunk,encoding);done();}});
Object.defineProperty(menuOutput,'columns',{get:()=>process.stdout.columns??80});
menuOutput.isTTY=process.stdout.isTTY;
const rl=createInterface({input:process.stdin,output:menuOutput,terminal:!!process.stdout.isTTY,historySize:0});
async function askSecret(prompt){
  if(!process.stdout.isTTY)throw Error('Gunakan terminal interaktif untuk passphrase tersembunyi');
  process.stdout.write(prompt);hideInput=true;
  try{return await rl.question('');}finally{hideInput=false;process.stdout.write('\n');}
}
const ask=async q=>(await rl.question(q)).trim();
const menu=async items=>{showMenu(items);return askChoice(ask,items.map((_,i)=>String(i+1)),{ui});};
const tool=f=>path.join(ROOT,'tools',f);

function runScript(filename,args=[]){
  console.log(`\n[MENJALANKAN] ${filename.replace(/\.mjs$/,'')}\n`);
  // Jangan berikan stdin ke child. Tidak ada prompt bersarang.
  const result=spawnSync(process.execPath,[tool(filename),...args],{
    cwd:ROOT,stdio:['ignore','inherit','inherit'],windowsHide:false,
  });
  if(result.error)console.error('[MENU] Gagal menjalankan proses: '+result.error.message);
  else if(result.signal)console.error('[MENU] Proses dihentikan: '+result.signal);
  else if(result.status!==0)console.error(`[MENU] Proses selesai dengan error (kode ${result.status??'unknown'}).`);
  return !result.error&&!result.signal&&result.status===0;
}
function catalogVideos(){
  const videos=readCatalog().videos??[];
  if(!videos.length)console.log('\n[MENU] Belum ada video aktif.');
  return videos;
}
async function choose(entries,header,display,matches,prompt='Pilih nomor / ID (0 / Enter = kembali): '){
  if(!entries.length){ui.line('[MENU] Tidak ada data untuk dipilih.');return null;}
  if(header){heading(header);entries.forEach((v,i)=>ui.line(`${i+1}. ${display(v)}`,{indent:1}));ui.line('0. Kembali',{indent:1,tone:'muted'});}
  return chooseEntry(entries,{ask,ui,matches,prompt});
}
async function chooseVideo(){
 let actual=[];try{actual=handoffProjects(ROOT);}catch{ui.line('Metadata source belum dapat dibaca; daftar registry saja.',{tone:'review'});}
 const list=orderProjects(catalogVideos().map(v=>{
  const m=actual.find(p=>p.id===v.id&&p.slug===v.slug);
  return {...(m??{id:v.id,slug:v.slug,title:v.title+' (registry; source belum cocok)'}),registered:v};
 }));
 if(!list.length)return null;heading('VIDEO TERSEDIA');printProjects(list,{ui});ui.line('0. Kembali',{indent:1});
 return (await chooseEntry(list,{ask,ui}))?.registered??null;
}
function currentTarget(target){
 const v=handoffProjects(ROOT).find(p=>p.id===target.id&&p.slug===target.slug&&p.projectDir===target.projectDir);
 if(!v)throw Error('Identitas/path project berubah. Pilih ulang project.');return v;
}
function registeredTarget(target){const v=currentTarget(target);const row=catalogVideos().find(p=>p.id===v.id&&p.slug===v.slug&&p.projectDir===v.projectDir);if(!row)throw Error('Registry belum cocok. Buka dev atau ZIP untuk sinkronisasi aman.');return row;}
async function projectDashboard(){
 const list=orderProjects(handoffProjects(ROOT));if(!list.length){ui.line('Belum ada project di workspace. Gunakan ZIP > New Project.');return;}
 heading('DASHBOARD PROJECT');
 printProjects(list,{ui,statusFor:v=>operatorLabel(projectDirectory(ROOT,v.slug),v)||'Aktif'});ui.line('0. Kembali',{indent:1});
 const target=await chooseEntry(list,{ask,ui});if(!target)return;
 for(;;){
  let v;try{v=currentTarget(target);}catch(e){ui.line(e.message,{tone:'review'});return;}
  const p=projectPresentation(v);
  ui.heading(v.title,`${p.channel} | ${p.style} | ${p.duration}`);
  ui.line('Status pekerjaan: '+(operatorLabel(projectDirectory(ROOT,v.slug),v)||'Aktif'));
  const snapshot=boardSnapshotSummary(ROOT,v);
  if(snapshot){ui.line(`Snapshot board (${snapshot.modifiedAt}); bisa stale`,{tone:'muted'});for(const line of snapshot.lines)ui.line(line);}
  else ui.line('Snapshot board tidak tersedia; pilih Detail Progres untuk membaca source.',{tone:'muted'});
  ui.line('Ringkasan ringan; receipt, native dan listening belum diverifikasi.',{tone:'muted'});
  const a=await menu(['Detail Progres Produksi (board read-only)','Export ZIP ChatGPT','Render Video','Sound Review','Quality Control Master','Rename Project','Status Project','Arsipkan Project','Review FINAL ACC','Brief / diagnosis / revisi (Brain read-only)']);
  if(!a)return;
  if(a==='1'){
   const {analyze}=await import('./scene-approval-board.mjs');const b=analyze(path.join(ROOT,v.projectDir)),p=b.progress;
   heading('PRODUCTION PROGRESS — VIEW TURUNAN');
   ui.line(projectPresentation(v).stage);
   ui.line('Status teknis: '+completionStatus(ROOT,exportPaths().root,v.slug).status);
   ui.line(`Visual ACC/LOCKED: ${p.visualApproved}/${p.reviewRows} baris review`);
   ui.line(`VO: ${p.voiced}; silent: ${p.silent}; beat belum tersedia: ${p.missingBeats}`);
   ui.line(`Rekaman (status sumber): ${b.voiceOverStatus}`);
   ui.line(`Caption: ${p.captionStatus} | Sound ACC: ${p.soundTotal===null?'BELUM TERBUKTI':p.soundApproved+'/'+p.soundTotal+' cue'}`);
   ui.line(`Final (status sumber): ${b.fullVideoApproval}`);
   for(const warning of b.warnings)ui.line('PERIKSA: '+warning,{tone:'review'});
   for(const action of b.nextActions)ui.line('Next: '+action,{indent:2});
   ui.line('Baca QA-REPORT CURRENT; detail ini tidak membuktikan native/listening/final QA.',{tone:'muted'});
   await ask('Enter untuk kembali ke dashboard: ');
  }else if(a==='2')await runContextHandoff(['--context',v.slug]);
  else if(a==='3')await doRender(v);
  else if(a==='4')await doSound(v);
  else if(a==='5')await chooseQaScope();
  else if(a==='6'){await doRename(v);return;}
  else if(a==='7'){if(await doProjectStatus(v))return;}
  else if(a==='8'){await doProjectStatus(v,'archive');return;}
  else if(a==='9'){await doProjectStatus(v,'final');return;}
  else if(a==='10'){const request=await ask('Instruksi natural produksi / diagnosis / revisi (Enter = kembali): ');if(request){console.log(formatWorkflow(await observeWorkflow(ROOT,{project:v.slug,request})));await ask('Enter untuk kembali ke dashboard: ');}}
 }
}
function currentProjects(){
  return projectFolders(ROOT).flatMap(d=>{
      const file=d.manifest;
      if(!fs.existsSync(file))return [];
      const m=JSON.parse(fs.readFileSync(file,'utf8'));
      return [{...m,folder:d.name,projectDir:d.relative,...(d.style?{creativeProfile:d.style}:{})}];
    });
}
async function runContextHandoff(args){
 try{await observeHandoff(ROOT,args,{ask});}catch(e){console.warn('[BRAIN WORKFLOW] MANUAL_FALLBACK: '+redactSecrets(e?.message||String(e)));console.warn('Export tetap manual; tidak memberi izin koreksi otomatis.');}
 runScript('zip-video.mjs',args);
}
async function doZip(){
 const args=await chooseZipArgs({ask});if(args)await runContextHandoff(args);
}
async function masterBackup(){
 heading('BACKUP & RESTORE');const a=await menu(['Full Backup Master + project aktif (ChatGPT)','Snapshot perbaikan (Master)','Backup Video Editable','Pulihkan Project','ZIP handoff','Pulihkan snapshot editing (salinan eksternal)','Cek kesiapan pindah komputer (read-only)','Buat salinan pindah komputer (privat, drive eksternal)','Verifikasi salinan pindah komputer','Simpan kandidat preview + base + MP4','Pulihkan kandidat preview tersimpan']);
 if(a==='1')runScript('zip-video.mjs',['--chatgpt']);
 else if(a==='2')runScript('zip-video.mjs',['--diagnostic']);
 else if(a==='3'){const v=await chooseVideo();if(v)runScript('zip-video.mjs',[v.id]);}
 else if(a==='4')await doRestore();else if(a==='5')await doZip();else if(a==='6')await recoverEditing();else if(a==='7')await migrationReadiness();else if(a==='8')await migrationCopy();else if(a==='9'){const dest=await ask('Folder salinan migrasi: ');if(dest){const copy=dest.replace(/^\"|\"$/g,'');const report=verifyMigrationCopy(copy);console.log('[MIGRATION VERIFIED]',report);if(report.lineage.length&&await ask('Setelah Master dan Backups disalin persis ke PC ini, ketik LINEAGE untuk memulihkan asal revisi (Enter = hanya verifikasi): ')==='LINEAGE')console.log('[MIGRATION LINEAGE]',rebindMigrationLineage({root:ROOT,store:exportPaths().root,copy,confirmed:true}));}}
 else if(a==='10')await savePreviewCandidate();else if(a==='11')await restorePreviewCandidate();
}
async function savePreviewCandidate(){
 const archive=await ask('Path ZIP kandidat (Enter = batal): ');if(!archive)return;
 const preview=await ask('Path MP4 pasangan kandidat (Enter = batal): ');if(!preview)return;
 const base=await ask('Folder project BASE exact dari handoff (ketik - hanya jika kandidat standalone, Enter = batal): ');if(!base)return;
 const clean=s=>s.replace(/^"|"$/g,'');const unlock=enterWorkspace(ROOT);try{const result=await preservePreviewCandidate({root:ROOT,store:path.join(exportPaths().root,'PreviewCandidates'),base:base==='-'?null:clean(base),archive:clean(archive),preview:clean(preview)});console.log('[PREVIEW RECOVERY] '+JSON.stringify(result)+' | DRAFT, source aktif tidak diubah.');}finally{unlock();}
}
async function restorePreviewCandidate(){
 const store=path.join(exportPaths().root,'PreviewCandidates'),base=path.join(store,'revisions');if(!fs.existsSync(base))return console.log('[PREVIEW RECOVERY] Belum ada kandidat tersimpan.');
 const ids=fs.readdirSync(base,{withFileTypes:true}).filter(e=>e.isDirectory()&&/^[a-f0-9]{64}$/.test(e.name)).map(e=>e.name);
 const revisionId=await choose(ids,'KANDIDAT TERSIMPAN (recovery only):',x=>x,x=>[x]);if(!revisionId)return;
 const unlock=enterWorkspace(ROOT);try{const dest=path.join(store,'Recovered',revisionId+'-'+Date.now());const doc=await recoverStoredPreviewCandidate({root:ROOT,store,revisionId,dest});console.log('[PREVIEW RECOVERY] '+doc.project.slug+' | '+dest+' | checksum verified, source aktif tidak diubah.');}finally{unlock();}
}
async function migrationCopy(){
 const dest=await ask('Folder BARU pada disk tujuan (parent harus sudah ada, Enter = batal): ');if(!dest)return;
 console.log('Salinan privat offline: Master aktif + backup eksternal termasuk object v3, kandidat dan arsip. Cache/credential path dikecualikan. Bukan paket aman upload; jangan bagikan.');
 if(await ask('Tutup Studio dan proses backup lain. Ketik MIGRASI: ')!=='MIGRASI')return;
 const result=createMigrationCopy({root:ROOT,store:exportPaths().root,dest:dest.replace(/^"|"$/g,''),confirmed:true});
 console.log('[MIGRATION VERIFIED]',verifyMigrationCopy(result.dest));
 console.log('Di PC baru salin Master dan Backups ke folder sibling MotionGraphic_Studio dan MotionGraphic-Studio-Backups; simpan salinan ini sebagai backup. Sebelum edit, menu Backup & Restore > 9 untuk verifikasi dan rebind LINEAGE jika ada. Reconnect OAuth, npm run dev. Jangan overwrite workspace existing.');
}
async function unifiedSync(){
 console.log('\n=== SIMPAN & SINKRONKAN ===');
 console.log('Pilih arsip project selesai yang akan diverifikasi di Drive sebelum push commit Git yang sudah direview. Tidak auto-stage, force push atau menghapus file.');
 const archive=await choose(listArchives(),'ARSIP LOKAL:',f=>path.basename(f),f=>[path.basename(f)]);if(!archive)return;
 const m=verifyArchive(archive),cloud=(await listCloudArchives()).filter(r=>r.key.replace(/-\d{8}-\d{6}-[a-f0-9]{8}$/,'')===m.slug);
 if(cloud.length>1)throw Error('Beberapa arsip cloud; selesaikan konflik melalui menu Drive dahulu');
 const previous=cloud[0];const replace=previous&&previous.key!==path.basename(archive);
 console.log('[SYNC PLAN] '+m.slug+' | '+(replace?'UPDATE jika berbeda; versi sebelumnya diproteksi':previous?'VERIFY/SKIP':'CREATE')+' | Git current upstream; source harus clean dan sudah di-commit.');
 if(await ask('Ketik SYNC untuk arsip cloud kemudian push Git (Enter = batal): ')!=='SYNC')return;
 const unlock=enterWorkspace(ROOT);let driveStatus='NOT_VERIFIED';
 try{
  if(!runScript('drive-archive.mjs',replace?['replace',archive,previous.key,previous.sha256]:['upload',archive]))throw Error('Drive belum terverifikasi; Git tidak dipush');
  driveStatus='VERIFIED';const g=syncCurrentBranch(ROOT,{confirmed:true});console.log('[SYNC COMPLETE] Drive '+driveStatus+' | Git '+g.status+' '+g.commit);
 }catch(e){console.error('[SYNC PARTIAL] Drive '+driveStatus+' | Git NOT VERIFIED; source/arsip lokal dipertahankan. '+redactSecrets(e.message));}
 finally{unlock();}
}
async function syncActiveProject(){
 const v=await chooseVideo();if(!v)return;const store=exportPaths().root;
 console.log('[SYNC ACTIVE] Backup lengkap project aktif termasuk aset; source/ACC tetap di tempat. Google Drive verified dahulu, lalu push commit Git yang sudah direview. Tidak auto-stage atau delete.');
 if(await ask('Tutup Studio. Ketik SYNC (Enter = batal): ')!=='SYNC')return;
 const unlock=enterWorkspace(ROOT);let driveStatus='NOT_VERIFIED';try{
  const archive=archiveProject({root:ROOT,store,slug:v.slug,confirmed:true,disposition:'active-checkpoint',retainActive:true});
  await syncConnectedCheckpoint({root:ROOT,store,archive});driveStatus='VERIFIED';const result=syncCurrentBranch(ROOT,{confirmed:true});console.log('[SYNC COMPLETE] Active checkpoint Drive '+driveStatus+' | Git '+result.status+' '+result.commit);
 }catch(e){console.error('[SYNC PARTIAL] Drive '+driveStatus+' | Git NOT VERIFIED; source/checkpoint lokal dipertahankan. '+redactSecrets(e.message));}finally{unlock();}
}
async function migrationReadiness(){
 const unlock=enterWorkspace(ROOT);try{
  console.log('\n=== CEK PINDAH KOMPUTER (READ-ONLY) ===');
  const release=runScript('check-release.mjs'),modules=runScript('check-skill-integrity.mjs');
  const git=gitPortabilityStatus(ROOT),drive=driveSetupStatus(),store=exportPaths().root;
  console.log('[GIT LOCAL] '+JSON.stringify(git)+' | Remote not checked; ignored project files need separate backup.');
  console.log('[DRIVE LOCAL] '+(drive.connected?'configured':'not connected')+' | '+(drive.profile?'shared profile present':'profile not bound')+' | remote not checked; '+(drive.issue??'reconnect on new PC if required'));
  console.log('[TRANSFER] Master root: '+ROOT+' | external backup root: '+store);
  let invalid=0,archiveCount=0;for(const archive of listArchives()){try{verifyArchive(archive);archiveCount++;}catch(e){invalid++;console.warn('[ARCHIVE INVALID] '+path.basename(archive)+': '+redactSecrets(e.message));}}
  const ed=editorSnapshotOverview(path.join(store,'EditorSnapshots'));const storage=externalStorageOverview(store);
  console.log('[LOCAL ARCHIVE] '+archiveCount+' verified project archives, '+invalid+' invalid; '+storage.invalidSnapshots+' invalid engine snapshots; '+ed.verified.length+' verified editor snapshots, '+ed.invalid.length+' invalid.');
  for(const g of storage.groups.filter(g=>g.bytes>0))console.log('[TRANSFER INVENTORY] '+g.file+': '+(g.bytes/1048576).toFixed(2)+' MiB');
  console.log('[NEXT] Full Backup Master (menu 1) + copy complete required external store (including EditorSnapshots/.objects-v3, candidates and original/ACC evidence); never copy raw OAuth tokens. Preserve portable encrypted envelope separately or via Git, reconnect with same account.');
  console.log('[MIGRATION] '+(!release||!modules||invalid||ed.invalid.length||storage.invalidSnapshots?'LOCAL CHECK FAIL':'LOCAL CHECK ONLY')+' — no migration, remote verification, candidate coverage or Windows restore proved.');
 }finally{unlock();}
}
async function recoverEditing(){
 const unlock=enterWorkspace(ROOT);try{
  const store=exportPaths().root,base=path.join(store,'EditorSnapshots'),report=editorSnapshotOverview(base);
  if(report.invalid.length)console.warn('[EDIT BACKUP] '+report.invalid.length+' snapshot tidak terverifikasi; dipertahankan untuk investigasi.');
  const row=await choose(report.verified,'SNAPSHOT SOURCE (bukan backup aset lengkap):',v=>`${v.createdAt??v.name} | ${v.files} file | v${v.version}`,v=>[v.name]);
  if(!row)return;const dest=path.join(store,'RecoveredEditorSnapshots',row.name+'-'+Date.now());
  const result=recoverEditorSnapshot({root:ROOT,base,name:row.name,dest});console.log('[RECOVERY] '+result.files+' file terverifikasi: '+result.dest+' | Source aktif dan ACC tidak diubah. Bandingkan dan pulihkan sesuai scope.');
 }finally{unlock();}
}
async function doRender(target=null,fullHq=false){
  let unlock=enterWorkspace(ROOT);try{
  // Sinkronkan lebih dulu agar daftar scene untuk project baru juga aktual.
  if(!runScript('prepare-studio.mjs',['--render']))return;
  const video=target?catalogVideos().find(v=>v.id===target.id&&v.slug===target.slug):await chooseVideo();
  if(!video)return console.log('[MENU] Tidak ada video terpilih atau project berubah setelah sync.');
  let scope,profile;
  try{
    if(fullHq){
      scope={mode:'full',selection:'',plan:makeRenderPlan(video,'full')};
      profile=renderProfileChoices(classifyRenderProject(ROOT,video),'full').find(([,key])=>['high','social'].includes(key))[1];
    }else{
      scope=await chooseInteractiveRenderScope(video,async q=>{const value=await ask(q);return value==='0'?'':value;},text=>ui.line(text));
      if(!scope)return console.log('[MENU] Render dibatalkan.');
      profile=await chooseInteractiveRenderProfile(classifyRenderProject(ROOT,video),scope.mode,ask,text=>ui.line(text));
    }
    if(!profile)return console.log('[MENU] Render dibatalkan.');
  }catch(e){return console.log('[MENU] '+e.message)}
  const {mode,selection,plan}=scope;
  console.log(`\n[RENDER] ${video.title} | ${mode.toUpperCase()} | ${plan.length} MP4 | ${RENDER_PROFILES[profile].label}`);
  for(const job of plan)console.log(`  • ${job.title} [${job.id}]`);
  const store=exportPaths().root, hq=mode==='full'&&['high','social'].includes(profile);
  const before=hq?completionStatus(ROOT,store,video.slug).receipt?.id:null;
  if(!runScript('render-menu.mjs',[video.id,'--mode',mode,'--profile',profile,...(selection?[mode==='scene'?'--scene':'--scenes',selection]:[])]))return;
  unlock();unlock=null;
  if(profile==='hq')console.log('[HQ] Ekspor selesai. Status produksi dan FINAL ACC tetap.');
  else if(!hq)console.log('[INFO] Preview selesai. Status project dan FINAL ACC tetap.');
  if(hq){const after=completionStatus(ROOT,store,video.slug);if(after.status==='HQ REVIEW'&&after.receipt.id!==before){if(fullHq)await reviewCompletion(video,store,after);else console.log('[HQ REVIEW] Review MP4 lalu Kelola Project > Review FINAL ACC. Tidak ada ACC otomatis.');}else console.log('[BELUM SIAP] Render selesai, tetapi belum ada receipt HQ baru yang valid. MP4 tetap tersimpan; tidak ada ACC atau arsip. '+after.status+(after.reason?' — '+after.reason:'')+'. '+completionNextAction(after.status));}

  }finally{unlock?.();}
}
async function doRename(target=null){
  const project=target?currentTarget(target):await choose(currentProjects(),'PROJECT TERSEDIA:',p=>`${p.title} [${p.id}] (projects/${p.folder})`,p=>[p.id,p.slug,p.folder]);
  if(!project)return;
  console.log('\n  1. Ganti judul saja (paling aman)');
  console.log('  2. Ganti judul + slug + folder + path aset');
  console.log('  3. Sesuaikan slug ke nama folder saat ini');
  console.log('  4. Sesuaikan nama folder ke slug saat ini');
  const mode=await ask('Pilih 1/2/3/4 (Enter = kembali): ');
  if(!mode)return console.log('[MENU] Rename dibatalkan.');
  if(!['1','2','3','4'].includes(mode))return console.log('[MENU] Mode tidak valid.');
  let args=[project.id];
  if(mode==='1'||mode==='2'){
    const title=await ask('Judul baru (Enter = kembali): ');
    if(!title)return console.log('[MENU] Rename dibatalkan.');
    if(mode==='1')args.push('--title-only','--title',title);
    else args.push('--name',title);
  }else args.push(mode==='3'?'--adopt-folder':'--repair');
  console.log(`\n[MENU] Project: ${project.title} [${project.id}]`);
  if(mode==='2')console.log('[PERHATIAN] Mode ini juga mengubah slug, nama folder, dan referensi aset project TERPILIH.');
  const confirmation=await ask('Ketik RENAME untuk melanjutkan (selain itu batal): ');
  if(confirmation!=='RENAME')return console.log('[MENU] Rename dibatalkan; tidak ada perubahan.');
  runScript('rename-video.mjs',[...args,'--yes']);
}
async function archiveConfirmed(video,disposition="final-acc",{automatic=false}={}){
  const setup=driveSetupStatus();
  if(setup.issue||!setup.connected||!setup.required){
    console.warn('[ARSIP TERTUNDA] Hubungkan Google Drive Archive dan aktifkan cloud wajib. Source tetap di Master. Pilih status yang sama untuk mencoba lagi.');
    return false;
  }
  console.log('[ARSIP] Source keluar hanya setelah salinan Drive berhasil diunduh dan diverifikasi.');
  let replacement=[];
  if(!automatic){
   const cloud=(await listCloudArchives()).filter(r=>r.key.replace(/-\d{8}-\d{6}-[a-f0-9]{8}$/,'')===video.slug);
   if(cloud.length>1){console.warn('[ARSIP] Konflik duplikat cloud; source tetap aktif.');return false;}
   if(cloud.length===1){console.log('[ARSIP] Existing cloud '+cloud[0].key+'; data identik di-skip, jika berbeda versi lama dipertahankan.');if(await ask('Ketik TIMPA untuk mengizinkan update file yang sama (Enter = batal): ')!=='TIMPA')return false;replacement=[cloud[0].key,cloud[0].sha256];}
  }
  const ok=runScript('project-storage.mjs',['archive',video.slug,'--confirmed',disposition,...replacement]);
  if(ok)console.log('[ARCHIVED] Mentahan terverifikasi di '+path.join(exportPaths().root,'ArchivedProjects')+' dan dikeluarkan dari daftar aktif. Pulihkan melalui Kelola Project > Pulihkan Project.');
  else console.log('[ARSIP BELUM SELESAI] Periksa error di atas; jangan hapus source manual. Tidak ada persetujuan produksi baru dari proses penyimpanan.');
  return ok;
}
async function reviewCompletion(video,store,status){
  if(status.status!=='HQ REVIEW')return false;
  console.log('\n[HQ REVIEW] MP4: '+path.join(store,status.receipt.mp4));
  console.log(status.receipt.profile==='high'?'HQ Diagnostic: bukan Final Social atau bukti spatial legacy.':'Final Social: gate teknis PASS, bukan persetujuan kreatif.');
  console.log('Tonton MP4 penuh di HP, cek visual, VO/sync, caption, sound/listening, native Save/reload, lalu tutup Studio.');
  console.log('  1. FINAL ACC & ARSIPKAN — setujui hasil final dan pindahkan mentahan ke backup eksternal terverifikasi');
  console.log('  2. Catat FINAL ACC (tanpa arsip) — selesai produksi, source tetap tersedia');
  console.log('  0. Review nanti — tanpa ACC atau arsip');
  const choice=await ask('Pilih setelah review (Enter = nanti): ');
  if(!['1','2'].includes(choice))return false;
  approveCompletion({root:ROOT,store,slug:video.slug,receiptId:status.receipt.id,confirmed:true});
  console.log('[COMPLETED] FINAL ACC tercatat.');
  return choice==='1'?archiveConfirmed(video):true;
}
async function chooseQaScope(){
 const option=await menu(['QA aktif','QA historis — project selesai di workspace','Audit lengkap — aktif dan selesai']);
 if(['1','2','3'].includes(option))runScript('studio-check.mjs',['--scope='+['active','history','all'][Number(option)-1]]);
}
async function doProjectStatus(target=null,task='status'){
  const store=exportPaths().root,videos=target?[registeredTarget(target)]:catalogVideos();
  printVideoList(videos,store);
  if(!videos.length)return;
  let mode=task==='status'?'4':'2';
  if(task==='archive'){
    const choice=target?'1':await menu(['Arsipkan satu project','Arsipkan beberapa project']);
    if(!['1','2'].includes(choice))return;
    mode=choice==='1'?'1':'3';
  }
  if(mode==='4'){
    const v=target?videos[0]:await choose(videos,null,null,v=>[v.id,v.slug]);
    if(!v)return;
    console.log(v.title+' — selesai atau upload akan mengarsipkan source ke Google Drive dan mengeluarkannya dari Master setelah verifikasi. Tanpa render ulang atau perubahan ACC.');
    const choice=await menu(['Selesai dan arsipkan ke Drive','Sudah upload dan arsipkan ke Drive','Buka kembali tanpa arsip']);
    const answer=['SELESAI','UPLOAD','BUKA'][Number(choice)-1];
    if(!['SELESAI','UPLOAD','BUKA'].includes(answer))return;
    const unlock=enterWorkspace(ROOT);
    try{
      const dir=projectDirectory(ROOT,v.slug);
      recordOperatorStatus(dir,v,answer);
      console.log('[STATUS] '+(operatorLabel(dir,v)||'Aktif')+' | QA dan FINAL ACC tidak berubah.');
    }finally{unlock();}
    if(answer!=='BUKA'){
      return archiveConfirmed(v,answer==='UPLOAD'?'operator-published':'operator-finished',{automatic:true});
    }
    return false;
  }
  if(!['1','2','3'].includes(mode))return;
  if(mode==='1'||mode==='3'){
    let selected=[];
    if(mode==='1'){const v=target?videos[0]:await choose(videos,null,null,v=>[v.id,v.slug]);if(!v)return;selected=[v];}
    else {const input=await ask('Nomor project dipisahkan koma (Enter = kembali): ');if(!input)return;
      const ids=input.split(',').map(x=>x.trim());
      if(ids.some(x=>!/^\d+$/.test(x)||Number(x)<1||Number(x)>videos.length)||new Set(ids.map(Number)).size!==ids.length)return console.log('[MENU] Pilihan tidak valid/duplikat.');
      selected=ids.map(x=>videos[Number(x)-1]);}
    console.log('Project terpilih: '+selected.map(v=>v.title+' ['+v.slug+']').join(', '));
    console.log('Tutup Studio. Source akan diarsipkan terverifikasi. MP4 eksternal tetap ada. Tidak mengubah QA, FINAL ACC atau approval scene.');
    const answer=await ask('Ketik SELESAI jika semua selesai, UPLOAD jika semua sudah dipublikasikan (Enter = batal): ');
    if(!['SELESAI','UPLOAD'].includes(answer))return;
    const disposition=answer==='UPLOAD'?'operator-published':'operator-finished';
    let count=0;for(const v of selected){if(!await archiveConfirmed(v,disposition))break;count++;}
    console.log(`[ARSIP] ${count}/${selected.length} berhasil. Project yang belum diproses tetap aktif.`);return;
  }
  console.log('Jalur FINAL ACC: HQ otomatis jika belum ada bukti terkini.');
  const video=target?videos[0]:await choose(videos,null,null,v=>[v.id,v.slug],'\nPilih video untuk selesai / arsip (Enter = kembali): ');
  if(!video)return;
  if(!video.projectDir)return console.log('[MENU] Project source tidak terdaftar; periksa sync.');
  const status=completionStatus(ROOT,store,video.slug);
  console.log(`\n=== ${video.title} ===\nStatus: ${status.status}${status.reason?' — '+status.reason:''}`);
  console.log(completionNextAction(status.status));
  if(status.status==='HQ REVIEW')return await reviewCompletion(video,store,status);
  if(['COMPLETED','FINAL ACC LEGACY'].includes(status.status)){
    if(status.receipt)console.log('MP4: '+path.join(store,status.receipt.mp4));
    if(status.status==='FINAL ACC LEGACY')console.log('FINAL ACC historis tanpa receipt HQ; bukan bukti render terkini.');
    console.log('Tutup Studio. Mentahan akan disalin dan diverifikasi di luar Master sebelum dikeluarkan dari workspace. MP4 tetap tersimpan.');
    if(await ask('Arsipkan project yang sudah FINAL ACC? (1 = ya, Enter = kembali): ')==='1')await archiveConfirmed(video);
    return;
  }
  if(status.status==='UNVERIFIED')return console.log('[BELUM SIAP] Bukti tidak dapat diverifikasi. Periksa penyebab di atas; tidak ada perubahan.');
  if(!['IN PROGRESS','RENDER OUTDATED'].includes(status.status))return console.log('[BELUM SIAP] Status tidak dikenal; tidak ada perubahan.');
  await doRender(video,true);
}
async function doRestore(){
  const mode=await ask('1. Archive eksternal (default) / 2. Sampah lama / 3. Google Drive (Enter = 1, 0 = kembali): ');if(mode==='0')return;
  if(mode==='3'){const selected=await chooseCloud();if(selected&&runScript('drive-archive.mjs',['download',selected.key]))await restoreVerified(path.join(exportPaths().root,'ArchivedProjects',selected.key));return;}
  if(!['','1','2'].includes(mode))return;
  if(mode!=='2'){
    const {ensureExportDirs}=await import('./export-paths.mjs');const base=path.join(ensureExportDirs().root,'ArchivedProjects');
    const entries=fs.existsSync(base)?fs.readdirSync(base,{withFileTypes:true}).filter(e=>e.isDirectory()&&!e.name.startsWith('.')&&fs.existsSync(path.join(base,e.name,'archive-manifest.json'))):[];
    const selected=await choose(entries,'ARSIP EKSTERNAL:',e=>e.name,e=>[e.name]);if(selected)await restoreVerified(path.join(base,selected.name));return;
  }
  const directory=path.join(ROOT,'library','sampah');
  if(!fs.existsSync(directory))return console.log('[MENU] Arsip belum tersedia.');
  const entries=fs.readdirSync(directory,{withFileTypes:true})
    .filter(d=>d.isDirectory()&&fs.existsSync(path.join(directory,d.name,'restore.json')))
    .flatMap(d=>{
      try{
        const data=JSON.parse(fs.readFileSync(path.join(directory,d.name,'restore.json'),'utf8'));
        return [{name:d.name,data}];
      }catch(e){console.warn('[MENU] Arsip tidak terbaca: '+d.name);return []}
    });
  const selected=await choose(entries,'VIDEO DALAM ARSIP:',e=>`${e.data.video?.title??'(tanpa judul)'} [${e.data.video?.id??'?'}] (${e.name})`,e=>[e.name]);
  if(!selected)return;
  runScript('restore-video.mjs',[selected.name]);
}

async function doSound(target=null){
      heading('SOUND REVIEW');
      const a=await menu(['Library SFX eksternal (HTML offline)','Preview scene + Interactive Sound Review (render Remotion)','Validasi JSON pilihan (read-only)']);
      if(a==='1'){
        const {ensureExportDirs,availableFile,timestamp}=await import('./export-paths.mjs');
        const dir=path.join(ensureExportDirs().root,'Sound-Review');fs.mkdirSync(dir,{recursive:true});
        runScript('sound-review.mjs',['library',availableFile(dir,'Sound-Audition-'+timestamp(),'.html')]);
      }else if(a==='2'){
        const unlock=enterWorkspace(ROOT);try{
        if(!runScript('prepare-studio.mjs',['--render']))return;
        const v=target?registeredTarget(target):await chooseVideo();if(!v)return;printSceneList(v);
        const scene=await ask('Nomor / ID scene (Enter = kembali): ');if(scene)runScript('render-menu.mjs',[v.id,'--mode','scene','--scene',scene,'--profile','preview','--sound-review']);
        }finally{unlock();}
      }else if(a==='3'){
        const f=await ask('Path Sound-Selection.json (Enter = kembali): ');if(!f)return;
        const file=f.replace(/^["']|["']$/g,'');const doc=JSON.parse(fs.readFileSync(file,'utf8'));
        if(doc.context?.kind==='library')runScript('sound-review.mjs',['check',file]);
        else{const v=target?registeredTarget(target):await chooseVideo();if(v)runScript('sound-review.mjs',['check',file,path.join(ROOT,v.projectDir)]);}
      }}

function listArchives(){
  const base=path.join(exportPaths().root,'ArchivedProjects');
  if(!fs.existsSync(base))return [];
  return fs.readdirSync(base,{withFileTypes:true}).filter(e=>e.isDirectory()&&!e.name.startsWith('.')&&fs.existsSync(path.join(base,e.name,'archive-manifest.json'))).map(e=>path.join(base,e.name));
}
async function chooseCloud(){return choose(await listCloudArchives(),'ARSIP CLOUD:',r=>`${r.key} (${(r.bytes/1048576).toFixed(2)} MiB)`,r=>[r.key]);}
async function restoreVerified(folder){const report=archiveCompatibility(ROOT,folder);console.log('[RESTORE COMPATIBILITY] '+report.status);if(report.changed.length)console.log('[RESTORE] changed core: '+report.changed.join(', '));if(report.changedFiles?.length)console.log('[RESTORE] changed files: '+report.changedFiles.join(', '));if(report.status==='INCOMPATIBLE'){console.log('[RESTORE] Arsip utuh; gunakan Master kompatibel dari '+report.snapshot+'; jangan overwrite core aktif.');return;}const args=['restore',folder];if(report.status==='METADATA_ONLY_CANDIDATE'){if(await ask('Hanya metadata berbeda. Ketik METADATA untuk restore (Enter = batal): ')!=='METADATA')return;args.push('--metadata-only-confirmed');}if(report.status==='OPERATIONAL_ONLY_CANDIDATE'){if(await ask('Hanya tools operasional terpilih berbeda. Restore wajib lulus audit statis; ketik OPERASIONAL (Enter = batal): ')!=='OPERASIONAL')return;args.push('--operational-only-confirmed');}runScript('project-storage.mjs',args);}
async function portableLogin(){if(!fs.existsSync(path.join(ROOT,PORTABLE_NAME)))throw Error('Credential portable belum ada; gunakan menu 8 atau git pull');const password=await askSecret('Passphrase credential portable (tidak ditampilkan): ');if(!password)return false;await authorizeDesktopClient(openPortable(ROOT,password));return true;}
async function firstRunDrive(){try{migrateDrivePolicy();if(migrateLocalProtection())console.log('[DRIVE] Local OAuth configuration protected with Windows DPAPI.');const state=driveSetupStatus();if(state.issue)console.warn('[DRIVE] '+state.issue);if(state.portable&&!state.connected)console.log('[DRIVE] Credential portable ditemukan; hubungkan lewat Kelola Project > Google Drive Archive bila diperlukan.');}catch(e){console.warn('[DRIVE] '+redactSecrets(e.message));}}
async function doDrive(){
  heading('GOOGLE DRIVE ARCHIVE');
  const setup=driveSetupStatus();console.log('Mode: '+(setup.required?'CLOUD REQUIRED':'ARSIP DRIVE DIJEDA'));if(setup.issue)console.warn('[DRIVE] '+setup.issue+'; gunakan reconnect atau mode lokal eksplisit.');
  const a=await menu(['Hubungkan / hubungkan ulang (OAuth Desktop JSON)','Aktifkan cloud wajib sebelum arsip','Jeda arsip Drive (source tetap di Master)','Status koneksi & folder','Upload arsip lokal yang sudah ada','Daftar arsip cloud','Download arsip cloud (tanpa restore)','Buat credential portable terenkripsi','Hubungkan dari credential portable','Rotasi credential portable (backup lama)','Pasang Git credential & size guard (lokal)','Ikat folder arsip bersama untuk PC/laptop (non-secret)','Perbarui arsip cloud existing (ID file tetap; backup lama dilindungi)','Audit revisi cloud & ukuran pin (read-only)','Download revisi historis terverifikasi']);
  if(a==='1'){const f=await ask('Path OAuth Desktop client JSON di luar Master (Enter = kembali): ');if(f)runScript('drive-archive.mjs',['reconnect',f.replace(/^["']|["']$/g,'')]);}
  else if(a==='2'){if(await ask('Ketik CLOUD untuk mewajibkan upload sebelum arsip: ')==='CLOUD')runScript('drive-archive.mjs',['enable']);}
  else if(a==='3'){if(await ask('Ketik LOKAL untuk arsip tanpa Google Drive: ')==='LOKAL')runScript('drive-archive.mjs',['disable']);}
  else if(a==='4')runScript('drive-archive.mjs',['status']);
  else if(a==='5'){const archive=await choose(listArchives(),'ARSIP LOKAL:',f=>path.basename(f),f=>[path.basename(f)]);if(archive&&await ask('Ketik UPLOAD untuk mengirim arsip ke Google Drive: ')==='UPLOAD')runScript('drive-archive.mjs',['upload',archive]);}
  else if(a==='6')runScript('drive-archive.mjs',['list']);
  else if(a==='7'){const selected=await chooseCloud();if(selected)runScript('drive-archive.mjs',['download',selected.key]);}
  else if(a==='8'){
    const f=await ask('Path OAuth Desktop JSON di luar Master (Enter = kembali): ');if(!f)return;
    const password=await askSecret('Passphrase (minimal 16 karakter, tidak ditampilkan): ');if(!password)return;
    if(password!==await askSecret('Ulangi passphrase: '))throw Error('Passphrase tidak sama');
    createPortable(ROOT,f.replace(/^["']|["']$/g,''),password);console.log('[DRIVE] '+PORTABLE_NAME+' dibuat. Hanya file terenkripsi yang boleh masuk Git.');
  }
  else if(a==='9'){await portableLogin();}
  else if(a==='10'){
    const f=await ask('Path JSON pengganti di luar Master (Enter = kembali): ');if(!f)return;
    const password=await askSecret('Passphrase baru (minimal 16 karakter): ');if(!password)return;
    if(password!==await askSecret('Ulangi passphrase: '))throw Error('Passphrase tidak sama');
    if(await ask('Ketik ROTASI untuk mengganti envelope dengan backup lama: ')!=='ROTASI')return;
    const backup=rotatePortable(ROOT,f.replace(/^["']|["']$/g,''),password,exportPaths().root);console.log('[DRIVE] Portable rotated; encrypted backup: '+backup+'. Reconnect menggunakan menu 9.');
  }else if(a==='11'){runScript('credential-security.mjs',['install-hook']);}else if(a==='12'){if(await ask('Ketik BIND untuk mengikat folder Drive saat ini ke profil Git: ')==='BIND')runScript('drive-archive.mjs',['bind-profile']);}
  else if(a==='13'){
    const archive=await choose(listArchives(),'ARSIP LOKAL TERBARU:',f=>path.basename(f),f=>[path.basename(f)]);if(!archive)return;
    const selected=await chooseCloud();if(!selected)return;
    console.log('Lokal: '+path.basename(archive)+' | Remote lama: '+selected.key+'; versi lama dipin dan tetap memakai kuota. Tutup produksi di PC lain.');
    if(await ask('Ketik TIMPA untuk mengganti isi file cloud yang sama: ')==='TIMPA')runScript('drive-archive.mjs',['replace',archive,selected.key,selected.sha256]);
  }else if(a==='14'){const selected=await chooseCloud();if(selected)runScript('drive-archive.mjs',['revision-audit',selected.key]);}
  else if(a==='15'){const selected=await chooseCloud();if(selected&&runScript('drive-archive.mjs',['revision-audit',selected.key])){const revision=await ask('ID revisi historis yang dipin (Enter = kembali): ');if(revision)runScript('drive-archive.mjs',['revision-download',selected.key,revision]);}}

}
async function doManage(){
  heading('KELOLA PROJECT');
  const a=await menu(['Dashboard Project','Rename Project','Status Project','Pulihkan Project','Daftar Project Selesai & Arsip (verifikasi)','Google Drive Archive','Daftar Project & Status (verifikasi)','Arsipkan Project','Review FINAL ACC','Ekspor Video']);
  if(a==='1')await projectDashboard();
  else if(a==='2')await doRename();
  else if(a==='3')await doProjectStatus();
  else if(a==='4')await doRestore();
  else if(a==='5')printVideoList(catalogVideos(),exportPaths().root,{completedOnly:true});
  else if(a==='6')await doDrive();
  else if(a==='7')printVideoList(catalogVideos(),exportPaths().root);
  else if(a==='8')await doProjectStatus(null,'archive');
  else if(a==='9')await doProjectStatus(null,'final');
  else if(a==='10')await doRender();
}
async function smartMaintenance(){
  console.log('\n=== SMART MAINTENANCE ===');
  printStartupProfile(exportPaths().logs);
  const lock=workspaceStatus(ROOT);console.log('[LOCK] workspace: '+lock.status+' '+(lock.reason??''));
  if(['ACTIVE','UNKNOWN'].includes(lock.status)){runScript('doctor.mjs');return;}
  const unlock=enterWorkspace(ROOT);try{
  const prepared=runScript('prepare-studio.mjs',['--maintenance']);
  const tests=prepared; // maintenance preparation includes explicit full regression
  console.log('[QA] Static/runtime preparation + full regression: '+(prepared?'PASS':'FAIL (see phase log)')+' | Native render/listening: NOT VERIFIED');
  const cleanupOk=runScript('clean-master.mjs'); // dry-run only; no automatic removal of historical files
  console.log('[STORAGE] Cloud mode: '+(driveSetupStatus().required?'CLOUD REQUIRED':'LOCAL ONLY')+'; no automatic external backup deletion.');
  const {groups,breakdown,projects}=storageOverview(ROOT);
  for(const g of groups)console.log(`[STORAGE] ${g.file}: ${(g.bytes/1048576).toFixed(2)} MiB`);
  for(const g of breakdown)console.log(`[STORAGE SUBSET] ${g.file}: ${(g.bytes/1048576).toFixed(2)} MiB (included in ${g.parent})`);
  let errors=cleanupOk?0:1;const eligible=[];
  try{const r=generatedMirrorAudit(ROOT);console.log(`[MIRROR AUDIT] ${r.status} | ${r.projects.reduce((n,p)=>n+p.matched,0)} exact files; ${r.extraRoots.length} extra roots (read-only; no manual removal).`);if(r.status==='DRIFT')errors++;}catch(e){errors++;console.warn('[MIRROR AUDIT] BLOCKED: '+redactSecrets(e.message));}
  let handoffOK=false;try{const r=inspectRuntime(ROOT);handoffOK=r.ok;console.log('[CHATGPT RUNTIME] '+r.status+(r.reason?' | '+redactSecrets(r.reason):' | '+(r.metadata.cacheBytes/1048576).toFixed(2)+' MiB; native cloud render NOT VERIFIED'));}catch(e){console.warn('[CHATGPT RUNTIME] PENDING: '+redactSecrets(e.message));}
  try{const external=externalStorageOverview(exportPaths().root);for(const g of external.groups)console.log(`[EXTERNAL] ${g.file}: ${(g.bytes/1048576).toFixed(2)} MiB`);console.log(`[SNAPSHOTS] Duplicate asset potential: ${(external.duplicateSnapshotAssetBytes/1048576).toFixed(2)} MiB (read-only); invalid: ${external.invalidSnapshots}`);if(external.invalidSnapshots)errors++;}catch(e){errors++;console.warn('[STORAGE] '+redactSecrets(e.message));}
  try{const ed=editorSnapshotOverview(path.join(exportPaths().root,'EditorSnapshots'));console.log(`[EDIT BACKUP] ${ed.verified.length} snapshot terverifikasi, ${ed.invalid.length} tidak valid; penghematan payload v3 ${(ed.savedPayloadBytes/1048576).toFixed(2)} MiB; ${ed.olderReview.length} lebih lama dari 3 snapshot terakhir (review saja, semua dipertahankan).`);if(ed.invalid.length)errors++;}catch(e){errors++;console.warn('[EDIT BACKUP] '+redactSecrets(e.message));}
  console.log('[SECURITY] Git guard: '+hookStatus(ROOT)+' | pre-push: '+pushHookStatus(ROOT));const ds=driveSetupStatus();console.log('[DRIVE] Shared profile: '+(ds.profile?'present':'not bound')+' | Local protection: '+ds.protection);console.log('[DRIVE] '+(ds.connected?'Configured locally (online not checked)':'Not connected')+(ds.issue?' | '+ds.issue:''));
  try{const d=duplicateAssetOverview(ROOT);console.log(`[STORAGE] Duplikat byte-identik: ${d.groups.length} kelompok, ${(d.potentialBytes/1048576).toFixed(2)} MiB potensi (audit saja; tidak dihapus).`);}catch(e){errors++;console.warn('[STORAGE] '+e.message);}
  for(const p of projects){try{const plan=cleanupPlan(projectDirectory(ROOT,p.slug));if(plan.length){eligible.push(p.slug);console.log(`[ASR] ${p.slug}: ${plan.length} kandidat, ${(plan.reduce((n,c)=>n+c.bytes,0)/1048576).toFixed(2)} MiB`);}}catch(e){errors++;console.warn('[STORAGE] '+p.slug+': '+e.message);}}
  for(const f of listArchives()){try{verifyArchive(f);}catch(e){errors++;console.warn('[ARCHIVE] '+f+': '+e.message);}}
  if(eligible.length&&prepared&&tests&&!errors&&await ask('Ketik ARSIP ASR untuk memindahkan kandidat terverifikasi (Enter = lewati): ')==='ARSIP ASR'){
    for(const slug of eligible)if(!runScript('project-storage.mjs',['cleanup',slug,'--confirmed']))errors++;
  }else if(!eligible.length)console.log('[STORAGE] Tidak ada kandidat ASR aman; file produksi dipertahankan.');
  console.log(prepared&&tests&&!errors&&handoffOK?'[MAINTENANCE] Pemeriksaan selesai.':'[MAINTENANCE] Ada temuan. Baca log; jangan reset project.');
  console.log('[BACKUP] '+exportPaths().root);
}finally{unlock();}
}
async function driveAndGit(){
 heading('GOOGLE DRIVE & GIT');
 const a=await menu(['Google Drive Archive','Sinkronkan arsip Drive + push Git','Simpan project aktif ke Drive + push Git','Buat salinan pindah komputer','Cek kesiapan pindah komputer']);
 if(a==='1')await doDrive();else if(a==='2')await unifiedSync();else if(a==='3')await syncActiveProject();else if(a==='4')await migrationCopy();else if(a==='5')await migrationReadiness();
}
async function systemInformation(){
 heading('SYSTEM INFORMATION');ui.line(studioVersion());ui.line(`Node ${process.version} | ${process.platform}/${process.arch}`);
 ui.line(`Workspace: ${ROOT}`);ui.line(lastHandoffSummary());
 ui.line('Informasi lokal saja; tidak menjalankan sync, QA atau remote check.',{tone:'muted'});
 if(await menu(['Doctor (diagnosis eksplisit)'])==='1')runScript('doctor.mjs');
}
async function handle(choice){
 switch(choice){
 case '1':return doManage();
 case '2':return doRender();
 case '3':return doSound();
 case '4':return chooseQaScope();
 case '5':return doZip();
 case '6':return masterBackup();
 case '7':return driveAndGit();
 case '8':return smartMaintenance();
 case '9':return systemInformation();
 default:throw Error('Pilihan tidak dikenal.');
 }
}
try{
  await firstRunDrive(); // Existing local credential protection/migration, no remote login.
  while(true){
    heading('MOTIONGRAPHIC STUDIO — MENU');
    try{const count=handoffProjects(ROOT,{repairList:true}).length;ui.line(`${count} project di workspace (bukan jumlah FINAL ACC)`);}catch{ui.line('Metadata project perlu diperiksa.',{tone:'review'});}
    ui.line(lastHandoffSummary(),{tone:'muted'});
    let offset=1;for(const [group,items] of MAIN_MENU){ui.line(group,{tone:'heading'});ui.options(items,{offset,showBack:false});offset+=items.length;}
    ui.line('0. Keluar',{indent:1,tone:'muted'});
    const choice=await askChoice(ask,Array.from({length:offset-1},(_,i)=>String(i+1)),{prompt:'Pilih menu (0 / Enter = keluar): ',ui});
    if(!choice){console.log('Selesai.');break;}
    try{await handle(choice)}catch(e){console.error('[MENU] '+redactSecrets(e?.message||e));}
  }
}catch(e){if(e?.code!=='ERR_USE_AFTER_CLOSE')console.error('[MENU] '+redactSecrets(e?.message||e));process.exitCode=1;}finally{rl.close()}
