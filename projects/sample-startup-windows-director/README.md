# Buka File & Aplikasi Otomatis Saat Login Windows — editable

Master 2.0.0 / Remotion 4.0.538; legacy design + studio-direct-v4. ID `SampleStartupWindowsDirector`, slug `sample-startup-windows-director`. 1080×1920 / 30 fps / 2445 frames / 81,5s. Tidak ada perubahan duration, offset, coverFrame, project lain atau Master.

- S01–S04 visual ACC referensi (native review pending). S01 konflik catatan no-icon vs empat tanda tanya aktual dipertahankan untuk verifikasi.
- S02 VO draft disesuaikan dengan klik kanan, Show more options, Send to, Desktop (create shortcut). Waktu guide masih perkiraan, bukan ASR.
- S05 draft: hasil login/Excel dan CTA fokus tanpa tiga kartu aplikasi. S06 draft: mini-demo silent menuju hero. Hook dan CTA VO ACC tidak berubah.
- Preview default clean: `showSubtitles:false`. VOGuide khusus tetap tersedia; untuk guide literal legacy di full/segment, aktifkan `showVoGuide:true` dan `showSubtitles:true`. `showSfx` dan `sfxGain` mengontrol satu track SFX full/segment. VO review S01–S05 aktif pada `voiceEnabled:true`; belum sync/ACC. Tidak ada final caption, dan sound belum ACC.
- Audio legacy masih WAV dan gain playback lama; file/source legal CC0 baru menunggu audition. Kontrak production baru tidak diklaim aktif. Native GUI/render/listening belum diuji.

## Operasional
Tutup Studio, backup folder target, cocokkan SHA base sesuai manifest delivery lalu copy **hanya file yang berubah** ke root Master. Jalankan `npm run dev` untuk sync dan review. Jangan edit generated Root/catalog/mirror/board manual. Jangan menjadikan SRT lama sebagai final caption atau finishing editor kedua. Lihat `PROJECT-SCOPE.md`, `SCRIPT.md`, `STORYBOARD.md`, `PANDUAN-EDIT-ASSET.md`, `QA-REPORT.md`, dan `production/SOUND-PLAN.md`. README patch bertanggal adalah bukti historis, bukan aturan aktif.


**2026-12-02 retime review:** current timing is manifest + production/retime-review-map.json; older timings above historical. `showReviewCaptions:true` enables native ASR review when `showSubtitles:false` and VO enabled; `showSubtitles:true` switches to rehearsal guide. No final caption migration/ACC. S01 ASR missing last question and answer; script retained.
