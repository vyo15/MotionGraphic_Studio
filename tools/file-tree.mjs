/** Regular-file enumeration shared by source audit, staged legacy import and mirror sync. */
import fs from 'node:fs';
import path from 'node:path';
export function listRegularFiles(dir,{symlinks='skip'}={}){
 if(!['skip','reject'].includes(symlinks))throw Error('Invalid symlink policy');
 if(!fs.existsSync(dir))return [];
 return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const file=path.join(dir,entry.name);
  if(entry.isSymbolicLink()){
   if(symlinks==='reject')throw Error('Symlink tidak diizinkan: '+file);
   return [];
  }
  return entry.isDirectory()?listRegularFiles(file,{symlinks}):entry.isFile()?[file]:[];
 });
}

/** Generated asset mirror reuse: exact byte equality, not timestamp/size alone.
 * No files are written; a missing or different tree requires staged sync.
 * Reject linked/non-regular entries on both sides before comparing.
 */
export function assetInventory(dir){
 let root;try{root=fs.lstatSync(dir);}catch(e){if(e.code==='ENOENT')return null;throw e;}
 if(root.isSymbolicLink()||!root.isDirectory())throw Error('Asset tree bukan direktori regular: '+dir);
 const files=new Map();
 const walk=folder=>{for(const e of fs.readdirSync(folder,{withFileTypes:true})){
  const file=path.join(folder,e.name);
  if(e.isSymbolicLink())throw Error('Symlink tidak diizinkan: '+file);
  if(e.isDirectory())walk(file);
  else if(e.isFile())files.set(path.relative(dir,file),file);
  else throw Error('Asset bukan regular file: '+file);
 }};
 walk(dir);return files;
}
export function regularFilesMatch(from,to,buffers=null){
 if(!to||fs.statSync(from).size!==fs.statSync(to).size)return false;
 const [left,right]=buffers??[Buffer.allocUnsafe(256*1024),Buffer.allocUnsafe(256*1024)];
 let f,g;
 try{
  f=fs.openSync(from,'r');g=fs.openSync(to,'r');
  while(true){
   const n=fs.readSync(f,left,0,left.length,null),m=fs.readSync(g,right,0,right.length,null);
   if(n!==m||!left.subarray(0,n).equals(right.subarray(0,m)))return false;
   if(n===0)return true;
  }
 }finally{if(f!==undefined)fs.closeSync(f);if(g!==undefined)fs.closeSync(g);}
}
export function assetTreesMatch(origin,mirror){
 const a=assetInventory(origin)??new Map(),b=assetInventory(mirror);
 const buffers=[Buffer.allocUnsafe(256*1024),Buffer.allocUnsafe(256*1024)];
 return Boolean(b&&a.size===b.size&&[...a].every(([name,from])=>regularFilesMatch(from,b.get(name),buffers)));
}
/** Stage only changed bytes; reuse verified GENERATED mirror files, never link source.
 * Old and staged mirrors are immutable while the workspace lease is held.
 * On filesystems without hardlinks, copy fallback preserves correctness.
 */
export function stageAssetTree(origin,mirror,stage){
 const a=assetInventory(origin)??new Map(),b=assetInventory(mirror)??new Map();
 const buffers=[Buffer.allocUnsafe(256*1024),Buffer.allocUnsafe(256*1024)];
 const same=new Set([...a].filter(([name,from])=>regularFilesMatch(from,b.get(name),buffers)).map(([name])=>name));
 if(fs.existsSync(mirror)&&a.size===b.size&&same.size===a.size)return {changed:false,reused:same.size,copied:0};
 let reused=0,copied=0;
 fs.mkdirSync(stage,{recursive:false});
 try{
 for(const [name,from] of a){
  const target=path.join(stage,name);fs.mkdirSync(path.dirname(target),{recursive:true});
  if(same.has(name)){
   try{const srcStat=fs.statSync(from),oldStat=fs.statSync(b.get(name));
    // Never propagate an externally-created link back to authored source.
    if(srcStat.dev===oldStat.dev&&srcStat.ino===oldStat.ino)throw Object.assign(Error('Source alias'),{code:'EINVAL'});
    fs.linkSync(b.get(name),target);reused++;continue;}
   catch(e){if(!['EPERM','EACCES','ENOTSUP','EOPNOTSUPP','EXDEV','EMLINK','ENOSYS','EINVAL'].includes(e.code))throw e;}
  }
  fs.copyFileSync(from,target,fs.constants.COPYFILE_EXCL);copied++;
 }
 if(!assetTreesMatch(origin,stage))throw Error('Asset source berubah selama staging; sync dibatalkan: '+origin);
 return {changed:true,reused,copied};
 }catch(e){fs.rmSync(stage,{recursive:true,force:true});throw e;}
}
