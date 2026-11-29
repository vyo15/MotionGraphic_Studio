import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {checkSoundCues} from '../tools/qa-sound-cues.mjs';
import {stripTypeScriptTypes} from 'node:module';
const {typingFrames,visibleCount}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(fs.readFileSync(new URL('../templates/sound-cue-track/SoundTyping.ts',import.meta.url),'utf8'))).toString('base64'));
const project=path.resolve('projects/sharing-printer-lan');
const json=(dir,p)=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'));
const installed=fs.existsSync(project);
const doc=installed?json(project,'production/sound-cues.json'):null;
const manifest=installed?json(project,'motiongraphic-video.json'):null;
const rules=doc?.cues.filter(c=>c.typing)??[];
test('adaptive rate uses actual visible character frames; empty text stays silent',()=>{
 const r={prop:'x',mode:'rate',originFrame:606,localStart:84,localEnd:166,startSeconds:3.27,charsPerSecond:9};
 assert.equal(typingFrames(r,'control',30).length,7);assert.deepEqual(typingFrames(r,'',30),[]);
 assert.equal(typingFrames(r,'a',30)[0],708);assert.equal(typingFrames(r,'a'.repeat(100),30).length,20);
});
test('adaptive offsets only sound when visible text grows, not every offset',()=>{
 const r={prop:'x',mode:'offsets',originFrame:100,localStart:5,localEnd:15,offsets:[0,4,8]};
 assert.deepEqual(typingFrames(r,'x',30),[113]);assert.deepEqual(typingFrames(r,'abc',30),[105,109,113]);
 assert.deepEqual(typingFrames(r,'abcdefghijk',30),[105,109,113]);
});
test('adaptive round emits at most one tap per frame and follows final reveal',()=>{
 const r={prop:'x',mode:'round',originFrame:100,localStart:10,localEnd:20};
 assert.equal(visibleCount(r,'abcd',20,30),4);assert.equal(typingFrames(r,'abcd',30).length,4);
 assert.deepEqual(typingFrames(r,'',30),[]);assert.equal(typingFrames(r,'a'.repeat(100),30).length,10);
});
test('printer rules reproduce existing visual formulas and default/edited/empty Props; full vs segment timing', {skip:!installed},()=>{
 // Identify the action by its editable prop, not by mode: S03 and CTA both use round.
 assert.equal(rules.length,3);
 assert.deepEqual(rules.map(c=>c.typing.prop).sort(),['ctaComment','hostAddress','runCommand']);
 const t3=json(project,'src/config/scene03-timing.json').actions;
 const t5=json(project,'src/config/scene05-timing.json'),t7=json(project,'src/config/scene07-timing.json');
 const byProp=Object.fromEntries(rules.map(c=>[c.typing.prop,c]));
 const r3=byProp.runCommand.typing,r5=byProp.hostAddress.typing,r7=byProp.ctaComment.typing;
 // Keep compatibility with the original rate-based S03 and the new direct-command S03.
 const direct=Number.isInteger(t3.typingStart)&&Number.isInteger(t3.typingEnd);
 if(direct){assert.equal(r3.mode,'round');assert.equal(r3.localStart,t3.typingStart);assert.equal(r3.localEnd,t3.typingEnd);}
 else{assert.equal(r3.mode,'rate');assert.equal(r3.startSeconds,3.27);assert.equal(r3.charsPerSecond,9);}
 assert.equal(r5.mode,'offsets');assert.equal(r5.localStart,t5.actions.type);assert.deepEqual(r5.offsets,t5.typingOffsets);
 assert.equal(r7.mode,'round');assert.equal(r7.localStart,t7.typeStart);assert.equal(r7.localEnd,t7.typeEnd);
 const segmentIds={runCommand:'S03',hostAddress:'S05',ctaComment:'S07'};
 for(const c of rules){const r=c.typing;
   const seg=manifest.segments.find(s=>s.id===manifest.id+'-'+segmentIds[r.prop]);assert.ok(seg,r.prop+': segment missing');
   assert.equal(r.originFrame,seg.startFrame);assert.equal(c.startFrame,seg.startFrame+r.localStart);assert.equal(c.endFrame,seg.startFrame+r.localEnd);
   assert.ok(r.localEnd<seg.durationInFrames);
   for(const text of [manifest.defaultProps[r.prop],'x','', '1234567890'.repeat(10)]){
     // Independent reference: reproduce the corresponding visual source expression.
     const count=f=>f<r.localStart?0:r.prop==='runCommand'?(direct?text.slice(0,Math.round(text.length*Math.min(1,Math.max(0,(f-t3.typingStart)/(t3.typingEnd-t3.typingStart))))).length:text.slice(0,Math.max(0,Math.floor((f/manifest.fps-3.27)*9))).length):r.prop==='hostAddress'?text.slice(0,Math.floor(text.length*t5.typingOffsets.filter(n=>f>=t5.actions.type+n).length/t5.typingOffsets.length)).length:text.slice(0,Math.round(text.length*Math.min(1,Math.max(0,(f-t7.typeStart)/(t7.typeEnd-t7.typeStart))))).length;
     const expected=[];for(let f=r.localStart;f<=r.localEnd;f++)if(count(f)>count(f-1))expected.push(f+seg.startFrame);
     const actual=typingFrames(r,text,manifest.fps);assert.deepEqual(actual,expected,r.prop+': visual reveal mismatch');
     assert.ok(actual.every(f=>f>=c.startFrame&&f<=c.endFrame));
     // Match the canonical track's full and segment frame offsets independently.
     const localActual=actual.map(f=>f-seg.startFrame),localExpected=[];
     for(let f=r.localStart;f<=r.localEnd;f++)if(count(f)>count(f-1))localExpected.push(f);
     assert.deepEqual(localActual,localExpected,r.prop+': segment reveal mismatch');
   }
 }
});
test('validator accepts opt-in variant and rejects invalid prop, mode, canonical source and long sample',{skip:!installed},()=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'sfx-adaptive-'));try{fs.cpSync(project,d,{recursive:true});assert.equal(checkSoundCues(d,{strict:true}).ok,true);
 const f=path.join(d,'production/sound-cues.json'),original=fs.readFileSync(f,'utf8');
 for(const mut of [c=>c.typing.prop='unknown',c=>c.typing.mode='bad',c=>c.typing.localEnd+=1,c=>c.file='audio/sfx/editorial-paper-hook.wav']){const x=JSON.parse(original);mut(x.cues.find(c=>c.typing));fs.writeFileSync(f,JSON.stringify(x));assert.equal(checkSoundCues(d,{strict:true}).ok,false);}
 fs.writeFileSync(f,original);fs.appendFileSync(path.join(d,'src/components/SoundTyping.ts'),'\n// modified');assert.equal(checkSoundCues(d,{strict:true}).ok,false);
 }finally{fs.rmSync(d,{recursive:true,force:true});}
});
