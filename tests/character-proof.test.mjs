import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {parseCharacterProof,bindCharacterProof} from '../tools/character-proof.mjs';
import {inspectCreativePreflight} from '../tools/qa-motion-plan.mjs';
const row='mama | src/Mama.tsx | f0/f40/f89 | moving | rounded shoulder and mature jaw shape | wrist overlaps cuff and seat supports hip | key light across fabric follows window | eyes hold before mouth returns neutral | scarf removed; hair covers rear neckline';
const fields={'Character proof':row};
const block='### Creative Preflight: S01\n- Intent: Hold before emotion changes\n- Alternatif: Cut to the cup later\n- Pilihan: Keep head at eye level\n- Perhatian: Show reaction before turn\n- Kritik: Mouth corner too symmetric\n- Benchmark: TK-REACTION | face pose and gaze | inspect actual expression in frame\n- Proof pose: POSE f0/f40/f89 | check neck and wrist continuity';
test('author character preflight cannot pass with missing or generic fields, duplicates, omitted frame, or fence',()=>{
 assert.equal(inspectCreativePreflight(block,'S01',{character:true}).ok,false);
 assert.equal(inspectCreativePreflight(block,'S01',{benchmark:true}).ok,true);
 assert.equal(inspectCreativePreflight(block+'\n- Character proof: '+row,'S01',{character:true}).ok,true);
 assert.equal(inspectCreativePreflight(block+'\n- Character proof: '+row.replace('f40','f41'),'S01',{character:true}).ok,false);
 assert.equal(inspectCreativePreflight(block+'\n- Character proof: '+row.replace('scarf removed; hair covers rear neckline','TBD'),'S01',{character:true}).ok,false);
 assert.equal(parseCharacterProof({'Character proof 2':row}).ok,false);assert.equal(parseCharacterProof({...fields,'Character proof 2':row}).ok,false);
 assert.equal(inspectCreativePreflight(block+'\n~~~\n- Character proof: '+row+'\n~~~','S01',{character:true}).ok,false);
});
test('actor source hash binds real local source and exact scene proof frames',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'actor-proof-'));
 try{fs.mkdirSync(path.join(root,'src'));const file=path.join(root,'src/Mama.tsx');fs.writeFileSync(file,'export const Mama=()=>null;');
 const opts={proofFrames:[0,40,89],sceneStart:0,sceneEnd:90};const a=bindCharacterProof(root,fields,opts)[0];assert.match(a.sourceSha256,/^[a-f0-9]{64}$/);
 fs.writeFileSync(file,'export const Mama=()=>1;');assert.notEqual(a.sourceSha256,bindCharacterProof(root,fields,opts)[0].sourceSha256);
 assert.throws(()=>bindCharacterProof(root,fields,{...opts,sceneEnd:89}),/inside scene/);assert.throws(()=>bindCharacterProof(root,{'Character proof':row.replace('src/Mama.tsx','../Mama.tsx')},opts),/stable actor ID/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
