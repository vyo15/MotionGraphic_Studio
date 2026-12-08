#!/usr/bin/env node
/** Single editor: native Remotion Studio. Master preparation and the native session share one workspace lease. */
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,join} from 'node:path';
import {enterWorkspace,trackWorkspaceChild} from './production-lock.mjs';
import {checkProdReady} from './prod-preflight.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
// Execute the Remotion JS CLI through Node, not a .cmd shell wrapper.
// On Windows this avoids DEP0190 and argument quoting issues.
const cli=join(root,'node_modules','@remotion','cli','remotion-cli.js');
const flags=process.argv.slice(2),prepare=flags.includes('--prepare');
if(flags.length && (flags.length!==1||!['--prod','--prepare'].includes(flags[0]))){console.error('[STUDIO] Opsi tidak dikenal. Gunakan npm run dev atau npm run prod.');process.exit(1);}
const prod=flags[0]==='--prod';
try{enterWorkspace(root);}catch(e){console.error('[STUDIO] '+e.message);process.exit(1);}
if(prepare){
 const {terminateOwnedChild}=await import('./run-regression.mjs');
 const {createPreparationHeartbeat}=await import('./studio-preflight.mjs');
 const prep=spawn(process.execPath,[join(root,'tools','prepare-studio.mjs')],{cwd:root,stdio:['inherit','inherit','inherit','ipc'],windowsHide:true,detached:process.platform!=='win32'});
 trackWorkspaceChild(root,prep);
 const heartbeat=createPreparationHeartbeat();prep.on('message',heartbeat.activity);const heartbeatTimer=setInterval(()=>heartbeat.tick(),1000);
 let cancelled=false,stopTimer;const stop=()=>{if(cancelled)return;cancelled=true;console.log('[STUDIO] Pembatalan persiapan diminta; cleanup worker terlebih dahulu...');try{if(prep.connected)prep.send('cancel-preparation',()=>{});else prep.kill('SIGTERM')}catch{};stopTimer=setTimeout(()=>{console.warn('[STUDIO] Grace period expired; stopping owned preparation tree.');terminateOwnedChild(prep);},45000);};
 process.on('SIGINT',stop);process.on('SIGTERM',stop);
 const result=await new Promise(resolve=>{prep.once('error',e=>resolve({error:e}));prep.once('close',(code,signal)=>resolve({code,signal}));});
 clearInterval(heartbeatTimer);prep.off('message',heartbeat.activity);clearTimeout(stopTimer);process.off('SIGINT',stop);process.off('SIGTERM',stop);
 if(cancelled||result.code!==0){console.error('[STUDIO] Persiapan gagal/dibatalkan: '+(result.error?.message??result.signal??result.code));process.exit(cancelled||result.signal?130:1);}
}
if(prod){
 try{checkProdReady(root);}
 catch(e){console.error('[PROD] '+e.message+'\n[PROD] Jalankan npm run dev untuk persiapan lengkap.');process.exit(1);}
 console.log('[PROD] Preview cepat, menggunakan hasil sync terakhir. QA, backup, sync watcher dan auto ZIP nonaktif.');
 console.log('[PROD] Untuk edit/Save, gunakan dev. Mode prod bukan final QA dan bukan editor read-only.');
}
const args=['studio','src/index.ts','--port','3000'];
if(process.env.MOTION_STUDIO_LAUNCHER==='1')args.push('--no-open');
console.log('[REMOTION STUDIO] Satu editor: http://127.0.0.1:3000');
console.log('[REMOTION STUDIO] Tidak menjalankan Hub, Visual Editor, atau Easy Editor.');
let watcher=null,spatial=null,asr=null;
function closeWatchers(){asr?.close();spatial?.close();watcher?.close()}
try{if(!prod){
 const {startAutoSync}=await import('./auto-sync-watch.mjs');
 const {startAutoSpatial}=await import('./auto-spatial.mjs');
 const {startAutoVoAsr}=await import('./auto-vo-asr.mjs');
 watcher=startAutoSync({root,canRun:()=>!asr?.isBusy?.()&&!spatial?.isBusy?.()});
 console.log('[AUTO SYNC] Aktif: source projects/; FILE CHANGE ONLY dipasang sebelum membuka Studio.');
 asr=startAutoVoAsr({root,isIdle:()=>watcher.isIdle()&&!spatial?.isBusy?.()});
 console.log('[AUTO VO ASR] Aktif: VO playback terdeteksi + vo-inbox (fallback); kandidat review saja.');
 console.log('[CHATGPT] ZIP manual: npm run zip. Dev tidak membuat ZIP.');
 spatial=process.env.MOTION_STUDIO_AUTO_SPATIAL==='0'?null:startAutoSpatial({root,isIdle:()=>watcher.isIdle()&&asr.isIdle()});
 console.log(spatial?'[AUTO SPATIAL] Sampling otomatis setelah source stabil; full/final melalui menu.':'[AUTO SPATIAL] Nonaktif.');
}}catch(e){closeWatchers();console.error('[STUDIO] Watcher gagal: '+e.message);process.exitCode=1;throw e;}
const child=spawn(process.execPath,[cli,...args],{cwd:root,stdio:'inherit',windowsHide:false});
trackWorkspaceChild(root,child);
let stopping=false;
child.on('error',e=>{closeWatchers();console.error('[REMOTION] Gagal memulai: '+e.message);process.exitCode=1});
child.on('close',(code,signal)=>{closeWatchers();process.exitCode=stopping||signal?130:code??1});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{
 if(stopping)return;stopping=true;closeWatchers();
 if(child.pid)try{child.kill(signal);}catch(e){console.warn('[STUDIO] Stop pending: '+e.message);}
});
