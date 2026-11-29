/** Dev-only VO drop folder. Reuses the official ASR CLI; never applies a candidate. */
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {validateCandidateWords} from './caption-contract.mjs';
const INBOX='production/vo-inbox', OUTPUT='production/vo-asr';
const owner='auto-vo-asr-v1', model='small';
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
   entries.push({name,input,stamp:[s.size,s.mtimeMs,s.ctimeMs].join(':')});
  }
  list.push({slug:ent.name,dir,entries});
 }
 return list;
}
const signature=list=>JSON.stringify(list.map(p=>[p.slug,p.entries.map(e=>[e.name,e.stamp])]));
// Detect candidate/INDEX edits even when inbox is unchanged. Stat polling is advisory;
// verify() still reads candidate bytes whenever a batch is revalidated.
const evidenceStamp=paths=>JSON.stringify([...paths].sort().map(f=>{const s=exists(f);return [f,s?[s.size,s.mtimeMs,s.ctimeMs,s.ino,s.mode]:null]}));
function priorIndex(dir){const target=path.join(dir,'INDEX.json');if(!exists(target))return [];if(!file(target))throw Error('INDEX.json is not a regular file');const data=read(target);if(data.generator!==owner||data.schemaVersion!==1||!Array.isArray(data.entries))throw Error('INDEX.json not owned by auto ASR; refusing overwrite');return data.entries;}

function verify(dir,sha){
 if(!directory(dir)||!file(path.join(dir,'caption-asr.json'))||!file(path.join(dir,'final-vo.wav')))throw Error('Incomplete candidate; keep existing folder for inspection');
 const a=read(path.join(dir,'caption-asr.json'));
 if(a.schemaVersion!==1||a.status!=='TRANSCRIBED_UNVERIFIED'||a.provider!=='remotion-whisper-cpp'||a.language!=='id'||a.model!==model||a.originalAudioSha256!==sha||a.audioSha256!==hash(path.join(dir,'final-vo.wav'))||!Number.isFinite(a.durationMs)||a.durationMs<=0||!Array.isArray(a.words)||!a.words.length||!a.words.every(w=>typeof w.text==='string'&&w.text.trim()&&Number.isFinite(w.startMs)&&Number.isFinite(w.endMs)&&w.startMs>=0&&w.endMs>w.startMs&&w.endMs<=a.durationMs+1))throw Error('Candidate hash/schema/timestamps invalid; keep existing folder for inspection');
 validateCandidateWords(a.words,a.durationMs);
 return a;
}
function launchDefault({root,input,out,cwd}){
 const env={...process.env};if(env.MG_CAPTION_CACHE)env.MG_CAPTION_CACHE=path.resolve(root,env.MG_CAPTION_CACHE);
 const child=spawn(process.execPath,[path.join(root,'tools','vo-caption.mjs'),'transcribe',input,out,model],{cwd,env,stdio:['ignore','inherit','inherit'],windowsHide:true});
 return {result:new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',code=>code===0?resolve():reject(Error('Whisper CLI exit '+code+'; check terminal/setup')))}),close(){if(child.exitCode===null)child.kill()}};
}
function writeIndex(dir,entries){
 const target=path.join(dir,'INDEX.json');if(exists(target)&&(!file(target)||read(target).generator!==owner))throw Error('INDEX.json not owned by auto ASR; refusing overwrite');
 const body=json({schemaVersion:1,generator:owner,status:'REVIEW_ONLY',model,language:'id',note:'Current drop-folder files only. Audio-local timestamps, not global timeline. No ACC or applied caption. Compare source SHA and listen before use.',entries});
 if(file(target)&&fs.readFileSync(target,'utf8')===body)return;
 const tmp=path.join(dir,'.index-'+randomUUID()+'.tmp');try{fs.writeFileSync(tmp,body,{flag:'wx'});fs.renameSync(tmp,target)}finally{fs.rmSync(tmp,{force:true})}
}
export function startAutoVoAsr({root,isIdle=()=>true,pollMs=3000,quietMs=6000,now=Date.now,launch=launchDefault,notify=console.log}={}){
 let closed=false,busy=false,observed=null,settled=null,changedAt=0,active=null,lastError=null,evidencePaths=new Set(),settledEvidence=null;
 async function tick(){
  if(closed||busy)return;busy=true;
  try{
   if(!isIdle())return;
   const list=scan(root,true),sig=signature(list);
   if(sig!==observed){observed=sig;changedAt=now();return;}
   if((sig===settled&&evidenceStamp(evidencePaths)===settledEvidence)||now()-changedAt<quietMs)return;
   const nextEvidence=new Set();
   for(const p of list){
    if(closed)return;
    const output=path.join(p.dir,OUTPUT);nextEvidence.add(output);nextEvidence.add(path.join(output,'INDEX.json'));if(!p.entries.length&&!exists(output))continue;
    directory(output,true);const rows=[],prior=priorIndex(output);
    for(const e of p.entries){
     if(closed)return;
     let sha,expectedAsr;
     try{
      const source=file(e.input);if(!source||source.size===0||source.size>256*1024*1024)throw Error('VO must be regular, non-empty, at most 256 MiB');
      sha=hash(e.input);const dest=path.join(output,sha);
      const asrFile=path.join(dest,'caption-asr.json'),wavFile=path.join(dest,'final-vo.wav');
      for(const f of [dest,asrFile,wavFile])nextEvidence.add(f);
      expectedAsr=prior.find(r=>r.sourceSha256===sha&&typeof r.asrSha256==='string')?.asrSha256;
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
      rows.push({file:INBOX+'/'+e.name,sourceSha256:sha,status:'TRANSCRIBED_UNVERIFIED',durationMs:a.durationMs,transcript:a.words.map(w=>w.text).join(' '),candidate:OUTPUT+'/'+sha,asrSha256:hash(path.join(dest,'caption-asr.json')),playbackSha256:a.audioSha256});
     }catch(err){if(closed)return;rows.push({file:INBOX+'/'+e.name,sourceSha256:sha??null,status:'ASR_FAILED',...(expectedAsr?{asrSha256:expectedAsr}:{}),error:String(err.message??err).slice(0,500)});notify('[AUTO VO ASR] '+p.slug+'/'+e.name+' gagal: '+err.message+'; retry saat dev berikutnya atau VO berubah.');}
    }
    if(closed||signature(scan(root))!==sig)return;
    writeIndex(output,rows);
   }
   evidencePaths=nextEvidence;settledEvidence=evidenceStamp(evidencePaths);settled=sig;lastError=null;notify('[AUTO VO ASR] Review handoff siap; hasil ASR belum ACC.');
  }catch(e){if(lastError!==e.message){lastError=e.message;notify('[AUTO VO ASR] BLOCKED: '+e.message+'; handoff otomatis ditahan sampai folder aman.');}}
  finally{busy=false;}
 }
 const timer=setInterval(()=>void tick(),pollMs);timer.unref?.();void tick();
 return {tick,close(){closed=true;clearInterval(timer);active?.close()},isIdle(){if(closed||busy)return false;try{return settled!==null&&signature(scan(root))===settled&&evidenceStamp(evidencePaths)===settledEvidence}catch{return false}}};
}
