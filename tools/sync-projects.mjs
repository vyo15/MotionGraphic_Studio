#!/usr/bin/env node
/** Source of truth: projects/<slug>/motiongraphic-video.json. No legacy src/videos registration. */
import {enterWorkspace,acquireProductionLock} from './production-lock.mjs';
import { projectFolders, parseProjectPath } from './project-paths.mjs';
import fs from 'node:fs';
import {listRegularFiles,stageAssetTree} from './file-tree.mjs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {inspectSyncState} from './check-sync-state.mjs';
import {validateAddon} from './validate-addon.mjs';
import {fileURLToPath} from 'node:url';
import {captureStudioProps,saveGeneratedState,generatedStateText} from './studio-props-bridge.mjs';
import {registerMissingSceneSegments} from './register-scene-segments.mjs';
import {ensureProjectProductionDocs} from './production-scope.mjs';
import {spawnSync} from 'node:child_process';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const PROJECTS=path.join(ROOT,'projects');
const ROOT_FILE=path.join(ROOT,'src','Root.tsx');
const CATALOG_FILE=path.join(ROOT,'library','catalog.json');
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const js=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const folderName=(title,slug)=>{
 const readable=title.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 return readable||slug;
};
const safeRel=s=>typeof s==='string'&&s.length>0&&!path.isAbsolute(s)&&!s.includes('\\')&&s.split('/').every(t=>t&&t!=='.'&&t!=='..')&&/^[A-Za-z0-9_./-]+$/.test(s);
// Mirrors are generated independently; stage and rename so no half-copied asset is visible.
const assetChanges=[];
const generatedOnly=process.argv.includes('--generated-only');
const stateFile=path.join(ROOT,'library/.studio-generated-state.json');
const hash=b=>createHash('sha256').update(b).digest('hex');
const safeSourceSignature=()=>JSON.stringify(projectFolders(ROOT).map(p=>[p.relative,...listRegularFiles(p.dir,{symlinks:'reject'}).filter(f=>path.relative(p.dir,f)!==path.join('production','SCENE-VO-ACC-BOARD.md')).sort().map(f=>{const st=fs.statSync(f,{bigint:true});return [path.relative(p.dir,f),String(st.size),String(st.mtimeNs),String(st.ctimeNs),String(st.ino)];})]));
let sourceBefore=null;
const generatedWrites=new Map();
function safeGeneratedPath(file,{directory=false}={}){
 const rel=path.relative(ROOT,file);assert(rel&&!rel.startsWith('..')&&!path.isAbsolute(rel),'Unsafe generated path: '+file);
 let current=ROOT;for(const part of rel.split(path.sep)){
  current=path.join(current,part);let st;try{st=fs.lstatSync(current);}catch(e){if(e.code==='ENOENT')continue;throw e;}
  assert(!st.isSymbolicLink()&&(current===file&&!directory?st.isFile():st.isDirectory()),'Unsafe generated output: '+current);
 }
}
const readBytes=file=>fs.existsSync(file)?fs.readFileSync(file):null;
const sameBytes=(a,b)=>a===null?b===null:b!==null&&a.equals(b);
function writeGenerated(file,text){
 if(!generatedOnly){fs.writeFileSync(file,text);return;}
 safeGeneratedPath(file);
 const original=baseline.find(x=>x.file===file);assert(original,'Generated target not snapshotted: '+file);
 const old=readBytes(file),next=Buffer.from(text);assert(sameBytes(old,original.bytes),'Generated output changed during sync; preserved: '+file);
 if(sameBytes(old,next))return;
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const temp=file+'.'+randomUUID()+'.sync-tmp';let owned=false;
 try{fs.writeFileSync(temp,next,{flag:'wx'});owned=true;assert(sameBytes(readBytes(file),old),'Generated output changed before publication: '+file);fs.renameSync(temp,file);generatedWrites.set(file,next);}
 finally{if(owned)fs.rmSync(temp,{force:true});}
}

