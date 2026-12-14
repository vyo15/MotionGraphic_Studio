/** Editing evidence only. Native Webpack emits the receipt; no additional server or video layer. */
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash,randomUUID} from 'node:crypto';
import {projectFolders} from './project-paths.mjs';
import {readHint,writeHint} from './startup-runtime-cache.mjs';
export const revisionAsset='__mg-studio-revision.json';
export const studioPort=3000;
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const receiptFile=root=>path.join(root,'tmp','studio-source-revision.json');
const nativeBuildFile=root=>path.join(root,'tmp','studio-native-build.json');
const rel=(root,file)=>path.relative(root,file).split(path.sep).join('/');
export function sourceSnapshot(root){
 root=fs.realpathSync(root);const files=Object.create(null);
 function walk(f){
  let s;try{s=fs.lstatSync(f)}catch(e){if(e.code==='ENOENT')return;throw e}
  if(s.isSymbolicLink())throw Error('Linked Studio source: '+rel(root,f));
  if(s.isDirectory()){for(const n of fs.readdirSync(f).sort())walk(path.join(f,n));return;}
  if(!s.isFile())throw Error('Unsafe Studio source: '+rel(root,f));
  const before=fs.statSync(f,{bigint:true});const bytes=fs.readFileSync(f);const after=fs.statSync(f,{bigint:true});
  if(['ino','size','mtimeNs','ctimeNs'].some(k=>before[k]!==after[k]))throw Error('Studio source changed while reading: '+rel(root,f));
  files[rel(root,f)]=sha(bytes);
 }
 for(const n of ['src','tools','contracts','package.json','package-lock.json','tsconfig.json','templates/production-toolkit/src','templates/addon-starter/src'])walk(path.join(root,n));
 for(const p of projectFolders(root)){if(!fs.existsSync(p.manifest))continue;walk(p.manifest);walk(path.join(p.dir,'src'));}
 const sorted=Object.fromEntries(Object.entries(files).sort(([a],[b])=>a<b?-1:a>b?1:0));
 return {revision:sha(JSON.stringify(sorted)),files:sorted};
}
export function revisionChanges(previous,current){return [...new Set([...Object.keys(previous??{}),...Object.keys(current)])].sort().filter(p=>previous?.[p]!==current[p]).map(p=>({path:p,kind:!Object.hasOwn(current,p)?'REMOVED':!Object.hasOwn(previous??{},p)?'ADDED':'MODIFIED'}));}
// Windows wildcard binds can succeed despite an existing specific-address listener.
// Inspect numeric local TCP endpoints, not translated state names, remote ports or UDP.
export function windowsListeningPort(output,port){
 return output.split(/\r?\n/).some(line=>{
  const [protocol,local,remote,,pid]=line.trim().split(/\s+/);
  return protocol?.toUpperCase()==='TCP'&&/^\d+$/.test(pid??'')&&Number(pid)>0&&Number(local?.match(/:(\d+)$/)?.[1])===port&&(/^(?:0\.0\.0\.0|\[::\]):0$/.test(remote??''));
 });
}
export async function assertStudioPortFree(port=studioPort){
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid Studio port');
 const unavailable=reason=>Error(`Port ${port} tidak tersedia (${reason}); tutup server terkait. Tidak ada proses dihentikan.`);
 const inspectWindows=async()=>{
  if(process.platform!=='win32')return;
  let result;try{
   const systemRoot=process.env.SystemRoot||process.env.WINDIR;
   if(!systemRoot||!path.isAbsolute(systemRoot))throw Error('SystemRoot missing');
   result=await promisify(execFile)(path.join(systemRoot,'System32','netstat.exe'),['-ano'],{windowsHide:true,timeout:10000,maxBuffer:8*1024*1024,encoding:'utf8'});
  }catch(e){throw unavailable('Windows TCP inventory unavailable: '+(e.code??e.message));}
  if(windowsListeningPort(result.stdout,port))throw unavailable('TCP listener already exists');
 };
 const probe=host=>new Promise((resolve,reject)=>{const server=net.createServer();server.once('error',e=>reject(unavailable(e.code??e.message)));server.listen({host,port,exclusive:true},()=>server.close(e=>e?reject(unavailable(e.code??e.message)):resolve()));});
 // No socket is reused or killed. The OS still has final authority at actual Studio bind;
 // these read-only checks are not a reservation and cannot eliminate the check/start race.
 await inspectWindows();
 await probe('127.0.0.1');
 await probe('0.0.0.0');
 await inspectWindows();
}
// Attest only modules in the Master/project source graph, not node_modules or media.
export function studioSourceModule(root,file){
 const p=rel(root,file);return ['src/','tools/','contracts/','templates/production-toolkit/src/','templates/addon-starter/src/'].some(prefix=>p.startsWith(prefix))||/^projects\/(?:[^/]+\/){1,2}(?:src\/.+|motiongraphic-video\.json)$/.test(p);
}
export function studioBuildPlugin(root,session,{disableCache=false}={}){
 root=fs.realpathSync(root);
 return {apply(compiler){
  // Pinned 4.0.549 constructs Studio webpackConfig without enableCaching.
  // Plugin apply runs before WebpackOptionsApply, so enforce the intended policy here.
  if(disableCache)compiler.options.cache=false;
  else if(compiler.options.cache&&typeof compiler.options.cache==='object')compiler.options.cache.version=sourceSnapshot(root).revision;

  const builds=new WeakMap();
  let initial;compiler.hooks.beforeCompile.tap('MGStudioRevision',()=>{initial=sourceSnapshot(root);});
  compiler.hooks.thisCompilation.tap('MGStudioRevision',compilation=>{
   const before=initial;
   compiler.webpack.NormalModule.getCompilationHooks(compilation).loader.tap('MGStudioRevision',(context,module)=>{
    context.mgRecordSourceDigest=digest=>{module.buildInfo.mgSourceDigest=digest;};
   });
   compilation.hooks.processAssets.tap({name:'MGStudioRevision',stage:compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT},()=>{
    const after=sourceSnapshot(root);
    const observed=new Set(),mismatched=new Set();
    for(const module of compilation.modules){
     const file=module.resourceResolveData?.path??module.resource?.split('?')[0];
     if(typeof file!=='string'||!path.isAbsolute(file)||!studioSourceModule(root,file))continue;
     const p=rel(root,file);observed.add(p);
     if(!after.files[p]||module.buildInfo?.mgSourceDigest!==after.files[p])mismatched.add(p);
    }
    // Whole source inventory is not a claim that all files are used by a composition.
    const compiledFiles=[...observed].sort();
    const data={schemaVersion:1,session,buildId:randomUUID(),compiledGraph:sha(JSON.stringify(compiledFiles)),revision:after.revision,stable:before?.revision===after.revision,compiledInputs:observed.size,mismatchedInputs:mismatched.size,entryObserved:observed.has('src/index.ts')&&observed.has('src/Root.tsx')};
    builds.set(compilation,{data,compiledFiles});
    compilation.emitAsset(revisionAsset,new compiler.webpack.sources.RawSource(JSON.stringify(data)));
   });
  });
  // Remotion filters its optional dependencies after compilation; use final stats, not raw pre-emit errors.
  // Keep final proof private to the workspace and tie it to the exact served asset build ID.
  compiler.hooks.done.tap('MGStudioRevision',stats=>{
   const build=builds.get(stats.compilation);if(!build)return;
   try{writeHint(nativeBuildFile(root),{...build.data,compiledFiles:build.compiledFiles,errors:stats.compilation.errors.length,hasErrors:stats.hasErrors()});}
   catch(e){console.warn('[STUDIO REVISION] Native receipt not saved: '+e.message);}
  });
 }};
}
export function checkBuildReceipt(receipt,session,snapshot,final){
 return Boolean(receipt?.schemaVersion===1&&receipt.session===session&&receipt.stable===true&&receipt.mismatchedInputs===0&&receipt.entryObserved===true&&Number.isSafeInteger(receipt.compiledInputs)&&receipt.compiledInputs>0&&receipt.revision===snapshot.revision&&typeof receipt.buildId==='string'&&receipt.buildId.length===36&&final?.errors===0&&final.hasErrors===false&&Array.isArray(final.compiledFiles)&&final.compiledFiles.length===receipt.compiledInputs&&receipt.compiledGraph===sha(JSON.stringify(final.compiledFiles))&&Object.keys(receipt).every(k=>receipt[k]===final[k]));
}
export async function readServedReceipt(port=studioPort){
 const response=await fetch(`http://127.0.0.1:${port}/${revisionAsset}?v=${randomUUID()}`,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(2500)});
 if(!response.ok)throw Error('HTTP '+response.status);
 const reader=response.body?.getReader();if(!reader)throw Error('Missing Studio receipt body');
 const chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192)throw Error('Invalid Studio receipt size');chunks.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export function studioHandoffEvidence(root){
 try{const data=readHint(receiptFile(root))?.data;if(!hex(data?.revision)||!data.files||!Number.isSafeInteger(data.compiledInputs))return {status:'NOT_OBSERVED',browser:'NOT_VERIFIED'};
  const now=sourceSnapshot(root),final=readHint(nativeBuildFile(root))?.data;const status=now.revision!==data.revision?'SOURCE_CHANGED_SINCE_LAST_BUILD':final?.buildId===data.buildId&&final?.session===data.session&&final?.revision===data.revision&&final?.hasErrors===false&&final?.errors===0?'LAST_NATIVE_BUILD_MATCH':'LAST_BUILD_NOT_CONFIRMED';return {status,revision:now.revision,lastObservedRevision:data.revision,compiledInputs:data.compiledInputs,changedFiles:revisionChanges(data.files,now.files).length,browser:'NOT_VERIFIED',scope:'Source/config only; assets and actual playback separate'};
 }catch{return {status:'UNAVAILABLE',browser:'NOT_VERIFIED'};}
}
export function prepareStudioRevision(root,{log=console.log}={}){
 const start=sourceSnapshot(root),old=readHint(receiptFile(root))?.data;
 const changes=revisionChanges(old?.files,start.files),session=/^[a-f0-9-]{36}$/i.test(process.env.MG_STUDIO_SESSION??'')?process.env.MG_STUDIO_SESSION:randomUUID();
 const previousBuild=readHint(nativeBuildFile(root))?.data;
 const disableCache=old?.revision!==start.revision||!old?.buildId||previousBuild?.buildId!==old.buildId||previousBuild?.session!==old.session||previousBuild?.hasErrors!==false||previousBuild?.errors!==0;
 log(`[SOURCE REVISION] ${start.revision} | ${old?changes.length+' file changed':'first observation'} | cache ${disableCache?'bypass':'normal'}`);
 for(const c of changes.slice(0,40))log(`[SOURCE ${c.kind}] ${c.path}`);if(changes.length>40)log(`[SOURCE REVISION] ${changes.length-40} additional changes`);
 const args=['--force-new','--ipv4','--webpack-poll','1000','--config','tools/studio-remotion.config.ts',...(disableCache?['--bundle-cache=false']:[])];
 return {session,args,start,disableCache};
}
export function observeStudioRevision(root,session,{log=console.log,warn=console.warn,intervalMs=3000,read=readServedReceipt}={}){
 let previous=readHint(receiptFile(root))?.data?.files;
 let stopped=false,busy=false,last=null,lastBuild=null,matched=false,unmatchedAt=Date.now(),reported=false;
 async function tick(){if(stopped||busy)return;busy=true;try{
  const r=await read();if(stopped)return;const now=sourceSnapshot(root);
  const final=readHint(nativeBuildFile(root))?.data;if(!checkBuildReceipt(r,session,now,final))throw Error('Native build/session revision mismatch');
  if(lastBuild!==r.buildId){if(previous){const graph=new Set(final.compiledFiles);for(const c of revisionChanges(previous,now.files).filter(c=>c.kind!=='REMOVED'&&/^(?:projects|src)\//.test(c.path)&&!graph.has(c.path)).slice(0,40))warn('[SOURCE NOT IN COMPILED GRAPH] '+c.path+'; verify import/composition if this file was intended to render.');}previous=now.files;writeHint(receiptFile(root),{...now,compiledInputs:r.compiledInputs,session,buildId:r.buildId});lastBuild=r.buildId;}
  if(last!==now.revision||reported){last=now.revision;log(`[STUDIO REVISION MATCH] ${last} | native bundle served | browser/composition NOT VERIFIED`);}
  matched=true;unmatchedAt=Date.now();reported=false;
 }catch(e){if(!stopped&&Date.now()-unmatchedAt>20000&&!reported){reported=true;warn('[STUDIO REVISION PENDING] '+e.message+'; jangan anggap preview terbaru. Cek log native, tutup Studio lalu npm run dev.');}}finally{busy=false;}}
 const timer=setInterval(tick,intervalMs);timer.unref();void tick();
 return {close(){stopped=true;clearInterval(timer);},hasMatched:()=>matched};
}
