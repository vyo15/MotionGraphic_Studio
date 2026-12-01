/** Optional Drive transport for the existing external project-storage format. No npm dependency. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {createHash,randomBytes} from 'node:crypto';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {ROOT} from './menu-helper.mjs';
import {ensureExportDirs} from './export-paths.mjs';
import {verifyArchive,verifyEngineSnapshot,restoreArchive} from './project-storage.mjs';
import {collectEntries,createZip} from './zip-core.mjs';
import {inspectZip} from './zip-preflight.mjs';
import {enterWorkspace} from './production-lock.mjs';

const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const idOk=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,200}$/.test(s);
const nameOk=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{1,48}-\d{8}-\d{6}-[a-f0-9]{8}$/.test(s);
const inside=(a,b)=>{const r=path.relative(a,b);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))};
const API='https://www.googleapis.com/drive/v3';
const UPLOAD='https://www.googleapis.com/upload/drive/v3/files';
const TOKEN='https://oauth2.googleapis.com/token';
const SCOPE='https://www.googleapis.com/auth/drive.file';
const FIELDS='id,name,size,sha256Checksum,mimeType,appProperties,parents,trashed';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const confDir=()=>path.join(os.homedir(),'.motiongraphic-studio-drive');
function configFile(create=false){const d=confDir();need(!inside(ROOT,d),'Drive credentials must be outside Master');if(create)fs.mkdirSync(d,{recursive:true,mode:0o700});if(fs.existsSync(d))need(!inside(fs.realpathSync(ROOT),fs.realpathSync(d))&&fs.lstatSync(d).isDirectory()&&!fs.lstatSync(d).isSymbolicLink(),'Unsafe credentials directory');return path.join(d,'connection.json');}
function config(){const f=configFile();if(!fs.existsSync(f))return null;need(fs.lstatSync(f).isFile()&&!fs.lstatSync(f).isSymbolicLink(),'Unsafe Drive configuration');return read(f);}
function save(c){const f=configFile(true),tmp=f+'.'+randomBytes(8).toString('hex');try{fs.writeFileSync(tmp,JSON.stringify(c,null,2)+'\n',{mode:0o600,flag:'wx'});fs.renameSync(tmp,f);}finally{fs.rmSync(tmp,{force:true});}}
export function driveMode(){return config()?.enabled===true;}
export function setDriveMode(enabled){const c=config();need(c?.refresh_token&&idOk(c.folderId),'Connect Google Drive first');save({...c,enabled:!!enabled});}
function checkedStore(store){const s=fs.realpathSync(store);need(!inside(fs.realpathSync(ROOT),s),'Cloud cache must be outside Master');return s;}
async function sha(file){const h=createHash('sha256');for await(const b of fs.createReadStream(file))h.update(b);return h.digest('hex');}
async function token(body,fetcher=fetch){const r=await fetcher(TOKEN,{method:'POST',body:new URLSearchParams(body),signal:AbortSignal.timeout(30000),redirect:'error'});need(r.ok,'Google OAuth failed (HTTP '+r.status+'); reconnect in menu');return r.json();}
async function login(clientPath){
 const old=config();need(!old?.refresh_token,'Already connected; disable mode before explicit reconnect (use reconnect option)');
 return authorize(clientPath);
}
async function authorize(clientPath){
 const client=fs.realpathSync(clientPath);need(!inside(fs.realpathSync(ROOT),client),'Move OAuth client JSON outside Master first');const c=read(client).installed;need(c?.client_id&&c?.client_secret,'Use OAuth Desktop app JSON, not Web or service account');return authorizeDesktopClient(c);
}
export async function authorizeDesktopClient(c){
 need(c?.client_id&&c?.client_secret,'Use OAuth Desktop app JSON, not Web or service account');
 const state=randomBytes(32).toString('hex'),verifier=randomBytes(48).toString('base64url');
 let resolveCode,rejectCode;const code=new Promise((resolve,reject)=>{resolveCode=resolve;rejectCode=reject});
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname!=='/oauth2callback'||u.searchParams.get('state')!==state){res.writeHead(400).end('Invalid callback');return;}const value=u.searchParams.get('code');res.writeHead(value?200:400,{'Content-Type':'text/plain; charset=utf-8'}).end(value?'MotionGraphic Studio: authorization received. Return to terminal.':'Authorization denied.');if(value)resolveCode(value);else rejectCode(Error('Google authorization denied'));});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const redirect_uri=`http://127.0.0.1:${server.address().port}/oauth2callback`;
 const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');url.search=new URLSearchParams({client_id:c.client_id,redirect_uri,response_type:'code',scope:SCOPE,access_type:'offline',prompt:'consent',state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'});
 console.log('Buka URL berikut di browser PC (jangan bagikan URL/token):\n'+url.href);
 const timer=setTimeout(()=>rejectCode(Error('Google authorization timeout')),180000);
 try{const result=await token({client_id:c.client_id,client_secret:c.client_secret,code:await code,code_verifier:verifier,redirect_uri,grant_type:'authorization_code'});need(result.refresh_token,'Google did not return refresh token');const conn={client_id:c.client_id,client_secret:c.client_secret,refresh_token:result.refresh_token,enabled:false};const drive=new DriveClient(result.access_token);const folders=await drive.list("trashed = false and mimeType = 'application/vnd.google-apps.folder' and appProperties has { key='mgRole' and value='archiveRootV1' }");need(folders.length<=1,'Multiple archive folders; resolve in Drive before reconnect');const folder=folders[0]??await drive.json('/files?fields=id',{method:'POST',body:JSON.stringify({name:'MotionGraphic Studio Archive',mimeType:'application/vnd.google-apps.folder',appProperties:{mgRole:'archiveRootV1'}})});need(idOk(folder.id),'Invalid folder ID');save({...conn,folderId:folder.id});console.log('[DRIVE] Connected. Cloud mode remains OFF until enabled.');}finally{clearTimeout(timer);server.close();server.closeAllConnections?.();}
}
export class DriveClient{
 constructor(access,fetcher=fetch){this.access=access;this.fetcher=fetcher;}
 async request(url,options={}){const u=new URL(url);need(u.protocol==='https:'&&u.hostname==='www.googleapis.com','Invalid Drive endpoint');return this.fetcher(url,{...options,headers:{Authorization:'Bearer '+this.access,...options.headers},signal:AbortSignal.timeout(120000),redirect:'manual'});}
 async json(rel,options={}){const r=await this.request(API+rel,{...options,headers:{'Content-Type':'application/json',...options.headers}});need(r.ok,'Drive API HTTP '+r.status);return r.json();}
 async list(q){let pageToken,all=[];do{const p=new URLSearchParams({q,fields:'nextPageToken,files('+FIELDS+')',pageSize:'1000',spaces:'drive'});if(pageToken)p.set('pageToken',pageToken);const r=await this.json('/files?'+p);all.push(...(r.files??[]));pageToken=r.nextPageToken;}while(pageToken);return all;}
 async get(id){need(idOk(id),'Invalid Drive file ID');return this.json('/files/'+id+'?fields='+encodeURIComponent(FIELDS));}
 async upload(file,meta){
  const total=fs.statSync(file).size;need(total>0&&total<1024**3,'Cloud ZIP must be <1 GiB');const start=await this.request(UPLOAD+'?uploadType=resumable&fields='+encodeURIComponent(FIELDS),{method:'POST',headers:{'Content-Type':'application/json','X-Upload-Content-Type':'application/zip','X-Upload-Content-Length':String(total)},body:JSON.stringify(meta)});need(start.ok,'Drive upload init HTTP '+start.status);const session=start.headers.get('location');need(session,'Drive upload session missing');
  const fd=fs.openSync(file,'r');let offset=0,failures=0;
  const progress=r=>{if(r.status===308){const range=r.headers.get('range');need(!range||/^bytes=0-\d+$/.test(range),'Invalid resumable range');const n=range?Number(range.split('-')[1])+1:0;need(n>=0&&n<total,'Invalid resumable offset');return n;}return null;};
  try{let probe=false;while(offset<total){let r;try{
   if(probe)r=await this.request(session,{method:'PUT',headers:{'Content-Length':'0','Content-Range':`bytes */${total}`},body:Buffer.alloc(0)});
   else{const n=Math.min(8*1024**2,total-offset),b=Buffer.alloc(n);need(fs.readSync(fd,b,0,n,offset)===n,'ZIP changed during upload');r=await this.request(session,{method:'PUT',headers:{'Content-Type':'application/zip','Content-Length':String(n),'Content-Range':`bytes ${offset}-${offset+n-1}/${total}`},body:b});}
   }catch{r=null;}
   if(!r||r.status===429||r.status>=500){need(++failures<=4,'Drive upload interrupted; retry from menu (local archive retained)');probe=true;await sleep(500*failures);continue;}
   if(r.ok)return r.json();const next=progress(r);need(next!==null,'Drive upload HTTP '+r.status);if(next<=offset)need(++failures<=4,'Drive upload stalled');else failures=0;offset=next;probe=false;console.log(`[DRIVE] ${Math.floor(offset/total*100)}%`);
  }}finally{fs.closeSync(fd);}throw Error('Drive did not return final upload metadata');
 }
 async download(row,file){need(idOk(row.id)&&hex(row.sha256Checksum)&&Number(row.size)>0&&Number(row.size)<1024**3,'Drive checksum/size missing or unsupported');const r=await this.request(API+'/files/'+row.id+'?alt=media');need(r.ok&&r.body,'Drive download HTTP '+r.status);let bytes=0;const stream=Readable.fromWeb(r.body);async function* limit(src){for await(const b of src){bytes+=b.length;need(bytes<=Number(row.size),'Drive download exceeds expected size');yield b;}}await pipeline(stream,limit,fs.createWriteStream(file,{flags:'wx'}));need(bytes===Number(row.size)&&await sha(file)===row.sha256Checksum,'Drive download checksum mismatch');}
}
async function connected(){const c=config();need(c?.refresh_token&&idOk(c.folderId),'Google Drive not connected; setup in menu');const t=await token({client_id:c.client_id,client_secret:c.client_secret,refresh_token:c.refresh_token,grant_type:'refresh_token'});const drive=new DriveClient(t.access_token);const folder=await drive.get(c.folderId);need(folder.mimeType==='application/vnd.google-apps.folder'&&!folder.trashed&&folder.appProperties?.mgRole==='archiveRootV1','Archive folder unavailable');return {drive,folder:c.folderId};}
function validateRow(row,folder,kind,key){need((kind==='engine'?hex(key):nameOk(key))&&idOk(row.id)&&!row.trashed&&row.parents?.includes(folder)&&row.mimeType==='application/zip'&&row.appProperties?.mgKind===kind&&row.appProperties?.mgKey===key&&hex(row.sha256Checksum)&&row.sha256Checksum===row.appProperties?.mgSha&&Number(row.size)>0&&Number(row.size)<1024**3,'Remote archive metadata/checksum mismatch');return row;}
async function lookup(drive,folder,kind,key){need(idOk(folder)&&['engine','project'].includes(kind)&&(kind==='engine'?hex(key):nameOk(key)),'Invalid cloud archive key');const rows=await drive.list(`'${folder}' in parents and trashed = false and appProperties has { key='mgKind' and value='${kind}' } and appProperties has { key='mgKey' and value='${key}' }`);need(rows.length<=1,'Duplicate cloud archive key; resolve manually (no overwrite)');return rows[0]?validateRow(rows[0],folder,kind,key):null;}
async function pack(sources,out){const entries=await collectEntries(sources);need(entries.length<=8000&&entries.reduce((n,e)=>n+e.size,0)<1024**3,'Cloud ZIP exceeds recovery limits');// Stable ZIP metadata allows retry after a successful upload but lost response.
 for(const e of entries)e.date=new Date(2000,0,1);await createZip(entries,out,{level:3});inspectZip(out);}
async function putZip(drive,folder,kind,key,file){const hash=await sha(file),size=fs.statSync(file).size;let row=await lookup(drive,folder,kind,key);if(!row){const uploaded=await drive.upload(file,{name:key+'.zip',mimeType:'application/zip',parents:[folder],appProperties:{mgKind:kind,mgKey:key,mgSha:hash}});row=validateRow(await drive.get(uploaded.id),folder,kind,key);}need(row.sha256Checksum===hash&&Number(row.size)===size,'Remote ZIP differs; no overwrite');return row;}
function unpack(file,dest,allowed){const info=inspectZip(file);for(const p of info.paths){const parts=p.replace(/\/$/,'').split('/');need(parts.every(s=>!/[<>:"|?*\\\x00-\x1f]/.test(s)&&!/[. ]$/.test(s)&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s))&&allowed(parts),'Unexpected/unsafe archive path: '+p);}fs.mkdirSync(dest);if(process.platform==='win32'){const q=s=>s.replace(/'/g,"''");execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`$ErrorActionPreference='Stop'; Expand-Archive -LiteralPath '${q(file)}' -DestinationPath '${q(dest)}'`],{timeout:180000});}else execFileSync('unzip',['-q',file,'-d',dest],{timeout:180000});}
const safeRelative=p=>typeof p==='string'&&!p.includes('\\')&&!path.isAbsolute(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..'&&!/[<>:"|?*\x00-\x1f]/.test(x));
function safeExisting(store,rel){need(safeRelative(rel),'Invalid external evidence path');const f=path.join(store,rel);need(inside(store,fs.realpathSync(f))&&fs.lstatSync(f).isFile()&&!fs.lstatSync(f).isSymbolicLink(),'Unsafe external evidence');return f;}
async function evidenceSources(store,m,archive){const state=read(path.join(archive,'project','PRODUCTION-STATE.json')),id=state.finalCompletion?.receiptId;if(!id)return [];need(/^\d{13}-[a-f0-9-]{36}$/.test(id),'Invalid completion receipt ID');const rel=`Completion/${m.slug}/${id}.json`;if(!fs.existsSync(path.join(store,rel))){console.warn('[DRIVE] Completion receipt missing; storage only, no new QA claim');return [];}const f=safeExisting(store,rel),r=read(f);need(r.id===id&&r.slug===m.slug&&r.projectId===m.id&&r.mp4?.startsWith(`MP4/${m.slug}/full/`)&&r.mp4.endsWith('.mp4')&&hex(r.mp4Sha256),'Invalid completion evidence');if(!fs.existsSync(path.join(store,r.mp4))){console.warn('[DRIVE] Bound MP4 missing; storage only');return [];}const mp4=safeExisting(store,r.mp4);need(await sha(mp4)===r.mp4Sha256&&r.mp4Sha256===state.finalCompletion.mp4Sha256,'Bound MP4 checksum differs');return [{absolute:f,name:rel},{absolute:mp4,name:r.mp4}];}
export async function uploadArchive({drive,folder,store,archive}){
 store=checkedStore(store);const key=path.basename(archive);need(nameOk(key)&&path.resolve(archive)===path.join(store,'ArchivedProjects',key),'Use an existing canonical archive folder');const m=verifyArchive(archive),temp=fs.mkdtempSync(path.join(store,'.drive-upload-'));
 try{const engine=path.join(store,'EngineSnapshots',m.engineId);let er=await lookup(drive,folder,'engine',m.engineId);
  if(er){const zip=path.join(temp,'existing-engine.zip'),dest=path.join(temp,'engine-check');await drive.download(er,zip);unpack(zip,dest,p=>enginePath(p,m.engineId));verifyEngineSnapshot(path.join(dest,m.engineId),m.engineId);}
  else{const zip=path.join(temp,'engine.zip');await pack([{absolute:engine,name:m.engineId}],zip);er=await putZip(drive,folder,'engine',m.engineId,zip);}
  const pr=path.join(temp,'project.zip'),sources=[{absolute:archive,name:key},...await evidenceSources(store,m,archive)];await pack(sources,pr);const row=await putZip(drive,folder,'project',key,pr);verifyArchive(archive);console.log('[DRIVE VERIFIED] '+key+' | engine '+er.id+' | archive '+row.id);return row;
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
const enginePath=(parts,id)=>parts[0]===id&&(parts.length===1||['package.json','package-lock.json','tsconfig.json','SETUP-WINDOWS.bat','.gitattributes','.gitignore','src','tools','contracts','templates','docs','library','README.md','AGENTS.md','PRODUCTION-RULES.md','CHATGPT-READ-FIRST.md','CHATGPT-HISTORY.md'].includes(parts[1])&&(parts[1]!=='library'||parts.length===2||['fonts','sfx'].includes(parts[2]))&&!(parts[1]==='src'&&parts[2]==='Root.tsx'));
function publishFile(src,dest){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest,fs.constants.COPYFILE_EXCL);}
export async function downloadArchive({drive,folder,store,key}){
 store=checkedStore(store);const row=await lookup(drive,folder,'project',key);need(row,'Cloud project archive not found');const stage=fs.mkdtempSync(path.join(store,'.drive-download-'));
 try{const zip=path.join(stage,'project.zip'),dest=path.join(stage,'payload');await drive.download(row,zip);unpack(zip,dest,p=>[key,'Completion','MP4'].includes(p[0]));const a=path.join(dest,key),m=read(path.join(a,'archive-manifest.json'));need(hex(m.engineId)&&/^[a-z][a-z0-9-]{1,48}$/.test(m.slug)&&key.startsWith(m.slug+'-'),'Invalid cloud archive identity');const er=await lookup(drive,folder,'engine',m.engineId);need(er,'Cloud engine missing');const engineZip=path.join(stage,'engine.zip');await drive.download(er,engineZip);const engineBase=path.join(stage,'EngineSnapshots');unpack(engineZip,engineBase,p=>enginePath(p,m.engineId));const stagedEngine=path.join(engineBase,m.engineId);verifyEngineSnapshot(stagedEngine,m.engineId);
  const archives=path.join(stage,'ArchivedProjects');fs.mkdirSync(archives);const candidate=path.join(archives,key);fs.renameSync(a,candidate);verifyArchive(candidate);
  // Only the receipt bound by state and its exact MP4 may be restored; no arbitrary external writes.
  const ev=await evidenceSources(dest,m,candidate);const destinations=[];for(const e of ev){const target=path.join(store,e.name);let parent=path.dirname(target);while(!fs.existsSync(parent))parent=path.dirname(parent);need(inside(store,fs.realpathSync(parent)),'Evidence destination escapes store');if(fs.existsSync(target))need(await sha(safeExisting(store,e.name))===await sha(e.absolute),'Existing evidence differs; no overwrite');else destinations.push([e.absolute,target]);}
  for(const dir of ['EngineSnapshots','ArchivedProjects']){const d=path.join(store,dir);fs.mkdirSync(d,{recursive:true});need(!fs.lstatSync(d).isSymbolicLink()&&inside(store,fs.realpathSync(d)),'Unsafe archive cache directory');}
  const engine=path.join(store,'EngineSnapshots',m.engineId),target=path.join(store,'ArchivedProjects',key);if(fs.existsSync(engine))verifyEngineSnapshot(engine,m.engineId);else fs.renameSync(stagedEngine,engine);
  if(fs.existsSync(target)){verifyArchive(target);need(await sha(path.join(target,'archive-manifest.json'))===await sha(path.join(candidate,'archive-manifest.json')),'Local archive differs');}else fs.renameSync(candidate,target);
  for(const [src,dst] of destinations)publishFile(src,dst);verifyArchive(target);return target;
 }finally{fs.rmSync(stage,{recursive:true,force:true});}
}
async function main(){const [cmd,arg]=process.argv.slice(2);if(cmd==='connect')return login(arg);if(cmd==='reconnect')return authorize(arg);if(cmd==='enable'||cmd==='disable'){setDriveMode(cmd==='enable');console.log('[DRIVE] '+cmd);return;}if(cmd==='status'){const c=config();console.log('[DRIVE] '+(!c?'NOT CONNECTED':c.enabled?'CLOUD REQUIRED':'LOCAL ONLY'));if(c?.refresh_token){await connected();console.log('[DRIVE] Folder reachable.');}return;}
 const store=ensureExportDirs().root,{drive,folder}=await connected();if(cmd==='list'){const rows=await drive.list(`'${folder}' in parents and trashed = false and appProperties has { key='mgKind' and value='project' }`);for(const r of rows){try{validateRow(r,folder,'project',r.appProperties.mgKey);need(nameOk(r.appProperties.mgKey),'Invalid key');console.log(r.appProperties.mgKey);}catch{console.warn('[DRIVE] Invalid archive metadata skipped');}}return;}
 if(cmd==='upload'){const unlock=enterWorkspace(ROOT);try{return await uploadArchive({drive,folder,store,archive:path.resolve(arg)});}finally{unlock();}}if(cmd==='restore'||cmd==='download'){const unlock=enterWorkspace(ROOT);try{const target=await downloadArchive({drive,folder,store,key:arg});console.log('[DRIVE DOWNLOADED] '+target);if(cmd==='restore')console.log('[RESTORE] '+restoreArchive({root:ROOT,folder:target}));}finally{unlock();}return;}throw Error('Unknown Drive command');}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error('[DRIVE]',e.message);process.exitCode=1});
