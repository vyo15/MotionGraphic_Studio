/** Optional Drive transport for the existing external project-storage format. No npm dependency. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {createHash,randomBytes} from 'node:crypto';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';
import {pathToFileURL} from 'node:url';
import {ROOT} from './menu-helper.mjs';
import {ensureExportDirs} from './export-paths.mjs';
import {verifyArchive,verifyEngineSnapshot,restoreArchive,assertArchiveParent,verifyActiveCheckpoint,recordActiveCheckpoint} from './project-storage.mjs';
import {collectEntries,createZip} from './zip-core.mjs';
import {inspectZip,extractVerifiedZip} from './zip-preflight.mjs';
import {desktopClient,PORTABLE_NAME} from './drive-portable-credential.mjs';
import {redactSecrets,assertSafeTree} from './credential-security.mjs';
import {enterWorkspace} from './production-lock.mjs';
import {sealLocal,unsealLocal} from './drive-local-protection.mjs';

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
const FIELDS='id,name,size,sha256Checksum,mimeType,appProperties,parents,trashed,headRevisionId,version';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const confDir=()=>path.join(os.homedir(),'.motiongraphic-studio-drive');
function configFile(create=false){const d=confDir();need(!inside(ROOT,d),'Drive credentials must be outside Master');if(create)fs.mkdirSync(d,{recursive:true,mode:0o700});if(fs.existsSync(d))need(!inside(fs.realpathSync(ROOT),fs.realpathSync(d))&&fs.lstatSync(d).isDirectory()&&!fs.lstatSync(d).isSymbolicLink(),'Unsafe credentials directory');return path.join(d,'connection.json');}
function readLocal(f){if(!fs.existsSync(f))return null;const st=fs.lstatSync(f);need(st.isFile()&&!st.isSymbolicLink()&&st.size<=65536,'Unsafe Drive configuration');try{return read(f);}catch{throw Error('Drive configuration corrupt; reconnect after inspecting local backup');}}
function config(){const c=unsealLocal(readLocal(configFile()));if(c){desktopClient({installed:c});need(typeof c.refresh_token==='string'&&c.refresh_token.length>0&&idOk(c.folderId),'Drive configuration invalid; reconnect');}return c;}
function atomicLocal(f,c){const tmp=f+'.'+randomBytes(8).toString('hex');try{fs.writeFileSync(tmp,JSON.stringify(c,null,2)+'\n',{mode:0o600,flag:'wx'});fs.renameSync(tmp,f);}finally{fs.rmSync(tmp,{force:true});}}
function save(c){const sealed=sealLocal(c);need(JSON.stringify(unsealLocal(sealed))===JSON.stringify(c),'Local credential protection verification failed');atomicLocal(configFile(true),sealed);}
export function migrateLocalProtection(){const raw=readLocal(configFile());if(process.platform!=='win32'||!raw||raw.localProtection)return false;const c=config();save(c);return true;}
export const ARCHIVE_PROFILE='google-drive.archive-profile.json';
export function validateArchiveProfile(p){need(p&&p.version===1&&p.required===true&&idOk(p.folderId)&&Object.keys(p).length===3,'Shared archive profile invalid; repair explicitly');return p;}
function sharedProfile(){const f=path.join(ROOT,ARCHIVE_PROFILE);const p=readLocal(f);return p?validateArchiveProfile(p):null;}
export function assertArchiveBinding(expected,actual){need(!expected||expected===actual,'Shared archive folder differs; use the same Google account and OAuth client.');}
export async function bindArchiveProfile(){const {folder}=await connected();const file=path.join(ROOT,ARCHIVE_PROFILE);const value={version:1,required:true,folderId:folder};if(fs.existsSync(file)){assertArchiveBinding(sharedProfile().folderId,folder);return false;}fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});return true;}

const policyFile=(create=false)=>path.join(path.dirname(configFile(create)),'archive-policy.json');
export function effectiveCloudMode(policy,connection,portablePresent){if(policy!==null&&policy!==undefined){need(policy.version===1&&typeof policy.required==='boolean','Cloud policy invalid; repair explicitly');return policy.required;}if(typeof connection?.enabled==='boolean')return connection.enabled;return !!portablePresent;}
function policy(){return readLocal(policyFile());}
function savePolicy(required,folderId=policy()?.folderId){atomicLocal(policyFile(true),{version:1,required:!!required,...(idOk(folderId)?{folderId}:{})});}
export function driveMode(){const p=policy();if(p)return effectiveCloudMode(p,null,false);return effectiveCloudMode(sharedProfile(),config(),fs.existsSync(path.join(ROOT,PORTABLE_NAME)));}
export function driveSetupStatus(){let connected=false,issue=null,required=true;try{connected=!!config();required=driveMode();}catch(e){issue=redactSecrets(e.message);}return {connected,issue,portable:fs.existsSync(path.join(ROOT,PORTABLE_NAME)),required,profile:fs.existsSync(path.join(ROOT,ARCHIVE_PROFILE)),protection:process.platform==='win32'?'DPAPI on save/migration':'OS user file permissions (not encrypted)'};}
export function migrateDrivePolicy(){const p=policy();if(p){effectiveCloudMode(p,null,false);return false;}const c=config(),shared=sharedProfile();if(shared){if(c)assertArchiveBinding(shared.folderId,c.folderId);savePolicy(true,shared.folderId);return true;}if(!c){if(fs.existsSync(path.join(ROOT,PORTABLE_NAME))){savePolicy(true);return true;}return false;}savePolicy(effectiveCloudMode(null,c,false),c.folderId);return true;}
export async function setDriveMode(enabled){if(enabled){const c=await connected();savePolicy(true,c.folder);}else savePolicy(false);}
function checkedStore(store){const s=fs.realpathSync(store);need(!inside(fs.realpathSync(ROOT),s),'Cloud cache must be outside Master');return s;}
async function sha(file){const h=createHash('sha256');for await(const b of fs.createReadStream(file))h.update(b);return h.digest('hex');}
async function token(body,fetcher=fetch){const r=await fetcher(TOKEN,{method:'POST',body:new URLSearchParams(body),signal:AbortSignal.timeout(30000),redirect:'error'});need(r.ok,'Google OAuth failed (HTTP '+r.status+'); reconnect in menu');return r.json();}
async function login(clientPath){
 const old=config();need(!old?.refresh_token,'Already connected; disable mode before explicit reconnect (use reconnect option)');
 return authorize(clientPath);
}
async function authorize(clientPath){
 const client=fs.realpathSync(clientPath);need(!inside(fs.realpathSync(ROOT),client),'Move OAuth client JSON outside Master first');const c=desktopClient(read(client));return authorizeDesktopClient(c);
}
export async function authorizeDesktopClient(c,{targetFolder}={}){
 c=desktopClient({installed:c});
 let old=null;try{old=config();}catch{console.warn('[DRIVE] Existing connection invalid; reconnect without overwriting archive until account confirmed.');}
 const previousPolicy=policy(),shared=sharedProfile();
 const bound=shared?.folderId??previousPolicy?.folderId??old?.folderId;
 if(targetFolder!==undefined){need(idOk(targetFolder),'Invalid archive folder');assertArchiveBinding(bound,targetFolder);}
 const required=targetFolder!==undefined||effectiveCloudMode(previousPolicy??shared,old,fs.existsSync(path.join(ROOT,PORTABLE_NAME)));
 const expectedFolder=targetFolder??bound;
 const state=randomBytes(32).toString('hex'),verifier=randomBytes(48).toString('base64url');
 let resolveCode,rejectCode;const code=new Promise((resolve,reject)=>{resolveCode=resolve;rejectCode=reject});
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname!=='/oauth2callback'||u.searchParams.get('state')!==state){res.writeHead(400).end('Invalid callback');return;}const value=u.searchParams.get('code');res.writeHead(value?200:400,{'Content-Type':'text/plain; charset=utf-8'}).end(value?'MotionGraphic Studio: authorization received. Return to terminal.':'Authorization denied.');if(value)resolveCode(value);else rejectCode(Error('Google authorization denied'));});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const redirect_uri=`http://127.0.0.1:${server.address().port}/oauth2callback`;
 const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');url.search=new URLSearchParams({client_id:c.client_id,redirect_uri,response_type:'code',scope:SCOPE,access_type:'offline',prompt:'consent',state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'});
 console.log('Buka URL berikut di browser PC (jangan bagikan URL/token):\n'+url.href);
 const timer=setTimeout(()=>rejectCode(Error('Google authorization timeout')),180000);
 try{const result=await token({client_id:c.client_id,client_secret:c.client_secret,code:await code,code_verifier:verifier,redirect_uri,grant_type:'authorization_code'});need(result.refresh_token,'Google did not return refresh token');const conn={client_id:c.client_id,client_secret:c.client_secret,refresh_token:result.refresh_token,enabled:required};const drive=new DriveClient(result.access_token);const folders=await drive.list("trashed = false and mimeType = 'application/vnd.google-apps.folder' and appProperties has { key='mgRole' and value='archiveRootV1' }");need(folders.length<=1,'Multiple archive folders; resolve in Drive before reconnect');need(!expectedFolder||folders.some(f=>f.id===expectedFolder),'Existing archive folder unavailable to this Google account/client; reconnect with same account.');const folder=folders[0]??await drive.json('/files?fields=id',{method:'POST',body:JSON.stringify({name:'MotionGraphic Studio Archive',mimeType:'application/vnd.google-apps.folder',appProperties:{mgRole:'archiveRootV1'}})});need(idOk(folder.id),'Invalid folder ID');need(!expectedFolder||expectedFolder===folder.id,'Account/archive folder differs; existing connection retained. Use the same Google account and OAuth client.');savePolicy(required,folder.id);save({...conn,folderId:folder.id});console.log('[DRIVE] Connected. '+(required?'CLOUD REQUIRED':'LOCAL ONLY'));}finally{clearTimeout(timer);server.close();server.closeAllConnections?.();}
}
export class DriveClient{
 constructor(access,fetcher=fetch,{journalDir=null}={}){this.access=access;this.fetcher=fetcher;this.journalDir=journalDir;}
 journal(kind,key){if(!this.journalDir)return null;fs.mkdirSync(this.journalDir,{recursive:true,mode:0o700});need(!fs.lstatSync(this.journalDir).isSymbolicLink(),'Unsafe transfer journal');return path.join(this.journalDir,kind+'-'+createHash('sha256').update(JSON.stringify(key)).digest('hex'));}
 async request(url,options={}){const u=new URL(url);need(u.protocol==='https:'&&u.hostname==='www.googleapis.com','Invalid Drive endpoint');return this.fetcher(url,{...options,headers:{Authorization:'Bearer '+this.access,...options.headers},signal:AbortSignal.timeout(120000),redirect:'manual'});}
 async json(rel,options={}){const r=await this.request(API+rel,{...options,headers:{'Content-Type':'application/json',...options.headers}});need(r.ok,'Drive API HTTP '+r.status);return r.json();}
 async list(q){let pageToken,all=[];do{const p=new URLSearchParams({q,fields:'nextPageToken,files('+FIELDS+')',pageSize:'1000',spaces:'drive'});if(pageToken)p.set('pageToken',pageToken);const r=await this.json('/files?'+p);all.push(...(r.files??[]));pageToken=r.nextPageToken;}while(pageToken);return all;}
 async get(id){need(idOk(id),'Invalid Drive file ID');return this.json('/files/'+id+'?fields='+encodeURIComponent(FIELDS));}
 async getVersion(id){need(idOk(id),'Invalid Drive file ID');const response=await this.request(API+'/files/'+id+'?fields='+encodeURIComponent(FIELDS));need(response.ok,'Drive API HTTP '+response.status);const etag=response.headers.get('etag');need(etag&&etag!=='*'&&!etag.startsWith('W/'),'Remote strong ETag unavailable; replacement blocked');return {row:await response.json(),etag};}
 async pinRevision(id,revision){need(idOk(id)&&idOk(revision),'Invalid Drive revision identity');const result=await this.json('/files/'+id+'/revisions/'+revision+'?fields=id,keepForever',{method:'PATCH',body:JSON.stringify({keepForever:true})});need(result.id===revision&&result.keepForever===true,'Previous cloud revision not protected');}
 async listRevisions(id){need(idOk(id),'Invalid Drive file ID');const all=[],seen=new Set(),pages=new Set();let page;do{const query=new URLSearchParams({fields:'nextPageToken,revisions(id,keepForever,size,modifiedTime,md5Checksum)',pageSize:'1000'});if(page)query.set('pageToken',page);const result=await this.json('/files/'+id+'/revisions?'+query);need(Array.isArray(result.revisions),'Invalid revision list');for(const r of result.revisions){need(idOk(r.id)&&!seen.has(r.id),'Invalid/duplicate revision ID');seen.add(r.id);all.push(r);}page=result.nextPageToken;if(page){need(typeof page==='string'&&!pages.has(page),'Repeated revision page');pages.add(page);}}while(page);return all;}
 async storageQuota(){const r=await this.json('/about?fields=storageQuota');return r.storageQuota??{};}
 async upload(file,meta,replacement=null){
  if(replacement){need(idOk(replacement.id)&&typeof replacement.etag==='string'&&replacement.etag!=='*'&&hex(replacement.sha256Checksum),'Invalid replacement precondition');const current=await this.getVersion(replacement.id);need(current.etag===replacement.etag&&current.row.sha256Checksum===replacement.sha256Checksum,'Remote changed; replacement blocked');}
  const total=fs.statSync(file).size;need(total>0&&total<1024**3,'Cloud ZIP must be <1 GiB');const hash=await sha(file),journal=this.journal('upload',replacement?[meta,hash,total,replacement]:[meta,hash,total]);let session,probe=false;
  if(journal){const old=unsealLocal(readLocal(journal));if(old){need(old.version===1&&old.hash===hash&&old.total===total&&typeof old.session==='string','Invalid upload journal');session=old.session;probe=true;}}
  const sessionOk=value=>{try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='www.googleapis.com'&&!u.username&&!u.password&&!u.port&&u.pathname.startsWith('/upload/');}catch{return false;}};
  if(!session){const start=await this.request(UPLOAD+(replacement?'/'+replacement.id:'')+'?uploadType=resumable&fields='+encodeURIComponent(FIELDS),{method:replacement?'PATCH':'POST',headers:{...(replacement?{'If-Match':replacement.etag}:{}),'Content-Type':'application/json','X-Upload-Content-Type':'application/zip','X-Upload-Content-Length':String(total)},body:JSON.stringify(meta)});need(start.ok,'Drive upload init HTTP '+start.status);session=start.headers.get('location');need(sessionOk(session),'Invalid Drive upload session');if(journal)atomicLocal(journal,sealLocal({version:1,hash,total,session}));}
  need(sessionOk(session),'Invalid saved upload session');
  const fd=fs.openSync(file,'r');let offset=0,failures=0;
  const progress=r=>{if(r.status===308){const range=r.headers.get('range');need(!range||/^bytes=0-\d+$/.test(range),'Invalid resumable range');const n=range?Number(range.split('-')[1])+1:0;need(n>=0&&n<total,'Invalid resumable offset');return n;}return null;};
  try{while(offset<total){let r;try{
   if(probe)r=await this.request(session,{method:'PUT',headers:{'Content-Length':'0','Content-Range':`bytes */${total}`},body:Buffer.alloc(0)});
   else{const n=Math.min(8*1024**2,total-offset),b=Buffer.alloc(n);need(fs.readSync(fd,b,0,n,offset)===n,'ZIP changed during upload');r=await this.request(session,{method:'PUT',headers:{'Content-Type':'application/zip','Content-Length':String(n),'Content-Range':`bytes ${offset}-${offset+n-1}/${total}`},body:b});}
   }catch{r=null;}
   if(!r||r.status===429||r.status>=500){need(++failures<=4,'Drive upload interrupted; retry from menu (local archive retained)');probe=true;await sleep(500*failures);continue;}
   if(r.ok){const result=await r.json();if(journal)fs.rmSync(journal,{force:true});return result;}if(r.status===404||r.status===410){if(journal)fs.rmSync(journal,{force:true});throw Error('Drive upload session expired; retry from menu (lookup before new upload)');}const next=progress(r);need(next!==null,'Drive upload HTTP '+r.status);if(next<=offset)need(++failures<=4,'Drive upload stalled');else failures=0;offset=next;probe=false;console.log(`[DRIVE] ${Math.floor(offset/total*100)}%`);
  }}finally{fs.closeSync(fd);}throw Error('Drive did not return final upload metadata');
 }
 async download(row,file,{revisionId=null}={}){
  need(idOk(row.id)&&hex(row.sha256Checksum)&&Number(row.size)>0&&Number(row.size)<1024**3,'Drive checksum/size missing or unsupported');
  need(revisionId===null||idOk(revisionId),'Invalid revision ID');
  const media=API+'/files/'+row.id+(revisionId?'/revisions/'+revisionId:'')+'?alt=media';
  const total=Number(row.size),cache=this.journal('download',[row.id,row.sha256Checksum,total,revisionId]),part=cache??file+'.partial-'+randomBytes(8).toString('hex');
  try{for(let i=0;i<4;i++){
   if(fs.existsSync(part)){const st=fs.lstatSync(part);need(st.isFile()&&!st.isSymbolicLink()&&st.size<=total,'Unsafe download partial');}
   let offset=fs.existsSync(part)?fs.statSync(part).size:0;
   if(offset===total){if(await sha(part)===row.sha256Checksum){await publishFile(part,file);fs.rmSync(part,{force:true});return;}fs.rmSync(part,{force:true});throw Error('Drive download checksum mismatch; retry from menu');}
   try{const r=await this.request(media,offset?{headers:{Range:`bytes=${offset}-`}}:{});
    if(r.status===429||r.status>=500)throw Error('Drive temporary error');need(r.ok&&r.body,'Drive download HTTP '+r.status);
    if(offset&&r.status===200){fs.rmSync(part,{force:true});offset=0;} // Server ignored Range: restart, never append a full response.
    if(r.status===206){const m=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(r.headers.get('content-range')??'');need(m&&Number(m[1])===offset&&Number(m[2])===total-1&&Number(m[3])===total,'Invalid Drive download content range');}else need(r.status===200,'Unsupported Drive download response');
    let bytes=offset;async function* limit(src){for await(const b of src){bytes+=b.length;need(bytes<=total,'Drive download exceeds expected size');yield b;}}
    await pipeline(Readable.fromWeb(r.body),limit,fs.createWriteStream(part,{flags:offset?'a':'wx',mode:0o600}));
   }catch(e){if(/Unsafe|content range|exceeds expected|Unsupported|HTTP 4/.test(e.message))throw e;if(i===3)throw Error('Drive download interrupted; retry from menu');await sleep(500*(i+1));continue;}
   if(fs.statSync(part).size===total){if(await sha(part)!==row.sha256Checksum){fs.rmSync(part,{force:true});throw Error('Drive download checksum mismatch');}await publishFile(part,file);fs.rmSync(part,{force:true});return;}
   if(i<3)await sleep(500*(i+1));
  }throw Error('Drive download incomplete; retry from menu');}finally{if(!cache)fs.rmSync(part,{force:true});}
 }

}
async function connected(){const c=config();assertArchiveBinding(sharedProfile()?.folderId,c?.folderId);need(!policy()?.folderId||policy().folderId===c?.folderId,'Drive policy/account mismatch; reconnect');need(c?.refresh_token&&idOk(c.folderId),'Google Drive not connected; setup in menu');const t=await token({client_id:c.client_id,client_secret:c.client_secret,refresh_token:c.refresh_token,grant_type:'refresh_token'});const journalDir=path.join(path.dirname(configFile(true)),'transfer-'+createHash('sha256').update(JSON.stringify([fs.realpathSync(ROOT),c.folderId,c.client_id])).digest('hex'));const drive=new DriveClient(t.access_token,fetch,{journalDir});const folder=await drive.get(c.folderId);need(folder.mimeType==='application/vnd.google-apps.folder'&&!folder.trashed&&folder.appProperties?.mgRole==='archiveRootV1','Archive folder unavailable');return {drive,folder:c.folderId};}
function validateRow(row,folder,kind,key){need((kind==='engine'?hex(key):nameOk(key))&&idOk(row.id)&&!row.trashed&&row.parents?.includes(folder)&&row.mimeType==='application/zip'&&row.appProperties?.mgKind===kind&&row.appProperties?.mgKey===key&&hex(row.sha256Checksum)&&row.sha256Checksum===row.appProperties?.mgSha&&Number(row.size)>0&&Number(row.size)<1024**3,'Remote archive metadata/checksum mismatch');return row;}
async function lookup(drive,folder,kind,key){need(idOk(folder)&&['engine','project'].includes(kind)&&(kind==='engine'?hex(key):nameOk(key)),'Invalid cloud archive key');const rows=await drive.list(`'${folder}' in parents and trashed = false and appProperties has { key='mgKind' and value='${kind}' } and appProperties has { key='mgKey' and value='${key}' }`);need(rows.length<=1,'Duplicate cloud archive key; resolve manually (no overwrite)');return rows[0]?validateRow(rows[0],folder,kind,key):null;}
async function pack(sources,out){const entries=await collectEntries(sources);need(entries.length<=8000&&entries.reduce((n,e)=>n+e.size,0)<1024**3,'Cloud ZIP exceeds recovery limits');// Stable ZIP metadata allows retry after a successful upload but lost response.
 for(const e of entries)e.date=new Date(2000,0,1);await createZip(entries,out,{level:3});inspectZip(out);}
async function putZip(drive,folder,kind,key,file,extra={}){const hash=await sha(file),size=fs.statSync(file).size;let row=await lookup(drive,folder,kind,key);if(!row){if(typeof drive.storageQuota==='function'){const quota=await drive.storageQuota();if(/^\d+$/.test(quota.limit??'')&&/^\d+$/.test(quota.usage??''))need(BigInt(quota.limit)-BigInt(quota.usage)>=BigInt(size),'Insufficient Google Drive quota; source retained');}const uploaded=await drive.upload(file,{name:key+'.zip',mimeType:'application/zip',parents:[folder],appProperties:{mgKind:kind,mgKey:key,mgSha:hash,...extra}});row=validateRow(await drive.get(uploaded.id),folder,kind,key);const observed=await lookup(drive,folder,kind,key);need(observed&&observed.id===row.id,'Cloud upload identity not unique; retry after inspection');}need(row.sha256Checksum===hash&&Number(row.size)===size,'Remote ZIP differs; no overwrite');return row;}
const slugFromKey=key=>nameOk(key)?key.replace(/-\d{8}-\d{6}-[a-f0-9]{8}$/,''):null;
const projectIdentity=m=>createHash('sha256').update(JSON.stringify([m.id,m.slug])).digest('hex');
async function projectRows(drive,folder,m){
 const rows=await drive.list(`'${folder}' in parents and trashed = false and appProperties has { key='mgKind' and value='project' }`);
 return rows.filter(r=>slugFromKey(r.appProperties?.mgKey)===m.slug||r.appProperties?.mgProject===projectIdentity(m)).map(r=>validateRow(r,folder,'project',r.appProperties?.mgKey));
}
async function replaceProjectZip({drive,folder,store,manifest,key,file,previous,expectedSha}){
 need(previous.sha256Checksum===expectedSha,'Remote baseline differs; select the latest archive again');
 // Restore previous bytes + bound evidence to independent local archive before any update.
 const oldFolder=await downloadArchive({drive,folder,store,key:previous.appProperties.mgKey});
 const old=verifyArchive(oldFolder);need(old.slug===manifest.slug&&old.id===manifest.id,'Project identity differs; no overwrite');
 assertArchiveParent(manifest,oldFolder); // Timestamp is not evidence of ancestry.
 const checked=await drive.getVersion(previous.id);validateRow(checked.row,folder,'project',previous.appProperties.mgKey);
 need(checked.row.sha256Checksum===expectedSha&&idOk(checked.row.headRevisionId),'Remote baseline/head changed; no overwrite');
 const hash=await sha(file),size=fs.statSync(file).size;
 if(typeof drive.storageQuota==='function'){const quota=await drive.storageQuota();if(/^\d+$/.test(quota.limit??'')&&/^\d+$/.test(quota.usage??''))need(BigInt(quota.limit)-BigInt(quota.usage)>=BigInt(size),'Insufficient Google Drive quota; source retained');}
 // Check pin capacity before changing remote metadata. Never delete an unknown milestone to make room.
 const revisions=await drive.listRevisions(previous.id),head=revisions.find(r=>r.id===checked.row.headRevisionId);
 need(head,'Current revision missing; replacement blocked');need(head.keepForever===true||revisions.filter(r=>r.keepForever===true).length<200,'Google Drive pinned revision limit reached; preserve originals and review retention manually');
 // Archive may contain ACC/original. Pin old content rather than silently lose it from cloud.
 await retainCloudRevisionReceipt(store,checked.row,oldFolder);
 if(head.keepForever!==true)await drive.pinRevision(previous.id,checked.row.headRevisionId);
 const latest=await drive.getVersion(previous.id);validateRow(latest.row,folder,'project',previous.appProperties.mgKey);
 need(latest.row.sha256Checksum===expectedSha&&latest.row.headRevisionId===checked.row.headRevisionId,'Remote changed during protection; no overwrite');
 const updated=await drive.upload(file,{name:manifest.slug+'.zip',appProperties:{mgKind:'project',mgKey:key,mgSha:hash,mgProject:projectIdentity(manifest)}},{id:previous.id,etag:latest.etag,sha256Checksum:expectedSha});
 need(updated.id===previous.id,'Replacement returned a different file ID');
 const row=validateRow(await drive.get(previous.id),folder,'project',key);
 need(row.sha256Checksum===hash&&Number(row.size)===size,'Replacement checksum differs; inspect cloud, local archive retained');
 const observed=await projectRows(drive,folder,manifest);need(observed.length===1&&observed[0].id===row.id&&observed[0].sha256Checksum===hash,'Cloud conflict after replacement; inspect before archive');
 return row;
}
async function unpack(file,dest,allowed){await extractVerifiedZip(file,dest,{allowed});assertSafeTree(dest);}
const safeRelative=p=>typeof p==='string'&&!p.includes('\\')&&!path.isAbsolute(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..'&&!/[<>:"|?*\x00-\x1f]/.test(x));
function safeExisting(store,rel){need(safeRelative(rel),'Invalid external evidence path');const f=path.join(store,rel);need(inside(store,fs.realpathSync(f))&&fs.lstatSync(f).isFile()&&!fs.lstatSync(f).isSymbolicLink(),'Unsafe external evidence');return f;}
async function evidenceSources(store,m,archive){const state=read(path.join(archive,'project','PRODUCTION-STATE.json')),id=state.finalCompletion?.receiptId;if(!id){console.warn('[DRIVE] No bound completion receipt; source archive only. Preserve any legacy MP4 separately; no new FINAL ACC.');return [];}need(/^\d{13}-[a-f0-9-]{36}$/.test(id),'Invalid completion receipt ID');const rel=`Completion/${m.slug}/${id}.json`;if(!fs.existsSync(path.join(store,rel))){need(m.storageDecision?.disposition!=='final-acc','FINAL ACC bound receipt missing; preserve source/backup and recover receipt');console.warn('[DRIVE] Completion receipt missing; storage only, no new QA claim');return [];}const f=safeExisting(store,rel),r=read(f);need(r.id===id&&r.slug===m.slug&&r.projectId===m.id&&r.mp4?.startsWith(`MP4/${m.slug}/full/`)&&r.mp4.endsWith('.mp4')&&hex(r.mp4Sha256),'Invalid completion evidence');if(!fs.existsSync(path.join(store,r.mp4))){need(m.storageDecision?.disposition!=='final-acc','FINAL ACC bound MP4 missing; preserve source/backup and recover MP4');console.warn('[DRIVE] Bound MP4 missing; storage only');return [];}const mp4=safeExisting(store,r.mp4);need(await sha(mp4)===r.mp4Sha256&&r.mp4Sha256===state.finalCompletion.mp4Sha256,'Bound MP4 checksum differs');return [{absolute:f,name:rel},{absolute:mp4,name:r.mp4}];}
export async function uploadArchive({drive,folder,store,archive,replaceKey=null,expectedSha=null}){
 store=checkedStore(store);const key=path.basename(archive);need(nameOk(key)&&path.resolve(archive)===path.join(store,'ArchivedProjects',key),'Use an existing canonical archive folder');const m=verifyArchive(archive),temp=fs.mkdtempSync(path.join(store,'.drive-upload-'));
 try{const existing=await projectRows(drive,folder,m);need(existing.length<=1,'Multiple historical cloud archives for project; review manually, no new duplicate');
  const previous=existing[0];
  if(replaceKey&&previous?.appProperties.mgKey!==key)need(previous&&replaceKey===previous.appProperties.mgKey&&expectedSha===previous.sha256Checksum,'Different cloud archive exists or baseline changed; select the latest remote archive (source retained)');
  if(previous&&previous.appProperties.mgKey!==key){
   // Archive timestamps can differ across PCs even for identical project/engine/evidence.
   const oldPath=await downloadArchive({drive,folder,store,key:previous.appProperties.mgKey}),old=verifyArchive(oldPath);
   const decision=x=>[x.storageDecision?.disposition,x.storageDecision?.productionStatus,x.storageDecision?.publication];
   const samePayload=old.id===m.id&&old.slug===m.slug&&old.engineId===m.engineId&&(old.projectDir??'projects/'+old.slug)===(m.projectDir??'projects/'+m.slug)&&JSON.stringify(old.projectProof)===JSON.stringify(m.projectProof)&&JSON.stringify(decision(old))===JSON.stringify(decision(m));
   if(samePayload){const evidence=async (doc,dir)=>Promise.all((await evidenceSources(store,doc,dir)).map(async e=>[e.name,await sha(e.absolute)]));need(JSON.stringify(await evidence(old,oldPath))===JSON.stringify(await evidence(m,archive)),'Bound evidence differs; no skip');const current=await lookup(drive,folder,'project',previous.appProperties.mgKey);need(current?.id===previous.id&&current.sha256Checksum===previous.sha256Checksum,'Remote changed during dedup check');console.log('[DRIVE VERIFIED] identical project payload; reuse existing '+previous.appProperties.mgKey);return current;}
   if(!replaceKey)throw Error('Different cloud archive exists; use explicit replace option (source retained)');
   assertArchiveParent(m,oldPath);
  }
  const engine=path.join(store,'EngineSnapshots',m.engineId);assertSafeTree(engine);assertSafeTree(archive);let er=await lookup(drive,folder,'engine',m.engineId);
  if(er){const zip=path.join(temp,'existing-engine.zip'),dest=path.join(temp,'engine-check');await drive.download(er,zip);await unpack(zip,dest,p=>enginePath(p,m.engineId));verifyEngineSnapshot(path.join(dest,m.engineId),m.engineId);}
  else{const zip=path.join(temp,'engine.zip');await pack([{absolute:engine,name:m.engineId}],zip);er=await putZip(drive,folder,'engine',m.engineId,zip);}
  const pr=path.join(temp,'project.zip'),sources=[{absolute:archive,name:key},...await evidenceSources(store,m,archive)];await pack(sources,pr);const row=previous&&previous.appProperties.mgKey!==key?await replaceProjectZip({drive,folder,store,manifest:m,key,file:pr,previous,expectedSha}):await putZip(drive,folder,'project',key,pr,{mgProject:projectIdentity(m)});const observed=await projectRows(drive,folder,m);need(observed.length===1&&observed[0].id===row.id,'Cloud project identity not unique; source retained');verifyArchive(archive);console.log('[DRIVE VERIFIED] '+key+' | engine '+er.id+' | archive '+row.id);return row;
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
// A successful upload alone does not authorize removing a workspace project.
export async function uploadAndVerifyArchive(options){
 const {drive,folder,store,archive}=options;
 const local=verifyArchive(archive);
 const row=await uploadArchive(options);
 const key=row.appProperties.mgKey;
 const downloaded=await downloadArchive({drive,folder,store,key});
 const remote=verifyArchive(downloaded);
 need(remote.id===local.id&&remote.slug===local.slug&&remote.engineId===local.engineId&&
   JSON.stringify(remote.projectProof)===JSON.stringify(local.projectProof)&&
   remote.storageDecision?.disposition===local.storageDecision?.disposition,
   'Drive recovery differs from local project; source retained');
 const head=await lookup(drive,folder,'project',key);
 need(head?.id===row.id&&head.sha256Checksum===row.sha256Checksum&&Number(head.size)===Number(row.size),
   'Drive archive changed during verification; source retained');
 console.log('[DRIVE READBACK VERIFIED] '+key+' | SHA-256 '+head.sha256Checksum);
 return head;
}
/** Explicit active-project checkpoint sync. Keep the production directory and ACC intact.
 * The local ancestry advances only to the verified remote payload (also on SKIP). */
export async function syncActiveCheckpoint({root,drive,folder,store,archive}){
 const unlock=enterWorkspace(root);try{const m=verifyActiveCheckpoint(root,archive),rows=await projectRows(drive,folder,m);need(rows.length<=1,'Multiple cloud archives; resolve manually');const prior=rows[0];
 const row=await uploadArchive({drive,folder,store,archive,...(prior&&prior.appProperties.mgKey!==path.basename(archive)?{replaceKey:prior.appProperties.mgKey,expectedSha:prior.sha256Checksum}:{})});
 const local=await downloadArchive({drive,folder,store,key:row.appProperties.mgKey});const verified=await lookup(drive,folder,'project',row.appProperties.mgKey);
 need(verified?.id===row.id&&verified.sha256Checksum===row.sha256Checksum,'Cloud changed before local ancestry update');recordActiveCheckpoint(root,local);return row;
 }finally{unlock();}
}
export async function syncConnectedCheckpoint({root=ROOT,store,archive}){const {drive,folder}=await connected();return syncActiveCheckpoint({root,drive,folder,store,archive});}
const enginePath=(parts,id)=>parts[0]===id&&(parts.length===1||['package.json','package-lock.json','tsconfig.json','SETUP-WINDOWS.bat','.gitattributes','.gitignore','src','tools','contracts','templates','docs','library','README.md','AGENTS.md','PRODUCTION-RULES.md','CHATGPT-READ-FIRST.md','CHATGPT-HISTORY.md'].includes(parts[1])&&(parts[1]!=='library'||parts.length===2||['fonts','sfx'].includes(parts[2]))&&!(parts[1]==='src'&&parts[2]==='Root.tsx'));
export async function publishFile(src,dest){fs.mkdirSync(path.dirname(dest),{recursive:true});const tmp=dest+'.mg-publish-'+randomBytes(8).toString('hex');try{fs.copyFileSync(src,tmp,fs.constants.COPYFILE_EXCL);need(await sha(src)===await sha(tmp),'Evidence staging checksum mismatch');const fd=fs.openSync(tmp,'r+');try{fs.fsyncSync(fd);}finally{fs.closeSync(fd);}fs.linkSync(tmp,dest); // atomic no-overwrite publication, NTFS/POSIX hard-link support required
 }finally{fs.rmSync(tmp,{force:true});}}

export async function downloadArchive({drive,folder,store,key,revision=null}){
 store=checkedStore(store);const head=await lookup(drive,folder,'project',key);need(head,'Cloud project archive not found');let row=head,receipt=null;
 if(revision){receipt=readCloudRevisionReceipt(store,head.id,revision);const listed=await drive.listRevisions(head.id);const item=listed.find(r=>r.id===revision);need(item&&item.keepForever===true&&Number(item.size)===Number(receipt.size),'Historical revision unavailable or size differs; no automatic pin/delete');row={id:head.id,sha256Checksum:receipt.sha256Checksum,size:receipt.size};key=receipt.key;}
 const stage=fs.mkdtempSync(path.join(store,'.drive-download-'));
 try{const zip=path.join(stage,'project.zip'),dest=path.join(stage,'payload');await drive.download(row,zip,revision?{revisionId:revision}:{});need(await sha(zip)===row.sha256Checksum,'Downloaded archive SHA-256 mismatch');await unpack(zip,dest,p=>[key,'Completion','MP4'].includes(p[0]));const a=path.join(dest,key),m=read(path.join(a,'archive-manifest.json'));if(receipt)need(await sha(path.join(a,'archive-manifest.json'))===receipt.archiveManifestSha256,'Historical archive manifest differs');need(hex(m.engineId)&&/^[a-z][a-z0-9-]{1,48}$/.test(m.slug)&&key.startsWith(m.slug+'-'),'Invalid cloud archive identity');const er=await lookup(drive,folder,'engine',m.engineId);need(er,'Cloud engine missing');const engineZip=path.join(stage,'engine.zip');await drive.download(er,engineZip);const engineBase=path.join(stage,'EngineSnapshots');await unpack(engineZip,engineBase,p=>enginePath(p,m.engineId));const stagedEngine=path.join(engineBase,m.engineId);verifyEngineSnapshot(stagedEngine,m.engineId);
  const archives=path.join(stage,'ArchivedProjects');fs.mkdirSync(archives);const candidate=path.join(archives,key);fs.renameSync(a,candidate);verifyArchive(candidate);
  // Only the receipt bound by state and its exact MP4 may be restored; no arbitrary external writes.
  const ev=await evidenceSources(dest,m,candidate);const destinations=[];for(const e of ev){const target=path.join(store,e.name);let parent=path.dirname(target);while(!fs.existsSync(parent))parent=path.dirname(parent);need(inside(store,fs.realpathSync(parent)),'Evidence destination escapes store');if(fs.existsSync(target))need(await sha(safeExisting(store,e.name))===await sha(e.absolute),'Existing evidence differs; no overwrite');else destinations.push([e.absolute,target]);}
  for(const dir of ['EngineSnapshots','ArchivedProjects']){const d=path.join(store,dir);fs.mkdirSync(d,{recursive:true});need(!fs.lstatSync(d).isSymbolicLink()&&inside(store,fs.realpathSync(d)),'Unsafe archive cache directory');}
  const engine=path.join(store,'EngineSnapshots',m.engineId),target=path.join(store,'ArchivedProjects',key);if(fs.existsSync(engine))verifyEngineSnapshot(engine,m.engineId);else fs.renameSync(stagedEngine,engine);
  if(fs.existsSync(target)){verifyArchive(target);need(await sha(path.join(target,'archive-manifest.json'))===await sha(path.join(candidate,'archive-manifest.json')),'Local archive differs');}else fs.renameSync(candidate,target);
  for(const [src,dst] of destinations)await publishFile(src,dst);verifyArchive(target);return target;
 }finally{fs.rmSync(stage,{recursive:true,force:true});}
}
export async function listCloudArchives(){const {drive,folder}=await connected();const rows=await drive.list(`'${folder}' in parents and trashed = false and appProperties has { key='mgKind' and value='project' }`);const valid=[];for(const r of rows){try{validateRow(r,folder,'project',r.appProperties.mgKey);valid.push({key:r.appProperties.mgKey,bytes:Number(r.size),sha256:r.sha256Checksum});}catch{console.warn('[DRIVE] Invalid archive metadata skipped');}}return valid.sort((a,b)=>a.key.localeCompare(b.key));}
function revisionReceiptPath(store,fileId,revision){need(idOk(fileId)&&idOk(revision),'Invalid cloud revision identity');return path.join(store,'CloudRevisionReceipts',fileId,revision+'.json');}
function readCloudRevisionReceipt(store,fileId,revision){const f=revisionReceiptPath(store,fileId,revision);need(fs.existsSync(f),'Historical SHA-256 receipt missing; preserve this revision and recover from a verified local archive');const r=read(safeExisting(store,path.relative(store,f).split(path.sep).join('/')));need(r.schemaVersion===1&&r.fileId===fileId&&r.revisionId===revision&&nameOk(r.key)&&hex(r.sha256Checksum)&&/^\d+$/.test(r.size)&&hex(r.archiveManifestSha256),'Invalid historical revision receipt');return r;}
async function retainCloudRevisionReceipt(store,row,oldFolder){const r={schemaVersion:1,fileId:row.id,revisionId:row.headRevisionId,key:row.appProperties.mgKey,sha256Checksum:row.sha256Checksum,size:String(row.size),archiveManifestSha256:await sha(path.join(oldFolder,'archive-manifest.json'))};const f=revisionReceiptPath(store,r.fileId,r.revisionId);if(fs.existsSync(f)){need(JSON.stringify(readCloudRevisionReceipt(store,r.fileId,r.revisionId))===JSON.stringify(r),'Historical revision receipt conflict');return;}const stage=fs.mkdtempSync(path.join(store,'.drive-receipt-'));try{const temp=path.join(stage,'receipt.json');fs.writeFileSync(temp,JSON.stringify(r,null,2)+'\n',{flag:'wx'});const dir=path.dirname(f);fs.mkdirSync(dir,{recursive:true});need(inside(store,fs.realpathSync(dir))&&!fs.lstatSync(dir).isSymbolicLink(),'Unsafe cloud receipt directory');await publishFile(temp,f);}finally{fs.rmSync(stage,{recursive:true,force:true});}}
/** Read-only revision inventory: absence of a pin is not evidence of obsolete production data. */
export async function auditArchiveRevisions({drive,folder,key}){const found=await lookup(drive,folder,'project',key);need(found&&idOk(found.headRevisionId),'Cloud archive/head missing');const row={id:found.id,headRevisionId:found.headRevisionId,sha256Checksum:found.sha256Checksum};const revisions=await drive.listRevisions(row.id);const after=await lookup(drive,folder,'project',key);need(after&&after.id===row.id&&after.headRevisionId===row.headRevisionId&&after.sha256Checksum===row.sha256Checksum,'Remote changed during audit; retry');need(revisions.some(r=>r.id===row.headRevisionId),'Head revision missing from inventory');const rows=revisions.map(r=>({id:r.id,head:r.id===row.headRevisionId,pinned:r.keepForever===true,bytes:/^\d+$/.test(r.size??'')?r.size:null,modifiedTime:r.modifiedTime??null}));return {key,fileId:row.id,head:row.headRevisionId,revisions:rows,pinnedBytes:rows.filter(r=>r.pinned&&r.bytes!==null).reduce((a,r)=>a+BigInt(r.bytes),0n).toString(),deleteAllowed:false,reason:'No verified ACC/candidate dependency classification. Inventory only.'};}
async function main(){const [cmd,arg]=process.argv.slice(2);if(cmd==='bind-profile'){console.log('[DRIVE] Shared archive profile '+(await bindArchiveProfile()?'created':'already matches')+'; commit non-secret profile to Git.');return;}if(cmd==='connect')return login(arg);if(cmd==='reconnect')return authorize(arg);if(cmd==='enable'||cmd==='disable'){await setDriveMode(cmd==='enable');console.log('[DRIVE] '+cmd);return;}if(cmd==='status'){const c=config();console.log('[DRIVE] '+(driveMode()?'CLOUD REQUIRED':'LOCAL ONLY')+' | '+(c?'CONNECTED':'NOT CONNECTED'));if(c?.refresh_token){const {drive,folder}=await connected();console.log('[DRIVE] Folder reachable.');const quota=await drive.storageQuota();if(/^\d+$/.test(quota.limit??'')&&/^\d+$/.test(quota.usage??''))console.log('[DRIVE] Account quota (bytes): used '+quota.usage+' / '+quota.limit);const rows=await drive.list(`'${folder}' in parents and trashed = false`);const counts={engine:0,project:0};let total=0n,invalid=0;for(const row of rows){try{const kind=row.appProperties?.mgKind;need(kind==='engine'||kind==='project','Unknown kind');validateRow(row,folder,kind,row.appProperties.mgKey);counts[kind]++;total+=BigInt(row.size);}catch{invalid++;}}console.log('[DRIVE] Verified metadata inventory: '+counts.project+' project ZIP, '+counts.engine+' engine ZIP, '+total+' bytes | other/invalid '+invalid+' (not downloaded).');}return;}
 if(cmd==='list'){for(const r of await listCloudArchives())console.log(r.key);return;}const store=ensureExportDirs().root,{drive,folder}=await connected();
 if(cmd==='revision-audit'){console.log(JSON.stringify(await auditArchiveRevisions({drive,folder,key:arg}),null,2));return;}
 if(cmd==='revision-download'){const revision=process.argv[4];need(idOk(revision),'Select pinned historical revision ID');console.log('[DRIVE] Historical archive verified: '+await downloadArchive({drive,folder,store,key:arg,revision}));return;}
 if(cmd==='verified-upload'){
  const unlock=enterWorkspace(ROOT);
  try{
   const [replaceKey,expectedSha]=process.argv.slice(4);
   need(driveMode(),'Cloud archiving paused');
   if(replaceKey||expectedSha)need(nameOk(replaceKey)&&hex(expectedSha),'Select exact remote key and checksum first');
   return await uploadAndVerifyArchive({drive,folder,store,archive:path.resolve(arg),replaceKey,expectedSha});
  }finally{unlock();}
 }
 if(cmd==='upload'||cmd==='replace'){const unlock=enterWorkspace(ROOT);try{const [replaceKey,expectedSha]=process.argv.slice(4);if(cmd==='replace')need(nameOk(replaceKey)&&hex(expectedSha),'Select exact remote key and checksum first');return await uploadArchive({drive,folder,store,archive:path.resolve(arg),...(cmd==='replace'?{replaceKey,expectedSha}:{})});}finally{unlock();}}if(cmd==='restore'||cmd==='download'){const unlock=enterWorkspace(ROOT);try{const target=await downloadArchive({drive,folder,store,key:arg});console.log('[DRIVE DOWNLOADED] '+target);if(cmd==='restore')console.log('[RESTORE] '+restoreArchive({root:ROOT,folder:target}));}finally{unlock();}return;}throw Error('Unknown Drive command');}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error('[DRIVE]',redactSecrets(e.message));process.exitCode=1});
