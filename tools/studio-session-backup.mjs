#!/usr/bin/env node
/** Verified source snapshot outside Master; never auto-restore or delete history. */
import fs from 'node:fs';
import {registeredProjectDirectory} from './project-paths.mjs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {ROOT} from './menu-helper.mjs';
import {assertSafeFile} from './credential-security.mjs';
import {exportRoot} from './export-paths.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const relative=(root,f)=>path.relative(root,f).split(path.sep).join('/');
function inventory(dir,root=dir){const out=[];if(!fs.existsSync(dir))return out;const st=fs.lstatSync(dir);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Unsafe snapshot directory: '+dir);for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Linked snapshot/source: '+f);if(e.isDirectory())out.push(...inventory(f,root));else if(e.isFile())out.push({absolute:f,rel:relative(root,f)});else throw Error('Unsupported snapshot file: '+f);}return out;}
const canonical=rows=>rows.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
function describe(paths,guard=false){return canonical(paths.map(f=>{if(guard)assertSafeFile(f.absolute,f.rel);const st=fs.lstatSync(f.absolute);if(!st.isFile()||st.isSymbolicLink())throw Error('Unsafe source: '+f.rel);const bytes=fs.readFileSync(f.absolute);return {path:f.rel,size:bytes.length,sha256:hash(bytes)};}));}
const signature=rows=>hash(JSON.stringify(rows));
export function verifyEditorSnapshot(dir,expected){try{const st=fs.lstatSync(dir),meta=fs.lstatSync(path.join(dir,'snapshot.json'));if(!st.isDirectory()||st.isSymbolicLink()||!meta.isFile()||meta.isSymbolicLink())return false;const doc=JSON.parse(fs.readFileSync(path.join(dir,'snapshot.json'),'utf8'));if(doc.version!==2||doc.sha256!==signature(expected)||doc.files!==expected.length||JSON.stringify(doc.entries)!==JSON.stringify(expected))return false;const actual=describe(inventory(path.join(dir,'files')));return JSON.stringify(actual)===JSON.stringify(expected);}catch{return false;}}
export function snapshotEditorSource({root=ROOT,base=path.join(exportRoot(),'EditorSnapshots'),notify=console.log}={}){
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'),'utf8')),paths=[];
 for(const v of catalog.videos??[]){if(!v.projectDir)continue;const project=registeredProjectDirectory(root,v),boundary=path.join(root,'projects')+path.sep;if(!project.startsWith(boundary)||!fs.realpathSync(project).startsWith(fs.realpathSync(path.join(root,'projects'))+path.sep)||fs.lstatSync(project).isSymbolicLink())throw Error('Unsafe project path: '+v.projectDir);const mf=path.join(project,'motiongraphic-video.json');paths.push({absolute:mf,rel:relative(root,mf)});for(const d of ['src','production'])paths.push(...inventory(path.join(project,d),root));}
 if(!paths.length){notify('[EDIT BACKUP] Master tanpa project; tidak perlu snapshot.');return {status:'EMPTY'};}
 const entries=describe(paths,true),sha256=signature(entries);if(new Set(entries.map(e=>e.path.toLowerCase())).size!==entries.length)throw Error('Duplicate snapshot paths');
 fs.mkdirSync(base,{recursive:true});if(fs.lstatSync(base).isSymbolicLink())throw Error('Linked snapshot store');
 const candidates=fs.readdirSync(base,{withFileTypes:true}).filter(x=>x.isDirectory()&&!x.name.startsWith('.')).sort((a,b)=>Number(b.name.endsWith('-'+sha256))-Number(a.name.endsWith('-'+sha256))||b.name.localeCompare(a.name));
 for(const d of candidates){const dest=path.join(base,d.name);if(verifyEditorSnapshot(dest,entries)){notify('[EDIT BACKUP] Source identik; snapshot bytes terverifikasi, tidak digandakan.');return {status:'REUSED',dest};}}
 const tag=new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,8)+'-'+sha256,dest=path.join(base,tag),tmp=path.join(base,'.pending-'+tag);
 try{fs.mkdirSync(tmp);for(const f of paths){const out=path.join(tmp,'files',f.rel);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(f.absolute,out,fs.constants.COPYFILE_EXCL);}
  fs.writeFileSync(path.join(tmp,'snapshot.json'),JSON.stringify({version:2,createdAt:new Date().toISOString(),sha256,files:entries.length,entries,note:'Source editing snapshot; recovery manual only.',sourceRoot:root},null,2)+'\n',{flag:'wx'});
  if(!verifyEditorSnapshot(tmp,entries)||JSON.stringify(describe(paths,true))!==JSON.stringify(entries))throw Error('Source changed or snapshot verification failed');
  fs.renameSync(tmp,dest);notify(`[EDIT BACKUP] ${entries.length} file source terverifikasi; seluruh snapshot lama dipertahankan.`);return {status:'CREATED',dest};
 }catch(e){fs.rmSync(tmp,{recursive:true,force:true});throw e;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{if(process.env.MOTION_STUDIO_AUTO_BACKUP==='0')console.log('[EDIT BACKUP] Dilewati sesuai MOTION_STUDIO_AUTO_BACKUP=0');else snapshotEditorSource();}catch(e){console.error('[EDIT BACKUP] '+e.message);process.exitCode=1;}}
