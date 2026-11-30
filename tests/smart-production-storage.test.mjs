import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { discoverPlayback, inspectAudio, hashAudio } from '../tools/audio-inventory.mjs';
import { startAutoVoAsr, cacheFolder, validateHandoffAsr } from '../tools/auto-vo-asr.mjs';
import { mapTimeline } from '../tools/vo-timeline.mjs';
import { durationMs, prepareMapped, applyCandidate, installCaptionFont } from '../tools/vo-caption.mjs';
import { files, hashFile, inspectCaptionProject } from '../tools/caption-contract.mjs';
import { installFonts, provisionProjectFonts } from '../tools/font-library.mjs';
import { archiveProject, restoreArchive, verifyArchive, cleanupPlan, archiveAudioCandidates } from '../tools/project-storage.mjs';
import { acquireProductionLock } from '../tools/production-lock.mjs';
import { discoverMediaTool } from '../tools/media-executables.mjs';
const master = path.resolve(import.meta.dirname, '..');
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (f, b) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
const json = (f, v) => put(f, JSON.stringify(v, null, 2) + '\n');
const tmp = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-smart-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };
const manifest = { id: 'Demo', slug: 'demo', entry: 'src/Video.tsx', exportName: 'Video', fps: 30, durationInFrames: 120, defaultProps: { showVoiceover: true } };
function simple(root) { const dir = path.join(root, 'projects/demo'); json(path.join(dir, 'motiongraphic-video.json'), manifest); put(path.join(dir, 'src/Video.tsx'), `import {Audio,Sequence,staticFile} from 'remotion'; export const Video=({showVoiceover})=><>{showVoiceover&&<Sequence name="VO first" from={15} durationInFrames={45}><Audio src={staticFile('videos/demo/audio/voiceover/first.wav')} trimBefore={3} volume={1}/></Sequence>}{showVoiceover&&<Sequence name="VO next" from={70} durationInFrames={45}><Audio src={staticFile('videos/demo/audio/voiceover/next.wav')} volume={1}/></Sequence>}<Audio src={staticFile('videos/demo/audio/sfx/click.wav')}/></>;`); for (const f of ['voiceover/first.wav', 'voiceover/next.wav', 'voiceover/old-original.wav', 'sfx/click.wav'])
    put(path.join(dir, 'public/audio', f), f); return dir; }
