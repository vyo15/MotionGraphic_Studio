import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {inspectRelease,HISTORY_MAX_LINES} from '../tools/check-release.mjs';
import {checkSkillIntegrity} from '../tools/check-skill-integrity.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const caps=JSON.parse(read('contracts/studio-capabilities.json'));
// These guard editorial wording/ownership only; they do not prove pacing, listening, render or ACC.
test('single production flow permits narration-led, motion-led and co-directed timing without migrating existing projects',()=>{
 const flow=read('PRODUCTION-RULES.md');
 const section=flow.split('## 2. Flow tunggal')[1].split('## 3.')[0];
 assert.deepEqual([...section.matchAll(/^(\d+)\. \*\*/gm)].map(x=>Number(x[1])),[1,2,3,4,5,6,7]);
 for(const s of ['VO-led','Motion-led','Co-directed','Existing/revisi','tanpa generate/processing ulang','timing/mix provisional'])assert.ok(section.includes(s),s);
 assert.match(caps.voiceOverWorkflow,/PRODUCTION-RULES §2/);
 for(const rel of ['docs/audio/WORKFLOW-VO-UNIVERSAL.md','docs/audio/CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL.md','docs/audio/SOUND-DIRECTION-RULES.md','docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/visual/POV-AUTHORING-STANDARD.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/production/PRODUCTION-TOOLKIT.md']){
  assert.match(read(rel),/PRODUCTION-RULES(?:\.md[`"]?)? §2/,rel);
 }
 for(const rel of Object.keys(caps.creativeModuleIntegrity.modules))assert.doesNotMatch(read(rel),/REKAM SETELAH MOTION|motion ACC dahulu|Motion First tetap berlaku|baru merekam VO|VO asli direkam setelah motion ACC|final belum didukung|Prod hanya alias dev/i,rel);
});
test('channel VO baseline and component review do not override project decisions',()=>{
 const vo=read('docs/audio/WORKFLOW-VO-UNIVERSAL.md'),board=read('docs/audio/SCENE-VO-ACC-WORKFLOW.md');
 assert.match(read(caps.channelRouting.rulesByProfile.teknologi),/Natural Indonesian podcast host and technology educator/);
 assert.match(read(caps.channelRouting.rulesByProfile['titipkan-kisah']),/Natural Indonesian storytelling with a calm, slow, and relaxed speaking pace/);
 assert.match(vo,/baseline project yang sudah dipilih\/ACC tetap menang/);
 assert.match(board,/Sound ACC per cue dan caption/);assert.match(board,/jangan menambah field\/status schema/);
 assert.match(read('docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'),/bukan form wajib bagi user atau schema\/plan kedua/);
});
test('Natural Delivery routes through existing generation guide, protects source voice and reviews actual audio',()=>{
 const vo=read('docs/audio/WORKFLOW-VO-UNIVERSAL.md');
 const technique=read('docs/audio/CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL.md');
 const routing=read('CHATGPT-READ-FIRST.md'),qa=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md');
 assert.match(routing,/Natural Delivery.*sebelum generate VO\/TTS/);
 assert.match(vo,/VOXCPM2 GENERATION GUIDE LOCK v1\.0/);
 assert.match(vo,/Natural Delivery.*§3A/);
 for(const term of ['Full Control Instruction','Target Text A — Natural','B — Expressive','C — Dramatic','Character budget','CONTINUOUS VO LOCK'])assert.ok(vo.includes(term),term);
 assert.match(technique,/version: 1\.3\.0/);
 assert.match(technique,/Reference:.*suara manusia asli.*berhak gunakan/);
 assert.match(technique,/teks ACC, pertahankan kata persis/);
 assert.match(technique,/Tiga target bukan kewajiban tiga kali generate/);
 assert.match(technique,/hanya satu variabel berubah/);
 assert.match(technique,/Pilih raw tanpa edit tambahan/);
 assert.match(technique,/Anti-loop:.*revert/);
 assert.match(technique,/jika tidak ada akses generate\/listen, hasil tetap sebatas guide\/kandidat provisional/);
 assert.match(qa,/VO Natural Delivery.*dry VO dulu lalu mix 1×/);
 assert.match(qa,/metrik bukan bukti suara manusiawi, tidak auto-ACC/);
});
test('concept audio review, native cue review and final caption remain distinct',()=>{
 const preview=read('docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md'),sound=read('docs/audio/SOUND-DIRECTION-RULES.md'),vo=read('docs/audio/WORKFLOW-VO-UNIVERSAL.md');
 assert.match(preview,/MP4 konsep dengan audio kandidat aktual cukup sebagai bukti konsep/);
 assert.match(preview,/Interactive Sound Review native.*HTML/);
 assert.match(sound,/Sound ACC tetap memakai aturan fingerprint\/per-cue existing/);
 assert.match(sound,/Tanpa VO aktual, final mix untuk beat bersuara tetap provisional/);
 assert.match(vo,/`cinematic-phrase-preview-v1` tetap DRAFT\/preview-only/);
 assert.match(vo,/`cinematic-phrase-v1` mendukung final opt-in dengan receipt/);
 assert.equal(JSON.parse(read('package.json')).scripts.prod,undefined);
});
test('single finding coordination uses existing QA anti-loop and keeps hard gates',()=>{
 const qa=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md');
 assert.match(qa,/Satu temuan, satu koordinasi/);assert.match(qa,/jangan apply otomatis/);assert.match(qa,/full\/final gate tetap wajib/);
 assert.match(qa,/Anti-loop.*Stop jika tidak ada temuan material/);
 assert.match(read('docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md'),/jangan membuat loop atau laporan paralel/);
 assert.equal(checkSkillIntegrity(root),31);
 assert.equal(Object.keys(caps.creativeModuleIntegrity.modules).length,31);
});

// Active Markdown docs only. History, examples of old errors and generated project reports are not rules.
function activeDocs(dir='docs'){
 return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>{
  const rel=dir+'/'+e.name;
  return e.isDirectory()?activeDocs(rel):e.isFile()&&e.name.endsWith('.md')?[rel]:[];
 });
}
function staleProdClaims(source){
 // Match executable command references or claims of an active compatibility alias;
 // historical/removal descriptions are not executable guidance.
 return source.split(/\r?\n/).filter(line=>{
  const text=line.replace(/`/g,'');
  if(!/\bprod\b/i.test(text))return false;
  const historic=/\b(?:removed|retired|obsolete|dihapus|tidak tersedia|tidak ada|historis|legacy command|bukan command)\b/i.test(text);
  const executable=/\bnpm\s+run\s+prod\b/i.test(text);
  const alias=/\bprod\b[^.;\n]{0,55}\balias\b|\balias\b[^.;\n]{0,55}\bprod\b/i.test(text);
  return (executable||alias)&&!historic;
 });
}
test('release metadata and HISTORY gate are required on actual candidate',()=>{
 const result=inspectRelease(root);assert.equal(result.ok,true,result.errors.join('\n'));
 assert.ok(read('CHATGPT-HISTORY.md').split('\n').length<=HISTORY_MAX_LINES);
});
test('all active Master docs follow available launcher scripts, not removed alias',()=>{
 assert.equal(JSON.parse(read('package.json')).scripts.prod,undefined);
 const docs=['README.md','BACA-SAYA.md','AGENTS.md','CHATGPT-READ-FIRST.md','PRODUCTION-RULES.md',...activeDocs()];
 for(const rel of docs)assert.deepEqual(staleProdClaims(read(rel)),[],rel);
 for(const example of ['npm run prod','Prod tetap alias kompatibilitas','watcher (prod alias)','alias `prod` menuju dev'])assert.equal(staleProdClaims(example).length,1,example);
 assert.equal(staleProdClaims('npm run prod sudah dihapus').length,0);
});
test('sound handoff and storyboard details refer to the existing seven stages',()=>{
 const sound=read('docs/audio/SOUND-DIRECTION-RULES.md').split('## 2.')[0];
 const stages=[...sound.matchAll(/^\| (Konsep|Storyboard|Build|Concept Preview & Progressive ACC|VO Guide, completion & timing integration|Sync \+ final QA|Arsip) \|/gm)].map(m=>m[1]);
 assert.equal(stages.length,7);assert.equal(new Set(stages).size,7);
 assert.doesNotMatch(sound,/^\d+\. \*\*/m);
 const story=read('docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md');
 assert.match(story,/Progressive detailing/);assert.match(story,/Animatic \/ risk-first blocking/);assert.match(story,/Revisi kecil hanya melengkapi detail terdampak/);
 const preview=read('docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md').split('## Revision Continuity')[0];
 assert.deepEqual([...preview.matchAll(/^(\d+)\. \*\*/gm)].map(m=>Number(m[1])),[1,2,3,4,5]);
 assert.match(preview,/contact sheet/i);assert.match(preview,/PREVIEW_BLOCKED/);assert.match(preview,/Tidak auto-ACC/);
});

test('optional user guide advertises adaptive VO timing rather than a motion approval prerequisite',()=>{
 const tool=read('tools/project-flow.mjs');
 assert.match(tool,/4\. VO Guide \/ rekaman & timing/);
 assert.match(tool,/VO-led boleh rekam sebelum Motion ACC/);
 assert.match(tool,/Motion-led mengikuti blocking\/visual review/);
 assert.match(tool,/Co-directed ditinjau bersama/);
 assert.match(tool,/jangan rekam ulang di luar scope/);
 assert.doesNotMatch(tool,/Setelah preview\/revisi motion disetujui, rekam/);
});

test('cover applicability and legacy caption handoff preserve existing creative decisions',()=>{
 const design=read('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md');
 assert.match(design,/video baru teknologi.*default scene COVER/);
 assert.match(design,/Titipkan Kisah.*emotional outro\/brand callback tanpa title cover tambahan/);
 assert.match(design,/Existing project dan ACC tetap menang/);
 assert.match(read('PRODUCTION-RULES.md'),/Penutup dan thumbnail mengikuti applicability Design System §6/);
 assert.match(read('docs/caption/WORKFLOW-FINAL-CAPTION.md'),/Jangan memigrasi diam-diam, memalsukan receipt/);
 assert.match(read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md'),/Maintain one clearly labeled CURRENT summary/);
 assert.match(read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md'),/Declared spatial FAIL prevents official measured capture/);
});
