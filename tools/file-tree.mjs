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
export function assetTreesMatch(origin,mirror){
 const inventory=dir=>{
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
 };
 const a=inventory(origin)??new Map(),b=inventory(mirror);
 if(!b||a.size!==b.size)return false;
 const left=Buffer.allocUnsafe(256*1024),right=Buffer.allocUnsafe(left.length);
 for(const [name,from] of a){
  const to=b.get(name);
  if(!to||fs.statSync(from).size!==fs.statSync(to).size)return false;
  let f,g;
  try{
   f=fs.openSync(from,'r');g=fs.openSync(to,'r');
   while(true){
    const n=fs.readSync(f,left,0,left.length,null),m=fs.readSync(g,right,0,right.length,null);
    if(n!==m||!left.subarray(0,n).equals(right.subarray(0,m)))return false;
    if(n===0)break;
   }
  }finally{if(f!==undefined)fs.closeSync(f);if(g!==undefined)fs.closeSync(g);}
 }
 return true;
}
