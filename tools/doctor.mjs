#!/usr/bin/env node
/** Audit ringan tanpa mengubah file. Bermanfaat jika npm run dev/sync tidak berjalan. */
import { projectFolders } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './menu-helper.mjs';
import {inspectLockFile,lockPath} from './production-lock.mjs';
import {spawnSync} from 'node:child_process';
import net from 'node:net';
import {exportPaths} from './export-paths.mjs';
import {printStartupProfile} from './studio-preflight.mjs';
import os from 'node:os';
import {studioHandoffEvidence} from './studio-source-integrity.mjs';
const dir=path.join(ROOT,'projects');
let problems=0,seen=new Set(),count=0;
console.log('\n=== MOTIONGRAPHIC STUDIO — DOCTOR (READ ONLY) ===');
for(const [label,file] of [['workspace',lockPath(ROOT,'workspace')],['registry-sync',lockPath(ROOT,'registry-sync')],['vo-asr',lockPath(ROOT,'vo-asr')],['caption-setup',lockPath(path.resolve(process.env.MG_CAPTION_CACHE??path.join(os.homedir(),'.motiongraphic-caption')),'caption-setup')],['QA',path.join(ROOT,'qa-out','.qa-active.lock')]]){
 const r=inspectLockFile(file);console.log(`[LOCK] ${label}: ${r.status} ${r.record?'PID='+r.record.pid:''} ${r.reason??''}`);
 if(r.status==='STALE')console.log('  Next guarded operation recovers automatically.');
 if(r.status==='UNKNOWN'){problems++;console.log('  Do not remove while process identity is uncertain. Inspect related processes first.');}
}
console.log('[NODE] '+process.version+' '+process.platform+'/'+process.arch);
  printStartupProfile(exportPaths().logs);
const env=spawnSync(process.execPath,[path.join(ROOT,'tools/environment-setup.mjs'),'--check'],{cwd:ROOT,stdio:'inherit',windowsHide:true,timeout:120000});
if(env.status!==0){problems++;console.warn('[ENV] PENDING / FAILED: '+(env.error?.message??env.signal??env.status));}
const port=await new Promise(resolve=>{const socket=net.connect({host:'127.0.0.1',port:3000});const done=x=>{socket.destroy();resolve(x);};socket.setTimeout(1000,()=>done('UNKNOWN'));socket.once('connect',()=>done('IN USE (identity not verified)'));socket.once('error',e=>done(e.code==='ECONNREFUSED'?'FREE':'UNKNOWN '+e.code));});
console.log('[PORT] 3000 '+port);
console.log('[STUDIO REVISION] '+JSON.stringify(studioHandoffEvidence(ROOT))); 
try{const logs=exportPaths().logs;if(fs.existsSync(logs))for(const name of fs.readdirSync(logs).filter(n=>/^(Studio-startup|Studio-regression|ChatGPT-export).*\.log$/.test(n)).sort((a,b)=>fs.statSync(path.join(logs,b)).mtimeMs-fs.statSync(path.join(logs,a)).mtimeMs).slice(0,5))console.log('[LOG] '+path.join(logs,name));}catch(e){console.warn('[LOG] '+e.message);}
for(const ent of projectFolders(ROOT)){
 const file=ent.manifest;
 if(!fs.existsSync(file)){console.error(`[ERROR] projects/${ent.name} tidak punya motiongraphic-video.json`);problems++;continue}
 try{
  const m=JSON.parse(fs.readFileSync(file,'utf8'));count++;
  if(m.slug!==ent.name){console.error(`[NAMA TIDAK COCOK] ${ent.name} → slug manifest: ${m.slug}`);console.log(`  Pilih: npm run rename -- ${m.id} --adopt-folder  (ikuti nama folder)`);console.log(`     atau npm run rename -- ${m.id} --repair        (ikuti slug manifest)`);problems++}
  if(seen.has(m.id)){console.error('[ID GANDA] '+m.id);problems++}seen.add(m.id);
  if(!fs.existsSync(path.join(ent.dir,m.entry||''))){console.error('[ENTRY HILANG] '+m.id+': '+m.entry);problems++}
 }catch(e){console.error(`[MANIFEST RUSAK] ${ent.name}: ${e.message}`);problems++}
}
console.log(`\n${count} project terbaca; ${problems} masalah.`);
if(problems){console.log('Periksa diagnosis di atas; gunakan menu Smart Maintenance bila workspace aman. Tidak ada perbaikan otomatis dari doctor.');process.exitCode=1}
else console.log('Struktur folder sesuai. Jalankan npm run check untuk validasi aset/TypeScript.');
