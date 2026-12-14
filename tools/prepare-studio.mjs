#!/usr/bin/env node
/** Automasi startup: dependency (pertama kali), sync, lalu audit. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPreflightLog} from './studio-preflight.mjs';
import {runFullStaticAudit} from './studio-check.mjs';
import {prepareNewProjectFonts,restoreSharingPrinterFonts} from './font-library.mjs';
import {enterWorkspace} from './production-lock.mjs';
import {requireNode,systemPreflight,setupEnvironment} from './environment-setup.mjs';
import {runStartupRegression} from './startup-qa.mjs';
import {assertSafeEditingRegistry,isEditingQualityFailure} from './editing-registry-safety.mjs';
import {startupReceiptDir} from './run-regression.mjs';
import {ensureDependencies,inspectNpmVersion} from './dependency-integrity.mjs';
import {ensureGitGuards} from './credential-security.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const render=process.argv.includes('--render'),maintenance=process.argv.includes('--maintenance'),ci=process.argv.includes('--ci');
const editing=!render&&!maintenance&&!ci;
if(ci&&(render||maintenance||process.argv.includes('--skip-regression')))throw Error('--ci cannot be combined with render, maintenance or skip-regression');
const controller=new AbortController(),cancel=()=>controller.abort(),checkCancelled=()=>{if(controller.signal.aborted)throw Error('Persiapan dibatalkan');};
process.on('SIGINT',cancel);process.on('SIGTERM',cancel);const onMessage=m=>{if(m==='cancel-preparation')cancel();};process.on('message',onMessage);
const leaseStarted=Date.now();let release;try{release=enterWorkspace(root);}catch(e){console.error('[STUDIO] '+e.message);process.exit(1);}
const started=Date.now();let preflight,environmentReady=false,media=[],runtimeEvidence={};
console.log('[STUDIO] Persiapan otomatis...');
const activity=(action,label)=>{if(process.connected)try{process.send({kind:'studio-preparation-activity',action,label},()=>{});}catch{}};
const log=createPreflightLog('Studio-startup.log',{activity});
console.log('[STUDIO] Log sesi: '+log.file);log.profile('workspace lease',(Date.now()-leaseStarted)/1000);
try{requireNode();}catch(e){console.error('[STUDIO] '+e.message);process.exit(1);}
if(fs.existsSync(path.join(root,'motiongraphic-video.json'))){
  console.error('[LOKASI PROJECT SALAH] motiongraphic-video.json ditemukan di ROOT Master Studio.');
  console.error('Jangan copy isi src/ dan public/ video ke root. Pulihkan backup, lalu gunakan FILE CHANGE ONLY dengan path projects/<slug>/ dari root.');
  console.error('File master kamu mungkin tertimpa: backup dan periksa sebelum lanjut.');
  process.exit(1);
}
try{
 console.log('[STUDIO] Memeriksa release, Node dan environment...');
 log.run('Versi Master dan history','check-release.mjs');
 preflight=await log.measure('system preflight',()=>systemPreflight(root));for(const warning of preflight.warnings)console.warn('[ENV] '+warning);
 console.log('[ENV] npm '+inspectNpmVersion(root));
 console.log('[STUDIO] Memeriksa dependency berdasarkan package-lock (npm ls/import probe)...');
 await log.measure('dependency integrity/repair',()=>ensureDependencies(root,{notify:log.environmentLog}));checkCancelled();
 console.log('[STUDIO] Dependency siap.');
 if(editing||maintenance){const guards=ensureGitGuards(root);console.log('[GIT GUARD] '+guards.status+' | '+guards.preCommit+' | '+guards.prePush);if(guards.status==='REVIEW REQUIRED')console.warn('[GIT GUARD] Custom/unavailable hook preserved; verify before push. '+(guards.errors??[]).join('; '));}
}catch(e){fs.appendFileSync(log.file,'[STARTUP ERROR] '+e.message+'\n');console.error('[STUDIO] '+e.message+' | Log: '+log.file);process.exit(1);}
try{
 const fonts=await log.measure('project font preparation',()=>{if(restoreSharingPrinterFonts(root))console.log('[FONT] Sharing Printer: missing local pack restored from verified library.');return prepareNewProjectFonts(root);});
 if(fonts.length)console.log('[FONT] Local font provisioned: '+fonts.join(', '));
 checkCancelled();
 let syncPending=false;
 if(editing)log.run('Creative module integrity','check-skill-integrity.mjs');
 try{log.run('Sinkronisasi','sync-projects.mjs');}catch(e){
  if(!editing||!isEditingQualityFailure(e.gateResult))throw e;
  assertSafeEditingRegistry(root);syncPending=true;
  console.warn('[DEV DEGRADED] Native editable FAIL; registry terakhir dipertahankan. Source/HMR mungkin berbeda; Save Props, ASR/spatial dan final QA belum siap. Perbaiki layer atau kirim ZIP.');
  fs.appendFileSync(log.file,'[DEV DEGRADED] Sync FAIL; last registry; production QA PENDING.\n');
  if(process.connected)process.send({kind:'studio-sync-pending'},()=>{});
 }
 checkCancelled();
 if(maintenance)await log.measure('full static audit',()=>runFullStaticAudit(log));
 else if(!editing)log.staticChecks();
 else {console.log('[DEV] Static production QA dan regression PENDING — npm run zip untuk diagnosis, menu untuk full QA.');fs.appendFileSync(log.file,'[DEV] Static production QA and regression PENDING (not run).\n');}
 // CI runs the identical static gate after regeneration, without credentials or heavyweight machine provisioning.
 if(ci){console.log('[CI] Fresh checkout static gates PASS; run npm test for full regression. Native runtime NOT VERIFIED.');}
 else {
 if(process.env.MG_AUTO_SETUP!=='0'){
  if(editing)console.log('[CHATGPT] Linux offline cache deferred to manual ZIP / Smart Maintenance; local Studio does not require it.');
  // The same process just completed locked dependency integrity and preflight; no duplicate npm ls/import probe.
  const env=await log.measure('environment total',()=>setupEnvironment({root,renderOnly:render,verifyRuntime:maintenance,preflight,signal:controller.signal,dependencies:()=>({ok:true}),notify:log.environmentLog,editingHintsDir:editing?startupReceiptDir(root):null,...(editing?{previewRuntime:null,editingOnly:true}:{})}));
  runtimeEvidence=env.runtimeEvidence;environmentReady=env.ok&&(render||maintenance||['caption-provisioning','browser-provisioning','browser-smoke','asr-smoke'].every(k=>Boolean(runtimeEvidence[k])));media=env.mediaPaths;checkCancelled();
  if(!editing&&!render&&!env.handoff.ok)console.warn('[CHATGPT] Offline dependencies pending; local Studio readiness is independent. Manual ZIP will retry or label SOURCE_ONLY.');
  if(!env.ok&&(maintenance||render))throw Error('Environment belum lengkap; lihat diagnosis di atas.');
  if(!env.ok)console.warn('[ENV] Setup belum lengkap; editing dapat lanjut jika prasyarat dasar aman; production QA belum lulus. ASR/render yang membutuhkan tool tersebut tetap pending. Gunakan Smart Maintenance.');
 }else console.log('[ENV] Auto setup disabled (MG_AUTO_SETUP=0).');
 checkCancelled();if(!render)log.run('Backup source','studio-session-backup.mjs');checkCancelled();
 if(!render&&!editing&&!process.argv.includes('--skip-regression')){
  console.log('[STUDIO] Smart Hybrid Regression...');
  await log.measure('startup regression total',()=>runStartupRegression({root,sessionLog:log.file,force:maintenance,editing,environmentReady,media,runtimeEvidence,signal:controller.signal,notify:s=>{console.log(s);activity('pulse');},onActivity:()=>activity('pulse')}));
 }
 }
 checkCancelled();
 const count=JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'),'utf8')).videos.length;
 log.profile('preparation total',(Date.now()-started)/1000);
 if(!ci)console.log(`[STUDIO] ${count} video di registry; ${editing?(syncPending?'DEGRADED EDITING — sync FAIL':'EDITING READY — production QA PENDING'):'preparation gates checked'}. Detail: ${log.file} | ${((Date.now()-started)/1000).toFixed(1)}s`);
}catch(e){fs.appendFileSync(log.file,'[STARTUP ERROR] '+e.message+'\n');console.error('[STUDIO] '+e.message+' | Log: '+log.file);process.exitCode=controller.signal.aborted?130:1;}finally{process.off('SIGINT',cancel);process.off('SIGTERM',cancel);process.off('message',onMessage);if(process.connected)process.disconnect();}
