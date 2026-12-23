/** Source-bound local freshness for observations and fixture-only render receipts.
 * Conservative byte inventory. Excludes mutable webpack cache and known non-input paths.
 * Hashes are evidence binding, not software authenticity, creative review, or approval.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const buffer=Buffer.allocUnsafe(1024*1024);
function hashFile(p){
 const h=createHash('sha256'), fd=fs.openSync(p,'r');
 try{let n;while((n=fs.readSync(fd,buffer,0,buffer.length,null))>0)h.update(buffer.subarray(0,n));}finally{fs.closeSync(fd)}
 return h.digest('hex');
}
const rel=(root,p)=>path.relative(root,p).split(path.sep).join('/');
const within=(root,p)=>{const r=path.relative(root,p);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))};
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
function fileState(p){try{return fs.lstatSync(p)}catch(e){if(e.code==='ENOENT')return null;throw e}}
function put(root,p,rows,{skip=()=>false,missing=true}={}){
 const key=rel(root,p);if(skip(key,p))return;
 const s=fileState(p);
 if(!s){if(missing)rows.push([key,'ABSENT']);return}
 if(s.isSymbolicLink()||(s.isDirectory()&&!within(root,fs.realpathSync(p))))throw Error('Unsafe linked freshness input: '+key);
 if(s.isDirectory()){rows.push([key,'DIRECTORY']);for(const e of fs.readdirSync(p).sort())put(root,path.join(p,e),rows,{skip,missing:false});}
 else if(s.isFile())rows.push([key,'FILE',s.size,hashFile(p)]);
 else throw Error('Nonregular freshness input: '+key);
}
const omittedProjectPart=new Set(['.git','node_modules','.cache','.remotion','tmp','dist','build','out']);
const excludedRoot=new Set(['.git','.gitignore','.gitattributes','MBH-FIXTURE-ONLY.json','CHATGPT-HISTORY.md']);
const sourceTree=['src','templates','tools','contracts','docs','shared','config','components','assets'];
// Capture installed package identity and declared entry bytes for observation,
// not the full native render dependency closure. Actual fixture reuse binds the
// complete installed tree independently.
function packageIdentities(root,base,rows){
 const st=fileState(base);
 if(!st){rows.push([rel(root,base),'ABSENT']);return}
 if(st.isSymbolicLink()||!st.isDirectory())throw Error('Unsafe dependency directory: '+rel(root,base));
 rows.push([rel(root,base),'PACKAGE_DIRECTORY']);
 if(fileState(path.join(base,'.package-lock.json')))put(root,path.join(base,'.package-lock.json'),rows);
 for(const name of fs.readdirSync(base).sort()){
  if(name.startsWith('.'))continue;
  const p=path.join(base,name),s=fs.lstatSync(p);
  if(s.isSymbolicLink())throw Error('Linked installed dependency: '+rel(root,p));
  if(name.startsWith('@')&&s.isDirectory()){
   for(const child of fs.readdirSync(p).sort())identity(path.join(p,child));
  } else if(s.isDirectory())identity(p);
 }
 function identity(dir){
  const st=fs.lstatSync(dir);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Unsafe package: '+rel(root,dir));
  rows.push([rel(root,dir),'PACKAGE']);
  const manifest=path.join(dir,'package.json');
  put(root,manifest,rows);
  let pkg={};try{pkg=JSON.parse(fs.readFileSync(manifest,'utf8'))}catch{}
  const paths=new Set();
  function visit(v){if(typeof v==='string')paths.add(v);else if(v&&typeof v==='object')Object.values(v).forEach(visit)}
  for(const x of ['main','module','browser','bin','exports'])visit(pkg[x]);
  // Cover conventional index.js and direct JS entry files even if no manifest.
  for(const name of fs.readdirSync(dir).sort())if(/\.(?:mjs|cjs|js|json|node|wasm)$/i.test(name)&&name!=='package.json')paths.add(name);
  for(const r of [...paths].sort()){
   if(typeof r!=='string'||r.includes('*')||r.includes('://'))continue;
   const p=path.resolve(dir,r);
   if(!within(dir,p))continue; // package maps may name external/builtin modules
   const u=fileState(p);
   if(u?.isDirectory())continue; // avoid recursing whole exports folders
   if(u?.isFile()||u?.isSymbolicLink()){if(!within(dir,fs.realpathSync(p)))throw Error('Escaped package entry: '+rel(root,p));put(root,p,rows);}
   else for(const alt of [p+'.js',p+'.mjs',p+'.cjs'])if(fileState(alt)){if(!within(dir,fs.realpathSync(alt)))throw Error('Escaped package entry: '+rel(root,alt));put(root,alt,rows);}
  }
  if(fileState(path.join(dir,'node_modules')))packageIdentities(root,path.join(dir,'node_modules'),rows);
 }
}

const renderOptionNames=['NODE_OPTIONS','NODE_PATH','TZ','LANG','LC_ALL','CHROME_PATH','CHROME_BIN','BROWSER_PATH','PATH'];
/**
 * Observation mode binds installed package identity and declared entry bytes plus
 * authored sources and target/shared inputs. Fixture execution additionally binds
 * native dependency/browser binary and resource bytes. The caller binds the target
 * project's authored inventory separately (excluding only an authorized patch target).
 */
