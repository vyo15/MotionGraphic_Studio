import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {acquireWavs,readAcquisition,pinnedWavUrl} from '../tools/sfx-acquire.mjs';
import {inspectWav,prepare,selectAsset} from '../tools/sfx-local.mjs';
import {localAsset} from '../tools/qa-sound-cues.mjs';
import {scoreMidi,writeScore} from '../tools/sound-score.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
function wav(){const b=Buffer.alloc(44+4800*2);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(48000,24);b.writeUInt32LE(96000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(9600,40);for(let i=0;i<4800;i++)b.writeInt16LE(Math.round(12000*Math.sin(i/10)*Math.exp(-i/1500)),44+i*2);return b;}
const b=wav(),url='https://raw.githubusercontent.com/example/audio/'+ 'a'.repeat(40)+'/paper.wav';
const item={id:'test-paper',downloadUrl:url,expectedSha256:hash(b),character:'recorded',tags:['foley','paper'],impactSample:1000,gainDb:-15,checkedDate:'2026-12-15',rightsEvidence:'TEST fixture only; not actual recording or license',source:{kind:'real-recording',title:'fixture',creator:'fixture',license:'CC0-1.0',sourceUrl:'https://example.org/item',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/'}};
const doc=a=>({schemaVersion:1,assets:[a]});
const req={id:'cue-paper',scene:'S01',action:'Paper',impactFrame:10,status:'ready',character:'recorded',role:'foley',tags:['foley','paper'],policy:'audition-v1',assetId:item.id,allowPendingReview:true,motionSound:{target:'paper',event:'contact',scale:'small',reason:'paper contact',required:true}};
const manifest={slug:'test-project',fps:30,durationInFrames:30,designContract:'compact-balanced-v1'};
const fixture=t=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mgs-sound-authoring-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;};
test('acquire pinned WAV → explicit draft prepare → project-local provenance checker; no automatic selection or overwrite',async t=>{
 const dir=fixture(t),out=path.join(dir,'acquired'),stage=path.join(dir,'staged');let calls=0;
 const fetcher=async(u,opts)=>{calls++;assert.equal(u,url);assert.equal(opts.redirect,'error');return new Response(b);};
 const r=await acquireWavs(doc(item),out,{inspectWav,fetcher});assert.equal(r.assets,1);assert.equal(calls,1);
 const a=readAcquisition(out,inspectWav,[]);assert.equal(a[0].hashStatus,'matched-pinned-sha256');assert.equal(a[0].reviewStatus,'pending-listening');
 assert.throws(()=>selectAsset(a,{...req,assetId:undefined,allowPendingReview:false}),/Tidak ada/);
 assert.throws(()=>selectAsset(a,{...req,allowPendingReview:false}),/Tidak ada/);
 prepare(manifest,{schemaVersion:1,cues:[req]},stage,a);
 const c=JSON.parse(fs.readFileSync(path.join(stage,'production/sound-cues.json'))).cues[0];assert.equal(c.assetSha256,hash(b));assert.equal(c.startFrame,9);assert.equal(localAsset(stage,c,[]).id,item.id);assert.equal(hash(fs.readFileSync(path.join(stage,c.source.originalFile))),hash(b));
 await assert.rejects(acquireWavs(doc(item),out,{inspectWav,fetcher}),/EEXIST/);assert.equal(calls,1);
 assert.throws(()=>readAcquisition(out,inspectWav,[{id:'other',sha256:hash(b)}]),/catalog/);
 fs.writeFileSync(path.join(out,'production/sfx-originals/test-paper.wav'),'tampered');assert.throws(()=>readAcquisition(out,inspectWav,[]),/mismatch/);
});
test('reject unsafe URLs, unknown rights, false physical class and wrong bytes; rollback staging',async t=>{
 const dir=fixture(t);let calls=0;const fetcher=async()=>{calls++;return new Response(b);};
 for(const u of ['http://raw.githubusercontent.com/a/b/'+ 'a'.repeat(40)+'/paper.wav','https://raw.githubusercontent.com/a/b/main/paper.wav','https://example.com/paper.wav',url+'?token=secret',url.replace('paper.wav','%2fpaper.wav')])assert.throws(()=>pinnedWavUrl(u));
 for(const a of [{...item,source:{...item.source,license:'CC-BY-NC'}},{...item,source:{...item.source,kind:'licensed-other'}},{...item,character:'synthetic',tags:['mouse','single-click']}])await assert.rejects(acquireWavs(doc(a),path.join(dir,'bad'),{inspectWav,fetcher}));assert.equal(calls,0);
 const bad=path.join(dir,'bad');await assert.rejects(acquireWavs(doc({...item,expectedSha256:'0'.repeat(64)}),bad,{inspectWav,fetcher}),/SHA mismatch/);assert.ok(!fs.existsSync(bad));
 await assert.rejects(acquireWavs(doc(item),bad,{inspectWav,fetcher:async()=>new Response('login',{status:403})}),/unavailable/);assert.ok(!fs.existsSync(bad));
 await assert.rejects(acquireWavs(doc(item),bad,{inspectWav,fetcher:async()=>new Response('not audio')}),/WAV/);assert.ok(!fs.existsSync(bad));
 const observed=path.join(dir,'observed');await acquireWavs(doc({...item,expectedSha256:undefined}),observed,{inspectWav,fetcher});assert.equal(readAcquisition(observed,inspectWav,[])[0].hashStatus,'observed-sha256-only');
});
test('original score MIDI is deterministic and retains duration, notes, velocity, pedal and provenance without claiming audio',t=>{
 const spec={schemaVersion:1,durationMs:5000,tracks:[{channel:0,program:0,notes:[{startMs:130,durationMs:870,pitch:60,velocity:70},{startMs:1000,durationMs:490,pitch:60,velocity:52}],sustain:[{atMs:200,down:true},{atMs:1900,down:false}]}]};
 const midi=scoreMidi(spec);assert.deepEqual(midi,scoreMidi(spec));assert.equal(midi.toString('ascii',0,4),'MThd');assert.equal(midi.readUInt16BE(12),1000);assert.equal(midi.readUInt32BE(18),midi.length-22);assert.ok(midi.includes(Buffer.from([144,60,70])));assert.ok(midi.includes(Buffer.from([176,64,127])));
 assert.throws(()=>scoreMidi({...spec,tracks:[{...spec.tracks[0],sustain:[{atMs:200,down:true}]}]}),/release/);
 assert.throws(()=>scoreMidi({...spec,tracks:[{...spec.tracks[0],notes:[...spec.tracks[0].notes,{startMs:500,durationMs:100,pitch:60,velocity:60}]}]}),/Overlapping/);
 const dir=fixture(t),f=path.join(dir,'source.json'),out=path.join(dir,'score');fs.writeFileSync(f,JSON.stringify(spec));const r=writeScore(f,out);assert.equal(r.status,'DRAFT-MIDI-ONLY');assert.equal(r.midiSha256,hash(fs.readFileSync(path.join(out,'score.mid'))));assert.throws(()=>writeScore(f,out),/EEXIST/);
});
