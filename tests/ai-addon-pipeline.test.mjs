import {copyFixtureTools} from './fixture-tools.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {validateAddon} from '../tools/validate-addon.mjs';
import {applyPatch} from '../tools/apply-addon-patch.mjs';
import {inspectZip} from '../tools/zip-preflight.mjs';
import {createZip,collectEntries} from '../tools/zip-core.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const tmp=fn=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-ai-'));const clean=()=>fs.rmSync(dir,{recursive:true,force:true});try{const r=fn(dir);if(r?.then)return r.finally(clean);clean();return r}catch(e){clean();throw e}};
const create=(root,slug='tes-addon')=>{
 const dir=path.join(root,'projects',slug);fs.mkdirSync(path.join(dir,'src/config'),{recursive:true});
 fs.mkdirSync(path.join(root,'library'),{recursive:true});
 const m={contractVersion:'1.0.0',id:'TesAddon',slug,title:'Test Addon',entry:'src/Video.tsx',exportName:'Video',width:1080,height:1920,fps:30,durationInFrames:90,defaultProps:{}};
 fs.writeFileSync(path.join(dir,'motiongraphic-video.json'),JSON.stringify(m));
 fs.writeFileSync(path.join(dir,'src/Video.tsx'),"export const Video=()=>null;\n");
 fs.writeFileSync(path.join(root,'package.json'),JSON.stringify({dependencies:{react:'19.0.0',remotion:'4.0.538'}}));
 return dir;
};
test('shared validator accepts minimal legacy addon and rejects unsafe paths or unresolved imports',()=>tmp(root=>{
 const dir=create(root);
 assert.equal(validateAddon(dir,{root}).ok,true);
 fs.writeFileSync(path.join(dir,'src/Video.tsx'),"import X from './missing'; export const Video=()=>null;");
 assert.match(validateAddon(dir,{root}).errors.join('; '),/Import relatif tidak ditemukan/);
 fs.writeFileSync(path.join(dir,'src/Video.tsx'),"import X from '../../private'; export const Video=()=>null;");
 assert.match(validateAddon(dir,{root}).errors.join('; '),/melintasi batas add-on/);
}));
test('patch modifies only matching checksum, preserves unrelated project and refuses conflicts',()=>tmp(root=>{
 const dir=create(root),other=create(root,'other-addon');
 const otherBefore=sha(path.join(other,'src/Video.tsx'));
 const source=path.join(dir,'src/Video.tsx'),oldHash=sha(source);
 const patch=path.join(root,'revision'),payload=path.join(patch,'files/src/Video.tsx');
 fs.mkdirSync(path.dirname(payload),{recursive:true});fs.writeFileSync(payload,'export const Video=()=>42;\n');
 fs.writeFileSync(path.join(patch,'addon-patch.json'),JSON.stringify({schemaVersion:1,id:'TesAddon',slug:'tes-addon',files:[{path:'src/Video.tsx',operation:'write',expectedSha256:oldHash,sha256:sha(payload),source:'files/src/Video.tsx'}]}));
 const preview=applyPatch(patch,{root,dryRun:true});assert.equal(preview.applied,false);assert.equal(sha(source),oldHash);
 const done=applyPatch(patch,{root});assert.equal(done.applied,true);assert.equal(fs.readFileSync(source,'utf8'),'export const Video=()=>42;\n');
 assert.equal(sha(path.join(other,'src/Video.tsx')),otherBefore);
 assert.throws(()=>applyPatch(patch,{root}),/KONFLIK/);
}));
test('patch attempts to escape folder and mismatched id cannot mutate files',()=>tmp(root=>{
 create(root);const patch=path.join(root,'revision');fs.mkdirSync(patch);
 const p=path.join(patch,'addon-patch.json');
 fs.writeFileSync(p,JSON.stringify({schemaVersion:1,id:'TesAddon',slug:'tes-addon',files:[{path:'../outside',operation:'delete',expectedSha256:null}]}));
 assert.throws(()=>applyPatch(patch,{root}),/Path patch tidak aman/);
 fs.writeFileSync(p,JSON.stringify({schemaVersion:1,id:'DifferentId',slug:'tes-addon',files:[{path:'src/Video.tsx',operation:'delete',expectedSha256:'x'}]}));
 assert.throws(()=>applyPatch(patch,{root}),/ID project berubah/);
}));
test('ZIP preflight catches untrusted invalid archive',()=>tmp(root=>{
 const f=path.join(root,'corrupt.zip');fs.writeFileSync(f,'no zip');
 assert.throws(()=>inspectZip(f),/ZIP/);
}));
test('scaffold creates separate validated add-on without editing projects',()=>tmp(root=>{
 for(const dir of ['tools','templates','exports','projects','library'])fs.mkdirSync(path.join(root,dir),{recursive:true});
 fs.cpSync(path.join(ROOT,'templates/addon-starter'),path.join(root,'templates/addon-starter'),{recursive:true});
 fs.cpSync(path.join(ROOT,'templates/sound-cue-track'),path.join(root,'templates/sound-cue-track'),{recursive:true});
 fs.cpSync(path.join(ROOT,'templates/titipkan-kisah'),path.join(root,'templates/titipkan-kisah'),{recursive:true});
 fs.cpSync(path.join(ROOT,'templates/caption-review'),path.join(root,'templates/caption-review'),{recursive:true});
 copyFixtureTools(ROOT,root);
 fs.writeFileSync(path.join(root,'package.json'),JSON.stringify({dependencies:{react:'19.0.0',remotion:'4.0.538'}}));
 fs.cpSync(path.join(ROOT,'templates/production-toolkit'),path.join(root,'templates/production-toolkit'),{recursive:true});
 const moduleRoot=path.dirname(path.dirname(createRequire(import.meta.url).resolve('typescript/package.json')));
 const r=spawnSync(process.execPath,[path.join(root,'tools/scaffold-addon.mjs'),'tes-video','TesVideo','Tutorial','Test'],{cwd:root,encoding:'utf8',env:{...process.env,NODE_PATH:[moduleRoot,process.env.NODE_PATH].filter(Boolean).join(path.delimiter)}});
 assert.equal(r.status,0,r.stderr);
 assert.equal(fs.readdirSync(path.join(root,'projects')).length,0);
 assert.equal(validateAddon(path.join(root,'exports/file-change-only/tes-video/projects/minimal-editorial/tes-video'),{root,strict:true}).ok,true);
 assert.equal(JSON.parse(fs.readFileSync(path.join(root,'exports/file-change-only/tes-video/projects/minimal-editorial/tes-video/motiongraphic-video.json'),'utf8')).captionContract,undefined);
 const explicit=spawnSync(process.execPath,[path.join(root,'tools/scaffold-addon.mjs'),'tes-caption','TesCaption','Caption','--word-caption'],{cwd:root,encoding:'utf8',env:{...process.env,NODE_PATH:[moduleRoot,process.env.NODE_PATH].filter(Boolean).join(path.delimiter)}});
 assert.equal(explicit.status,0,explicit.stderr);
 assert.equal(JSON.parse(fs.readFileSync(path.join(root,'exports/file-change-only/tes-caption/projects/minimal-editorial/tes-caption/motiongraphic-video.json'),'utf8')).captionContract,'word-caption-v1');
 const phrase=spawnSync(process.execPath,[path.join(root,'tools/scaffold-addon.mjs'),'tes-phrase','TesPhrase','Cinematic','--cinematic-preview'],{cwd:root,encoding:'utf8',env:{...process.env,NODE_PATH:[moduleRoot,process.env.NODE_PATH].filter(Boolean).join(path.delimiter)}});
 assert.equal(phrase.status,0,phrase.stderr);assert.equal(JSON.parse(fs.readFileSync(path.join(root,'exports/file-change-only/tes-phrase/projects/minimal-editorial/tes-phrase/motiongraphic-video.json'),'utf8')).captionContract,'cinematic-phrase-preview-v2');
 const run=(...args)=>spawnSync(process.execPath,[path.join(root,'tools/scaffold-addon.mjs'),...args],{cwd:root,encoding:'utf8',env:{...process.env,NODE_PATH:[moduleRoot,process.env.NODE_PATH].filter(Boolean).join(path.delimiter)}});
 const manifestFor=slug=>JSON.parse(fs.readFileSync(path.join(root,'exports/file-change-only',slug,'projects',slug.startsWith('story-')?'titipkan-kisah':slug.startsWith('tech-')?'project-v':'minimal-editorial',slug,'motiongraphic-video.json'),'utf8'));
 assert.equal(manifestFor('tes-video').channelProfile,undefined);
 for(const [slug,id,channel,captionFlag,expected] of [['story-neutral','StoryNeutral','titipkan-kisah',null,undefined],['tech-neutral','TechNeutral','teknologi',null,undefined],['story-word','StoryWord','titipkan-kisah','--word-caption','word-caption-v1'],['tech-phrase','TechPhrase','teknologi','--cinematic-preview','cinematic-phrase-preview-v2']]){
  const result=run(slug,id,'Test title','--channel='+channel,...(captionFlag?[captionFlag]:[]));assert.equal(result.status,0,result.stderr);const m=manifestFor(slug);assert.equal(m.channelProfile,channel);assert.equal(m.title,'Test title');assert.equal(m.defaultProps.conceptPreview,slug==='story-neutral'?false:undefined);assert.equal(m.captionContract,expected);assert.equal(m.defaultProps.showFinalCaptions,false);assert.equal(m.productionStage,'draft');
 }
 for(const slug of ['tes-video','story-neutral','story-word','tech-neutral','tech-phrase']){
  const dir=path.join(root,'exports/file-change-only',slug,'projects',slug.startsWith('story-')?'titipkan-kisah':slug.startsWith('tech-')?'project-v':'minimal-editorial',slug);
  const m=manifestFor(slug),story=slug.startsWith('story-');
  const cues=JSON.parse(fs.readFileSync(path.join(dir,'production/sound-cues.json'),'utf8')).cues;
  const matches=cues.filter(c=>c.id==='titipkan-kisah-d2');
  assert.equal(matches.length,story?1:0);
  assert.equal(fs.existsSync(path.join(dir,'src/scenes/TitipkanKisahOutro.tsx')),story);
  assert.equal(fs.existsSync(path.join(dir,'public/audio/sfx/titipkan-kisah-d2.wav')),story);
  if(!story)continue;
  const cue=matches[0],last=m.segments.at(-1);
  assert.equal(last.durationInFrames,75);
  assert.equal(cue.startFrame,last.startFrame);
  assert.equal(cue.endFrame,m.durationInFrames-1);
  assert.equal(cue.impactFrame,last.startFrame+8);
  assert.equal(cue.gainDb,0);
  for(const f of ['Video','SegmentVideo']){
   const src=fs.readFileSync(path.join(dir,'src',f+'.tsx'),'utf8');
   assert.equal(src.match(/<TitipkanKisahOutro\s*\/>/g)?.length,1);
   assert.equal(src.match(/<SoundCueTrack /g)?.length,1);
  }
  const wav=path.join(dir,'public',cue.file);
  const bytes=fs.readFileSync(wav);
  assert.deepEqual(bytes,fs.readFileSync(path.join(root,'templates/titipkan-kisah/titipkan-kisah-d2.wav')));
  bytes[bytes.length-1]^=1;
  fs.writeFileSync(wav,bytes);
  assert.match(validateAddon(dir,{root,strict:true}).errors.join(' '),/D2 mismatch/);
 }
 for(const options of [['--channel=other'],['--channel='],['--channel=teknologi','--channel=titipkan-kisah'],['--channel','teknologi']]){const result=run('bad-channel','BadChannel','Title',...options);assert.notEqual(result.status,0);assert.equal(fs.existsSync(path.join(root,'exports/file-change-only/bad-channel')),false);}
 const conflict=spawnSync(process.execPath,[path.join(root,'tools/scaffold-addon.mjs'),'tes-conflict','TesConflict','Conflict','--word-caption','--cinematic-preview'],{cwd:root,encoding:'utf8',env:{...process.env,NODE_PATH:[moduleRoot,process.env.NODE_PATH].filter(Boolean).join(path.delimiter)}});assert.notEqual(conflict.status,0);assert.match(conflict.stderr,/Choose one caption opt-in/);
}));

test('revision patch can be loaded directly from a ZIP file',()=>tmp(async root=>{
 const project=create(root),existing=path.join(project,'src/Video.tsx'),oldHash=sha(existing);
 const dir=path.join(root,'patch/revision'),source=path.join(dir,'files/src/Video.tsx');
 fs.mkdirSync(path.dirname(source),{recursive:true});fs.writeFileSync(source,'export const Video=()=>"ZIP Patch";');
 fs.writeFileSync(path.join(dir,'addon-patch.json'),JSON.stringify({schemaVersion:1,id:'TesAddon',slug:'tes-addon',files:[{path:'src/Video.tsx',operation:'write',expectedSha256:oldHash,sha256:sha(source),source:'files/src/Video.tsx'}]}));
 const zip=path.join(root,'patch.zip'),entries=await collectEntries([{absolute:dir,name:'revision'}]);
 await createZip(entries,zip);
 assert.equal(applyPatch(zip,{root,dryRun:true}).applied,false);
 assert.equal(applyPatch(zip,{root}).applied,true);
 assert.match(fs.readFileSync(existing,'utf8'),/ZIP Patch/);
}));
