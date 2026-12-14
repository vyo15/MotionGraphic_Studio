/** Shared fail-closed export and staged Git credential gate. No secret values in diagnostics. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {ROOT} from './menu-helper.mjs';
const portable='google-drive.portable.enc';
const textLimit=16*1024*1024;
// BOM and BOM-less UTF-16 common on Windows. Do not silently drop NUL-separated secrets.
export function credentialTextVariants(b){
 const out=[b.toString('utf8')];
 const sample=b.subarray(0,Math.min(b.length,4096));let even=0,odd=0;
 for(let i=0;i<sample.length;i++)if(sample[i]===0){if(i%2)odd++;else even++;}
 const le=(b[0]===255&&b[1]===254)||odd>sample.length/8;
 const be=(b[0]===254&&b[1]===255)||even>sample.length/8;
 if(le)out.push(b.toString('utf16le'));
 if(be){const aligned=Buffer.from(b.subarray(0,b.length-b.length%2));aligned.swap16();out.push(aligned.toString('utf16le'));}
 return out;
}
const configAssignment=/^\s*(?:export\s+)?(?:GOOGLE_|OAUTH_|GDRIVE_)?(?:CLIENT_SECRET|REFRESH_TOKEN|ACCESS_TOKEN|PRIVATE_KEY|CODE_VERIFIER)\s*[:=]\s*(?:["']([^"'\r\n]+)["']|([^\s#;"'\r\n]+))\s*(?:[#;].*)?$/gim;
function textSecret(s){
 for(const m of s.matchAll(configAssignment)){const v=(m[1]??m[2]??'').trim();if(v&&!/^(?:\$\{|\$[A-Za-z_]|<[^>]+>$|REDACTED$|\[REDACTED\]$|YOUR_[A-Z_]+$|CHANGE_ME$)/i.test(v))return true;}return false;
}
export function sensitivePath(name,{git=false}={}){
 const p=name.replaceAll('\\','/').replace(/\/$/,'').toLowerCase(),bits=p.split('/'),base=bits.at(-1);
 if(git&&p===portable)return false;
 return bits.some(x=>['credential','credentials','.motiongraphic-studio-drive'].includes(x))||base===portable||/^client_secret_.*\.json$/.test(base)||/^(credentials|connection|token|tokens|refresh_token|service-account)\.json$/.test(base)||/^\.env(?:\..+)?$/.test(base)&&base!=='.env.example'||/\.(pem|key|p12|pfx)$/.test(base);
}
export function redactSecrets(value){return String(value??'')
 .replace(/https:\/\/accounts\.google\.com\/o\/oauth2\/[^\s]+/g,'[OAUTH URL REDACTED]')
 .replace(/\bGOCSPX-[A-Za-z0-9_-]{12,}/g,'[SECRET REDACTED]')
 .replace(/\b\d{6,}-[a-z0-9_-]{12,}\.apps\.googleusercontent\.com\b/gi,'[CLIENT ID REDACTED]')
 .replace(/\b(?:ya29\.[\w.-]+|1\/\/[\w.-]{12,})/g,'[TOKEN REDACTED]')
 .replace(/(["']?(?:client_secret|refresh_token|access_token|private_key|code_verifier)["']?\s*[:=]\s*)["'][^"'\r\n]+["']/gi,'$1"[REDACTED]"')
 .replace(configAssignment,'[CONFIG SECRET REDACTED]');}
function structuredSecret(doc){if(!doc||typeof doc!=='object')return false;if(Array.isArray(doc))return doc.some(structuredSecret);return Object.entries(doc).some(([k,v])=>['client_secret','refresh_token','access_token','private_key','code_verifier'].includes(k.toLowerCase())&&typeof v==='string'&&v.trim()!==''||structuredSecret(v));}
export function assertSafeBytes(name,b,{git=false}={}){
 const fail=reason=>{throw Error('Credential gate: '+reason+' — '+redactSecrets(name));};
 if(sensitivePath(name,{git}))fail('file rahasia tidak boleh diekspor');
 if(git&&name===portable){let d;try{d=JSON.parse(b.toString('utf8'));}catch{fail('portable envelope invalid');}const h=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);if(!d||d.version!==1||Object.keys(d).length!==5||!h(d.salt,64)||!h(d.iv,24)||!h(d.tag,32)||!d.ciphertext||d.ciphertext.length>16384||d.ciphertext.length%2||!/^[a-f0-9]+$/.test(d.ciphertext))fail('portable envelope invalid');return;}
 if(b.length>=4&&b[0]===0x50&&b[1]===0x4b&&[3,5,7].includes(b[2]))fail('nested ZIP opaque; archive separately after review');
 // Avoid interpreting media binary as JSON. High-confidence token signatures still scanned in all bytes.
 for(const s of credentialTextVariants(b)){
 if(/\bGOCSPX-[A-Za-z0-9_-]{12,}|\b\d{6,}-[a-z0-9_-]{12,}\.apps\.googleusercontent\.com\b|\bya29\.[A-Za-z0-9_.-]{12,}|\b1\/\/[A-Za-z0-9_.-]{12,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(s))fail('plaintext credential signature');
 if(!s.includes('\0')&&/^[\s\uFEFF]*[\[{]/.test(s)){let d;try{d=JSON.parse(s.replace(/^\uFEFF/,''));}catch{}if(structuredSecret(d))fail('structured secret');}
 if(textSecret(s))fail('plaintext configuration secret');
 }
}
export function assertSafeFile(file,name,opts={}){
 if(sensitivePath(name,opts))throw Error('Credential gate: blocked path — '+redactSecrets(name));
 const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink())throw Error('Credential gate: nonregular file');
 // Stream large binary/media using bounded overlapping buffers; refuse large textual inputs rather than silently skip.
 if(st.size<=textLimit)return assertSafeBytes(name,fs.readFileSync(file),opts);
 const fd=fs.openSync(file,'r');try{const buf=Buffer.alloc(1024*1024);let n,carry=Buffer.alloc(0),first=true;while((n=fs.readSync(fd,buf,0,buf.length,null))>0){const chunk=buf.subarray(0,n);if(first&&!/\.(wav|mp3|mp4|m4a|flac|ogg|png|jpg|jpeg|webp|ttf|otf|woff2?)$/i.test(name))throw Error('Credential gate: oversized opaque/text file — '+redactSecrets(name));assertSafeBytes(name,Buffer.concat([carry,chunk]),opts);carry=Buffer.from(chunk.subarray(Math.max(0,n-4096)));first=false;}}finally{fs.closeSync(fd);}
}
// Only exact public tarball bytes from the current lockfile may cross the opaque-file gate.
// No npm cache index, config, log, nested ZIP or arbitrary path gets this exception.
export function publicNpmDigests(lockFile){const lock=JSON.parse(fs.readFileSync(lockFile,'utf8')),out=new Set();if(lock.lockfileVersion!==3)throw Error('Public runtime requires npm lock v3');for(const [name,p] of Object.entries(lock.packages??{})){if(!name)continue;if(!name.startsWith('node_modules/')||name.split('/').includes('..')||p.link||!/^https:\/\/registry\.npmjs\.org\/[^?#]+$/.test(p.resolved??'')||!/^sha512-[A-Za-z0-9+/]{86}==$/.test(p.integrity??''))throw Error('Non-public or unpinned runtime package: '+name);const d=Buffer.from(p.integrity.slice(7),'base64');if(d.length!==64)throw Error('Invalid package integrity');out.add(d.toString('hex'));}if(!out.size)throw Error('Empty public package lock');return out;}
export function verifyPublicNpmBlob(file,name,allowed){const m=/^CHATGPT-PREVIEW\/cache\/_cacache\/content-v2\/sha512\/([a-f0-9]{2})\/([a-f0-9]{2})\/([a-f0-9]{124})$/.exec(name);if(!m||!allowed.has(m[1]+m[2]+m[3]))throw Error('Public npm cache path/integrity not in lockfile');const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||!st.size||st.size>256*1024**2)throw Error('Invalid public npm blob');const b=fs.readFileSync(file),digest=createHash('sha512').update(b).digest('hex');if(digest!==m[1]+m[2]+m[3])throw Error('Public npm cache checksum mismatch');if(b[0]!==0x1f||b[1]!==0x8b)throw Error('Public npm cache blob must be a gzip tarball');return digest;}
export function assertSafeEntries(entries,{publicNpmLock}={}){const allowed=publicNpmLock?publicNpmDigests(publicNpmLock):null;for(const e of entries){if(sensitivePath(e.name))throw Error('Credential gate: blocked path — '+redactSecrets(e.name));if(!e.isDirectory){if(e.name.startsWith('CHATGPT-PREVIEW/cache/_cacache/')){if(!allowed)throw Error('Public npm cache export requires explicit lockfile');verifyPublicNpmBlob(e.absolute,e.name,allowed);}else assertSafeFile(e.absolute,e.name);}}}
export function assertSafeTree(root){function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name),rel=path.relative(root,f).replaceAll('\\','/');if(sensitivePath(rel)||e.isSymbolicLink())throw Error('Credential gate: blocked path — '+redactSecrets(rel));if(e.isDirectory())walk(f);else assertSafeFile(f,rel);}}walk(root);}
function git(args,root=ROOT){const r=spawnSync('git',args,{cwd:root,encoding:null,maxBuffer:128*1024*1024,windowsHide:true});if(r.status!==0||r.error)throw Error('Git credential check failed (inspect repository)');return r.stdout;}
export function checkStaged(root=ROOT){const paths=git(['diff','--cached','--name-only','--diff-filter=ACMR','-z'],root).toString('utf8').split('\0').filter(Boolean);for(const p of paths){const size=Number(git(['cat-file','-s',':'+p],root).toString().trim());if(!Number.isSafeInteger(size)||size>100*1024**2)throw Error('Git size gate: file >100 MiB or invalid; archive to Drive before commit — '+redactSecrets(p));assertSafeBytes(p,git(['show',':'+p],root),{git:true});}return paths.length;}
// Validate the outgoing commit trees (including intermediate commits), not only the staged index.
export function checkOutgoing(root=ROOT,input=''){
 const seen=new Set(),commits=new Set();const oid=s=>/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(s),zero=s=>/^0+$/.test(s);
 for(const line of input.trim().split(/\r?\n/).filter(Boolean)){
  const fields=line.trim().split(/\s+/);if(fields.length!==4)throw Error('Git push gate: invalid update');const [localRef,local,remoteRef,remote]=fields;
  if(!oid(local)||!oid(remote)||zero(local))throw Error('Git push gate: invalid/deletion update; review manually');
  if(local===remote)continue;
  if(!zero(remote)&&remoteRef.startsWith('refs/heads/')){const ff=spawnSync('git',['merge-base','--is-ancestor',remote,local],{cwd:root,windowsHide:true});if(ff.status!==0)throw Error('Git push gate: non-fast-forward or missing remote base; fetch/review first (no force)');}
  const range=[local,...(!zero(remote)?['^'+remote]:[])];for(const c of git(['rev-list',...range],root).toString().trim().split(/\s+/).filter(Boolean))commits.add(c);
 }
 for(const c of commits)for(const entry of git(['ls-tree','-r','-z',c],root).toString('utf8').split('\0').filter(Boolean)){
  const m=/^(\d+) (blob|commit) ([a-f0-9]+)\t([\s\S]+)$/.exec(entry);if(!m)throw Error('Git push gate: invalid tree entry');const [,mode,type,hash,name]=m;
  if(type!=='blob'||mode==='120000')throw Error('Git push gate: linked/submodule path requires manual review');const key=hash+'\0'+name;if(seen.has(key))continue;seen.add(key);
  const size=Number(git(['cat-file','-s',hash],root).toString().trim());if(!Number.isSafeInteger(size)||size>100*1024**2)throw Error('Git size gate: file >100 MiB or invalid; archive to Drive before push — '+redactSecrets(name));assertSafeBytes(name,git(['cat-file','blob',hash],root),{git:true});
 }
 return {commits:commits.size,blobs:seen.size};
}
const pushHook='#!/bin/sh\nnode tools/credential-security.mjs outgoing\n';
export function pushHookStatus(root=ROOT){try{const custom=spawnSync('git',['config','--get','core.hooksPath'],{cwd:root,encoding:'utf8'});if(custom.status===0)return 'CUSTOM (verify manually)';const target=path.resolve(root,git(['rev-parse','--git-path','hooks/pre-push'],root).toString().trim());return !fs.existsSync(target)?'NOT INSTALLED':fs.readFileSync(target,'utf8')===pushHook?'INSTALLED':'CUSTOM (verify manually)';}catch{return 'NOT A GIT WORKSPACE / UNKNOWN';}}
export function installPushHook(root=ROOT){const status=pushHookStatus(root);if(status==='INSTALLED')return false;if(status!=='NOT INSTALLED')throw Error('Existing pre-push hook/hooksPath preserved; integrate node tools/credential-security.mjs outgoing manually');const target=path.resolve(root,git(['rev-parse','--git-path','hooks/pre-push'],root).toString().trim());fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,pushHook,{flag:'wx',mode:0o755});return true;}
/** Local-only migration overview: upstream refs may be stale; no fetch, push or mutation. */
export function gitPortabilityStatus(root=ROOT){try{
 const count=args=>git(args,root).toString('utf8').split('\0').filter(Boolean).length;
 const trackedChanges=count(['diff','--name-only','-z','HEAD']);
 const untracked=count(['ls-files','--others','--exclude-standard','-z']);
 const ignoredProjectFiles=count(['ls-files','--others','--ignored','--exclude-standard','-z','--','projects']);
 let ahead=null,behind=null;try{const n=git(['rev-list','--left-right','--count','HEAD...@{upstream}'],root).toString().trim().split(/\s+/).map(Number);if(n.length===2&&n.every(Number.isSafeInteger))[ahead,behind]=n;}catch{}
 return {status:'LOCAL_ONLY',trackedChanges,untracked,ignoredProjectFiles,ahead,behind,preCommit:hookStatus(root),prePush:pushHookStatus(root),remote:'NOT_FETCHED_OR_VERIFIED'};
 }catch{return {status:'UNAVAILABLE',remote:'NOT_VERIFIED'};}}