function syncAssets(project,slug){
 const base=path.join(ROOT,'public/videos'),mirror=path.join(base,slug);
 fs.mkdirSync(base,{recursive:true});
 const origin=path.join(project,'public');
 const tag=randomUUID();
 const next=path.join(base,'.stage-'+slug+'-'+tag),old=path.join(base,'.backup-'+slug+'-'+tag);
 let staged=false;
 try{
  const result=stageAssetTree(origin,mirror,next);
  if(!result.changed){console.log('[ASSET SYNC] '+slug+' — unchanged bytes; mirror reused.');return;}
  staged=true;
  console.log(`[ASSET SYNC] ${slug} — ${result.reused} reused, ${result.copied} copied.`);
  assert(!fs.existsSync(old),'Generated backup destination already exists: '+old);
  const hadOld=fs.existsSync(mirror);
  if(hadOld)fs.renameSync(mirror,old);
  try{fs.renameSync(next,mirror)}catch(e){if(hadOld)fs.renameSync(old,mirror);throw e}
  assetChanges.push({mirror,old,hadOld});
 }finally{if(staged&&fs.existsSync(next))fs.rmSync(next,{recursive:true,force:true})}
}
function preflightAllProjects(){
 if(!fs.existsSync(PROJECTS))return;
 for(const entry of projectFolders(ROOT)){
  const dir=entry.dir;
  const result=validateAddon(dir,{root:ROOT,sourceCheck:false});
  if(!result.ok){const error=Error(`Preflight project ${entry.name} gagal: ${result.errors.join('; ')}`);if(result.errors.length&&result.errors.every(m=>m.startsWith('Native editable: Target native hilang:')))error.code='NATIVE_EDITABLE_PENDING';throw error;}
 }
}
// Save generated files and manifest state; restore on failure without touching video scene source.
function rollbackSnapshot(){
 const registry=[ROOT_FILE,CATALOG_FILE,path.join(ROOT,'library','.studio-generated-state.json')];
 for(const d of projectFolders(ROOT)){
  if(!generatedOnly){registry.push(d.manifest);registry.push(path.join(d.dir,'src/config/narration.json'));}
  else registry.push(path.join(d.dir,'production/SCENE-VO-ACC-BOARD.md'));
 }
 return registry.map(file=>{if(generatedOnly)safeGeneratedPath(file);return {file,bytes:readBytes(file)};});
}
function restoreSnapshot(snapshot){
 for(const {file,bytes} of snapshot){
  if(generatedOnly){if(!generatedWrites.has(file))continue;safeGeneratedPath(file);if(!sameBytes(readBytes(file),generatedWrites.get(file))){console.error('[ROLLBACK CONFLICT] External edit preserved: '+file);continue;}}
  if(bytes===null){if(fs.existsSync(file))fs.rmSync(file,{force:true});}
  else if(!fs.existsSync(file)||!fs.readFileSync(file).equals(bytes)){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes)}
 }
}
function finishAssets(commit){
 for(const ch of assetChanges.reverse()){
  if(!commit){
   fs.rmSync(ch.mirror,{recursive:true,force:true});
   if(ch.hadOld&&fs.existsSync(ch.old))fs.renameSync(ch.old,ch.mirror);
  }else if(ch.hadOld){try{fs.rmSync(ch.old,{recursive:true,force:true});}catch(e){console.warn('[ASSET SYNC] Old generated mirror retained for manual cleanup: '+ch.old+' '+e.message);}}
 }
 assetChanges.length=0;
}
function archiveContains(slug,id){
 const trash=path.join(ROOT,'library','sampah');
 if(!fs.existsSync(trash))return false;
 return fs.readdirSync(trash,{withFileTypes:true}).filter(x=>x.isDirectory()).some(x=>{
  const file=path.join(trash,x.name,'restore.json');
  if(!fs.existsSync(file))return false;
  try{const data=js(file);return data.type==='folder'&&data.video?.id===id&&parseProjectPath(data.projectDir)?.slug===slug&&fs.existsSync(path.join(trash,x.name,'project','motiongraphic-video.json'))}
  catch{return false}
 });
}
function preflightProjectSafety(old){
 // Must run BEFORE captureStudioProps() and any source/catalog/asset mutation.
 const currentIds=new Set();
 for(const entry of projectFolders(ROOT)){
  const m=entry.manifest;
  if(fs.existsSync(m))currentIds.add(js(m).id); // Preserve ID across legitimate rename.
 }
 const missing=old.videos.filter(v=>v.projectDir&&!currentIds.has(v.id)&&!archiveContains(v.slug,v.id));
 assert(!missing.length,
   'SYNC DIBATALKAN untuk melindungi project hilang (bukan arsip): '+missing.map(v=>v.slug).join(', ')+
   '. Pulihkan folder projects/<slug> dari backup terlebih dahulu. Katalog/Root/asset belum diubah.');
}
function initialNarration(project,m){
 const file=path.join(project,'src','config','narration.json');
 if(fs.existsSync(file))return;
 const segments=m.segments?.length?m.segments.map(s=>({
  scene:s.title,startFrame:s.startFrame,endFrame:s.startFrame+s.durationInFrames,text:''
 })):[{scene:'FULL',startFrame:0,endFrame:m.durationInFrames,text:''}];
 fs.mkdirSync(path.dirname(file),{recursive:true});
 fs.writeFileSync(file,JSON.stringify({schemaVersion:1,status:'draft',beats:segments},null,2)+'\n');
 console.log(`[VO GUIDE] Template naskah dibuat: projects/${m.slug}/src/config/narration.json (isi text sebelum preview guide).`);
}
function readNarration(project,m){
 const file=path.join(project,'src','config','narration.json');
 if(!fs.existsSync(file))return [];
 const data=js(file);
 assert(data.schemaVersion===1&&Array.isArray(data.beats),`Format narration.json tidak valid: ${m.slug}`);
 let prev=0;
 for(const [i,b] of data.beats.entries()){
  assert(typeof b.scene==='string'&&typeof b.text==='string',`Narration beat ${i} perlu scene dan text: ${m.slug}`);
  assert(Number.isInteger(b.startFrame)&&Number.isInteger(b.endFrame)&&b.startFrame===prev&&b.endFrame>b.startFrame&&b.endFrame<=m.durationInFrames,
   `Timing narration beat ${i} tidak berurutan / melebihi durasi: ${m.slug}`);
  prev=b.endFrame;
 }
 assert(!data.beats.length||prev===m.durationInFrames,`Narration ${m.slug} harus menutup semua frame video`);
 return data.beats; // VO Guide tersedia juga untuk template kosong (editable melalui Props).
}
async function main(){
 assert(!fs.existsSync(path.join(ROOT,'motiongraphic-video.json')),'Manifest video ditemukan di ROOT Studio; pindahkan folder video utuh ke projects/<slug>/');
 if(!generatedOnly)fs.mkdirSync(PROJECTS,{recursive:true});
 safeGeneratedPath(path.join(ROOT,'public/videos'),{directory:true});
 safeGeneratedPath(path.join(ROOT,'library/backups'),{directory:true});
 const old=fs.existsSync(CATALOG_FILE)?js(CATALOG_FILE):{schemaVersion:1,videos:[]};
 assert(Array.isArray(old.videos),'library/catalog.json tidak valid');
 assert(!old.videos.some(v=>!v.projectDir),'Katalog masih berisi project legacy; migrasikan dulu ke projects/<slug>/');
 preflightProjectSafety(old);
  preflightAllProjects(); // before any capture, auto-registration or source/catalog/asset mutation
  baseline=rollbackSnapshot(); // read-only preflight failures must not rewrite identical source or reset watcher retries
  // Empty Master imports can legitimately contain a stale generated-state snapshot from an old
  // Master backup. Only bypass props capture if BOTH catalog and projects are empty, and Root
  // is the exact known empty registry. Never bypass the guard for a real/editable composition.
  const activeFolders=projectFolders(ROOT);
  const initialEmptyRoot=[
    "import React from 'react';",
    "import {Folder} from 'remotion';",
    '/** Initial empty registry. npm run sync generates the actual Root. */',
    'export const Root: React.FC = () => <Folder name="Videos">{null}</Folder>;',
  ].join('\n');
  const rootNow=fs.existsSync(ROOT_FILE)?fs.readFileSync(ROOT_FILE,'utf8').replace(/\r\n/g,'\n').trim():'';
  const safeEmptyReset=old.videos.length===0&&activeFolders.length===0&&rootNow===initialEmptyRoot;
  if(generatedOnly){
   // Handoff never merges native Save Props or bootstraps authored files.
   // Root must be a known generated baseline (or exact empty initial registry).
   assert(safeEmptyReset||(!old.videos.length&&rootNow===initialEmptyRoot&&!fs.existsSync(stateFile))|| (fs.existsSync(ROOT_FILE)&&fs.existsSync(stateFile)&&(()=>{const saved=js(stateFile),raw=fs.readFileSync(ROOT_FILE,'utf8');return saved.version===2&&saved.rootText===raw&&saved.rootHash===hash(raw);})()),'SMART SYNC BLOCKED: Root/generated state belum terbukti aman atau ada Save Props. Buka dev untuk rekonsiliasi; tidak ditimpa.');
   sourceBefore=safeSourceSignature();
  }else if(safeEmptyReset)console.log('[SYNC] Master kosong terverifikasi; generated state lama akan diperbarui tanpa memulihkan video yang sudah dihapus.');
  else {
    try {captureStudioProps(ROOT)}
    catch(error){
      const recovery=path.join(ROOT,'tools/reconcile-generated-state.mjs');
      if(!/Root.tsx berubah selain Props/.test(String(error.message)) || !fs.existsSync(recovery))throw error;
      // Reconciliation does not waive protection: exact canonical rebuild in a
      // sandbox is mandatory. An arbitrary Root edit still causes a hard fail.
      const proof=spawnSync(process.execPath,[recovery,'--repair'],{cwd:ROOT,encoding:'utf8',timeout:60000});
      if(proof.status!==0){console.warn('[SYNC STATE] Recovery ditolak: '+(proof.stderr||proof.stdout||'tidak cocok').trim().slice(-800));throw error}
      console.log((proof.stdout||'').trim());
      captureStudioProps(ROOT);
    }
  }
 if(!generatedOnly)registerMissingSceneSegments(ROOT);
 const dirs=projectFolders(ROOT);
 const entries=[],imports=[],segmentDeclarations=[],comps=[],ids=new Set(),slugs=new Set(),folderNames=new Set(),allCompositions=[];
 for(const dir of dirs){
  const slug=dir.name,folder=dir.dir,manifest=dir.manifest;
  assert(fs.existsSync(manifest),`Folder projects/${slug} tanpa motiongraphic-video.json`);
  const m=js(manifest);
  assert(/^[a-z][a-z0-9-]{1,48}$/.test(m.slug||'')&&m.slug===slug, `Nama folder dan slug berbeda pada projects/${slug} (slug manifest: ${m.slug}). Jangan ubah manifest manual. Jalankan: npm run rename -- ${m.id} --adopt-folder (mengikuti nama folder), atau npm run rename -- ${m.id} --repair (mengikuti slug manifest).`);
  assert(/^[A-Z][A-Za-z0-9]{2,80}$/.test(m.id||''),'ID komposisi tidak valid: '+m.id);
  assert(typeof m.title==='string'&&m.title.trim(),'title wajib: '+slug);
  assert(/^[A-Za-z_$][\w$]*$/.test(m.exportName||''),'exportName tidak valid: '+slug);
  assert(safeRel(m.entry)&&m.entry.startsWith('src/')&&/\.(tsx|jsx)$/.test(m.entry),'entry source tidak valid: '+slug);
  assert(fs.existsSync(path.join(folder,m.entry)),'File entry tidak ada: '+slug+'/'+m.entry);
  for(const k of ['width','height','fps','durationInFrames'])assert(Number.isInteger(m[k])&&m[k]>0&&m[k]<=100000,'Nilai '+k+' tidak valid: '+slug);
  assert(!ids.has(m.id)&&!slugs.has(slug),'ID atau slug duplikat: '+m.id);ids.add(m.id);slugs.add(slug);
  const host=js(path.join(ROOT,'package.json'));
  const deps=fs.existsSync(path.join(folder,'package.json'))?js(path.join(folder,'package.json')).dependencies||{}:{};
  for(const name of Object.keys(deps))assert(Object.hasOwn({...host.dependencies,...host.devDependencies},name),'Dependency belum di Master: '+name);
  for(const file of listRegularFiles(folder,{symlinks:'reject'}))assert(!path.relative(folder,file).split(path.sep).some(s=>['node_modules','.git','dist'].includes(s)),'Project berisi folder build: '+file);
  const projectFolder=folderName(m.studioFolderName||m.title,slug);
  assert(!folderNames.has(projectFolder),`Nama folder sidebar duplikat: ${projectFolder}. Perbarui judul video supaya berbeda.`);
  folderNames.add(projectFolder);
  const rawSegments=m.segments??[];
  assert(Array.isArray(rawSegments),'segments harus array: '+slug);
  const segments=[];
  let nextFrame=0;
  for(const seg of rawSegments){
   assert(seg&&typeof seg==='object'&&!Array.isArray(seg),'Data segmen tidak valid: '+slug);
   assert(/^[A-Za-z][A-Za-z0-9-]{1,75}$/.test(seg.id||''),'ID segmen tidak valid: '+slug);
   assert(!ids.has(seg.id),`ID segmen duplikat: ${seg.id}`);
   assert(typeof seg.title==='string'&&seg.title.trim(),'Judul segmen wajib: '+seg.id);
   assert(Number.isInteger(seg.startFrame)&&seg.startFrame===nextFrame,`Start frame segmen ${seg.id} harus ${nextFrame} (berurutan tanpa celah)`);
   assert(Number.isInteger(seg.durationInFrames)&&seg.durationInFrames>0,`Durasi segmen ${seg.id} tidak valid`);
   nextFrame+=seg.durationInFrames;
   assert(nextFrame<=m.durationInFrames,`Segmen ${seg.id} melampaui durasi video`);
   ids.add(seg.id);
   segments.push({id:seg.id,title:seg.title,startFrame:seg.startFrame,durationInFrames:seg.durationInFrames});
  }
  if(segments.length)assert(nextFrame===m.durationInFrames,`Segmen ${slug} tidak menutupi seluruh video (akhir ${nextFrame}, total ${m.durationInFrames})`);
  const alias='FolderProject_'+slug.replaceAll('-','_');
  const segmentSource=path.join(folder,'src','SegmentVideo.tsx');
  const directSegments=fs.existsSync(segmentSource);
  if(directSegments) assert(/export\s+(?:const|function)\s+SegmentVideo\b/.test(fs.readFileSync(segmentSource,'utf8')),
    `src/SegmentVideo.tsx harus export const SegmentVideo untuk ${slug}`);
  else if(segments.length)console.log(`[EDITOR SCENE INFO] ${slug}: source SegmentVideo.tsx belum ada; segmen tetap preview frame (belum layer langsung).`);
  // Only newly-added projects get a blank narration template. Existing video source stays untouched.
  if(!old.videos.some(v=>v.id===m.id)){
   if(generatedOnly)assert(fs.existsSync(path.join(folder,'src/config/narration.json')),'SMART SYNC BLOCKED: project baru perlu inisialisasi melalui dev: '+slug);
   else initialNarration(folder,m);
  }
  if(generatedOnly&&old.videos.some(v=>v.id===m.id&&v.voiceGuideCompositionId))assert(fs.existsSync(path.join(folder,'src/config/narration.json')),'SMART SYNC BLOCKED: narration lama hilang; pulihkan atau review: '+slug);
  const guideBeats=readNarration(folder,m);
  const props=m.defaultProps&&typeof m.defaultProps==='object'&&!Array.isArray(m.defaultProps)?m.defaultProps:{};
  imports.push(`import {${m.exportName} as ${alias}} from '../${dir.relative}/${m.entry.replace(/\.(tsx|jsx)$/,'')}';`);
  if(directSegments)imports.push(`import {SegmentVideo as ${alias}_editable} from '../${dir.relative}/src/SegmentVideo';`);
  const fullAlias=alias+'_full';
  segmentDeclarations.push(`const ${fullAlias} = createFullPreviewComposition(${alias}, ${m.durationInFrames});`);
  const guideAlias=alias+'_voice_guide';
  if(guideBeats.length)segmentDeclarations.push(`const ${guideAlias} = createFullPreviewComposition(${alias}, ${m.durationInFrames}, ${JSON.stringify(guideBeats)});`);
  const fullPart=`          <Composition id=${JSON.stringify(m.id)} component={${fullAlias}} width={${m.width}} height={${m.height}} fps={${m.fps}} durationInFrames={${m.durationInFrames}} defaultProps={${JSON.stringify(props)}} />`;
  const sceneParts=[];
  allCompositions.push({id:m.id,ownerId:m.id,defaultProps:props});
  const guideId=m.id+'VOGuide';
  const guideProps={...props,voiceGuide:{status:'draft',beats:guideBeats}}; // editable di native Studio Props, disimpan ke narration.json
  const guidePart=guideBeats.length?`        <Folder name="VO-Guide"><Composition id=${JSON.stringify(guideId)} component={${guideAlias}} width={${m.width}} height={${m.height}} fps={${m.fps}} durationInFrames={${m.durationInFrames}} defaultProps={${JSON.stringify(guideProps)}} /></Folder>`:null;
  if(guidePart){
   assert(!ids.has(guideId),`ID VO Guide bentrok: ${guideId}`);
   ids.add(guideId);
   allCompositions.push({id:guideId,ownerId:m.id,kind:'voiceGuide',defaultProps:guideProps});
  }
  for(const [i,seg] of segments.entries()){
   const partAlias=alias+'_segment_'+i;
   segmentDeclarations.push(directSegments
     ? `const ${partAlias} = createEditableSegmentComposition(${alias}_editable, ${i});`
     : `const ${partAlias} = createSegmentComposition(${alias}, ${seg.startFrame}, ${seg.durationInFrames});`);
   sceneParts.push(`          <Composition id=${JSON.stringify(seg.id)} component={${partAlias}} width={${m.width}} height={${m.height}} fps={${m.fps}} durationInFrames={${seg.durationInFrames}} defaultProps={${JSON.stringify(props)}} />`);
   allCompositions.push({id:seg.id,ownerId:m.id,defaultProps:props});
  }
  // Dashboard Remotion bawaan: dua folder jelas, tanpa editor/route tambahan.
  // ID composition tetap sama sehingga render, props, dan bookmark existing tidak berubah.
  const parts=[`        <Folder name="Full-Video">`,fullPart,'        </Folder>'];
  if(guidePart)parts.push(guidePart);
  if(sceneParts.length)parts.push('        <Folder name="Scenes">',...sceneParts,'        </Folder>');
  comps.push({style:dir.channel??dir.style,text:`      <Folder name=${JSON.stringify(projectFolder)}>\n${parts.join('\n')}\n      </Folder>`});
  entries.push({...(m.channelProfile?{channelProfile:m.channelProfile}:{}),...(m.creativeProfile?{creativeProfile:m.creativeProfile}:{}),id:m.id,slug,title:m.title,width:m.width,height:m.height,fps:m.fps,durationInFrames:m.durationInFrames,assetPrefix:`videos/${slug}`,source:`${dir.relative}/${m.entry}`,projectDir:dir.relative,exportName:m.exportName,defaultProps:props,segments,...(guidePart?{voiceGuideCompositionId:guideId}:{})});
 }
 const groupedComps=[...comps.filter(c=>!c.style).map(c=>c.text),...Object.entries({'titipkan-kisah':'Titipkan Kisah',teknologi:'Project V','minimal-editorial':'01 - Minimal Editorial','realistic-ui':'02 - Realistic UI','immersive-pov-flat-vector':'03 - Immersive POV Flat Vector'}).flatMap(([style,label])=>{const list=comps.filter(c=>c.style===style);return list.length?[`      <Folder name=${JSON.stringify(folderName(label,style))}>`,...list.map(c=>c.text.split('\n').map(line=>'  '+line).join('\n')),'      </Folder>']:[];})];
 const rootText=`import React from 'react';\nimport {Composition, Folder} from 'remotion';\nimport {createSegmentComposition,createEditableSegmentComposition} from './SegmentComposition';\nimport {createFullPreviewComposition} from './FullPreviewComposition';\n// AUTO-FOLDER-IMPORTS:START\n${imports.join('\n')}\n// AUTO-FOLDER-IMPORTS:END\n${segmentDeclarations.join('\n')}\n\n/** AUTO-GENERATED via npm run sync — jangan edit manual. */\nexport const Root: React.FC = () => (\n  <Folder name="Videos">\n    {/* AUTO-FOLDER-COMPOSITIONS:START */}\n${groupedComps.join('\n')}\n    {/* AUTO-FOLDER-COMPOSITIONS:END */}\n  </Folder>\n);\n`;
 const catalogText=JSON.stringify({schemaVersion:1,videos:entries},null,2)+'\n';
 const previousRoot=fs.existsSync(ROOT_FILE)?fs.readFileSync(ROOT_FILE,'utf8'):'';
 const previousCatalog=fs.existsSync(CATALOG_FILE)?fs.readFileSync(CATALOG_FILE,'utf8'):'';
 const changed=previousRoot!==rootText||previousCatalog!==catalogText;
 // All project manifests are valid before changing files or mirrors.
 if(generatedOnly){
  assert(sourceBefore===safeSourceSignature(),'Source berubah selama perencanaan sync; ulangi setelah stabil.');
  for(const {file,bytes} of baseline.filter(x=>[ROOT_FILE,CATALOG_FILE,stateFile].includes(x.file))){const now=fs.existsSync(file)?fs.readFileSync(file):null;assert(bytes===null?now===null:now!==null&&bytes.equals(now),'Registry berubah saat planning; tidak ditimpa: '+file);}
 }
 mutationStarted=true;
 if(changed){
  const backup=path.join(ROOT,'library/backups');fs.mkdirSync(backup,{recursive:true});
  const tag=new Date().toISOString().replace(/[:.]/g,'-');
  if(previousRoot)fs.writeFileSync(path.join(backup,`Root-${tag}.txt`),previousRoot);
  if(previousCatalog)fs.writeFileSync(path.join(backup,`catalog-${tag}.json`),previousCatalog);
  if(previousRoot!==rootText)writeGenerated(ROOT_FILE,rootText);
  if(previousCatalog!==catalogText)writeGenerated(CATALOG_FILE,catalogText);
  // Preserve all historical backups. Pruning is an explicit user action, never implicit.

 }
 const active=new Set(entries.map(v=>v.slug));
 const mirrors=path.join(ROOT,'public/videos');fs.mkdirSync(mirrors,{recursive:true});
 for(const name of fs.readdirSync(mirrors)){
  // Mirrors are generated. Only remove known, previously registered projects that are no longer active.
  if(!active.has(name)&&old.videos.some(v=>v.slug===name&&v.projectDir)){
   const mirror=path.join(mirrors,name),oldMirror=path.join(mirrors,'.backup-'+name+'-'+randomUUID());
   safeGeneratedPath(mirror,{directory:true});assert(!fs.existsSync(oldMirror),'Generated backup destination already exists: '+oldMirror);
   fs.renameSync(mirror,oldMirror);assetChanges.push({mirror,old:oldMirror,hadOld:true});
  }
 }
 if(generatedOnly)writeGenerated(stateFile,generatedStateText(rootText,allCompositions));
 else saveGeneratedState(ROOT,rootText,allCompositions);
 for(const {slug,projectDir} of entries){
  const dir=path.join(ROOT,projectDir);
  syncAssets(dir,slug);
  const manifest=js(path.join(dir,'motiongraphic-video.json'));
  const added=generatedOnly?[]:ensureProjectProductionDocs(dir,manifest);
  if(added.length)console.log(`[PRODUCTION SCOPE] ${slug}: ${added.length} file panduan produksi dibuat (tanpa overwrite).`);
  // Derived VO/ACC board: no new approval source, always reflects project metadata.

 }
 // Optional derived dashboard helper. Legacy test fixtures / older Master copies
 // may not include this tool; normal Remotion sync must still work safely.
 const boardTool=path.join(ROOT,'tools','scene-approval-board.mjs');
 if(generatedOnly&&fs.existsSync(boardTool)){
  const {analyze,markdown,BOARD}=await import('./scene-approval-board.mjs');
  for(const p of dirs){const file=path.join(p.dir,'production',BOARD);writeGenerated(file,markdown(analyze(p.dir)));}
 }else if(fs.existsSync(boardTool)) {
  const board=spawnSync(process.execPath,[boardTool,'--all','--write'],{cwd:ROOT,encoding:'utf8',timeout:20000});
  if(board.status===0){if(board.stdout?.trim())console.log(board.stdout.trim());}
  else {const message='[SCENE BOARD WARNING] '+(board.stderr||board.stdout||'generator failed').trim();if(generatedOnly)throw Error(message);console.warn(message);}
 }
 if(generatedOnly){
  assert(sourceBefore===safeSourceSignature(),'Source berubah selama generated sync; tidak menerbitkan handoff.');
  const result=await inspectSyncState(ROOT);assert(result.ok,'SMART SYNC parity gagal: '+result.issues.join('; '));
  assert(sourceBefore===safeSourceSignature(),'Source changed during final parity check.');
  console.log(`[SMART SYNC] ${generatedWrites.size||assetChanges.length?'UPDATED':'UP TO DATE — no generated writes'} | ${generatedWrites.size} files, ${assetChanges.length} mirror trees changed. Authored source/ACC unchanged.`);
 }
 console.log(`[FOLDER SYNC] ${entries.length} folder video, ${allCompositions.length} komposisi (lengkap + segmen); ${changed?'registrasi diperbarui':'sudah sinkron'}.`);
}
let baseline=null,releaseSync;
let mutationStarted=false;
try{
 enterWorkspace(ROOT);
 releaseSync=acquireProductionLock(ROOT,'registry-sync');
 await main();
 finishAssets(true);
 if(process.argv.includes('--validate')){const r=spawnSync(process.execPath,[path.join(ROOT,'tools/validate-library.mjs')],{cwd:ROOT,stdio:'inherit',timeout:300000});if(r.status!==0)process.exitCode=1;}
}catch(e){
 try{if(baseline&&(!generatedOnly||mutationStarted)){finishAssets(false);restoreSnapshot(baseline)}}
 catch(rollbackError){console.error('[ROLLBACK ERROR] '+rollbackError.message)}
 console.error('[FOLDER SYNC ERROR] '+e.message);process.exitCode=e.code==='NATIVE_EDITABLE_PENDING'&&baseline===null?65:1;
}finally{if(releaseSync)releaseSync();}
