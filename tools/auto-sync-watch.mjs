/**
 * Auto-sync folder-first Master ketika Remotion Studio sedang berjalan.
 * Menangani source projects/; ZIP inbox hanya untuk kompatibilitas eksplisit.
 * Debounce + pemantauan berkala mencegah gagal event fs.watch di beberapa Windows/NAS.
 * Tidak membuka studio lain dan tidak menulis Root.tsx secara manual.
 */
import {trackWorkspaceChild} from './production-lock.mjs';
import { projectFolders } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';

const metadata=(f)=>{
  try{const s=fs.statSync(f,{bigint:true});return `${s.size}:${s.mtimeNs}:${s.ctimeNs}:${s.ino}`}
  catch{return '-'}
};
const getPaths=root=>({projects:path.join(root,'projects'),inbox:path.join(root,'library','masuk')});
export const stableFiles=(inbox,ageMs)=>{
  if(!fs.existsSync(inbox))return [];
  const now=Date.now();
  return fs.readdirSync(inbox).filter(name=>name.toLowerCase().endsWith('.zip')).filter(name=>{
    const f=path.join(inbox,name);
    try{return fs.statSync(f).isFile() && now-fs.statSync(f).mtimeMs>ageMs && completedZip(f)}catch{return false}
  });
};
// ZIP end-of-central-directory, sehingga ZIP yang sedang dicopy belum dianggap siap.
function completedZip(file){
  const fd=fs.openSync(file,'r');
  try{
    const size=fs.fstatSync(fd).size;
    if(size<22)return false;
    const len=Math.min(size,65557),buf=Buffer.alloc(len);
    fs.readSync(fd,buf,0,len,size-len);
    for(let i=len-22;i>=0;i--){
      if(buf.readUInt32LE(i)===0x06054b50){
        const comment=buf.readUInt16LE(i+20);
        if(i+22+comment!==len)continue;
        const cdSize=buf.readUInt32LE(i+12),cdOffset=buf.readUInt32LE(i+16);
        return cdOffset+cdSize<=size-len+i;
      }
    }
    return false;
  }finally{fs.closeSync(fd)}
}
// Only changes that affect registration, Props, asset mirrors or VO Guide require sync.
// Editing scene TSX is owned by Remotion HMR and MUST NOT restart sync.
export function registrySignature(root,{legacyInbox=true}={}){
  const {projects,inbox}=getPaths(root),pieces=[];
  pieces.push('native-props:'+metadata(path.join(root,'src','Root.tsx')));
  for(const dir of projectFolders(root)){
    const folder=dir.dir;
    pieces.push(`folder:${dir.relative}`);
    // Register a new entry or switch to native segment view if files appear.
    // Their content edits are handled by Remotion HMR, not a fresh sync.
    let entryRel='src/Video.tsx';
    try{entryRel=JSON.parse(fs.readFileSync(path.join(folder,'motiongraphic-video.json'),'utf8')).entry||entryRel}catch{}
    const safeEntry=typeof entryRel==='string'&&entryRel.startsWith('src/')&&!entryRel.includes('..')&&!entryRel.includes('\\');
    pieces.push(`entry-exists:${dir.name}:${safeEntry&&fs.existsSync(path.join(folder,entryRel))}`);
    pieces.push(`segment-component-exists:${dir.name}:${fs.existsSync(path.join(folder,'src','SegmentVideo.tsx'))}`);
    for(const rel of ['motiongraphic-video.json','src/config/narration.json','PRODUCTION-STATE.json','src/config/segments.json','src/config/segments.ts','src/config/scenes.ts','src/config/series.ts','production/sound-cues.json','production/caption-asr.json','production/caption-review.json','production/caption-approval.json','production/ALL-SCENES-ACC-20261121.json']){
      pieces.push(`${dir.name}/${rel}:${metadata(path.join(folder,rel))}`);
    }
    // Public assets must be mirrored after edits, including changes to nested files.
    const assets=path.join(folder,'public');
    function visit(directory,prefix=''){
      if(!fs.existsSync(directory))return;
      for(const entry of fs.readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
        if(entry.isSymbolicLink())continue;
        const next=path.join(directory,entry.name),name=prefix+entry.name;
        if(entry.isDirectory())visit(next,name+'/');
        else if(entry.isFile())pieces.push(`asset:${dir.name}/${name}:${metadata(next)}`);
      }
    }
    visit(assets);
  }
  if(legacyInbox&&fs.existsSync(inbox))for(const entry of fs.readdirSync(inbox).filter(x=>x.toLowerCase().endsWith('.zip')).sort())pieces.push('zip:'+entry+':'+metadata(path.join(inbox,entry)));
  return pieces.join('|');
}
function nodeScript(root,script,args=[]){
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[path.join(root,'tools',script),...args],{cwd:root,stdio:'inherit',windowsHide:true});
    trackWorkspaceChild(root,child);
    child.on('error',reject);
    child.on('close',code=>code===0?resolve():reject(Object.assign(new Error(`${script}: exit code ${code}`),{exitCode:code})));
  });
}
export function startAutoSync({
  root,
  debounceMs=1500,
  pollMs=3000,
  idlePollMs=pollMs===3000?15000:pollMs,
  zipAgeMs=4500,
  maxRetries=3, retryBaseMs=1500, canRun=()=>true, initialPending=false,
  legacyInbox=false,
  runSync=()=>nodeScript(root,'sync-projects.mjs'),
  runImport=()=>nodeScript(root,'import-inbox.mjs',['--ready-only']),
}={}){
  if(!root)throw new Error('startAutoSync memerlukan root Master');
  const {projects,inbox}=getPaths(root);
  const signature=()=>registrySignature(root,{legacyInbox});
  for(const dir of legacyInbox?[projects,inbox]:[projects])fs.mkdirSync(dir,{recursive:true});
  let closed=false,busy=false,timer=null,lastSignature=signature(),observedSignature=lastSignature;
  const watchers=[];let eventTimer=null,pollTimer=null,watchDegraded=false,idleDelay=pollMs;let failures=0,failedSignature=null,failedSource=null,pending=initialPending;
  // A scene-only edit is normally HMR. When sync is blocked it may repair the
  // very native layer that failed preflight. Observe these files for recovery.
  function repairSignature(){const rows=[];for(const p of projectFolders(root)){
   const visit=dir=>{if(!fs.existsSync(dir))return;for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const f=path.join(dir,e.name);if(e.isSymbolicLink())continue;if(e.isDirectory())visit(f);else if(e.isFile()&&!['narration.json'].includes(e.name))rows.push(f+':'+metadata(f));}};visit(path.join(p.dir,'src'));
   for(const rel of ['production/editable-blueprint.json','EDITABLE-LAYER-MAP.md','production/motion-plan.json','production/spatial-plan.json','production/sound-cues.json'])rows.push(p.relative+'/'+rel+':'+metadata(path.join(p.dir,rel)));
  }return rows.join('|');}
  let observedSource=pending?repairSignature():null;
  function observe(){const next=signature(),source=pending?repairSignature():null;
   if(next!==observedSignature||(pending&&source!==observedSource)){observedSignature=next;pending=true;observedSource=source??repairSignature();failures=0;failedSignature=null;failedSource=null;schedule();return true;}return false;
  }
  const inputs=()=>signature().split('|').filter(x=>!x.startsWith('native-props:')).join('|');
  function rootPending(){try{const current=fs.readFileSync(path.join(root,'src/Root.tsx'),'utf8');const saved=JSON.parse(fs.readFileSync(path.join(root,'library/.studio-generated-state.json'),'utf8'));return typeof saved.rootText==='string'&&current!==saved.rootText;}catch{return false;}}
  async function execute(){
    if(closed){return}
    if(busy)return;
    if(!canRun()){schedule(Math.max(100,debounceMs));return;}
    // Recheck at the quiet-period boundary, not only on fs.watch events.
    try{if(observe())return;}catch(e){console.warn('[AUTO SYNC] Source belum stabil: '+e.message);schedule();return;}
    busy=true;let again=false,retry=false;
    try{
      const before=inputs(),sourceBefore=repairSignature();
      const pendingZips=legacyInbox?fs.readdirSync(inbox).filter(name=>name.toLowerCase().endsWith('.zip')):[];
      const toImport=legacyInbox?stableFiles(inbox,zipAgeMs):[];
      // Jangan panggil import-inbox (yang memproses semua ZIP) bila masih ada
      // ZIP lain yang belum selesai dicopy ke folder inbox.
      if(toImport.length && toImport.length===pendingZips.length){
        console.log(`[AUTO SYNC] ${toImport.length} ZIP selesai disalin; import otomatis...`);
        await runImport();
      }
      // A ZIP in the middle of being copied must not trigger expensive sync.
      if(pendingZips.length && toImport.length!==pendingZips.length)return;
      await runSync();
      if(closed)return;
      const after=signature();
      again=inputs()!==before||rootPending()||repairSignature()!==sourceBefore;
      if(!again)lastSignature=after;
      observedSignature=after;failures=0;failedSignature=null;failedSource=null;pending=again;observedSource=pending?repairSignature():null;
      console.log('[AUTO SYNC] Registrasi/VO/aset diperbarui. Edit TSX biasa hanya hot reload.');
    }catch(e){
      if(closed)return;
      let current=observedSignature;try{current=signature()}catch{}
      let source=null;try{source=repairSignature()}catch{}
      if(current!==failedSignature||source!==failedSource){failures=0;failedSignature=current;failedSource=source;}
      pending=true;observedSource=source;failures++;observedSignature=current;retry=e.exitCode!==65&&failures<=maxRetries;
      console.error('[AUTO SYNC] '+e.message+(retry?' — retry '+failures+'/'+maxRetries:' — menunggu perubahan source (tidak perlu restart).'));
    }finally{
      busy=false;
      if(!closed&&(again||retry))schedule(retry?Math.min(30000,retryBaseMs*2**(failures-1)):debounceMs);
    }
  }
  function schedule(wait=debounceMs){
    if(closed)return;
    clearTimeout(timer);
    timer=setTimeout(()=>{timer=null;void execute()},wait);
  }
  function onWatchChange(event,name){
    // Ignore Remotion Save-to-code of ordinary TSX layers.  Only the
    // registrations/VO/asset/Root signature can trigger a sync.
    if(closed||busy)return;
    const rel=String(name??'').replaceAll('\\','/');
    // Content-only ordinary TSX events are HMR. Rename/unknown events still
    // scan because entry/segment existence may have changed. Pending repairs
    // always observe source edits, including native editable fixes.
    if(!pending&&event==='change'&&/\.tsx?$/.test(rel)&&!/(?:^|\/)(?:segments|scenes|series)\.ts$/.test(rel))return;
    // Coalesce bursts before enumerating files; polling is the fallback for missed events.
    idleDelay=pollMs;
    if(eventTimer)return;
    eventTimer=setTimeout(()=>{eventTimer=null;if(closed||busy)return;try{observe();}catch(e){console.warn('[AUTO SYNC] Scan pending: '+e.message);}},Math.min(100,debounceMs));
  }
  function attach(dir){
    // Windows / Node terbaru: recursive memantau semua folder baru dan lama.
    // Jika tidak tersedia, polling signature tetap mendeteksi copy project.
    try{const w=fs.watch(dir,{recursive:true},onWatchChange);w.on('error',e=>{watchDegraded=true;console.warn('[AUTO SYNC] Watcher error: '+e.message+'; polling tetap berjalan.');});watchers.push(w)}
    catch{
      watchDegraded=true;
      try{const w=fs.watch(dir,onWatchChange);w.on('error',e=>{watchDegraded=true;console.warn('[AUTO SYNC] Watcher error: '+e.message+'; polling tetap berjalan.');});watchers.push(w)}catch(e){console.warn('[AUTO SYNC] Watcher tidak tersedia: '+e.message)}
    }
  }
  attach(projects);if(legacyInbox)attach(inbox);
  // Save to Code in Remotion Studio modifies generated Root defaultProps.
  // Watch it so changed VO Guide/Props can be merged into manifest/narration.
  // Watch the directory, not the inode: native Save may replace Root atomically.
  const nativePropsDir=path.join(root,'src');
  if(fs.existsSync(nativePropsDir))try{const w=fs.watch(nativePropsDir,(_event,name)=>{if(!name||String(name)==='Root.tsx')onWatchChange();});w.on('error',()=>{watchDegraded=true;});watchers.push(w)}catch{watchDegraded=true;}
  function poll(){
    if(closed)return;
    try{
      if(!busy){const changed=observe();if(!changed&&!timer&&failures<=maxRetries&&legacyInbox&&stableFiles(inbox,zipAgeMs).length)schedule();
       idleDelay=changed||pending||watchDegraded?pollMs:Math.min(idlePollMs,Math.max(pollMs,idleDelay*2));}
      else idleDelay=pollMs;
    }catch(e){idleDelay=pollMs;console.warn('[AUTO SYNC] Scan pending: '+e.message);}
    if(!closed)pollTimer=setTimeout(poll,watchDegraded||pending?pollMs:idleDelay);
  }
  pollTimer=setTimeout(poll,pollMs);
  if(initialPending)schedule();
  return {
    close(){closed=true;clearTimeout(timer);clearTimeout(eventTimer);clearTimeout(pollTimer);for(const w of watchers)w.close()},
    check(){if(!closed&&!busy)observe();},
    isIdle(){try{return !closed&&!busy&&!timer&&!eventTimer&&!pending&&signature()===lastSignature&&(!legacyInbox||!fs.readdirSync(inbox).some(n=>n.toLowerCase().endsWith('.zip')));}catch{return false;}},
  };
}
