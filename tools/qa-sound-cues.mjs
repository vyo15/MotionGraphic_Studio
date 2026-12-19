#!/usr/bin/env node
/** Dependency-free audit of production/sound-cues.json; DOES NOT modify audio or scenes. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {inspectWav,loadLibrary} from './sfx-local.mjs';
import {functions,intensities,validMotionSound,eligible,categoryCandidate,external} from './sfx-audition-policy.mjs';
import {isD2,verifyClosingCue} from './titipkan-kisah-closing.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

const sha=b=>createHash('sha256').update(b).digest('hex');
const text=v=>typeof v==='string'&&v.trim().length>0;
const sourceFields=['kind','title','creator','license','licenseUrl','sourceUrl','originalFilename','originalSha256','originalFile'];
// A project-local receipt is an authoring declaration, not independent license/listening verification.
// Existing provider log is the owner; originals remain in production/sfx-originals, outside public.
export function localAsset(dir,c,catalog){
 const log=JSON.parse(fs.readFileSync(path.join(dir,'production/sfx-provider-log.json'),'utf8'));
 if(log.schemaVersion!==1||!Array.isArray(log.projectLocalAssets))throw Error('project-local receipt missing');
 const entries=log.projectLocalAssets.filter(a=>a.id===c.assetId);
 if(entries.length!==1)throw Error('project-local asset ID unknown/duplicate');
 const a=entries[0];
 if(!/^[a-z0-9][a-z0-9_-]{0,100}$/.test(a.id)||a.sha256!==c.assetSha256||catalog.some(x=>x.sha256===a.sha256)||!['recorded','synthetic'].includes(a.character)||!Array.isArray(a.tags)||!a.tags.every(x=>typeof x==='string')||!external(a)||!text(a.source?.title)||!text(a.source?.creator)||!/^https:\/\//.test(a.source?.sourceUrl??'')||!text(a.source?.licenseUrl)||!/^\d{4}-\d{2}-\d{2}$/.test(a.checkedDate??'')||!text(a.transform))throw Error('project-local receipt identity/provenance invalid');
 const rel=a.source.originalFile;
 if(typeof rel!=='string'||!/^production\/sfx-originals\/[A-Za-z0-9_./-]+$/.test(rel)||rel.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('project-local original path invalid');
 let original=fs.realpathSync(dir);for(const part of rel.split('/')){original=path.join(original,part);if(fs.lstatSync(original).isSymbolicLink())throw Error('project-local symlink');}
 if(!fs.statSync(original).isFile()||sha(fs.readFileSync(original))!==a.source.originalSha256)throw Error('project-local original SHA mismatch');
 if(a.transform!=='identity'&&a.sha256===a.source.originalSha256)throw Error('project-local transform declaration mismatch');
 if(a.transform==='identity'&&a.sha256!==a.source.originalSha256)throw Error('project-local identity transform SHA mismatch');
 if(a.transform!=='identity'&&a.tags.includes('mouse'))throw Error('project-local mouse must be original bytes');
 return {...a,...inspectWav(fs.readFileSync(path.join(dir,'public',c.file))),auditionPreferences:[]};
}
function checkIdentity(dir,c,catalog,fps){
 const a=catalog.find(x=>x.id===c.assetId)??localAsset(dir,c,catalog);
 if(a.sha256!==c.assetSha256)throw Error('asset ID/hash mismatch');
 if(sourceFields.some(k=>a.source?.[k]!==c.source?.[k])||a.rightsEvidence!==c.source.rightsEvidence)throw Error('asset provenance mismatch');
 const r=c.auditionIntent??{};
 if(!Object.hasOwn(functions,r.role)||!eligible(a,{...r,fps,candidateIds:categoryCandidate(a,r.role)?[a.id]:[]},{audition:true}))throw Error('asset function/character mismatch');
 if(a.character==='recorded'&&a.source.kind!=='real-recording'&&['typing','key-tap'].includes(r.role))throw Error('physical keyboard recording required');
}
// Markdown inventory is a cross-check of declared decisions, not proof of visual completeness.
export function soundPlanRows(cues){return ['| Cue | Scene | Objek | Aksi | Impact frame | Event | Skala | Intent | Keputusan | Alasan |','|---|---|---|---|---:|---|---|---|---|---|',...cues.map(c=>'| '+[c.id,c.scene,c.motionSound?.target,c.action,c.impactFrame,c.motionSound?.event,c.motionSound?.scale,c.auditionIntent?.role??'silent',c.status,c.status==='omit'?c.reason:c.motionSound?.reason].map(v=>String(v??'').replace(/\|/g,'\\|').replace(/[\r\n]+/g,' ')).join(' | ')+' |')].join('\n');}
function checkInventory(plan,cues,fail){
 const header='Cue|Scene|Objek|Aksi|Impact frame|Event|Skala|Intent|Keputusan|Alasan';
 const split=l=>l.trim().slice(1,-1).split(/(?<!\\)\|/).map(v=>v.trim().replace(/\\\|/g,'|'));
 const lines=plan.split(/\r?\n/),start=lines.findIndex(l=>l.trim().startsWith('|')&&l.trim().endsWith('|')&&split(l).join('|')===header);
 if(start<0){fail('SOUND-PLAN.md inventaris table wajib (Cue/Scene/Objek/Aksi/Impact frame/Event/Skala/Intent/Keputusan/Alasan)');return;}
 if(!lines[start+1]||split(lines[start+1]).length!==10||!split(lines[start+1]).every(v=>/^:?-{3,}:?$/.test(v)))fail('SOUND-PLAN.md invalid table separator');
 const rows=new Map();for(let i=start+2;i<lines.length&&lines[i].trim().startsWith('|');i++){const row=split(lines[i]);if(row.length!==10||rows.has(row[0]))fail('SOUND-PLAN.md invalid/duplicate row: '+row[0]);else rows.set(row[0],row);}
 for(const c of cues){if(!c||typeof c!=='object')continue;const row=rows.get(c.id);if(!row){fail('ID cue tidak tercatat di SOUND-PLAN.md: '+c.id);continue;}
 const expected=[c.id,c.scene,c.motionSound?.target,c.action,String(c.impactFrame),c.motionSound?.event,c.motionSound?.scale,c.auditionIntent?.role??'silent',c.status,c.status==='omit'?c.reason:c.motionSound?.reason];
 if(row.some((v,i)=>!text(v)||v!==String(expected[i]??'').trim().replace(/[\r\n]+/g,' ')))fail('SOUND-PLAN.md inventory mismatch: '+c.id);rows.delete(c.id);}
 if(rows.size)fail('SOUND-PLAN.md unknown cue: '+[...rows.keys()].join(', '));
}
export function checkSoundCues(projectDir,{strict=false,production=false}={}) {
 const issues=[],warnings=[],notes=[];
 const fail=s=>issues.push(s),warn=s=>warnings.push(s);
 const dir=path.resolve(projectDir);
 const mf=path.join(dir,'motiongraphic-video.json');
 if(!fs.existsSync(mf)) return {ok:false,issues:['Manifest tidak ditemukan: '+mf],warnings,notes,cueCount:0};
 let manifest;
 try {manifest=JSON.parse(fs.readFileSync(mf,'utf8'));}
 catch(e){return {ok:false,issues:['Manifest rusak: '+e.message],warnings,notes,cueCount:0};}
 const modern=manifest.productionStage==='review'||(production&&manifest.designContract==='compact-balanced-v1');
 const enforce=production||modern||manifest.soundImplementationContract!==undefined;
 if(enforce&&manifest.soundImplementationContract!=='cue-track-v1')fail('soundImplementationContract cue-track-v1 wajib');
 const f=path.join(dir,'production','sound-cues.json');
 if(!fs.existsSync(f)){if(enforce)fail('sound-cues.json wajib');return {ok:issues.length===0,issues,warnings,notes:enforce?[]:['Belum ada sound-cues.json (opsional untuk project lama)'],cueCount:0};}
 let doc;
 try {doc=JSON.parse(fs.readFileSync(f,'utf8'));}
 catch(e){return {ok:false,issues:['sound-cues.json rusak: '+e.message],warnings,notes,cueCount:0};}
 if(doc.schemaVersion!==1) fail('schemaVersion harus 1');
 if(!['draft','review','ready','final'].includes(doc.status))fail('status document tidak valid');
 if(!Array.isArray(doc.cues))return {ok:false,issues:['cues harus array'],warnings,notes,cueCount:0};
 const branded=doc.cues.filter(isD2);
 if(branded.length>1||branded.some(c=>c.status!=='ready'))fail('D2 needs one ready cue');
 const seen=new Set(),frames=manifest.durationInFrames,publicDir=path.join(dir,'public');
 let plan='',catalog=[];
 if(modern){try{plan=fs.readFileSync(path.join(dir,'production/SOUND-PLAN.md'),'utf8');}catch{}
  if(!plan.trim())fail('SOUND-PLAN.md wajib berisi inventaris aksi/cue');
  checkInventory(plan,doc.cues,fail);
  try{catalog=loadLibrary(ROOT,{contextAudition:fs.existsSync(path.join(ROOT,'CHATGPT-CONTEXT.json'))});}catch(e){fail('SFX catalog validation: '+e.message);}
 }
 for(let i=0;i<doc.cues.length;i++) {
  const c=doc.cues[i],prefix=`cues[${i}]`;
  if(!c||typeof c!=='object'||Array.isArray(c)){fail(prefix+': cue harus object');continue}
  if(typeof c.id!=='string'||!c.id.trim())fail(prefix+': id wajib');
  else if(seen.has(c.id))fail(prefix+': duplikasi ID '+c.id);
  else seen.add(c.id);
  for(const field of ['scene','action'])if(typeof c[field]!=='string'||!c[field].trim())fail(prefix+': '+field+' wajib');
  for(const key of ['startFrame','impactFrame','endFrame'])if(!Number.isInteger(c[key]))fail(prefix+': '+key+' harus integer frame');
  if(['startFrame','impactFrame','endFrame'].every(x=>Number.isInteger(c[x]))) {
   if(c.startFrame<0||c.startFrame>c.impactFrame||c.impactFrame>c.endFrame||c.endFrame>=frames)fail(prefix+': urutan frame tidak valid atau keluar durasi');
  }
  if(!['planned','ready','omit'].includes(c.status))fail(prefix+': status cue planned/ready/omit');
  if(c.gainDb!==undefined&&(!Number.isFinite(c.gainDb)||c.gainDb< -80||c.gainDb>12))fail(prefix+': gainDb di luar rentang -80..12');
  if(modern){
   if(!validMotionSound(c.motionSound))fail(prefix+': motionSound wajib untuk setiap cue/omit baru');
   
   if(c.status==='ready'&&(!c.auditionIntent||!Number.isFinite(c.gainDb)||c.gainDb>0))fail(prefix+': ready baru wajib auditionIntent dan gainDb -80..0');
   if(c.status==='ready'&&c.typing&&c.auditionIntent?.role!=='typing')fail(prefix+': adaptive typing requires typing intent');
   if(c.status==='ready'&&c.assetGap===true)fail(prefix+': ready tidak boleh memiliki assetGap aktif');
  }
  if(c.motionSound!==undefined){
   if(!validMotionSound(c.motionSound))fail(prefix+': motionSound invalid');
   if(c.status==='ready'&&!Number.isFinite(c.gainDb))fail(prefix+': motionSound requires explicit cue gain');
   if(c.assetGap===true)notes.push('SFX ASSET GAP '+c.id+' — source legal sesuai aksi masih dibutuhkan');
   if(c.status==='omit'&&c.motionSound?.required===true)fail(prefix+': required motion sound belum terpenuhi; review source asset atau keputusan silence');
  }
  if(c.auditionIntent!==undefined){const r=c.auditionIntent;
   if(!r||!Object.hasOwn(functions,r.role)||!['recorded','synthetic','either'].includes(r.character)||!Array.isArray(r.tags)||!functions[r.role]?.every(t=>r.tags.includes(t))||r.intensity!==undefined&&!intensities.includes(r.intensity)||r.maxDurationFrames!==undefined&&(!Number.isInteger(r.maxDurationFrames)||r.maxDurationFrames<=0)||r.targetDurationFrames!==undefined&&(!Number.isInteger(r.targetDurationFrames)||r.targetDurationFrames<=0))fail(prefix+': auditionIntent invalid');
  }
  if(c.status==='omit'){if(enforce&&(typeof c.reason!=='string'||!c.reason.trim()))fail(prefix+': omit perlu reason');continue;}
  if(c.status==='planned') {warn(prefix+': SFX masih rencana, belum siap render');continue;}
  const rel=c.file;
  if(typeof rel!=='string'||!/^audio\/sfx\/[A-Za-z0-9_./-]+\.(?:wav|mp3|ogg)$/i.test(rel)||rel.split('/').some(s=>s==='..'||s==='.'||!s)){
   fail(prefix+': file harus path audio/sfx/<nama>.wav|mp3|ogg relatif ke public/');continue;
  }
  const full=path.join(publicDir,...rel.split('/'));
  if(!fs.existsSync(full)||!fs.statSync(full).isFile()){fail(prefix+': aset audio tidak ada: '+rel);continue;}
  if(fs.lstatSync(full).isSymbolicLink()){fail(prefix+': symlink dilarang');continue;}
  if(!fs.realpathSync(full).startsWith(fs.realpathSync(publicDir)+path.sep)){fail(prefix+': aset keluar dari folder public');continue;}
  // Cheap format sanity check, not an actual decode or listening test.
  const stat=fs.statSync(full),fd=fs.openSync(full,'r'),h=Buffer.alloc(12);
  try{fs.readSync(fd,h,0,12,0)}finally{fs.closeSync(fd)}
  const ext=path.extname(full).toLowerCase();
  const okHeader=ext==='.wav'?stat.size>=44&&['RIFF','RF64'].includes(h.toString('ascii',0,4))&&h.toString('ascii',8,12)==='WAVE':
   ext==='.ogg'?stat.size>=64&&h.toString('ascii',0,4)==='OggS':
   ext==='.mp3'?stat.size>=128&&(h.toString('ascii',0,3)==='ID3'||(h[0]===0xff&&(h[1]&0xe0)===0xe0)):false;
  if(!okHeader){fail(prefix+': file audio tidak memiliki header minimum yang sah ('+rel+')');continue;}
  const src=c.source;
  if(!src||typeof src!=='object'||!['own','openverse','real-recording','earshot','licensed-other'].includes(src.kind)){
   fail(prefix+': source.kind wajib dan harus known');continue;
  }
  // D2 carries its own immutable identity. All other auditions retain the external catalog checks.
  const brand=isD2(c);
  if(brand){
   try{const bytes=fs.readFileSync(full);inspectWav(bytes);verifyClosingCue(manifest,c,bytes);}
   catch(e){fail(prefix+': '+e.message);}
  }else if(modern){
   const text=v=>typeof v==='string'&&v.trim().length>0;
   if(!['cc0','cc0-1.0','public-domain'].includes(String(src.license??'').toLowerCase())||['own','earshot'].includes(src.kind)||!text(src.creator)||!/^https:\/\//.test(src.sourceUrl??'')||!text(src.rightsEvidence)||!text(c.assetId))fail(prefix+': external CC0/Public Domain provenance wajib (creator, sourceUrl, rightsEvidence, assetId)');
   try{const b=fs.readFileSync(full);inspectWav(b);if(!/^[a-f0-9]{64}$/.test(c.assetSha256??'')||createHash('sha256').update(b).digest('hex')!==c.assetSha256)fail(prefix+': asset SHA mismatch');}catch(e){fail(prefix+': PCM invalid: '+e.message);}
   try{checkIdentity(dir,c,catalog,manifest.fps);}catch(e){fail(prefix+': '+e.message);}
   const role=c.auditionIntent?.role;
   if(Object.hasOwn(functions,role)&&functions[role].includes('mouse')&&c.mouseAction!==role)fail(prefix+': audition mouse action wajib cocok dengan mouseAction');
   if(['typing','key-tap'].includes(role)&&(c.auditionIntent.character!=='recorded'||src.kind!=='real-recording'))fail(prefix+': keyboard fisik wajib recorded');
  }
  if(!brand&&c.auditionIntent!==undefined&&!c.typing){
   try{const b=fs.readFileSync(full),a=inspectWav(b),expected=Math.max(1,Math.ceil(a.duration*manifest.fps));
    if(!Number.isFinite(manifest.fps)||c.endFrame-c.startFrame+1!==expected)fail(prefix+': audition WAV duration mismatch (tail must fit)');
    if(c.auditionIntent?.maxDurationFrames&&expected>c.auditionIntent.maxDurationFrames)fail(prefix+': WAV exceeds action budget');
    if(!/^[a-f0-9]{64}$/.test(c.assetSha256??'')||createHash('sha256').update(b).digest('hex')!==c.assetSha256)fail(prefix+': audition asset SHA mismatch');
    if(typeof c.assetId!=='string'||!c.assetId.trim()||!['cc0','cc0-1.0','public-domain'].includes(String(src.license??'').toLowerCase())||['own','earshot'].includes(src.kind))fail(prefix+': audition asset provenance invalid');
   }catch(e){fail(prefix+': audition PCM invalid: '+e.message);}
  }
  // An explicitly unverified license must not pass as own/ready.
  if(/unverified|not cleared|internal review only|unknown|belum terverifikasi/i.test(String(src.license??'')))fail(prefix+': lisensi belum terverifikasi; omit sampai sumber legal tersedia');
  if(c.mouseAction!==undefined){
   const allowed=['single-click','double-click','right-click','scroll-normal','scroll-slow'];
   if(!allowed.includes(c.mouseAction)||src.mouseAction!==c.mouseAction||src.kind!=='real-recording'||!['cc0','cc0-1.0','public-domain'].includes(String(src.license??'').toLowerCase())||!src.creator||!/^https:\/\//.test(src.sourceUrl??'')||typeof src.rightsEvidence!=='string'||!src.rightsEvidence.trim())fail(prefix+': mouse wajib rekaman dengan bukti sumber/lisensi dan aksi tepat');
   if(ext!=='.wav'||!/^[a-f0-9]{64}$/.test(src.originalSha256??'')||createHash('sha256').update(fs.readFileSync(full)).digest('hex')!==src.originalSha256)fail(prefix+': WAV mouse bukan bytes original sesuai SHA256');
  }
  if(src.kind==='own'||src.kind==='earshot')continue;
  for(const k of ['title','license','sourceUrl'])if(typeof src[k]!=='string'||!src[k].trim())fail(prefix+': source.'+k+' wajib');
  const license=String(src.license||'').toLowerCase();
  if(/(?:by-nc|nc-|noncommercial|non-commercial)/.test(license)&&src.extraCommercialPermission!==true)fail(prefix+': NC tidak otomatis boleh untuk konten komersial');
  if(license.includes('by')&&license!=='cc0'&&(!src.attribution||typeof src.attribution!=='string'))fail(prefix+': atribusi lisensi BY harus dicatat');
  if(src.kind==='openverse'&&(!src.licenseUrl||typeof src.licenseUrl!=='string'))fail(prefix+': Openverse harus mencatat licenseUrl');
 }
 const reviewed=doc.cues.filter(c=>c?.status==='ready'&&c.auditionIntent&&!c.typing);
 for(const [i,a] of reviewed.entries())for(const b of reviewed.slice(i+1))if(a.startFrame<=b.endFrame&&b.startFrame<=a.endFrame)notes.push('AUDITION OVERLAP '+a.id+' + '+b.id+' — verify mix/headroom');
 if(enforce)checkTrack(dir,manifest,doc,fail);
 if((strict||enforce)&&warnings.length)issues.push(...warnings.map(w=>'STRICT: '+w));
 return {ok:issues.length===0,issues,warnings,notes,cueCount:doc.cues.length};
}

function checkTrack(dir,m,doc,fail){
 const read=rel=>{try{return fs.readFileSync(path.join(dir,rel),'utf8')}catch{fail('File wiring SFX wajib: '+rel);return ''}};
 const normalize=s=>s.replace(/\r\n/g,'\n').trim();
 if(doc.status==='draft'||!doc.cues.length)fail('Sound plan produksi tidak boleh draft/kosong');
 if(!fs.existsSync(path.join(dir,'production/SOUND-PLAN.md')))fail('SOUND-PLAN.md wajib');
 if(m.defaultProps?.showSfx!==true||m.defaultProps?.sfxGain!==1)fail('defaultProps showSfx:true dan sfxGain:1 wajib');
 const segments=m.segments?.length?m.segments:[{startFrame:0,durationInFrames:m.durationInFrames}];
 const seen=new Set();
 const ready=doc.cues.filter(c=>c&&c.status==='ready');
 const adaptive=m.soundTrackVariant==='text-adaptive-v1';
 if(m.soundTrackVariant!==undefined&&!adaptive)fail('soundTrackVariant tidak dikenal');
 for(const c of doc.cues){
  if(!c||typeof c!=='object')continue;
  const index=segments.findIndex(seg=>c.startFrame>=seg.startFrame&&c.startFrame<seg.startFrame+seg.durationInFrames);
  const scene='S'+String(index+1).padStart(2,'0');
  if(m.productionStage==='review'&&index>=0&&c.endFrame>=segments[index].startFrame+segments[index].durationInFrames)fail(c.id+': cue/omit melintasi segment');
  if(index<0||c.scene!==scene)fail(c.id+': scene tidak cocok dengan startFrame');else seen.add(index);
  if(c.status==='ready'){
   if(index>=0&&c.endFrame>=segments[index].startFrame+segments[index].durationInFrames)fail(c.id+': ready cue melintasi segment; pisahkan tail pada batas');
   if(!Number.isFinite(c.gainDb))fail(c.id+': gainDb wajib');
   if(!c.source?.title||!c.source?.license)fail(c.id+': judul dan lisensi source wajib');
   if(c.typing!==undefined){
    const t=c.typing,seg=segments[index];
    const valid=t&&typeof t==='object'&&!Array.isArray(t)&&adaptive&&typeof t.prop==='string'&&typeof m.defaultProps?.[t.prop]==='string'&&seg&&t.originFrame===seg.startFrame&&Number.isInteger(t.localStart)&&Number.isInteger(t.localEnd)&&t.localStart>=0&&t.localEnd>=t.localStart&&t.localEnd<seg.durationInFrames&&c.startFrame===t.originFrame+t.localStart&&c.endFrame===t.originFrame+t.localEnd;
    if(!valid)fail(c.id+': typing window/prop/variant tidak sah');
    else if(t.mode==='rate') {if(!Number.isFinite(t.startSeconds)||t.startSeconds<0||!Number.isFinite(t.charsPerSecond)||t.charsPerSecond<=0)fail(c.id+': typing rate tidak sah');}
    else if(t.mode==='offsets') {if(!Array.isArray(t.offsets)||!t.offsets.length||t.offsets.some((v,i)=>!Number.isInteger(v)||v<0||v>t.localEnd-t.localStart||(i>0&&v<=t.offsets[i-1])))fail(c.id+': typing offsets tidak sah');}
    else if(t.mode!=='round'||t.localEnd===t.localStart)fail(c.id+': typing mode tidak sah');
    if(valid&&typeof c.file==='string'&&/^audio\/sfx\/[A-Za-z0-9_.-]+\.wav$/i.test(c.file)){
     // Adaptive samples must fit one frame. Inspect PCM16 RIFF chunks (not arbitrary compressed audio).
     try{const b=fs.readFileSync(path.join(dir,'public',c.file));let fmt,bytes;
      for(let o=12;o+8<=b.length;){const size=b.readUInt32LE(o+4);if(o+8+size>b.length)throw Error('truncated');const tag=b.toString('ascii',o,o+4);if(tag==='fmt '&&size>=16)fmt=b.subarray(o+8,o+8+size);if(tag==='data')bytes=size;o+=8+size+(size%2);}
      if(!fmt||!bytes||fmt.readUInt16LE(0)!==1||fmt.readUInt16LE(14)!==16||!fmt.readUInt32LE(8)||bytes/fmt.readUInt32LE(8)>1/m.fps+1e-9)throw Error('sample > 1 frame or non PCM16');
     }catch{fail(c.id+': typing WAV PCM16 wajib muat satu frame');}
    }else if(valid)fail(c.id+': typing sample WAV path tidak sah');
   }
  }
 }
 for(let i=0;i<segments.length;i++)if(!seen.has(i))fail('S'+String(i+1).padStart(2,'0')+': belum ada cue/omit');
 const track=read('src/components/SoundCueTrack.tsx');
 const canonical=fs.readFileSync(path.join(ROOT,adaptive?'templates/sound-cue-track/SoundCueTrack.text-adaptive-v1.tsx':'templates/sound-cue-track/SoundCueTrack.tsx'),'utf8');
 if(normalize(track)!==normalize(canonical))fail('SoundCueTrack harus memakai template canonical cue-track-v1 (edit cue/gain/map, bukan engine)');
 if(adaptive&&normalize(read('src/components/SoundTyping.ts'))!==normalize(fs.readFileSync(path.join(ROOT,'templates/sound-cue-track/SoundTyping.ts'),'utf8')))fail('SoundTyping harus memakai template canonical');
 const map=read('src/components/SoundAssets.ts');
 const entries=[...map.matchAll(/['"](audio\/sfx\/[A-Za-z0-9_./-]+)['"]\s*:\s*staticFile\(\s*['"]([^'"]+)['"]\s*\)/g)];
 for(const c of ready){if(entries.filter(e=>e[1]===c.file&&e[2]===`videos/${m.slug}/${c.file}`).length!==1)fail(c.id+': literal map aset tidak tepat/duplikat');}
 const props=[...new Set(ready.filter(c=>c.typing&&typeof c.typing.prop==='string').map(c=>c.typing.prop))];
 // Exact canonical prop wiring, order-independent, with identifiers only.
 const textWire=adaptive?' textProps={{'+props.map(k=>`${k}:p.${k}`).join(',')+'}}':'';
 if(adaptive&&props.some(k=>!/^[A-Za-z_$][\w$]*$/.test(k)))fail('typing prop identifier tidak sah');
 for(const [rel,expected] of [[m.entry,`<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}${textWire}/>`],...(m.segments?.length?[['src/SegmentVideo.tsx',`<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}${textWire} segmentIndex={segmentIndex}/>`]]:[])]){
  if(typeof rel!=='string'||!rel.startsWith('src/')||rel.split('/').includes('..')){fail('entry SFX tidak valid');continue;}
  const src=read(rel);
  if(!/import\s*\{SoundCueTrack\}\s*from\s*['"]\.\/components\/SoundCueTrack['"]/.test(src)||!src.includes(expected)||(src.match(/<SoundCueTrack\b/g)||[]).length!==1)fail(rel+': satu callsite SoundCueTrack yang terhubung wajib');
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const args=process.argv.slice(2),dir=args.find(x=>!x.startsWith('--'));
 if(!dir){console.error('Pakai: node tools/qa-sound-cues.mjs projects/<slug> [--strict] [--production] [--json]');process.exit(2)}
 const r=checkSoundCues(dir,{strict:args.includes('--strict'),production:args.includes('--production')});
 if(args.includes('--json'))console.log(JSON.stringify(r,null,2));
 else {console.log(`[QA SFX] ${r.ok?'PASS':'FAIL'} · ${r.cueCount} cue`);for(const s of r.notes)console.log('INFO  '+s);for(const s of r.warnings)console.log('WARN  '+s);for(const s of r.issues)console.error('FAIL  '+s)}
 if(!r.ok)process.exitCode=1;
}
