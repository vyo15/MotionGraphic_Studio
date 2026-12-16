import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(ROOT,file),'utf8');
test('Prompt-first keeps creative techniques without local agent installation or a second renderer',()=>{
 const rules=read('docs/motion/MOTION-DIRECTION-RULES.md');
 for(const name of ['Swiss Motion','Living Screencast','Instruction Manual','Data Storytelling','Precise Mechanism','Minimal Editorial'])assert.ok(rules.includes(name),name);
 assert.match(rules,/github.com\/lemomo-ai\/lemo-opuscar/);
 const pkg=JSON.parse(read('package.json'));
 assert.ok(!pkg.scripts.skills&&!pkg.scripts['skills:install']);
 assert.ok(!pkg.dependencies?.three&&!pkg.dependencies?.['playwright-core']);
 assert.ok(pkg.dependencies.remotion);
 assert.ok(!fs.existsSync(path.join(ROOT,'tools/remotion-skills.mjs')));
});

// Pilot: actual root-relative scaffold, install, registration, revision, and handoff.
// No renderer mock is used; this exercises the static/local workflow only.
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {masterEntries} from '../tools/master-export-inputs.mjs';
import {collectEntries,createZip} from '../tools/zip-core.mjs';
import {inspectZip} from '../tools/zip-preflight.mjs';
import {validateAddon} from '../tools/validate-addon.mjs';
import {projectFolders} from '../tools/project-paths.mjs';
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function snapshot(dir){const result={};function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(e.isFile())result[path.relative(dir,f).split(path.sep).join("/")]=digest(f)}}walk(dir);return result;}
test('FILE CHANGE ONLY pilot registers draft and review, revises one file, preserves old projects and exports',async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-prompt-pilot-'));const root=path.join(tmp,'master');fs.mkdirSync(root);
 try{
  const entries=await masterEntries(ROOT);for(const e of entries){const dest=path.join(root,e.name.replace(/^MotionGraphic-Studio\//,''));if(e.isDirectory)fs.mkdirSync(dest,{recursive:true});else{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(e.absolute,dest)}}
  // Read-only fixture link; strict compiler resolves real React/Remotion types, not fake output.
  fs.symlinkSync(path.join(ROOT,'node_modules'),path.join(root,'node_modules'),process.platform==='win32'?'junction':'dir');
  const env={...process.env,MG_AUTO_SETUP:'0',NODE_PATH:[path.join(ROOT,'node_modules'),process.env.NODE_PATH].filter(Boolean).join(path.delimiter),MOTIONGRAPHIC_STUDIO_EXPORT_DIR:path.join(tmp,'handoff'),MG_CAPTION_CACHE:path.join(tmp,'isolated-caption-cache')};
  const run=(tool,args=[])=>spawnSync(process.execPath,[path.join(root,'tools',tool),...args],{cwd:root,env,encoding:'utf8',timeout:120000});
  const ok=r=>assert.equal(r.status,0,r.stdout+'\n'+r.stderr);
  const old=projectFolders(root).map(p=>p.relative);const original=Object.fromEntries(old.map(n=>[n,snapshot(path.join(root,n))]));
  const slug='pilot-win-r',id='PilotWinR';ok(run('scaffold-addon.mjs',[slug,id,'Pilot Win R']));
  const pkg=path.join(root,'exports/file-change-only',slug);const staged=path.join(pkg,'projects','minimal-editorial',slug);const mf=path.join(staged,'motiongraphic-video.json');let m=JSON.parse(fs.readFileSync(mf,'utf8'));
  assert.equal(m.productionStage,'draft');assert.equal(validateAddon(staged,{root,strict:true}).ok,true);assert.equal(validateAddon(staged,{root,production:true,strict:true}).ok,false);
  const zip=path.join(tmp,'new-FILE-CHANGE-ONLY.zip');await createZip(await collectEntries([{absolute:path.join(pkg,'projects'),name:'projects'}]),zip);assert.ok(inspectZip(zip).paths.includes('projects/minimal-editorial/'+slug+'/motiongraphic-video.json'));
  const project=path.join(root,'projects','minimal-editorial',slug);fs.mkdirSync(path.dirname(project),{recursive:true});fs.cpSync(staged,project,{recursive:true,errorOnExist:true,force:false});ok(run('sync-projects.mjs'));ok(run('validate-library.mjs'));
  let cat=JSON.parse(fs.readFileSync(path.join(root,'library/catalog.json'),'utf8'));const added=cat.videos.find(v=>v.id===id);assert.ok(added);assert.equal(added.segments.length,4);assert.equal(added.voiceGuideCompositionId,id+'VOGuide');
  const state=JSON.parse(fs.readFileSync(path.join(project,'PRODUCTION-STATE.json'),'utf8'));assert.equal(state.decisionLog.length,0);
  // Mark for static review, not visual ACC; then simulate root-relative revision.
  m=JSON.parse(fs.readFileSync(path.join(project,'motiongraphic-video.json'),'utf8'));m.productionStage='review';fs.writeFileSync(path.join(project,'motiongraphic-video.json'),JSON.stringify(m,null,2));// Explicitly simulate missing font assets, even when the host library is already installed.
  const localFonts=path.join(project,'public/fonts'),savedFonts=path.join(tmp,'saved-pilot-fonts');
  const hadFonts=fs.existsSync(localFonts);if(hadFonts)fs.renameSync(localFonts,savedFonts);
  try{const pending=validateAddon(project,{root,production:true});assert.equal(pending.ok,false);assert.match(pending.errors.join(' '),/Font lokal belum tersedia/);}finally{if(hadFonts)fs.renameSync(savedFonts,localFonts);}
  // Verify the review gate with official local fonts and the actual design/caption contracts.
  const {provisionProjectFonts}=await import('../tools/font-library.mjs');
  if(!hadFonts)assert.equal(provisionProjectFonts(root,project),true);
  const review=validateAddon(project,{root,production:true});assert.equal(review.ok,true,review.errors.join('\n'));
  ok(run('sync-projects.mjs'));
  const rel='projects/minimal-editorial/'+slug+'/src/scenes/Scene03.tsx',f=path.join(root,rel),before=digest(f),revision=path.join(tmp,'revision',rel);fs.mkdirSync(path.dirname(revision),{recursive:true});fs.writeFileSync(revision,fs.readFileSync(f,'utf8').replace('fontSize:64','fontSize:60'));assert.notEqual(digest(revision),before);
  const patch=path.join(tmp,'revision-FILE-CHANGE-ONLY.zip');await createZip(await collectEntries([{absolute:revision,name:rel}]),patch);assert.deepEqual(inspectZip(patch).paths,[rel]);assert.equal(digest(f),before);fs.copyFileSync(revision,f);
  // A FILE CHANGE ONLY metadata change while Studio is closed must be handled
  // by normal handoff itself; no manual sync and no mutation of source metadata.
  const actualManifest=path.join(project,'motiongraphic-video.json');const revised=JSON.parse(fs.readFileSync(actualManifest,'utf8'));revised.title='Pilot Win R Revised';fs.writeFileSync(actualManifest,JSON.stringify(revised,null,2)+'\n');const manifestHash=digest(actualManifest);
  const stale=run('check-sync-state.mjs');assert.notEqual(stale.status,0);assert.match(stale.stdout,/REGISTRY_STALE/);fs.mkdirSync(path.join(root,'library/masuk'),{recursive:true});fs.writeFileSync(path.join(root,'library/masuk/old.zip'),'PK');const zipRun=run('zip-video.mjs',['--chatgpt']);ok(zipRun);assert.match(zipRun.stdout,/SMART SYNC.*UPDATED/);ok(run('check-sync-state.mjs'));assert.equal(digest(actualManifest),manifestHash);
  const handoff=path.join(tmp,'handoff/Master');const names=fs.readdirSync(handoff).filter(n=>/^MotionGraphic-Studio-Backup-v.*\.zip$/.test(n));assert.equal(names.length,1);const latest=path.join(handoff,names[0]);const handoffHash=digest(latest);assert.ok(inspectZip(latest).paths.includes('MotionGraphic-Studio/'+rel));assert.ok(!inspectZip(latest).paths.some(p=>p.endsWith('/library/masuk/old.zip')));
  // A stale narration plan on a declared review cannot replace a good handoff.
  const narr=path.join(project,'src/config/narration.json');const raw=fs.readFileSync(narr);const n=JSON.parse(raw);n.beats[0].text+=' drift';fs.writeFileSync(narr,JSON.stringify(n));ok(run('zip-video.mjs',['--chatgpt']));assert.equal(digest(latest),handoffHash);const diagnosticDir=handoff;const auto=fs.readdirSync(diagnosticDir).filter(x=>x.includes('-DIAGNOSTIC-')&&x.endsWith('.zip'));assert.equal(auto.length,1);ok(run('zip-video.mjs',['--diagnostic']));const diagnostic=fs.readdirSync(diagnosticDir).filter(x=>x.includes('-DIAGNOSTIC-')&&x.endsWith('.zip'));assert.equal(diagnostic.length,2);const diagnosticPaths=inspectZip(path.join(diagnosticDir,auto[0])).paths;assert.ok(diagnosticPaths.includes('MotionGraphic-Studio/DIAGNOSTIC-NOT-PRODUCTION.json'));assert.ok(diagnosticPaths.includes('MotionGraphic-Studio/CHATGPT-HANDOFF-REPORT.json'));assert.equal(digest(latest),handoffHash);fs.writeFileSync(narr,raw);
  for(const name of old){
   const dir=path.join(root,name),after=snapshot(dir),before=original[name];
   // Handoff may add generated review evidence, never alter existing creative files.
   const generatedOwners={'production/AUDIO-INVENTORY.json':'audio-inventory-v1','production/VO-TIMELINE.json':'vo-timeline-v1','production/vo-asr/INDEX.json':'auto-vo-asr-v1'};
   for(const [file,digest] of Object.entries(before)){
    assert.ok(Object.hasOwn(after,file),name+'/'+file+' removed');
    if(!Object.hasOwn(generatedOwners,file))assert.equal(after[file],digest,name+'/'+file+' changed');
   }
   for(const file of Object.keys(after).filter(f=>!(f in before)||Object.hasOwn(generatedOwners,f))){
    assert.ok(Object.hasOwn(generatedOwners,file),name+'/'+file+' unexpected');
    const generated=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));assert.equal(generated.generator,generatedOwners[file]);
   }
  }
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});

test('interaction helper math anchors cursor tip and clamps motion endpoints',async()=>{
 const {stripTypeScriptTypes}=await import('node:module');
 const src=read('templates/addon-starter/src/animations/interaction.ts');
 const mod=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(src,{mode:'strip'})).toString('base64'));
 assert.deepEqual(mod.cursorHotspot(100,200),{left:98,top:198});
 assert.equal(mod.smoothProgress(-10,0,20),0);assert.equal(mod.smoothProgress(10,0,20),0.5);assert.equal(mod.smoothProgress(30,0,20),1);
 assert.deepEqual(mod.pointBetween({x:10,y:20},{x:30,y:60},0.5),{x:20,y:40});assert.throws(()=>mod.smoothProgress(0,1,1));
});

