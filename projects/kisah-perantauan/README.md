## D2 • Penutup Titipkan Kisah — 19 Desember 2026

S14 memakai D2 Kertas selama 2,5 detik, mulai frame 1876. Gerak logo, VO, subtitle, musik dan seluruh keputusan S01–S13 dipertahankan. Keterangan tanpa SFX pada catatan lama berlaku sebelum pilihan D2. Lihat `production/SOUND-PLAN.md`.

# Kisah Perantauan — CURRENT V22 (DRAFT)

Master 2.0.0 / Remotion 4.0.549; 1080×1920, 30 FPS, 1951 frames (65.03s). User reviewed V22 feel; requested VO-led subtitle sync and modest text enlargement. Active VO `public/audio/voiceover/v22-selected-vo.wav` (five new groups + four kept) and music `public/audio/music/v22-undertow-minimal.wav`, no SFX. Source originals preserved; `production/v22-vo-selection.json` records sample placement/provenance. Inter 44/600 (accent 700), cinematic phrase 1–2 lines, original colors, no shadow/outline. V22 S01–S05 scene timing and S11/S12 +10-frame boundary refinement; no pitch or tempo change; 24-frame emotional hold, closing duration and visual keyframes preserved. Legacy caption status remains candidate: acoustic matching, not new ASR/native/listening evidence. Existing 94 declared spatial findings remain open. No new visual/sync/final ACC.

Close Studio, backup and replace FILE CHANGE ONLY at root. Normal Studio launch regenerates board/inventory; verify native full/segment and actual phrase timing before final ACC. See CURRENT QA-REPORT.

## Historical notes (superseded)

# Kisah Perantauan — Historical V10 (DRAFT)

Master 2.0.0 / Remotion 4.0.549, 1080×1920, 30 FPS. S12 [1510,1762), VO/subtitle end 1752, 10-frame hold; S13 typography [1762,1852), S14 transparent animated logo [1852,1927). 1927 frames / 64.23 s / 14 scenes. No zoom, no CTA, no additional SFX. Logo SVG absolute foreground z2; background z0, dim z1, brand z3. Font 109 px (formerly 112) for estimated safe area, optical center unchanged. No native parity or new ACC.

Four original ACC VO recordings, subtitle wording/style and all prior scenes retained. Visual/sync/sound/final ACC remain as state/decisionLog. Native render, GUI, listening and spatial recapture pending.

Close Studio, backup, verify base, extract FILE CHANGE ONLY outside Master and Replace into root. Use normal `npm run dev` to regenerate board/inventory.

## Historical notes (superseded where conflicting)

## Historical reference — superseded oleh current source

# Kisah Perantauan

DRAFT native Remotion 4.0.538 — rekonstruksi editable berdasarkan concept preview V14 + pilihan V17-C. 1080×1920, 30 FPS, 1770 frame cerita + 120 frame cover silent. Audio referensi campuran dipertahankan. Default subtitle OFF (VO Guide terpisah).

Tutup Studio, backup Master, ekstrak ZIP ke root (folder projects/kisah-perantauan). Pastikan folder belum ada. Jalankan `npm run dev` untuk sync dan provision font dari library Master. Pilih KisahPerantauan atau segment S03. Tidak install dependency baru.

Belum review-ready: native bundle/render/GUI, IK, spatial, timing kata, SFX dan listening perlu review. Gunakan referenceGain/showReferenceAudio untuk mematikan atau mengatur track campuran. Jangan gunakan sebagai stem VO atau final audio tanpa clearance dan review.

2026-12-15: Current composition 2131 frames at 30 FPS. Story S01–S12 frame ranges unchanged; S12 tail dissolves into S13 compact outro (321 frames). Legacy cover source retained but unmounted.
