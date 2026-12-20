#!/usr/bin/env node
/** Read-only registration/manifest parity. Never writes source, Props or generated files. */
import { projectFolders } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const segmentShape=({id,title,startFrame,durationInFrames})=>({id,title,startFrame,durationInFrames});
export async function inspectSyncState(root=ROOT){
 const issues=[],staleIssues=[],blockedIssues=[];
 const error=(msg,kind='blocked')=>{issues.push(msg);(kind==='stale'?staleIssues:blockedIssues).push(msg);};let count=0;
 try{
  const catalog=read(path.join(root,'library/catalog.json'));
  if(!Array.isArray(catalog.videos))throw Error('library/catalog.json tidak valid');
  count=catalog.videos.length;
  const registered=new Map(),ids=new Set(),found=new Set();
  for(const v of catalog.videos){
   if(registered.has(v.slug)||ids.has(v.id))error('Duplikat registry: '+v.slug+' / '+v.id);
   registered.set(v.slug,v);ids.add(v.id);
  }
  const rootFile=path.join(root,'src/Root.tsx'),stateFile=path.join(root,'library/.studio-generated-state.json');
  const rootText=fs.readFileSync(rootFile,'utf8');
  const state=fs.existsSync(stateFile)?read(stateFile):null;
  if(state?.rootText!==undefined&&String(state.rootText).replace(/\r\n/g,'\n')!==rootText.replace(/\r\n/g,'\n'))error('Root berubah sejak sync terakhir; simpan/rekonsiliasi Props melalui dev, jangan overwrite manual.');
  // A real generated v2 registry has literal composition props. Reuse the same parser as Studio Save.
  // Minimal legacy fixtures without generated state still get manifest/catalog checks.
  let props=null,metadata=null;
  if(state?.version===2){const {parseCompositions}=await import('./studio-props-bridge.mjs');({props,metadata}=parseCompositions(rootText));}
  const projects=path.join(root,'projects');
  for(const entry of projectFolders(root)){
   const dir=entry.dir,file=entry.manifest;
   if(!fs.existsSync(file)){error('Manifest hilang: projects/'+entry.name);continue;}
   try{
    const m=read(file),slug=entry.name;found.add(slug);const v=registered.get(slug);
    if(!v){error('Project belum terdaftar: '+slug+' (jalankan npm run dev)','stale');continue;}
    const mismatch=field=>error('Katalog belum sinkron dengan manifest: '+slug+' ('+field+')','stale');
    for(const key of ['id','slug','title','width','height','fps','durationInFrames','exportName','channelProfile','creativeProfile'])if(!isDeepStrictEqual(m[key],v[key]))mismatch(key);
    if(m.entry!==undefined&&v.source!==`${entry.relative}/${m.entry}`)mismatch('source');
    if(v.projectDir!==undefined&&v.projectDir!==entry.relative)mismatch('projectDir');
    const segments=(m.segments??[]).map(segmentShape);
    let cursor=0;for(const seg of segments){if(!Number.isInteger(seg.startFrame)||seg.startFrame!==cursor||!Number.isInteger(seg.durationInFrames)||seg.durationInFrames<=0)throw Error('Segment timing tidak berurutan: '+seg.id);cursor+=seg.durationInFrames;}
    if(segments.length&&cursor!==m.durationInFrames)throw Error('Segment tidak menutupi durasi video');
    if(!isDeepStrictEqual(segments,(v.segments??[]).map(segmentShape)))mismatch('segments');
    const expectedProps=m.defaultProps??{};
    if(!isDeepStrictEqual(expectedProps,v.defaultProps??{}))mismatch('defaultProps');
    const narrFile=path.join(dir,'src/config/narration.json');let beats=[];
    if(fs.existsSync(narrFile)){
     const n=read(narrFile);if(n.schemaVersion!==1||!Array.isArray(n.beats))throw Error('Format narration.json tidak valid');beats=n.beats;
     let end=0;for(const [i,b] of beats.entries()){
      if(typeof b.scene!=='string'||typeof b.text!=='string'||!Number.isInteger(b.startFrame)||!Number.isInteger(b.endFrame)||b.startFrame!==end||b.endFrame<=b.startFrame||b.endFrame>m.durationInFrames)throw Error('Timing narration beat '+i+' tidak berurutan / melebihi durasi');
      end=b.endFrame;
     }
     if(beats.length&&end!==m.durationInFrames)throw Error('Narration tidak menutup semua frame video');
    }
    if((v.voiceGuideCompositionId??null)!==(beats.length?m.id+'VOGuide':null))mismatch('VO Guide registration');
    if(props){
     for(const [id,durationInFrames] of [[m.id,m.durationInFrames],...segments.map(s=>[s.id,s.durationInFrames]),...(beats.length?[[m.id+'VOGuide',m.durationInFrames]]:[])]){
      const expected={width:m.width,height:m.height,fps:m.fps,durationInFrames};
      if(!isDeepStrictEqual(metadata.get(id),expected))error('Root metadata belum sinkron: '+id,'stale');
     }
     for(const id of [m.id,...segments.map(s=>s.id)])if(!isDeepStrictEqual(props.get(id),expectedProps))error('Root Props belum sinkron: '+id,'stale');
     if(beats.length&&!isDeepStrictEqual(props.get(m.id+'VOGuide'),{...expectedProps,voiceGuide:{status:'draft',beats}}))error('Root VO Guide belum sinkron: '+slug,'stale');
    }
   }catch(e){error('Manifest/narration tidak valid: '+entry.name+': '+e.message);}
  }
  for(const slug of registered.keys())if(!found.has(slug))error('Project terdaftar hilang dari projects/: '+slug);
 }catch(e){error(e.message);}
 // STALE is a diagnosis, not permission to overwrite. Generated-only sync
 // separately verifies the Root baseline and authored source before writes.
 return {ok:issues.length===0,count,issues,classification:blockedIssues.length?'REGISTRY_BLOCKED':staleIssues.length?'REGISTRY_STALE':'REGISTRY_CURRENT',staleIssues,blockedIssues};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const r=await inspectSyncState();for(const m of r.issues)console.error('[SYNC CHECK FAIL] '+m);
 console.log(`[SYNC CHECK] ${r.count} project terdaftar, ${r.issues.length} masalah; READ-ONLY.`);if(!r.ok){console.log('[SYNC STATE] '+r.classification+' — stale parity is not permission to overwrite authored files.');process.exitCode=1;}
}