// Editorial preflight routing guard; this checks text wiring, not model obedience.
test('Mandatory Master Preflight routes every Master upload and requires evidence without a second workflow',()=>{
 const core=read('CHATGPT-READ-FIRST.md');
 for(const term of ['Mandatory Master Preflight Lock','Master Read Receipt','tanpa perintah eksplisit','ZIP baru selalu preflight baru','PARTIAL/BLOCKED','VERIFIED','SHA-256','Adaptive Audio Storytelling','ACC/LOCK','tidak bisa memaksa'])assert.ok(core.includes(term),term);
 assert.match(core,/`CHATGPT-READ-FIRST\.md` → `CHATGPT-HISTORY\.md` → `AGENTS\.md` → `PRODUCTION-RULES\.md`/);
 for(const rel of ['AGENTS.md','PRODUCTION-RULES.md','docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md']){const s=read(rel);assert.match(s,/Mandatory Master Preflight Lock/);assert.match(s,/Master Read Receipt/);}
 assert.match(read('docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md'),/PROJECT RULES v4\.1/);
 assert.equal(JSON.parse(read('contracts/studio-capabilities.json')).productionStandards.projectRules,'4.1');
 assert.equal(JSON.parse(read('contracts/studio-capabilities.json')).productionStandards.soundDirection,'2.6');
});

