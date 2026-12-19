import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {checkSkillIntegrity} from '../tools/check-skill-integrity.mjs';
import {masterEntries,selectContextEntries,engineSourceNames} from '../tools/master-export-inputs.mjs';

const root=path.resolve(import.meta.dirname,'..');
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
const capPath='contracts/studio-capabilities.json';
const caps=JSON.parse(read(capPath));
const {rulesByProfile:routes,sharedRules}=caps.channelRouting;
const story='titipkan-kisah';
const music='docs/rules/titipkan-kisah/rencana-musik-sfx.md';
const brief='docs/rules/titipkan-kisah/brief-emosi.md';
const all=[sharedRules,routes[story],brief,music,routes.teknologi];

test('one account router per editorial profile, no new runtime selector or legacy requirement',()=>{
 const schema=JSON.parse(read('contracts/addon.schema.json'));
 assert.deepEqual(Object.keys(routes).sort(),[...schema.properties.channelProfile.enum].sort());
 assert.ok(!schema.required.includes('channelProfile'));
 assert.equal(sharedRules,'docs/rules/core.md');
 for(const [name,id,other] of [['TITIPKAN-KISAH',story,'teknologi'],['V-TUTORIAL','teknologi',story]]){
  const router=read('docs/chatgpt/PROJECT-'+name+'.md');
  assert.ok(router.includes('PROJECT RULES v'+caps.productionStandards.projectRules));
  assert.ok(router.includes(sharedRules)&&router.includes(routes[id]));
  assert.ok(!router.includes(routes[other])&&!read(routes[id]).includes(routes[other]));
  assert.equal(routes[id],'docs/rules/'+id+'/aturan.md');
  assert.ok(router.includes('channelProfile: "'+id+'"'));
  assert.match(router,/Existing project\/source\/ACC/);
 }
 assert.match(read(routes.teknologi),/Motion-led/);
 assert.doesNotMatch(read(routes.teknologi),/Titipkan Kisah|D2 Kertas|LRA > 6|Natural Indonesian storytelling/);
 assert.doesNotMatch(read(routes[story]),/technology educator|V-Tutorial/);
 assert.doesNotMatch(read('docs/audio/WORKFLOW-VO-UNIVERSAL.md'),/Natural Indonesian (storytelling|podcast host)/);
});

test('five creative stages keep script and VO ahead of shot detail and retain seven technical stages',()=>{
 const text=read(routes[story]);
 assert.deepEqual([...text.matchAll(/^\d+\. \*\*(.*?)\*\*/gm)].map(m=>m[1]),
  ['Cerita dan emosi','Naskah dan VO','Storyboard dan penyutradaraan','Produksi dan review','Finalisasi']);
 assert.match(text,/VO-led/);
 for(const rel of [music,brief])assert.ok(text.includes(']('+path.basename(rel)+')'));
 const technical=read('PRODUCTION-RULES.md').split('## 2. Flow tunggal')[1].split('## 3.')[0];
 assert.equal([...technical.matchAll(/^\d+\. \*\*/gm)].length,7);
 assert.match(technical,/sebelum storyboard terperinci/);
 const qa=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md');
 assert.ok(qa.includes(music));
 assert.match(qa,/dua putaran berturut-turut.*sebelum revisi ketiga.*akar masalah/);
 assert.match(read('docs/audio/WORKFLOW-VO-UNIVERSAL.md'),/brief VO-led baru yang belum memiliki source/);
 const plan=read(music);
 for(const key of ['loudness.I','loudness.LRA','loudness.TP','LRA > 6 LU','hipotesis kreatif','3–4 jeda','bukan kuota','BELUM TERVERIFIKASI','BELUM DIUJI','RMS dBFS'])assert.ok(plan.includes(key),key);
});

test('reviewed paths survive export and invalid routing or stale nested rules are rejected',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-channel-rules-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 for(const rel of [capPath,...Object.keys(caps.creativeModuleIntegrity.modules)]){
  fs.mkdirSync(path.dirname(path.join(dir,rel)),{recursive:true});
  fs.copyFileSync(path.join(root,rel),path.join(dir,rel));
 }
 assert.equal(checkSkillIntegrity(dir),31);
 assert.ok(engineSourceNames.includes('docs'));
 const project=path.join(dir,'projects/minimal-editorial/demo');
 fs.mkdirSync(project,{recursive:true});
 fs.writeFileSync(path.join(project,'motiongraphic-video.json'),'{"slug":"demo"}');
 const entries=await masterEntries(dir);
 for(const scope of ['new','demo','master']){
  const kept=selectContextEntries(entries,scope,{masterOnly:scope==='master'}).entries;
  for(const rel of all)assert.ok(kept.some(e=>e.name==='MotionGraphic-Studio/'+rel),scope+' '+rel);
 }
 const swapped=structuredClone(caps);
 swapped.channelRouting.rulesByProfile.teknologi=routes[story];
 fs.writeFileSync(path.join(dir,capPath),JSON.stringify(swapped));
 assert.throws(()=>checkSkillIntegrity(dir),/Invalid editorial rules routing/);
 fs.writeFileSync(path.join(dir,capPath),read(capPath));
 for(const rel of all){
  fs.appendFileSync(path.join(dir,rel),'drift');
  assert.throws(()=>checkSkillIntegrity(dir),/SHA-256 mismatch/);
  fs.writeFileSync(path.join(dir,rel),read(rel));
 }
});