export function collectRuntimeBinding(root,{fixtureProjectDir=null,options={}}={}){
 root=fs.realpathSync(root);
 const renderMode=typeof options.renderEntry==='string';
 const project=fixtureProjectDir?fs.realpathSync(fixtureProjectDir):null;
 if(project&&!within(root,project))throw Error('Freshness project lies outside root');
 const source=[],dep=[],publicRows=[];
 for(const name of fs.readdirSync(root).sort()){
  if(excludedRoot.has(name))continue;
  const p=path.join(root,name),s=fs.lstatSync(p);
  // Root renderer/compiler/bundler/config/package files, including future config files.
  if(s.isFile()||s.isSymbolicLink())put(root,p,source);
 }
 // Bind absence as well; a new source directory changes the digest.
 for(const name of sourceTree)put(root,path.join(root,name),source);
 // Root imports registered compositions; catch cross-project shared source changes
 // without reading unrelated production recordings. Own project inventory is separate.
 put(root,path.join(root,'projects'),source,{skip:(key,p)=>{
  if(project&&within(project,p))return true;
  const parts=key.split('/');
  if(parts.some(x=>omittedProjectPart.has(x.toLowerCase())))return true;
  if(parts.length<=3)return false;
  return !(parts.slice(1,4).includes('src')||parts.at(-1)==='motiongraphic-video.json');
 }});
 // Renderer reads public mirror, fonts, shared SFX and catalog. Incoming backlog is not input.
 put(root,path.join(root,'public'),publicRows,{skip:(k)=>{
  if(renderMode)return false;
  if(!k.startsWith('public/videos/')||!project)return false;
  return k.split('/')[2]!==path.basename(project);
 }});
 put(root,path.join(root,'library'),publicRows,{skip:k=>k==='library/masuk'||k.startsWith('library/masuk/')});
 if(renderMode)put(root,path.join(root,'node_modules'),dep,{skip:k=>k==='node_modules/.cache'||k.startsWith('node_modules/.cache/')});
 else {packageIdentities(root,path.join(root,'node_modules'),dep);put(root,path.join(root,'node_modules/typescript'),dep);}
 const processBinding={nodeVersion:process.version,versions:process.versions,platform:process.platform,arch:process.arch,execArgv:process.execArgv,nodeExecutableSha256:hashFile(process.execPath),
  // Hash environment values locally; don't disclose PATH/user details to a receipt.
  environment:renderOptionNames.map(n=>[n,digest(process.env[n]??null)])};
 // Render props/options are caller-owned values, not arbitrary executable flags.
 const binding={schemaVersion:2,profile:renderMode?'FIXTURE_RENDER':'OBSERVATION',sourceSha256:digest(source),publicSha256:digest(publicRows),dependenciesSha256:digest(dep),runtimeSha256:digest(processBinding),optionsSha256:digest(canonical(options)),sourceEntries:source.length,publicEntries:publicRows.length,dependencyEntries:dep.length};
 return {...binding,sha256:digest(binding)};
}

