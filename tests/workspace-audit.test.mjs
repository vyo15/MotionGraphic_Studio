import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {inflateRawSync} from 'node:zlib';
import {inspectZip} from '../tools/zip-preflight.mjs';
import {storageOverview,generatedMirrorAudit} from '../tools/project-storage.mjs';
import {masterAuditEntries,contextIdentity} from '../tools/master-export-inputs.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const put=(root,rel,bytes)=>{const f=path.join(root,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,bytes);return f;};
function fixture(t){const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-workspace-audit-'));t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));const root=path.join(temp,'master');fs.mkdirSync(root);return {root,out:path.join(temp,'exports')};}
function json(file,info,name){const r=info.records.find(x=>x.name==='MotionGraphic-Studio/'+name);assert.ok(r,name);const fd=fs.openSync(file,'r');try{const buf=Buffer.alloc(r.compressed);assert.equal(fs.readSync(fd,buf,0,buf.length,r.start),buf.length);return JSON.parse((r.method===8?inflateRawSync(buf):buf).toString());}finally{fs.closeSync(fd);}}
test('storage audit reports Git and cache subset without double-counting, mirror exact bytes and drift',t=>{
 const {root}=fixture(t);put(root,'.git/objects/pack/fixture','1234567');put(root,'node_modules/.remotion/cache','123');put(root,'node_modules/pkg/index.js','12');
 put(root,'projects/legacy/public/asset.wav','one');put(root,'projects/realistic-ui/demo/public/asset.wav','two');put(root,'public/videos/legacy/asset.wav','one');put(root,'public/videos/demo/asset.wav','two');
 let s=storageOverview(root);assert.equal(s.groups.find(x=>x.file==='.git').bytes,7);assert.equal(s.groups.find(x=>x.file==='node_modules').bytes,5);assert.deepEqual(s.breakdown,[{file:'node_modules/.remotion',parent:'node_modules',bytes:3}]);
 let m=generatedMirrorAudit(root);assert.equal(m.status,'MATCH');assert.equal(m.projects.reduce((n,p)=>n+p.matchedBytes,0),6);
 put(root,'public/videos/demo/asset.wav','bad');put(root,'public/videos/old/other.wav','orphan');put(root,'projects/legacy/public/new.wav','missing');put(root,'public/videos/legacy/extra.wav','extra');
 m=generatedMirrorAudit(root);assert.equal(m.status,'DRIFT');assert.deepEqual(m.extraRoots,['old']);assert.equal(m.projects.find(p=>p.slug==='demo').changed,1);assert.equal(m.projects.find(p=>p.slug==='legacy').missing,1);assert.equal(m.projects.find(p=>p.slug==='legacy').extra,1);assert.equal(fs.readFileSync(path.join(root,'public/videos/demo/asset.wav'),'utf8'),'bad');
});
test('actual lean workspace audit ZIP contains all project source and reports exclusions, no sync, no runtime or overwrite',async t=>{
 const {root,out}=fixture(t);fs.cpSync(path.join(ROOT,'tools'),path.join(root,'tools'),{recursive:true});fs.cpSync(path.join(ROOT,'templates/production-toolkit'),path.join(root,'templates/production-toolkit'),{recursive:true});fs.cpSync(path.join(ROOT,'contracts'),path.join(root,'contracts'),{recursive:true});
 const source=['projects/legacy/motiongraphic-video.json','projects/realistic-ui/demo/motiongraphic-video.json','projects/legacy/PRODUCTION-STATE.json','projects/legacy/public/original.wav','src/Root.tsx','library/catalog.json','library/.studio-generated-state.json','library/sfx/pack/originals/raw.wav','unknown/review.md'];
 for(const rel of source)put(root,rel,rel.endsWith('.json')?'{}':rel);
 put(root,'package.json','{"version":"2.0.0","dependencies":{"remotion":"4.0.549"}}');
 for(const rel of ['node_modules/pkg/index.js','.git/config','public/videos/legacy/original.wav','tmp/cache','exports/archive.zip','library/backups/old.txt','.env','WORKSPACE-AUDIT.json','MASTER-EXPORT-INVENTORY.json'])put(root,rel,'fixture');
 const before=await contextIdentity((await masterAuditEntries(root)).entries);
 const run=()=>spawnSync(process.execPath,[path.join(root,'tools/zip-video.mjs'),'--workspace-audit'],{cwd:root,encoding:'utf8',env:{...process.env,MOTIONGRAPHIC_STUDIO_EXPORT_DIR:out,MG_AUTO_SETUP:'0'},timeout:60000});
 let r=run();assert.equal(r.status,0,r.stderr+'\n'+r.stdout);const folder=path.join(out,'Master'),files=()=>fs.readdirSync(folder).filter(x=>x.endsWith('.zip'));assert.equal(files().length,1);
 const archive=path.join(folder,files()[0]),info=inspectZip(archive),sha=createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
 for(const rel of source)assert.ok(info.paths.includes('MotionGraphic-Studio/'+rel),rel);
 for(const rel of ['node_modules/','.git/','public/videos/','tmp/','exports/','library/backups/','CHATGPT-PREVIEW/','.env'])assert.ok(!info.paths.some(n=>n.startsWith('MotionGraphic-Studio/'+rel)),rel);
 const report=json(archive,info,'WORKSPACE-AUDIT.json'),inventory=json(archive,info,'MASTER-EXPORT-INVENTORY.json');
 assert.equal(report.status,'AUDIT_ONLY_NOT_PRODUCTION_NOT_BACKUP');assert.deepEqual(report.identity,before);assert.equal(inventory.scope,'workspace-audit');assert.deepEqual(inventory.omittedProjects,[]);assert.ok(inventory.omitted.some(x=>x.path==='public/videos'));assert.ok(inventory.omitted.some(x=>x.path==='.env'));assert.ok(!info.paths.some(n=>n.endsWith('CHATGPT-HANDOFF-REPORT.json')));
 assert.deepEqual(await contextIdentity((await masterAuditEntries(root)).entries),before);
 r=run();assert.equal(r.status,0,r.stderr+'\n'+r.stdout);assert.equal(files().length,2);assert.equal(createHash('sha256').update(fs.readFileSync(archive)).digest('hex'),sha);
 put(root,'unknown/blocked.txt','CLIENT_SECRET=example-sensitive-value');r=run();assert.notEqual(r.status,0);assert.match(r.stderr,/Credential gate/);assert.equal(files().length,2);
});
