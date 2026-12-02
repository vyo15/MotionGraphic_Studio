# QA REPORT — Consolidated repair, 2 December 2026

Base: MotionGraphic-Studio-Backup-v2.0.0-20261202-130553(1).zip (CRC pass), Master 2.0.0 / Remotion 4.0.538. Source patch only; no new ACC. Historical README patch reports remain evidence, not current QA.

## Coverage of the previous 12 audit findings

| ID | Repair / current status | Evidence / remaining review |
|---|---|---|
| 01 | Conflict documented, NOT resolved | S01 four question marks exist in source and Nov 25 patch; Nov 24 approval says no icons. Visual locked, exact visual source preserved; compare reference before removal. |
| 02 | Opening 28.5s retained | Proposed retime only after actual VO; assess repetitive Q/A and silent tutorial intro (23.7–28.5s) with real playback; no cut to ACC. No Insights. |
| 03 | S02 guide timing corrected, provisional | Right click global 985, Show more 1071, Desktop 1210; cues now span relevant actions. No ASR or actual sync yet. |
| 04 | S02 draft VO, native cue, SRT, script consistent | Explicit Show more options → Send to → Desktop (create shortcut), no claim of all apps universal. |
| 05 | Existing ACC continuity preserved | S05 S04 handoff preserved at original scale before draft compacting. S01 vs S02 wallpaper/Explorer discrepancy remains for native review + scope. |
| 06 | Draft S05/S06 more compact | Source geometry x120–920 after bridge; y350–1230 headline/demo/support. Legacy Arial and ACC geometry retained. No forced font/design migration; actual text bounds/crop still unverified. |
| 07 | Clean default preview and separate guide | showSubtitles false, native guide opt-in retained; dedicated VOGuide via Master. No final subtitle. |
| 08 | SFX single canonical playback path | 8 original windows, asset paths and amplitude equal (static). S03 one composite; 3 explicit omit cues. 5 WAV unchanged. |
| 09 | SFX controls enabled | showSfx/sfxGain; canonical template copied; external CC0 review pending. No modern sound implementation contract declaration or fake provenance; native SFX-OFF MP4 missing. |
| 10 | S05/S06 draft revised | Remove 3 CTA app cards, keep CTA text; S06 login → Excel reveal, hero stable by 3.2s, coverFrame 2395 at 3.33s local, 1.8s hold. No rendered proof yet. |
| 11 | Legacy motion/spatial QA gap recorded | No motion-plan/spatial-plan. Standalone validators FAIL missing files; legacy gate valid. No invented geometry/trace or migration. |
| 12 | Active documentation refreshed | State notes, scope, storyboard, script, editable map, edit guide, sound plan, guide README, QA. Generated board will be regenerated via dev/sync. |

## Actual QA

- Master syntax: 91 sources parsed, 0 syntax errors (host TypeScript, not full typecheck).
- addon:validate --syntax: 0 FAIL/WARN; native v4: 152 declared targets, 0 FAIL/WARN (nine obsolete S05 draft card/icon/label targets removed); layers 0 FAIL/WARN.
- qa:sound --strict: PASS 11 entries = 8 ready legacy + 3 omit; qa:captions status LEGACY, not caption certification. Library verify 86 assets, PCM/metadata only.
- Targeted regression: 38 tests / 32 pass / 0 fail / 6 skip; not the full Master regression suite.
- Source-level custom assertions: S01–S04 exact visual source after excluding moved audio JSX/imports; eight existing Windows UI components byte-identical; only 7 S02 draft guide literals changed in shared SceneBase; decisionLog, approval fields, all non-S02 narration/cues, manifest segment timing and coverFrame unchanged; narration contiguous 0–2445 and 25 guide cues match all spoken beats; one canonical track per entry, eight original audio intervals/gains equivalent; five WAVs byte-identical and PCM readable. No listening inference.
- Standalone qa:motion and qa:spatial fail because optional legacy plans absent. Do not treat as new production-ready. Native runtime dependencies not present in backup; no bundling, native render, actual visual/collision/hotspot/reading-time, GUI Save/reload, typecheck, ASR or listening performed.

## Review gates remaining (do not auto-ACC)

