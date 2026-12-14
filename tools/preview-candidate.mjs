/** Recovery artifact for an exact preview candidate. Not an apply patch, approval, or renderer. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {collectEntries,createZip} from './zip-core.mjs';
import {extractVerifiedZip} from './zip-preflight.mjs';
import {assertSafeFile} from './credential-security.mjs';
import {validRel,validSlug} from './validate-addon.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const hash=f=>sha(fs.readFileSync(f));
const fingerprint=rows=>sha(JSON.stringify(rows));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const order=(a,b)=>a.path<b.path?-1:a.path>b.path?1:0;
const forbidden=new Set(['node_modules','.git','.cache','dist','build','out','.remotion','tmp']);
function regular(f){const s=fs.lstatSync(f);need(s.isFile()&&!s.isSymbolicLink(),'Not a regular file: '+f);return s;}
function resolved(p){let dir=path.resolve(p),tail=[];while(!fs.existsSync(dir)){tail.unshift(path.basename(dir));const parent=path.dirname(dir);need(parent!==dir,'Invalid path');dir=parent;}return path.resolve(fs.realpathSync(dir),...tail);}
function outside(p,roots){const dest=resolved(p);for(const root of roots.filter(Boolean)){const rel=path.relative(resolved(root),dest);need(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Candidate artifact/recovery must be outside source: '+p);}return dest;}
export function candidateInventory(dir){
 const root=path.resolve(dir),st=fs.lstatSync(root);need(st.isDirectory()&&!st.isSymbolicLink(),'Unsafe candidate directory');
 const rows=[],seen=new Set();
 function walk(folder){for(const e of fs.readdirSync(folder,{withFileTypes:true})){const f=path.join(folder,e.name),rel=path.relative(root,f).split(path.sep).join('/');need(validRel(rel)&&!rel.split('/').some(x=>forbidden.has(x.toLowerCase())),'Unsafe candidate path: '+rel);need(!e.isSymbolicLink(),'Linked candidate path: '+rel);if(e.isDirectory())walk(f);else{need(e.isFile()&&!seen.has(rel.toLowerCase()),'Nonregular or duplicate candidate path: '+rel);seen.add(rel.toLowerCase());const s=regular(f);assertSafeFile(f,rel);rows.push({path:rel,size:s.size,sha256:hash(f)});}}}
 walk(root);return rows.sort(order);
}
function identity(dir){const m=read(path.join(dir,'motiongraphic-video.json'));need(validSlug(m.slug)&&typeof m.id==='string'&&m.id.length>0,'Invalid candidate project identity');return {slug:m.slug,id:m.id};}
function delta(base,rows){const old=new Map(base.map(r=>[r.path,r]));return rows.filter(r=>!same(old.get(r.path),r));}
function removed(base,rows){const current=new Set(rows.map(r=>r.path));return base.filter(r=>!current.has(r.path)).map(r=>r.path);}
function verifyRows(rows){need(Array.isArray(rows)&&rows.length<65530,'Invalid candidate inventory');const seen=new Set();for(const r of rows){need(r&&validRel(r.path)&&!r.path.split('/').some(x=>forbidden.has(x.toLowerCase()))&&!seen.has(r.path.toLowerCase())&&Number.isSafeInteger(r.size)&&r.size>=0&&/^[a-f0-9]{64}$/.test(r.sha256),'Invalid candidate inventory row');seen.add(r.path.toLowerCase());}need(same(rows,[...rows].sort(order)),'Unsorted candidate inventory');}
function revision(doc){return sha(JSON.stringify([doc.project,doc.baseSha256,doc.candidateSha256,doc.previewSha256,doc.mode,doc.scope,doc.engine]));}
// Base is the retained exact context project, not whichever revision happens to be open in Studio.
// Full fallback is recoverable without a base, but cannot authorize FILE CHANGE ONLY against an unknown PC baseline.
export async function createPreviewCandidate({root,base=null,candidate,preview,out,mode='CONCEPT_PREVIEW',scope,engine,expectedInventory}){
 need(['CONCEPT_PREVIEW','NATIVE_PREVIEW'].includes(mode)&&typeof scope==='string'&&scope.trim()&&scope.length<=2000,'Candidate mode/scope required');
 need(typeof engine==='object'&&engine!==null,'Engine identity required');
 const target=outside(out,[root,base,candidate]);need(target.endsWith('.zip')&&!fs.existsSync(target),'Use new candidate ZIP');outside(preview,[root,base,candidate]);
 need(regular(preview).size>0&&/\.mp4$/i.test(preview),'Preview MP4 required');
 const project=identity(candidate),baseRows=base?candidateInventory(base):[],rows=candidateInventory(candidate);
 if(base)need(same(identity(base),project),'Candidate project differs from base');
 if(expectedInventory)need(same(rows,expectedInventory),'Candidate changed since preview began');
 const changed=delta(baseRows,rows),doc={schemaVersion:1,status:'RECOVERY_ONLY_NOT_APPLIED',project,mode,scope,engine,baseSha256:base?fingerprint(baseRows):null,candidateSha256:fingerprint(rows),previewSha256:hash(preview),baseEntries:baseRows,candidateEntries:rows,payload:changed,removed:removed(baseRows,rows),verification:'Source bytes and output hash binding only; scope/ACC, render fidelity and playback require separate evidence.'};
 doc.revisionId=revision(doc);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-candidate-'));
 try{
  const meta=path.join(temp,'PREVIEW-CANDIDATE.json');fs.writeFileSync(meta,JSON.stringify(doc,null,2)+'\n');
  const inputs=[{absolute:meta,name:'PREVIEW-CANDIDATE.json'},...changed.map(r=>({absolute:path.join(candidate,r.path),name:'files/'+r.path}))];
  const zip=path.join(temp,'candidate.zip');await createZip(await collectEntries(inputs),zip,{level:6});
  // Prove archived payload and exact base reconstruct the declared candidate before publication.
  await recoverPreviewCandidate({root,base,archive:zip,preview,dest:path.join(temp,'verified')});
  need(same(candidateInventory(candidate),rows)&&(!base||same(candidateInventory(base),baseRows))&&hash(preview)===doc.previewSha256,'Source/base/preview changed during preservation');
  fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(zip,target,fs.constants.COPYFILE_EXCL);
  need(hash(target)===hash(zip),'Candidate ZIP publication checksum mismatch');
  return {revisionId:doc.revisionId,baseSha256:doc.baseSha256,candidateSha256:doc.candidateSha256,previewSha256:doc.previewSha256,changed:changed.map(r=>r.path),removed:doc.removed,archive:target,archiveSha256:hash(target)};
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
export async function recoverPreviewCandidate({root,base=null,archive,preview,dest,expectedRevisionId=null,expectedProject=null}){
 const target=outside(dest,[root,base]);need(!fs.existsSync(target),'Recovery target must be a new scratch directory');
 regular(archive);regular(preview);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-candidate-recover-'));
 try{
  const extracted=path.join(temp,'archive');await extractVerifiedZip(archive,extracted,{allowed:parts=>parts.length===1&&parts[0]==='PREVIEW-CANDIDATE.json'||parts[0]==='files'&&parts.slice(1).every(x=>!forbidden.has(x.toLowerCase()))});
  const doc=read(path.join(extracted,'PREVIEW-CANDIDATE.json'));
  need(doc.schemaVersion===1&&doc.status==='RECOVERY_ONLY_NOT_APPLIED'&&['CONCEPT_PREVIEW','NATIVE_PREVIEW'].includes(doc.mode)&&typeof doc.scope==='string'&&doc.scope.trim()&&validSlug(doc.project?.slug)&&typeof doc.project.id==='string','Invalid candidate receipt');
  verifyRows(doc.baseEntries);verifyRows(doc.candidateEntries);verifyRows(doc.payload);
  need(doc.revisionId===revision(doc)&&doc.candidateSha256===fingerprint(doc.candidateEntries)&&doc.previewSha256===hash(preview)&&(!expectedRevisionId||doc.revisionId===expectedRevisionId)&&(!expectedProject||same(doc.project,expectedProject)),'Candidate/preview receipt mismatch');
  need(base?doc.baseSha256===fingerprint(doc.baseEntries)&&same(candidateInventory(base),doc.baseEntries)&&same(identity(base),doc.project):doc.baseSha256===null&&doc.baseEntries.length===0,'Exact retained base required; do not reconstruct from another revision');
  need(same(doc.payload,delta(doc.baseEntries,doc.candidateEntries))&&same(doc.removed,removed(doc.baseEntries,doc.candidateEntries)),'Invalid candidate delta');
  const payloadDir=path.join(extracted,'files');const actual=fs.existsSync(payloadDir)?candidateInventory(payloadDir):[];need(same(actual,doc.payload),'Candidate payload checksum mismatch');
  const changed=new Set(doc.payload.map(r=>r.path)),staged=path.join(temp,'source');fs.mkdirSync(staged);
  for(const r of doc.candidateEntries){const from=path.join(changed.has(r.path)?payloadDir:base,r.path),to=path.join(staged,r.path);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to,fs.constants.COPYFILE_EXCL);}
  need(same(candidateInventory(staged),doc.candidateEntries)&&same(identity(staged),doc.project),'Recovered candidate checksum/identity mismatch');
  fs.mkdirSync(path.dirname(target),{recursive:true});
  // Target is new and separate; never write into an active project or auto-apply a candidate.
  fs.mkdirSync(target);try{
   // Reserve the new target first, then copy exact verified files exclusively. Node versions differ on cpSync into an existing directory.
   for(const row of doc.candidateEntries){const to=path.join(target,row.path);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(staged,row.path),to,fs.constants.COPYFILE_EXCL);}
   need(same(candidateInventory(target),doc.candidateEntries),'Recovery copy mismatch');
  }catch(e){fs.rmSync(target,{recursive:true,force:true});throw e;}
  return doc;
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}

/** Private recovery vault. Copies a verified base once; keeps exact MP4 and candidate ZIP together.
 * No active source overwrite, network upload, deletion or ACC inferred. */
