# Edit asset dan layer — native Remotion Studio

Pilih layer bernama pada timeline atau preview, ubah teks/style/keyframe yang didukung. Klik Save lalu reload dan bandingkan hasil render sebelum menyebutnya editable. Nilai yang computed/diakses lewat JSX biasa tidak otomatis dapat diedit pada kanvas.

Aset video asli disimpan di `public/` add-on dan diakses melalui `staticFile('videos/<slug>/...')` setelah sync. Gunakan `src/config/narration.json` untuk VO Guide, bukan untuk subtitle final. Dokumentasikan setiap layer penting di `EDITABLE-LAYER-MAP.md`. Lihat `docs/production/EDITABLE-CONTRACT.md` di Master.

Preview motion bersih (`showSubtitles: false`); contoh guide lama hanya diagnostik, tidak wajib dibuat pada project baru. Word caption setelah rekaman aktual/ASR, typography omit dan cover silent. Jangan tumpuk guide dan word caption; naskah VO tetap utuh.

Font/ukuran/weight/lineHeight/spacing/posisi per native layer tetap literal; guide satu baris per cue, `showSubtitles` menyembunyikan tanpa layout shift. `showSafeZone` overlay Studio-only. Periksa glyph aktual dan gap min 80 px dari elemen terbawah seluruh kelompok visual termasuk supporting text, cursor dan popup di setiap frame. Gunakan overlay untuk reframe kelompok, bukan geser/perkecil caption. Font family lokal alias MG Poppins/MG Inter/MG Manrope.

## Final Caption — word-caption-v1

Gunakan native FinalCaptionLayer literal setelah apply ASR. Save/reload dan review ulang; jangan overwrite edit dengan raw. Style lock, perubahan membuat receipt stale. Lihat `docs/caption/WORKFLOW-FINAL-CAPTION.md`.
