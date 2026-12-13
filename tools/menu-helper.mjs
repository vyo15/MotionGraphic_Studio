import { projectFolders, parseProjectPath } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createInterface} from 'node:readline/promises';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const readCatalog=()=>JSON.parse(fs.readFileSync(path.join(ROOT,'library/catalog.json'),'utf8'));
export const writeCatalog=(data)=>fs.writeFileSync(path.join(ROOT,'library/catalog.json'),JSON.stringify(data,null,2)+'\n');
export async function selectVideo(videos,args){
 if(!videos.length)throw Error('Belum ada video yang terdaftar.');
 console.log('\nVIDEO TERSEDIA:');
 videos.forEach((v,i)=>console.log(`  ${i+1}. ${v.title}  [${v.id}]`));
 let value=args[0];
 if(!value){
  if(!process.stdin.isTTY)throw Error('Terminal interaktif dibutuhkan, atau pakai npm run <perintah> -- IDVideo');
  const rl=createInterface({input:process.stdin,output:process.stdout});
  try{value=(await rl.question('\nPilih nomor / ID video (Enter untuk batal): ')).trim()}finally{rl.close()}
 }
 if(!value)throw Error('Dibatalkan.');
 const v=videos.find((v,i)=>String(i+1)===value||v.id===value||v.slug===value);
 if(!v)throw Error('Pilihan tidak dikenali: '+value);
 return v;
}
export async function confirm(message){
 if(!process.stdin.isTTY)throw Error('Konfirmasi interaktif diperlukan sebelum menghapus.');
 const rl=createInterface({input:process.stdin,output:process.stdout});
 try{return (await rl.question(message)).trim()==='HAPUS'}finally{rl.close()}
}
export function uniqueDir(folder,stem){let dest=path.join(folder,stem),i=2;while(fs.existsSync(dest))dest=path.join(folder,stem+'-'+i++);return dest}
/** Read actual manifests, not stale generated registry. */
export function handoffProjects(root=ROOT,{repairList=false}={}){
 const base=path.join(root,'projects'),out=[],seen=new Set(),ids=new Set();
 if(!fs.existsSync(base))return out;
 for(const e of projectFolders(root)){
  const dir=e.dir;
  const mf=e.manifest;if(!fs.existsSync(mf))throw Error('Project layout belum didukung: '+e.name);
  if(fs.lstatSync(mf).isSymbolicLink())throw Error('Linked manifest: '+e.name);
  let m;try{m=JSON.parse(fs.readFileSync(mf,'utf8'));}catch(error){if(!repairList||!parseProjectPath(e.relative))throw error;out.push({slug:e.name,title:e.name+' (manifest FAIL)',folder:e.name,projectDir:e.relative,...(e.style?{creativeProfile:e.style}:{})});continue;}
  if(m.slug!==e.name||!(/^[a-z][a-z0-9-]{1,48}$/).test(m.slug)||typeof m.id!=='string'||!m.id||typeof m.title!=='string'||!m.title||seen.has(m.slug.toLowerCase())||ids.has(m.id.toLowerCase()))throw Error('Invalid/duplicate project identity: '+e.name);
  seen.add(m.slug.toLowerCase());ids.add(m.id.toLowerCase());out.push({...m,folder:e.name,projectDir:e.relative,...(e.style?{creativeProfile:e.style}:{})});
 }
 return out;
}
export async function chooseZipArgs({ask,projects=()=>handoffProjects(ROOT,{repairList:true}),print=console.log}){
 print('\n=== ZIP — CHATGPT ===\n1. Master\n2. Project\n0. Kembali');
 const mode=(await ask('Pilih: ')).trim();
 if(mode==='1')return ['--master-context'];
 if(mode==='0'||!mode)return null;
 if(mode!=='2')throw Error('Pilihan ZIP tidak dikenal.');
 const list=projects();print('\n1. New Project');
 list.forEach((v,i)=>print(`${i+2}. ${v.title} [${typeof v.creativeProfile==='string'?v.creativeProfile:'style belum tercatat'} | ${v.slug}]`));
 print('0. Kembali');const input=(await ask('Pilih project: ')).trim();
 if(!input||input==='0')return null;
 if(input==='1')return ['--context','new'];
 const v=list.find((v,i)=>String(i+2)===input||v.slug===input);
 if(!v)throw Error('Project tidak dikenal.');return ['--context',v.slug];
}
