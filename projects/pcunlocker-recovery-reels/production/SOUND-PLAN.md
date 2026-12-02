# Sound plan
Audio preview lama S03–S12 dipertahankan. S01–S02: user memilih Realistic Minimal A pada 2026-12-01. Delapan cue eksternal CC0, empat WAV exact bytes dari katalog Master; frame dibulatkan dari preview A dan gain dipertahankan pada sfxVolume default 0.85. Tail yang dipotong pada preview dibatasi oleh Sequence dan fade satu frame; WAV original tidak ditimpa. Old scene beds S01/S02 tetap ada untuk rollback tetapi tidak diputar. Cue JSON adalah sumber jadwal OpeningSoundA, full dan segment memakai Scene01/02 yang sama. Tidak ada VO; native listening dan final mix pending.

S03 revisi 25 November: cue tetot dari preview Panel Alert ACC, onset frame lokal 51/global 381, durasi 12 frame; source sintetis sendiri, belum mix VO final. Aset lama tidak dihapus.

S05 Soft Connected: WAV preview ACC dipertahankan (8 detik); cue ringan sekitar 1,72 / 4,18 / 5,85 / 7,45 detik lokal. Belum mix VO.

S07–10: SFX sintetis dari guide-sfx.wav preview yang direview, split per scene tanpa retiming. VO belum direkam.

S10 V4: audio preview ACC diekstrak dari rentang 1,0–11,1 detik menjadi s10-relaxed-pacing.wav, hanya satu Audio aktif pada S10. Cue global S11–12 bergeser +123 frame. Impact S10 estimasi; cek listening/sync bersama VO.

CTA 04 + Opening Motion Revision / Cover ACC: kedua scene silent dalam preview. Omit SFX pada reveal, pesawat kertas, handoff dan build logo. WAV lama tetap tersimpan tetapi tidak diputar. VO rekaman belum ada; mixing dan listening QA dilakukan setelah rekaman.

S09 only — Fixed Frame Restart 2026-12-01: replaces legacy active synthetic bed with mouse-click-02 (global f1401–1406, -17 dB) and separate dustyroom-cgs-19 state accent (f1428–1437, -22 dB, impact f1430). Original WAV bytes verified against audition receipt. Old bed retained inactive; other scene cues unchanged. Sound remains review; no final mix/listening approval inferred.

2026-12-02 S01–S03 only: Realistic Minimal A cue intervals retimed to f3–22,24–35,42–66,68–79,84–100,102–113 (no overlap). S02 Center Slam Medium contact f243–254, dustyroom-cgs-25 -16 dB; S03 legacy selected tetot f336–347, stamp f387–399 dustyroom-cgs-23 -17 dB. CC0 exact WAVs, two-frame tail fade for new impacts, no new synthetic generation. S04–S12 cues unchanged. Listening and recorded VO pending.

2026-12-02 S04 Shape Match Transform: one existing CC0 transition-swoosh-adh-01 at global f450–468, impact anchor f452, -20 dB and one-frame tail fade. Old S04 synthetic bed inactive, asset retained. Other cues unchanged. Sound listening pending; no separate SFX ACC.

## 2026-12-02 — Opening VO + sound audit revision (current)
The preceding entries are historical; active cue schedule is `sound-cues.json` and matching literal scene-local playback in `src/components/OpeningSoundA.tsx`. All active SFX reuse verified local CC0 assets; old WAVs retained inactive. S01 error gains escalate; S02/S03 impacts have longer slots and fades; S03 freeze uses softer CC0 candidate; S04 settle, S05 object movement, S06 reveal, S07/S08 physical clicks/state accents, S10 typing/reveal/click/payoff separated. S09 previous cues preserved exactly. S11/S12 omit retained; no music or final sound ACC. New candidate mix requires native/listening review, no external licensing claim beyond existing Master provenance. VO opening is one continuous PCM track; EDL in `vo-opening-edl.json`. Other scenes remain guide-only.

## S10 — Success Badge Celebration B (2026-12-02)
Selected tonal CC0 candidate `dustyroom-cgs-18` exact catalog bytes, f1691–1720, gain -10 dB (preview B -14 dB; +4 dB). S10 typing -17 dB, desktop reveal -20 dB, physical click -15 dB; no overlapping effects. Remove obsolete gallery whoosh and old payoff cue; WAVs retained inactive. Sparkles grouped with chime. Gain provisional: prioritize VO, test approximately 4–6 dB lower perceived level for accents after S10 VO available, not a peak-only guarantee. No global gain change or other cue change; no sound final ACC. Original recorded opening tracks preserved.

## Compact B — 2026-12-02 (active schedule)
User approved Compact B retiming; all 30 active cue assets/gains retained, two silent cues remain. Source and JSON synchronized using exact frame mapping in `compact-b-retime-receipt.json`. S10 typing slot shortened with original fade. No per-cue sound ACC inferred. Listening pending.

