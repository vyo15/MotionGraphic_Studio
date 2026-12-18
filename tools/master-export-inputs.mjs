/** One source list and lean policy shared by manual Master ZIP and ChatGPT handoff. */
import { parseProjectPath, projectFilePath } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {handoffEvidenceSources} from './spatial-evidence-index.mjs';
import {collectEntries} from './zip-core.mjs';
import {sensitivePath,redactSecrets} from './credential-security.mjs';
export const ignoreNames=new Set(['node_modules','.git','.cache','dist','build','coverage','.next','tmp','temp','.remotion','out','exports','qa-out']);
// Source names shared by all Master export variants. External archives are not workspace source.
export const coreSourceNames=['src','tools','contracts','templates','docs','package.json','package-lock.json','tsconfig.json','.gitignore','.gitattributes','README.md','BACA-SAYA.md','CHATGPT-READ-FIRST.md','CHATGPT-HISTORY.md','PRODUCTION-RULES.md','AGENTS.md','public/README.txt','SETUP-WINDOWS.bat','ENGINE-ONLY.json'];
export const engineSourceNames=[...coreSourceNames,'library/fonts','library/sfx/dustyroom-cgs-hd','library/sfx/sadiquecat-foley-hd','library/sfx/unfa-pop-hd','library/masuk/TARUH-ZIP-VIDEO-DI-SINI.txt','tests/engine-smoke.test.mjs'];
// Starter sound assets refer to these bundled CC0 catalogs. Never export arbitrary personal packs/preferences in engine-only.
export function verifyEngineAssets(root){
 const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 const ids=new Set();
 for(const rel of engineSourceNames.filter(p=>p.startsWith('library/sfx/'))){
  const doc=read(rel+'/catalog.json');for(const a of doc.assets){if(!['cc0','cc0-1.0','public-domain'].includes(a.source?.license?.toLowerCase()))throw Error('Engine-only pack is not public-domain: '+rel+'/'+a.id);ids.add(a.id);}
 }
 for(const c of read('templates/addon-starter/production/sound-cues.json').cues)if(c.assetId&&!ids.has(c.assetId))throw Error('Engine-only starter asset missing: '+c.assetId);
}
export const ignoreRelative=(name,lean)=>{
 if(!name.startsWith('MotionGraphic-Studio/'))return false; // portable project ZIP, all project evidence
 const p=name.slice('MotionGraphic-Studio/'.length);
 // Project and SFX/library evidence are not disposable based on extension.
 if(lean&&/^library\/(?:backups(?:\/|$)|sampah(?:\/|$)|arsip-[^/]+(?:\/|$)|sudah-diimpor(?:\/|$)|gagal-import(?:\/|$))/.test(p))return true;
 if(lean&&/^library\/masuk\/.*\.zip$/i.test(p))return true;
 if(p.startsWith('projects/')||p.startsWith('library/')||p.startsWith('qa-evidence/'))return false;
 return /\.(?:log|tmp|partial|bak)$/i.test(p);
};
export function exportIgnoreName(name,relative){
 // Avoid dropping legitimate asset subfolders called build, out, temp, etc.
 if(/^MotionGraphic-Studio\/(?:projects|library|qa-evidence)\//.test(relative)||!relative.startsWith('MotionGraphic-Studio/'))return name==='node_modules'||name==='.git';
 return ignoreNames.has(name);
}
export function masterSources(root){
 return [...coreSourceNames,'.github','projects','library','tests'].filter(n=>fs.existsSync(path.join(root,n))).map(n=>({absolute:path.join(root,n),name:'MotionGraphic-Studio/'+n}));
}
export const masterEntries=(root,{fast=false}={})=>collectEntries([...masterSources(root),...handoffEvidenceSources(root,{fast})],{ignoreNames:exportIgnoreName,ignoreRelative:n=>ignoreRelative(n,true)});
/** Master audit only: discover noncanonical workspace content, without widening project/engine exports.
 * Omission records describe boundaries, not recursive contents of caches or private directories.
 * Unknown source is evidence for review, never authority or permission to delete.
 */
const auditPrefix='MotionGraphic-Studio/';
const auditReserved=new Set(['chatgpt-context.json','chatgpt-handoff-report.json','project-lifecycle.json','diagnostic-not-production.json','diagnostic-static-report.txt','master-export-inventory.json','workspace-audit.json']);
const auditLocal=new Set(['.agents','.claude','skills-lock.json','.motiongraphic-caption','google-drive.archive-profile.json','chatgpt-preview','.npmrc','.netrc','.ssh']);
const auditKnownRoots=new Set([...coreSourceNames,'.github','projects','library','tests'].map(n=>n.split('/')[0].toLowerCase()));
function auditOmission(rel){
 const lower=rel.toLowerCase(),parts=lower.split('/'),name=parts.at(-1);
 if(sensitivePath(rel)||parts.some(x=>['.npmrc','.netrc','.ssh'].includes(x))||/^google-drive\.portable\.enc(?:\.|$)/.test(name))return 'private credential/config; content not exported';
 if(auditLocal.has(parts[0]))return 'machine-local configuration / agent state';
 if(parts.length===1&&auditReserved.has(lower))return 'reserved handoff metadata; regenerated or not applicable';
 if(parts[0]==='qa-evidence')return 'QA evidence outside Master source scope';
 if(lower==='public/videos'||lower.startsWith('public/videos/'))return 'generated project asset mirror';
 if(exportIgnoreName(name,auditPrefix+lower))return 'runtime/cache/output directory or name';
 if(ignoreRelative(auditPrefix+rel,true))return 'lean archive/inbox or temporary artifact';
 if(!lower.startsWith('projects/')&&/\.(?:zip|7z|rar|tar|tgz|gz|bz2|xz)$/i.test(name))return 'opaque archive; separate local review (credential gate)';
 return null;
}
export async function masterAuditEntries(root){
 const omitted=[];
 const skip=(rel,reason)=>{omitted.push({path:redactSecrets(rel),reason});return true;};
 const sources=[];
 const check=(rel)=>{const st=fs.lstatSync(path.join(root,rel));if(st.isSymbolicLink()||!st.isFile()&&!st.isDirectory())throw Error('Unsupported Master audit path: '+redactSecrets(rel));};
 for(const e of fs.readdirSync(root,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
  const reason=auditOmission(e.name);
  if(reason){skip(e.name,reason);continue;}
  check(e.name);sources.push({absolute:path.join(root,e.name),name:auditPrefix+e.name});
 }
 const entries=await collectEntries(sources,{ignoreNames:(name,rel)=>{const p=rel.slice(auditPrefix.length),reason=auditOmission(p);if(reason)return skip(p,reason);check(p);return false;}});
 return {entries,omitted:omitted.sort((a,b)=>a.path.localeCompare(b.path))};
}
export function masterAuditInventory(snapshot,selected,{scope='master-audit'}={}){
 if(!['master-audit','workspace-audit'].includes(scope))throw Error('Invalid audit inventory scope');
 const kept=new Set(selected.entries.map(e=>e.name));
 const omitted=[...snapshot.omitted];
 // Collapse scope-excluded trees into one boundary, not thousands of project paths.
 const removed=new Set();
 for(const e of snapshot.entries){if(kept.has(e.name))continue;const rel=e.name.slice(auditPrefix.length).replace(/\/$/,'');const p=rel.startsWith('projects/')?'projects':rel;if(!p||removed.has(p))continue;removed.add(p);omitted.push({path:redactSecrets(p),reason:p==='projects'?'project source excluded from Master context; use Project or full backup':'generated global registry excluded from partial context'});}
 const roots=[...new Set(selected.entries.map(e=>e.name.slice(auditPrefix.length).split('/')[0]))].sort();
 const legacyFlatDocs=selected.entries.filter(e=>!e.isDirectory).map(e=>e.name.slice(auditPrefix.length)).filter(p=>/^docs\/[^/]+$/i.test(p)&&p!=='docs/README.md').sort().map(redactSecrets);
 return {schemaVersion:1,scope,policy:'Unknown safe workspace files included for audit, not active rules. Excluded directory boundaries are listed; contents not enumerated. Credential gate still applies to all included bytes.',includedFiles:selected.entries.filter(e=>!e.isDirectory).length,unclassifiedRoots:roots.filter(n=>!auditKnownRoots.has(n.toLowerCase())).map(redactSecrets),legacyFlatDocs,omitted:omitted.sort((a,b)=>a.path.localeCompare(b.path)),omittedProjects:selected.omittedProjects};
}
/** Context-only handoff; never treated as a standalone backup or runnable Master. */
export function selectContextEntries(entries,scope,{masterOnly=false}={}){
 const prefix='MotionGraphic-Studio/';
 const projectsBySlug=new Map();
 for(const e of entries){if(e.isDirectory||!e.name.startsWith(prefix+'projects/')||!e.name.endsWith('/motiongraphic-video.json'))continue;const rel=e.name.slice(prefix.length,-'/motiongraphic-video.json'.length),p=parseProjectPath(rel);if(!p||projectsBySlug.has(p.slug))throw Error('Unknown/duplicate context project path: '+rel);projectsBySlug.set(p.slug,rel);}
 const projects=[...projectsBySlug.keys()].sort(),target=projectsBySlug.get(scope);
 if(!masterOnly&&scope!=='new'&&!projects.includes(scope))throw Error('Unknown context project: '+scope);
 const evidence=new Set();
 if(!masterOnly&&scope!=='new')for(const e of entries){if(e.name.startsWith(prefix+'qa-evidence/')&&e.name.endsWith('/summary.json')){const v=JSON.parse(fs.readFileSync(e.absolute,'utf8'));if(v.slug===scope)evidence.add(e.name.slice(0,-'summary.json'.length));}}
 const omittedAssets=[];
 const result=entries.filter(e=>{
  const p=e.name.slice(prefix.length);
  if(p==='projects'||p.startsWith('projects/')){if(masterOnly||scope==='new')return false;const rel=p.replace(/\/$/,'');return !!target&&(rel===target||rel.startsWith(target+'/')||e.isDirectory&&target.startsWith(rel+'/'));}
  if(p.startsWith('qa-evidence/'))return [...evidence].some(x=>e.name.startsWith(x));
  // Archival source originals are not audition WAVs. Preserve their identity in the context marker.
  if(!masterOnly&&/^library\/sfx\/[^/]+\/originals\//.test(p)){if(!e.isDirectory){const b=fs.readFileSync(e.absolute);omittedAssets.push({path:p,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex'),reason:'archival-original; retained in full backup'});}return false;}
  // Generated global registry would incorrectly promise omitted projects are available.
  return !['src/Root.tsx','library/catalog.json','library/.studio-generated-state.json'].includes(p);
 });
 return {entries:result,omittedProjects:projects.filter(s=>masterOnly||scope==='new'||s!==scope),omittedAssets:omittedAssets.sort((a,b)=>a.path.localeCompare(b.path)),omittedAssetBytes:omittedAssets.reduce((n,a)=>n+a.bytes,0)};
}
export function entrySignature(entries){
 const h=createHash('sha256');
 for(const e of entries){
  h.update(e.name+'\0');
  if(!e.isDirectory){const s=fs.statSync(e.absolute);h.update(`${s.size}:${s.mtimeMs}:${s.ctimeMs}\0`)}
 }
 return h.digest('hex');
}

/** FILE CHANGE ONLY pre-delivery check, on two quiescent extracted work trees BEFORE sync.
 * Independent of lean ZIP filters: include all workspace source/evidence and unknown root files; exclude only root runtime directories.
 * Exact file paths are intentional; never treat permission to change a project as
 * permission to overwrite all of its assets. Does not infer human ACC inside a shared file.
 */
export async function verifyDeliveryScope(baseRoot,candidateRoot,{allowedPaths,protectedPaths=[]}={}){
 const safe=p=>typeof p==='string'&&p.length>0&&!p.includes('\\')&&!p.includes(':')&&!p.startsWith('/')&&!p.split('/').some(s=>!s||s==='.'||s==='..');
 const pathSet=(paths,label)=>{
  if(!Array.isArray(paths)||paths.some(p=>!safe(p))||new Set(paths.map(p=>p.toLowerCase())).size!==paths.length)throw Error('Invalid '+label+' (exact root-relative paths required)');
  return new Set(paths);
 };
 const allowed=pathSet(allowedPaths,'allowedPaths'),protectedSet=pathSet(protectedPaths,'protectedPaths');
 const generated=p=>p==='src/Root.tsx'||p==='src/index.ts'||p==='library/catalog.json'||p==='library/.studio-generated-state.json'||p.startsWith('public/videos/')||/\/production\/(?:SCENE-VO-ACC-BOARD\.md|AUDIO-INVENTORY\.json|VO-TIMELINE\.json)$/.test(p);
 const snapshot=async root=>{
  const entries=await collectEntries([{absolute:root,name:'MotionGraphic-Studio'}],{ignoreNames:(name,rel)=>rel==='MotionGraphic-Studio/'+name&&ignoreNames.has(name)}),files=new Map(),folded=new Set();
  for(const e of entries){if(e.isDirectory)continue;const p=e.name.slice('MotionGraphic-Studio/'.length),key=p.toLowerCase();if(!safe(p)||folded.has(key))throw Error('Unsafe or case-colliding source '+p);folded.add(key);
   const hash=createHash('sha256');for await(const data of fs.createReadStream(e.absolute))hash.update(data);files.set(p,hash.digest('hex'));
  }return files;
 };
 const base=await snapshot(baseRoot),candidate=await snapshot(candidateRoot),changes=[],issues=[];
 for(const p of [...new Set([...base.keys(),...candidate.keys()])].sort()){
  const before=base.get(p)??null,after=candidate.get(p)??null;if(before===after)continue;
  changes.push({path:p,baseSha256:before,sha256:after});
  if(!allowed.has(p))issues.push('Out of scope: '+p);
  if(generated(p)||protectedSet.has(p))issues.push('Protected source: '+p);
  if(after===null)issues.push('Deletion requires separate reviewed backup/removal procedure: '+p);
 }
 for(const p of allowed)if(!changes.some(x=>x.path===p))issues.push('Unchanged or absent payload: '+p);
 for(const p of protectedSet)if(!base.has(p))issues.push('Protected base file missing: '+p);
 // Impact is an advisory routing list, not a second timing source or automatic retime.
 const impact=Object.create(null);for(const {path:p} of changes){const match=projectFilePath(p);if(!match)continue;
  const {slug,file}=match;const checks=impact[slug]??=new Set(['source','scope/ACC','full/segment parity']);
  if(file==='motiongraphic-video.json'||file.startsWith('src/')||file.startsWith('production/')||file.startsWith('public/audio/'))for(const x of ['manifest/segments','narration/VO Guide','motion/camera/cursor/typing','sound cues','spatial fingerprint','ASR/playback/caption freshness','cover/thumbnail','state/decisionLog'])checks.add(x);
  if(file.startsWith('public/audio/')||file.includes('/voiceover/')||file.includes('/vo-original/'))checks.add('original WAV/EDL/listening');
 }
 return {ok:issues.length===0,issues,changes,unchangedFiles:base.size-changes.filter(c=>c.baseSha256!==null).length,impact:Object.fromEntries(Object.entries(impact).map(([k,v])=>[k,[...v]]))};
}
/** Content identity of actual exported bytes, independent of timestamps/absolute paths. */
export async function contextIdentity(entries){
 const files=[];for(const e of entries.filter(e=>!e.isDirectory).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const h=createHash('sha256');for await(const chunk of fs.createReadStream(e.absolute))h.update(chunk);
  files.push([e.name,h.digest('hex')]);
 }
 const project=files.filter(([n])=>n.startsWith('MotionGraphic-Studio/projects/'));
 const master=files.filter(([n])=>!n.startsWith('MotionGraphic-Studio/projects/')&&!n.startsWith('MotionGraphic-Studio/qa-evidence/'));
 const digest=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
 return {algorithm:'sha256-json-path-digest-v1',payloadSha256:digest(files),masterSha256:digest(master),projectSha256:project.length?digest(project):null,fileCount:files.length};
}
