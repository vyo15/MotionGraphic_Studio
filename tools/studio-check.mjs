/** Full read-only static QA; one gate executor shared with startup and handoff. */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
import {ROOT,readCatalog} from './menu-helper.mjs';import {checkQuality} from './studio-quality.mjs';
import {createPreflightLog} from './studio-preflight.mjs';
import {redactSecrets} from './credential-security.mjs';
/** Strict TypeScript and all other gates come from the shared full plan.
 * Reuse the caller's log in maintenance; do not spawn an aggregate child with
 * a shorter deadline than its independent gates. Source is never changed. */
export function runFullStaticAudit(log=createPreflightLog('Studio-static-audit.log'),{catalog=readCatalog,quality=checkQuality}={}){
 const start=log.results.length;log.staticChecks({full:true,collect:true});
 const rows=log.results.slice(start);let failures=rows.filter(r=>r.status!=='PASS').length;
 const emit=(message,failed=false)=>{const text=redactSecrets(message);fs.appendFileSync(log.file,text+'\n');(failed?console.error:console.log)(text);};
 if(rows.some(r=>r.script==='check-sync-state.mjs'&&r.status!=='PASS')){
  emit('[BLOCKED] QUALITY inventory: registrasi belum valid.',true);failures++;
 }else{
  try{for(const p of catalog().videos){const dir=path.join(ROOT,p.projectDir);if(!fs.existsSync(path.join(dir,'src','Video.tsx'))){emit('[ERROR] Missing Video.tsx: '+p.slug,true);failures++;continue;}
   const qa=quality(p.slug);emit(`[QUALITY] ${p.title}: ${qa.summary.interactive} interactive | ${qa.summary.literalGeometry} literal | ${qa.summary.computedGeometry} dinamis | ${qa.summary.issues} temuan | ${qa.summary.errors} error`);
   for(const x of qa.issues.slice(0,7))emit(` [${x.level}] frame ${x.frame}: ${x.message}`);
   // The display list is capped, but every critical error must count.
   failures+=qa.summary.errors;
  }}catch(e){emit('[CHECK ERROR] QUALITY inventory: '+e.message,true);failures++;}
 }
 if(failures){emit('[CHECK] '+failures+' error/gate tidak lulus',true);throw Error('Audit statis lengkap gagal | Log: '+log.file);}
 emit('[CHECK] Semua gate statis lolos. QA visual bergerak, ketepatan klik dan render MP4 memerlukan pemeriksaan tambahan.');return {ok:true};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{runFullStaticAudit();}catch(e){console.error(redactSecrets(e.message));process.exitCode=1;}}