| Cue | Scene | Start | Impact | End |
|---|---|---:|---:|---:|
| S01-A-typing-1 | S01 | 3 | 3 | 22 |
| S01-A-error-1 | S01 | 24 | 24 | 35 |
| S01-A-typing-2 | S01 | 42 | 42 | 66 |
| S01-A-error-2 | S01 | 68 | 68 | 79 |
| S01-A-typing-3 | S01 | 84 | 84 | 100 |
| S01-A-lockout | S01 | 102 | 102 | 113 |
| S02-A-zoom-out | S02 | 130 | 132 | 148 |
| S02-A-files | S02 | 156 | 156 | 160 |
| S02-center-slam | S02 | 221 | 221 | 245 |
| S03-panel-alert-tetot | S03 | 279 | 279 | 291 |
| S03-rejection-stamp | S03 | 330 | 330 | 354 |
| S04-shape-transform-whoosh | S04 | 393 | 395 | 416 |
| S04-logo-settle | S04 | 436 | 436 | 445 |
| S05-iso-reveal | S05 | 579 | 579 | 596 |
| S05-usb-arrive | S05 | 660 | 660 | 665 |
| S05-transfer | S05 | 666 | 666 | 676 |
| S05-screen-reveal | S05 | 705 | 705 | 723 |
| S05-recovery-ready | S05 | 728 | 728 | 737 |
| S06-app-reveal | S06 | 788 | 788 | 793 |
| S07-row-click | S07 | 1002 | 1002 | 1007 |
| S07-button-click | S07 | 1078 | 1078 | 1083 |
| S07-dialog-reveal | S07 | 1103 | 1103 | 1112 |
| S08-button-click | S08 | 1222 | 1222 | 1227 |
| S08-state-change | S08 | 1231 | 1231 | 1240 |
| S09-restart-mouse-click | S09 | 1304 | 1304 | 1309 |
| S09-restart-state-accent | S09 | 1331 | 1333 | 1340 |
| S10-login-typing | S10 | 1411 | 1411 | 1447 |
| S10-desktop-reveal | S10 | 1466 | 1466 | 1475 |
| S10-desktop-click | S10 | 1488 | 1488 | 1493 |
| S10-success-celebration | S10 | 1539 | 1539 | 1568 |
| S11-comment-omit | S11 | 1598 | 1711 | 1777 |
| S12-cover-omit | S12 | 1778 | 1807 | 1897 |

## 2026-12-02 — Living Editorial Audible B (approved preview selection; smooth tails applied)
Sound-only audition requested by user. Preserve all visual, VO Hybrid, captions, full/segment timing, S11/S12 silence and selected S10 celebration. Existing physical keyboard and mouse retained. Wyzowl pinned CC0 provenance as provided in Master catalog; copy exact bytes. New source levels estimated by PCM peak, not perceived loudness; no source normalization or VO processing. User approved the rendered-video audition with remuxed B audio, and requested natural/smooth duration adjustment. B selection approved; refined playback tails require native listening review. Not final mix ACC. Existing older cue table is historical; active schedule is below and JSON/source.

| Cue | Asset | Start | Impact | End | Gain dB |
|---|---|---:|---:|---:|---:|
| S01-A-typing-1 | keyboard-typing-01 | 3 | 3 | 22 | -13 |
| S01-A-error-1 | dustyroom-cgs-27 | 24 | 24 | 35 | -15 |
| S01-A-typing-2 | keyboard-typing-01 | 42 | 42 | 66 | -13 |
| S01-A-error-2 | dustyroom-cgs-27 | 68 | 68 | 79 | -13 |
| S01-A-typing-3 | keyboard-typing-01 | 84 | 84 | 100 | -13 |
| S01-A-lockout | dustyroom-cgs-27 | 102 | 102 | 113 | -10 |
| S02-A-zoom-out | wyzowl-move-zoom-out | 130 | 130 | 146 | -3.0 |
| S02-A-files | wyzowl-pop-medium-in | 156 | 156 | 157 | -10.5 |
| S02-center-slam | wyzowl-impact-medium-soft | 221 | 221 | 227 | -5.8 |
| S03-panel-alert-tetot | wyzowl-digital-blip-subtle | 279 | 279 | 283 | -2.7 |
| S03-rejection-stamp | dustyroom-cgs-23 | 330 | 330 | 359 | -12 |
| S04-shape-transform-whoosh | wyzowl-transform-morph | 393 | 393 | 417 | -0.9 |
| S04-logo-settle | wyzowl-impact-light-soft | 436 | 436 | 440 | -7.7 |
| S05-iso-reveal | wyzowl-whoosh-medium-soft | 579 | 586 | 595 | -4.6 |
| S05-usb-arrive | wyzowl-impact-light-soft | 660 | 660 | 664 | -7.7 |
| S05-transfer | wyzowl-swipe-medium-firm | 666 | 666 | 674 | -6.8 |
| S05-screen-reveal | wyzowl-move-zoom-in | 705 | 720 | 721 | -4.0 |
| S05-recovery-ready | wyzowl-digital-blip-subtle | 728 | 728 | 732 | -3.7 |
| S06-app-reveal | wyzowl-swipe-fast-soft | 788 | 788 | 794 | -2.2 |
| S07-row-click | mouse-click-02 | 1002 | 1002 | 1007 | -11 |
| S07-button-click | mouse-click-02 | 1078 | 1078 | 1083 | -11 |
| S07-dialog-reveal | wyzowl-pop-medium-in | 1103 | 1103 | 1104 | -12.5 |
| S08-button-click | mouse-click-02 | 1222 | 1222 | 1227 | -11 |
| S08-state-change | wyzowl-digital-blip-subtle | 1231 | 1231 | 1235 | -2.7 |
| S09-restart-mouse-click | mouse-click-02 | 1304 | 1304 | 1309 | -11 |
| S09-restart-state-accent | dustyroom-cgs-19 | 1331 | 1333 | 1340 | -16 |
| S10-login-typing | keyboard-typing-01 | 1411 | 1411 | 1447 | -12 |
| S10-desktop-reveal | wyzowl-swish-soft | 1466 | 1469 | 1472 | -5.6 |
| S10-desktop-click | mouse-click-02 | 1488 | 1488 | 1493 | -10 |
| S10-success-celebration | dustyroom-cgs-18 | 1539 | 1539 | 1568 | -10 |
| S11-comment-omit | silent | 1598 | 1711 | 1777 | — |
| S12-cover-omit | silent | 1778 | 1807 | 1897 | — |

