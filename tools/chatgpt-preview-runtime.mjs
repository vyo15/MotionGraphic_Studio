// One Master, native Remotion only. Cache is external; export carries a verified copy.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {resolveNpmCli,inspectDependencies} from './dependency-integrity.mjs';
import {ROOT} from './menu-helper.mjs';
import {exportRoot} from './export-paths.mjs';
import {acquireProductionLock,enterWorkspace,trackWorkspaceChild} from './production-lock.mjs';
import {terminateOwnedChild} from './run-regression.mjs';
import {collectEntries} from './zip-core.mjs';
import {publicNpmDigests,verifyPublicNpmBlob,redactSecrets} from './credential-security.mjs';
import {makeRenderPlan} from './render-plan.mjs';
import {renderVisualProps,encoderFlags,isPreviewProfile,resolveRenderProfile} from './render-profiles.mjs';
import {requireMediaTool} from './media-executables.mjs';
import {masterEntries,entrySignature} from './master-export-inputs.mjs';
import {candidateInventory,createPreviewCandidate,recoverPreviewCandidate} from './preview-candidate.mjs';
import {discoverPlayback} from './audio-inventory.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const fail=s=>{throw Error(s)};
const required=['remotion','@remotion/cli','@remotion/renderer','@remotion/compositor-linux-x64-gnu','@rspack/binding-linux-x64-gnu','@esbuild/linux-x64','react','react-dom'];
const identityKeys=['version','lockSha256','packageSha256','target'];
const schemaVersion=1;
const matches=(a,b)=>identityKeys.every(k=>a?.[k]===b[k]);
const linux=()=>process.platform==='linux'&&process.arch==='x64'&&Boolean(process.report.getReport().header.glibcVersionRuntime);
const regular=(f,max=256*1024**2)=>{const s=fs.lstatSync(f);if(!s.isFile()||s.isSymbolicLink()||!s.size||s.size>max)fail('Invalid runtime file: '+f);return s;};
function directory(f){const s=fs.lstatSync(f);if(!s.isDirectory()||s.isSymbolicLink())fail('Unsafe runtime directory: '+f);}
function checkCancel(signal){if(signal?.aborted)fail('Runtime operation cancelled');}
function run(exe,args,cwd,{timeout=300000,env=process.env}={}){const r=spawnSync(exe,args,{cwd,stdio:'inherit',windowsHide:true,shell:false,timeout,env});if(r.error)throw r.error;if(r.status!==0)fail(`${path.basename(exe)} exited ${r.status}`);}
function npm(args,cwd,options){run(process.execPath,[resolveNpmCli(),...args],cwd,options);}
export function runtimeInfo(root){
 const pkg=read(path.join(root,'package.json')),lock=read(path.join(root,'package-lock.json'));publicNpmDigests(path.join(root,'package-lock.json'));
 if(pkg.name!=='motiongraphic-studio-master'||lock.lockfileVersion!==3)fail('Bukan Master dengan lockfile v3.');
 const version=pkg.dependencies?.remotion;if(!/^\d+\.\d+\.\d+$/.test(version)||pkg.dependencies['@remotion/cli']!==version)fail('Versi Remotion/CLI harus exact dan sama.');
 for(const key of ['dependencies','devDependencies'])if(JSON.stringify(Object.entries(pkg[key]??{}).sort())!==JSON.stringify(Object.entries(lock.packages?.['']?.[key]??{}).sort()))fail('Package/lock mismatch: '+key);
 const entries=Object.entries(lock.packages||{}).filter(([k])=>k);
 for(const [k,v] of entries)if(!k.startsWith('node_modules/')||k.split('/').includes('..')||!/^https:\/\/registry\.npmjs\.org\//.test(v.resolved||'')||!v.integrity||v.link)fail('Lockfile non-public/non-integrity: '+k);
 const allows=(list,value)=>!list||(!list.includes('!'+value)&&(list.every(x=>x.startsWith('!'))||list.includes(value)));
 return {version,lockSha256:hash(path.join(root,'package-lock.json')),packageSha256:hash(path.join(root,'package.json')),target:'linux-x64-glibc',lockedPackages:entries.length,targetCandidates:entries.filter(([,v])=>allows(v.os,'linux')&&allows(v.cpu,'x64')&&allows(v.libc,'glibc')).length};
}
export function runtimeStore(root=ROOT){
 const dest=path.resolve(exportRoot(),'RuntimeCache','linux-x64-glibc');
 let parent=dest;while(!fs.existsSync(parent)&&path.dirname(parent)!==parent)parent=path.dirname(parent);
 const actual=path.resolve(fs.realpathSync(parent),path.relative(parent,dest)),rel=path.relative(fs.realpathSync(root),actual);
 if(!rel||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep)))fail('RuntimeCache must be outside candidate Master');
 // Refuse linked cache-specific directories, even if link target is external.
 for(const p of [path.dirname(dest),dest])if(fs.existsSync(p))directory(p);
 return dest;
}
export const runtimeKey=info=>`${info.version}-${crypto.createHash('sha256').update(JSON.stringify([schemaVersion,...identityKeys.map(k=>info[k])])).digest('hex')}`;
function cacheEvidence(root,cache){
 const allowed=publicNpmDigests(path.join(root,'package-lock.json')),base=path.join(cache,'_cacache','content-v2','sha512'),rows=[];
 directory(cache);directory(path.join(cache,'_cacache'));directory(path.join(cache,'_cacache','content-v2'));directory(base);
 function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const f=path.join(dir,e.name);if(e.isDirectory()){directory(f);walk(f);}else{const rel=path.relative(cache,f).split(path.sep).join('/'),digest=verifyPublicNpmBlob(f,'CHATGPT-PREVIEW/cache/'+rel,allowed);rows.push([rel,digest,regular(f).size]);}}}
 walk(base);if(!rows.length)fail('Public npm package cache empty');
 return {cacheSha256:crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex'),cacheBytes:rows.reduce((n,r)=>n+r[2],0),cacheFiles:rows.length};
}
function compareEvidence(a,b){return ['cacheSha256','cacheBytes','cacheFiles'].every(k=>a[k]===b[k]);}
export function inspectRuntime(root,{store=runtimeStore(root)}={}){
 const info=runtimeInfo(root),dir=path.join(store,runtimeKey(info)),cache=path.join(dir,'cache'),receipt=path.join(dir,'runtime.json');
 try{directory(store);directory(dir);regular(receipt,65536);const r=read(receipt);
  receiptCheck(cache,info);if(r.schemaVersion!==schemaVersion||r.status!=='OFFLINE_DEPENDENCIES_READY'||!matches(r,info)||r.offlineInstallCheck!==true||!compareEvidence(r,cacheEvidence(root,cache)))fail('Runtime cache checksum or identity invalid');
  return {ok:true,status:'OFFLINE_DEPENDENCIES_READY',info,dir,cache,receipt,metadata:r};
 }catch(e){return {ok:false,status:e.code==='ENOENT'?'PENDING':'INVALID',info,dir,reason:e.message};}
}
function verifyTree(root,dir){const lock=read(path.join(root,'package-lock.json'));const allows=(list,v)=>!list||(!list.includes('!'+v)&&(list.every(x=>x.startsWith('!'))||list.includes(v)));const paths=new Set(required.map(n=>'node_modules/'+n));for(const [rel,m] of Object.entries(lock.packages))if(rel&&!m.optional&&!m.devOptional&&allows(m.os,'linux')&&allows(m.cpu,'x64')&&allows(m.libc,'glibc'))paths.add(rel);for(const rel of paths){const p=path.join(dir,rel,'package.json'),expected=lock.packages[rel]?.version;if(!expected||!fs.existsSync(p)||read(p).version!==expected)fail('Missing/wrong target dependency: '+rel);}}
function receiptCheck(dir,info){directory(dir);regular(path.join(dir,'runtime-receipt.json'),65536);const r=read(path.join(dir,'runtime-receipt.json'));if(!matches(r,info)||r.offlineInstallCheck!==true)fail('Runtime receipt mismatch');directory(path.join(dir,'_cacache'));return r;}
function npmConfig(temp){const u=path.join(temp,'user.npmrc'),g=path.join(temp,'global.npmrc');fs.writeFileSync(u,'');fs.writeFileSync(g,'');return [`--userconfig=${u}`,`--globalconfig=${g}`];}
const flags=['--ignore-scripts','--include=dev','--include=optional','--include=peer','--no-audit','--no-fund','--registry=https://registry.npmjs.org/','--fetch-retries=0','--fetch-timeout=45000'];
const targetFlags=['--os=linux','--cpu=x64','--libc=glibc'];
// Read the previous operator-created tar.gz without extracting arbitrary tar paths.
// Only recognized content-addressed public blobs and the identity receipt are copied.
export function recoverLegacyRuntime(root,archive,clean){
 const info=runtimeInfo(root),allowed=publicNpmDigests(path.join(root,'package-lock.json'));regular(archive);
 const data=gunzipSync(fs.readFileSync(archive),{maxOutputLength:512*1024**2});let pos=0,longName=null,paxName=null,receipt=null,count=0;const seen=new Set();
 const str=b=>b.toString('utf8').split('\0')[0];
 const octal=b=>{const v=str(b).trim();if(!/^[0-7]+$/.test(v))fail('Unsupported tar numeric field');return parseInt(v,8);};
 while(pos+512<=data.length){const header=data.subarray(pos,pos+512);pos+=512;if(header.every(x=>x===0))break;
  const size=octal(header.subarray(124,136)),checksum=octal(header.subarray(148,156));let actual=0;for(let i=0;i<512;i++)actual+=i>=148&&i<156?32:header[i];if(actual!==checksum)fail('Legacy tar header checksum mismatch');
  if(!Number.isSafeInteger(size)||size<0||pos+size>data.length)fail('Invalid legacy tar bounds');const body=data.subarray(pos,pos+size);pos+=Math.ceil(size/512)*512;
  const type=String.fromCharCode(header[156]);const prefix=header.subarray(257,263).toString()==='ustar\0'?str(header.subarray(345,500)):'';let name=longName??paxName??(prefix?prefix+'/':'')+str(header.subarray(0,100));
  if(type==='L'){if(size>4096)fail('Legacy tar long name too large');longName=str(body);continue;}
  if(type==='x'){if(size>65536)fail('Legacy tar PAX too large');let off=0;while(off<body.length){const sp=body.indexOf(32,off),len=Number(body.subarray(off,sp).toString());if(sp<off||!Number.isSafeInteger(len)||len<=sp-off||off+len>body.length)fail('Malformed PAX record');const field=body.subarray(sp+1,off+len-1).toString();if(field.startsWith('path='))paxName=field.slice(5);if(field.startsWith('size='))fail('PAX size override unsupported');off+=len;}continue;}
  longName=null;paxName=null;name=name.replace(/^\.\//,'');if(type!=='0'&&type!=='\0')continue;
  if(name==='runtime-receipt.json'){if(receipt||size>65536)fail('Duplicate/oversize legacy runtime receipt');receipt=JSON.parse(body.toString('utf8'));continue;}
  const m=/^_cacache\/content-v2\/sha512\/([a-f0-9]{2})\/([a-f0-9]{2})\/([a-f0-9]{124})$/.exec(name);if(!m)continue;
  const digest=m[1]+m[2]+m[3];if(!allowed.has(digest))continue;if(seen.has(digest)||crypto.createHash('sha512').update(body).digest('hex')!==digest||body[0]!==31||body[1]!==139)fail('Legacy cache blob invalid');seen.add(digest);
  const file=path.join(clean,'_cacache','content-v2','sha512',m[1],m[2],m[3]);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body,{flag:'wx'});count++;
 }
 if(!receipt||!matches(receipt,info)||receipt.offlineInstallCheck!==true||!count)fail('Legacy runtime identity/content mismatch');return count;
}
async function npmBuild(root,args,cwd,{signal,env,timeout=300000}={}){
 checkCancel(signal);const child=spawn(process.execPath,[resolveNpmCli(),...args],{cwd,env,stdio:['ignore','inherit','inherit'],windowsHide:true,shell:false,detached:process.platform!=='win32'});
 let reason=null;const stop=why=>{if(reason)return;reason=why;try{terminateOwnedChild(child);}catch{child.kill();}};
 const abort=()=>stop('Runtime operation cancelled');const timer=setTimeout(()=>stop('npm runtime provisioning timeout'),timeout);
 signal?.addEventListener('abort',abort,{once:true});try{
  const result=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',(code,sig)=>resolve({code,sig}));});
  try{trackWorkspaceChild(root,child);}catch(e){stop('Workspace tracking failed: '+e.message);}
  if(signal?.aborted)abort();const r=await result;if(reason||r.code!==0||r.sig)fail(reason??('npm runtime provisioning failed: '+(r.sig??r.code)));
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
function npmEnv(env=process.env){return Object.fromEntries(Object.entries(env).filter(([k])=>!/^npm_config_|^npm_token$|^node_auth_token$/i.test(k)));}
// Shared production/test invocation: same isolated config, target and offline policy.
export function offlineRuntimeInvocation(temp,cache,env=process.env){return {args:['ci','--offline',...flags,...targetFlags,`--cache=${cache}`,...npmConfig(temp)],env:npmEnv(env)};}
function checkDisk(folder,min){const d=fs.statfsSync(folder,{bigint:true});if(d.bavail*d.bsize<BigInt(min))fail('Insufficient disk for runtime provisioning: '+folder);}
async function buildCache(root,temp,{signal,notify=console.log}={}){
 const info=runtimeInfo(root),work=path.join(temp,'work'),cache=path.join(temp,'cache'),clean=path.join(temp,'clean');fs.mkdirSync(work);fs.mkdirSync(cache);fs.mkdirSync(clean);checkDisk(temp,1024**3);
 for(const f of ['package.json','package-lock.json'])fs.copyFileSync(path.join(root,f),path.join(work,f));
 const config=npmConfig(temp),args=[...flags,...targetFlags,`--cache=${cache}`,...config],env=npmEnv(),offline=path.join(temp,'offline');
 const verifyOffline=async()=>{fs.cpSync(clean,offline,{recursive:true});checkCancel(signal);const invocation=offlineRuntimeInvocation(temp,offline);await npmBuild(root,invocation.args,work,{env:invocation.env,signal});verifyTree(root,work);checkCancel(signal);};
 const legacy=path.join(path.dirname(root),`CHATGPT-PREVIEW-RUNTIME-${info.version}-${info.lockSha256.slice(0,12)}.tar.gz`);let migrated=false;
 if(fs.existsSync(legacy)){try{notify('[CHATGPT RUNTIME] Verifying existing legacy tar.gz (read-only)');recoverLegacyRuntime(root,legacy,clean);await verifyOffline();migrated=true;notify('[CHATGPT RUNTIME] Existing public cache recovered; no download needed');}catch(e){checkCancel(signal);notify('[CHATGPT RUNTIME] Legacy cache not usable; retained. '+redactSecrets(e.message));fs.rmSync(clean,{recursive:true,force:true});fs.mkdirSync(clean);fs.rmSync(offline,{recursive:true,force:true});}}
 if(!migrated){
  // Fresh isolated cache, public registry and no npm credential configuration. Never export npm index/logs.
  checkCancel(signal);await npmBuild(root,['ci',...args],work,{env,signal});verifyTree(root,work);
  await npmBuild(root,['cache','verify',`--cache=${cache}`,...config],work,{env,signal});
  const allowed=publicNpmDigests(path.join(root,'package-lock.json'));
  for(const digest of allowed){const rel=path.join('_cacache','content-v2','sha512',digest.slice(0,2),digest.slice(2,4),digest.slice(4)),from=path.join(cache,rel),to=path.join(clean,rel);if(!fs.existsSync(from))continue;verifyPublicNpmBlob(from,'CHATGPT-PREVIEW/cache/'+rel.split(path.sep).join('/'),allowed);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);}
  // Prove offline install from only the whitelisted content, not the download cache/index.
  await verifyOffline();
 }
 if(!matches(runtimeInfo(root),info))fail('Master identity changed during cache build');
 fs.writeFileSync(path.join(clean,'runtime-receipt.json'),JSON.stringify({...info,offlineInstallCheck:true,verifiedPackages:required,createdAt:new Date().toISOString()},null,2)+'\n');return clean;
}
// Atomic generation, no overwrite of a working cache. Invalid generation retained for diagnosis.
export async function ensureRuntime(root,{store=runtimeStore(root),checkOnly=false,allowBuild=process.env.MG_AUTO_SETUP!=='0',signal,notify=console.log,builder=buildCache}={}){
 let status=inspectRuntime(root,{store});if(status.ok||checkOnly||!allowBuild)return {...status,reused:status.ok};
 checkCancel(signal);fs.mkdirSync(store,{recursive:true});directory(store);checkDisk(store,256*1024**2);
 const unlock=acquireProductionLock(store,'preview-runtime');let stage,temp,old;
 try{
  status=inspectRuntime(root,{store});if(status.ok)return {...status,reused:true};
  notify('[CHATGPT RUNTIME] Build Linux offline cache: '+status.reason);
  stage=fs.mkdtempSync(path.join(store,'.pending-'));temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-preview-'));
  const cache=await builder(root,temp,{signal,notify});receiptCheck(cache,status.info);const builtEvidence=cacheEvidence(root,cache);checkCancel(signal);
  const published=path.join(stage,'cache');fs.mkdirSync(published);fs.mkdirSync(path.join(published,'_cacache','content-v2'),{recursive:true});fs.cpSync(path.join(cache,'_cacache','content-v2','sha512'),path.join(published,'_cacache','content-v2','sha512'),{recursive:true});fs.copyFileSync(path.join(cache,'runtime-receipt.json'),path.join(published,'runtime-receipt.json'));
  const metadata={schemaVersion,status:'OFFLINE_DEPENDENCIES_READY',...status.info,offlineInstallCheck:true,...cacheEvidence(root,published),createdAt:new Date().toISOString(),verification:'Target npm ci --offline package tree from public lockfile content only; browser, FFmpeg, native render and listening NOT VERIFIED'};
  if(!compareEvidence(metadata,builtEvidence))fail('Cache changed during staging');
  fs.writeFileSync(path.join(stage,'runtime.json'),JSON.stringify(metadata,null,2)+'\n',{flag:'wx'});
  checkCancel(signal);if(!matches(runtimeInfo(root),status.info))fail('Master identity changed during publication');
  if(fs.existsSync(status.dir)){directory(status.dir);old=status.dir+'.invalid-'+crypto.randomUUID();fs.renameSync(status.dir,old);}
  try{fs.renameSync(stage,status.dir);stage=null;}catch(e){if(old&&!fs.existsSync(status.dir))fs.renameSync(old,status.dir);throw e;}
  const result=inspectRuntime(root,{store});if(!result.ok)fail('Published cache invalid: '+result.reason);return {...result,reused:false};
 }finally{if(stage)fs.rmSync(stage,{recursive:true,force:true});if(temp)fs.rmSync(temp,{recursive:true,force:true});unlock();}
}
// Used by manual backup and context export; no runtime bytes become Master source.
export async function previewHandoff(root,temp,options={}){
 let result;try{result=await ensureRuntime(root,options);}catch(e){if(options.signal?.aborted)throw e;result={ok:false,status:'PENDING',reason:redactSecrets(e.message)};}
 checkCancel(options.signal);const info=runtimeInfo(root),file=path.join(temp,'preview-runtime.json');
 if(result.ok&&!matches(result.metadata,info))fail('Runtime identity changed before handoff');
 const marker=result.ok?result.metadata:{schemaVersion,status:'SOURCE_ONLY',...info,reason:redactSecrets(result.reason??'Auto setup disabled or unavailable'),verification:'Native preview pending; no runtime archive included'};
 fs.writeFileSync(file,JSON.stringify(marker,null,2)+'\n',{flag:'wx'});
 const sources=[{absolute:file,name:'CHATGPT-PREVIEW/runtime.json'},...(result.ok?[{absolute:path.join(result.cache,'runtime-receipt.json'),name:'CHATGPT-PREVIEW/cache/runtime-receipt.json'},{absolute:path.join(result.cache,'_cacache','content-v2','sha512'),name:'CHATGPT-PREVIEW/cache/_cacache/content-v2/sha512'}]:[])];
 const entries=await collectEntries(sources);if(!entries.some(e=>e.name==='CHATGPT-PREVIEW/runtime.json')||result.ok&&entries.filter(e=>!e.isDirectory&&e.name.startsWith('CHATGPT-PREVIEW/cache/_cacache/content-v2/')).length!==marker.cacheFiles)fail('Runtime handoff file disappeared');
 return {marker,entries,verify:()=>{if(!matches(runtimeInfo(root),info))fail('Master identity changed during export');if(result.ok&&(!compareEvidence(marker,cacheEvidence(root,result.cache))||!matches(receiptCheck(result.cache,info),info)))fail('Runtime cache changed during export');}};
}
export function stageRuntimeHandoff(root,folder,dest){
 directory(folder);const receipt=path.join(folder,'runtime.json'),cache=path.join(folder,'cache');regular(receipt,65536);const r=read(receipt),info=runtimeInfo(root);
 if(r.schemaVersion!==schemaVersion||r.status!=='OFFLINE_DEPENDENCIES_READY'||!matches(r,info)||r.offlineInstallCheck!==true)fail('Handoff runtime missing or incompatible: '+(r.reason??r.status));
 if(!compareEvidence(r,cacheEvidence(root,cache)))fail('Handoff runtime checksum mismatch');receiptCheck(cache,info);
 fs.mkdirSync(dest);fs.mkdirSync(path.join(dest,'_cacache','content-v2'),{recursive:true});fs.cpSync(path.join(cache,'_cacache','content-v2','sha512'),path.join(dest,'_cacache','content-v2','sha512'),{recursive:true});fs.copyFileSync(path.join(cache,'runtime-receipt.json'),path.join(dest,'runtime-receipt.json'));
 if(!compareEvidence(r,cacheEvidence(root,dest)))fail('Runtime copy mismatch');return dest;
}
export function previewPlan(manifest,{scene='',profile='preview'}={}){
 const p=resolveRenderProfile(profile);if(!isPreviewProfile(p))fail('Cloud preview accepts preview or caption-review only; final gate remains local Master');
 const job=makeRenderPlan(manifest,scene?'scene':'full',scene)[0];return {...job,offset:scene?manifest.segments.find(s=>s.id===job.id).startFrame:0,profile:p,props:renderVisualProps(manifest.defaultProps,manifest.designContract,p,{instrumented:true})};
}
// Reuse the existing static playback interpreter, with actual render Props and composition.
// Metadata fallback for dynamic canonical SFX is only an expectation, not listening or silence proof.
export function previewAudioExpectation(project,job,manifest){
 const props=job.props,start=job.offset,end=start+job.frames,issues=[];let tracks=[];
 try{const result=discoverPlayback(project,{previewProps:props,previewComposition:job.id===manifest.id?'full':job.id});tracks=result.tracks;issues.push(...result.issues);}catch(e){issues.push('Playback discovery unresolved: '+redactSecrets(e.message));}
 const active=tracks.filter(t=>t.startFrame<job.frames&&t.endFrame>0&&typeof t.gain==='number'&&t.gain>0);
 const vo=active.some(t=>t.role==='vo'),music=active.some(t=>t.role==='music');let sfx=active.some(t=>t.role==='sfx');
 if(props.showSfx!==false&&Number(props.sfxGain??1)>0){try{const d=read(path.join(project,'production/sound-cues.json'));const entry=job.id===manifest.id?(manifest.entry??'src/Video.tsx'):'src/SegmentVideo.tsx';const body=fs.readFileSync(path.join(project,entry),'utf8');if(/<SoundCueTrack\b/.test(body)&&d.cues.some(c=>(c.assetId||c.file)&&c.status==='ready'&&Number.isInteger(c.startFrame)&&Number.isInteger(c.endFrame)&&c.startFrame>=start&&c.endFrame<end)){sfx=true;issues.push('Canonical SFX expectation from cue metadata; actual playback/listening unverified');}}catch{issues.push('SFX expectation unresolved');}}
 return {expected:vo||sfx||music,vo,sfx,music,tracks:active,issues,status:vo||sfx||music?'EXPECTED_AUDIO':issues.length?'UNRESOLVED':'NO_RESOLVED_ACTIVE_AUDIO',verification:'Static expectation only; not proof of silence, listening or track parity'};
}
export function validatePreviewProbe(metadata,manifest,job,expectation,scale=.5){
 const video=metadata.streams?.find(s=>s.codec_type==='video'),audio=metadata.streams?.some(s=>s.codec_type==='audio');const ratio=s=>{const [a,b]=String(s).split('/').map(Number);return a/b;};
 if(!video||video.width!==Math.round(manifest.width*scale)||video.height!==Math.round(manifest.height*scale)||!Number.isFinite(ratio(video.avg_frame_rate))||Math.abs(ratio(video.avg_frame_rate)-manifest.fps)>.001||Number(video.nb_read_frames)!==job.frames)fail('Output dimensions/FPS/frame count differs from render plan');
 const duration=Number(metadata.format?.duration);if(!Number.isFinite(duration)||Math.abs(duration-job.frames/manifest.fps)>Math.max(.15,2/manifest.fps))fail('Output duration mismatch');
 if(expectation.expected&&!audio)fail('Expected active audio but no audio stream');return {videoFrames:Number(video.nb_read_frames),width:video.width,height:video.height,fps:ratio(video.avg_frame_rate),duration,audioStream:audio};
}
// Remotion defaults to headless-shell; full Chromium/Chrome needs modern headless.
export function previewChromeMode(browser){
 return /(?:^|[-_])headless[-_]shell(?:\.exe)?$/i.test(path.basename(browser))?'headless-shell':'chrome-for-testing';
}
async function render(root,id,out,args){
 if(!linux())fail('Cloud preview target Linux x64 glibc only');if(!id||!out||!out.endsWith('.mp4')||fs.existsSync(out)||fs.existsSync(out+'.receipt.json')||fs.existsSync(out+'.candidate.zip'))fail('Provide full project ID and new MP4 output');
 let scene='',profile='preview',baseProject=null,scope='';for(let i=0;i<args.length;i+=2){if(!args[i+1])fail('Missing option value');if(args[i]==='--scene'&&!scene)scene=args[i+1];else if(args[i]==='--profile'&&profile==='preview')profile=args[i+1];else if(args[i]==='--base-project'&&!baseProject)baseProject=path.resolve(args[i+1]);else if(args[i]==='--scope'&&!scope)scope=args[i+1];else fail('Unknown preview option: '+args[i]);}
 const release=enterWorkspace(root);let temp;try{
  verifyTree(root,root);npm(['run','sync'],root);const catalog=read(path.join(root,'library/catalog.json')),video=catalog.videos.find(v=>v.id===id);if(!video?.projectDir)fail('Full project ID not found in synced catalog: '+id);
  const project=path.resolve(root,video.projectDir),manifest=read(path.join(project,'motiongraphic-video.json'));if(JSON.stringify(manifest.segments??[])!==JSON.stringify(video.segments??[])||JSON.stringify(manifest.defaultProps)!==JSON.stringify(video.defaultProps))fail('Catalog differs from manifest');
  const job=previewPlan(manifest,{scene,profile}),expectation=previewAudioExpectation(project,job,manifest),projectBefore=candidateInventory(project);
  const outRelative=path.relative(fs.realpathSync(root),path.resolve(fs.realpathSync(path.dirname(out)),path.basename(out)));if(!outRelative||!path.isAbsolute(outRelative)&&outRelative!=='..'&&!outRelative.startsWith('..'+path.sep))fail('Preview output must be outside Master');
  const browser=process.env.MG_PREVIEW_BROWSER?path.resolve(process.env.MG_PREVIEW_BROWSER):['/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));if(process.env.MG_PREVIEW_BROWSER&&(!path.isAbsolute(process.env.MG_PREVIEW_BROWSER)||!fs.existsSync(browser)))fail('Invalid approved MG_PREVIEW_BROWSER path');if(!browser)fail('System Chromium/Chrome missing; use approved browser provision, no policy bypass');
  const ff=requireMediaTool('ffmpeg',{root}),fp=requireMediaTool('ffprobe',{root});
  const entries=await masterEntries(root),before=entrySignature(entries),sourceHash=crypto.createHash('sha256');for(const e of entries)if(!e.isDirectory)sourceHash.update(e.name+'\0'+hash(e.absolute)+'\0');const candidateSha256=sourceHash.digest('hex');
  temp=fs.mkdtempSync(path.join(path.dirname(out),'.mg-preview-'));const props=path.join(temp,'props.json'),pending=path.join(temp,'preview.mp4');fs.writeFileSync(props,JSON.stringify(job.props));
  run(process.execPath,[path.join(root,'node_modules','@remotion','cli','remotion-cli.js'),'render','src/index.ts',job.id,pending,`--browser-executable=${browser}`,`--chrome-mode=${previewChromeMode(browser)}`,`--props=${props}`,'--scale=0.5',...encoderFlags(job.profile),'--concurrency=2'],root,{timeout:900000});
  const probe=spawnSync(fp.cmd,[...(fp.pre??[]),'-v','error','-count_frames','-show_streams','-show_format','-of','json',pending],{encoding:'utf8',maxBuffer:4*1024*1024,windowsHide:true,timeout:120000});if(probe.error||probe.status!==0)fail('Output probe failed: '+(probe.error?.message??probe.stderr));
  const measured=validatePreviewProbe(JSON.parse(probe.stdout),manifest,job,expectation);
  let audioPeakDb=null;if(measured.audioStream){const meter=spawnSync(ff.cmd,[...(ff.pre??[]),'-hide_banner','-nostats','-xerror','-i',pending,'-map','0:a:0','-vn','-af','volumedetect','-f','null','-'],{encoding:'utf8',maxBuffer:1024*1024,windowsHide:true,timeout:120000});if(meter.error||meter.status!==0)fail('Audio analysis failed');const match=meter.stderr.match(/max_volume:\s*(-?(?:[\d.]+|inf))\s*dB/i);if(!match)fail('Audio peak not reported');audioPeakDb=match[1]==='-inf'?-Infinity:Number(match[1]);if(expectation.expected&&audioPeakDb<=-60)fail('Expected audio but output is effectively silent');}
  run(ff.cmd,[...(ff.pre??[]),'-v','error','-xerror','-i',pending,'-f','null','-'],root);
  if(before!==entrySignature(await masterEntries(root)))fail('Candidate source changed during render');
  const receipt={schemaVersion:1,status:'NATIVE_PREVIEW_TECHNICAL_PASS_REVIEW_PENDING',candidateSha256,engine:runtimeInfo(root),chromeMode:previewChromeMode(browser),project:id,composition:job.id,frameOffset:job.offset,frames:job.frames,profile:job.profile,props:job.props,scale:.5,outputSha256:hash(pending),...measured,audioPeakDb:Number.isFinite(audioPeakDb)?audioPeakDb:null,audioExpectation:expectation,verification:'Decode/probe only; visual, listening, track content, full/segment parity, GUI and ACC not verified'};
  const archived=await createPreviewCandidate({root,base:baseProject,candidate:project,preview:pending,out:path.join(temp,'source.candidate.zip'),mode:'NATIVE_PREVIEW',scope:scope||`Native composition ${job.id}; no ACC`,engine:receipt.engine,expectedInventory:projectBefore});
  receipt.sourceRecovery={revisionId:archived.revisionId,projectCandidateSha256:archived.candidateSha256,baseSha256:archived.baseSha256,archiveSha256:archived.archiveSha256,archive:path.basename(out)+'.candidate.zip'};
  const receiptPath=path.join(temp,'receipt.json');fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2)+'\n');const published=[];try{for(const [from,to] of [[archived.archive,out+'.candidate.zip'],[receiptPath,out+'.receipt.json'],[pending,out]]){fs.linkSync(from,to);published.push(to);}}catch(e){for(const p of published.reverse())fs.unlinkSync(p);throw e;}console.log(JSON.stringify(receipt,null,2));
 }finally{if(temp)fs.rmSync(temp,{recursive:true,force:true});release();}
}
async function main(signal){
 const [mode='help',rootArg='.',arg3,arg4,...rest]=process.argv.slice(2),root=path.resolve(rootArg);
 if(mode==='help'){console.log('plan|status|ensure <Master>\npack <Master> [legacy-output.tar.gz]\ninstall <candidate-copy> [extracted-cache-dir]\nrender <candidate-copy> <FullProjectID> <output.mp4> [--scene <number|ID>] [--profile preview|caption-review] [--base-project <exact-base>] [--scope <scope>]\ncandidate <Master> <base-project|-> <candidate-project> <preview.mp4> <new.zip> <scope>\nrecover-candidate <Master> <base-project|-> <candidate.zip> <preview.mp4> <new-scratch-folder>');return;}
 if(Number(process.versions.node.split('.')[0])<22)fail('Node 22+ required');const info=runtimeInfo(root);console.log(JSON.stringify(info,null,2));
 if(mode==='plan')return;
 if(mode==='status'||mode==='ensure'){const r=await ensureRuntime(root,{checkOnly:mode==='status',signal});console.log(JSON.stringify(r,null,2));if(!r.ok)process.exitCode=1;return;}
 if(mode==='pack'){const output=path.resolve(arg3||path.join(path.dirname(root),`CHATGPT-PREVIEW-RUNTIME-${info.version}-${info.lockSha256.slice(0,12)}.tar.gz`));const rel=path.relative(root,output);if(!rel||!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep)||fs.existsSync(output))fail('Use new archive outside Master');const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-preview-'));try{const clean=await buildCache(root,temp,{signal});const archive=path.join(temp,'runtime.tar.gz');run('tar',['-czf','runtime.tar.gz','-C',path.basename(clean),'_cacache','runtime-receipt.json'],temp);regular(archive);fs.copyFileSync(archive,output,fs.constants.COPYFILE_EXCL);console.log('UPLOAD ONLY: '+output);}finally{fs.rmSync(temp,{recursive:true,force:true});}return;}
 if(mode==='install'){
  if(!linux())fail('Install target Linux x64 glibc only');const release=enterWorkspace(root);let temp;try{try{fs.lstatSync(path.join(root,'node_modules'));fail('Use fresh candidate without node_modules');}catch(e){if(e.code!=='ENOENT')throw e;}temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-preview-install-'));const cache=path.join(temp,'cache');if(arg3){const original=path.resolve(arg3);receiptCheck(original,info);const allowed=publicNpmDigests(path.join(root,'package-lock.json'));fs.mkdirSync(cache);for(const digest of allowed){const rel=path.join('_cacache','content-v2','sha512',digest.slice(0,2),digest.slice(2,4),digest.slice(4)),from=path.join(original,rel),to=path.join(cache,rel);if(!fs.existsSync(from))continue;verifyPublicNpmBlob(from,'CHATGPT-PREVIEW/cache/'+rel.split(path.sep).join('/'),allowed);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);}cacheEvidence(root,cache);}else stageRuntimeHandoff(root,path.join(path.dirname(root),'CHATGPT-PREVIEW'),cache);
   const invocation=offlineRuntimeInvocation(temp,cache);npm(invocation.args,root,{env:invocation.env});verifyTree(root,root);const check=inspectDependencies(root);if(!check.ok)fail(check.issues.join('; '));run(process.execPath,[path.join(root,'node_modules','@remotion','cli','remotion-cli.js'),'versions'],root);console.log('Offline Linux dependency/import smoke PASS; browser/render still unverified');
  }finally{if(temp)fs.rmSync(temp,{recursive:true,force:true});release();}return;
 }
 if(mode==='candidate'){if(rest.length!==3||!arg3||!arg4)fail('Candidate requires base (or -), candidate, MP4, new ZIP and scope');const result=await createPreviewCandidate({root,base:arg3==='-'?null:path.resolve(arg3),candidate:path.resolve(arg4),preview:path.resolve(rest[0]),out:path.resolve(rest[1]),scope:rest[2],engine:info});console.log(JSON.stringify(result,null,2));return;}
 if(mode==='recover-candidate'){if(rest.length!==2||!arg3||!arg4)fail('Recovery requires base (or -), archive, MP4 and new scratch destination');const result=await recoverPreviewCandidate({root,base:arg3==='-'?null:path.resolve(arg3),archive:path.resolve(arg4),preview:path.resolve(rest[0]),dest:path.resolve(rest[1])});console.log(JSON.stringify({status:result.status,revisionId:result.revisionId,candidateSha256:result.candidateSha256},null,2));return;}
 if(mode==='render'){if(!arg4)fail('Missing MP4 output');await render(root,arg3,path.resolve(arg4),rest);return;}fail('Unknown mode '+mode);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){const c=new AbortController(),cancel=()=>c.abort();process.on('SIGINT',cancel);process.on('SIGTERM',cancel);try{await main(c.signal);}catch(e){console.error('[FAILED]',redactSecrets(e.message));process.exitCode=c.signal.aborted?130:1;}finally{process.off('SIGINT',cancel);process.off('SIGTERM',cancel);}}
