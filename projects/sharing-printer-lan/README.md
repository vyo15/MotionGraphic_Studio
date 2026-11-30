**Status aktif 2026-11-30 — 2.415 frame / 80,50 detik / 9 segmen.** S01 129f; S02 IP Focus V2 native reconstruction; S05 359f; S07 CTA 2061–2235f; S08 2235–2415f. S06 tidak aktif: tanpa scene, VO, caption, SFX atau freeze dari S06. Transisi CTA hanya dari S05 (8f). Seluruh rekaman VO asli tetap disimpan. Sound dan caption review, native parity/GUI/render/listening belum diuji. Bagian lama di bawah adalah riwayat, bukan instruksi aktif.

# Sharing Printer — V10 aktif (2026-11-28)

**Status aktif:** S04–S05 Relaxed Opening ACC preview, 10 segmen, 2908 frame, 96,93 detik. Bagian V4 dan sebelumnya adalah riwayat.

File baru untuk Master v2.0.0. Source vector editable, tidak memakai MP4 sebagai background. Durasi 77,2 detik. Preview lama adalah referensi, bukan native hasil render.

Salin folder projects dari ZIP ke root Master, lalu `npm run sync` dan `npm run dev`. Tidak perlu mengganti Root/package/catalog. Jika folder slug sudah ada di PC, backup dan bandingkan dahulu.

Status: native GUI, Save/reload, bundling Remotion, render dan kesamaan piksel belum diuji. Scope S01–05; S06–08 tetap di SCRIPT.md.


## Patch S04–S05 (2026-11-27)
- 540 + 450 frame; preview visual ACC, rekonstruksi native belum diuji. UI layer bernama di WindowsPrinterUI.tsx dan WindowsConnectUI.tsx; Topology05, Captions04/05; scene04/05-timing.json untuk cursor dan aksi. hostAddress Props untuk ketikan UNC; bila alamat berubah, sesuaikan juga label Explorer/instalasi dan IP pada S02. SFX hanya planned/omit.
- Nama layer per komponen di editable-blueprint.json. Dialog asli overlap parent disengaja. Scene 01–03 source tidak berubah.

## Patch penutup S06–08 — 2026-11-27 (status terbaru)
Total 3111 frame / 103,7 detik. Scene 01–05 tetap byte-identical. S06 hasil (390f), S07 CTA (225f), S08 cover (180f). Gunakan `npm run sync` lalu `npm run dev`; board generated diperbarui oleh sync, tidak disertakan di patch. Komposisi `SharingPrinterLan-S06`, `-S07`, `-S08`, full `SharingPrinterLan` dan `SharingPrinterLanVOGuide`. CTA prop `ctaComment` = Aku juga pernah pakai cara ini. Cover 88%, frame thumbnail lokal 179 (global 3110). Tanpa VO/track subtitle pada cover. Native reconstruction bukan MP4 flatten. Backup jika edit lokal sesudah ZIP baseline 085802. QA status terbaru di QA-REPORT.md.

## V4 — ACC 2026-11-28 (riwayat)
10 segmen, 3317f / 110,57s. Opening 482f: Question 120f, Response 84f, demo S01 278f. ID lama utuh, S02–08 bergeser +206f tanpa perubahan durasi lokal. Thumbnail cover global 3316, lokal 179. Native QA dan VO asli pending. Jalankan sync/dev setelah backup; generated board tidak termasuk patch.

V4 silent result hold 34f, frame 448–481. Teks narasi tetap utuh.


## V10 — ACC referensi 2026-11-28
Opening 560f: Question 198f, Response 84f, Demo 278f; full 3395f (113,17s), 10 segmen. +78f untuk seluruh segmen/cue/guide setelah question; local timing, VO dan WAV tetap. Demo source asli +112px screen, headline mengikuti objek (gap referensi ~95px), S02 mengikuti V10 selama 36f (+112→+80px), lalu settle ke posisi asli sampai 78f. Silent hold demo frame 526–559, cover thumbnail lokal 179/global 3394. Native parity/GUI/listening pending. Lima teks baru (tiga tanda tanya, dua headline) + satu coral target; tidak ada raster bake.

**Riwayat — Continuous VO ACC:** 3383f (112,77s); question 186f (6,2s), response 84f, demo 278f; opening 548f. Full VO kontinu mulai 212f, batas demo 270f, akhir sequence 382f; cover hero terakhir 3382f (lokal 179). Catatan angka lama adalah riwayat. Hold akhir Wi-Fi dipangkas 12f, tanpa mengubah waveform, reveal/resolve, scene lain atau local cue. Native/listening final belum diuji.

**S03 ACC update:** keycaps (Shortcut03.tsx) frame 84–128, Run frame 129, typing 144–264, OK 349; source timing `scene03-timing.json`. Command Style 13 satu baris mengikuti `runCommand` Props (bukan native text-editable), keycaps/guide posisi dan layer native; frame-based animation source editable. Native GUI Save/reload belum diuji.

**Riwayat — S03 VO lengkap:** 3353f, S03 690f (23s); intro ACC 0–401f tetap, tail WAV 401–657f, hasil hold sampai 690f. S04–08 geser global -116f saja. Cover hero global 3352/lokal 179. Sync provisional; native/listening review pending.

**Riwayat — opening pacing review:** Q 100f, R 58f, demo 278f (global 158f), full 3241f (108,03s). Continuous VO start global 100f, no gap at demo boundary 158f, original WAV unchanged. S02–S08 local timing unchanged, all later starts/cues -112f. Cover hero 3240f. New timing pending review.

**Riwayat — ACC preview S01–S02 dan subtitle rekaman (2026-11-29):** Q 100f, R 58f, demo 150f, S02 330f, S03 690f; full 3113f (103,77s). S02 global 308f, S03 global 638f, cover hero 3112f. Continuous VO start 100f dan split 158f tetap. LAN/paper cue global 192/241f. S02 guide sesuai preview; S03 guide satu baris, diam saat command/hold; S04–S07 guide tetap draft, S08 silent. Native QA, ASR baru dan Final ACC belum ada.

**Aktif — S04–S05 Relaxed Opening ACC (2026-11-29):** S04 1328–1723f (395f), S05 1723–2113f (390f), total 2908f (96,93s), cover hero 2907f. VO candidate exact preview, original+EDL retained, phrase guide provisional. S06–S08 shift -205f globally; local motion unchanged. Native QA, ASR, Sound/Final ACC pending.

**Aktif — S06–S07 V4 preview ACC (2026-11-29):** S06 2113–2433f (320f), S07 2433–2651f (218f), S08 2651–2831f, total 2831f (94,37s). Seluruh VO telah terpasang. S06 teks draft historis belum terverifikasi terhadap rekaman baru; guide playback OFF sampai ASR. S07 guide frasa provisional. Audio C exact preview, EDL dan original disimpan. Native motion audit, ASR, Sound/Final ACC pending.


**Aktif — Natural S06 + Selective Click ACC (2026-11-29):** 2831f (94,37s), scene durations unchanged. S06 active `s06-vo-original-clean.wav` exact approved gain-only uncut recording, 224640 samples / 48k PCM24 / 4.68s, global playback 2185–2326 exclusive. V4 stretched WAV retained as historical, never active; no EQ, additional stretch, pitch or gap. Pilot caption 150 words; S06 inverse EDL proposal uses prior Whisper and requires fresh ASR on current WAV; no final caption receipt. Nine native red highlight targets (4+4+1 S03–S05); S06 none. User approved preview, native render/GUI and Sound/Final ACC pending. `npm run dev` refreshes generated files and Auto VO ASR.
