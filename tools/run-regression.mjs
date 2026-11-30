/** Same regression suite, live heartbeat, complete TAP log; no shell or fake percentage. */
import {randomUUID} from 'node:crypto';
import {trackWorkspaceChild} from './production-lock.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {ROOT} from './menu-helper.mjs';
import {ensureExportDirs} from './export-paths.mjs';

export function discoverRegressionTests(root=ROOT){
 const found=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const f=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Linked regression path: '+f);if(e.isDirectory())walk(f);else if(e.isFile()&&e.name.endsWith('.test.mjs'))found.push(f);}}
 walk(path.join(root,'tests'));return found;
}
export async function runRegression({root=ROOT,tests,logFile,verbose=false,output=process.stdout,heartbeatMs=5000}={}){
 tests??=discoverRegressionTests(root);
 if(!tests.length)throw Error('No regression tests');
 if(!logFile)throw Error('Regression log path required');
 fs.appendFileSync(logFile,`\n=== Regression test ${new Date().toISOString()} ===\n`);
 const start=Date.now(), summary={}, failures=[];
 let completed=0,tail='',frame=0,lastLength=0,writeError,spawnError;
 const tty=Boolean(output.isTTY)&&!verbose;
 const clear=()=>{if(tty&&lastLength){output.write('\r'+' '.repeat(lastLength)+'\r');lastLength=0;}};
 const line=s=>{clear();output.write(s+'\n');};
 const progress=()=>{const secs=Math.floor((Date.now()-start)/1000);const s=`[TEST] ${tty?['|','/','-','\\'][frame++%4]+' ':''}Sedang proses... ${completed} hasil tercatat | ${secs}s`;if(tty){clear();output.write(s);lastLength=s.length;}else line(s);};
 const parse=s=>{const result=/^(not ok|ok) \d+ - (.*)$/.exec(s);if(result){completed++;if(result[1]==='not ok'&&failures.length<5)failures.push(result[2].slice(0,240));}const count=/^# (tests|pass|fail|cancelled|skipped|todo) (\d+)\s*$/.exec(s);if(count)summary[count[1]]=Number(count[2]);};
 if(fs.existsSync(path.join(root,'ENGINE-ONLY.json')))line('[TEST] Engine-only distribution: smoke subset, bukan regression Master penuh.');
 line(`[TEST] ${tests.length} file pengujian | log: ${logFile}`);
 if(!verbose)progress();
 // A nested fixture must launch an independent test runner, not inherit the parent test IPC mode.
 const env={...process.env};delete env.NODE_TEST_CONTEXT;
 const child=spawn(process.execPath,['--test','--test-reporter=tap',...tests],{cwd:root,env,stdio:['ignore','pipe','pipe'],windowsHide:true,shell:false});
 trackWorkspaceChild(root,child);
 let interrupted=false;const stop=()=>{if(interrupted)return;interrupted=true;try{child.kill('SIGTERM')}catch{}};process.on('SIGINT',stop);process.on('SIGTERM',stop);
 const timer=verbose?null:setInterval(progress,tty?250:heartbeatMs);
 function capture(chunk,stream){try{fs.appendFileSync(logFile,chunk);}catch(e){writeError??=e;child.kill();}if(verbose)output.write(chunk);if(stream==='stdout'){tail+=chunk;let at;while((at=tail.indexOf('\n'))>=0){parse(tail.slice(0,at).replace(/\r$/,''));tail=tail.slice(at+1);}}}
 // setEncoding keeps UTF-8 characters intact across pipe chunks.
 child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
 child.stdout.on('data',c=>capture(c,'stdout'));child.stderr.on('data',c=>capture(c,'stderr'));
 child.on('error',e=>{spawnError=e;});
 const {code,signal}=await new Promise(resolve=>child.once('close',(code,signal)=>resolve({code,signal})));
 process.off('SIGINT',stop);process.off('SIGTERM',stop);
 if(timer)clearInterval(timer);clear();if(tail)parse(tail);
 const complete=['tests','pass','fail','cancelled','skipped','todo'].every(k=>Number.isInteger(summary[k]))&&summary.tests===summary.pass+summary.fail+summary.cancelled+summary.skipped+summary.todo;
 const ok=!interrupted&&code===0&&!signal&&!spawnError&&!writeError&&complete&&summary.fail===0&&summary.cancelled===0;
 const detail=complete?`${summary.tests} test | ${summary.pass} pass | ${summary.fail} fail | ${summary.skipped} skip | ${summary.cancelled} cancelled | ${summary.todo} todo`:'Ringkasan TAP tidak lengkap';
 try{fs.appendFileSync(logFile,`\nexit=${code} signal=${signal??'-'}\n${spawnError?.message??''}${writeError?.message??''}\n`);}catch(e){writeError??=e;}
 const success=ok&&!writeError;
 line(`[${success?'PASS':'GAGAL'}] Regression ${success?'selesai':'gagal'}: ${detail} | ${Math.floor((Date.now()-start)/1000)}s`);
 if(!success){for(const failure of failures)line('[FAILED] '+failure);if(signal||spawnError||writeError)line('[ERROR] '+(writeError?.message??spawnError?.message??signal));line('Log lengkap: '+logFile);}
 return {ok:success,summary,failures,code,signal};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{
  const args=process.argv.slice(2);if(args.length&&!(args.length===2&&args[0]==='--log'))throw Error('Usage: run-regression.mjs [--log path]');
  const logFile=args[1]??path.join(ensureExportDirs().logs,'Studio-regression-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,8)+'.log');
  if(!args.length)fs.writeFileSync(logFile,'');
  const r=await runRegression({logFile,verbose:process.env.MG_VERBOSE_TESTS==='1'});process.exitCode=r.ok?0:1;
 }catch(e){console.error('[GAGAL] Regression: '+e.message);process.exitCode=1;}
}
