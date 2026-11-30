#!/usr/bin/env node
/** Automasi startup: dependency (pertama kali), sync, lalu audit. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createPreflightLog} from './studio-preflight.mjs';
import {prepareNewProjectFonts,restoreSharingPrinterFonts} from './font-library.mjs';
import {acquireProductionLock} from './production-lock.mjs';
import {requireNode} from './environment-setup.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const render=process.argv.includes('--render'),maintenance=process.argv.includes('--maintenance');
let release;try{release=acquireProductionLock(root,'workspace');process.on('exit',release);}catch(e){console.error('[STUDIO] '+e.message);process.exit(1);}
console.log('[STUDIO] Persiapan otomatis...');
try{requireNode();}catch(e){console.error('[STUDIO] '+e.message);process.exit(1);}
if(fs.existsSync(path.join(root,'motiongraphic-video.json'))){
  console.error('[LOKASI PROJECT SALAH] motiongraphic-video.json ditemukan di ROOT Master Studio.');
  console.error('Jangan copy isi src/ dan public/ video ke root. Pulihkan backup, lalu gunakan FILE CHANGE ONLY dengan path projects/<slug>/ dari root.');
  console.error('File master kamu mungkin tertimpa: backup dan periksa sebelum lanjut.');
  process.exit(1);
}
const cli=path.join(root,'node_modules','@remotion','cli','remotion-cli.js');
if(!fs.existsSync(cli)||!fs.existsSync(path.join(root,'node_modules','typescript','package.json'))){
  console.log('[STUDIO] Instal dependency pertama kali (perlu internet)...');
  const npm=process.env.npm_execpath;
  if(!npm||!fs.existsSync(npm)){console.error('[STUDIO] Jalankan npm install dari terminal dahulu.');process.exit(1);}
  const r=spawnSync(process.execPath,[npm,'ci','--no-audit','--no-fund'],{cwd:root,stdio:'inherit',shell:false});
  if(r.status!==0){console.error('[ERROR] npm ci gagal. Pastikan Node.js LTS dan internet aktif.');process.exit(r.status||1)}
}
try{
 const log=createPreflightLog();
 // Fail fast on release/history before downloading media/model/browser or syncing.
 log.run('Versi Master dan history','check-release.mjs');
 if(process.env.MG_AUTO_SETUP!=='0'){
  const env=spawnSync(process.execPath,[path.join(root,'tools/environment-setup.mjs'),...(render?['--render']:[])],{cwd:root,stdio:'inherit',windowsHide:true});
  if(env.status!==0&&maintenance)throw Error('Environment belum lengkap; lihat diagnosis di atas.');
  if(env.status!==0)console.warn('[ENV] Setup belum lengkap; editing dapat lanjut jika static gate lulus. ASR/render yang membutuhkan tool tersebut tetap pending. Gunakan Smart Maintenance.');
 }else console.log('[ENV] Auto setup disabled (MG_AUTO_SETUP=0).');
 if(restoreSharingPrinterFonts(root))console.log('[FONT] Sharing Printer: missing local pack restored from verified library.');
 const fonts=prepareNewProjectFonts(root);
 if(fonts.length)console.log('[FONT] Local font provisioned: '+fonts.join(', '));
 log.run('Sinkronisasi','sync-projects.mjs');
 if(maintenance)log.run('Audit statis lengkap','studio-check.mjs');
 else log.staticChecks();
 if(!render)log.run('Backup source','studio-session-backup.mjs');
 // Full regression once per startup, not on every saved layer. Child tests are isolated.
 if(!render&&!process.argv.includes('--skip-regression')){
  console.log('[STUDIO] Regression test otomatis...');
  // The wrapper streams real progress to the terminal and writes complete TAP to the same log.
  const regression=spawnSync(process.execPath,[path.join(root,'tools/run-regression.mjs'),'--log',log.file],{cwd:root,stdio:['ignore','inherit','inherit'],windowsHide:true,shell:false});
  if(regression.status!==0)throw Error('Regression test gagal'+(regression.error?': '+regression.error.message:'')+'. Log: '+log.file);
 }
 const count=JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'),'utf8')).videos.length;
 console.log(`[STUDIO] ${count} video siap; registrasi, source, editable diperiksa; snapshot hanya untuk editing/maintenance. Detail: ${log.file}`);
}catch(e){console.error('[STUDIO] '+e.message);process.exitCode=1;}
