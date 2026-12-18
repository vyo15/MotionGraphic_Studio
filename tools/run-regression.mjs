/** One regression runner for dev, maintenance and npm test. File-level progress and bounded workers. */
import {randomUUID,createHash} from 'node:crypto';
import {trackWorkspaceChild,enterWorkspace} from './production-lock.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {availableParallelism,freemem} from 'node:os';
import {spawn,spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {ROOT} from './menu-helper.mjs';
import {ensureExportDirs,exportRoot} from './export-paths.mjs';

export function discoverRegressionTests(root=ROOT){
 const found=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const f=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Linked regression path: '+f);if(e.isDirectory())walk(f);else if(e.isFile()&&e.name.endsWith('.test.mjs'))found.push(f);}}
 walk(path.join(root,'tests'));return found;
}
export const startupReceiptDir=root=>path.join(exportRoot(),'Logs','StartupQA',createHash('sha256').update(fs.realpathSync(root)).digest('hex').slice(0,24));
export function invalidateStartupReceipt(root){const dir=startupReceiptDir(root);try{if(fs.lstatSync(dir).isSymbolicLink())throw Error('Linked receipt store');fs.rmSync(path.join(dir,'receipt.json'),{force:true});}catch(e){if(e.code!=='ENOENT')throw e;}}
const keys=['tests','pass','fail','cancelled','skipped','todo'];
export const completeSummary=s=>s&&keys.every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.tests===s.pass+s.fail+s.cancelled+s.skipped+s.todo;
// Only the child launched by this invocation (and its tree). No arbitrary PID scan/kill.
export function terminateOwnedChild(child){
 if(!child.pid)return;
 if(process.platform==='win32'){
  if(child.exitCode!==null||child.signalCode!==null)return;
  const exe=path.join(process.env.SystemRoot||'C:\\Windows','System32','taskkill.exe');
  const r=spawnSync(exe,['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore',timeout:10000,shell:false});
  if(r.status!==0&&child.exitCode===null)try{child.kill('SIGTERM')}catch{}
 }else try{process.kill(-child.pid,'SIGKILL')}catch(e){if(e.code!=='ESRCH')try{child.kill('SIGKILL')}catch{}}
}
async function executeFile({root,file,logFile,verbose,output,testTimeoutMs,fileTimeoutMs,signal}){
 const summary={},failures=[];let tail='',writeError,spawnError,forced=null,settled=false,watchdog,grace;
 const env={...process.env};delete env.NODE_TEST_CONTEXT;
 fs.appendFileSync(logFile,`\n=== File ${path.relative(root,file)} ===\n`);
 const child=spawn(process.execPath,['--test','--test-concurrency=1',`--test-timeout=${testTimeoutMs}`,'--test-reporter=tap',file],{cwd:root,env,stdio:['ignore','pipe','pipe'],windowsHide:true,shell:false,detached:process.platform!=='win32'});
 const parse=s=>{const result=/^(not ok|ok) \d+ - (.*)$/.exec(s);if(result&&result[1]==='not ok'&&failures.length<5)failures.push(result[2].slice(0,240));const count=/^# (tests|pass|fail|cancelled|skipped|todo) (\d+)\s*$/.exec(s);if(count)summary[count[1]]=Number(count[2]);};
 let finish;const done=new Promise(resolve=>{finish=(code,signal)=>{if(!settled){settled=true;resolve({code,signal});}};child.once('close',finish);});
 const stop=reason=>{if(forced||settled)return;forced=reason;terminateOwnedChild(child);grace=setTimeout(()=>{child.stdout.destroy();child.stderr.destroy();child.unref();finish(null,'WATCHDOG');},15000);};
 const abort=()=>stop('cancelled/global deadline');
 child.on('error',e=>{spawnError=e;});
 function capture(chunk,stream){try{fs.appendFileSync(logFile,chunk);}catch(e){writeError??=e;stop('log write failure');}if(verbose)output.write(chunk);if(stream==='stdout'){tail+=chunk;let at;while((at=tail.indexOf('\n'))>=0){parse(tail.slice(0,at).replace(/\r$/,''));tail=tail.slice(at+1);}}}
 child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');child.stdout.on('data',c=>capture(c,'stdout'));child.stderr.on('data',c=>capture(c,'stderr'));
 try{trackWorkspaceChild(root,child);}catch(e){spawnError=e;stop('workspace tracking failed');}
 signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort();
 watchdog=setTimeout(()=>stop(`file watchdog timeout ${fileTimeoutMs}ms`),fileTimeoutMs);
 const result=await done;clearTimeout(watchdog);clearTimeout(grace);signal.removeEventListener('abort',abort);if(tail)parse(tail);
 const ok=!forced&&result.code===0&&!result.signal&&!spawnError&&!writeError&&completeSummary(summary)&&summary.fail===0&&summary.cancelled===0;
 try{fs.appendFileSync(logFile,`\nexit=${result.code} signal=${result.signal??'-'}\n${forced??''}${spawnError?.message??''}${writeError?.message??''}\n`);}catch(e){writeError??=e;}
 return {...result,ok:ok&&!writeError,summary,failures,reason:forced??spawnError?.message??writeError?.message??null};
}
export function regressionWorkers({platform=process.platform,cpus=availableParallelism(),memory=freemem()}={}){return Math.max(1,Math.min(cpus,platform==='win32'?2:4,Math.max(1,Math.floor(memory/(1024**3)))));}
export async function runRegression({root=ROOT,tests,logFile,verbose=false,output=process.stdout,heartbeatMs=5000,testTimeoutMs=300000,fileTimeoutMs=600000,globalTimeoutMs=1800000,concurrency=regressionWorkers(),allowNoPass=false,signal,compact=false}={}){
 const marker=path.join(root,'CHATGPT-CONTEXT.json');
 if(fs.existsSync(marker)){
  const type=JSON.parse(fs.readFileSync(marker,'utf8')).packageType;
  output.write('[TEST] '+String(type).replace(/[^A-Z_]/g,'')+' | validasi penuh original SFX dibatasi oleh context. FAIL tetap dihitung. Cek log tiap kasus.\n');
 }else output.write('[TEST] Workspace tanpa marker context. Kelengkapan aset mengikuti hasil tes.\n');
 tests??=discoverRegressionTests(root);tests=tests.map(f=>path.resolve(root,f));
 if(!tests.length||new Set(tests).size!==tests.length)throw Error('No regression tests or duplicate files');if(!logFile)throw Error('Regression log path required');
 for(const n of [testTimeoutMs,fileTimeoutMs,globalTimeoutMs,concurrency,heartbeatMs])if(!Number.isSafeInteger(n)||n<1||n>2147483647)throw Error('Invalid regression timeout/concurrency');
 fs.appendFileSync(logFile,`\n=== Regression test ${new Date().toISOString()} ===\nworkers=${concurrency} testTimeoutMs=${testTimeoutMs} fileTimeoutMs=${fileTimeoutMs} globalTimeoutMs=${globalTimeoutMs}\n`);
 const start=Date.now(),summary=Object.fromEntries(keys.map(k=>[k,0])),failures=[],files={},active=new Map(),controller=new AbortController();let next=0,completed=0,frame=0,lastLength=0;
 const tty=Boolean(output.isTTY)&&!verbose&&!(compact&&process.platform==='win32'),clear=()=>{if(tty&&lastLength){output.write('\r'+' '.repeat(lastLength)+'\r');lastLength=0;}},line=s=>{clear();output.write(s+'\n');};
 const progress=()=>{const s=`[TEST] ${tty?['|','/','-','\\'][frame++%4]+' ':''}Sedang proses... ${completed}/${tests.length} file | ${Math.floor((Date.now()-start)/1000)}s | ${[...active].map(([f,t])=>path.basename(f)+' '+Math.floor((Date.now()-t)/1000)+'s').join(', ')||'-'}`;if(tty){clear();output.write(s);lastLength=s.length;}else line(s);};
 if(fs.existsSync(path.join(root,'ENGINE-ONLY.json')))line('[TEST] Engine-only distribution: smoke subset, bukan regression Master penuh.');
 line(`[TEST] ${tests.length} file pengujian | ${concurrency} worker | timeout Node ${testTimeoutMs}ms | log: ${logFile}`);
 // Create log storage before timers/listeners so an IO failure cannot leave a heartbeat running.
 const parts=logFile+'.parts-'+randomUUID();fs.mkdirSync(parts);
 const stop=()=>controller.abort(),external=()=>stop();process.on('SIGINT',stop);process.on('SIGTERM',stop);signal?.addEventListener('abort',external,{once:true});if(signal?.aborted)stop();
 const deadline=setTimeout(stop,globalTimeoutMs),timer=verbose?null:setInterval(progress,tty?Math.min(heartbeatMs,1000):heartbeatMs);
 try{
  if(!verbose)progress();
  async function worker(){while(!controller.signal.aborted&&next<tests.length){const i=next++,file=tests[i],rel=path.relative(root,file).split(path.sep).join('/'),part=path.join(parts,String(i)+'.tap');active.set(file,Date.now());let r;
   try{r=await executeFile({root,file,logFile:part,verbose,output,testTimeoutMs,fileTimeoutMs,signal:controller.signal});}catch(e){r={ok:false,summary:{},failures:[],code:null,signal:null,reason:e.message};}
   try{if(fs.existsSync(part))fs.appendFileSync(logFile,fs.readFileSync(part));}catch(e){r.ok=false;r.reason=e.message;}
   r.durationMs=Date.now()-active.get(file);try{fs.appendFileSync(logFile,`[FILE TIMING] ${rel} | ${r.durationMs}ms\n`);}catch(e){r.ok=false;r.reason=e.message;}files[rel]=r;active.delete(file);completed++;if(completeSummary(r.summary))for(const k of keys)summary[k]+=r.summary[k];failures.push(...r.failures);
   if(!compact||!r.ok||r.durationMs>=10000)line(`[TEST] ${rel} ${r.ok?'DONE':'GAGAL'} | ${(r.durationMs/1000).toFixed(2)}s${r.reason?' — '+r.reason:''}`);
  }}
  await Promise.all(Array.from({length:Math.min(concurrency,tests.length)},worker));
 }finally{clearTimeout(deadline);if(timer)clearInterval(timer);process.off('SIGINT',stop);process.off('SIGTERM',stop);signal?.removeEventListener('abort',external);clear();}
 const complete=completed===tests.length&&Object.values(files).every(r=>completeSummary(r.summary));
 const ok=!controller.signal.aborted&&complete&&Object.values(files).every(r=>r.ok)&&(allowNoPass||summary.pass>0);
 const detail=complete?`${summary.tests} test | ${summary.pass} pass | ${summary.fail} fail | ${summary.skipped} skip | ${summary.cancelled} cancelled | ${summary.todo} todo`:'Ringkasan TAP tidak lengkap';
 // Keep raw file logs on failure for orphan/timeout diagnosis; successful log was merged.
 if(ok)fs.rmSync(parts,{recursive:true,force:true});
 line(`[${ok?'PASS':'GAGAL'}] Regression ${ok?'selesai':'gagal'}: ${detail} | ${Math.floor((Date.now()-start)/1000)}s`);
 if(!ok){if(complete&&summary.pass===0)line('[ERROR] Tidak ada test PASS; regression belum membuktikan readiness.');for(const failure of failures.slice(0,5))line('[FAILED] '+failure);line('Log lengkap: '+logFile+' | per-file: '+parts);}
 const single=tests.length===1?Object.values(files)[0]:null;
 return {ok,summary,failures:failures.slice(0,5),code:single?single.code:ok?0:1,signal:single?.signal??null,files};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{enterWorkspace(ROOT);const args=process.argv.slice(2);if(args.length&&!(args.length===2&&args[0]==='--log'))throw Error('Usage: run-regression.mjs [--log path]');
  const logFile=args[1]??path.join(ensureExportDirs().logs,'Studio-regression-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,8)+'.log');
  invalidateStartupReceipt(ROOT);
  const r=await runRegression({logFile,verbose:process.env.MG_VERBOSE_TESTS==='1'});process.exitCode=r.ok?0:1;
 }catch(e){console.error('[GAGAL] Regression: '+e.message);process.exitCode=1;}
}
