#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {completionStatus} from './project-completion.mjs';
import {exportPaths} from './export-paths.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function printVideoList(videos,store=exportPaths().root){
console.log('\n=== DAFTAR VIDEO MOTIONGRAPHIC STUDIO ===');
if(!videos.length)console.log('(Tidak ada video terdaftar)');
for(const [i,v] of videos.entries()){
 const status=completionStatus(root,store,v.slug);
 console.log(`${String(i+1).padStart(2,' ')}. ${v.title}\n     ID: ${v.id} | ${v.width}x${v.height} | ${v.durationInFrames/v.fps}s | ${status.status}${status.reason?' — '+status.reason:''}`);
}
console.log(`\nTotal: ${videos.length} video aktif.`);
const base=path.join(store,'ArchivedProjects');let count=0;
if(fs.existsSync(base))for(const e of fs.readdirSync(base,{withFileTypes:true})){
 if(!e.isDirectory()||e.name.startsWith('.'))continue;
 try{const m=JSON.parse(fs.readFileSync(path.join(base,e.name,'archive-manifest.json'),'utf8'));if(m.generator!=='project-storage-v1')continue;const bytes=Object.values(m.projectProof.files).reduce((n,f)=>n+f.bytes,0);console.log(`  ARCHIVE | ${m.title} [${m.slug}] | ${(bytes/1048576).toFixed(1)} MiB | ${e.name}`);count++;}catch{console.log('  UNVERIFIED ARCHIVE | '+e.name);}
}
console.log(`Total: ${count} arsip tercatat (verifikasi via Smart Maintenance / Pulihkan Project).\n`);

}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {videos}=JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'),'utf8'));
 printVideoList(videos);
}
