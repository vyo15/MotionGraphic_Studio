# Panduan edit

- Pilih komposisi segmen `PCUnlockerRecoveryReels-S01` hingga `PCUnlockerRecoveryReels-S12` untuk mengedit, bukan full timeline. Komponen segmen sama dengan full.
- `src/scenes/Scene02.tsx`: foto 1–3, label masing-masing, file DOCX/XLSX, kartu Windows Setup, ikon, pertanyaan dan tiap subtitle mempunyai layer bernama terpisah.
- Posisi, skala, opacity, ukuran, rotasi, warna, easing, timing di JSX inline. Ilustrasi di `src/components/Artwork.tsx` berisi bentuk SVG biasa; jalur/warna internal source-editable, bukan dijanjikan native-draggable per path.
- `src/config/narration.json`: naskah/timing VO Guide. Subtitle literal independen di masing-masing scene; jika mengubah wording/timing di Studio, samakan narration JSON agar guide konsisten.
- `showSubtitles`, `showVoGuide`, `showSfx`, `backgroundColor`, `sfxVolume` tersedia sebagai props. Audio SFX preview dipotong per scene di `public/audio/sfx/`. Tidak ada VO rekaman.
- Uji pilih layer → ubah posisi atau teks → Save → reload → preview → render sebelum menganggap native editability teruji.

Layer native dideklarasikan: 304 teks + 217 visual. Status GUI belum diuji. Revisi per scene; tidak ada master file yang diganti.

### Scene 03 — Panel Alert (05)
Buka `PCUnlockerRecoveryReels-S03`. Foto, label, file, panel, ikon, outline, badge merah, kedua garis silang dan dua subtitle merupakan target tersendiri. Badge memuat dua garis silang; transform badge memindahkan keduanya. Ubah onset di keyframe opacity/scale dan `Sequence from={51}` bersamaan untuk menjaga sinkron tetot. Audio `s03-panel-alert.wav` berdurasi 12 frame; SFX bisa dimatikan lewat showSfx. Tidak ada VO rekaman.

### Scene 04 — Icon Spotlight / Soft Scale-Up
Buka `PCUnlockerRecoveryReels-S04`. 8 target independen: background, spotlight, ikon, judul, fungsi, aksen coral, dua subtitle. Logo dapat diubah posisi/ukuran/opacity/scale pada layer Ikon pemulihan; warna dan path komponennya dapat diedit di `public/images/pcunlocker-vector.svg` (SVG source, bukan tiap path sebagai handle GUI). Logo masuk frame 18–48, nama 81–99. Untuk memindah komposisi, geser layer visual masing-masing dengan offset sama; subtitle tetap di zona bawah. Aset dan cue audio S04 sebelumnya dipertahankan. Timing VO tetap 0–81 / 81–150.

### Scene 05 — Soft Connected
Buka `PCUnlockerRecoveryReels-S05`. 14 teks dan 15 visual independen dideklarasikan. Ikon kontinu mengacu SVG yang sama dengan S04; di frame 0 ukuran/posisi cocok dengan pose S04 final. Jika posisi S04 diedit lagi, samakan pose awal S05. Edit body laptop 720×434 dan layar 640×366 secara selaras agar screen tidak keluar bezel. File ISO, lipatan, ikon, judul, flashdisk, label, panah, indikator, laptop, layar, ilustrasi recovery dan subtitle mempunyai target bernama. Path internal SVG editable dari source, bukan handle GUI tiap path. Timing animasi inline interpolate; audio cue mengikuti WAV dan props. Jangan mengubah VO Guide tanpa menyamakan narration JSON.

### Scene 06–10 — Fullscreen UI
Buka segmen S06–S10. Layar PCUnlocker / Windows merupakan simulasi editorial, tanpa bingkai laptop setelah S05. Setiap elemen tabel, label, dialog, tombol, subtitle dan pointer memiliki target independen; tidak memakai MP4 sebagai layer. Jendela aplikasi 960 px, tombol tidak berubah ukuran ketika diklik. S07/S08: hotspot pointer SVG ada di ujung panah; koordinat, ukuran dan keyframe inline dapat diedit. Selaraskan posisi UI dan dialog antar scene bila menggeser layer. S07–08 menggunakan audio dari preview yang di-ACC; S09–10 masih review. Jika mengubah VO, samakan subtitle dan narration.json. Sumber SVG internal dapat diedit sebagai source, bukan setiap path sebagai handle GUI.

