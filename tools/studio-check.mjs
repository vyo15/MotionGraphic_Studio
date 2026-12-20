/** Full read-only static QA; one gate executor shared with startup and handoff. */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
import {ROOT,readCatalog} from './menu-helper.mjs';import {checkQuality} from './studio-quality.mjs';
import {createPreflightLog} from './studio-preflight.mjs';
import {projectFolders,CHANNELS} from './project-paths.mjs';
import {operatorLabel} from './operator-status.mjs';
import {redactSecrets} from './credential-security.mjs';
export function qaSelection(root,scope='active'){
 if(!['active','history','all'].includes(scope))throw Error('Pilih --scope=active, history atau all');
 const excluded=new Set();
 for(const folder of projectFolders(root)){
  if(!fs.existsSync(folder.manifest))continue;
  const m=JSON.parse(fs.readFileSync(folder.manifest,'utf8'));
  const done=Boolean(operatorLabel(folder.dir,m));
  if((scope==='active'&&done)||(scope==='history'&&!done))excluded.add(folder.slug);
 }
 return excluded;
}
/** Strict TypeScript and all other gates come from the shared full plan.
 * Reuse the caller's log in maintenance; do not spawn an aggregate child with
 * a shorter deadline than its independent gates. Source is never changed. */
export function runFullStaticAudit(log=createPreflightLog('Studio-static-audit.log'),{catalog=readCatalog,quality=checkQuality,scope="all"}={}){
 const excluded=scope==='all'?new Set():qaSelection(ROOT,scope);
 const start=log.results.length;
 if(excluded.size)log.staticChecks({full:true,collect:true,excluded});
 else log.staticChecks({full:true,collect:true});
 const rows=log.results.slice(start);let failures=rows.filter(r=>r.status!=='PASS').length;
 const emit=(message,failed=false)=>{const text=redactSecrets(message);fs.appendFileSync(log.file,text+'\n');(failed?console.error:console.log)(text);};
 emit('[QA] Lingkup '+scope+' | Pemeriksaan teknis Master dan syarat produksi review tetap berlaku. Di luar tinjauan kreatif: '+([...excluded].join(', ')||'—'));
 if(rows.some(r=>r.script==='check-sync-state.mjs'&&r.status!=='PASS')){
  emit('[BLOCKED] QUALITY inventory: registrasi belum valid.',true);failures++;
 }else{
  try{for(const p of catalog().videos){const dir=path.join(ROOT,p.projectDir);if(!fs.existsSync(path.join(dir,'src','Video.tsx'))){emit('[ERROR] Missing Video.tsx: '+p.slug,true);failures++;continue;}
   if(excluded.has(p.slug))continue;
   const qa=quality(p.slug);emit(`[QUALITY] ${p.title}: ${qa.summary.interactive} interactive | ${qa.summary.literalGeometry} literal | ${qa.summary.computedGeometry} dinamis | ${qa.summary.issues} temuan | ${qa.summary.errors} error`);
   if(qa.review)emit(` [REVIEW] ${qa.review}`);
   for(const x of qa.issues.slice(0,7))emit(` [${x.level}] frame ${x.frame}: ${x.message}`);
   // The display list is capped, but every critical error must count.
   failures+=qa.summary.errors;
  }}catch(e){emit('[CHECK ERROR] QUALITY inventory: '+e.message,true);failures++;}
 }
 if(failures){emit('[CHECK] '+failures+' error/gate tidak lulus',true);throw Error('Audit statis lengkap gagal | Log: '+log.file);}
 emit('[CHECK] Pemeriksaan statis untuk lingkup '+scope+' lulus. QA visual bergerak, ketepatan klik dan render MP4 memerlukan pemeriksaan tambahan.');return {ok:true};
}
// A channel review is local to its add-ons. It never issues a Master QA receipt.
export async function checkChannel(name,scope='active'){
 const excluded=qaSelection(ROOT,scope);
 const {validateAddon}=await import('./validate-addon.mjs');
 const profile=Object.hasOwn(CHANNELS,name)?CHANNELS[name]:name;
 if(!Object.values(CHANNELS).includes(profile))throw Error('Channel tidak dikenal: '+name);
 let count=0,failures=0,skipped=0;
 for(const folder of projectFolders(ROOT)){
  if(folder.channel&&folder.channel!==profile)continue;
  if(!fs.existsSync(folder.manifest)){
   if(folder.channel===profile)throw Error('Manifest hilang: '+folder.relative);
   continue;
  }
  const manifest=JSON.parse(fs.readFileSync(folder.manifest,'utf8'));
  if(folder.channel&&manifest.channelProfile!==folder.channel)throw Error('Channel manifest berbeda dari folder: '+folder.relative);
  if(manifest.channelProfile!==profile)continue;
  if(excluded.has(folder.slug)){skipped++;console.log('[QA] Di luar lingkup '+scope+': '+folder.slug);continue;}
  count++;
  const production=manifest.productionStage==='review';
  const result=validateAddon(folder.dir,{root:ROOT,strict:true,production,requireSyntax:true});
  const quality=checkQuality(folder.slug);
  const errors=result.errors.length+quality.summary.errors;
  failures+=errors;
  console.log('[QA]',folder.relative,production?'REVIEW':manifest.productionStage??'LEGACY',errors+' error');
  console.log('[REVIEW]',quality.review);
  for(const warning of result.warnings)console.warn('[WARN]',warning);
  for(const error of result.errors)console.error('[FAIL]',error);
  for(const item of quality.issues)console.log('['+item.level+']',item.message);
 }
 if(!count&&!skipped)throw Error('Tidak ada project untuk '+profile);
 if(!count){console.log('[QA] Tidak ada project dalam lingkup '+scope);return;}
 console.log('[QA]',profile,count+' project, '+failures+' error. Hanya pemeriksaan statis channel. Render dan ACC belum diverifikasi.');
 if(failures)throw Error('QA channel belum lulus');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{
  const channels=process.argv.slice(2).filter(arg=>arg.startsWith('--channel='));
  if(channels.length>1||process.argv.includes('--channel'))throw Error('Gunakan satu --channel=project-v atau --channel=titipkan-kisah');
  const scopes=process.argv.slice(2).filter(arg=>arg.startsWith('--scope='));
  if(scopes.length>1||process.argv.includes('--scope'))throw Error('Gunakan satu --scope=active, history atau all');
  const scope=scopes[0]?.slice(8)??'active';
  if(channels.length)await checkChannel(channels[0].slice(10),scope);
  else runFullStaticAudit(undefined,{scope});
 }catch(e){console.error(redactSecrets(e.message));process.exitCode=1;}
}
