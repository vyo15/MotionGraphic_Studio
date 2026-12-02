#!/usr/bin/env node
// Explicit acquisition only. No network during prepare/render; no implicit listening approval.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {inspectWav,loadLibrary} from './sfx-local.mjs';
import {enterWorkspace} from './production-lock.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const doc=JSON.parse(fs.readFileSync(new URL('./wyzowl-transition-candidates.json',import.meta.url),'utf8'));
const pack='wyzowl-transition-v1';
const raw=`https://raw.githubusercontent.com/${doc.repository}/${doc.commit}/`;
const blob=`https://github.com/${doc.repository}/blob/${doc.commit}/`;
const sha=b=>createHash('sha256').update(b).digest('hex');
const check=(v,m)=>{if(!v)throw Error(m)};
const [mode='--plan',folder,...rest]=process.argv.slice(2);
check(!rest.length&&(['--plan','--download'].includes(mode)&&folder===undefined||mode==='--local'&&folder),'Usage: --plan | --download | --local <extracted upstream repo>');
check(doc.repository==='wyzowl/sfx-kit'&&doc.commit==='92780e7ab0cdfb557497a988089c47f46e8c7412'&&doc.license==='CC0-1.0'&&doc.assets.length===30,'Unexpected upstream identity');
const ids=new Set();for(const a of doc.assets){check(/^[a-z0-9-]+$/.test(a.id)&&!ids.has(a.id)&&a.path===`sounds/${a.category}/${a.id}.wav`&&/^[a-z0-9-]+$/.test(a.category)&&/^[a-f0-9]{64}$/.test(a.sha256)&&Number.isFinite(a.syncAt)&&a.syncAt>=0&&a.syncAt<a.duration&&Array.isArray(a.tags),'Invalid candidate '+a.id);ids.add(a.id);}
if(mode==='--plan'){
 console.log(JSON.stringify({status:'DRAFT / pending-listening',pack,commit:doc.commit,assets:doc.assets.length,existingAssets:loadLibrary(root).length,network:false,notes:'--download or --local required; no preferences changed'},null,2));
}else{
 enterWorkspace(root);
 const parent=path.join(root,'library/sfx'),dest=path.join(parent,pack);
 check(!fs.existsSync(dest),'Pack exists; no overwrite.');
 const existing=new Set(loadLibrary(root).map(a=>a.id));
 check(doc.assets.every(a=>!existing.has('wyzowl-'+a.id)),'Existing asset ID collision');
 const stage=fs.mkdtempSync(path.join(parent,'.wyzowl-stage-'));
 let published=false;
 try{
  fs.mkdirSync(path.join(stage,'audio'));
  const catalog=[];
  for(const a of doc.assets){
   let bytes;
   if(mode==='--local')bytes=fs.readFileSync(path.resolve(folder,a.path));
   else {
    const response=await fetch(raw+a.path,{redirect:'error',signal:AbortSignal.timeout(30000)});
    check(response.ok,'HTTP '+response.status+' '+a.path);
    const size=Number(response.headers.get('content-length'));check(!size||size<=6_000_000,'Oversized WAV '+a.id);
    const reader=response.body.getReader();let total=0;const chunks=[];
    try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;check(total<=6_000_000,'Oversized WAV '+a.id);chunks.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
    bytes=Buffer.concat(chunks);
   }
   check(bytes.length<=6_000_000&&sha(bytes)===a.sha256,'Original SHA256 mismatch: '+a.id);
   const audio=inspectWav(bytes);
   check(audio.sampleRate===48000&&audio.bitsPerSample===24&&Math.abs(audio.duration-a.duration)<0.002,'Unexpected format or duration: '+a.id);
   const id='wyzowl-'+a.id,file=`audio/${id}.wav`,impactSample=Math.round(a.syncAt*audio.sampleRate);
   check(impactSample<audio.samples,'Sync point outside WAV: '+a.id);
   // Source bytes are original; proposed -16 dB baseline plus source VO offset is not a listening approval.
   const gainDb=-16+a.underVoiceoverDb;
   const category=a.tags.includes('transition')?'transition':a.tags.includes('impact')?'impact-low':a.tags.includes('pop')?'pop-reveal':a.tags.includes('riser')?'anticipation':'material-texture';
   fs.writeFileSync(path.join(stage,file),bytes,{flag:'wx'});
   catalog.push({id,file,character:'synthetic',tags:a.tags,source:{kind:'licensed-other',title:a.id,creator:'Wyzowl / SFX Kit',license:'CC0-1.0',sourceUrl:blob+a.path,licenseUrl:blob+'LICENSE',originalFilename:a.id+'.wav',originalSha256:a.sha256},rightsEvidence:'Wyzowl SFX Kit v1.0.0 README and LICENSE declare CC0; upstream pinned '+doc.commit+'; original WAV SHA-256 matches sounds.json.',impactSample,gainDb,sha256:a.sha256,category,reviewStatus:'pending-listening',suggestedUse:a.suggestedUse,alignmentBasis:`Upstream sync.at=${a.syncAt} seconds; meets ${a.syncMeets}; audition actual motion before approval.`,upstream:{path:a.path,commit:doc.commit,syncMeets:a.syncMeets,underVoiceoverDb:a.underVoiceoverDb}});
   console.log('Verified '+id);
  }
  fs.writeFileSync(path.join(stage,'catalog.json'),JSON.stringify({schemaVersion:1,assets:catalog},null,2)+'\n',{flag:'wx'});
  check(!fs.existsSync(dest),'Pack appeared during acquisition; no overwrite.');
  fs.renameSync(stage,dest);published=true;
  const all=loadLibrary(root);check(catalog.every(a=>all.some(b=>b.id===a.id&&b.sha256===a.sha256&&b.reviewStatus==='pending-listening')),'Master verification failed');
  console.log(JSON.stringify({ok:true,pack,assets:catalog.length,totalLibrary:all.length,status:'pending-listening',listeningQA:'not-tested'},null,2));
 }catch(e){fs.rmSync(published?dest:stage,{recursive:true,force:true});throw e;}
}
