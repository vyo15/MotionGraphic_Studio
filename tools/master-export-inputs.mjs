/** One source list and lean policy shared by manual Master ZIP and ChatGPT handoff. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {handoffEvidenceSources} from './spatial-evidence-index.mjs';
import {collectEntries} from './zip-core.mjs';
export const ignoreNames=new Set(['node_modules','.git','.cache','dist','build','coverage','.next','tmp','temp','.remotion','out','exports','qa-out']);
// Source names shared by all Master export variants. External archives are not workspace source.
export const coreSourceNames=['src','tools','contracts','templates','docs','package.json','package-lock.json','tsconfig.json','.gitignore','.gitattributes','README.md','CHATGPT-READ-FIRST.md','CHATGPT-HISTORY.md','PRODUCTION-RULES.md','AGENTS.md','public/README.txt','SETUP-WINDOWS.bat','ENGINE-ONLY.json'];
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
 return [...coreSourceNames,'projects','library','tests'].filter(n=>fs.existsSync(path.join(root,n))).map(n=>({absolute:path.join(root,n),name:'MotionGraphic-Studio/'+n}));
}
export const masterEntries=(root,{fast=false}={})=>collectEntries([...masterSources(root),...handoffEvidenceSources(root,{fast})],{ignoreNames:exportIgnoreName,ignoreRelative:n=>ignoreRelative(n,true)});
/** Context-only handoff; never treated as a standalone backup or runnable Master. */
export function selectContextEntries(entries,scope){
 const prefix='MotionGraphic-Studio/', projects=entries.filter(e=>!e.isDirectory&&/^MotionGraphic-Studio\/projects\/[^/]+\/motiongraphic-video\.json$/.test(e.name)).map(e=>e.name.split('/')[2]).sort();
 if(scope!=='new'&&!projects.includes(scope))throw Error('Unknown context project: '+scope);
 const evidence=new Set();
 if(scope!=='new')for(const e of entries){if(e.name.startsWith(prefix+'qa-evidence/')&&e.name.endsWith('/summary.json')){const v=JSON.parse(fs.readFileSync(e.absolute,'utf8'));if(v.slug===scope)evidence.add(e.name.slice(0,-'summary.json'.length));}}
 const omittedAssets=[];
 const result=entries.filter(e=>{
  const p=e.name.slice(prefix.length);
  if(p.startsWith('projects/')){const slug=p.split('/')[1];if(slug&&(scope==='new'||slug!==scope))return false;}
  if(p.startsWith('qa-evidence/'))return [...evidence].some(x=>e.name.startsWith(x));
  // Archival source originals are not audition WAVs. Preserve their identity in the context marker.
  if(/^library\/sfx\/[^/]+\/originals\//.test(p)){if(!e.isDirectory){const b=fs.readFileSync(e.absolute);omittedAssets.push({path:p,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex'),reason:'archival-original; retained in full backup'});}return false;}
  // Generated global registry would incorrectly promise omitted projects are available.
  return !['src/Root.tsx','library/catalog.json','library/.studio-generated-state.json'].includes(p);
 });
 return {entries:result,omittedProjects:projects.filter(s=>scope==='new'||s!==scope),omittedAssets:omittedAssets.sort((a,b)=>a.path.localeCompare(b.path)),omittedAssetBytes:omittedAssets.reduce((n,a)=>n+a.bytes,0)};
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
 const impact=Object.create(null);for(const {path:p} of changes){const match=/^projects\/([^/]+)\/(.+)$/.exec(p);if(!match)continue;
  const [,slug,file]=match;const checks=impact[slug]??=new Set(['source','scope/ACC','full/segment parity']);
  if(file==='motiongraphic-video.json'||file.startsWith('src/')||file.startsWith('production/')||file.startsWith('public/audio/'))for(const x of ['manifest/segments','narration/VO Guide','motion/camera/cursor/typing','sound cues','spatial fingerprint','ASR/playback/caption freshness','cover/thumbnail','state/decisionLog'])checks.add(x);
  if(file.startsWith('public/audio/')||file.includes('/voiceover/')||file.includes('/vo-original/'))checks.add('original WAV/EDL/listening');
 }
 return {ok:issues.length===0,issues,changes,unchangedFiles:base.size-changes.filter(c=>c.baseSha256!==null).length,impact:Object.fromEntries(Object.entries(impact).map(([k,v])=>[k,[...v]]))};
}
