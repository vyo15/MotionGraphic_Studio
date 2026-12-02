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
