import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {MAIN_MENU,menuUI,cleanMenuText,handoffProjects,orderProjects,projectPresentation,chooseZipArgs,chooseEntry,localStateSummary,boardSnapshotSummary,lastHandoffSummary,selectVideo} from '../tools/menu-helper.mjs';
function fixture(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-cli-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));return root;}
function add(root,rel,data={}){const dir=path.join(root,rel),slug=path.basename(dir);fs.mkdirSync(path.join(dir,'production'),{recursive:true});const m={slug,id:'Video'+slug.replaceAll('-',''),title:slug,fps:30,durationInFrames:1975,...data};fs.writeFileSync(path.join(dir,'motiongraphic-video.json'),JSON.stringify(m));return dir;}
const noUI=()=>menuUI({print:()=>{},tty:false,columns:40,env:{}});
test('grouped numbering, ID, slug and New Project dispatch exactly the displayed identity',async t=>{
 const root=fixture(t);add(root,'projects/aaa-legacy',{title:'Titipkan Kisah (judul saja)'});add(root,'projects/realistic-ui/bbb-tutorial',{channelProfile:'teknologi'});add(root,'projects/immersive-pov-flat-vector/zzz-story',{channelProfile:'titipkan-kisah'});
 const projects=()=>handoffProjects(root);assert.deepEqual(orderProjects(projects()).map(v=>v.slug),['zzz-story','bbb-tutorial','aaa-legacy']);
 const run=async(...answers)=>{const output=[];const result=await chooseZipArgs({ask:async()=>answers.shift(),projects,ui:menuUI({print:l=>output.push(l),tty:false,columns:120,env:{}})});return {result,output:output.join('\n')};};
 const chosen=await run('bad','2','99','2');assert.deepEqual(chosen.result,['--context','zzz-story']);assert.match(chosen.output,/2\. zzz-story/);assert.match(chosen.output,/3\. bbb-tutorial/);assert.match(chosen.output,/4\. Titipkan Kisah/);assert.match(chosen.output,/Pilihan tidak dikenal/);
 assert.deepEqual((await run('2','Videoaaa-legacy'.replaceAll('-',''))).result,['--context','aaa-legacy']);assert.deepEqual((await run('2','bbb-tutorial')).result,['--context','bbb-tutorial']);assert.deepEqual((await run('2','1')).result,['--context','new']);assert.deepEqual((await run('1')).result,['--master-context']);assert.deepEqual((await run('3')).result,['--workspace-audit']);assert.equal((await run('2','0')).result,null);assert.equal((await run('')).result,null);
});
test('style/channel metadata is never inferred from a title or used to alter a manifest',t=>{
 const root=fixture(t);const legacy=add(root,'projects/story',{title:'Titipkan Kisah Style 03'}),nested=add(root,'projects/realistic-ui/demo',{creativeProfile:'minimal-editorial',channelProfile:'unknown'});const before=fs.readFileSync(path.join(nested,'motiongraphic-video.json'));
 const list=handoffProjects(root);assert.equal(projectPresentation(list.find(x=>x.slug==='story')).channel,'Legacy / belum diklasifikasikan');assert.equal(projectPresentation(list.find(x=>x.slug==='story')).style,'Style belum tercatat');assert.equal(projectPresentation(list.find(x=>x.slug==='demo')).style,'Konflik style/path');assert.deepEqual(fs.readFileSync(path.join(nested,'motiongraphic-video.json')),before);assert.equal(projectPresentation({projectDir:'projects/immersive-pov-flat-vector/story',durationInFrames:1975,fps:30}).duration,'1:05');
});
test('narrow terminal wraps and neutralizes untrusted control codes; plain text fallback',()=>{
 const output=[];const ui=menuUI({columns:32,tty:true,env:{NO_COLOR:''},print:l=>output.push(l)});ui.heading('MOTIONGRAPHIC STUDIO');ui.line('SAMPLE • Buka File & Aplikasi Otomatis Saat Login Windows '+ 'x'.repeat(80),{indent:4});ui.line('\x1b[31mBAD\x1b[0m\nINJECT\x07');assert.ok(output.every(l=>[...l].length<=32&&!l.includes('\x1b')&&!l.includes('\x07')));assert.match(output.join(' '),/BAD INJECT/);assert.equal(cleanMenuText('\u202eabc'),'abc');
 const colored=[];menuUI({tty:true,env:{},columns:80,print:l=>colored.push(l)}).line('heading',{tone:'heading'});assert.match(colored[0],/\x1b\[36m/);for(const [tty,env] of [[false,{}],[true,{TERM:'dumb'}],[true,{FORCE_COLOR:'0'}]])assert.equal(menuUI({tty,env,print:()=>{}}).color,false);
});
test('dashboard labels source claims and old board snapshots; no writes or automatic ACC',t=>{
 const root=fixture(t);const dir=add(root,'projects/demo');const stateFile=path.join(dir,'PRODUCTION-STATE.json');fs.writeFileSync(stateFile,JSON.stringify({projectId:'Videodemo',voiceOverStatus:'legacy-ACC-sync-review',fullVideoApproval:'final-acc'}));const before=fs.readFileSync(stateFile);const v=handoffProjects(root)[0];assert.deepEqual(localStateSummary(root,v),{recording:'legacy-ACC-sync-review',final:'final-acc'});assert.equal(boardSnapshotSummary(root,v),null);
 const boardFile=path.join(dir,'production/SCENE-VO-ACC-BOARD.md');const board='## PRODUCTION PROGRESS — VIEW TURUNAN, BUKAN QA/ACC BARU\n- Stage manifest: draft; visual ACC/LOCKED: 0/13 baris review.\n- Baris VO: 12; silent: 1.\n- Caption contract: LEGACY; Sound ACC: 0/21 cue.\n## DETAIL\n';fs.writeFileSync(boardFile,board);const snapshot=boardSnapshotSummary(root,v);assert.equal(snapshot.lines.length,3);assert.ok(snapshot.modifiedAt);assert.match(lastHandoffSummary(root),/tidak tersedia/);fs.writeFileSync(path.join(root,'CHATGPT-HANDOFF-REPORT.json'),JSON.stringify({status:'STATIC_HANDOFF_PASS',createdAt:'2026-12-16T00:00:00Z'}));assert.match(lastHandoffSummary(root),/bukan QA saat ini/);assert.deepEqual(fs.readFileSync(stateFile),before);assert.equal(fs.readFileSync(boardFile,'utf8'),board);
});
test('ambiguous IDs never select silently and script numeric selection retains original ordering',async()=>{
 const list=[{id:'Shared',slug:'one',title:'One'},{id:'Two',slug:'Shared',title:'Two'}];const answers=['Shared','2'];assert.equal(await chooseEntry(list,{ask:async()=>answers.shift(),ui:noUI()}),list[1]);assert.equal(await selectVideo(list,['1']),list[0]);assert.equal(MAIN_MENU.flatMap(g=>g[1]).length,9);
});
