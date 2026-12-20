#!/usr/bin/env node
import {operatorLabel} from './operator-status.mjs';
import { projectFolders } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {completionStatus} from './project-completion.mjs';
import {exportPaths} from './export-paths.mjs';
import {verifyArchive} from './project-storage.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function completionNextAction(status){
 switch(status){
  case 'SELESAI': case 'SELESAI · SUDAH UPLOAD': return 'Source masih di Master. Pilih status yang sama untuk mencoba arsip Drive lagi. FINAL ACC terpisah.';
  case 'COMPLETED': return 'FINAL ACC valid; selesai produksi, source masih di workspace, pilih Arsipkan Project untuk memindahkan source.';
  case 'FINAL ACC LEGACY': return 'FINAL ACC historis; arsip memerlukan konfirmasi eksplisit.';
  case 'HQ REVIEW': return 'Full HQ valid; tonton MP4 lalu FINAL ACC & ARSIPKAN.';
  case 'RENDER OUTDATED': return 'Bukti HQ sudah tidak cocok/tersedia; periksa alasan dan render Full HQ ulang.';
  case 'UNVERIFIED': return 'Bukti tidak terverifikasi; periksa alasan, jangan hapus source.';
  case 'IN PROGRESS': return 'Belum ada bukti Full HQ yang valid; render selesai saja bukan FINAL ACC.';
  default: return 'Status tidak dikenal; jangan pindahkan source.';
 }
}
/** Derived, read-only lifecycle view. Live source wins over retained historical archive copies.
 * No status file is used as input to production, render, sync or archive eligibility. */
