import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {ROOT,readCatalog} from '../tools/menu-helper.mjs';

// Mutating test fixtures must never appear in the live projects tree while
// another test is collecting a Master backup. Keep real catalog checks read-only.
const slug='test-studio-isolated';
const hasLegacy=fs.existsSync(path.join(ROOT,'projects/ip-address/motiongraphic-video.json')) && fs.existsSync(path.join(ROOT,'projects/windows-hacks-5-shortcut-lengkap/motiongraphic-video.json'));
const legacyTest=hasLegacy?test:test.skip;
let sandbox,temp,source,applyEdit,changeHistory,historyStatus,checkQuality;
const oldExport=process.env.MOTIONGRAPHIC_STUDIO_EXPORT_DIR;
before(async()=>{
 sandbox=fs.mkdtempSync(path.join(os.tmpdir(),'mg-studio-test-'));
 const fixtureRoot=path.join(sandbox,'Master');
 const copy=rel=>{const dest=path.join(fixtureRoot,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(ROOT,rel),dest);};
 for(const rel of ['tools/menu-helper.mjs','tools/project-paths.mjs','tools/studio-history.mjs','tools/export-paths.mjs','tools/studio-quality.mjs','tools/file-tree.mjs','tools/spatial-profiles.mjs','contracts/spatial-profiles.json'])copy(rel);
 // Use the installed host TypeScript package, not a download or Windows symlink.
 const tsRoot=path.dirname(createRequire(import.meta.url).resolve('typescript/package.json'));
 fs.cpSync(tsRoot,path.join(fixtureRoot,'node_modules','typescript'),{recursive:true});
 process.env.MOTIONGRAPHIC_STUDIO_EXPORT_DIR=path.join(sandbox,'Backups');
 ({applyEdit,changeHistory,historyStatus}=await import(pathToFileURL(path.join(fixtureRoot,'tools/studio-history.mjs')).href));
 ({checkQuality}=await import(pathToFileURL(path.join(fixtureRoot,'tools/studio-quality.mjs')).href));
 temp=path.join(fixtureRoot,'projects',slug);source=path.join(temp,'src','Video.tsx');
 fs.mkdirSync(path.dirname(source),{recursive:true});
 fs.writeFileSync(source,'initial');
 fs.writeFileSync(path.join(temp,'motiongraphic-video.json'),JSON.stringify({id:'TestStudioX',slug,title:'Test Studio',entry:'src/Video.tsx',exportName:'Video',width:1080,height:1920,fps:30,durationInFrames:90,defaultProps:{}},null,2));
});
after(()=>{
 if(oldExport===undefined)delete process.env.MOTIONGRAPHIC_STUDIO_EXPORT_DIR;else process.env.MOTIONGRAPHIC_STUDIO_EXPORT_DIR=oldExport;
 if(sandbox)fs.rmSync(sandbox,{recursive:true,force:true});
});

test('active catalog projects still exist, without requiring retired examples',()=>{
 const active=readCatalog().videos;
 for(const v of active){
  assert.ok(v.projectDir,'Missing projectDir for '+v.id);
  const mf=path.join(ROOT,v.projectDir,'motiongraphic-video.json');
  assert.ok(fs.existsSync(mf),'Active project is missing: '+v.slug);
  const source=JSON.parse(fs.readFileSync(mf,'utf8'));
  assert.equal(source.id,v.id);assert.equal(source.slug,v.slug);
 }
});