1. Native full/segment S01–S06, especially S01 conflicting reference, S04→S05, S05 CTA and S06 cover/crop. In S01 evaluate possible opening compression only with user scope; retain reading time and visual reference. Check guide opt-in on S01/S03/S04. No new approval inferred.
2. After visual ACC, final VO guide and actual recording (Motion First); backup original, waveform/VAD/F0/ASR, only safe dead-air/pitch/local gain when appropriate; retime with EDL and actual word/phrase boundaries. No fabricated VO or word captions.
3. Review real CC0 sound variants in context with SFX-OFF native MP4; replace legacy cues only after review, preserve WAV original. Right-click and isolated key events need appropriate recording, not fallback; audition WAV alone not motion context. Final caption opt-in and ASR/review after actual VO; cover silent. Final Social HQ and listening/GUI/final approval separate.

Use `npm run dev` for sync and native editing; retain scope and backup; no generated file manual edits, no second renderer or dependency.

## Patch 2 — VO preflight (2 December 2026)

Base reconstructed from the 130553 backup and Patch 1 ZIP; CRC, all 29 Patch 1 pre/post hashes and patch SHA-256 verified. Local PC installation is not observable; Patch 2 requires matching Patch 1. Added review-only `production/VO-GUIDE-VOXCPM2.md` with 5 complete scene generation groups, 15 target texts, Full Control Instructions, character budgets, punctuation/phonetic mapping and source motion anchors. S01 Q/A and S05 result/CTA are continuous groups; S06 silent. All target lexical sequences match narration (explicit Windows + R → Windows plus R pronunciation). Combined payload maximum 815 characters; all below 1000. Current draft narration kept because Patch 1 already addressed menu instruction; no new text approval. Narration contiguous 0–2445; 25 cue texts match all spoken beats. Read-only board regenerated to stdout from current source; shipped generated board intentionally not edited.

Fresh checks: addon static 0 FAIL / 0 WARN; native editable 152 targets, 0 FAIL / WARN; layers 0 FAIL / WARN; sound legacy PASS 11 cues. No source or runtime timing changed; no new approval. No actual VO tracks or ASR source in inventory; no processing/EDL/retiming, full typecheck, render, GUI or listening. Source/metadata S01 conflict and visual review S05/S06 remain blockers; motion/spatial legacy gap remains. Do not promote draft to final. See VO Guide for actual next input and handoff.

## S01 VO upload — 2026-12-02
Original MP3 backed up byte-identical; active PCM16 WAV at 48 kHz mono, 9.144s, volume 1, no pitch/tempo/gain edit. Measured F0 median 107.65 Hz (5–95% 92.95–152.52 Hz), integrated -20.7 LUFS, true peak -0.8 dBTP; VAD candidate quiet 6.96–7.58s not verified lexical boundary. Full and S01 segment use same WAV at frame 0 (275-frame playback window). S01 visual 855 frames remains ACC-reference timing; guide remains provisional, sync not claimed. No ASR/listening sign-off or render. S02–S06 unchanged. See production/S01-VO-REVIEW.json.

## S02 VO upload — 2026-12-02
Two original MP3 preserved byte-identical; PCM16 mono 48 kHz parts 8.832s and 3.720s concatenated sample-exact at zero-to-zero seam, 12.552s total. Loudness -19.0/-19.4 LUFS, F0 medians 119.98/113.39 Hz; no pitch/gain/tempo correction, no samples removed or added. Draft VO text adds pun per recording label, not a verified ASR transcript. Full and segment use same WAV, 377-frame window, no visual or timing change. S01 protected. No new ACC; native render, ASR, sync and perceptual sign-off pending. See production/S02-VO-REVIEW.json.
Static recheck: addon --syntax 0 FAIL/WARN; native editable 152 targets 0 FAIL/WARN; layers 0 FAIL/WARN; legacy sound 11 cues PASS; audio inventory STATIC_RESOLVED with 4 full/segment VO tracks, no issues. Combined loudness -19.2 LUFS, true peak -0.4 dBTP. Generated board is regenerated by Master sync, not shipped.

