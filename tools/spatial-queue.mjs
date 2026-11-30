import {acquireLockFile} from './production-lock.mjs';
/** Cross-process exclusive QA/render lease. No kill of unrelated PID or forced source edits. */
import fs from 'node:fs';import path from 'node:path';import {randomUUID} from 'node:crypto';import {setTimeout as delay} from 'node:timers/promises';
export function qaDirectory(root){const d=path.join(root,'qa-out');if(fs.existsSync(d)&&fs.lstatSync(d).isSymbolicLink())throw Error('Symlink qa-out refused');fs.mkdirSync(d,{recursive:true});return d;}
const alive=pid=>{if(!Number.isInteger(pid)||pid<=0)return true;try{process.kill(pid,0);return true;}catch(e){return e.code!=='ESRCH';}};
export function tryQaLease(root,kind){const file=path.join(qaDirectory(root),'.qa-active.lock');try{const lease=acquireLockFile(file,{kind}),prior=process.env.MG_QA_TOKEN;process.env.MG_QA_TOKEN=lease.token;return {...lease,release(){lease.release();if(process.env.MG_QA_TOKEN===lease.token){if(prior===undefined)delete process.env.MG_QA_TOKEN;else process.env.MG_QA_TOKEN=prior;}}};}catch(e){if(e.code==='LOCK_BUSY')return null;throw e;}}
function waitDirectory(root){const d=path.join(qaDirectory(root),'.qa-waiters');if(fs.existsSync(d)&&fs.lstatSync(d).isSymbolicLink())throw Error('Unsafe QA waiter directory');fs.mkdirSync(d,{recursive:true});return d;}
function waiting(d){const rows=[];for(const name of fs.readdirSync(d).filter(n=>/^\d+-[a-f0-9-]+\.json$/.test(n)).sort()){const file=path.join(d,name);try{if(fs.lstatSync(file).isSymbolicLink())throw Error('Unsafe QA waiter');const row=JSON.parse(fs.readFileSync(file,'utf8'));if(!alive(row.pid))fs.unlinkSync(file);else rows.push(name);}catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e;}}return rows;}
export async function acquireQaLease(root,kind,{waitMs=600000,signal}={}){
 const end=Date.now()+waitMs,d=waitDirectory(root);let ticket;
 try{if(waitMs>0){ticket=String(Date.now()).padStart(14,'0')+'-'+randomUUID()+'.json';fs.writeFileSync(path.join(d,ticket),JSON.stringify({pid:process.pid,kind}),{flag:'wx'});}
  for(;;){if(signal?.aborted)throw Error('QA cancelled');const queue=waiting(d);if(ticket?queue[0]===ticket:queue.length===0){const lease=tryQaLease(root,kind);if(lease)return lease;}if(Date.now()>=end)throw Object.assign(Error('QA BUSY: capture/render already running'),{code:'QA_BUSY'});await delay(Math.min(1000,Math.max(1,end-Date.now())),undefined,{signal});}
 }finally{if(ticket)fs.rmSync(path.join(d,ticket),{force:true});}
}
