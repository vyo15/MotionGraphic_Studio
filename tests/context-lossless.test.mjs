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

test('Master context excludes every project, keeps originals; project identity binds exact bytes',async t=>{
 const {contextIdentity}=await import('../tools/master-export-inputs.mjs');const root=setup(t);
 for(const p of ['projects/demo/motiongraphic-video.json','projects/other/motiongraphic-video.json','library/sfx/pack/originals/raw.wav','library/sfx/pack/active.wav','CHATGPT-READ-FIRST.md','src/Root.tsx'])put(root,p,p);
 const entries=await collectEntries(fs.readdirSync(root).map(n=>({absolute:path.join(root,n),name:'MotionGraphic-Studio/'+n})));
 const master=selectContextEntries(entries,null,{masterOnly:true});assert.deepEqual(master.omittedProjects,['demo','other']);assert.ok(master.entries.some(e=>e.name.includes('/originals/raw.wav')));assert.ok(!master.entries.some(e=>e.name.includes('/projects/demo/')));
 const project=selectContextEntries(entries,'demo');assert.ok(!project.entries.some(e=>e.name.includes('/originals/raw.wav')));
 const before=await contextIdentity(project.entries);const f=path.join(root,'projects/demo/motiongraphic-video.json'),st=fs.statSync(f);const b=fs.readFileSync(f);b[0]^=1;fs.writeFileSync(f,b);fs.utimesSync(f,st.atime,st.mtime);
 const after=await contextIdentity(project.entries);assert.notEqual(after.projectSha256,before.projectSha256);assert.equal(after.masterSha256,before.masterSha256);assert.equal((await contextIdentity(master.entries)).projectSha256,null);
});

test('Master audit discovers unknown root and nested source; reports excluded boundaries; normal exports unchanged',async t=>{
 const {masterAuditEntries,masterAuditInventory,masterEntries}=await import('../tools/master-export-inputs.mjs');
 const root=setup(t),extras=['PATCH-AUTO-QA.md','README.txt','acquire.mjs','old-rules/legacy.md','public/custom.svg','docs/legacy.md'];
 for(const p of extras)put(root,p,'audit source '+p);
 for(const p of ['tools/active.mjs','projects/demo/motiongraphic-video.json','projects/demo/secret-scene.tsx','library/sfx/pack/originals/raw.wav','src/Root.tsx','library/catalog.json','public/videos/demo/video.png','node_modules/dep/index.js','exports/old.mp4','qa-out/report.txt','tmp/worker.json','.git/config','.env','credentials/token.json','google-drive.portable.enc','google-drive.archive-profile.json','old-backup.zip','docs/old.bak','CHATGPT-CONTEXT.json','MASTER-EXPORT-INVENTORY.json'])put(root,p,'fixture');
 const snapshot=await masterAuditEntries(root),selected=selectContextEntries(snapshot.entries,null,{masterOnly:true}),inventory=masterAuditInventory(snapshot,selected),names=selected.entries.map(e=>e.name);
 for(const p of extras)assert.ok(names.includes('MotionGraphic-Studio/'+p),p);
 for(const p of ['public/videos','node_modules','exports','qa-out','tmp','.git','.env','credentials','google-drive.portable.enc','google-drive.archive-profile.json','old-backup.zip','docs/old.bak','CHATGPT-CONTEXT.json','MASTER-EXPORT-INVENTORY.json','projects','src/Root.tsx','library/catalog.json'])assert.ok(inventory.omitted.some(e=>e.path===p),p);
 assert.deepEqual(inventory.omittedProjects,['demo']);assert.ok(inventory.unclassifiedRoots.includes('PATCH-AUTO-QA.md'));assert.deepEqual(inventory.legacyFlatDocs,['docs/legacy.md']);assert.ok(!names.some(n=>n.includes('secret-scene')||n.includes('/public/videos/')||n.endsWith('/.env')));
 assert.ok(names.some(n=>n.endsWith('/originals/raw.wav')));
 const regular=await masterEntries(root);assert.ok(!regular.some(e=>e.name.endsWith('/PATCH-AUTO-QA.md')||e.name.includes('/old-rules/')));
 const meta=put(root,'tmp/inventory-output.json',JSON.stringify(inventory));const metaEntries=await collectEntries([{absolute:meta,name:'MotionGraphic-Studio/MASTER-EXPORT-INVENTORY.json'}]);const out=path.join(root,'tmp/audit.zip');await createZip([...selected.entries,...metaEntries],out);assert.equal(inspectZip(out).count,selected.entries.length+1);
 assert.equal(fs.readFileSync(path.join(root,'PATCH-AUTO-QA.md'),'utf8'),'audit source PATCH-AUTO-QA.md');
});
test('Master audit does not bypass credential content gate for unclassified files',async t=>{
 const {masterAuditEntries}=await import('../tools/master-export-inputs.mjs');const root=setup(t);put(root,'old-config.txt','CLIENT_SECRET=example-sensitive-value');
 const snapshot=await masterAuditEntries(root);const selected=selectContextEntries(snapshot.entries,null,{masterOnly:true});await assert.rejects(createZip(selected.entries,path.join(root,'out.zip')),/Credential gate/);assert.ok(!fs.existsSync(path.join(root,'out.zip')));
});