S10 V4: edit layer login, desktop, Explorer dan galeri di Scene10.tsx; pose login akhir S09 harus tetap sama. S10 303 frame; ubah timing subtitle, audio dan manifest secara konsisten bila mengubah durasi. Kamera/grup animasi source-editable; drag/Save/reload belum diverifikasi.

### Scene 11–12 — CTA 04 dan Connected Cover ACC
Buka `PCUnlockerRecoveryReels-S11` (270 frame) dan `PCUnlockerRecoveryReels-S12` (120 frame). S11: 6 layer teks literal dan 11 visual native bernama (bubble, dua bagian ekor, avatar tiga bagian, tiga garis, dua bagian pesawat kertas). Teks VO tampil di area utama, bukan subtitle tambahan. `showSubtitles` dan `showVoGuide` mematikan tipografi VO; ilustrasi tetap terlihat. Ubah style inline, posisi/warna/ukuran dan keyframe langsung di source/Studio bila didukung. Jika mengubah satu bagian ilustrasi, jaga relasi posisi dengan bagian lain. Samakan teks dan timing dengan `src/config/narration.json`, `src/config/vo-subtitle-cues.json`, SRT; tidak ada rekaman asli.
S12: tiga SVG cover asli masing-masing punya layer, plus tiga teks terpisah. Path SVG internal source-editable, bukan tiap path handle GUI. Awal S12 membawa pose S11 frame 269 melalui Freeze dan opacity parent (source-editable); setelah frame 17 hanya cover. Full dan segment memakai scene yang sama. Hold hero 63–119, thumbnail frame global 2163. Tidak ada SFX aktif pada penutup sesuai preview. GUI Save/reload belum diuji.

### S10 — Technical continuity fix (2026-11-26)
- Lima ilustrasi galeri ada di `public/images/gallery-*.svg`. Ganti file SVG sesuai nama dan viewBox; `npm run sync` menyalin ke mirror.
- Tiap kartu mempunyai 3 target native independen: card, artwork, label. Posisi dan motion grup bersama didefinisikan pada div pembungkus Scene10.tsx (source-editable); posisi/ukuran masing-masing bagian tetap target native. Jangan mengubah opacity grup untuk memaksa layer terlihat sebelum fase aktif.
- S04/S06/S11 menggunakan pose scene sebelumnya melalui Freeze tanpa subtitle/SFX lama, hanya pada handoff; edit di scene sumber.
- Durasi S10 tetap 303 frame; jika mengubah durasi lagi, sesuaikan manifest, Video, narration, cue dan sound bersama-sama.


### S06 — Clean Match Cut (Style 01 ACC, 27 November 2026)
Buka `PCUnlockerRecoveryReels-S06` pada f4–24. Pilih `S06 — Match Cut camera` untuk grup zoom; scale inline 0.94→1 dan easing dapat diubah di source `src/scenes/Scene06.tsx`. UI/label/subtitle tetap callsite Interactive independen. Laptop pada f0–3 adalah Freeze pose terakhir S05; edit laptop di komposisi S05. Batas cut f4 memakai conditional source agar kedua layar tidak bertumpuk; bila diubah, sesuaikan awal keyframe zoom. Kamera fokus lanjutan tetap di `src/components/FocusCamera.tsx`; jangan mengubah pose S06 akhir tanpa menyesuaikan S07. Native GUI keyframe/Save/reload belum diuji.

### S07–S08 — Continuous Camera Flow ACC (2026-11-27)
Buka segmen `PCUnlockerRecoveryReels-S07` / `PCUnlockerRecoveryReels-S08`. Target UI, pointer, dialog, highlight dan subtitle tetap native callsite terpisah. `src/components/FocusCamera.tsx`: keyframe sumber kamera bersama, relatif awal S06, f276–326 (50 frame); kamera settle sebelum dialog S07 masuk pada f154. Opacity/scale grup dialog dikelola di Scene07/08, close S08 f128–144. Kamera/grup adalah source-editable, bukan handle GUI yang telah teruji; layer anak tetap memiliki target masing-masing. Jaga pose S06/S09 dan timing cue; audio preview dipertahankan, listening/VO sync pending.

## Compact B — current controls
`showFinalCaptions` controls native `Final Caption` in `src/components/FinalCaptionTrack.tsx` (118 candidate groups). `showVoGuide`/`showSubtitles` default OFF; enable both only after disabling word caption. S11 CTA typography is now independent of the guide flag. Original keyframes for S08/S10/S11 use explicit piecewise local clock maps; edit timing in scope and keep SFX/VO/guide/manifest in sync. Cover frame 1868. Earlier time/guide descriptions above are historical. Font setup and pending verification: `production/COMPACT-B-REVIEW.md`.
