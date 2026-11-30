/** Active VO discovery and optional drop-folder ASR. Reuses the official ASR CLI; never applies a candidate. */
import {trackWorkspaceChild} from './production-lock.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {discoverPlayback,inspectAudio,atomicGenerated,audioAssetStamp} from './audio-inventory.mjs';
import {mapTimeline} from './vo-timeline.mjs';
import {acquireProductionLock} from './production-lock.mjs';
import {validateCandidateWords} from './caption-contract.mjs';
const INBOX='production/vo-inbox', OUTPUT='production/vo-asr';
const owner='auto-vo-asr-v1', model='small';
export const ASR_CONFIG=Object.freeze({engine:'whisper.cpp-1.5.5',adapter:'remotion-4.0.538',model,language:'id',tokenLevelTimestamps:true,translateToEnglish:false,additionalArgs:['--split-on-word'],playbackRateHz:48000,analysisRateHz:16000,format:'pcm_s16le-mono',revision:1});
export const cacheFolder=sha=>sha+'-'+createHash('sha256').update(JSON.stringify(ASR_CONFIG)).digest('hex').slice(0,12);
const json=o=>JSON.stringify(o,null,2)+'\n';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function exists(f){try{return fs.lstatSync(f)}catch(e){if(e.code==='ENOENT')return null;throw e}}
function directory(f,create=false){let s=exists(f);if(!s&&create){fs.mkdirSync(f);s=exists(f)}if(!s)return false;if(!s.isDirectory()||s.isSymbolicLink())throw Error('Not a regular directory: '+f);return true;}
function file(f){const s=exists(f);return s?.isFile()&&!s.isSymbolicLink()?s:null;}
function scan(root,create=false){
 const projects=path.join(root,'projects'),list=[];if(!directory(projects))return list;
 for(const ent of fs.readdirSync(projects,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
  if(!ent.isDirectory()||ent.isSymbolicLink()||!/^[a-z][a-z0-9-]{1,48}$/.test(ent.name))continue;
  const dir=path.join(projects,ent.name),manifest=path.join(dir,'motiongraphic-video.json');if(!file(manifest))continue;
  try{if(read(manifest).slug!==ent.name)continue}catch{continue}
  if(!directory(path.join(dir,'production'),create))continue;
  const inbox=path.join(dir,INBOX);if(!directory(inbox,create))continue;
  const entries=[];
  for(const name of fs.readdirSync(inbox).sort()){
   if(name.startsWith('.')||!/\.(wav|mp3|m4a|flac|ogg|aac|mp4)$/i.test(name))continue;
   const input=path.join(inbox,name),s=file(input);if(!s)continue;
   entries.push({name,input,relative:INBOX+'/'+name,stamp:[s.size,s.mtimeMs,s.ctimeMs].join(':')});
  }
  const playback=discoverPlayback(dir);
  for(const track of playback.tracks.filter(t=>t.composition==='full')){
   if(entries.some(e=>e.relative===track.file))continue;
   const input=path.join(dir,track.file),s=file(input);if(!s)continue;
   entries.push({name:path.basename(input),input,relative:track.file,stamp:[s.size,s.mtimeMs,s.ctimeMs].join(':')});
  }
  list.push({slug:ent.name,dir,entries,playback,assetStamp:audioAssetStamp(dir)});
 }
 return list;
}
const signature=list=>JSON.stringify(list.map(p=>[p.slug,p.entries.map(e=>[e.relative,e.stamp]),p.playback,p.assetStamp]));
// Detect candidate/INDEX edits even when inbox is unchanged. Stat polling is advisory;
// verify() still reads candidate bytes whenever a batch is revalidated.
const evidenceStamp=paths=>JSON.stringify([...paths].sort().map(f=>{const s=exists(f);return [f,s?[s.size,s.mtimeMs,s.ctimeMs,s.ino,s.mode]:null]}));
function priorIndex(dir){const target=path.join(dir,'INDEX.json');if(!exists(target))return [];if(!file(target))throw Error('INDEX.json is not a regular file');const data=read(target);if(data.generator!==owner||data.schemaVersion!==1||!Array.isArray(data.entries))throw Error('INDEX.json not owned by auto ASR; refusing overwrite');return data.entries;}

function verify(dir,sha){
 if(!directory(dir)||!file(path.join(dir,'caption-asr.json'))||!file(path.join(dir,'final-vo.wav')))throw Error('Incomplete candidate; keep existing folder for inspection');
 const a=read(path.join(dir,'caption-asr.json'));
 if(a.schemaVersion!==1||a.status!=='TRANSCRIBED_UNVERIFIED'||a.provider!=='remotion-whisper-cpp'||a.language!=='id'||a.model!==model||a.originalAudioSha256!==sha||a.audioSha256!==hash(path.join(dir,'final-vo.wav'))||!Number.isFinite(a.durationMs)||a.durationMs<=0||!Array.isArray(a.words)||!a.words.length||!a.words.every(w=>typeof w.text==='string'&&w.text.trim()&&Number.isFinite(w.startMs)&&Number.isFinite(w.endMs)&&w.startMs>=0&&w.endMs>w.startMs))throw Error('Candidate hash/schema/timestamps invalid; keep existing folder for inspection');
 validateCandidateWords(a.words,a.durationMs);
 return a;
}
function launchDefault({root,input,out,cwd}){
 const env={...process.env};if(env.MG_CAPTION_CACHE)env.MG_CAPTION_CACHE=path.resolve(root,env.MG_CAPTION_CACHE);
 const child=spawn(process.execPath,[path.join(root,'tools','vo-caption.mjs'),'transcribe',input,out,model],{cwd,env,stdio:['ignore','inherit','inherit'],windowsHide:true});
 trackWorkspaceChild(root,child);
 return {result:new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',code=>code===0?resolve():reject(Error('Whisper CLI exit '+code+'; check terminal/setup')))}),close(){if(child.exitCode===null)child.kill()}};
}
function writeIndex(dir,entries){
 const target=path.join(dir,'INDEX.json');if(exists(target)&&(!file(target)||read(target).generator!==owner))throw Error('INDEX.json not owned by auto ASR; refusing overwrite');
 const body=json({schemaVersion:1,generator:owner,status:'REVIEW_ONLY',model,language:'id',note:'Current active playback sources and optional drop-folder inputs. Audio-local timestamps; see VO-TIMELINE.json for mapped candidate. No ACC or applied caption. Compare source SHA and listen before use.',entries});
 if(file(target)&&fs.readFileSync(target,'utf8')===body)return;
 const tmp=path.join(dir,'.index-'+randomUUID()+'.tmp');try{fs.writeFileSync(tmp,body,{flag:'wx'});fs.renameSync(tmp,target)}finally{fs.rmSync(tmp,{force:true})}
}
export function startAutoVoAsr({root,isIdle=()=>true,pollMs=3000,quietMs=6000,now=Date.now,launch=launchDefault,notify=console.log}={}){
 let closed=false,busy=false,observed=null,settled=null,changedAt=0,active=null,lastError=null,evidencePaths=new Set(),settledEvidence=null;
 async function tick(){
  if(closed||busy)return;busy=true;let release;
  try{
   if(!isIdle())return;
   const list=scan(root,true),sig=signature(list);
   if(sig!==observed){observed=sig;changedAt=now();return;}
   if((sig===settled&&evidenceStamp(evidencePaths)===settledEvidence)||now()-changedAt<quietMs)return;
   release=acquireProductionLock(root,'vo-asr');
   const nextEvidence=new Set();
   for(const p of list){
    if(closed)return;
    const inventory=inspectAudio(p.dir,{probe:true});
    const output=path.join(p.dir,OUTPUT);nextEvidence.add(output);nextEvidence.add(path.join(p.dir,'production/AUDIO-INVENTORY.json'));nextEvidence.add(path.join(p.dir,'production/VO-TIMELINE.json'));nextEvidence.add(path.join(output,'INDEX.json'));if(!p.entries.length&&!exists(output)){atomicGenerated(path.join(p.dir,'production/AUDIO-INVENTORY.json'),inventory);atomicGenerated(path.join(p.dir,'production/VO-TIMELINE.json'),mapTimeline(p.dir,inventory,[]));continue;}
    directory(output,true);const rows=[],prior=priorIndex(output);
    for(const e of p.entries){
     if(closed)return;
     let sha,expectedAsr;
     try{
      const source=file(e.input);if(!source||source.size===0||source.size>256*1024*1024)throw Error('VO must be regular, non-empty, at most 256 MiB');
      sha=hash(e.input);const dest=path.join(output,cacheFolder(sha));
      const asrFile=path.join(dest,'caption-asr.json'),wavFile=path.join(dest,'final-vo.wav');
      for(const f of [dest,asrFile,wavFile])nextEvidence.add(f);
      expectedAsr=prior.find(r=>r.sourceSha256===sha&&r.candidate===OUTPUT+'/'+cacheFolder(sha)&&typeof r.asrSha256==='string')?.asrSha256;
      if(expectedAsr&&(!directory(dest)||!file(asrFile)||hash(asrFile)!==expectedAsr))throw Error('Previously indexed ASR missing or changed; preserve candidate for inspection');
      if(!exists(dest)){
       const tmpRoot=path.join(root,'tmp');directory(tmpRoot,true);const tmp=path.join(tmpRoot,'auto-vo-asr');directory(tmp,true);
       const job=fs.mkdtempSync(path.join(tmp,'job-')),input=path.join(job,'input'+path.extname(e.name)),out=path.join(job,'candidate');
       try{
        fs.copyFileSync(e.input,input,fs.constants.COPYFILE_EXCL);if(hash(input)!==sha)throw Error('VO changed while copying');
        notify('[AUTO VO ASR] '+p.slug+'/'+e.name+' — transkripsi lokal...');
        active=launch({root,input,out,cwd:job});try{await active.result}finally{active=null}
        if(closed)return;
        verify(out,sha);
        if(hash(e.input)!==sha||signature(scan(root))!==sig)return;
        if(!exists(dest))fs.renameSync(out,dest);
       }finally{fs.rmSync(job,{recursive:true,force:true});}
      }
      const a=verify(dest,sha);
      rows.push({file:e.relative,sourceSha256:sha,status:'TRANSCRIBED_UNVERIFIED',durationMs:a.durationMs,transcript:a.words.map(w=>w.text).join(' '),candidate:OUTPUT+'/'+cacheFolder(sha),asrConfig:ASR_CONFIG,asrSha256:hash(path.join(dest,'caption-asr.json')),playbackSha256:a.audioSha256,...(validateCandidateWords(a.words,a.durationMs).issues.length?{timingReview:validateCandidateWords(a.words,a.durationMs)}:{})});
     }catch(err){if(closed)return;rows.push({file:e.relative,sourceSha256:sha??null,status:'ASR_FAILED',...(expectedAsr?{asrSha256:expectedAsr,candidate:OUTPUT+'/'+cacheFolder(sha)}:{}),error:String(err.message??err).slice(0,500)});notify('[AUTO VO ASR] '+p.slug+'/'+e.name+' gagal: '+err.message+'; retry saat dev berikutnya atau VO berubah.');}
    }
    if(closed||signature(scan(root))!==sig)return;
    writeIndex(output,rows);
    const updatedInventory=inspectAudio(p.dir,{probe:true});
    atomicGenerated(path.join(p.dir,'production/AUDIO-INVENTORY.json'),updatedInventory);
    atomicGenerated(path.join(p.dir,'production/VO-TIMELINE.json'),mapTimeline(p.dir,updatedInventory,rows));
   }
   evidencePaths=nextEvidence;settledEvidence=evidenceStamp(evidencePaths);settled=sig;lastError=null;notify('[AUTO VO ASR] Review handoff siap; hasil ASR belum ACC.');
  }catch(e){if(lastError!==e.message){lastError=e.message;notify('[AUTO VO ASR] BLOCKED: '+e.message+'; handoff manual belum siap sampai folder aman.');}}
  finally{release?.();busy=false;}
 }
 const timer=setInterval(()=>void tick(),pollMs);timer.unref?.();void tick();
 return {tick,isBusy(){return busy;},close(){closed=true;clearInterval(timer);active?.close()},isIdle(){if(closed||busy)return false;try{return settled!==null&&signature(scan(root))===settled&&evidenceStamp(evidencePaths)===settledEvidence}catch{return false}}};
}

/** One-shot uses the same watcher/lock, never a second ASR engine. */
export async function refreshAutoVoAsr(root){const c=startAutoVoAsr({root,pollMs:2**30,quietMs:0});try{await c.tick();await c.tick();if(!c.isIdle())throw Error('ASR belum stabil atau sedang berjalan. Ulangi npm run zip setelah source/job stabil.');}finally{c.close();}}

export function validateHandoffAsr(root){const list=scan(root);for(const p of list){const inventory=inspectAudio(p.dir),saved=read(path.join(p.dir,'production/AUDIO-INVENTORY.json'));const strip=a=>a.assets.map(({media,...rest})=>rest);if(saved.generator!==inventory.generator||JSON.stringify(saved.tracks)!==JSON.stringify(inventory.tracks)||JSON.stringify(saved.issues)!==JSON.stringify(inventory.issues)||JSON.stringify(strip(saved))!==JSON.stringify(strip(inventory)))throw Error('Audio inventory stale: '+p.slug);const out=path.join(p.dir,OUTPUT),rows=exists(out)?priorIndex(out):[];if(rows.length!==p.entries.length)throw Error('ASR INDEX stale: '+p.slug);for(const e of p.entries){const r=rows.find(r=>r.file===e.relative),sha=hash(e.input);if(!r||r.sourceSha256!==sha)throw Error('ASR source stale: '+p.slug+'/'+e.relative);if(r.status==='TRANSCRIBED_UNVERIFIED'){if(r.candidate!==OUTPUT+'/'+cacheFolder(sha)||JSON.stringify(r.asrConfig)!==JSON.stringify(ASR_CONFIG))throw Error('ASR configuration stale: '+e.relative);const dest=path.join(p.dir,r.candidate);const a=verify(dest,sha);if(hash(path.join(dest,'caption-asr.json'))!==r.asrSha256||a.audioSha256!==r.playbackSha256)throw Error('ASR evidence stale: '+e.relative);const timing=validateCandidateWords(a.words,a.durationMs);if(JSON.stringify(r.timingReview??null)!==JSON.stringify(timing.issues.length?timing:null))throw Error('ASR timing-review evidence stale: '+e.relative);if(timing.issues.length)console.warn('[CHATGPT] TIMING_REVIEW_REQUIRED '+p.slug+'/'+e.relative+' — raw retained; listen before use.');}else if(r.status!=='ASR_FAILED')throw Error('Unknown ASR state: '+e.relative);else console.warn('[CHATGPT] ASR_FAILED '+p.slug+'/'+e.relative+' — timestamp unavailable, do not guess.');}const expected=mapTimeline(p.dir,inventory,rows),actual=read(path.join(p.dir,'production/VO-TIMELINE.json'));if(JSON.stringify(expected)!==JSON.stringify(actual))throw Error('Global timeline stale: '+p.slug);}return true;}
