import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {inflateRawSync} from 'node:zlib';
import {collectEntries,createZip} from '../tools/zip-core.mjs';
import {selectContextEntries} from '../tools/master-export-inputs.mjs';
import {inspectZip} from '../tools/zip-preflight.mjs';
import {duplicateAssetOverview} from '../tools/project-storage.mjs';
const setup=t=>{const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-context-test-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));return root;};
const put=(root,rel,bytes)=>{const f=path.join(root,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,bytes);return f;};
test('ZIP9 preserves exact bytes including empty file, verifies before publish and refuses invalid level',async t=>{
 const root=setup(t),source=path.join(root,'input');const original=Buffer.from('PCM fixture\0'.repeat(12000));put(source,'original.wav',original);put(source,'empty.txt','');
 const entries=await collectEntries([{absolute:source,name:'source'}]);const out=path.join(root,'out.zip');
 await assert.rejects(createZip(entries,out,{level:10}),/level/);assert.ok(!fs.existsSync(out));
 await createZip(entries,out);const z=fs.readFileSync(out);assert.equal(inspectZip(out).count,3);
 let c=z.readUInt32LE(z.length-6);for(let i=0;i<3;i++){const len=z.readUInt16LE(c+28),name=z.subarray(c+46,c+46+len).toString();if(!name.endsWith('/')){const local=z.readUInt32LE(c+42),start=local+30+z.readUInt16LE(local+26)+z.readUInt16LE(local+28);const actual=inflateRawSync(z.subarray(start,start+z.readUInt32LE(c+20)));assert.deepEqual(actual,fs.readFileSync(path.join(source,path.basename(name))));}c+=46+len+z.readUInt16LE(c+30)+z.readUInt16LE(c+32);}
});
test('context selects exact project and keeps shared bytes, no unrelated registry or evidence',async t=>{
 const root=setup(t);for(const slug of ['demo','demo-other']){put(root,`projects/${slug}/motiongraphic-video.json`,JSON.stringify({slug}));put(root,`projects/${slug}/public/vo.wav`,slug);put(root,`qa-evidence/${slug}-fixture/summary.json`,JSON.stringify({slug}));put(root,`qa-evidence/${slug}-fixture/frame-1.png`,slug);}
 for(const p of ['library/sfx/audio.wav','library/catalog.json','src/Root.tsx','CHATGPT-READ-FIRST.md'])put(root,p,p);
 const entries=await collectEntries(fs.readdirSync(root).map(n=>({absolute:path.join(root,n),name:'MotionGraphic-Studio/'+n})));
 const selected=selectContextEntries(entries,'demo');const files=selected.entries.map(e=>e.name);assert.deepEqual(selected.omittedProjects,['demo-other']);assert.ok(files.some(n=>n.endsWith('projects/demo/public/vo.wav')));assert.ok(files.some(n=>n.endsWith('library/sfx/audio.wav')));assert.ok(files.some(n=>n.includes('qa-evidence/demo-fixture/')));assert.ok(!files.some(n=>n.includes('demo-other')||n.endsWith('catalog.json')||n.endsWith('Root.tsx')));
 assert.ok(!selectContextEntries(entries,'new').entries.some(e=>e.name.includes('/projects/demo')));assert.throws(()=>selectContextEntries(entries,'missing'),/Unknown/);
});
test('duplicate audit is read-only and reports identical asset bytes only',t=>{const root=setup(t);const a=put(root,'projects/demo/a.wav','same'),b=put(root,'library/sfx/b.wav','same');put(root,'projects/demo/c.wav','different');const d=duplicateAssetOverview(root);assert.equal(d.groups.length,1);assert.equal(d.potentialBytes,4);assert.equal(fs.readFileSync(a,'utf8'),'same');assert.equal(fs.readFileSync(b,'utf8'),'same');});
