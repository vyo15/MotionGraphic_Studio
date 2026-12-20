import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {checkTypescript} from '../tools/check-typescript.mjs';
import {checkSkillIntegrity} from '../tools/check-skill-integrity.mjs';
import {inspectNpmVersion,preserveRemotionBrowser} from '../tools/dependency-integrity.mjs';
import {requireNode} from '../tools/environment-setup.mjs';
import {staticGatePlan} from '../tools/studio-preflight.mjs';
const root=path.resolve(import.meta.dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
test('Kisah Perantauan audio defaults match the actual reference or replacement playback contract',()=>{
 const mf=path.join(root,'projects/titipkan-kisah/kisah-perantauan/motiongraphic-video.json');
 if(!fs.existsSync(mf))return; // Master supports archived projects.
 const props=JSON.parse(fs.readFileSync(mf,'utf8')).defaultProps;
 const files=['Video.tsx','SegmentVideo.tsx'].map(p=>read('projects/titipkan-kisah/kisah-perantauan/src/'+p));
 const reference=files.map(s=>s.includes('reference-mix.m4a'));
 assert.equal(reference[0],reference[1],'full / segment reference parity');
 if(reference[0]){
  assert.equal(typeof props.showReferenceAudio,'boolean');assert.equal(typeof props.referenceGain,'number');
  for(const source of files)assert.match(source,/showReferenceAudio/);
 }else{
  assert.equal(Object.hasOwn(props,'showReferenceAudio'),false);
  assert.equal(Object.hasOwn(props,'referenceGain'),false);
 }
 if(files.some(s=>/audio\/voiceover\//.test(s))){
  assert.equal(typeof props.showVoiceover,'boolean');
  for(const source of files)assert.match(source,/showVoiceover/);
 }
 assert.equal(Object.hasOwn(props,'showVoiceOver'),false);assert.equal(Object.hasOwn(props,'voiceoverGain'),false);
});
test('shared strict gate is fail-closed and reports compiler diagnostics',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg type gate '));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const config={compilerOptions:{strict:true},include:['src','projects','templates/addon-starter/src','templates/production-toolkit/src']};
 fs.writeFileSync(path.join(dir,'tsconfig.json'),JSON.stringify(config));
 assert.throws(()=>checkTypescript(dir),/TypeScript missing/);
 const cli=path.join(dir,'node_modules/typescript/bin/tsc');fs.mkdirSync(path.dirname(cli),{recursive:true});fs.writeFileSync(cli,'');
 assert.throws(()=>checkTypescript(dir,{spawn:()=>({status:2,stdout:'src/Root.tsx(81,1): error TS2353: unknown property'})}),/TS2353: unknown property/);
 assert.throws(()=>checkTypescript(dir,{spawn:()=>({status:null,error:new Error('ETIMEDOUT')})}),/ETIMEDOUT/);
 assert.equal(checkTypescript(dir,{spawn:(cmd,args,opts)=>{assert.equal(cmd,process.execPath);assert.deepEqual(args,[cli,'--noEmit','--pretty','false']);assert.equal(opts.shell,false);return {status:0};}}).ok,true);
 config.compilerOptions.strict=false;fs.writeFileSync(path.join(dir,'tsconfig.json'),JSON.stringify(config));assert.throws(()=>checkTypescript(dir),/scope incomplete/);
});
test('creative module integrity detects missing/stale content without repair',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg module '));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const caps=JSON.parse(read('contracts/studio-capabilities.json'));
 fs.mkdirSync(path.join(dir,'contracts'));fs.writeFileSync(path.join(dir,'contracts/studio-capabilities.json'),JSON.stringify(caps));
 for(const rel of Object.keys(caps.creativeModuleIntegrity.modules)){const dest=path.join(dir,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,rel),dest);}
 assert.equal(checkSkillIntegrity(dir),Object.keys(caps.creativeModuleIntegrity.modules).length);
 const extra='docs/legacy-rule.md',capPath=path.join(dir,'contracts/studio-capabilities.json');
 fs.writeFileSync(path.join(dir,extra),'old rule');
 const modified=structuredClone(caps);modified.creativeModuleIntegrity.modules[extra]='a'.repeat(64);fs.writeFileSync(capPath,JSON.stringify(modified));
 assert.throws(()=>checkSkillIntegrity(dir),/Noncanonical creative module inventory entry/);
 fs.writeFileSync(capPath,JSON.stringify(caps));assert.equal(checkSkillIntegrity(dir),Object.keys(caps.creativeModuleIntegrity.modules).length); // extra file stays evidence, not active rule
 const visual='docs/visual/CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL.md', visualPath=path.join(dir,visual);
 assert.ok(Object.hasOwn(caps.creativeModuleIntegrity.modules,visual));
 const withoutVisual=structuredClone(caps);delete withoutVisual.creativeModuleIntegrity.modules[visual];fs.writeFileSync(capPath,JSON.stringify(withoutVisual));
 assert.throws(()=>checkSkillIntegrity(dir),/inventory incomplete/);fs.writeFileSync(capPath,JSON.stringify(caps));
 fs.appendFileSync(visualPath,'stale');assert.throws(()=>checkSkillIntegrity(dir),/SHA-256 mismatch/);fs.copyFileSync(path.join(root,visual),visualPath);
 assert.equal(checkSkillIntegrity(dir),Object.keys(caps.creativeModuleIntegrity.modules).length);
 const p=path.join(dir,'docs/audio/CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL.md');fs.appendFileSync(p,'stale');assert.throws(()=>checkSkillIntegrity(dir),/SHA-256 mismatch/);assert.match(fs.readFileSync(p,'utf8'),/stale$/);
 fs.unlinkSync(p);assert.throws(()=>checkSkillIntegrity(dir),/ENOENT/);assert.equal(fs.existsSync(p),false);
});
test('baseline Node/npm major checks and exact esbuild approval',()=>{
 for(const v of ['22.16.0','24.18.1'])assert.doesNotThrow(()=>requireNode(v));
 for(const v of ['20.0.0','22.15.0','23.0.0','25.0.0','26.0.0'])assert.throws(()=>requireNode(v),/22 or 24/);
 for(const v of ['10.9.2','11.0.0','12.2.2'])assert.equal(inspectNpmVersion(root,{npm:'fixture',probe:()=>({status:0,stdout:v})}),v);
 assert.throws(()=>inspectNpmVersion(root,{npm:'fixture',probe:()=>({status:0,stdout:'13.0.0'})}),/npm 10/);
 const pkg=JSON.parse(read('package.json')),lock=JSON.parse(read('package-lock.json'));
 assert.deepEqual(pkg.engines,lock.packages[''].engines);assert.deepEqual(pkg.allowScripts,{'esbuild@0.28.1':true});
});
test('early shared gates precede runtime provisioning, backup and full regression; CI cannot bypass with skip',()=>{
 const prepare=read('tools/prepare-studio.mjs'),gates=staticGatePlan(root).gates.map(g=>g.script);
 assert.ok(gates.indexOf('check-typescript.mjs')<gates.indexOf('validate-library.mjs'));
 assert.ok(gates.includes('check-skill-integrity.mjs'));
 assert.ok(prepare.indexOf("log.run('Sinkronisasi'")<prepare.indexOf('log.staticChecks()'));
 assert.ok(prepare.indexOf('log.staticChecks()')<prepare.indexOf('()=>setupEnvironment('));
 assert.ok(prepare.indexOf('log.staticChecks()')<prepare.indexOf("log.run('Backup source'"));
 assert.ok(prepare.indexOf('log.staticChecks()')<prepare.indexOf('()=>runStartupRegression('));
 const wf=read('.github/workflows/fresh-checkout.yml');
 assert.match(wf,/windows-latest/);assert.match(wf,/ubuntu-latest/);assert.match(wf,/npm: '12'/);assert.match(wf,/npm run ci:check/);assert.equal(JSON.parse(read("package.json")).scripts["ci:check"],"node tools/prepare-studio.mjs --ci");assert.match(wf,/run: npm test/);assert.match(wf,/addon:scaffold -- ci-native-smoke CiNativeSmoke/);assert.doesNotMatch(wf,/--still KisahPerantauan/);assert.match(wf,/fs\.cpSync\('exports\/file-change-only\/ci-native-smoke/);
});

test('locked repair preserves browser cache without overriding a new cache or deleting recovery',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg browser cache '));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const browser=path.join(dir,'node_modules','.remotion');fs.mkdirSync(browser,{recursive:true});fs.writeFileSync(path.join(browser,'fixture'),'old');
 const notify=()=>{},restore=preserveRemotionBrowser(dir,{notify});assert.equal(fs.existsSync(browser),false);
 fs.rmSync(path.dirname(browser),{recursive:true,force:true});restore();assert.equal(fs.readFileSync(path.join(browser,'fixture'),'utf8'),'old');
 const restore2=preserveRemotionBrowser(dir,{notify});fs.mkdirSync(browser,{recursive:true});fs.writeFileSync(path.join(browser,'fixture'),'new');
 restore2();assert.equal(fs.readFileSync(path.join(browser,'fixture'),'utf8'),'new');
 const cache=path.join(dir,'.cache');const saved=fs.readdirSync(cache);assert.equal(saved.length,1);
 assert.equal(fs.readFileSync(path.join(cache,saved[0],'.remotion','fixture'),'utf8'),'old');
});
