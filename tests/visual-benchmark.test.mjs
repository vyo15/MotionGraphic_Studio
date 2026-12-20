import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {collectVisualBenchmark} from '../tools/visual-benchmark.mjs';
import {validateCreativePreflight} from '../tools/qa-motion-plan.mjs';
const manifest={durationInFrames:70,segments:[{id:'DetailedS01',startFrame:10,durationInFrames:20},{id:'DetailedS02',startFrame:30,durationInFrames:40}]};
const draft=(id='TK-INSERT',frame='CONTACT f11/f15/f18')=>[
 '### Creative Preflight: S01',
 '- Intent: See that the screen is socially loaded.',
 '- Alternatif: Keep the settled decision.',
 '- Pilihan: Reader sees the message before the reaction.',
 '- Perhatian: Read the first line before movement.',
 '- Kritik: Verify the caption is not competing.',
 '- Benchmark: '+id+' | screen is read without competing subtitle | compare hierarchy on phone scale',
 '- Proof pose: '+frame+' | wrist remains seated at peak and before cut',
].join('\n');
const sha=b=>createHash('sha256').update(b).digest('hex');
const fixture=(functionBody)=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-bench-'));
 try{
  const directory=path.join(tmp,'docs','visual','benchmarks');fs.mkdirSync(directory,{recursive:true});
  const data=Buffer.from('test asset'),asset=path.join(directory,'reference.jpg');fs.writeFileSync(asset,data);
  const catalog={schemaVersion:1,sources:{sample:{fps:30,frames:22,sha256:'a'.repeat(64)}},entries:{'TK-INSERT':{source:'sample',frames:[11],assets:[{file:'reference.jpg',kind:'frame',sha256:sha(data)}]}}};
  fs.writeFileSync(path.join(directory,'catalog.json'),JSON.stringify(catalog));
  const document=path.join(tmp,'STORYBOARD.md');fs.writeFileSync(document,draft());fs.writeFileSync(path.join(tmp,'motiongraphic-video.json'),JSON.stringify(manifest));
  functionBody({tmp,document,asset});
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
};
test('benchmark ties registered actual assets, matching function, and in-scope global frames to manifest scene',()=>fixture(({tmp})=>{
 const value=collectVisualBenchmark(tmp,tmp,manifest,{frameOffset:10,frames:20});
 const item=value.scenes[0];assert.match(value.registrySha256,/^[a-f0-9]{64}$/);
 assert.equal(item.scene,'DetailedS01');assert.equal(item.reference,'TK-INSERT');
 assert.deepEqual(item.referenceFrames,[11]);assert.deepEqual(item.proof.frames,[11,15,18]);
 assert.equal(item.referenceAssets[0].path,'docs/visual/benchmarks/reference.jpg');
 assert.equal(collectVisualBenchmark(tmp,tmp,manifest,{frameOffset:30,frames:40}).scenes.length,0);
 assert.throws(()=>collectVisualBenchmark(tmp,tmp,manifest,{frameOffset:12,frames:10}),/outside.*scope/);
}));
test('benchmark rejects out-of-scene plans, unverified IDs and mutated reference bytes',()=>fixture(({tmp,document,asset})=>{
 fs.writeFileSync(document,draft('TK-INSERT','CONTACT f11/f15/f33'));
 assert.throws(()=>collectVisualBenchmark(tmp,tmp,manifest),/outside.*scope/);
 fs.writeFileSync(document,draft('EXTERNAL: unverifiable @ f25'));
 assert.throws(()=>collectVisualBenchmark(tmp,tmp,manifest),/Unverified benchmark reference/);
 fs.writeFileSync(document,draft());fs.writeFileSync(asset,'tampered');
 assert.throws(()=>collectVisualBenchmark(tmp,tmp,manifest),/Missing\/stale reference asset/);
}));
test('legacy notes and fenced examples create no benchmark claim',()=>fixture(({tmp,document})=>{
 fs.writeFileSync(document,'### Creative Preflight: S01\n- Intent: no claim');
 assert.deepEqual(collectVisualBenchmark(tmp,tmp,manifest),{registrySha256:null,scenes:[]});
 fs.writeFileSync(document,'~~~md\n'+draft()+'\n~~~\n');
 assert.deepEqual(collectVisualBenchmark(tmp,tmp,manifest),{registrySha256:null,scenes:[]});
}));
test('real installed catalog is read via scoped Creative Preflight; geometry still rejects impossible pose',()=>fixture(({tmp,document})=>{
 assert.equal(validateCreativePreflight(tmp,'S01',{benchmark:true}).ok,true);
 fs.writeFileSync(document,draft('TK-DOES-NOT-EXIST'));
 assert.match(validateCreativePreflight(tmp,'S01',{benchmark:true}).errors.join(' '),/Unverified benchmark reference/);
 fs.writeFileSync(document,draft('TK-INSERT','CONTACT f11/f15/f701'));
 assert.match(validateCreativePreflight(tmp,'S01',{benchmark:true}).errors.join(' '),/scope/);
}));

test('numbered title binds an outro with a nonnumeric id; ambiguous matches fail',()=>fixture(({tmp,document})=>{
 fs.writeFileSync(document,draft().replace('S01','S07'));
 const m={...manifest,segments:[{...manifest.segments[0],id:'Outro',title:'S07 Titipkan Kisah - Logo'},manifest.segments[1]]};
 assert.equal(collectVisualBenchmark(tmp,tmp,m).scenes[0].scene,'Outro');
 assert.throws(()=>collectVisualBenchmark(tmp,tmp,{...m,segments:[...m.segments,{...m.segments[0],id:'SecondOutro'}]}),/Ambiguous/);
 assert.throws(()=>collectVisualBenchmark(tmp,tmp,m,{frameOffset:69,frames:5}),/scope/);
}));

test('installed catalog entries retain actual hashed assets and draft limitations',()=>fixture(({tmp,document})=>{
 const realRoot=path.resolve(import.meta.dirname,'..'),catalog=JSON.parse(fs.readFileSync(path.join(realRoot,'docs','visual','benchmarks','catalog.json'),'utf8'));
 assert.ok(Object.keys(catalog.entries).length>=17);
 for(const id of Object.keys(catalog.entries)){
  fs.writeFileSync(document,draft(id));
  assert.equal(validateCreativePreflight(tmp,'S01',{benchmark:true}).ok,true,id);
  const value=collectVisualBenchmark(realRoot,tmp,manifest,{frameOffset:10,frames:20}).scenes[0];
  assert.ok(value.referenceAssets.length>=1);
  if(['TK-GRIP','TK-REACH'].includes(id)){assert.equal(value.referenceStatus,'limited-draft-study');assert.ok(value.referenceExclusions.length>20);}
 }
}));