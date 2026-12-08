#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const HISTORY_MAX_LINES=60;
export function operationalMetadata(root){
 const text=f=>fs.readFileSync(path.join(root,f),'utf8');
 const version=(f,pattern)=>{const match=text(f).split('\n')[0].match(pattern);if(!match)throw Error('Cannot read canonical version: '+f);return match[1];};
 const menu=text('tools/studio-menu.mjs').match(/const mainItems=\[([^\]]+)\];/);
 if(!menu)throw Error('Cannot read canonical menu labels');
 const menuItems=[...menu[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
 if(menuItems.length!==5)throw Error('Operational menu changed; review capabilities routing');
 return {projectRules:version('docs/CHATGPT-PROJECT-INSTRUCTIONS.md',/PROJECT RULES v(\d+\.\d+)/),soundDirection:version('docs/SOUND-DIRECTION-RULES.md',/SOUND DIRECTION SYSTEM v(\d+\.\d+)/),menuItems,
 masterZipDefault:'dated active Master backup + verified public npm cache when available (manual; context-only optional)',
 spatialManual:'npm run menu → '+menuItems[1]+'; diagnostic: node tools/auto-spatial.mjs <slug> sample|full|social',
 soundCommand:'npm run menu → '+menuItems[1]+' → Interactive Sound Review',
 archive:'npm run menu → '+menuItems[3]+' (external verified archive; compatible core snapshots)',
 storage:'npm run menu → '+menuItems[4]+' (read-only audit, confirmed ASR archive)',
 environment:'dev auto setup / '+menuItems[4]+' / MG_AUTO_SETUP=0; Git and Node 22+ prerequisites; lock integrity/repair, media smoke, cache recovery, first-install/browser/ASR smoke receipts, maintenance verification, Linux offline public dependency cache; native render separate',
 handoff:'npm run zip (manual dated backup + CHATGPT-PREVIEW runtime or SOURCE_ONLY); npm run zip -- --context new|<slug> (context only)'};
}
export function syncOperationalCapabilities(caps,meta){
 return {...caps,masterZipDefault:meta.masterZipDefault,productionStandards:{...caps.productionStandards,projectRules:meta.projectRules,soundDirection:meta.soundDirection,actualGeometryCapture:{...caps.productionStandards.actualGeometryCapture,manualWorkflow:meta.spatialManual,scope:'Object-centered read-only advice, bounded reflow and pixel contribution candidates, exclusive queue and exact-scope gate; diagnostic ZIP via npm run zip -- --diagnostic; PC runtime verification separate.'},soundAudition:{...caps.productionStandards.soundAudition,command:meta.soundCommand,scope:'New compact-balanced-v1 or explicitly opted-in; legacy preserved; cue-track-v1 one-shot and canonical text-adaptive-v1 scene audition'}},operations:{...caps.operations,menuItems:meta.menuItems,handoff:meta.handoff,archive:meta.archive,storage:meta.storage,environment:meta.environment}};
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
  need(pkg.dependencies?.remotion===pkg.dependencies?.['@remotion/cli']&&pkg.dependencies?.remotion===caps.remotionVersion,'Versi Remotion/CLI/capabilities berbeda');
  const expected=syncOperationalCapabilities(caps,operationalMetadata(root));
  need(JSON.stringify(caps)===JSON.stringify(expected),'Capabilities operational metadata stale: npm run capabilities (review diff)');
  need(caps.productionStandards?.motionPlanContract==='focus-driven-v1','Capability Motion Plan belum terdaftar');
  for(const [script,file] of [['qa:motion','qa-motion-plan.mjs'],['release:check','check-release.mjs'],['qa:spatial','qa-spatial.mjs'],['vo:align','vo-align.mjs'],['qa:approval','production-scope.mjs']]){
   need(pkg.scripts?.[script]===`node tools/${file}`,`Script ${script} tidak sinkron`);
   need(fs.existsSync(path.join(root,'tools',file)),`Tool ${file} hilang`);
  }
  for(const f of ['templates/production-toolkit/src/animations/camera.mjs','templates/production-toolkit/src/components/PortraitCamera.tsx','docs/PRODUCTION-TOOLKIT.md','tools/approval-identity.mjs','tools/planned-holds.mjs','tools/qa-spatial-trace.mjs'])need(fs.existsSync(path.join(root,f)),`Toolkit file ${f} hilang`);
  return {ok:errors.length===0,errors,version:pkg.version,remotion:pkg.dependencies?.remotion};
 }catch(e){return {ok:false,errors:[e.message]};}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const r=inspectRelease(root);
 for(const e of r.errors)console.error('[FAIL] '+e);
 console.log(`[${r.ok?'PASS':'FAIL'}] Master ${r.version??'?'} | Remotion ${r.remotion??'?'} | release metadata only`);process.exitCode=r.ok?0:1;
}