## Living Editorial B — smooth tail refinement (user approved application)
Keep all approved B asset IDs, cue onset/impact metadata and gains. No timing or VO/caption changes. Extend rejection stamp 25→30 frames (200 ms), fade 10 frames; soften three typing tails to 2/3/2 frames, morph tail to 2 frames, screen zoom tail to 2 frames. No onset fade on physical clicks/impact. S11/S12 remain silent SFX. Source WAV bytes unchanged; no time stretch. Native render/listening of refined revision pending.

## 2026-12-02 — Warm Focus & Uplifting (BGM reference ACC; stronger SFX revision)
User approved the warm focus uplift MP4 music. Exact 108 BPM original synthesized bed reproduced from approved audition, 0–2 s silent, smooth fade-in 2–9 s, precomputed VO/SFX ducking, tail fade. Separate music layer in full and segment; `showMusic` and `musicVolume`. SFX gains updated per cue (up to +3 dB versus preview, unity asset and mix headroom cap), no WAV/timing/VO/caption change. Native render and listening of stronger SFX pending.

| Cue | Backup gain dB | Approved preview gain dB | New gain dB |
|---|---:|---:|---:|
| S01-A-typing-1 | -13 | -12.07 | -9.08 |
| S01-A-error-1 | -15 | -9.33 | -6.33 |
| S01-A-typing-2 | -13 | -12.07 | -9.08 |
| S01-A-error-2 | -13 | -9.33 | -6.33 |
| S01-A-typing-3 | -13 | -12.07 | -9.08 |
| S01-A-lockout | -10 | -9.33 | -6.33 |
| S02-A-zoom-out | -3.0 | 0.0 | 0.0 |
| S02-A-files | -10.5 | -5.89 | -2.9 |
| S02-center-slam | -5.8 | -1.12 | 0.0 |
| S03-panel-alert-tetot | -2.7 | 0.0 | 0.0 |
| S03-rejection-stamp | -12 | -9.33 | -6.33 |
| S04-shape-transform-whoosh | -0.9 | 0.0 | 0.0 |
| S04-logo-settle | -7.7 | -1.08 | 0.0 |
| S05-iso-reveal | -4.6 | 0.0 | 0.0 |
| S05-usb-arrive | -7.7 | -1.08 | 0.0 |
| S05-transfer | -6.8 | 0.0 | 0.0 |
| S05-screen-reveal | -4.0 | 0.0 | 0.0 |
| S05-recovery-ready | -3.7 | 0.0 | 0.0 |
| S06-app-reveal | -2.2 | 0.0 | 0.0 |
| S07-row-click | -11 | -10.94 | -7.94 |
| S07-button-click | -11 | -10.94 | -7.94 |
| S07-dialog-reveal | -12.5 | -5.89 | -2.9 |
| S08-button-click | -11 | -10.94 | -7.94 |
| S08-state-change | -2.7 | 0.0 | 0.0 |
| S09-restart-mouse-click | -11 | -10.94 | -7.94 |
| S09-restart-state-accent | -16 | -8.71 | -5.72 |
| S10-login-typing | -12 | -12.0 | -9.0 |
| S10-desktop-reveal | -5.6 | 0.0 | 0.0 |
| S10-desktop-click | -10 | -10.0 | -7.0 |
| S10-success-celebration | -10 | -9.34 | -6.34 |