function vaultDir(dir){fs.mkdirSync(dir,{recursive:true});const s=fs.lstatSync(dir);need(s.isDirectory()&&!s.isSymbolicLink(),'Unsafe candidate vault directory');return dir;}
function vaultChild(parent,name){need(/^[a-f0-9]{64}$/.test(name),'Invalid candidate vault hash');const dest=path.join(parent,name);if(fs.existsSync(dest))need(fs.lstatSync(dest).isDirectory()&&!fs.lstatSync(dest).isSymbolicLink(),'Unsafe candidate vault entry');return dest;}
export async function preservePreviewCandidate({root,store,base=null,archive,preview}){
 const vault=outside(store,[root,base]);need(![archive,preview].some(f=>path.relative(vault,resolved(f))===''),'Invalid vault path');vaultDir(vault);const bases=vaultDir(path.join(vault,'bases')),revisions=vaultDir(path.join(vault,'revisions'));
 const temp=fs.mkdtempSync(path.join(vault,'.preserve-'));
 try{
  const staged=path.join(temp,'candidate');const doc=await recoverPreviewCandidate({root,base,archive,preview,dest:staged});
  let storedBase=null,baseReused=false;
  if(doc.baseSha256){storedBase=vaultChild(bases,doc.baseSha256);baseReused=fs.existsSync(storedBase);if(!baseReused){const copy=path.join(temp,'base');fs.mkdirSync(copy);for(const row of doc.baseEntries){const to=path.join(copy,row.path);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(base,row.path),to,fs.constants.COPYFILE_EXCL);}need(same(candidateInventory(copy),doc.baseEntries),'Base copy changed');try{fs.renameSync(copy,storedBase);}catch(e){if(!fs.existsSync(storedBase))throw e;}}
   need(same(candidateInventory(storedBase),doc.baseEntries),'Stored base checksum differs');}
  const target=vaultChild(revisions,doc.revisionId),reused=fs.existsSync(target);
  if(!reused){const group=path.join(temp,'group');fs.mkdirSync(group);const az=path.join(group,'candidate.zip'),mp=path.join(group,'preview.mp4');fs.copyFileSync(archive,az,fs.constants.COPYFILE_EXCL);fs.copyFileSync(preview,mp,fs.constants.COPYFILE_EXCL);
   const verified=await recoverPreviewCandidate({root,base:storedBase,archive:az,preview:mp,dest:path.join(temp,'verified')});need(verified.revisionId===doc.revisionId,'Candidate changed during preservation');
   fs.writeFileSync(path.join(group,'recovery.json'),JSON.stringify({schemaVersion:1,revisionId:doc.revisionId,baseSha256:doc.baseSha256,archiveSha256:hash(az),previewSha256:hash(mp),project:doc.project,status:'RECOVERY_ONLY_NOT_APPLIED'},null,2)+'\n',{flag:'wx'});
   try{fs.renameSync(group,target);}catch(e){if(!fs.existsSync(target))throw e;}}
  const verified=await recoverStoredPreviewCandidate({root,store:vault,revisionId:doc.revisionId,dest:path.join(temp,'recheck')});need(verified.revisionId===doc.revisionId,'Stored candidate differs');
  return {revisionId:doc.revisionId,baseSha256:doc.baseSha256,path:target,reused,baseReused,status:'VERIFIED_RECOVERY_ONLY'};
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
export async function recoverStoredPreviewCandidate({root,store,revisionId,dest}){
 const vault=outside(store,[root]);const target=path.join(vault,'revisions',revisionId);need(/^[a-f0-9]{64}$/.test(revisionId),'Invalid candidate revision ID');for(const d of [vault,path.join(vault,'revisions'),target])need(fs.lstatSync(d).isDirectory()&&!fs.lstatSync(d).isSymbolicLink(),'Unsafe candidate vault directory');
 const metadata=path.join(target,'recovery.json'),archive=path.join(target,'candidate.zip'),preview=path.join(target,'preview.mp4');regular(metadata);regular(archive);regular(preview);const receipt=read(metadata);
 need(receipt.schemaVersion===1&&receipt.revisionId===revisionId&&receipt.status==='RECOVERY_ONLY_NOT_APPLIED'&&receipt.archiveSha256===hash(archive)&&receipt.previewSha256===hash(preview),'Stored candidate receipt mismatch');
 let base=null;if(receipt.baseSha256!==null){need(/^[a-f0-9]{64}$/.test(receipt.baseSha256),'Invalid stored base hash');need(!fs.lstatSync(path.join(vault,'bases')).isSymbolicLink(),'Linked candidate base directory');base=vaultChild(path.join(vault,'bases'),receipt.baseSha256);need(fingerprint(candidateInventory(base))===receipt.baseSha256,'Stored base checksum differs');}
 const result=await recoverPreviewCandidate({root,base,archive,preview,dest,expectedRevisionId:revisionId,expectedProject:receipt.project});need(result.revisionId===revisionId&&result.baseSha256===receipt.baseSha256&&same(result.project,receipt.project),'Stored candidate identity mismatch');return result;
}
