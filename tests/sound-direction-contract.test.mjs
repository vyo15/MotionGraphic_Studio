import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=(rel)=>fs.readFileSync(path.join(ROOT,rel),'utf8');
test('SOUND DIRECTION main contract exists and documents gating, timing, CTA-cover, QA limits',()=>{
 const s=file('docs/audio/SOUND-DIRECTION-RULES.md');
 for(const term of ['ACC','planned','omit','CTA','COVER','gainDb','impactFrame','endFrame inklusif','VO','lip','lisensi','listening','anti']){
  assert.ok(s.toLowerCase().includes(term.toLowerCase()),'missing term: '+term);
 }
});
test('ChatGPT onboarding, production and design documents point to the canonical sound rules',()=>{
 for(const rel of ['CHATGPT-READ-FIRST.md','AGENTS.md','PRODUCTION-RULES.md','docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md']){
  assert.ok(file(rel).includes('SOUND-DIRECTION-RULES.md'),`${rel} missing read-first pointer`);
 }
});
test('Starter draft keeps sound plan optional and existing sound-cues schema unchanged',()=>{
 const p=file('templates/addon-starter/production/SOUND-PLAN.md');
 const q=JSON.parse(file('templates/addon-starter/production/sound-cues.json'));
 assert.match(p,/CTA/);assert.match(p,/hold/);assert.match(p,/planned/);
 assert.equal(q.schemaVersion,1);assert.ok(Array.isArray(q.cues));
});

test('Adaptive Audio Storytelling is routed into existing plan and QA without replacing cue contract',()=>{
 const s=file('docs/audio/SOUND-DIRECTION-RULES.md');
 for(const term of ['Adaptive Audio Storytelling','Warm Professional Editorial','source-aware','key SFX','V2','V4','bukan final mix','cue-track-v1','Music direction','−14 ±2 LUFS']) assert.ok(s.toLowerCase().includes(term.toLowerCase()),term);
 for(const rel of ['CHATGPT-READ-FIRST.md','docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md']) assert.match(file(rel),/Adaptive Audio Storytelling/);
 assert.match(file('templates/addon-starter/production/SOUND-PLAN.md'),/Music direction/);
 assert.equal(JSON.parse(file('contracts/studio-capabilities.json')).productionStandards.soundImplementationContract,'cue-track-v1');
});
