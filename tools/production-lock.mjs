/** Exclusive local lease. Atomic publication, token-scoped recovery, fail closed on uncertainty. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
const host=os.hostname();
const safeToken=t=>typeof t==='string'&&t.length>0&&t.length<=128;
const digest=t=>createHash('sha256').update(t).digest('hex').slice(0,24);
function directory(dir){fs.mkdirSync(dir,{recursive:true});const s=fs.lstatSync(dir);if(!s.isDirectory()||s.isSymbolicLink())throw Error('Unsafe lock directory: '+dir);}
function processTable(){
 if(process.platform==='win32'){
  const exe=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
  const r=spawnSync(exe,['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; @(Get-CimInstance Win32_Process | ForEach-Object { [pscustomobject]@{pid=[int]$_.ProcessId; parent=[int]$_.ParentProcessId; birth=$(if($_.CreationDate){$_.CreationDate.ToUniversalTime().ToString('o')}else{$null})} }) | ConvertTo-Json -Compress"],{encoding:'utf8',timeout:10000,windowsHide:true,maxBuffer:8*1024*1024});
  if(r.status!==0||r.error)return null;
  try{const v=JSON.parse(r.stdout);return new Map([v].flat().map(p=>[p.pid,p]));}catch{return null;}
 }
 if(process.platform==='linux'){
  const out=new Map();try{for(const name of fs.readdirSync('/proc').filter(n=>/^\d+$/.test(n))){try{const s=fs.readFileSync('/proc/'+name+'/stat','utf8'),a=s.slice(s.lastIndexOf(')')+2).split(' ');if(a[0]!=='Z')out.set(+name,{pid:+name,parent:+a[1],birth:a[19]});}catch(e){if(!['ENOENT','ESRCH','EACCES'].includes(e.code))return null;}}return out;}catch{return null;}
 }
 return null;
}
let ownBirth;
function birth(){if(ownBirth===undefined)ownBirth=processTable()?.get(process.pid)?.birth??null;return ownBirth;}
function readLock(file){try{const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink()||s.size>16384)return {status:'UNKNOWN',reason:'unsafe lock file'};const record=JSON.parse(fs.readFileSync(file,'utf8'));if(!Number.isInteger(record.pid)||record.pid<=0||!safeToken(record.token))return {status:'UNKNOWN',reason:'invalid owner record'};return {record};}catch(e){return e.code==='ENOENT'?{status:'FREE'}:{status:'UNKNOWN',reason:e.message};}}
/** No PID killing. Permission failure, foreign host and uninspectable descendants block recovery. */
export function inspectLockFile(file){
 const state=readLock(file);if(state.status)return state;const r=state.record;
 if(r.host&&r.host!==host)return {...state,status:'UNKNOWN',reason:'different host'};
 let exists=true;try{process.kill(r.pid,0);}catch(e){if(e.code==='ESRCH')exists=false;else return {...state,status:'UNKNOWN',reason:'owner probe '+e.code};}
 if(exists&&!r.birth)return {...state,status:'ACTIVE',reason:'PID exists (legacy or birth unavailable)'};
 const table=processTable();if(!table)return {...state,status:exists?'ACTIVE':'UNKNOWN',reason:'process tree unavailable'};
 const current=table.get(r.pid);
 if(exists&&(!current?.birth||current.birth===r.birth))return {...state,status:'ACTIVE',reason:'owner alive'};
 // Windows can retain parent IDs after exit. Also check registered inherited members
 // and Linux processes with inherited session marker even if reparented.
 const members=memberRecords(file,r.token);
 if(members===null)return {...state,status:'UNKNOWN',reason:'member records unreadable'};
 for(const m of members){const p=table.get(m.pid);if(p&&(!m.birth||!p.birth||m.birth===p.birth))return {...state,status:'ACTIVE',reason:'inherited worker PID '+m.pid};}
 const parents=new Set([r.pid,...members.map(m=>m.pid)]);
 if([...table.values()].some(p=>parents.has(p.parent)&&p.pid!==process.pid))return {...state,status:'ACTIVE',reason:'possible surviving child of lease owner/worker'};
 const base=path.basename(file),key=base==='workspace.lock'?'MG_WORKSPACE_TOKEN':base==='.qa-active.lock'?'MG_QA_TOKEN':/^[a-z-]+\.lock$/.test(base)?'MG_LEASE_'+base.slice(0,-5).replaceAll('-','_').toUpperCase():null;
 if(process.platform==='linux'&&key){
  const marker=Buffer.from(key+'='+r.token+'\0');
  for(const p of table.values()){if(p.pid===process.pid)continue;try{if(fs.readFileSync('/proc/'+p.pid+'/environ').includes(marker))return {...state,status:'ACTIVE',reason:'surviving lease child PID '+p.pid};}catch{}}
 }
 return {...state,status:'STALE',reason:exists?'PID reused (birth differs)':'owner exited'};
}
function memberDir(file,token){return file+'.members-'+digest(token);}
function memberRecords(file,token){const dir=memberDir(file,token);try{const st=fs.lstatSync(dir);if(!st.isDirectory()||st.isSymbolicLink())return null;return fs.readdirSync(dir).filter(n=>n.endsWith('.json')).map(n=>{const r=readLock(path.join(dir,n));if(!r.record)throw Error('Invalid member');return r.record;});}catch(e){return e.code==='ENOENT'?[]:null;}}
function publish(file,record){const temp=file+'.new-'+randomUUID();try{fs.writeFileSync(temp,JSON.stringify(record),{flag:'wx'});fs.linkSync(temp,file);}finally{fs.rmSync(temp,{force:true});}}
function ownedRelease(file,token){let released=false;return ()=>{if(released)return;const s=readLock(file);if(s.record?.token===token)try{fs.unlinkSync(file);}catch(e){if(e.code!=='ENOENT')throw e;}released=true;};}
export function acquireLockFile(file,{kind=path.basename(file),depth=0}={}){
 directory(path.dirname(file));const token=randomUUID();const record={pid:process.pid,token,host,birth:birth(),started:Date.now(),kind};
 for(let attempt=0;attempt<4;attempt++){
  try{publish(file,record);return {token,release:ownedRelease(file,token)};}catch(e){if(e.code!=='EEXIST')throw e;}
  const old=inspectLockFile(file);if(old.status==='FREE')continue;
  if(old.status!=='STALE'||depth>=8)throw Object.assign(Error(`Operasi ${kind}: ${old.status} ${file}; ${old.reason??''}${old.record?' (PID '+old.record.pid+')':''}. Tutup proses terkait atau jalankan npm run doctor.`),{code:'LOCK_BUSY',lockStatus:old.status});
  // Each stale generation has its own exclusive recovery guard. A crashed guard
  // can itself be recovered using the same protocol. Recheck token inside guard.
  const guard=acquireLockFile(file+'.recover-'+digest(old.record.token),{kind:'recovery',depth:depth+1});
  try{const now=inspectLockFile(file);if(now.status==='STALE'&&now.record.token===old.record.token){fs.unlinkSync(file);console.warn(`[LOCK] Recovered ${kind} (PID ${old.record.pid}: ${now.reason})`);}}finally{guard.release();}
 }
 throw Object.assign(Error('Lock contention: '+file),{code:'LOCK_BUSY'});
}
export function lockPath(root,name){return path.join(root,'tmp',name+'.lock');}
export function acquireProductionLock(root,name){const lease=acquireLockFile(lockPath(root,name),{kind:name});const key='MG_LEASE_'+name.replaceAll('-','_').toUpperCase(),old=process.env[key];process.env[key]=lease.token;return ()=>{lease.release();if(process.env[key]===lease.token){if(old===undefined)delete process.env[key];else process.env[key]=old;}};}
function registerMember(file,session,pid,identity){
 const dir=memberDir(file,session);directory(dir);const member=path.join(dir,pid+'-'+randomUUID()+'.json'),token=randomUUID();
 publish(member,{pid,token,host,birth:identity??null,started:Date.now()});
 return ()=>{ownedRelease(member,token)();try{fs.rmdirSync(dir);}catch(e){if(!['ENOENT','ENOTEMPTY','EEXIST'].includes(e.code))throw e;}};
}
function pendingMembers(file,session){
 const members=memberRecords(file,session);if(members===null)return true;if(!members.length)return false;
 const table=processTable();if(!table)return true;
 const parents=new Set(members.map(m=>m.pid));
 if(process.platform==='linux'){const marker=Buffer.from('MG_WORKSPACE_TOKEN='+session+'\0');for(const p of table.values()){if(p.pid===process.pid)continue;try{if(fs.readFileSync('/proc/'+p.pid+'/environ').includes(marker))return true;}catch{}}}
 return members.some(m=>{const p=table.get(m.pid);return p&&m.pid!==process.pid&&(!m.birth||!p.birth||m.birth===p.birth);})||[...table.values()].some(p=>parents.has(p.parent)&&p.pid!==process.pid);
}
/** Register real async children before waiting; retain uncertain orphan evidence on abnormal close. */
export function trackWorkspaceChild(root,child){
 const file=lockPath(root,'workspace'),session=process.env.MG_WORKSPACE_TOKEN;
 if(!child.pid||!session||process.env.MG_WORKSPACE_ROOT!==path.resolve(root)||readLock(file).record?.token!==session)return child;
 const pid=child.pid,identity=processTable()?.get(pid)?.birth??null,release=registerMember(file,session,pid,identity);
 child.once('close',(code,signal)=>{
  try{
   if(code===0&&!signal){release();return;}
   // Keep this record on abnormal close so an orphan can be checked later.
   // It cannot block a new operation if every recorded worker is gone.
  }catch(e){console.warn('[LOCK] Worker evidence retained: '+e.message);}
 });
 return child;
}
/** Child CLI may join only the exact inherited parent workspace session. */
export function enterWorkspace(root){
 const file=lockPath(root,'workspace'),canonical=path.resolve(root),oldToken=process.env.MG_WORKSPACE_TOKEN,oldRoot=process.env.MG_WORKSPACE_ROOT;
 const state=readLock(file);let release;
 if(oldRoot===canonical&&oldToken&&state.record?.token===oldToken){
  // Serialize join with stale recovery for this generation; never join a replacement.
  const guard=acquireLockFile(file+'.recover-'+digest(oldToken),{kind:'workspace join'});
  try{if(readLock(file).record?.token!==oldToken)throw Error('Workspace session changed');release=registerMember(file,oldToken,process.pid,birth());}finally{guard.release();}
 }else{
  const lease=acquireLockFile(file,{kind:'workspace'});process.env.MG_WORKSPACE_TOKEN=lease.token;process.env.MG_WORKSPACE_ROOT=canonical;
  release=()=>{
   if(pendingMembers(file,lease.token))console.warn('[LOCK] Workspace retained: worker still active or status uncertain; next guarded operation checks recovery.');
   else lease.release();
   if(oldToken===undefined)delete process.env.MG_WORKSPACE_TOKEN;else process.env.MG_WORKSPACE_TOKEN=oldToken;
   if(oldRoot===undefined)delete process.env.MG_WORKSPACE_ROOT;else process.env.MG_WORKSPACE_ROOT=oldRoot;
  };
 }
 let done=false;const close=()=>{if(done)return;done=true;process.off('exit',close);release();};process.once('exit',close);return close;
}
export function workspaceStatus(root){return inspectLockFile(lockPath(root,'workspace'));}
