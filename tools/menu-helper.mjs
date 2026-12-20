import { projectFolders, parseProjectPath } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createInterface} from 'node:readline/promises';
import {stripVTControlCharacters} from 'node:util';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const readCatalog=()=>JSON.parse(fs.readFileSync(path.join(ROOT,'library/catalog.json'),'utf8'));
export const writeCatalog=(data)=>fs.writeFileSync(path.join(ROOT,'library/catalog.json'),JSON.stringify(data,null,2)+'\n');

// Presentation only: never execute QA, sync, network or mutate production state here.
export const MAIN_MENU=Object.freeze([
 ["PRODUKSI",["Kelola Project","Render Video","Sound Review","Quality Control"]],
 ["PENYIMPANAN",["ZIP ChatGPT","Backup & Restore","Google Drive & Git"]],
 ["SISTEM",["Smart Maintenance","System Information"]]
]);
const tones={heading:36,good:32,review:33,error:31,muted:90};
export const cleanMenuText=value=>stripVTControlCharacters(String(value??'')).replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/gu,' ').replace(/\s+/gu,' ').trim();
// Conservative terminal column widths for common wide glyphs (including emoji).
const cellWidth=c=>/\p{Mark}|\u200d|\ufe0f/u.test(c)?0:/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe10-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Extended_Pictographic}/u.test(c)?2:1;
const widthOf=s=>[...s].reduce((n,c)=>n+cellWidth(c),0);
export function menuUI({print=console.log,columns=process.stdout.columns,env=process.env,tty=process.stdout.isTTY}={}){
 const width=Math.max(12,Math.min(120,Number.isFinite(columns)&&columns>0?Math.floor(columns):80));
 const color=Boolean(tty)&&env.NO_COLOR===undefined&&env.TERM!=='dumb'&&env.FORCE_COLOR!=='0';
 const line=(value='',{indent=0,tone}={})=>{
  const prefix=' '.repeat(Math.max(0,Math.min(indent,width-4)));const limit=width-prefix.length;
  const text=cleanMenuText(value);let part='';
  const emit=()=>{print(prefix+(color&&tones[tone]?`\x1b[${tones[tone]}m${part}\x1b[0m`:part));part='';};
  for(const word of text.split(' ')){
   if(part&&widthOf(part+' '+word)>limit)emit();
   if(part)part+=' ';
   for(const c of word){if(widthOf(part)+cellWidth(c)>limit)emit();part+=c;}
  }
  emit();
 };
 const heading=(title,subtitle)=>{print('');line(title,{tone:'heading'});if(subtitle)line(subtitle,{tone:'muted'});print('-'.repeat(width));};
 const options=(items,{offset=1,back='Kembali',showBack=true}={})=>{items.forEach((label,i)=>line(`${i+offset}. ${label}`,{indent:1}));if(showBack)line(`0. ${back}`,{indent:1,tone:'muted'});};
 return {line,heading,options,width,color};
}
export function studioVersion(root=ROOT){try{const p=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));return `Master ${p.version} | Remotion ${p.dependencies?.remotion??'?'}`;}catch{return 'Versi belum terbaca';}}
export async function askChoice(ask,allowed,{prompt='Pilih (0 / Enter = kembali): ',ui=menuUI()}={}){
 for(;;){const raw=await ask(prompt);if(raw===undefined||raw===null)throw Error('Pilihan tidak dikenal (input berakhir).');const value=String(raw).trim();if(!value||value==='0')return null;if(allowed.includes(value))return value;ui.line('Pilihan tidak dikenal. Coba lagi.',{tone:'review'});}
}
const channels={'titipkan-kisah':'Titipkan Kisah',teknologi:'Project V'};
const styleLabels={'minimal-editorial':'Style 01','realistic-ui':'Style 02','immersive-pov-flat-vector':'Style 03'};
function known(map,value){return typeof value==='string'&&Object.hasOwn(map,value)?map[value]:null;}
export function projectPresentation(v){
 const folderStyle=parseProjectPath(v.projectDir)?.style;
 const declared=v.creativeProfile;
 const mismatch=folderStyle&&declared!==undefined&&declared!==folderStyle;
 const style=mismatch?'Konflik style/path':known(styleLabels,declared??folderStyle)??'Style belum tercatat';
 const channel=known(channels,v.channelProfile)??'Legacy / belum diklasifikasikan';
 const seconds=Number.isInteger(v.durationInFrames)&&v.durationInFrames>0&&Number.isFinite(v.fps)&&v.fps>0?Math.floor(v.durationInFrames/v.fps):null;
 const duration=seconds===null?'Durasi belum diketahui':`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 const stage=typeof v.productionStage==='string'?`Stage: ${v.productionStage.toUpperCase()}`:'Stage: LEGACY / belum tercatat';
 return {channel,style,duration,stage};
}
export function orderProjects(videos){const rank=v=>v.channelProfile==='titipkan-kisah'?0:v.channelProfile==='teknologi'?1:2;return [...videos].sort((a,b)=>rank(a)-rank(b)||String(a.slug).localeCompare(String(b.slug),'en'));}
export function printProjects(list,{ui=menuUI(),offset=1,statusFor}={}){
 let prev=null;list.forEach((v,i)=>{const p=projectPresentation(v);if(p.channel!==prev){ui.line(p.channel.toUpperCase(),{tone:'heading'});prev=p.channel;}ui.line(`${i+offset}. ${v.title}`,{indent:1});ui.line(`${p.style} | ${p.duration} | ${statusFor?statusFor(v):p.stage}`,{indent:4,tone:'muted'});ui.line(`ID/slug: ${v.id??'-'} / ${v.slug}`,{indent:4,tone:'muted'});});
}
export async function chooseEntry(entries,{ask,ui=menuUI(),matches=v=>[v.id,v.slug],offset=1,prompt='Pilih nomor / ID / slug (0 / Enter = kembali): ',extra={}}){
 for(;;){const raw=await ask(prompt);if(raw===undefined||raw===null)throw Error('Pilihan tidak dikenal (input berakhir).');const value=String(raw).trim();if(!value||value==='0')return null;
  if(Object.hasOwn(extra,value))return extra[value];
  const numbered=/^\d+$/.test(value)?entries[Number(value)-offset]:undefined;
  if(numbered)return numbered;
  const found=entries.filter(v=>matches(v).filter(x=>typeof x==='string').includes(value));
  if(found.length===1)return found[0];ui.line(found.length?'Pilihan ambigu. Gunakan nomor.':'Pilihan tidak dikenal. Coba lagi.',{tone:'review'});
 }
}
// No expensive receipt verification on opening a menu. Final status remains a source claim.
export function localStateSummary(root,v){
 try{const parsed=parseProjectPath(v.projectDir);if(!parsed||parsed.slug!==v.slug)throw Error('Path belum terverifikasi');const dir=path.join(root,v.projectDir);const file=path.join(dir,'PRODUCTION-STATE.json');if(fs.lstatSync(dir).isSymbolicLink()||!fs.existsSync(file)||fs.lstatSync(file).isSymbolicLink())throw Error('State tidak tersedia');const s=JSON.parse(fs.readFileSync(file,'utf8'));if((s.slug&&s.slug!==v.slug)||(s.projectId&&s.projectId!==v.id))throw Error('Identitas state berbeda');return {recording:s.voiceOverStatus??'Belum tercatat',final:s.fullVideoApproval??'Belum tercatat'};}catch{return {recording:'Belum terverifikasi',final:'Belum terverifikasi'};}
}
/** Bounded read of the existing generated board; never treat snapshot as current receipt. */
export function boardSnapshotSummary(root,v){
 try{const parsed=parseProjectPath(v.projectDir);if(!parsed||parsed.slug!==v.slug)return null;
  const dir=path.join(root,v.projectDir,'production'),file=path.join(dir,'SCENE-VO-ACC-BOARD.md');
  if(fs.lstatSync(dir).isSymbolicLink())return null;const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||st.size>256*1024)return null;
  const text=fs.readFileSync(file,'utf8'),section=text.split('## PRODUCTION PROGRESS — VIEW TURUNAN, BUKAN QA/ACC BARU')[1]?.split('\n## ')[0];
  if(!section)return null;const lines=section.split(/\r?\n/).filter(x=>/^- (?:Stage manifest:|Baris VO:|Caption contract:)/.test(x));
  return lines.length===3?{lines,modifiedAt:st.mtime.toISOString()}:null;
 }catch{return null;}
}
export function lastHandoffSummary(root=ROOT){try{const f=path.join(root,'CHATGPT-HANDOFF-REPORT.json');if(fs.lstatSync(f).isSymbolicLink())throw Error('Linked report');const r=JSON.parse(fs.readFileSync(f,'utf8'));if(!['STATIC_HANDOFF_PASS','REPAIR_ONLY'].includes(r.status)||typeof r.createdAt!=='string')throw Error('Invalid report');return `Snapshot handoff: ${r.status} (${r.createdAt}); bukan QA saat ini`;}catch{return 'Snapshot handoff: tidak tersedia; lihat laporan di ZIP terakhir';}}

export async function selectVideo(videos,args){
 if(!videos.length)throw Error('Belum ada video yang terdaftar.');
 const ui=menuUI();ui.heading('VIDEO TERSEDIA',studioVersion());
 videos.forEach((v,i)=>ui.line(`${i+1}. ${v.title} [${v.id}]`,{indent:1}));
 let value=args[0];
 if(!value){
  if(!process.stdin.isTTY)throw Error('Terminal interaktif dibutuhkan, atau pakai npm run <perintah> -- IDVideo');
  ui.line('0. Kembali',{indent:1});const rl=createInterface({input:process.stdin,output:process.stdout});
  try{const v=await chooseEntry(videos,{ask:q=>rl.question(q),ui});if(!v)throw Error('Dibatalkan.');return v;}finally{rl.close();}
 }
 const v=videos.find((v,i)=>String(i+1)===value||v.id===value||v.slug===value);
 if(!v)throw Error('Pilihan tidak dikenali: '+value);return v;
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
  seen.add(m.slug.toLowerCase());ids.add(m.id.toLowerCase());out.push({...m,folder:e.name,projectDir:e.relative,...(e.style&&m.creativeProfile===undefined?{creativeProfile:e.style}:{})});
 }
 return out;
}
export async function chooseZipArgs({ask,projects=()=>handoffProjects(ROOT,{repairList:true}),print=console.log,ui=menuUI({print})}){
 ui.heading('MOTIONGRAPHIC STUDIO — ZIP CHATGPT',studioVersion());
 ui.options(['Export Master','Export Project','Audit Workspace (Master + semua project, lean)'],{back:'Keluar'});
 const mode=await askChoice(ask,['1','2','3'],{ui});
 if(mode==='1')return ['--master-context'];
 if(mode==='3')return ['--workspace-audit'];
 if(!mode)return null;
 const list=orderProjects(projects());ui.heading('ZIP PROJECT',`${list.length} project di workspace; status final tidak diverifikasi di menu`);
 ui.line('1. New Project',{indent:1,tone:'heading'});
 printProjects(list,{ui,offset:2});ui.line('0. Kembali',{indent:1,tone:'muted'});
 const v=await chooseEntry(list,{ask,ui,offset:2,extra:{'1':{slug:'new'}}});
 return v?['--context',v.slug]:null;
}
