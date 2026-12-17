# V23 — semantic motion retiming (DRAFT)

V22 audio and 40 subtitle cues are byte-identical. Scene boundaries and closing unchanged. Anchor values in src/config/SemanticMotionV23.ts are global V22 frames mapped to each existing world, using the same underlying easing. Captions/ASR remain provisional, not actual word verified.

S01 packing to parcel reveal on jualan/bertahan hidup. S02 photo hold. S03 reach before ngirit, wallet opens during phrase, money hold. S04 gesture and settle on narrative clauses. S05 notification on minta uang, glance on gak pernah dibalikin. S06/07 source unchanged (4-frame narration lead retained). S08 first loss starts frame 934; second 965; final replacement 997. S09 raise letter at scholarship, return during sambil jualan. S10 raise/tap/connect on telepon Bapak and kabar baik. S11 preserve 24-frame hold [1405,1429), lower HP after VO onset, rest by Capek banget. S12 release arm then gaze toward family photo during reflection; terminal frame 692 remains exact closing pose.

No SFX, VO, music, caption style or motion geometry changed.

# CURRENT V22 — VO-led emotional delivery DRAFT

Selected V22 audio (five new, four kept), 1951 frames, no SFX, Undertow V17 A based mix. Scene boundaries [0, 145, 283, 390, 570, 690, 807, 885, 1069, 1180, 1402, 1544, 1786, 1876, 1951]. Captions follow selected audio, 44px/600, 1–2 lines, no old smart-gap fade clock. 24-frame emotional hold remains [1405,1429); S12 starts 1544 to accommodate actual S11 VO; closing unchanged. Native ASR/listening/spatial review pending. Earlier sections below historical.

# Historical V7 — reviewed concept, editable source port DRAFT
Four exact EDL edits (150 −7, 310 −4, 696 +5, 801 +6 source frames). S07–S14 and 24-frame emotional hold unchanged. 1951 frames; Undertow V6 mix unchanged. No component/final ACC inferred.

# Motion plan DRAFT
See motion-plan.json and STORYBOARD.md. S01–S03 V15 uses global frame choreography from V14 concept with cue cuts 142/304; no animated zoom in opening gaze. No native QA or audio alignment claim. S04 V6.9 fixed camera, organic arm and acting; S05 restored opening desk request branch; S06–S13 unchanged. V7.0 grade on S01–S05 only.

V7.8 S06–S08: S06 inward gaze; S07/S08 share camera configuration and combined frame (S08 offset 78). Combined frames 105–122 first outline, 123–129 empty, 130–152 replacement, 153–173 second outline, 174–189 empty, 190+ second replacement. Motion plan uses declared phases only; native parity, measured geometry and VO alignment pending.

V8.0 ending DRAFT: S09–S13 continuous ending frame 0–860; lift 9–39, replace 78–103, phone lift 129–160, tap 166–177, connected at 207, restrained reaction 312–336 (global 1381–1405; follows Bapak second phrase), lower 343–373, rest 373–452, gaze 484–674, title from 741. Original global frames and audio retained. Declared timing, not listening verified.

2026-12-14 Emotional Sync: only ending reaction/mood onset retimed from local 283/285 to 312; arm contact, phone lowering, camera, duration and SFX stay unchanged. Existing spatial declarations for ending remain stale pending native capture. Caption grouping and speech-gap boundaries adjusted without VO edits.

2026-12-15 — S05 psychological POV V7 (DRAFT): fixed prop anchors; slight push-in 0–18, message reveal 9–17, read/process through 62, smooth gaze shift 62–91, cash hold 91–109. No hand or intra-scene cut; camera uses planar pitch proxy. Original audio/caption timing retained. Native spatial recapture and listening pending.

2026-12-15 — Outro V4: local 0–125 reflection; 126–251 connection; 252–419 logo and CTA. Smoothstep, separate native-editable text and symbol; V9 reconstruction from reviewed frame samples, not pixel-identical native. Original cover and all earlier global/local timing unchanged.

2026-12-15 — Compact V5 supersedes V4 timing: S12 local 272–299 dissolve; no title card; S13 local 0–83 reflection, 84–167 connection, 168–320 brand signature. Earlier frames and VO/captions unchanged.

2026-12-16 — V9 historical: S12 local 0–299 existing world with black fade removed. S13 global [1810,1900) fixed terminal frame 740; typography reveal 0–9, hold through 81, fade to 90. S14 global [1900,1975) fixed world, soft defocus 0–11, quote/outline/wordmark original choreography 1.85x, settled by local frame 49. No camera movement, no CTA. Replaces V5 closing; prior scenes unchanged. Native evidence pending.

2026-12-16 — V10 historical: S12 [1510,1762), VO/subtitle end 1752, 10-frame hold; S13 typography [1762,1852), S14 transparent animated logo [1852,1927). 1927 frames / 64.23 s / 14 scenes. No zoom, no CTA, no additional SFX. Logo SVG absolute foreground z2; background z0, dim z1, brand z3. Font 109 px (formerly 112) for estimated safe area, optical center unchanged. No native parity or new ACC.

2026-12-16 — Emotional Pacing V1 CURRENT: S11 [1402,1534), 24-frame emotional hold [1405,1429); S12 [1534,1786), VO/subtitle end 1776, 10-frame hold; S13 typography [1786,1876), S14 transparent animated logo [1876,1951). 1951 frames / 65.03 s / 14 scenes. Original VO recordings and caption wording/style preserved; existing score gain automated, original SFX assets retained and later cues shifted. Closing local animation unchanged. Concept B ACC for direction only; native parity/sync/final pending.
