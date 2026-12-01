import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {backupTimestamp,availableFile} from '../tools/export-paths.mjs';
import {setupEnvironment} from '../tools/environment-setup.mjs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('five-menu routing keeps final approval exclusively in project completion',()=>{
 const s=read('tools/studio-menu.mjs');
 assert.match(s,/const mainItems=\['Buka Remotion Studio','Render & Review Video','Export & Backup','Kelola Project','Smart Maintenance'\]/);
 assert.match(s,/if\(fullHq\)await reviewCompletion/);
 assert.match(s,/else if\(a==='3'\)await doProjectStatus\(\)/);
 assert.match(s,/else if\(a==='4'\)await doRestore\(\)/);
 assert.match(s,/else if\(a==='5'\)printVideoList\(catalogVideos\(\),exportPaths\(\).root,\{completedOnly:true\}\)/);
 assert.match(s,/else if\(a==='6'\)await doDrive\(\)/);
 assert.match(s,/if\(mode==='3'\).*chooseCloud\(\)/);
 assert.match(s,/else if\(a==='12'\).*bind-profile/);
 assert.match(s,/if\(!\['1','2'\]\.includes\(choice\)\)return false/);
 assert.match(s,/return choice==='1'\?archiveConfirmed\(video\):true/);
 assert.doesNotMatch(s,/FINAL ACC saja|VO ASR \/ Caption Review|MASTER ENGINE ONLY/);
 assert.match(s,/\['cleanup',slug,'--confirmed'\]/);
});
test('backup names use local time and deterministic collision suffix',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-backup-name-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 assert.equal(backupTimestamp(new Date(2026,10,29,22,4,5)),'20261129-220405');
 const name='demo-Backup-20261129-220405';const first=availableFile(dir,name,'.zip');fs.writeFileSync(first,'prior backup');
 assert.equal(path.basename(availableFile(dir,name,'.zip')),name+'-2.zip');assert.equal(fs.readFileSync(first,'utf8'),'prior backup');
});
test('render setup skips Whisper but retains media/browser/font/SFX checks',async t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-render-env-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 for(const f of ['node_modules/@remotion/cli/remotion-cli.js','node_modules/typescript/package.json']){const p=path.join(root,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,'fixture');}
 const calls=[];const result=await setupEnvironment({root,renderOnly:true,dependencies:()=>({ok:true}),mediaSmoke:()=>{},media:()=>[{ok:true},{ok:true}],execute:(_cmd,args)=>calls.push(args),fonts:async()=>{},verify:()=>{},notify:()=>{}});
 assert.equal(result.ok,true);assert.ok(calls.some(a=>a.includes('ensure')));assert.ok(calls.some(a=>a.includes('verify')));assert.ok(!calls.some(a=>a.includes('setup')));
});