// Editorial routing consistency only: this is not a test of ChatGPT obedience or native video output.
test('Concept Preview First routes ordinary creative previews without native prerequisite and preserves native production gates',()=>{
 const contract=read('docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md');
 for(const token of ['Concept Preview First','CONCEPT_PREVIEW','NATIVE_PREVIEW','PREVIEW_BLOCKED','bukan kewajiban native render dahulu','bukan engine kedua','FILE CHANGE ONLY','Jangan mencoba bypass'.toLowerCase()])assert.ok(contract.toLowerCase().includes(token.toLowerCase()),token);
 for(const f of ['CHATGPT-READ-FIRST.md','PRODUCTION-RULES.md','docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md','docs/audio/WORKFLOW-VO-UNIVERSAL.md','docs/audio/SOUND-DIRECTION-RULES.md','docs/operations/OPERASIONAL-STUDIO.md','README.md'])assert.match(read(f),/Concept Preview First/,f);
 assert.match(contract,/MP4 aktual terlebih dahulu/);
 assert.match(contract,/tahan FILE CHANGE ONLY/);
 assert.match(contract,/Gate native tetap wajib/);
 assert.match(contract,/bukan Interactive Sound Review|tidak memenuhi Interactive Sound Review/);
 assert.match(contract,/tidak mencoba bypass|jangan mencoba bypass/);
 assert.doesNotMatch(contract,/prototype non-native yang diminta eksplisit/);
 const caps=JSON.parse(read('contracts/studio-capabilities.json'));
 assert.equal(caps.productionStandards.previewOutput.defaultCreativeMode,'CONCEPT_PREVIEW');
 assert.equal(caps.productionStandards.previewOutput.productionRenderer,'remotion-native-only');
 assert.equal(caps.productionStandards.previewOutput.owner,'docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md');
});