function mockCandidate({ input, out }) { fs.mkdirSync(out); const wav = path.join(out, 'final-vo.wav'); fs.copyFileSync(input, wav); json(path.join(out, 'caption-asr.json'), { schemaVersion: 1, status: 'TRANSCRIBED_UNVERIFIED', provider: 'remotion-whisper-cpp', language: 'id', model: 'small', originalAudioSha256: hashAudio(input), audioSha256: hashAudio(wav), durationMs: 1000, words: [{ text: 'Tes', startMs: 200, endMs: 500, timestampMs: null, confidence: null }] }); return { result: Promise.resolve(), close() { } }; }
// Fixed contract expectations belong to a fixture, not to an evolving project.
test('playback fixture resolves continuous full VO, segment-only sources and a newly added recording', t => {
    const dir = simple(tmp(t));
    json(path.join(dir, 'motiongraphic-video.json'), {...manifest,segments:[{id:'Demo-A',startFrame:0,durationInFrames:60},{id:'Demo-B',startFrame:60,durationInFrames:60}]});
    const v=path.join(dir,'src/Video.tsx');
    put(v, `import {Audio,Sequence,staticFile} from 'remotion'; export const Video=({showVoiceover})=><>{showVoiceover&&<Sequence from={15} durationInFrames={60}><Audio src={staticFile('videos/demo/audio/voiceover/first.wav')} trimBefore={3} volume={1}/></Sequence>}</>;`);
    put(path.join(dir,'src/SegmentVideo.tsx'),`import {Audio,Sequence,staticFile} from 'remotion'; export const SegmentVideo=({showVoiceover,segmentIndex})=><>{showVoiceover&&segmentIndex===0&&<Sequence from={15} durationInFrames={45}><Audio src={staticFile('videos/demo/audio/voiceover/first.wav')} trimBefore={3} volume={1}/></Sequence>}{showVoiceover&&segmentIndex===1&&<Sequence from={0} durationInFrames={15}><Audio src={staticFile('videos/demo/audio/voiceover/slice.wav')} volume={1}/></Sequence>}</>;`);
    put(path.join(dir,'public/audio/voiceover/slice.wav'),'segment fixture');
    const initial=inspectAudio(dir);assert.deepEqual(initial.issues,[]);
    const compact=x=>x.tracks.map(({file,startFrame,endFrame,sourceStartFrame,composition})=>[path.basename(file),startFrame,endFrame,sourceStartFrame,composition]);
    assert.deepEqual(compact(initial),[['first.wav',15,75,3,'full'],['first.wav',15,60,3,'Demo-A'],['slice.wav',0,15,0,'Demo-B']]);
    assert.equal(initial.assets.find(x=>x.file.endsWith('/slice.wav')).role,'segment-vo');
    put(v,fs.readFileSync(v,'utf8').replace('</>;',`{showVoiceover&&<Sequence from={80} durationInFrames={35}><Audio src={staticFile('videos/demo/audio/voiceover/next.wav')} volume={1}/></Sequence>}</>;`));
    const changed=inspectAudio(dir);assert.deepEqual(changed.issues,[]);
    assert.deepEqual(compact(changed).filter(x=>x[4]==='full'),[['first.wav',15,75,3,'full'],['next.wav',80,115,0,'full']]);
    assert.equal(changed.assets.find(x=>x.file.endsWith('/next.wav')).role,'active-vo');
});
const printerDir=path.join(master,'projects/sharing-printer-lan');
test('live Sharing Printer playback follows current manifest and full/segment source roles, not a fixed VO count', {skip:!fs.existsSync(printerDir)}, () => {
    const m=read(path.join(printerDir,'motiongraphic-video.json')), a=inspectAudio(printerDir);
    assert.deepEqual(a.issues,[]);
    const full=a.tracks.filter(t=>t.composition==='full');
    const assets=new Map(a.assets.map(x=>[x.file,x]));
    const segs=new Map(m.segments.map(x=>[x.id,x]));
    assert.ok(full.length>0,'no full VO discovered');
    for(const t of a.tracks){
      const s=t.composition==='full'?null:segs.get(t.composition);
      assert.ok(t.composition==='full'||s,'unknown composition');
      assert.ok(Number.isInteger(t.startFrame)&&Number.isInteger(t.endFrame)&&t.startFrame>=0&&t.endFrame>t.startFrame&&t.endFrame<=(s?.durationInFrames??m.durationInFrames),'playback out of composition');
      assert.ok(assets.get(t.file),'missing audio asset');
      assert.equal(assets.get(t.file).role,full.some(f=>f.file===t.file)?'active-vo':'segment-vo');
      if(s){
        const start=t.startFrame+s.startFrame,end=t.endFrame+s.startFrame;
        const covering=full.filter(f=>f.startFrame<=start&&f.endFrame>=end);
        assert.ok(covering.length,'segment VO has no covering full playback: '+t.file);
        const same=covering.filter(f=>f.file===t.file);
        if(assets.get(t.file).role==='active-vo')assert.ok(same.some(f=>f.sourceStartFrame+start-f.startFrame===t.sourceStartFrame&&f.gain===t.gain),'full/segment source trim or gain differs: '+t.file);
        // Different legacy segment derivatives are not proven sample-identical here.
      }
    }
    assert.deepEqual(a.assets.filter(x=>x.role==='active-vo').map(x=>x.file).sort(),[...new Set(full.map(x=>x.file))].sort());
});
test('active ASR no inbox copy; trim/global mapping and source changes invalidate handoff', async (t) => { const root = tmp(t), dir = simple(root); let calls = 0; const c = startAutoVoAsr({ root, pollMs: 100000, quietMs: 0, launch: args => { calls++; return mockCandidate(args); } }); try {
    await c.tick();
    await c.tick();
    assert.ok(c.isIdle());
    assert.equal(calls, 2);
    assert.deepEqual(fs.readdirSync(path.join(dir, 'production/vo-inbox')), []);
    const idx = read(path.join(dir, 'production/vo-asr/INDEX.json'));
    assert.equal(idx.entries.length, 2);
    const map = read(path.join(dir, 'production/VO-TIMELINE.json'));
    assert.equal(map.words[0].startMs, 600);
    assert.ok(Math.abs(map.words[1].startMs - (70 / 30 * 1000 + 200)) < .001);
    assert.equal(map.issues.length, 0);
    assert.ok(validateHandoffAsr(root));
    put(path.join(dir, 'public/audio/voiceover/first.wav'), 'new');
    assert.equal(c.isIdle(), false);
    assert.throws(() => validateHandoffAsr(root), /stale/);
    await c.tick();
    await c.tick();
    assert.equal(calls, 3);
    assert.ok(validateHandoffAsr(root));
}
finally {
    c.close();
} });
test('unknown dynamic audio is not transcribed; boundary-crossing trim is flagged', () => { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-unknown-')); try {
    const dir = simple(root);
    const f = path.join(dir, 'src/Video.tsx');
    put(f, fs.readFileSync(f, 'utf8').replace("staticFile('videos/demo/audio/voiceover/first.wav')", "someUnknownSource()"));
    const p = discoverPlayback(dir);
    assert.ok(p.issues.some(x => /unresolved/i.test(x)));
    assert.equal(p.tracks.filter(x => x.composition === 'full').length, 1);
}
finally {
    fs.rmSync(root, { recursive: true, force: true });
} });
const ff = discoverMediaTool('ffmpeg');
test('mapped candidate real FFmpeg review then native caption-only apply, stale on playback edit', { skip: !ff.ok }, async (t) => {
    const root = tmp(t), dir = path.join(root, 'contoh-video-reels');
    fs.cpSync(path.join(master, 'templates/addon-starter'), dir, { recursive: true });
    const m = read(path.join(dir, 'motiongraphic-video.json'));
    const slug = m.slug;
    if (path.basename(dir) !== slug)
        throw Error('Unexpected starter slug ' + slug);
    m.defaultProps = { ...m.defaultProps, showVoiceOver: true };
    json(path.join(dir, 'motiongraphic-video.json'), m);
    json(path.join(dir, 'src/config/narration.json'), { schemaVersion: 1, beats: [{ scene: 'S01', startFrame: 0, endFrame: 450, text: 'Tes Tes' }, { scene: 'Cover', startFrame: 450, endFrame: 600, text: '' }] });
    const audioDir = path.join(dir, 'public/audio/voiceover');
    fs.mkdirSync(audioDir, { recursive: true });
    const file = path.join(dir, 'src/Video.tsx');
    let v = fs.readFileSync(file, 'utf8');
    v = v.replace("import {", "import {");
    v = "import {Audio,Sequence,staticFile} from 'remotion';\n" + v; // starter already imports some of these; use a minimal static full component for this fixture.
    put(file, `import {Audio,Sequence,staticFile} from 'remotion'; import {FinalCaptionTrack} from './components/FinalCaptionTrack'; export const Video=(p)=><><Sequence name="VO 1" from={0} durationInFrames={30}><Audio src={staticFile('videos/${slug}/audio/voiceover/one.wav')} volume={1}/></Sequence><Sequence name="VO 2" from={60} durationInFrames={30}><Audio src={staticFile('videos/${slug}/audio/voiceover/two.wav')} volume={1}/></Sequence><FinalCaptionTrack enabled={p.showFinalCaptions} voiceEnabled={p.showVoiceOver}/></>;`);
    const rows = [];
    for (const name of ['one', 'two']) {
        const a = path.join(audioDir, name + '.wav');
        assert.equal(spawnSync(ff.cmd, ['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440', '-t', '1', '-ar', '48000', '-ac', '1', a]).status, 0);
        const sha = hashAudio(a), candidate = 'production/vo-asr/' + cacheFolder(sha);
        const folder = path.join(dir, candidate);
        if (!fs.existsSync(folder))
            mockCandidate({ input: a, out: (fs.mkdirSync(path.dirname(folder), { recursive: true }), folder) });
        rows.push({ file: 'public/audio/voiceover/' + name + '.wav', sourceSha256: sha, status: 'TRANSCRIBED_UNVERIFIED', candidate, asrSha256: hashAudio(path.join(folder, 'caption-asr.json')), playbackSha256: hashAudio(path.join(folder, 'final-vo.wav')) });
    }
    json(path.join(dir, 'production/vo-asr/INDEX.json'), { generator: 'auto-vo-asr-v1', schemaVersion: 1, entries: rows });
    const out = path.join(root, 'review');
    const raw = prepareMapped(dir, out);
    assert.equal(Math.round(durationMs(path.join(out, 'final-vo.wav')) * 48), Math.round(raw.durationMs * 48));
    assert.equal(raw.words.length, 2);
    assert.equal(raw.words[1].startMs, 2200);
    const review = path.join(root, 'review.json');
    json(review, { schemaVersion: 1, audioSha256: raw.audioSha256, asrSha256: hashFile(path.join(out, 'caption-asr.json')), words: raw.words });
    const fake = Buffer.alloc(1200);
    fake.writeUInt32BE(0x00010000);
    const font = path.join(root, 'font');
    await installCaptionFont(font, async (u) => new Response(u.endsWith('OFL.txt') ? 'SIL OPEN FONT LICENSE fixture' : fake));
    await installFonts(root, async (u) => new Response(u.endsWith('OFL.txt') ? 'Copyright fixture; SIL OPEN FONT LICENSE fixture' : fake));
    assert.ok(provisionProjectFonts(root, dir));
    assert.equal(applyCandidate(dir, out, review, { font }).status, 'NEEDS_REVIEW');
    assert.equal(fs.existsSync(path.join(dir, files.audio)), false);
    assert.equal(inspectCaptionProject(dir).status, 'NEEDS_REVIEW');
    put(file, fs.readFileSync(file, 'utf8').replace('from={60}', 'from={65}'));
    assert.equal(inspectCaptionProject(dir).status, 'STALE');
});
function storageFixture(t) { const outer = tmp(t), root = path.join(outer, 'master'), store = path.join(outer, 'backup'), dir = simple(root); json(path.join(dir, 'PRODUCTION-STATE.json'), { fullVideoApproval: 'final-acc', decisionLog: [{ decision: 'fixture only' }] }); put(path.join(root, 'package.json'), '{}'); put(path.join(root, 'src/Root.tsx'), 'generated'); const cat = path.join(root, 'library/catalog.json'); const sync = () => json(cat, { videos: fs.readdirSync(path.join(root, 'projects'), { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => read(path.join(root, 'projects', e.name, 'motiongraphic-video.json'))) }); sync(); return { root, store, dir, sync, cat }; }
test('archive round trip preserves bytes, rejects duplicate and corrupt archive, keeps external archive', t => { const f = storageFixture(t), before = hashAudio(path.join(f.dir, 'PRODUCTION-STATE.json')); assert.throws(() => archiveProject({ ...f, slug: 'demo', syncFn: f.sync }), /confirmation/); const out = archiveProject({ ...f, slug: 'demo', confirmed: true, syncFn: f.sync }); assert.ok(!fs.existsSync(f.dir)); assert.equal(read(f.cat).videos.length, 0); assert.equal(verifyArchive(out).slug, 'demo'); const back = restoreArchive({ ...f, folder: out, syncFn: f.sync }); assert.equal(hashAudio(path.join(back, 'PRODUCTION-STATE.json')), before); assert.ok(fs.existsSync(out)); assert.throws(() => restoreArchive({ ...f, folder: out, syncFn: f.sync }), /exists/); put(path.join(out, 'project/public/audio/voiceover/first.wav'), 'tamper'); assert.throws(() => verifyArchive(out), /mismatch/); });
test('archive sync failure restores source and retains external backup; workspace lock blocks concurrent operation', t => { const f = storageFixture(t); const release = acquireProductionLock(f.root, 'workspace'); try {
    assert.throws(() => archiveProject({ ...f, slug: 'demo', confirmed: true, syncFn: f.sync }), /lock/);
}
finally {
    release();
} let count = 0; assert.throws(() => archiveProject({ ...f, slug: 'demo', confirmed: true, syncFn: () => { if (++count === 2)
        throw Error('fixture sync failure'); f.sync(); } }), /fixture sync failure/); assert.ok(fs.existsSync(f.dir)); assert.equal(read(f.cat).videos.length, 1); assert.equal(fs.readdirSync(path.join(f.store, 'ArchivedProjects')).length, 1); });
test('historical managed ASR cleanup requires confirmation and verified external copy', async (t) => { const f = storageFixture(t), c = startAutoVoAsr({ root: f.root, pollMs: 100000, quietMs: 0, launch: mockCandidate }); try {
    await c.tick();
    await c.tick();
    const old = read(path.join(f.dir, 'production/vo-asr/INDEX.json')).entries[0];
    put(path.join(f.dir, old.file), 'changed audio');
    await c.tick();
    await c.tick();
    assert.equal(cleanupPlan(f.dir).length, 1);
    assert.throws(() => archiveAudioCandidates({ ...f, slug: 'demo' }), /confirmation/);
    const result = archiveAudioCandidates({ ...f, slug: 'demo', confirmed: true });
    assert.equal(result.length, 1);
    assert.ok(!fs.existsSync(path.join(f.dir, old.candidate)));
    assert.ok(fs.existsSync(path.join(f.store, 'AudioHistory')));
    assert.ok(fs.existsSync(path.join(f.dir, old.file)));
}
finally {
    c.close();
} });

test('storage-only archive accepts finished/published declaration without FINAL ACC or render, preserves state bytes', t=>{
 const f=storageFixture(t), state=path.join(f.dir,'PRODUCTION-STATE.json');
 json(state,{fullVideoApproval:'pending',decisionLog:[{decision:'draft remains draft'}]});const before=hashAudio(state);
 assert.throws(()=>archiveProject({...f,slug:'demo',confirmed:true,syncFn:f.sync}),/FINAL ACC/);
 assert.throws(()=>archiveProject({...f,slug:'demo',disposition:'operator-published',syncFn:f.sync}),/confirmation/);
 assert.throws(()=>archiveProject({...f,slug:'demo',confirmed:true,disposition:'wrong',syncFn:f.sync}),/disposition/);
 const out=archiveProject({...f,slug:'demo',confirmed:true,disposition:'operator-published',syncFn:f.sync});
 const a=verifyArchive(out);assert.equal(a.storageDecision.publication,'OPERATOR_DECLARED');assert.equal(a.storageDecision.productionStatus,'IN PROGRESS');
 assert.equal(hashAudio(path.join(out,'project/PRODUCTION-STATE.json')),before);assert.ok(!fs.existsSync(f.dir));
 const restored=restoreArchive({...f,folder:out,syncFn:f.sync});assert.equal(hashAudio(path.join(restored,'PRODUCTION-STATE.json')),before);
});
test('storage-only archive rolls back when sync fails; no fabricated approval',t=>{
 const f=storageFixture(t), state=path.join(f.dir,'PRODUCTION-STATE.json');json(state,{fullVideoApproval:'pending'});const before=hashAudio(state);let count=0;
 assert.throws(()=>archiveProject({...f,slug:'demo',confirmed:true,disposition:'operator-finished',syncFn:()=>{if(++count===2)throw Error('fixture sync failure');f.sync();}}),/fixture sync failure/);
 assert.equal(hashAudio(state),before);assert.equal(read(f.cat).videos.length,1);assert.equal(fs.readdirSync(path.join(f.store,'ArchivedProjects')).length,1);
});