## S03 and S04 VO upload — 2026-12-02
Original MP3s retained byte-identical; active WAVs are PCM16 mono 48 kHz, 5.304s / 4.344s, 1x, no pitch/gain/gap edits. F0 median 122.10 / 108.31 Hz; integrated -18.72 / -21.13 LUFS, true peak -0.74 / -0.61 dBTP. WebRTC VAD mode 2, 20 ms frames, no quiet run >=250 ms (not lexical alignment). Full and segment use same WAV per scene at global 1335 / 1635, local 0, windows 160 / 131 frames. Existing narration, guide, visual, sound and all prior approval fields unchanged. S01/S02 original and review assets protected. No new ACC. ASR, listening, retime, mixed audio peak and native render pending. See production/S03-VO-REVIEW.json and S04-VO-REVIEW.json.
Static QA: addon --syntax 0 FAIL/WARN; native editable 152 targets 0 FAIL/WARN; layers 0 FAIL/WARN; sound legacy PASS 11 cues. Audio inventory STATIC_RESOLVED, 8 full/segment VO references, zero issues, four independent full tracks; no S05/S06 VO. Generated files intentionally excluded; dev regenerates them. Prior patch final-state hashes verified for 37 unique paths on reconstructed base, not local PC.

## Patch 2 — S05 VO ingestion (2026-12-02)

All five previous delivery ZIPs verified sequentially against the 130553 backup (74 individual pre/post hash checks; all CRC and package SHA-256 valid). Local PC installation is not observable. S05 result and CTA original MP3 files retained byte-identical; decode mono PCM16 48 kHz, concatenate in supplied narrative order. Part durations 4.680 and 5.472s; combined 10.152s / 487296 samples, 305-frame playback at full frame 1905 and segment frame 0. Zero-to-zero boundary; no inserted or removed samples, pitch, gain, crossfade or speed change. Praat F0 medians 107.58/126.86Hz; EBU integrated loudness -18.02/-19.35 LUFS (combined -18.72 LUFS, -0.34 dBTP); VAD mode 2 20ms found no quiet candidates >=260ms in either part. Acoustic results do not establish perceived naturalness or lexical alignment. See S05-VO-REVIEW.json for hashes, EDL and metrics.

Draft result text omits Selesai! following supplied recording filename, not verified transcription. All locked CTA text and every visual source remain intact (only S05 VO guide literal changed). Full/segment playback from same file; no S06 VO. All five spoken scenes now have active review audio; no new ACC or retiming. Source syntax 91 files 0 errors; addon --syntax 0 FAIL/WARN, native editable 152 targets 0 FAIL/WARN, layer 0 FAIL/WARN, legacy sound 11 cues PASS. Audio inventory read-only STATIC_RESOLVED 10 references, no issues. Generated board inspected via CLI output; generated inventory/timeline/board excluded from patch. ASR/listening, native GUI/render, visual ACC S05/S06, conflict S01 and final synchronization remain pending. Existing 2445-frame timeline and cover preserved. Run Master dev then manual zip handoff for actual ASR and sync.


## 2026-12-02 — ASR anchored retime review, sound and subtitle

- Source 1659 frames / 55.3 seconds, same five VO WAV hashes; gain 0.85 at playback only. S01–S04 designs/keys/layer identities retained, piecewise timing only. S06 unchanged. No new ACC.
- PASS: source syntax 99 files; addon 0 FAIL/0 WARN; native blueprint 152 targets; layers 0 FAIL/0 WARN; strict SFX 31 cues (20 ready, 11 omit; 5 asset gaps). All audio cue lengths valid.
- PASS: audio inventory 10 full/segment references; timeline 99 raw mapped ASR words, 0 issues. 98 display entries after technical command merge. Native review caption literal, no extra VO playback.
- PASS: sync 3 videos/30 compositions, 0 source issues; check:sync 0 issues. Test environment included local copy of user-owned Open Sans asset (copy locally before dev; not delivered in ZIP).
- PASS: mono source audio preview sample peak -1.76 dBFS, no sample clipping, cover silent; not native render or listening.
- Pending: S01 missing ASR phrases, lexical listening review including S04 extra ke, S01 supporting text gap, motion/reading-time and cursor preview, native GUI/render, listening and final approval. Legacy final caption opt-in not migrated; no motion/spatial plan introduced.
