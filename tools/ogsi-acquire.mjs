#!/usr/bin/env node
// One-time offline library provisioning. No third-party code, runtime downloads, or project changes.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {inspectWav,loadLibrary} from './sfx-local.mjs';
import {requireMediaTool} from './media-executables.mjs';
import {enterWorkspace} from './production-lock.mjs';
export const doc=JSON.parse(fs.readFileSync(new URL('./ogsi-candidates.json',import.meta.url),'utf8'));
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),pack='ogsi-curated-v1';
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const sha=b=>createHash('sha256').update(b).digest('hex');
const raw='https://raw.githubusercontent.com/Mcamento8/open-game-sfx-index/34bbe8b525b5ceff3804915ea745532af11f6055/';
export function validateCandidates(d){
 check(d.repository==='Mcamento8/open-game-sfx-index'&&d.commit==='34bbe8b525b5ceff3804915ea745532af11f6055'&&d.licenseAudio==='CC0-1.0'&&d.assets.length===24,'Unexpected upstream identity');
 const ids=new Set(),hashes=new Set();
 for(const a of d.assets){check(/^ogsi-[a-z0-9-]+$/.test(a.id)&&!ids.has(a.id)&&/^[a-f0-9]{64}$/.test(a.sha256)&&!hashes.has(a.sha256)&&a.license==='CC0-1.0'&&a.path.startsWith('audio/')&&!a.path.split('/').some(x=>!x||x==='.'||x==='..')&&/\.(wav|ogg)$/.test(a.path)&&a.file===a.id+path.extname(a.path)&&a.url===raw+a.path.split('/').map(encodeURIComponent).join('/')&&Number.isInteger(a.bytes)&&a.bytes>0&&a.bytes<1e6&&Number.isFinite(a.duration)&&a.duration>0&&a.duration<2&&['action-start','instant','move-peak'].includes(a.anchor)&&Array.isArray(a.tags)&&a.tags.length&&a.tags.every(t=>/^[a-z0-9-]+$/.test(t))&&/^https:\/\/(kenney\.nl|opengameart\.org)\//.test(a.source),'Invalid candidate '+a.id);ids.add(a.id);hashes.add(a.sha256)}
 return d;
}
export function verifySource(a,b){check(b.length===a.bytes&&sha(b)===a.sha256,'Source SHA-256/size mismatch '+a.id);check(b.toString('ascii',0,4)===(a.path.endsWith('.ogg')?'OggS':'RIFF'),'Wrong source format '+a.id);}
function run(cmd,args){const r=spawnSync(cmd,args,{maxBuffer:12_000_000,timeout:30000,windowsHide:true});check(r.status===0&&!r.error,`${path.basename(cmd)} failed: ${r.error?.message??r.stderr?.toString()}`);return r.stdout;}
// Preserve native rate/channels. Decode float to avoid premature clipping, apply only
// necessary attenuation to <= -3 dBFS sample peak, encode canonical integer PCM24.
// This preserves available fidelity; 24-bit cannot restore detail lost in OGG.
export function convert(original,a,ffmpeg,ffprobe){
 const probe=JSON.parse(run(ffprobe,['-v','error','-select_streams','a:0','-show_entries','stream=sample_rate,channels,codec_name','-of','json',original]));
 const s=probe.streams?.[0],rate=Number(s?.sample_rate),ch=s?.channels;
 check(Number.isInteger(rate)&&rate>=8000&&rate<=96000&&[1,2].includes(ch),'Unsupported native format '+a.id);
 const decoded=run(ffmpeg,['-nostdin','-v','error','-i',original,'-map','0:a:0','-vn','-f','f32le','-c:a','pcm_f32le','pipe:1']);
 check(decoded.length>0&&decoded.length%(4*ch)===0&&decoded.length<=8_000_000,'Invalid decoded size '+a.id);
 const n=decoded.length/4,frames=n/ch,duration=frames/rate;check(Math.abs(duration-a.duration)<=0.075,'Duration mismatch '+a.id);
 let peak=0,peakFrame=0;for(let i=0;i<n;i++){const v=Math.abs(decoded.readFloatLE(i*4));check(Number.isFinite(v),'Non-finite sample '+a.id);if(v>peak){peak=v;peakFrame=Math.floor(i/ch);}}
 check(peak>0.0001,'Silent or near-silent '+a.id);
 // Find the first meaningful attack, using a 1 ms RMS window, not a single noisy sample.
 let onset=0;const w=Math.max(1,Math.round(rate/1000));for(let f=0;f<frames;f+=w){let e=0,count=0;for(let j=f*ch;j<Math.min((f+w)*ch,n);j++){e+=decoded.readFloatLE(j*4)**2;count++;}if(Math.sqrt(e/count)>=peak*0.05){onset=f;break;}}
 const gain=Math.min(1,10**(-3/20)/peak),dataSize=n*3,pad=dataSize%2,b=Buffer.alloc(44+dataSize+pad);
 b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(ch,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*ch*3,28);b.writeUInt16LE(ch*3,32);b.writeUInt16LE(24,34);b.write('data',36);b.writeUInt32LE(dataSize,40);
 for(let i=0;i<n;i++)b.writeIntLE(Math.round(decoded.readFloatLE(i*4)*gain*8388607),44+i*3,3);
 const info=inspectWav(b),peakDbfs=20*Math.log10(info.peak/8388608);
 check(b.length<=6_000_000&&peakDbfs<=-2.9999&&info.bitsPerSample===24&&info.sampleRate===rate&&info.channels===ch,'PCM QA failed '+a.id);
 const impactSample=a.anchor==='move-peak'?peakFrame:onset;
 return {b,info,impactSample,metrics:{sourceCodec:s.codec_name,sourcePeakDbfs:20*Math.log10(peak),attenuationDb:20*Math.log10(gain),peakDbfs,pcmSha256:sha(b.subarray(44,44+dataSize)),onsetFrame:onset,peakFrame,alignmentBasis:'Estimated from signal; '+a.anchor+'; review against visual. Sample peak, not true peak.'}};
}
async function get(a,folder){if(folder)return fs.readFileSync(path.resolve(folder,a.path));const r=await fetch(a.url,{redirect:'error',signal:AbortSignal.timeout(30000)});check(r.ok,'HTTP '+r.status+' '+a.id);let size=0;const chunks=[];const reader=r.body.getReader();try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;check(size<=a.bytes,'Oversized '+a.id);chunks.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}return Buffer.concat(chunks);}
export async function main(args){
 validateCandidates(doc);const [mode='--plan',folder,...rest]=args;
 check(!rest.length&&(['--plan','--download'].includes(mode)&&folder===undefined||mode==='--local'&&folder),'Usage: --plan | --download | --local <extracted upstream repo>');
 const old=loadLibrary(root),parent=path.join(root,'library/sfx'),dest=path.join(parent,pack);
 if(mode==='--plan'){console.log(JSON.stringify({pack,assets:doc.assets.length,sourceBytes:doc.assets.reduce((n,a)=>n+a.bytes,0),existingAssets:old.length,installed:fs.existsSync(dest),network:false,listeningQA:'not-tested'},null,2));return;}
 enterWorkspace(root);
 if(fs.existsSync(dest)){const current=loadLibrary(root);check(doc.assets.every(a=>current.some(b=>b.id===a.id&&b.source.originalSha256===a.sha256&&b.originalVerification==='verified'&&b.upstream?.commit===doc.commit)),'Existing pack incomplete or mismatched; no overwrite');console.log(JSON.stringify({ok:true,alreadyInstalled:true,assets:24,totalLibrary:current.length,listeningQA:'not-tested'},null,2));return;}
 check(doc.assets.every(a=>!old.some(b=>b.id===a.id||b.sha256===a.sha256||b.source.originalSha256===a.sha256)),'Existing ID/source SHA collision; review before importing');
 const ffmpeg=requireMediaTool('ffmpeg').cmd,ffprobe=requireMediaTool('ffprobe').cmd;
 // Stage outside library so interrupted acquisition cannot leak into backup or selector.
 const tmp=path.join(root,'tmp');fs.mkdirSync(tmp,{recursive:true});const stage=fs.mkdtempSync(path.join(tmp,'ogsi-stage-'));let published=false;
 try{fs.mkdirSync(path.join(stage,'audio'));fs.mkdirSync(path.join(stage,'originals'));const catalog=[],report=[],pcmHashes=new Set();
 for(const a of doc.assets){const bytes=await get(a,mode==='--local'?folder:null);verifySource(a,bytes);const rel='originals/'+a.file,original=path.join(stage,rel);fs.writeFileSync(original,bytes,{flag:'wx'});
 const {b,info,impactSample,metrics}=convert(original,a,ffmpeg,ffprobe);check(!pcmHashes.has(metrics.pcmSha256)&&!old.some(x=>x.sha256===sha(b)),'Duplicate PCM/WAV '+a.id);pcmHashes.add(metrics.pcmSha256);
 const file='audio/'+a.id+'.wav',hash=sha(b);fs.writeFileSync(path.join(stage,file),b,{flag:'wx'});
 const category=a.role==='transition'?'transition':a.role==='impact'?'impact-low':['warning','confirm'].includes(a.role)?'tonal-feedback':'material-texture';
 catalog.push({id:a.id,file,character:'synthetic',tags:a.tags,source:{kind:'licensed-other',title:path.basename(a.path),creator:a.creator,license:a.license,sourceUrl:a.source,licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',originalFilename:path.basename(a.path),originalFile:rel,originalSha256:a.sha256},rightsEvidence:'Original pack page declares CC0; mirror source pinned to '+doc.commit+'; original SHA-256 matches curated index. '+a.source,impactSample,gainDb:-19,sha256:hash,category,reviewStatus:'pending-listening',suggestedUse:a.suggestedUse,alignmentBasis:metrics.alignmentBasis,upstream:{repository:doc.repository,commit:doc.commit,path:a.path,syncMeets:a.anchor,sourceCharacter:'unverified; conservative designed/non-recorded classification'},processing:{method:'native rate/channels; float decode; peak attenuation only; PCM24',...metrics}});
 report.push({id:a.id,sourceSha256:a.sha256,wavSha256:hash,duration:info.duration,sampleRate:info.sampleRate,channels:info.channels,bitsPerSample:info.bitsPerSample,...metrics});console.log('Verified + PCM24 '+a.id);}
 fs.writeFileSync(path.join(stage,'catalog.json'),JSON.stringify({schemaVersion:1,assets:catalog},null,2)+'\n');fs.writeFileSync(path.join(stage,'qa-report.json'),JSON.stringify({ok:true,assets:report,listeningQA:'not-tested',sourceCharacter:'not independently established',licence:'CC0-1.0',commit:doc.commit},null,2)+'\n');
 check(!fs.existsSync(dest),'Pack appeared; no overwrite');fs.renameSync(stage,dest);published=true;
 const all=loadLibrary(root);check(catalog.every(a=>all.some(x=>x.id===a.id&&x.sha256===a.sha256&&x.originalVerification==='verified')),'Master validation failed');console.log(JSON.stringify({ok:true,pack,assets:catalog.length,totalLibrary:all.length,listeningQA:'not-tested',status:'draft-ready'},null,2));
 }catch(e){fs.rmSync(published?dest:stage,{recursive:true,force:true});throw e;}
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
