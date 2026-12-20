import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateAddon} from '../tools/validate-addon.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('channel metadata is optional, independently validated and does not enable unsupported caption',t=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-channel-'));t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
 const project=path.join(temp,'contoh-video-reels');fs.cpSync(path.join(root,'templates/addon-starter'),project,{recursive:true});
 const mf=path.join(project,'motiongraphic-video.json'),manifest=JSON.parse(fs.readFileSync(mf,'utf8'));
 const schema=JSON.parse(read('contracts/addon.schema.json')),caps=JSON.parse(read('contracts/studio-capabilities.json'));
 assert.deepEqual(schema.properties.channelProfile.enum,caps.channelRouting.profiles);assert.ok(!schema.required.includes('channelProfile'));
 assert.equal(validateAddon(project,{root,strict:true}).ok,true);
 for(const channelProfile of caps.channelRouting.profiles){fs.writeFileSync(mf,JSON.stringify({...manifest,channelProfile}));assert.equal(validateAddon(project,{root,strict:true}).ok,true);}
 fs.writeFileSync(mf,JSON.stringify({...manifest,channelProfile:'unknown'}));assert.match(validateAddon(project,{root,strict:true}).errors.join(' '),/channelProfile tidak didukung/);
 fs.writeFileSync(mf,JSON.stringify({...manifest,channelProfile:null}));assert.equal(validateAddon(project,{root,strict:true}).ok,false);
 assert.deepEqual(schema.properties.captionContract.enum,['word-caption-v1','cinematic-phrase-preview-v1','cinematic-phrase-v1','cinematic-phrase-preview-v2','cinematic-phrase-v2']);
});
test('canonical channel routing references shared workflow, style-first and the canonical dev workflow',()=>{
 const flow=read('PRODUCTION-RULES.md'),router=read('docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md'),caps=JSON.parse(read('contracts/studio-capabilities.json'));
 for(const term of ['titipkan-kisah','teknologi','Style 03','Jangan memilih ulang saat revisi'])assert.ok(flow.includes(term),term);
 assert.match(router,/PRODUCTION-RULES\.md/);assert.ok(router.length<3000);
 assert.match(caps.folderFirst,/projects\/<style>\/<slug>/);assert.match(caps.studioUserFlow.dailyCommand,/^npm run dev /);assert.equal(caps.studioUserFlow.quickPreviewCommand,undefined);assert.deepEqual(caps.studioUserFlow.primaryCommands,['npm run dev','npm run zip','npm run menu']);
 assert.equal(JSON.parse(read('package.json')).scripts.prod,undefined);assert.match(read('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md'),/cinematic-phrase-v1/);
});

