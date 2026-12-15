/** Authoring-only download adapter. No install, login, API, executable, archive or project mutation. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const check=(v,m)=>{if(!v)throw Error(m)};
const safeId=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9_-]{0,100}$/.test(s);
const text=s=>typeof s==='string'&&s.trim().length>0;
const hash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const maxBytes=6_000_000;
const json=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n',{flag:'wx'});
// Intentionally narrow: immutable raw public GitHub WAV, no preview CDN, auth or redirects.
// Other lawful sources can be fetched by the authoring environment and staged using the same receipt.
export function pinnedWavUrl(s){
 const u=new URL(s);check(u.origin==='https://raw.githubusercontent.com'&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/[a-f0-9]{40}\/(?:[A-Za-z0-9_.% -]+\/)*[A-Za-z0-9_.% -]+\.wav$/i.test(u.pathname),'Only immutable public GitHub WAV URLs supported');
 check(!decodeURIComponent(u.pathname).split('/').some(p=>p==='.'||p==='..'||p.includes('\\')||p.includes('\0'))&&!/%2f|%5c|%25/i.test(u.pathname),'Unsafe URL path');return u.href;
}
function validate(a){
 check(a&&safeId(a.id)&&Array.isArray(a.tags)&&a.tags.length>0&&a.tags.every(safeId)&&['recorded','synthetic'].includes(a.character),'Invalid asset id/tags/character');
 const s=a.source;check(s&&['real-recording','licensed-other'].includes(s.kind)&&text(s.title)&&text(s.creator)&&['cc0','cc0-1.0','public-domain'].includes(s.license?.toLowerCase())&&text(a.rightsEvidence)&&/^https:\/\//.test(s.sourceUrl??'')&&/^https:\/\//.test(s.licenseUrl??'')&&/^\d{4}-\d{2}-\d{2}$/.test(a.checkedDate??''),'Per-item CC0/PD source, rights evidence and checked date required');
 check(a.character!=='recorded'||s.kind==='real-recording','Recorded requires actual recording evidence');
 check(!a.tags.some(t=>['mouse','keyboard'].includes(t))&&!a.id.startsWith('mouse-')||a.character==='recorded'&&s.kind==='real-recording','Physical input requires recording');
 check(a.expectedSha256===undefined||hash(a.expectedSha256),'Invalid expected SHA256');
 check(Number.isInteger(a.impactSample)&&a.impactSample>=0&&Number.isFinite(a.gainDb)&&a.gainDb>=-80&&a.gainDb<=0,'Explicit sync sample and provisional gain required');
 return pinnedWavUrl(a.downloadUrl);
}
async function fetchWav(url,fetcher){
 const r=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(30000),headers:{Accept:'audio/wav, application/octet-stream'}});
 check(r.ok&&r.body,'Download unavailable; do not bypass access restrictions');
 const declared=Number(r.headers.get('content-length'));check(!declared||declared<=maxBytes,'File too large');
 const reader=r.body.getReader();let size=0;const parts=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;check(size<=maxBytes,'File too large');parts.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
 return Buffer.concat(parts);
}
export async function acquireWavs(spec,output,{inspectWav,fetcher=fetch}={}){
 check(spec?.schemaVersion===1&&Array.isArray(spec.assets)&&spec.assets.length>0&&spec.assets.length<=16,'Supply 1–16 reviewed candidates');
 const urls=spec.assets.map(validate);check(new Set(spec.assets.map(a=>a.id)).size===spec.assets.length,'Duplicate ID');
 const out=path.resolve(output),parent=fs.realpathSync(path.dirname(out));check(![out,parent].some(p=>p.split(path.sep).some(x=>x.toLowerCase()==='projects')),'Use new staging outside projects');
 fs.mkdirSync(out);try{
  fs.mkdirSync(path.join(out,'public/audio/sfx'),{recursive:true});fs.mkdirSync(path.join(out,'production/sfx-originals'),{recursive:true});
  const entries=[],seen=new Set();for(let i=0;i<spec.assets.length;i++){
   const a=spec.assets[i],b=await fetchWav(urls[i],fetcher),digest=sha(b),pcm=inspectWav(b);check(a.expectedSha256===undefined||digest===a.expectedSha256,'Pinned SHA mismatch: '+a.id);check(!seen.has(digest),'Duplicate WAV bytes');seen.add(digest);check(a.impactSample<pcm.samples,'Sync sample outside WAV');
   const originalFile=`production/sfx-originals/${a.id}.wav`,source={kind:a.source.kind,title:a.source.title,creator:a.source.creator,license:a.source.license,licenseUrl:a.source.licenseUrl,sourceUrl:a.source.sourceUrl,originalFilename:decodeURIComponent(new URL(urls[i]).pathname.split('/').at(-1)),originalSha256:digest,originalFile};
   for(const rel of [originalFile,`public/audio/sfx/${a.id}.wav`])fs.writeFileSync(path.join(out,rel),b,{flag:'wx'});
   entries.push({id:a.id,sha256:digest,character:a.character,tags:a.tags,rightsEvidence:a.rightsEvidence,checkedDate:a.checkedDate,transform:'identity',source,downloadUrl:urls[i],expectedSha256:a.expectedSha256??null,hashStatus:a.expectedSha256?'matched-pinned-sha256':'observed-sha256-only',impactSample:a.impactSample,gainDb:a.gainDb,reviewStatus:'pending-listening'});
  }
  write(path.join(out,'production/sfx-provider-log.json'),{schemaVersion:1,execution:'authoring-acquisition',network:true,listeningQA:'not-tested',projectLocalAssets:entries});return {ok:true,assets:entries.length,output:out,qa:'PCM/hash only; author-declared rights; explicit audition required'};
 }catch(e){fs.rmSync(out,{recursive:true,force:true});throw e;}
}
// Reopen acquisition only after explicit asset selection; verify originals and candidate bytes again.
export function readAcquisition(dir,inspectWav,catalog){
 const base=fs.realpathSync(dir),safeFile=rel=>{let f=base;for(const part of rel.split('/')){check(part&&part!=='.'&&part!=='..'&&!part.includes('\\'),'Unsafe receipt path');f=path.join(f,part);check(!fs.lstatSync(f).isSymbolicLink(),'Symlink in acquisition');}return f;};
 const log=json(safeFile('production/sfx-provider-log.json'));check(log.schemaVersion===1&&log.execution==='authoring-acquisition'&&Array.isArray(log.projectLocalAssets)&&log.projectLocalAssets.length>0&&log.projectLocalAssets.length<=16,'Invalid acquisition receipt');
 const ids=new Set(catalog.map(a=>a.id)),hashes=new Set(catalog.map(a=>a.sha256));return log.projectLocalAssets.map(a=>{
  validate({...a,expectedSha256:a.expectedSha256??undefined});check(!ids.has(a.id)&&!hashes.has(a.sha256),'Use existing catalog ID or unique project asset: '+a.id);ids.add(a.id);hashes.add(a.sha256);
  const originalFile=`production/sfx-originals/${a.id}.wav`,full=safeFile(`public/audio/sfx/${a.id}.wav`),original=safeFile(originalFile);check([full,original].every(f=>fs.statSync(f).isFile()&&fs.statSync(f).size<=maxBytes),'Acquisition WAV size/type invalid');const b=fs.readFileSync(full),pcm=inspectWav(b);
  check(a.transform==='identity'&&a.source.originalFile===originalFile&&a.source.originalFilename===decodeURIComponent(new URL(a.downloadUrl).pathname.split('/').at(-1))&&hash(a.sha256)&&a.source.originalSha256===a.sha256&&sha(b)===a.sha256&&sha(fs.readFileSync(original))===a.sha256&&a.impactSample<pcm.samples&&(!a.expectedSha256||a.expectedSha256===a.sha256),'Acquisition bytes/receipt mismatch');
  return {...a,...pcm,full,original,originalVerification:'verified',reviewStatus:'pending-listening',auditionPreferences:[],projectLocalReceipt:{...a,reviewStatus:'pending-listening'}};
 });
}
