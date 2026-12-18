#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const HISTORY_MAX_LINES=60;
export function operationalMetadata(root){
 const text=f=>fs.readFileSync(path.join(root,f),'utf8');
 const version=(f,pattern)=>{const match=text(f).split('\n')[0].match(pattern);if(!match)throw Error('Cannot read canonical version: '+f);return match[1];};
 // Parse the declarative menu shared by the CLI, without executing workspace code.
 const menu=text('tools/menu-helper.mjs').match(/export const MAIN_MENU=Object\.freeze\((\[[\s\S]*?\])\);/);
 if(!menu)throw Error('Cannot read canonical menu labels');
 const groups=JSON.parse(menu[1]);
 const menuItems=groups.flatMap(g=>g[1]);
 const expected=['Kelola Project','Render Video','Sound Review','Quality Control','ZIP ChatGPT','Backup & Restore','Google Drive & Git','Smart Maintenance','System Information'];
 if(JSON.stringify(groups.map(g=>g[0]))!==JSON.stringify(['PRODUKSI','PENYIMPANAN','SISTEM'])||JSON.stringify(menuItems)!==JSON.stringify(expected)||!text('tools/studio-menu.mjs').includes('of MAIN_MENU'))throw Error('Operational menu changed; review capabilities routing');
 return {projectRules:version('docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md',/PROJECT RULES v(\d+\.\d+)/),soundDirection:version('docs/audio/SOUND-DIRECTION-RULES.md',/SOUND DIRECTION SYSTEM v(\d+\.\d+)/),menuItems,
 masterZipDefault:'interactive Master / Project context or read-only Workspace Audit; full dated backup via Backup & Restore; legacy explicit CLI preserved',
 spatialManual:'npm run menu → Render Video; diagnostic: node tools/auto-spatial.mjs <slug> sample|full|social',
 soundCommand:'npm run menu → Sound Review',
 archive:'npm run menu → Kelola Project (external verified archive; compatible core snapshots)',
 storage:'npm run menu → Smart Maintenance (read-only storage, mirror and duplicate audit, confirmed ASR archive)',
 environment:'dev auto setup / Smart Maintenance / MG_AUTO_SETUP=0; Git, Node 22/24 and npm 10–12 prerequisites; locked repair, creative integrity/sync safety, editing QA deferred, strict static gates and media/browser/ASR smoke in maintenance/render as required, Linux offline public dependency cache; native render separate',
 handoff:'npm run zip → Master / Project (manual upload, context only; automatic scoped diagnostic on validation failure; verified runtime or SOURCE_ONLY) / Workspace Audit (read-only all active source, no QA/runtime); full backup via Backup & Restore'};
}
export function syncOperationalCapabilities(caps,meta){
 return {...caps,masterZipDefault:meta.masterZipDefault,productionStandards:{...caps.productionStandards,projectRules:meta.projectRules,soundDirection:meta.soundDirection,actualGeometryCapture:{...caps.productionStandards.actualGeometryCapture,manualWorkflow:meta.spatialManual,scope:'Object-centered read-only advice, bounded reflow and pixel contribution candidates, exclusive queue and exact-scope gate; diagnostic ZIP automatic on failed handoff checks; explicit recovery via Backup & Restore; PC runtime verification separate.'},soundAudition:{...caps.productionStandards.soundAudition,command:meta.soundCommand,scope:'New compact-balanced-v1 or explicitly opted-in; legacy preserved; cue-track-v1 one-shot and canonical text-adaptive-v1 scene audition'}},operations:{...caps.operations,menuItems:meta.menuItems,handoff:meta.handoff,archive:meta.archive,storage:meta.storage,environment:meta.environment}};
}
export function inspectRelease(root){
 const errors=[];const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 try{
  const pkg=read('package.json'),lock=read('package-lock.json'),caps=read('contracts/studio-capabilities.json');
  const need=(ok,msg)=>{if(!ok)errors.push(msg)};
  const historyLines=fs.readFileSync(path.join(root,'CHATGPT-HISTORY.md'),'utf8').split('\n').length;
  need(historyLines<=HISTORY_MAX_LINES,`CHATGPT-HISTORY.md: ${historyLines}/${HISTORY_MAX_LINES} baris. Ringkas catatan superseded atau rapikan baris kosong; pertahankan pelajaran/ACC dan backup. Jangan nonaktifkan gate.`);
  need(/^\d+\.\d+\.\d+$/.test(pkg.version),'package version bukan semver stabil');
  need(pkg.version===lock.version&&pkg.version===lock.packages?.['']?.version&&pkg.version===caps.masterVersion,'Versi package/lock/capabilities berbeda');
  for(const key of ['dependencies','devDependencies']){
   const a=pkg[key]??{},b=lock.packages?.['']?.[key]??{};
   need(JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort()),'Lock root '+key+' berbeda');
  }
  need(pkg.engines?.node==='^22.16.0 || ^24.0.0'&&pkg.engines?.npm==='>=10 <13'&&JSON.stringify(pkg.engines)===JSON.stringify(lock.packages?.['']?.engines)&&caps.environmentCompatibility?.node===pkg.engines.node&&caps.environmentCompatibility?.npm===pkg.engines.npm,'Node/npm engine contract differs from supported baseline/lock');
  const scriptPackages=Object.entries(lock.packages??{}).filter(([,p])=>p.hasInstallScript).map(([name,p])=>name.split('node_modules/').at(-1)+'@'+p.version).sort();
  need(JSON.stringify(Object.keys(pkg.allowScripts??{}).sort())===JSON.stringify(scriptPackages)&&Object.values(pkg.allowScripts??{}).every(v=>v===true),'Install script approval must match reviewed exact lock entries; review changes explicitly.');
  need(pkg.dependencies?.remotion===pkg.dependencies?.['@remotion/cli']&&pkg.dependencies?.remotion===caps.remotionVersion,'Versi Remotion/CLI/capabilities berbeda');
  const expected=syncOperationalCapabilities(caps,operationalMetadata(root));
  need(JSON.stringify(caps)===JSON.stringify(expected),'Capabilities operational metadata stale: npm run capabilities (review diff)');
  need(caps.productionStandards?.motionPlanContract==='focus-driven-v1','Capability Motion Plan belum terdaftar');
  for(const [script,file] of [['qa:motion','qa-motion-plan.mjs'],['release:check','check-release.mjs'],['qa:spatial','qa-spatial.mjs'],['vo:align','vo-align.mjs'],['qa:approval','production-scope.mjs']]){
   need(pkg.scripts?.[script]===`node tools/${file}`,`Script ${script} tidak sinkron`);
   need(fs.existsSync(path.join(root,'tools',file)),`Tool ${file} hilang`);
  }
  for(const f of ['templates/production-toolkit/src/animations/camera.mjs','templates/production-toolkit/src/components/PortraitCamera.tsx','docs/production/PRODUCTION-TOOLKIT.md','tools/approval-identity.mjs','tools/planned-holds.mjs','tools/qa-spatial-trace.mjs'])need(fs.existsSync(path.join(root,f)),`Toolkit file ${f} hilang`);
  return {ok:errors.length===0,errors,version:pkg.version,remotion:pkg.dependencies?.remotion};
 }catch(e){return {ok:false,errors:[e.message]};}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const r=inspectRelease(root);
 for(const e of r.errors)console.error('[FAIL] '+e);
 console.log(`[${r.ok?'PASS':'FAIL'}] Master ${r.version??'?'} | Remotion ${r.remotion??'?'} | release metadata only`);process.exitCode=r.ok?0:1;
}