export function lifecycleSnapshot(root,store){
 const workspace=[],issues=[],archived=new Map();
 const projects=path.join(root,'projects');
 for(const e of projectFolders(root)){
  const f=e.manifest;if(!fs.existsSync(f))continue;
  try{
   const m=JSON.parse(fs.readFileSync(f,'utf8'));
   if(m.slug!==e.name||!m.id||!m.title)throw Error('Project identity mismatch');
   const technical=completionStatus(root,store,m.slug);
   const label=operatorLabel(path.dirname(f),m);
   const status=label?{...technical,status:label,reason:technical.status==='UNVERIFIED'?technical.reason:undefined}:technical;
   workspace.push({slug:m.slug,id:m.id,title:m.title,status:status.status,technicalStatus:technical.status,category:Boolean(label)||['COMPLETED','FINAL ACC LEGACY'].includes(status.status)?'COMPLETED_IN_WORKSPACE':'PENDING',...(status.receipt?{receiptId:status.receipt.id}:{}),...(status.reason?{reason:status.reason.replaceAll(store,'[external]').replaceAll(root,'[Master]')}: {})});
  }catch{issues.push({kind:'workspace',name:e.name,reason:'Unreadable project manifest'});}
 }
 const base=path.join(store,'ArchivedProjects');let archiveScan='NOT_AVAILABLE';
 try{
  if(fs.existsSync(base)){
   if(fs.lstatSync(base).isSymbolicLink())throw Error('Unsafe archive root');
   archiveScan='SCANNED';
   for(const e of fs.readdirSync(base,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    if(e.name.startsWith('.'))continue;
    if(!e.isDirectory()&&!e.isSymbolicLink())continue;
    try{
     const m=verifyArchive(path.join(base,e.name));
     const disposition=m.storageDecision?.disposition??'final-acc';
     if(!['final-acc','operator-finished','operator-published','active-checkpoint'].includes(disposition))throw Error('Invalid disposition');
     const same=workspace.some(w=>w.slug===m.slug&&w.id===m.id);
     const conflict=workspace.some(w=>(w.slug===m.slug||w.id===m.id)&&!(w.slug===m.slug&&w.id===m.id));
     if(conflict){issues.push({kind:'archive',name:e.name,reason:'Identity conflicts with workspace'});continue;}
     const key=m.slug+'\0'+m.id;
     const item={slug:m.slug,id:m.id,title:m.title,category:same?'HISTORICAL_COPY':disposition==='active-checkpoint'?'ACTIVE_CHECKPOINT':'ARCHIVED',disposition,archivedAt:m.createdAt,archiveName:e.name,engineId:m.engineId,productionStatus:m.storageDecision?.productionStatus??'LEGACY',publication:m.storageDecision?.publication??'NOT_ASSERTED',copies:1};
     const old=archived.get(key);
     if(old){item.copies=old.copies+1;if(String(old.archivedAt)>String(item.archivedAt)){old.copies=item.copies;continue;}}
     archived.set(key,item);
    }catch{issues.push({kind:'archive',name:e.name,reason:'Archive verification failed; see Smart Maintenance'});}
   }
  }
 }catch{archiveScan='UNVERIFIED';issues.push({kind:'archive',name:'ArchivedProjects',reason:'Archive inventory unavailable'});}
 const archives=[...archived.values()];
 return {schemaVersion:1,generator:'project-lifecycle-v1',scope:'WORKSPACE_AND_EXTERNAL_ARCHIVE_AT_EXPORT',archiveScan,workspace,archives,issues,counts:{pending:workspace.filter(w=>w.category==='PENDING').length,completedInWorkspace:workspace.filter(w=>w.category==='COMPLETED_IN_WORKSPACE').length,archived:archives.filter(w=>w.category==='ARCHIVED').length,activeCheckpoints:archives.filter(w=>w.category==='ACTIVE_CHECKPOINT').length,historicalCopies:archives.filter(w=>w.category==='HISTORICAL_COPY').length,unverified:issues.length}};
}
export function printVideoList(videos,store=exportPaths().root,{completedOnly=false}={}){
 const view=lifecycleSnapshot(root,store);
 const print=(category,label)=>{
  console.log('\n=== '+label+' ===');let count=0;
  for(const [i,v] of videos.entries()){
   const w=view.workspace.find(x=>x.id===v.id&&x.slug===v.slug);
   if((w?.category??'PENDING')!==category)continue;
   const status=w?.status??'UNVERIFIED';count++;
   console.log(`${String(i+1).padStart(2,' ')}. ${v.title} | ${status}${w?.reason?' — '+w.reason:''}`);
   console.log('     '+completionNextAction(status));
  }
  if(!count)console.log('(Tidak ada)');
 };
 if(!completedOnly)print('PENDING','PROJECT BELUM SELESAI');
 print('COMPLETED_IN_WORKSPACE','PROJECT SELESAI — SOURCE TERSEDIA');
 console.log('\n=== PROJECT ARSIP TERVERIFIKASI ===');
 for(const a of view.archives.filter(x=>x.category==='ARCHIVED'))console.log(`  ARCHIVED | ${a.title} [${a.slug}] | ${a.disposition} | ${a.archiveName} | ${a.copies} copy`);
 if(!view.counts.archived)console.log('(Tidak ada arsip selesai terverifikasi pada lokasi ini)');
 if(!completedOnly)for(const a of view.archives.filter(x=>x.category==='ACTIVE_CHECKPOINT'))console.log(`  CHECKPOINT | ${a.title} [${a.slug}] | ${a.archiveName} | Pulihkan untuk melanjutkan; bukan FINAL ACC.`);
 for(const issue of view.issues)console.log('  UNVERIFIED | '+issue.name+' | '+issue.reason);
 console.log(`\nBelum selesai: ${view.counts.pending} | Selesai di workspace: ${view.counts.completedInWorkspace} | Arsip: ${view.counts.archived} | Salinan historis: ${view.counts.historicalCopies}`);
 console.log('Lokasi arsip: '+path.join(store,'ArchivedProjects')+' | '+view.archiveScan+'\n');
 return view;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {videos}=JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'),'utf8'));
 printVideoList(videos);
}
