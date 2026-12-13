#!/usr/bin/env node
/** Verified, content-addressed editor snapshots outside Master. No automatic removal/restore. */
import fs from 'node:fs';
import {registeredProjectDirectory,projectFilePath} from './project-paths.mjs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {ROOT} from './menu-helper.mjs';
import {assertSafeFile} from './credential-security.mjs';
import {exportRoot} from './export-paths.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const relative=(root,f)=>path.relative(root,f).split(path.sep).join('/');
const need=(v,m)=>{if(!v)throw Error(m);};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const signature=rows=>hash(JSON.stringify(rows));
const canonical=rows=>rows.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
const inside=(root,f)=>{const r=path.relative(root,f);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep));};
function regular(f){const s=fs.lstatSync(f);need(s.isFile()&&!s.isSymbolicLink(),'Unsafe snapshot file: '+f);return s;}
function folder(f){const s=fs.lstatSync(f);need(s.isDirectory()&&!s.isSymbolicLink(),'Unsafe snapshot directory: '+f);return f;}
function resolved(p){let d=path.resolve(p);while(!fs.existsSync(d)){const parent=path.dirname(d);need(parent!==d,'Invalid path');d=parent;}return path.resolve(fs.realpathSync(d),path.relative(d,path.resolve(p)));}
function external(root,p){const dest=resolved(p);need(!inside(fs.realpathSync(root),dest),'Snapshot must be outside Master');return dest;}
function inventory(dir,root=dir){const out=[];if(!fs.existsSync(dir))return out;folder(dir);for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Linked snapshot/source: '+f);if(e.isDirectory())out.push(...inventory(f,root));else if(e.isFile())out.push({absolute:f,rel:relative(root,f)});else throw Error('Unsupported snapshot file: '+f);}return out;}
function describe(paths,guard=false){return canonical(paths.map(f=>{if(guard)assertSafeFile(f.absolute,f.rel);regular(f.absolute);const bytes=fs.readFileSync(f.absolute);return {path:f.rel,size:bytes.length,sha256:hash(bytes)};}));}
function safeRow(r){return r&&typeof r.path==='string'&&projectFilePath(r.path)&&r.path.split('/').every(s=>s!=='.'&&s!=='..'&&s.length&&!/[<>:"|?*\\\x00-\x1f]/.test(s)&&!/[. ]$/.test(s)&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s))&&Number.isSafeInteger(r.size)&&r.size>=0&&hex(r.sha256);}
function validateRows(rows){need(Array.isArray(rows)&&rows.length>0&&rows.every(safeRow)&&new Set(rows.map(r=>r.path.toLowerCase())).size===rows.length&&same(rows,canonical([...rows])),'Invalid snapshot entries');}
function objectFile(base,h){need(hex(h),'Invalid object hash');return path.join(base,'.objects-v3',h,'bytes');}
function verifyObject(f,row){folder(path.dirname(f));need(same(fs.readdirSync(path.dirname(f)).sort(),['bytes']),'Unexpected snapshot object files');const s=regular(f);need(s.size===row.size&&hash(fs.readFileSync(f))===row.sha256,'Snapshot object checksum mismatch: '+row.sha256);return f;}
function sourceFor(dir,doc,row){if(doc.version===3){folder(path.join(path.dirname(dir),'.objects-v3'));return objectFile(path.dirname(dir),row.sha256);}return path.join(dir,'files',row.path);}
function verifiedDoc(dir,expected){folder(dir);const meta=path.join(dir,'snapshot.json');regular(meta);const doc=read(meta);need([2,3].includes(doc.version),'Unsupported snapshot format');validateRows(doc.entries);need(doc.files===doc.entries.length&&doc.sha256===signature(doc.entries)&&(!expected||same(doc.entries,expected)),'Snapshot manifest checksum mismatch');
 if(doc.version===2){need(same(describe(inventory(path.join(dir,'files'))),doc.entries),'Legacy snapshot tree mismatch');}
 else{need(same(fs.readdirSync(dir).sort(),['snapshot.json']),'Unexpected snapshot files');const seen=new Map();for(const r of doc.entries){if(!seen.has(r.sha256)){verifyObject(sourceFor(dir,doc,r),r);seen.set(r.sha256,r.size);}else need(seen.get(r.sha256)===r.size,'Conflicting object sizes');}}
 return doc;
}
export function verifyEditorSnapshot(dir,expected){try{verifiedDoc(dir,expected);return true;}catch{return false;}}
function candidates(base){if(!fs.existsSync(base))return [];folder(base);return fs.readdirSync(base,{withFileTypes:true}).filter(x=>x.isDirectory()&&!x.name.startsWith('.')).map(x=>x.name).sort().reverse();}
function storeObject(base,source,row){const out=objectFile(base,row.sha256),target=path.dirname(out);if(fs.existsSync(target)){verifyObject(out,row);return false;}
 const stage=fs.mkdtempSync(path.join(base,'.objects-v3','.pending-'));try{const bytes=path.join(stage,'bytes');fs.copyFileSync(source,bytes,fs.constants.COPYFILE_EXCL);verifyObject(bytes,row);
  // Publish a complete, nonempty directory. A competing writer cannot replace a nonempty object directory.
  try{fs.renameSync(stage,target);}catch(e){if(!fs.existsSync(target))throw e;verifyObject(out,row);return false;}
  verifyObject(out,row);return true;
 }finally{fs.rmSync(stage,{recursive:true,force:true});}
}
function sourcePaths(root){
 const catalog=read(path.join(root,'library/catalog.json')),paths=[];
 for(const v of catalog.videos??[]){if(!v.projectDir)continue;const project=registeredProjectDirectory(root,v),boundary=path.join(root,'projects')+path.sep;need(project.startsWith(boundary)&&fs.realpathSync(project).startsWith(fs.realpathSync(path.join(root,'projects'))+path.sep)&&!fs.lstatSync(project).isSymbolicLink(),'Unsafe project path: '+v.projectDir);
  const mf=path.join(project,'motiongraphic-video.json');paths.push({absolute:mf,rel:relative(root,mf)});
  // Include root production decisions/locks and documentation, not only src/ and production/.
  for(const e of fs.readdirSync(project,{withFileTypes:true})){if(e.name==='motiongraphic-video.json'||!/\.(json|md|txt)$/i.test(e.name))continue;need(e.isFile()&&!e.isSymbolicLink(),'Unsafe root project metadata: '+e.name);const f=path.join(project,e.name);paths.push({absolute:f,rel:relative(root,f)});}
  for(const d of ['src','production'])paths.push(...inventory(path.join(project,d),root));
 }
 return paths;
}
export function snapshotEditorSource({root=ROOT,base=path.join(exportRoot(),'EditorSnapshots'),notify=console.log}={}){
 root=path.resolve(root);base=external(root,base);const paths=sourcePaths(root);
 if(!paths.length){notify('[EDIT BACKUP] Master tanpa project; tidak perlu snapshot.');return {status:'EMPTY'};}
 const entries=describe(paths,true),sha256=signature(entries);validateRows(entries);
 fs.mkdirSync(base,{recursive:true});folder(base);
 for(const name of candidates(base)){if(!name.endsWith('-'+sha256))continue;const dest=path.join(base,name);if(verifyEditorSnapshot(dest,entries)){need(same(describe(sourcePaths(root),true),entries),'Source changed during snapshot verification');notify('[EDIT BACKUP] Source identik; snapshot terverifikasi, tidak digandakan.');return {status:'REUSED',dest,newObjectBytes:0};}}
 const objects=path.join(base,'.objects-v3');fs.mkdirSync(objects,{recursive:true});folder(objects);
 const tag=new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,8)+'-'+sha256,dest=path.join(base,tag),tmp=path.join(base,'.pending-'+tag);
 const lookup=new Map(paths.map(f=>[f.rel,f.absolute]));let newObjectBytes=0,newObjects=0;
 try{fs.mkdirSync(tmp);for(const row of entries){if(storeObject(base,lookup.get(row.path),row)){newObjectBytes+=row.size;newObjects++;}}
  fs.writeFileSync(path.join(tmp,'snapshot.json'),JSON.stringify({version:3,createdAt:new Date().toISOString(),sha256,files:entries.length,entries,note:'Source editing snapshot; shared verified objects; not a full asset backup; manual recovery only.',sourceRoot:root},null,2)+'\n',{flag:'wx'});
  need(verifyEditorSnapshot(tmp,entries)&&same(describe(sourcePaths(root),true),entries),'Source changed or snapshot verification failed');
  fs.renameSync(tmp,dest);notify(`[EDIT BACKUP] ${entries.length} file source terverifikasi; ${newObjects} object baru (${(newObjectBytes/1048576).toFixed(2)} MiB); seluruh riwayat dipertahankan.`);return {status:'CREATED',dest,newObjects,newObjectBytes};
 }catch(e){fs.rmSync(tmp,{recursive:true,force:true});throw e;}
}
/** Read-only inventory. Older entries are review candidates, never authorized for deletion. */
export function editorSnapshotOverview(base){const verified=[],invalid=[];let logicalV3Bytes=0;const referenced=new Map();
 for(const name of candidates(base)){const dir=path.join(base,name);try{const doc=verifiedDoc(dir);verified.push({name,version:doc.version,createdAt:doc.createdAt,files:doc.files});if(doc.version===3)for(const r of doc.entries){logicalV3Bytes+=r.size;referenced.set(r.sha256,r.size);}}catch(e){invalid.push({name,reason:e.message});}}
 const uniqueReferencedBytes=[...referenced.values()].reduce((a,b)=>a+b,0);
 const dated=verified.filter(r=>Number.isFinite(Date.parse(r.createdAt))).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)||b.name.localeCompare(a.name));
 const newest=dated.slice(0,3).map(r=>r.name),older=dated.slice(3).map(r=>r.name);
 return {verified,invalid,logicalV3Bytes,uniqueReferencedBytes,savedPayloadBytes:logicalV3Bytes-uniqueReferencedBytes,recentReview:newest,olderReview:older,undatedRetained:verified.length-dated.length,policy:'ALL RETAINED; older snapshots are not deletion candidates without separate milestone/dependency review. Payload only; excludes manifests, legacy and unreferenced objects.'};
}
/** Materialize a verified snapshot to a NEW external folder; never write into Master or the object store. */
export function recoverEditorSnapshot({root=ROOT,base=path.join(exportRoot(),'EditorSnapshots'),name,dest}){
 base=external(root,base);need(typeof name==='string'&&candidates(base).includes(name),'Unknown snapshot');const dir=path.join(base,name),doc=verifiedDoc(dir);
 need(typeof dest==='string'&&dest.trim(),'Recovery destination required');const target=external(root,dest);need(!inside(base,target)&&!inside(target,base)&&!fs.existsSync(target),'Recovery requires a new folder outside snapshot store');
 fs.mkdirSync(path.dirname(target),{recursive:true});const stage=fs.mkdtempSync(path.join(path.dirname(target),'.editor-recovery-'));
 try{for(const r of doc.entries){const f=sourceFor(dir,doc,r);assertSafeFile(f,r.path);const out=path.join(stage,r.path);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(f,out,fs.constants.COPYFILE_EXCL);}
  need(same(describe(inventory(stage),true),doc.entries)&&verifyEditorSnapshot(dir,doc.entries),'Recovery verification failed');need(!fs.existsSync(target),'Recovery destination already exists');fs.renameSync(stage,target);return {dest:target,files:doc.files,sha256:doc.sha256};
 }finally{fs.rmSync(stage,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{if(process.env.MOTION_STUDIO_AUTO_BACKUP==='0')console.log('[EDIT BACKUP] Dilewati sesuai MOTION_STUDIO_AUTO_BACKUP=0');else snapshotEditorSource();}catch(e){console.error('[EDIT BACKUP] '+e.message);process.exitCode=1;}}
