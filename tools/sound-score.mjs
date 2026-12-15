#!/usr/bin/env node
/** Authoring helper: original, editable score → deterministic MIDI. No samples, network or runtime dependency. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const check=(v,m)=>{if(!v)throw Error(m)};
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const vlq=v=>{const a=[v&127];while((v>>>=7)>0)a.unshift((v&127)|128);return a;};
// One tick = one ms (1000 PPQ, 1 second per quarter); explicit expressive timing, not a BPM mandate.
export function scoreMidi(spec){
 check(spec?.schemaVersion===1&&int(spec.durationMs,1,600000)&&Array.isArray(spec.tracks)&&spec.tracks.length>0&&spec.tracks.length<=15,'Invalid score duration/tracks');
 const channels=new Set(),events=[{at:0,order:0,b:[255,81,3,15,66,64]}];
 for(const t of spec.tracks){
  check(int(t.channel,0,15)&&t.channel!==9&&!channels.has(t.channel)&&int(t.program,0,127)&&Array.isArray(t.notes)&&t.notes.length>0&&t.notes.length<=10000,'Invalid track');channels.add(t.channel);const c=t.channel;
  events.push({at:0,order:1,b:[192|c,t.program]});
  for(const [cc,v] of [[7,t.volume??100],[10,t.pan??64]]){check(int(v,0,127),'Invalid CC');events.push({at:0,order:2,b:[176|c,cc,v]});}
  const byNote=new Map();for(const n of t.notes){check(int(n.startMs,0,spec.durationMs-1)&&int(n.durationMs,1,spec.durationMs-n.startMs)&&int(n.pitch,0,127)&&int(n.velocity,1,127),'Invalid note');const end=n.startMs+n.durationMs,intervals=byNote.get(n.pitch)??[];intervals.push([n.startMs,end]);byNote.set(n.pitch,intervals);events.push({at:n.startMs,order:4,b:[144|c,n.pitch,n.velocity]},{at:end,order:3,b:[128|c,n.pitch,0]});}
  for(const spans of byNote.values()){spans.sort((a,b)=>a[0]-b[0]);for(let i=1;i<spans.length;i++)check(spans[i][0]>=spans[i-1][1],'Overlapping same pitch/channel');}
  const pedal=t.sustain??[];check(Array.isArray(pedal)&&pedal.length<=1000,'Invalid sustain');let last=-1,down=false;for(const p of pedal){check(int(p.atMs,0,spec.durationMs)&&p.atMs>last&&typeof p.down==='boolean'&&p.down!==down,'Invalid sustain event');last=p.atMs;down=p.down;events.push({at:p.atMs,order:2,b:[176|c,64,down?127:0]});}check(!down,'Sustain must release before ending');
 }
 events.push({at:spec.durationMs,order:9,b:[255,47,0]});events.sort((a,b)=>a.at-b.at||a.order-b.order);let prev=0;const parts=[];for(const e of events){parts.push(Buffer.from([...vlq(e.at-prev),...e.b]));prev=e.at;}const track=Buffer.concat(parts),header=Buffer.alloc(14),chunk=Buffer.alloc(8);header.write('MThd');header.writeUInt32BE(6,4);header.writeUInt16BE(0,8);header.writeUInt16BE(1,10);header.writeUInt16BE(1000,12);chunk.write('MTrk');chunk.writeUInt32BE(track.length,4);return Buffer.concat([header,chunk,track]);
}
export function writeScore(specFile,output){const out=path.resolve(output),parent=fs.realpathSync(path.dirname(out));check(![out,parent].some(p=>p.split(path.sep).some(s=>s.toLowerCase()==='projects')),'Use scratch outside projects');const source=fs.readFileSync(specFile),spec=JSON.parse(source),midi=scoreMidi(spec);fs.mkdirSync(out);try{fs.writeFileSync(path.join(out,'score.json'),source,{flag:'wx'});fs.writeFileSync(path.join(out,'score.mid'),midi,{flag:'wx'});const sha=b=>createHash('sha256').update(b).digest('hex');const receipt={schemaVersion:1,status:'DRAFT-MIDI-ONLY',sourceSha256:sha(source),midiSha256:sha(midi),durationMs:spec.durationMs,rights:'Author must verify original composition and rendering instrument rights',listeningQA:'not-tested'};fs.writeFileSync(path.join(out,'receipt.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});return receipt;}catch(e){fs.rmSync(out,{recursive:true,force:true});throw e;}}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{check(process.argv.length===4,'node tools/sound-score.mjs <original-score.json> <new-staging-folder>');console.log(JSON.stringify(writeScore(process.argv[2],process.argv[3]),null,2));}catch(e){console.error('[SCORE FAIL] '+e.message);process.exitCode=1;}}
