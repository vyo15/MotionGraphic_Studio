#!/usr/bin/env node
/** Automasi startup: dependency (pertama kali), sync, lalu audit. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPreflightLog} from './studio-preflight.mjs';
import {prepareNewProjectFonts,restoreSharingPrinterFonts} from './font-library.mjs';
import {enterWorkspace} from './production-lock.mjs';
import {requireNode,systemPreflight,setupEnvironment} from './environment-setup.mjs';
import {runStartupRegression} from './startup-qa.mjs';
import {startupReceiptDir} from './run-regression.mjs';
import {ensureDependencies} from './dependency-integrity.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const render=process.argv.includes('--render'),maintenance=process.argv.includes('--maintenance');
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
 console.log('[STUDIO] Memeriksa dependency berdasarkan package-lock (npm ls/import probe)...');
 await log.measure('dependency integrity/repair',()=>ensureDependencies(root,{notify:log.environmentLog}));checkCancelled();
 console.log('[STUDIO] Dependency siap.');
}catch(e){fs.appendFileSync(log.file,'[STARTUP ERROR] '+e.message+'\n');console.error('[STUDIO] '+e.message+' | Log: '+log.file);process.exit(1);}
try{
 if(process.env.MG_AUTO_SETUP!=='0'){
  // The same process just completed locked dependency integrity and preflight; no duplicate npm ls/import probe.
  const env=await log.measure('environment total',()=>setupEnvironment({root,renderOnly:render,verifyRuntime:maintenance,preflight,signal:controller.signal,dependencies:()=>({ok:true}),notify:log.environmentLog,editingHintsDir:!render&&!maintenance?startupReceiptDir(root):null}));
  runtimeEvidence=env.runtimeEvidence;environmentReady=env.ok&&(render||maintenance||['caption-provisioning','browser-provisioning','browser-smoke','asr-smoke'].every(k=>Boolean(runtimeEvidence[k])));media=env.mediaPaths;checkCancelled();
  if(!render&&!env.handoff.ok)console.warn('[CHATGPT] Offline dependencies pending; local Studio readiness is independent. Manual ZIP will retry or label SOURCE_ONLY.');
  if(!env.ok&&(maintenance||render))throw Error('Environment belum lengkap; lihat diagnosis di atas.');
  if(!env.ok)console.warn('[ENV] Setup belum lengkap; editing dapat lanjut jika static gate lulus. ASR/render yang membutuhkan tool tersebut tetap pending. Gunakan Smart Maintenance.');
 }else console.log('[ENV] Auto setup disabled (MG_AUTO_SETUP=0).');
 const fonts=await log.measure('project font preparation',()=>{if(restoreSharingPrinterFonts(root))console.log('[FONT] Sharing Printer: missing local pack restored from verified library.');return prepareNewProjectFonts(root);});
 if(fonts.length)console.log('[FONT] Local font provisioned: '+fonts.join(', '));
 checkCancelled();log.run('Sinkronisasi','sync-projects.mjs');checkCancelled();
 if(maintenance)log.run('Audit statis lengkap','studio-check.mjs');
 else log.staticChecks();
 checkCancelled();if(!render)log.run('Backup source','studio-session-backup.mjs');checkCancelled();
 if(!render&&!process.argv.includes('--skip-regression')){
  console.log('[STUDIO] Smart Hybrid Regression...');
  await log.measure('startup regression total',()=>runStartupRegression({root,sessionLog:log.file,force:maintenance,environmentReady,media,runtimeEvidence,signal:controller.signal,notify:s=>{console.log(s);activity('pulse');},onActivity:()=>activity('pulse')}));
 }
 checkCancelled();
 const count=JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'),'utf8')).videos.length;
 log.profile('preparation total',(Date.now()-started)/1000);
 console.log(`[STUDIO] ${count} video siap; registrasi, source, editable diperiksa; snapshot hanya untuk editing/maintenance. Detail: ${log.file} | ${((Date.now()-started)/1000).toFixed(1)}s`);
}catch(e){fs.appendFileSync(log.file,'[STARTUP ERROR] '+e.message+'\n');console.error('[STUDIO] '+e.message+' | Log: '+log.file);process.exitCode=controller.signal.aborted?130:1;}finally{process.off('SIGINT',cancel);process.off('SIGTERM',cancel);process.off('message',onMessage);if(process.connected)process.disconnect();}
