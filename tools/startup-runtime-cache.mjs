/** Editing-only performance hints. Not a security boundary or production QA receipt.
 * Metadata identity includes ctime, mtime, birth, inode, device and size; source bytes
 * and real render/ASR integrity still use the original strict validators. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
export const sha256=value=>createHash('sha256').update(value).digest('hex');
export const EDITING_CACHE_AGE=7*24*60*60*1000;
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function fileIdentity(file){
 const s=fs.lstatSync(file,{bigint:true});
 if(!s.isFile()||s.isSymbolicLink())throw Error('Not a regular cache input: '+file);
 if(!s.ino||!s.ctimeNs||!s.mtimeNs)return null;
 return [s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs,s.birthtimeNs,s.mode].map(String).join(':');
}
export function runtimeHashMemo(previous={},hashFile){
 const entries=Object.create(null);let hits=0,misses=0;
 previous=previous&&typeof previous==='object'?previous:{};
 return {entries,stats:()=>({hits,misses}),hash(file){
  const identity=fileIdentity(file),old=previous[file];
  if(identity&&old?.identity===identity&&digest(old.sha256)){hits++;entries[file]=old;return old.sha256;}
  const sha=hashFile(file);misses++;
  if(identity!==fileIdentity(file))throw Error('Runtime file changed while hashing: '+file);
  if(identity)entries[file]={identity,sha256:sha};return sha;
 }};
}
export function readHint(file,{maxBytes=64*1024*1024,now=Date.now(),maxAge=EDITING_CACHE_AGE}={}){
 try{const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink()||s.size>maxBytes)return null;
 const r=JSON.parse(fs.readFileSync(file,'utf8'));if(r.version!==1||!Number.isSafeInteger(r.at)||r.at>now||now-r.at>=maxAge||r.sha256!==sha256(JSON.stringify(r.data)))return null;return r;
 }catch{return null;}
}
export function writeHint(file,data,at=Date.now()){
 const dir=path.dirname(file);fs.mkdirSync(dir,{recursive:true});if(fs.lstatSync(dir).isSymbolicLink())throw Error('Linked hint store');
 const temp=file+'.new-'+randomUUID();try{fs.writeFileSync(temp,JSON.stringify({version:1,at,sha256:sha256(JSON.stringify(data)),data})+'\n',{flag:'wx'});fs.renameSync(temp,file);}finally{fs.rmSync(temp,{force:true});}
}
// Metadata for a narrowly scoped provisioned tree; never follow links. An uncertain
// identity falls back to real provisioning rather than treating missing files as ready.
export function treeIdentity(paths){
 const rows=[];function walk(file){const s=fs.lstatSync(file);if(s.isSymbolicLink())throw Error('Linked readiness input');if(s.isDirectory()){rows.push([file,'dir']);for(const n of fs.readdirSync(file).sort())walk(path.join(file,n));}else{const id=fileIdentity(file);if(!id)throw Error('Unstable file identity');rows.push([file,id]);}}
 for(const file of paths)walk(file);return sha256(JSON.stringify(rows));
}
export async function provisionWithHint({file,signature,action,notify=()=>{},now=Date.now}){
 let before;try{const dir=path.dirname(file);fs.mkdirSync(dir,{recursive:true});if(fs.lstatSync(dir).isSymbolicLink())throw Error('Linked hint store');}catch(e){notify('Hint disabled: '+e.message);await action();return {reused:false};}
 try{before=signature();}catch{}
 const old=readHint(file,{now:now()});if(before&&old?.data?.signature===before){notify('REUSED (editing provisioning; not functional verification)');return {reused:true,signature:before};}
 // Invalidate before calling a mutating/repairing action. Never publish on failure.
 try{fs.rmSync(file,{force:true});}catch(e){throw Error('Hint invalidation failed: '+e.message);}
 await action();
 let after;try{after=signature();writeHint(file,{signature:after},now());}catch(e){notify('Hint not saved: '+e.message);}
 return {reused:false,signature:after??null};
}