test('transaction history keeps all edit steps, undo, redo, and detects external modifications',()=>{
 applyEdit(slug,[{file:source,before:'initial',after:'first'}]);
 applyEdit(slug,[{file:source,before:'first',after:'second'}]);
 assert.equal(historyStatus(slug).undo,2);
 changeHistory(slug,'undo');assert.equal(fs.readFileSync(source,'utf8'),'first');
 changeHistory(slug,'undo');assert.equal(fs.readFileSync(source,'utf8'),'initial');
 changeHistory(slug,'redo');assert.equal(fs.readFileSync(source,'utf8'),'first');
 assert.equal(historyStatus(slug).redo,1);
 fs.writeFileSync(source,'external change');
 assert.throws(()=>changeHistory(slug,'undo'),/berubah dari editor lain/);
 assert.equal(fs.readFileSync(source,'utf8'),'external change');
});
test('QA detects injected overflow and overlap with timecode',()=>{
 fs.writeFileSync(source,`import React from 'react';import {Interactive} from 'remotion';export const Video=()=> <><Interactive.Div name="A" style={{position:'absolute',left:980,top:200,width:200,height:150}}>A</Interactive.Div><Interactive.Div name="B" style={{position:'absolute',left:990,top:210,width:220,height:170}}>B</Interactive.Div></>`);
 const qa=checkQuality(slug);
 assert.ok(qa.issues.some(x=>x.code==='offscreen'));
 assert.ok(qa.issues.some(x=>x.code==='overlap'));
 assert.deepEqual(qa.summary.framesToReview,[0,45,89]);
});
test('static literal safe-zone uses the declared profile and asymmetric scaled margins',()=>{
 const file=path.join(temp,'motiongraphic-video.json'),original=fs.readFileSync(file,'utf8');
 try{
  const m=JSON.parse(original);m.width=720;m.height=1280;m.designContract='compact-balanced-v1';fs.writeFileSync(file,JSON.stringify(m));
  fs.writeFileSync(source,`export const Video=()=> <><Interactive.Div name="HeadlineLeft" style={{left:70,top:200,width:100,height:80}}>A</Interactive.Div><Interactive.Div name="HeadlineRight" style={{left:520,top:200,width:100,height:80}}>B</Interactive.Div><Interactive.Div name="HeadlineInside" style={{left:100,top:200,width:100,height:80}}>C</Interactive.Div></>`);
  const qa=checkQuality(slug);assert.deepEqual(qa.issues.filter(x=>x.code==='safe-zone').map(x=>x.layer),['HeadlineLeft','HeadlineRight']);
  delete m.designContract;fs.writeFileSync(file,JSON.stringify(m));assert.equal(checkQuality(slug).issues.filter(x=>x.code==='safe-zone').length,0);
 }finally{fs.writeFileSync(file,original);}
});
legacyTest('output package has stable source audio references',()=>{
 for(const slug of ['ip-address','windows-hacks-5-shortcut-lengkap']){
  const m=JSON.parse(fs.readFileSync(path.join(ROOT,'projects',slug,'motiongraphic-video.json'),'utf8'));
  assert.ok(m.defaultProps.audioTimeline.length>=1);
  for(const track of m.defaultProps.audioTimeline){assert.equal(track.enabled,false);if(track.src)assert.ok(fs.existsSync(path.join(ROOT,'projects',slug,'public',track.src)));}
 }
});

test('critical audio findings count even if geometry fills the 120-row display',()=>{
 const file=path.join(temp,'motiongraphic-video.json'),original=fs.readFileSync(file,'utf8');
 try{
  const m=JSON.parse(original);m.defaultProps.audioTimeline=[{id:'missing',src:'not-present.wav',enabled:true,startFrame:0,durationFrames:30}];fs.writeFileSync(file,JSON.stringify(m));
  fs.writeFileSync(source,'export const Video=()=> <>'+Array.from({length:121},(_,i)=>`<Interactive.Div name="Layer${i}" style={{left:1200,top:${200+i*150},width:100,height:100}}/>`).join('')+'</>');
  const qa=checkQuality(slug);assert.equal(qa.issues.length,120);assert.equal(qa.issues.some(x=>x.level==='error'),false);assert.equal(qa.summary.errors,1);assert.ok(qa.summary.issues>=122);
 }finally{fs.writeFileSync(file,original);}
});
