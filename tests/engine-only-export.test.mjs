import {projectFolders} from '../tools/project-paths.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {inflateRawSync} from 'node:zlib';
import {masterAuditEntries,selectContextEntries} from '../tools/master-export-inputs.mjs';
import {inspectZip} from '../tools/zip-preflight.mjs';
import {validateAddon} from '../tools/validate-addon.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function isolatedExport(fn){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-export-test-'));
 try {return fn(dir)} finally {fs.rmSync(dir,{recursive:true,force:true})}
}
function zip(dir,flag=[]){
 const r=spawnSync(process.execPath,[path.join(ROOT,'tools/zip-video.mjs'),'--studio',...flag],{
  cwd:ROOT,encoding:'utf8',env:{...process.env,MOTIONGRAPHIC_STUDIO_EXPORT_DIR:dir},timeout:120000
 });
 assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
 const files=fs.readdirSync(path.join(dir,'Master')).filter(x=>x.endsWith('.zip'));
 assert.equal(files.length,1);
 const file=path.join(dir,'Master',files[0]);
 return {file,...inspectZip(file)};
}
const benchmarkPrefix='MotionGraphic-Studio/docs/visual/benchmarks/';
const originalBenchmarkFiles=()=>fs.readdirSync(path.join(ROOT,'docs','visual','benchmarks'),{withFileTypes:true}).filter(x=>x.isFile()).map(x=>benchmarkPrefix+x.name).sort();
function readSmallJson(archive,name){
 const r=archive.records.find(x=>x.name===name);
 assert.ok(r&&!r.isDirectory&&r.uncomp<65536);
 const fd=fs.openSync(archive.file,'r');
 try{
  const raw=Buffer.alloc(r.compressed);assert.equal(fs.readSync(fd,raw,0,raw.length,r.start),raw.length);
  const decoded=r.method===8?inflateRawSync(raw,{maxOutputLength:65536}):raw;
  assert.equal(decoded.length,r.uncomp);
  return JSON.parse(decoded.toString('utf8'));
 }finally{fs.closeSync(fd);}
}
test('default Master ZIP is standalone engine with empty registry, no old videos or generated state',()=>isolatedExport(dir=>{
 const archive=zip(dir),{paths}=archive;
 const privateSource=originalBenchmarkFiles();
 assert.ok(privateSource.some(p=>p.endsWith('.mp4')),'active source benchmark contains media for a meaningful boundary test');
 const staged=archive.records.filter(r=>!r.isDirectory&&r.name.startsWith(benchmarkPrefix)).map(r=>r.name);
 assert.deepEqual(staged,[benchmarkPrefix+'catalog.json']);
 const catalog=readSmallJson(archive,benchmarkPrefix+'catalog.json');
 assert.deepEqual(Object.keys(catalog).sort(),['entries','note','schemaVersion','sources','status']);
 assert.deepEqual({schemaVersion:catalog.schemaVersion,status:catalog.status,sources:catalog.sources,entries:catalog.entries},{schemaVersion:1,status:'OMITTED_ENGINE_ONLY',sources:{},entries:{}});
 assert.equal(readSmallJson(archive,'MotionGraphic-Studio/ENGINE-ONLY.json').visualBenchmarkStatus,'OMITTED_ENGINE_ONLY');
 assert.deepEqual(originalBenchmarkFiles(),privateSource,'engine export does not remove workspace files');
 assert.ok(paths.includes('MotionGraphic-Studio/src/Root.tsx'));
 assert.ok(paths.includes('MotionGraphic-Studio/library/catalog.json'));
 assert.ok(paths.includes('MotionGraphic-Studio/ENGINE-ONLY.json'));
 assert.ok(!paths.some(p=>p.startsWith('MotionGraphic-Studio/projects/')&&p.endsWith('motiongraphic-video.json')));
 assert.ok(paths.includes('MotionGraphic-Studio/docs/production/EDITABLE-CONTRACT.md'));
 assert.ok(paths.includes('MotionGraphic-Studio/docs/motion/MOTION-DIRECTION-RULES.md'));
 assert.ok(!paths.some(p=>/^MotionGraphic-Studio\/(?:skills|\.agents|\.claude)\//.test(p)));
 assert.ok(!paths.includes('MotionGraphic-Studio/tools/remotion-skills.mjs'));
 assert.ok(paths.includes('MotionGraphic-Studio/templates/sfx-library/catalog.json'));
 assert.ok(paths.includes('MotionGraphic-Studio/templates/sfx-library/audio/ui-click.wav'));
 assert.ok(paths.includes('MotionGraphic-Studio/tools/sfx-local.mjs'));
 assert.ok(paths.includes('MotionGraphic-Studio/CHATGPT-HISTORY.md'));
 for(const pack of ['dustyroom-cgs-hd','sadiquecat-foley-hd','unfa-pop-hd'])assert.ok(paths.includes('MotionGraphic-Studio/library/sfx/'+pack+'/catalog.json'),pack);
 assert.ok(paths.includes('MotionGraphic-Studio/library/fonts/official/font-lock.json'));
 assert.ok(!paths.some(p=>/^MotionGraphic-Studio\/library\/sfx\/(?:hunter4708-mouse|freesound-motion-hd|audition-preferences\.json)/.test(p)));
 assert.deepEqual(paths.filter(p=>/^MotionGraphic-Studio\/tests\/[^/]+\.test\.mjs$/.test(p)),['MotionGraphic-Studio/tests/engine-smoke.test.mjs']);
 assert.ok(!paths.some(p=>p.startsWith('MotionGraphic-Studio/projects/')&&p.endsWith('motiongraphic-video.json')));
 assert.ok(!paths.some(p=>p.includes('library/.studio-generated-state.json')||p.includes('library/backups/')));
}));
test('explicit backup mode includes all projects while excluding historical archives',()=>isolatedExport(dir=>{
 const {paths}=zip(dir,['--with-projects']);
 assert.deepEqual(paths.filter(p=>p.startsWith(benchmarkPrefix)&&!p.endsWith('/')).sort(),originalBenchmarkFiles(),'backup retains private reference evidence in its own scope');
 assert.ok(!paths.some(p=>/^MotionGraphic-Studio\/(?:skills|\.agents|\.claude)\//.test(p)));
 assert.ok(paths.includes('MotionGraphic-Studio/CHATGPT-HISTORY.md'));
 const expected=projectFolders(ROOT).filter(p=>fs.existsSync(p.manifest)).map(p=>'MotionGraphic-Studio/'+p.relative+'/motiongraphic-video.json').sort();
 const actual=paths.filter(p=>p.startsWith('MotionGraphic-Studio/projects/')&&p.endsWith('/motiongraphic-video.json')).sort();
 assert.deepEqual(actual,expected,'Backup must contain exactly the real project manifests');
 assert.ok(!paths.some(p=>p.startsWith('MotionGraphic-Studio/projects/test-studio-isolated/')),'Studio test fixture must not leak into Master ZIP');
 assert.ok(paths.includes('MotionGraphic-Studio/library/.studio-generated-state.json'));
 assert.ok(!paths.some(p=>p.includes('library/backups/')));
}));
test('Master Context selects the original visual reference assets and provenance',async()=>{
 const inventory=await masterAuditEntries(ROOT);
 const ctx=selectContextEntries(inventory.entries,null,{masterOnly:true});
 assert.deepEqual(ctx.entries.filter(r=>!r.isDirectory&&r.name.startsWith(benchmarkPrefix)).map(r=>r.name).sort(),originalBenchmarkFiles());
 const registry=ctx.entries.find(r=>r.name===benchmarkPrefix+'catalog.json');
 assert.deepEqual(fs.readFileSync(registry.absolute),fs.readFileSync(path.join(ROOT,'docs','visual','benchmarks','catalog.json')));
});
test('studio-direct-v4 starter passes static gate; flattened or unlabeled scene is refused',()=>isolatedExport(dir=>{
 const slug='v4-test-addon',base=path.join(dir,slug);
 fs.cpSync(path.join(ROOT,'templates/addon-starter'),base,{recursive:true});
 const mf=path.join(base,'motiongraphic-video.json');const manifest=JSON.parse(fs.readFileSync(mf,'utf8'));
 manifest.id='V4TestAddon';manifest.slug=slug;
 const assets=path.join(base,'src/components/SoundAssets.ts');fs.writeFileSync(assets,fs.readFileSync(assets,'utf8').replaceAll('videos/contoh-video-reels/','videos/'+slug+'/'));
 fs.writeFileSync(mf,JSON.stringify(manifest));
 let result=validateAddon(base,{root:ROOT,strict:true});
 assert.equal(result.ok,true,result.errors.join('\n'));
 const source=path.join(base,'src/scenes/Scene01.tsx');
 fs.writeFileSync(source,fs.readFileSync(source,'utf8').replace('name="S01 — Judul"',''));
 result=validateAddon(base,{root:ROOT,strict:true});
 assert.equal(result.ok,false);
 assert.ok(result.errors.some(e=>e.includes('tanpa nama')));
}));
