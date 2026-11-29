/** Global mapping is a review candidate, never an applied caption or retime. */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { hashAudio, inspectAudio } from './audio-inventory.mjs';
export function mapTimeline(dir, inventory, rows) {
    const fps = inventory.fps, tracks = inventory.tracks.filter(t => t.composition === 'full').sort((a, b) => a.startFrame - b.startFrame), words = [], issues = [], sources = [], timingReview = [];
    let priorEnd = 0;
    for (const t of tracks) {
        const row = rows.find(r => r.file === t.file), asset = inventory.assets.find(a => a.file === t.file);
        if (!row || row.status !== 'TRANSCRIBED_UNVERIFIED' || row.sourceSha256 !== asset?.sha256) {
            issues.push('ASR missing/stale ' + t.file);
            continue;
        }
        if (!/^production\/vo-asr\/[a-f0-9]{64}(?:-[a-f0-9]{12})?$/.test(row.candidate ?? '')) {
            issues.push('Unsafe ASR candidate path');
            continue;
        }
        const folder = path.join(dir, row.candidate), f = path.join(folder, 'caption-asr.json'), wav = path.join(folder, 'final-vo.wav');
        if ([path.join(dir, 'production'), path.join(dir, 'production/vo-asr'), folder, f, wav].some(x => !fs.existsSync(x) || fs.lstatSync(x).isSymbolicLink()) || !fs.lstatSync(f).isFile() || !fs.lstatSync(wav).isFile() || hashAudio(wav) !== row.playbackSha256) {
            issues.push('ASR candidate missing/unsafe/changed ' + t.file);
            continue;
        }
        const a = JSON.parse(fs.readFileSync(f, 'utf8'));
        if (a.originalAudioSha256 !== row.sourceSha256 || a.audioSha256 !== row.playbackSha256) {
            issues.push('ASR provenance mismatch ' + t.file);
            continue;
        }
        if (hashAudio(f) !== row.asrSha256) {
            issues.push('ASR changed ' + t.file);
            continue;
        }
        const start = t.sourceStartFrame * 1000 / fps, end = start + (t.endFrame - t.startFrame) * 1000 / fps, offset = t.startFrame * 1000 / fps - start;
        const playedEnd = t.startFrame + Math.min(t.endFrame - t.startFrame, Math.max(0, (a.durationMs - start) * fps / 1000));
        if (t.startFrame < priorEnd - 0.001)
            issues.push('Overlapping active VO ' + t.file);
        priorEnd = Math.max(priorEnd, playedEnd);
        sources.push({ ...t, sourceSha256: row.sourceSha256, asrSha256: row.asrSha256, sourceDurationMs: a.durationMs });
        for (const original of a.words) {
            // Preserve raw ASR. Only propose clipping an overrun at the physical EOF,
            // never shorten a word at a deliberate playback cut. Review is mandatory.
            let w = original;
            if (w.endMs > a.durationMs) {
                if (w.startMs >= a.durationMs || end + .001 < a.durationMs || w.endMs - a.durationMs > 250) {
                    issues.push('Word outside source/playback: ' + w.text + ' (' + t.file + ')');
                    continue;
                }
                timingReview.push({source:t.file,text:w.text,originalStartMs:w.startMs,originalEndMs:w.endMs,proposedEndMs:a.durationMs,reason:'ASR end beyond physical audio EOF; listen and correct before apply'});
                w = {...w,endMs:a.durationMs,timestampMs:w.timestampMs==null?null:Math.min(w.timestampMs,a.durationMs)};
            }
            if (w.endMs <= start || w.startMs >= end)
                continue;
            if (w.startMs < start || w.endMs > end) {
                issues.push('Word intersects playback trim: ' + w.text + ' (' + t.file + ')');
                continue;
            }
            words.push({ ...w, startMs: w.startMs + offset, endMs: w.endMs + offset, timestampMs: w.timestampMs == null ? null : w.timestampMs + offset, source: t.file });
        }
    }
    words.sort((a, b) => a.startMs - b.startMs);
    for (let i = 1; i < words.length; i++)
        if (words[i].startMs < words[i - 1].endMs)
            issues.push('Overlapping global words ' + words[i - 1].text + ' / ' + words[i].text);
    return { schemaVersion: 1, generator: 'vo-timeline-v1', status: 'REVIEW_ONLY', fps, durationInFrames: inventory.durationInFrames, sources, words, ...(timingReview.length?{timingReview}:{}), issues: [...inventory.issues, ...issues] };
}
export function playbackIdentity(inventory) { const sources = inventory.tracks.filter(t => t.composition === 'full').sort((a, b) => a.startFrame - b.startFrame).map(t => ({ ...t, sourceSha256: inventory.assets.find(a => a.file === t.file)?.sha256 ?? null })); return createHash('sha256').update(JSON.stringify({ fps: inventory.fps, frames: inventory.durationInFrames, sources })).digest('hex'); }
export function currentTimeline(dir) { const inventory = inspectAudio(dir); const idx = JSON.parse(fs.readFileSync(path.join(dir, 'production/vo-asr/INDEX.json'), 'utf8')); if (idx.generator !== 'auto-vo-asr-v1' || !Array.isArray(idx.entries))
    throw Error('Invalid ASR INDEX'); for (const row of idx.entries) {
    if (row.status === 'TRANSCRIBED_UNVERIFIED' && !/^production\/vo-asr\/[a-f0-9]{64}(?:-[a-f0-9]{12})?$/.test(row.candidate ?? ''))
        throw Error('Unsafe ASR candidate path');
} const timeline = mapTimeline(dir, inventory, idx.entries); return { ...timeline, playbackBinding: playbackIdentity(inventory) }; }