export function hookStatus(root=ROOT){try{const target=path.resolve(root,git(['rev-parse','--git-path','hooks/pre-commit'],root).toString().trim());const custom=spawnSync('git',['config','--get','core.hooksPath'],{cwd:root,encoding:'utf8'});if(custom.status===0)return 'CUSTOM (verify manually)';if(!fs.existsSync(target))return 'NOT INSTALLED';return fs.readFileSync(target,'utf8')==='#!/bin/sh\nnode tools/credential-security.mjs staged\n'?'INSTALLED':'CUSTOM (verify manually)';}catch{return 'NOT A GIT WORKSPACE / UNKNOWN';}}
export function installHook(root=ROOT){const target=path.resolve(root,git(['rev-parse','--git-path','hooks/pre-commit'],root).toString().trim());const custom=spawnSync('git',['config','--get','core.hooksPath'],{cwd:root,encoding:'utf8'});if(custom.status===0)throw Error('Custom hooksPath active; integrate node tools/credential-security.mjs staged manually');const hook='#!/bin/sh\nnode tools/credential-security.mjs staged\n';if(fs.existsSync(target)){if(fs.readFileSync(target,'utf8')===hook)return false;throw Error('Existing pre-commit hook preserved; integrate node tools/credential-security.mjs staged manually');}fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,hook,{flag:'wx',mode:0o755});return true;}
/** Push current branch only, after remote fetch and outgoing credential validation. No implicit stage/commit. */
/** Install only missing Master-owned hooks in the actual checkout, never in a parent repo. */
export function ensureGitGuards(root=ROOT){
 const top=spawnSync('git',['rev-parse','--show-toplevel'],{cwd:root,encoding:'utf8',windowsHide:true});
 // Windows Git may report the long form of a short (8.3) temp path and a
 // different drive/path case. Resolve both via the OS, then compare using
 // native path semantics. Never accept an ancestor or an unresolved path.
 let sameRoot=false;
 if(top.status===0&&top.stdout.trim())try{
  sameRoot=path.relative(fs.realpathSync.native(root),fs.realpathSync.native(top.stdout.trim()))==='';
 }catch{/* fail closed if either directory cannot be resolved */}
 if(!sameRoot)return {status:'NOT A GIT CHECKOUT',preCommit:'N/A',prePush:'N/A'};
 const errors=[];
 for(const name of ['pre-commit','pre-push']){const f=path.resolve(root,git(['rev-parse','--git-path','hooks/'+name],root).toString().trim());if([f,path.dirname(f)].some(p=>fs.existsSync(p)&&fs.lstatSync(p).isSymbolicLink()))return {status:'REVIEW REQUIRED',preCommit:hookStatus(root),prePush:pushHookStatus(root),errors:['Linked hook path preserved']};}
 for(const [status,install] of [[hookStatus,installHook],[pushHookStatus,installPushHook]]){
  try{if(status(root)==='NOT INSTALLED')install(root);}catch(e){errors.push(redactSecrets(e.message));}
 }
 const preCommit=hookStatus(root),prePush=pushHookStatus(root);
 return {status:preCommit==='INSTALLED'&&prePush==='INSTALLED'?'READY':'REVIEW REQUIRED',preCommit,prePush,errors};
}
export function syncCurrentBranch(root=ROOT,{confirmed=false}={}){
 if(!confirmed)throw Error('Explicit sync confirmation required');
 const invoke=args=>{const r=spawnSync('git',args,{cwd:root,encoding:'utf8',timeout:120000,windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0'},maxBuffer:8*1024*1024});if(r.status!==0||r.error)throw Error('Git sync command failed: '+args[0]+' (check authentication/network/upstream)');return r.stdout.trim();};
 const out=invoke;
 if(out(['status','--porcelain','--untracked-files=all']))throw Error('Working tree not clean; commit reviewed source first; no auto-stage');
 const branch=out(['symbolic-ref','--short','HEAD']);const remote=out(['config','--get','branch.'+branch+'.remote']);const ref=out(['config','--get','branch.'+branch+'.merge']);
 if(!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(remote)||!ref.startsWith('refs/heads/')||out(['remote','get-url',remote])!==out(['remote','get-url','--push','--all',remote]))throw Error('Use a configured branch upstream with matching fetch/push remote');
 const local=out(['rev-parse','HEAD']);const remoteHead=()=>{const result=out(['ls-remote','--exit-code',remote,ref]).split(/\s+/);if(result.length!==2||result[1]!==ref||!/^[a-f0-9]{40,64}$/.test(result[0]))throw Error('Remote branch identity unavailable');return result[0];};
 const before=remoteHead();invoke(['fetch','--no-tags',remote,ref]);const fetched=out(['rev-parse','FETCH_HEAD']);if(before!==fetched)throw Error('Remote changed during fetch; retry after review');
 checkOutgoing(root,`refs/heads/${branch} ${local} ${ref} ${before}`);
 if(out(['rev-parse','HEAD'])!==local||out(['status','--porcelain','--untracked-files=all']))throw Error('Local source changed; retry');
 if(remoteHead()!==before)throw Error('Remote changed before push; retry after review');
 if(local!==before)invoke(['push','--porcelain','--no-follow-tags','--recurse-submodules=no',remote,local+':'+ref]);
 if(remoteHead()!==local)throw Error('Remote verification failed; inspect before retry');
 return {status:local===before?'SKIP':'PUSHED',commit:local,ref};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const cmd=process.argv[2];if(cmd==='staged')console.log('[SECURITY] staged files checked: '+checkStaged());else if(cmd==='outgoing'){const result=checkOutgoing(ROOT,fs.readFileSync(0,'utf8'));console.log('[SECURITY] outgoing commits '+result.commits+' | checked blobs '+result.blobs);}else if(cmd==='status')console.log('[SECURITY] Git guard: '+hookStatus()+' | pre-push: '+pushHookStatus());else if(cmd==='install-hook'){console.log('[SECURITY] pre-commit '+(installHook()?'installed':'already present'));console.log('[SECURITY] pre-push '+(installPushHook()?'installed':'already present'));}else throw Error('Usage: credential-security.mjs staged | install-hook');}catch(e){console.error(redactSecrets(e.message));process.exitCode=1;}}
