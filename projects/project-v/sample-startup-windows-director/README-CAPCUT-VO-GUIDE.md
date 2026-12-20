# VO Guide legacy — panduan latihan, bukan caption final

Source naskah `src/config/narration.json`; cue per frasa `src/config/vo-subtitle-cues.json`; SRT Full/S02 dan S04 existing adalah ekspor panduan sementara. S02 telah diperbarui untuk urutan menu Windows 11. Teks cue native dan SRT diselaraskan; tidak berasal dari rekaman atau ASR.

- Preview motion default bersih (`showSubtitles:false`). Komposisi `SampleStartupWindowsDirectorVOGuide` untuk latihan memakai narration melalui overlay Master; internal subtitle legacy otomatis OFF dalam komposisi guide. Untuk guide native pada komposisi biasa/segment, aktifkan `showVoGuide:true` + `showSubtitles:true`; guide S03/S04 yang ACC tetap tersedia.
- `showDraftCaptions` bukan switch guide. `showSfx:false` untuk audition preview tanpa SFX. Cover selalu tanpa guide.
- SRT bernama CAPCUT adalah handoff historis, tidak menjadi workflow finishing kedua. Rekam VO setelah visual ACC, gunakan workflow VO dan caption Master; jangan burn-in guide pada final atau menerapkan caption dari timing perkiraan.
- Edit literal native perlu selaras dengan JSON/SRT; GUI Save/reload belum diuji. Guide legacy Arial 39px dan posisi lama dipertahankan pada scene ACC, bukan standar video baru.

## Patch 2 — panduan generation

Lihat `production/VO-GUIDE-VOXCPM2.md` untuk VO asli, kontrol VoxCPM2 lengkap, A/B/C, preflight, anchor visual dan handoff. Semua kandidat hanya review; tidak mengubah narration atau ACC. Rekam produksi setelah visual ACC; retime dari audio aktual.

S01 VO review: `voiceEnabled:true` plays the supplied recording on full and S01 segment; set false to practice with legacy guide timing. Guide timings are NOT aligned to the recording. Use Master dev/zip handoff for ASR evidence before retiming.

S02 VO review: `voiceEnabled:true` plays the combined source WAV on full (frame 855) and S02 segment (frame 0); 377-frame playback window, no retiming. Draft guide adds pun to match supplied recording label; guide/SRT timings remain provisional, not ASR.

S03/S04 VO review: `voiceEnabled:true` plays S03 at full frame 1335 and S04 at 1635 (segment local frame 0), windows 160 and 131 frames. Existing draft guide timing is not ASR alignment; S05 pending.

S05 VO review: combined 10.152s at full frame 1905 / segment frame 0, 305-frame window. Result draft label update only; CTA text unchanged. All spoken scenes recorded for review; no actual retime. S06 silent.


**2026-12-02 retime review:** current timing is manifest + production/retime-review-map.json; older timings above historical. `showReviewCaptions:true` enables native ASR review when `showSubtitles:false` and VO enabled; `showSubtitles:true` switches to rehearsal guide. No final caption migration/ACC. S01 ASR missing last question and answer; script retained.
