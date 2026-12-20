import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
import {loadLibrary,selectAsset,prepare} from '../tools/sfx-local.mjs';
import {POLICY,external,validatePreferences,soundApprovalRows,cueApprovalFingerprint,suggestedMotionGain} from '../tools/sfx-audition-policy.mjs';
import {sceneReview,libraryReview,validateSelection,writeReview,projectFingerprint} from '../tools/sound-review.mjs';
import {checkSoundCues} from '../tools/qa-sound-cues.mjs';
const assets=loadLibrary(undefined,{contextAudition:true}),a=assets.find(x=>x.id==='mouse-click-01'),b=assets.find(x=>x.id==='mouse-click-02');
const m={slug:'test-audition',id:'TestAudition',fps:30,durationInFrames:60,designContract:'compact-balanced-v1',entry:'src/Video.tsx',soundImplementationContract:'cue-track-v1',defaultProps:{showSfx:true,sfxGain:1},segments:[{id:'TestAuditionS01',startFrame:0,durationInFrames:60}]};
const req={policy:POLICY,character:'recorded',role:'single-click',tags:['mouse','single-click'],fps:30};
const q={schemaVersion:1,cues:[{id:'click',scene:'S01',action:'Mouse click',impactFrame:24,status:'ready',...req}]};
const tmp=fn=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'sound-audition-'));try{return fn(d)}finally{fs.rmSync(d,{recursive:true,force:true});}};
function fixture(d){const p=path.join(d,'staging');prepare(m,q,p,assets);fs.writeFileSync(path.join(p,'motiongraphic-video.json'),JSON.stringify(m));fs.writeFileSync(path.join(p,'production/SOUND-PLAN.md'),'fixture');fs.copyFileSync(new URL('../templates/sound-cue-track/SoundCueTrack.tsx',import.meta.url),path.join(p,'src/components/SoundCueTrack.tsx'));const imp="import {SoundCueTrack} from './components/SoundCueTrack';\n";fs.writeFileSync(path.join(p,'src/Video.tsx'),imp+'<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/>');fs.writeFileSync(path.join(p,'src/SegmentVideo.tsx'),imp+'<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/>');return p;}
const has=!!a&&!!b;
test('new auto selection never falls back to template; approved functions outrank legacy',()=>{assert.throws(()=>selectAsset(assets,{policy:POLICY,role:'confirm',character:'either',tags:['feedback','confirm']}),/Tidak ada/);if(!has)return;assert.equal(selectAsset([a,b],req).id,a.id);const preferred={...b,auditionPreferences:[{role:'single-click',preference:'preferred',intensity:'normal'}]};assert.equal(selectAsset([a,preferred],req).id,b.id);assert.equal(selectAsset([a,{...preferred,auditionPreferences:[{role:'single-click',preference:'dont-use',intensity:'normal'}]}],req).id,a.id);assert.throws(()=>selectAsset([a,b],{...req,maxDurationFrames:1}),/Tidak ada/);});
test('unreviewed candidates do not auto select; explicit reviewed roles can rank',()=>{const candidate=assets.find(a=>a.id==='dustyroom-cgs-18');if(!candidate)return;const r={policy:POLICY,role:'confirm',character:'either',tags:['feedback','confirm']};assert.throws(()=>selectAsset([candidate],r),/Tidak ada/);const p={assetId:candidate.id,sha256:candidate.sha256,role:'confirm',preference:'preferred',intensity:'subtle'};assert.doesNotThrow(()=>validatePreferences({schemaVersion:1,entries:[p]},assets));assert.equal(selectAsset([{...candidate,auditionPreferences:[p]}],r).id,candidate.id);assert.throws(()=>validatePreferences({schemaVersion:1,entries:[{...p,role:'single-click'}]},assets),/Mouse role/);});
test('modern no-fit cue becomes reasoned omit without writing fake sound',()=>tmp(d=>{const out=path.join(d,'staging');prepare(m,{schemaVersion:1,cues:[{...q.cues[0],role:'right-click',tags:['mouse','right-click']}]},out,assets);const doc=JSON.parse(fs.readFileSync(path.join(out,'production/sound-cues.json')));assert.equal(doc.cues[0].status,'omit');assert.equal(fs.readdirSync(path.join(out,'public/audio/sfx')).length,0);}));
test('portable scene review preserves exact bytes, applies only checked cue, rejects stale and tampered IDs',()=>{if(!has)return;tmp(d=>{const p=fixture(d);assert.equal(checkSoundCues(p,{strict:true}).ok,true);const hash=projectFingerprint(p);const bundle=sceneReview(p,m.segments[0].id,assets);const c=bundle.model.cues[0];assert.ok(c.options.some(o=>o.id===b.id));const chosen=c.options.find(o=>o.id===b.id);const selection={schemaVersion:1,context:bundle.model.context,choices:[{cueId:'click',assetId:b.id,sha256:b.sha256,gainDb:-8,approved:false}],preferences:[]};assert.equal(validateSelection(selection,{dir:p,assets}).proposals.length,0);selection.choices[0].approved=true;selection.preferences.push({assetId:b.id,sha256:b.sha256,role:'single-click',preference:'preferred',intensity:'normal'});const r=validateSelection(selection,{dir:p,assets});assert.equal(r.proposals[0].startFrame,chosen.startFrame);assert.equal(r.proposals[0].source.originalSha256,b.sha256);assert.equal(r.proposals[0].mouseAction,'single-click');assert.ok(r.preferences.entries.some(x=>x.assetId===b.id));assert.equal(projectFingerprint(p),hash);selection.choices[0].sha256='0'.repeat(64);assert.throws(()=>validateSelection(selection,{dir:p,assets}),/Unknown candidate/);selection.choices[0].sha256=b.sha256;const html=path.join(d,'review.html');const library=libraryReview(assets);writeReview(library,html);assert.ok(fs.readFileSync(html,'utf8').includes(fs.readFileSync(b.full).toString('base64')));assert.throws(()=>writeReview(library,html),/exists/);fs.appendFileSync(path.join(p,'src/Video.tsx'),'\n// local edit');assert.throws(()=>validateSelection(selection,{dir:p,assets}),/STALE/);});});
test('audition duration QA detects truncation, library excludes synthetic and preferences require exact SHA',()=>{if(!has)return;tmp(d=>{const p=fixture(d);const f=path.join(p,'production/sound-cues.json'),doc=JSON.parse(fs.readFileSync(f));doc.cues[0].endFrame++;fs.writeFileSync(f,JSON.stringify(doc));assert.match(checkSoundCues(p,{strict:true}).issues.join(' '),/duration mismatch/);const bundle=libraryReview(assets);assert.equal(bundle.model.assets.length,assets.filter(external).length);assert.ok(bundle.model.assets.every(x=>x.external));const s={schemaVersion:1,context:bundle.model.context,choices:[],preferences:[{assetId:a.id,sha256:'0'.repeat(64),role:'single-click',preference:'preferred',intensity:'normal'}]};assert.throws(()=>validateSelection(s,{assets}),/missing\/changed/);});});