test('motion applicability keeps channel purpose independent from beat technique and contracts',()=>{
 const motion=read('docs/motion/MOTION-DIRECTION-RULES.md'),flow=read('PRODUCTION-RULES.md'),qa=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md'),story=read('docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'),plan=read('docs/motion/MOTION-PLAN-CONTRACT.md'),caps=JSON.parse(read('contracts/studio-capabilities.json'));
 assert.match(motion,/## 0\. Motion applicability/);
 for(const term of ['Profil channel lain bukan default tambahan','Legacy tanpa channel','Tutorial kabel LAN','action/reaction null','Minimal Editorial hanya untuk Tema 1'])assert.ok(motion.includes(term),term);
 for(const text of [flow,qa,story,plan,read('CHATGPT-READ-FIRST.md')])assert.match(text,/Motion Direction §0/);
 assert.match(qa,/N\/A beralasan/);assert.match(qa,/Gate kontrak\/ACC tetap wajib/);
 assert.match(caps.channelRouting.motionApplicability,/authoring only/);
 assert.equal(caps.productionStandards.motionPlanContract,'focus-driven-v1');
 assert.deepEqual(JSON.parse(read('contracts/addon.schema.json')).properties.captionContract.enum,['word-caption-v1','cinematic-phrase-preview-v1','cinematic-phrase-v1','cinematic-phrase-preview-v2','cinematic-phrase-v2']);
});

test('Titipkan Kisah cinematic POV detail guidance remains conditional and routed to existing owners',()=>{
 const ci=read('docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md'),router=read('CHATGPT-READ-FIRST.md');
 assert.match(ci,/channel aktual `titipkan-kisah` DAN beat memakai subjective\/immersive POV/);
 assert.match(ci,/POV teknis V-Tutorial tetap mengikuti aturan universal/);
 assert.match(ci,/Titipkan Kisah non-POV mengikuti narasi channel existing/);
 assert.match(ci,/Creative exploration internal/);
 assert.match(router,/Untuk hybrid hanya beat POV \+ handoff yang langsung|Untuk hybrid hanya beat POV \+ handoff terkait/);
 for(const [file,heading] of [
  ['docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','Prop & look development'],
  ['docs/visual/POV-AUTHORING-STANDARD.md','Production design, set dressing & prop mechanism'],
  ['docs/visual/PORTRAIT-CAMERA-STANDARD.md','Cinematic shooting grammar'],
  ['docs/motion/MOTION-DIRECTION-RULES.md','Object micro-animation & physical interaction'],
  ['docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md',"Director's shooting notes"],
  ['docs/production/QA-VISUAL-MOTION-CHECKLIST.md','Prop, production design & shooting evidence'],
 ]){const doc=read(file);assert.ok(doc.includes(heading),file);assert.ok(doc.includes('Creative Intelligence §Cinematic POV Direction'),file);}
 assert.match(read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md'),/Manual pilot cases \(bukan hasil uji aktual\)/);
 assert.doesNotMatch(read('contracts/addon.schema.json'),/cinematicPOV|cinematicPovDirection|propDesignContract/);
});

import vm from 'node:vm';
import {requirePortrait,requirePortraitReview} from '../tools/caption-contract.mjs';
import {beatAtFrame,captionMode,captionVisibleAt} from '../tools/caption-policy.mjs';
test('phrase review does not opt into word production',()=>{
 const m=JSON.parse(read('templates/addon-starter/motiongraphic-video.json'));delete m.captionContract;
 requirePortraitReview(m);assert.throws(()=>requirePortrait(m),/opt-in/);
 assert.throws(()=>requirePortraitReview({...m,width:720}),/1080x1920/);
 requirePortrait({...m,captionContract:'word-caption-v1'});
 const caps=JSON.parse(read('contracts/studio-capabilities.json')).productionStandards.finalCaption;
 assert.equal(caps.cinematicPhraseReview.runtimeSupported,true);assert.equal(caps.cinematicPhraseReview.finalSupported,true);assert.equal(caps.cinematicPhraseReview.finalContract,'cinematic-phrase-v2');
 assert.match(read('tools/vo-caption.mjs'),/Caption review kind does not match explicit contract/);
 assert.match(read('tools/scaffold-addon.mjs'),/if\(!wordCaption\)delete manifest.captionContract/);
});
test('phrase draft uses actual reviewed word boundaries and respects beat policy',()=>{
 const player=read('templates/caption-review/player.html'),source=player.split('/* BEGIN PHRASE REVIEW ONLY */')[1].split('/* END PHRASE REVIEW ONLY */')[0];
 const {makePhrase,phraseAtFrame}=vm.runInNewContext(source+'\n({makePhrase,phraseAtFrame})',{beatAtFrame,captionMode,captionVisibleAt});
 const words=[{text:'Aku',startMs:0,endMs:300},{text:'rindu.',startMs:350,endMs:700},{text:'Rumah',startMs:1200,endMs:1500}];
 const before=JSON.stringify(words),p=makePhrase(words,0,1,1);
 assert.equal(p.startMs,0);assert.equal(p.endMs,700);assert.equal(p.tokens.join(' '),'Aku rindu.');assert.equal(p.accent,1);
 assert.equal(JSON.stringify(words),before);assert.throws(()=>makePhrase(words,0,2,null),/Timing/);assert.throws(()=>makePhrase(words,0,1,2),/Rentang/);
 assert.equal(phraseAtFrame([p],20,30),p);assert.equal(phraseAtFrame([p],21,30),undefined);
 const n={beats:[{startFrame:0,endFrame:30,text:'Aku rindu.'},{startFrame:30,endFrame:45,text:'',scene:'Cover'}]};
 assert.equal(phraseAtFrame([p],20,30,n),p);assert.equal(phraseAtFrame([p],20,30,n,15),undefined);
 assert.equal(phraseAtFrame([p],0,30,{beats:[{startFrame:0,endFrame:30,text:'Aku rindu.',captionPolicy:'omit'}]}),undefined);
 assert.match(player,/reviewKind:'cinematic-phrase-review'/);
});

// Editorial routing regression only: no automatic anatomy, appeal or ACC verdict.
test('style-aware QA routes optional anatomy implementation to one existing owner and protects intent',()=>{
 const d=read('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md'),q=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md');
 assert.match(d,/Visual realism, functional accuracy, motion plausibility berbeda/);
 assert.match(d,/Tidak wajib semua lima jari terlihat atau digambar terpisah/);
 assert.match(d,/mekanisme\/prosedur\/hasil yang diajarkan tetap akurat/);
 assert.match(q,/### Style-aware QA & design intent protection/);
 assert.match(q,/Hard gate yang gagal tetap FAIL/);
 assert.match(q,/bukan visual\/native\/final ACC otomatis/);
 assert.match(q,/Jangan mengulang koreksi tertutup pada source\/evidence yang tidak berubah/);
 for(const file of ['AGENTS.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/production/PRODUCTION-TOOLKIT.md','docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md'])assert.match(read(file),/Style-aware QA & design intent protection/,file);
 assert.match(read('docs/visual/POV-AUTHORING-STANDARD.md'),/tidak mewajibkan skeleton\/IK\/FK/);
 assert.match(read('docs/production/PRODUCTION-TOOLKIT.md'),/test lima digit membuktikan helper, bukan syarat jumlah jari tampak/);
 assert.doesNotMatch(read('contracts/addon.schema.json'),/styleAwareQA|designIntentProtection|anatomyContract/);
});

test('channel paths preserve style independence and reject cross-channel registration',async t=>{
 const {projectFolders,projectFilePath,channelFolder}=await import('../tools/project-paths.mjs');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-routing-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 for(const [profile,folder] of [['titipkan-kisah','titipkan-kisah'],['teknologi','project-v']]){
  assert.equal(channelFolder(profile),folder);
  const relative='projects/'+folder+'/demo-'+folder;
  fs.mkdirSync(path.join(dir,relative),{recursive:true});
  fs.writeFileSync(path.join(dir,relative,'motiongraphic-video.json'),JSON.stringify({channelProfile:profile,creativeProfile:'realistic-ui'}));
  const p=projectFilePath(relative+'/src/Video.tsx');
  assert.equal(p.channel,profile);assert.equal(p.style,null);assert.equal(p.file,'src/Video.tsx');
 }
 assert.equal(projectFolders(dir).length,2);
 fs.writeFileSync(path.join(dir,'projects/project-v/demo-project-v/motiongraphic-video.json'),JSON.stringify({channelProfile:'titipkan-kisah'}));
 assert.throws(()=>projectFolders(dir),/channelProfile/);
});
test('legacy QA preserves review gate without imposing new starter contracts',()=>{
 for(const item of JSON.parse(read('library/catalog.json')).videos){
  if(!item.projectDir?.startsWith('projects/project-v/'))continue;
  const dir=path.join(root,item.projectDir);
  const m=JSON.parse(fs.readFileSync(path.join(dir,'motiongraphic-video.json')));
  if(m.productionStage!==undefined||m.designContract!==undefined)continue;
  const r=validateAddon(dir,{root,strict:true,production:true});
  assert.ok(r.errors.some(x=>x.includes('productionStage review')));
  assert.ok(!r.errors.some(x=>x.startsWith('Video baru:')));
 }
});
