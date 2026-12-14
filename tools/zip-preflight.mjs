/** ZIP32 central/local agreement and bounded extraction for cloud staging. */
import fs from 'node:fs';
import path from 'node:path';
import {createInflateRaw} from 'node:zlib';
import {pipeline} from 'node:stream/promises';
import {Transform,Readable} from 'node:stream';
import {execFileSync} from 'node:child_process';
const assert=(v,msg)=>{if(!v)throw Error(msg)};
export function inspectZip(file,{maxEntries=8000,maxBytes=1024**3}={}){
 const fd=fs.openSync(file,'r');
 try{
  const size=fs.fstatSync(fd).size;
  assert(size>22,'ZIP terlalu pendek');
  const tailBytes=Math.min(65557,size),tail=Buffer.alloc(tailBytes);
  fs.readSync(fd,tail,0,tailBytes,size-tailBytes);
  let end=-1;
  for(let i=tailBytes-22;i>=0;i--)if(tail.readUInt32LE(i)===0x06054b50&&i+22+tail.readUInt16LE(i+20)===tailBytes){end=i;break}
  assert(end>=0,'ZIP tidak lengkap (EOCD tidak ditemukan)');
  const count=tail.readUInt16LE(end+10),sizeCD=tail.readUInt32LE(end+12),offset=tail.readUInt32LE(end+16);
  assert(tail.readUInt16LE(end+4)===0&&tail.readUInt16LE(end+6)===0&&tail.readUInt16LE(end+8)===count,'Multi-disk ZIP unsupported');
  assert(count>0&&count<=maxEntries,'Jumlah entri ZIP tidak aman');
  assert(sizeCD!==0xffffffff&&offset!==0xffffffff,'ZIP64 tidak didukung oleh importer ini');
  assert(offset+sizeCD===size-tailBytes+end&&sizeCD<=16*1024*1024,'Central directory ZIP tidak wajar');
  const data=Buffer.alloc(sizeCD);assert(fs.readSync(fd,data,0,sizeCD,offset)===sizeCD,'Central directory truncated');
  let p=0,bytes=0;const kinds=new Map(),paths=[],records=[];
  for(let i=0;i<count;i++){
   assert(p+46<=data.length&&data.readUInt32LE(p)===0x02014b50,'Central directory rusak');
   const flags=data.readUInt16LE(p+8),method=data.readUInt16LE(p+10),crc=data.readUInt32LE(p+16),compressed=data.readUInt32LE(p+20),localOffset=data.readUInt32LE(p+42);
   const uncomp=data.readUInt32LE(p+24),nameLen=data.readUInt16LE(p+28),extraLen=data.readUInt16LE(p+30),commentLen=data.readUInt16LE(p+32);
   const madeBy=data.readUInt16LE(p+4),external=data.readUInt32LE(p+38);
   assert(p+46+nameLen+extraLen+commentLen<=data.length,'Nama entri ZIP terpotong');
   const raw=data.subarray(p+46,p+46+nameLen),name=raw.toString('utf8'),isDirectory=name.endsWith('/');
   assert(!(flags&1),'ZIP terenkripsi tidak didukung');
   assert(!(flags&~0x080e),'ZIP flags unsupported');
   assert(method===0||method===8,'Metode ZIP tidak didukung');
   assert(name&&name.length<1024&&Buffer.from(name,'utf8').equals(raw)&&!name.includes('\\')&&!name.startsWith('/')&&!/^\w:/.test(name)&&!name.includes('\0'),'Path ZIP tidak aman: '+name);
   assert(name.split('/').every((seg,j,all)=>seg&&seg!=='.'&&seg!=='..'||seg===''&&j===all.length-1&&isDirectory),'Path ZIP traversal: '+name);
   assert(name.replace(/\/$/,'').split('/').every(seg=>!/[<>:"|?*\x00-\x1f]/.test(seg)&&!/[. ]$/.test(seg)&&!/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(seg)),'Unsafe Windows path in ZIP');
   const type=(external>>>16)&0xF000;
   assert(!(madeBy>>8===3&&type===0xA000),'Symlink ZIP ditolak: '+name);
   assert(!(madeBy>>8===3&&type!==0&&type!==0x8000&&type!==0x4000),'Special file ZIP ditolak: '+name);
   assert(!isDirectory||uncomp===0,'Directory contains file data');
   const canon=name.replace(/\/$/,'').toLowerCase();
   assert(!kinds.has(canon),'Nama file ZIP duplikat/case collision: '+name);kinds.set(canon,isDirectory);
   const local=Buffer.alloc(30);assert(localOffset+30<=offset&&fs.readSync(fd,local,0,30,localOffset)===30&&local.readUInt32LE(0)===0x04034b50,'Local ZIP header invalid');
   assert(local.readUInt16LE(6)===flags&&local.readUInt16LE(8)===method,'Local/central ZIP flags or method mismatch');
   const ln=local.readUInt16LE(26),le=local.readUInt16LE(28),start=localOffset+30+ln+le;
   assert(ln===nameLen&&start+compressed<=offset,'Local ZIP range invalid');
   const localName=Buffer.alloc(ln);assert(fs.readSync(fd,localName,0,ln,localOffset+30)===ln&&localName.equals(raw),'Local/central ZIP name mismatch');
   if(!(flags&8))assert(local.readUInt32LE(14)===crc&&local.readUInt32LE(18)===compressed&&local.readUInt32LE(22)===uncomp,'Local/central ZIP size or CRC mismatch');
   assert(method!==0||compressed===uncomp,'Stored ZIP size mismatch');
   records.push({name,isDirectory,method,crc,compressed,uncomp,start,localOffset});
   bytes+=uncomp;assert(bytes<=maxBytes,'Total uncompressed >1 GiB');
   paths.push(name);p+=46+nameLen+extraLen+commentLen;
  }
  assert(p===data.length,'Central directory memiliki data tambahan');
  for(const k of kinds.keys()){const parts=k.split('/');for(let i=1;i<parts.length;i++)assert(kinds.get(parts.slice(0,i).join('/'))!==false,'ZIP file/directory collision');}
  const ordered=[...records].sort((a,b)=>a.localOffset-b.localOffset);for(let i=1;i<ordered.length;i++)assert(ordered[i-1].start+ordered[i-1].compressed<=ordered[i].localOffset,'Overlapping ZIP entries');
  return {paths,count,bytes,records};
 }finally{fs.closeSync(fd)}
}
const CRC=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
/** Bounded extraction into a fresh directory. Never interprets ZIP attributes as links or permissions. */
export async function extractVerifiedZip(file,dest,{allowed=()=>true}={}){
 const info=inspectZip(file);const disk=fs.statfsSync(path.dirname(dest),{bigint:true});assert(disk.bavail*disk.bsize>=BigInt(info.bytes),'Insufficient local disk for verified extraction');
 for(const e of info.records)assert(allowed(e.name.replace(/\/$/,'').split('/')),'Unexpected archive path: '+e.name);
 fs.mkdirSync(dest);
 for(const e of info.records){const target=path.join(dest,...e.name.replace(/\/$/,'').split('/'));if(e.isDirectory){fs.mkdirSync(target,{recursive:true});continue;}fs.mkdirSync(path.dirname(target),{recursive:true});let count=0,crc=0xffffffff;
  const meter=new Transform({transform(b,_enc,done){count+=b.length;if(count>e.uncomp){done(Error('ZIP expanded beyond declared bytes'));return;}for(const v of b)crc=CRC[(crc^v)&255]^(crc>>>8);done(null,b);}});
  const src=e.compressed?fs.createReadStream(file,{start:e.start,end:e.start+e.compressed-1}):Readable.from([]);const out=fs.createWriteStream(target,{flags:'wx'});const stages=e.method===8?[src,createInflateRaw(),meter,out]:[src,meter,out];await pipeline(...stages);assert(count===e.uncomp&&((crc^0xffffffff)>>>0)===e.crc,'ZIP extracted size/CRC mismatch');
 }
 return info;
}

/** Synchronous importer adapter: same bounded streaming extractor in the current Node runtime.
 * No shell, PowerShell modules, external unzip, alternate parser or extra dependency.
 * Caller owns a fresh scratch parent and removes it on any failure.
 */
export function extractVerifiedZipSync(file,dest){
 const input=path.resolve(file),target=path.resolve(dest);
 const code=`import {extractVerifiedZip} from ${JSON.stringify(import.meta.url)}; await extractVerifiedZip(process.argv[1],process.argv[2]);`;
 execFileSync(process.execPath,['--input-type=module','--eval',code,'--',input,target],{timeout:180000,windowsHide:true,stdio:['ignore','pipe','pipe']});
}