test('sound ACC fingerprint stays separate and becomes stale on gain drift',()=>{if(!has)return;tmp(d=>{const p=fixture(d),f=path.join(p,'production/sound-cues.json'),doc=JSON.parse(fs.readFileSync(f));const cue=doc.cues[0];const state={soundApprovals:{[cue.id]:{status:'approved',fingerprint:cueApprovalFingerprint(cue,cue.assetSha256)}}};assert.equal(soundApprovalRows(p,state)[0].status,'ACC SOUND');doc.cues[0].gainDb-=1;fs.writeFileSync(f,JSON.stringify(doc));assert.equal(soundApprovalRows(p,state)[0].status,'STALE / REVIEW');assert.equal(soundApprovalRows(p,{}),null);});});

test('demo-first template exposes motion, A/B, explicit approval and copy fallback',()=>{
 const html=fs.readFileSync(new URL('../templates/sound-review/player.html',import.meta.url),'utf8');
 for(const token of ['id="video"','id="progress"','Play motion + SFX','id="pause"','id="stop"','data-cue-index','A (awal)','B (pilihan)','ACC sound cue ini','id="result"','readonly','stopMotion','navigator.clipboard.writeText','$(\'result\').select()'])assert.ok(html.includes(token),token);
 assert.equal((html.match(/\/\*__REVIEW_DATA__\*\//g)||[]).length,1);
 assert.doesNotThrow(()=>new Function(html.split('<script>')[1].split('</script>')[0].replace('/*__REVIEW_DATA__*/','{}')));
});

test('motionSound gain respects visual weight, measured signal proxy and explicit override',()=>tmp(d=>{
 const h={target:'panel',event:'reveal',scale:'small',required:true,reason:'light panel'};
 const a0={gainDb:-16,shortRmsDb:-12};
 assert.equal(suggestedMotionGain(a0,h,'subtle'),-20);
 assert.equal(suggestedMotionGain(a0,{...h,scale:'large'},'strong'),-11);
 assert.equal(suggestedMotionGain({...a0,shortRmsDb:-30},h),-14);
 const asset=assets.find(a=>a.id==='pop-cartoon-clean-01');if(!asset)return;
 const out=path.join(d,'staging');
 const q={schemaVersion:1,cues:[{id:'pop',scene:'S01',action:'panel reveals',impactFrame:20,status:'ready',role:'reveal',character:'recorded',assetId:asset.id,motionSound:h,gainDb:-23}]};
 prepare(m,q,out,assets);
 const c=JSON.parse(fs.readFileSync(path.join(out,'production/sound-cues.json'))).cues[0];
 assert.equal(c.gainDb,-23);assert.deepEqual(c.motionSound,h);
}));
test('motionSound breaks compatible selection ties without overriding preferred or physical role',()=>{
 if(!has)return;
 const motionSound={target:'button',event:'contact',scale:'small',required:true,reason:'physical click'};
 const r={...req,motionSound,usage:new Map([[a.id,2]])};
 assert.equal(selectAsset([a,b],r).id,b.id);
 const preferred={...a,auditionPreferences:[{role:'single-click',preference:'preferred',intensity:'normal'}]};
 assert.equal(selectAsset([preferred,b],r).id,a.id);
});
test('required motion sound cannot silently omit when no compatible legal asset exists',()=>tmp(d=>{
 const h={target:'mouse',event:'contact',scale:'small',required:true,reason:'right click'};
 const out=path.join(d,'staging');
 const r={...q.cues[0],role:'right-click',tags:['mouse','right-click'],motionSound:h};
 assert.throws(()=>prepare(m,{schemaVersion:1,cues:[r]},out,assets),/Required motion sound/);
 assert.equal(fs.existsSync(out),false);
 assert.throws(()=>prepare(m,{schemaVersion:1,cues:[{...r,status:'omit',reason:'missing'}]},out,assets),/Required motion sound/);
 prepare(m,{schemaVersion:1,cues:[{...r,motionSound:{...h,required:false}}]},out,assets);
 const c=JSON.parse(fs.readFileSync(path.join(out,'production/sound-cues.json'))).cues[0];assert.equal(c.assetGap,true);
}));

test('HTML scheduler queues adaptive taps at exact frames, seeks past elapsed taps, and retains one-shot behavior',async()=>{
 const vm=await import('node:vm');const html=fs.readFileSync(new URL('../templates/sound-review/player.html',import.meta.url),'utf8');
 const code=html.slice(html.indexOf('function schedule()'),html.indexOf('async function prepare()'));const scheduled=[];
 const opts=[{id:'typing',startFrame:100,endFrame:120,playDuration:0.02,events:[{frame:100,gainOffsetDb:-1},{frame:103,gainOffsetDb:0},{frame:106,gainOffsetDb:-2}]},{id:'one',startFrame:104,endFrame:109,playDuration:.2}];
 const ctx={DATA:{context:{segmentStart:100,fps:30},cues:[{},{}]},choices:[{gainDb:-23},{gainDb:-15}],v:{paused:false,seeking:false,readyState:4,currentTime:.105},ready:true,playing:[],clock:null,timer:null,stopSources(){},stopSolo(){},audio:()=>({currentTime:10}),getOption:(_c,s)=>opts[s.gainDb===-23?0:1],buffers:new Map([['typing',{decoded:{duration:.02}}],['one',{decoded:{duration:.2}}]]),connect:(_b,g)=>({start:(...a)=>scheduled.push({gain:g,args:a})}),setInterval:()=>1};
 vm.runInNewContext(code+'\nschedule();',ctx);assert.equal(scheduled.length,3);assert.equal(scheduled[0].gain,-23);assert.ok(Math.abs(scheduled[0].args[0]-10.025)<1e-9);assert.ok(Math.abs(scheduled[0].args[1]-.005)<1e-9);assert.equal(scheduled[1].gain,-25);assert.ok(Math.abs(scheduled[1].args[0]-(10.025+.2-.105))<1e-9);assert.equal(scheduled[2].gain,-15);assert.ok(Math.abs(scheduled[2].args[0]-(10.025+4/30-.105))<1e-9);
});
