/** Daily regression receipts only. Never a production, render, ASR or ACC receipt. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash,randomUUID} from 'node:crypto';
import {runtimeHashMemo,readHint,writeHint,EDITING_CACHE_AGE} from './startup-runtime-cache.mjs';
import {discoverRegressionTests,runRegression,completeSummary,startupReceiptDir,invalidateStartupReceipt} from './run-regression.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const buffer=Buffer.allocUnsafe(1024*1024);
const readHash=f=>{const h=createHash('sha256'),fd=fs.openSync(f,'r');try{let n;while((n=fs.readSync(fd,buffer,0,buffer.length,null))>0)h.update(buffer.subarray(0,n));return h.digest('hex');}finally{fs.closeSync(fd);}};
const rel=(root,f)=>path.relative(root,f).split(path.sep).join('/');
// Audited independent files: pure narration/VO semantics, contracts and isolated fixtures.
// All new/unknown files are project-sensitive by default, including tools that read catalog/Root.
const independent=new Set(['tests/narration-silence.test.mjs','tests/regression-progress.test.mjs','tests/startup-qa.test.mjs','tests/startup-runtime-cache.test.mjs','tests/delivery-scope.test.mjs','tests/shared-static-gates.test.mjs','tests/studio-watch-safety.test.mjs','tests/vo-pacing.test.mjs','tests/expressive-caption-rule.test.mjs']);
const excluded=new Set(['.git','tmp','qa-out','out','exports','coverage','.cache','dist','build','.remotion','.motiongraphic-caption','credential','credentials','.motiongraphic-studio-drive']);
const projectPath=p=>p==='projects'||p.startsWith('projects/')||p==='src/Root.tsx'||p==='src/index.ts'||p==='library/catalog.json'||p==='library/.studio-generated-state.json'||p==='public'||p.startsWith('public/')||p==='PROJECT-LIFECYCLE.json'||p==='library/backups'||p.startsWith('library/backups/');
const isRuntime=p=>p==='node_modules'||p.startsWith('node_modules/');
const isDigest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export const MAX_RECEIPT_AGE=EDITING_CACHE_AGE;
export function fingerprintStartup(root,{media=[],env=process.env,runtimeMemo,runtimeEvidence={},onProgress=()=>{},progressIntervalMs=3000}={}){
 root=fs.realpathSync(root);const groups={engine:[],project:[],runtime:[]};
 const started=Date.now();let last=started,checked=0;
 // Count completed entries, not a guessed percentage. This runs inside the synchronous
 // walk, so terminal updates continue even while the event loop is occupied.
 const progress=(phase,force=false)=>{const now=Date.now();if(!force&&now-last<progressIntervalMs)return;last=now;onProgress({phase,checked,elapsedMs:now-started,...(runtimeMemo?.stats()??{})});};
 progress('scan',true);
 const walk=(dir)=>{for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const f=path.join(dir,e.name),p=rel(root,f);if(dir===root&&(excluded.has(e.name)||/^\.env(?:\.|$)|\.log$|\.zip$|\.enc$|\.pem$|\.key$/i.test(e.name)))continue;
  const group=isRuntime(p)?'runtime':projectPath(p)?'project':'engine';
  if(e.isSymbolicLink()){
   // npm .bin links are expected only when their target remains inside the dependency tree.
   const target=fs.realpathSync(f),prefix=path.join(root,'node_modules')+path.sep;
   if(group!=='runtime'||!target.startsWith(prefix)||!fs.statSync(target).isFile())throw Error('Fingerprint cannot prove linked input: '+p);
   groups[group].push([p,'link',rel(root,target),runtimeMemo?runtimeMemo.hash(target):readHash(target)]);checked++;progress('scan');continue;
  }
  if(e.isDirectory()){if(p==='node_modules/.cache')continue;walk(f);}else if(e.isFile()){groups[group].push([p,group==='runtime'&&runtimeMemo?runtimeMemo.hash(f):readHash(f)]);checked++;progress('scan');}else throw Error('Unsupported fingerprint entry: '+p);
 }};walk(root);
 if(!fs.existsSync(path.join(root,'node_modules'))||!fs.existsSync(path.join(root,'package-lock.json')))throw Error('Locked runtime missing');
 const cfg=Object.entries(env).filter(([k])=>/^(MG_|MOTION|NODE_|NPM_CONFIG_|PATH$|PATHEXT$|SYSTEMROOT$|LOCALAPPDATA$|PROGRAMFILES|HOME$|USERPROFILE$|TEMP$|TMP$|LANG$|LC_|CI$)/i.test(k)&&!/^MG_(WORKSPACE_|QA_TOKEN$|LEASE_)/i.test(k)).sort(([a],[b])=>a.localeCompare(b));
 const external=[process.execPath,...media,env.MG_TEST_CHROMIUM].filter(Boolean).map(f=>[fs.realpathSync(f),runtimeMemo?runtimeMemo.hash(fs.realpathSync(f)):readHash(f)]);
 groups.runtime.push(['environment',sha(JSON.stringify(cfg)),os.hostname(),process.version,process.platform,process.arch,external,runtimeEvidence]);
 progress('complete',true);
 return Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,sha(JSON.stringify(v))]));
}
const equal=(a,b)=>a&&b&&['engine','project','runtime'].every(k=>isDigest(a[k])&&a[k]===b[k]);
function validResult(r){return r?.ok===true&&r.code===0&&!r.signal&&completeSummary(r.summary)&&r.summary.fail===0&&r.summary.cancelled===0;}
function validReceipt(r,keys,now){return r?.version===1&&Number.isSafeInteger(r.fullAt)&&now>=r.fullAt&&now-r.fullAt<MAX_RECEIPT_AGE&&r.fingerprint&&['engine','project','runtime'].every(k=>isDigest(r.fingerprint[k]))&&r.files&&Object.keys(r.files).sort().join('\n')===keys.slice().sort().join('\n')&&Object.values(r.files).every(validResult)&&Object.values(r.files).some(f=>f.summary.pass>0);}
export function planStartupRegression({fingerprint,receipt,keys,now=Date.now(),force=false,editing=false,environmentReady=true}){
 // Daily editing is not a production/engine PASS. If optional runtime is
 // pending, avoid an endless full-suite loop; maintenance remains fail-closed.
 if(force||!fingerprint||!validReceipt(receipt,keys,now))return {mode:'FULL',reason:force?'explicit full / environment not verified':'receipt missing, stale or invalid',run:keys,reuse:[]};
 if(receipt.fingerprint.engine!==fingerprint.engine||receipt.fingerprint.runtime!==fingerprint.runtime)return {mode:'FULL',reason:'engine / dependency / environment changed',run:keys,reuse:[]};
 if(editing&&!environmentReady)return {mode:'DEFERRED',reason:'optional runtime pending; matching engine/runtime baseline; current regression PENDING',run:[],reuse:[]};
 const same=equal(fingerprint,receipt.fingerprint);
 // An actual full baseline with matching engine/runtime may permit editing
 // a changed project after the shared static gate. Do not reuse a project
 // PASS, renew the receipt, or pretend that project-sensitive tests ran.
 if(editing&&!same)return {mode:'DEFERRED',reason:'project changed; engine/runtime baseline matches; current project regression PENDING',run:[],reuse:[]};
 const reuse=keys.filter(k=>(same||independent.has(k))&&receipt.files[k].summary.pass>0&&receipt.files[k].summary.skipped===0&&receipt.files[k].summary.todo===0),run=keys.filter(k=>!reuse.includes(k));
 return {mode:run.length?(reuse.length?'SELECTIVE':'FULL'):'REUSE',reason:same?'unchanged; recheck conditional skips/todos':'project changed; all project-sensitive tests required',run,reuse};
}
// Validate both the referenced raw log hash and each stored per-file count against that log.
// TAP diagnostic fields vary by Node version; only stable summary and process exit are used.
function logEvidence(file){const text=fs.readFileSync(file,'utf8'),rows=new Map();let row=null;
 for(const line of text.split(/\r?\n/)){const start=/^=== File (.+) ===$/.exec(line);if(start){const key=start[1].replaceAll('\\','/');if(rows.has(key))throw Error('Duplicate file evidence');row={summary:{},exit:false};rows.set(key,row);continue;}if(!row)continue;const n=/^# (tests|pass|fail|cancelled|skipped|todo) (\d+)\s*$/.exec(line);if(n){if(Object.hasOwn(row.summary,n[1]))throw Error('Duplicate TAP summary');row.summary[n[1]]=Number(n[2]);}if(/^exit=0 signal=-$/.test(line))row.exit=true;}
 return rows;
}
function readReceipt(file){try{const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||st.size>2*1024*1024)return null;const r=JSON.parse(fs.readFileSync(file,'utf8')),checked=new Map();for(const [key,v] of Object.entries(r.files??{})){const e=v.evidence;if(!e||!path.isAbsolute(e.path)||path.dirname(e.path)!==path.dirname(file)||!/^regression-[a-f0-9-]+\.log$/.test(path.basename(e.path))||!isDigest(e.sha256))return null;if(!checked.has(e.path)){const st=fs.lstatSync(e.path);if(!st.isFile()||st.isSymbolicLink())return null;checked.set(e.path,{hash:readHash(e.path),rows:logEvidence(e.path)});}const log=checked.get(e.path),row=log.rows.get(key);if(log.hash!==e.sha256||!row?.exit||!completeSummary(row.summary)||Object.keys(row.summary).some(k=>row.summary[k]!==v.summary?.[k]))return null;}return r;}catch{return null;}}
function publish(file,data){const temp=file+'.new-'+randomUUID();try{fs.writeFileSync(temp,JSON.stringify(data,null,2)+'\n',{flag:'wx'});fs.renameSync(temp,file);}finally{fs.rmSync(temp,{force:true});}}
export async function runStartupRegression({root,sessionLog,force=false,editing=false,environmentReady=false,media=[],runtimeEvidence={},signal,notify=console.log,onActivity=()=>{},runner=runRegression,fingerprintFn=fingerprintStartup,store}={}){
 const tests=discoverRegressionTests(root),keys=tests.map(f=>rel(root,f));if(!keys.length)throw Error('No regression tests');
 const say=s=>{notify('[STARTUP QA] '+s);fs.appendFileSync(sessionLog,'[STARTUP QA] '+s+'\n');};
 let before=null,receipt=null,file=null,memo=null,indexFile=null,indexAt=null;
 const timed=(label,fn)=>{const start=Date.now();try{return fn();}finally{const secs=((Date.now()-start)/1000).toFixed(3);say(`${label}: ${secs}s`);fs.appendFileSync(sessionLog,`[PROFILE] qa/${label} | ${secs}s\n`);}};
 const fingerprint=(label,activeMemo)=>timed(label,()=>fingerprintFn(root,{media,runtimeMemo:activeMemo,runtimeEvidence,onProgress:p=>say(`${label} ${p.phase==='complete'?'complete':'checking'} | ${p.checked} entries | runtime hit ${p.hits??0} / miss ${p.misses??0} | ${(p.elapsedMs/1000).toFixed(1)}s`)}));
 // A successful byte scan can be retained even if regression fails later. A hint is
 // never PASS evidence; it accelerates metadata-qualified runtime hashing only.
 const saveIndex=()=>{if(!indexFile||!memo||indexAt===null)return null;try{const current=readHint(indexFile);if(current?.at===indexAt&&current.sha256===sha(JSON.stringify(memo.entries)))return current.sha256;writeHint(indexFile,memo.entries,indexAt);return readHint(indexFile)?.sha256??null;}catch(e){say('Runtime hash hint not saved: '+e.message);return null;}};
 try{if(!fs.existsSync(path.join(root,'ENGINE-ONLY.json'))){const dir=store??startupReceiptDir(root);fs.mkdirSync(dir,{recursive:true});if(fs.lstatSync(dir).isSymbolicLink())throw Error('Linked receipt store');file=path.join(dir,'receipt.json');receipt=timed('Receipt/TAP validation',()=>readReceipt(file));
 indexFile=path.join(dir,'runtime-hashes.json');const hint=readHint(indexFile),priorPass=validReceipt(receipt,keys,Date.now());
 // When a valid PASS exists, keep its original index binding. Without PASS, a
 // checksum/age-validated index is still an editing-only hash hint, not a receipt.
 const usable=hint&&(!priorPass||hint.sha256===receipt.runtimeIndexSha256)?hint:null;
 indexAt=usable?.at??Date.now();memo=runtimeHashMemo(usable?.data??{},readHash);
 say(usable?'Runtime hash hint available; each file identity will be checked.':'Runtime hash hint missing, expired or mismatched; reading bytes.');
 before=fingerprint('Fingerprint before',memo);say('Runtime hashes: '+JSON.stringify(memo.stats()));}}
 catch(e){say('Cache unavailable; full regression: '+e.message);before=null;file=null;}
 const plan=planStartupRegression({fingerprint:before,receipt,keys,force:force||(!editing&&!environmentReady),editing,environmentReady});say(`${plan.mode} — ${plan.reason} | ${plan.run.length} run / ${plan.reuse.length} reuse`);
 if(signal?.aborted)throw Error('Regression cancelled');
 if(plan.mode==='DEFERRED'){
  say('PENDING — regression not executed and no PASS published. Shared editing gates remain mandatory; use Smart Maintenance / npm test for full QA.');
  return {ok:true,plan,regressionVerified:false};
 }
 if(plan.mode==='REUSE'){
  // Rebind a rebuilt hash hint only after the real fingerprint and existing TAP
  // evidence match. Preserve fullAt and all test evidence; do not renew PASS.
  const indexSha=saveIndex();if(indexSha&&indexSha!==receipt.runtimeIndexSha256)try{publish(file,{...receipt,runtimeIndexSha256:indexSha});}catch(e){say('Receipt binding not updated: '+e.message);}
  say(`REUSED, not re-executed; original full run ${new Date(receipt.fullAt).toISOString()}; ${plan.reuse.length} files / ${Object.values(receipt.files).reduce((n,f)=>n+f.summary.pass,0)} prior PASS; editing only`);return {ok:true,plan};} 
 // Consume old receipt before a new run. Failed or interrupted runs never leave a reusable PASS.
 if(file)fs.rmSync(file,{force:true});else if(store){if(fs.existsSync(store)&&!fs.lstatSync(store).isSymbolicLink())fs.rmSync(path.join(store,'receipt.json'),{force:true});}else invalidateStartupReceipt(root);
 if(before&&file)saveIndex(); // Persist scan only AFTER consuming the old PASS receipt.
 const regressionLog=file?path.join(path.dirname(file),'regression-'+randomUUID()+'.log'):sessionLog;
 const r=await runner({root,tests:plan.run.map(k=>path.join(root,k)),logFile:regressionLog,allowNoPass:plan.reuse.length>0,verbose:process.env.MG_VERBOSE_TESTS==='1',signal,compact:true,output:{isTTY:process.stdout.isTTY,write:chunk=>{onActivity();return process.stdout.write(chunk);}}});
 if(regressionLog!==sessionLog)say('Actual regression log: '+regressionLog);
 if(!r.ok||signal?.aborted)throw Error('Regression test gagal. Log: '+regressionLog);
 const files=Object.fromEntries([...plan.reuse.map(k=>[k,receipt.files[k]]),...plan.run.map(k=>[k,r.files[k]])]);
 if(keys.some(k=>!validResult(files[k]))||!Object.values(files).some(f=>f.summary.pass>0))throw Error('Incomplete regression evidence');
 say(`Coverage: ${keys.length} files (${plan.run.length} executed, ${plan.reuse.length} reused); ${Object.values(files).reduce((n,f)=>n+f.summary.pass,0)} pass incl. reused, ${Object.values(files).reduce((n,f)=>n+f.summary.skipped,0)} skip, ${Object.values(files).reduce((n,f)=>n+f.summary.todo,0)} todo; editing only`);
 if(before&&file&&environmentReady){let after;try{const nextMemo=runtimeHashMemo(memo?.entries??{},readHash);after=fingerprint('Fingerprint after',nextMemo);memo=nextMemo;say('Runtime hashes after: '+JSON.stringify(memo.stats()));}catch(e){say('Receipt not written: '+e.message);}
  if(after&&!equal(before,after)){if(before.engine!==after.engine||before.project!==after.project)throw Error('Source changed during regression; close other operations and retry');say('Runtime changed; receipt not written');}
  else if(after){const fullAt=plan.mode==='FULL'?Date.now():receipt.fullAt;try{const evidence={path:regressionLog,sha256:readHash(regressionLog)};for(const k of plan.run)files[k].evidence=evidence;const runtimeIndexSha256=saveIndex();publish(file,{version:1,fullAt,fingerprint:after,files,runtimeIndexSha256});say('Receipt written; expires 7d from actual full run. Editing metadata hints only; static/production gates unchanged.');}catch(e){say('Receipt not written: '+e.message);}}
 }
 return {ok:true,plan};
}
