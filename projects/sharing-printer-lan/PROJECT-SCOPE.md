**Status aktif 2026-11-30 — 2.415 frame / 80,50 detik / 9 segmen.** S01 129f; S02 IP Focus V2 native reconstruction; S05 359f; S07 CTA 2061–2235f; S08 2235–2415f. S06 tidak aktif: tanpa scene, VO, caption, SFX atau freeze dari S06. Transisi CTA hanya dari S05 (8f). Seluruh rekaman VO asli tetap disimpan. Sound dan caption review, native parity/GUI/render/listening belum diuji. Bagian lama di bawah adalah riwayat, bukan instruksi aktif.

# Scope

- Master 2.0.0; sharing-printer-lan / SharingPrinterLan.
- 1080×1920 / 30fps / 2908 frame, 10 segmen (S01-Question, S01-Response, S01–08).
- S06–08 terdaftar. Rekaman/sinkronisasi dan final QA masih menunggu.
- Pertahankan VO dan referensi preview ACC. Windows 10, trusted private network. IP contoh; tidak perlu mengganti IP bila sudah satu LAN.
- Semua bentuk asli direkonstruksi vector JSX; kesamaan dengan MP4 referensi dan UI Windows asli belum teruji native. Tidak ada perubahan engine.

- Keputusan user 2026-11-28: durasi mengikuti VO, demonstrasi, ruang baca, intonasi dan hold; tidak mempercepat scene hanya untuk mengejar durasi sebelumnya.

- Review design v2.1 atas permintaan user: Poppins editorial, Inter 36/500 guide screen-space, komposisi scale 0.8 (center X520); ID/timing/VO/ACC asli dipertahankan. Dua opening merupakan teks VO itu sendiri (tanpa guide duplikat). Legacy designContract dipertahankan karena gate compact mengharuskan guide terpisah di semua beat spoken; exception opening ACC. Font lokal dari library/fonts/official milik Master, jangan unduh ulang atau timpa aset. Layout opening V10 ACC referensi; scene lain tidak diberi ACC baru.


## V10 — ACC referensi 2026-11-28
Opening 560f: Question 198f, Response 84f, Demo 278f; full 3395f (113,17s), 10 segmen. +78f untuk seluruh segmen/cue/guide setelah question; local timing, VO dan WAV tetap. Demo source asli +112px screen, headline mengikuti objek (gap referensi ~95px), S02 mengikuti V10 selama 36f (+112→+80px), lalu settle ke posisi asli sampai 78f. Silent hold demo frame 526–559, cover thumbnail lokal 179/global 3394. Native parity/GUI/listening pending. Lima teks baru (tiga tanda tanya, dua headline) + satu coral target; tidak ada raster bake.

**Riwayat — Continuous VO ACC:** 3383f (112,77s); question 186f (6,2s), response 84f, demo 278f; opening 548f. Full VO kontinu mulai 212f, batas demo 270f, akhir sequence 382f; cover hero terakhir 3382f (lokal 179). Catatan angka lama adalah riwayat. Hold akhir Wi-Fi dipangkas 12f, tanpa mengubah waveform, reveal/resolve, scene lain atau local cue. Native/listening final belum diuji.

**Riwayat S03 full VO:** 3353f; scene S03 local 690f, S04+ global -116f; cover hero 3352f. Intro/ACC luar scope tidak berubah.

**Riwayat — opening pacing review:** Q 100f, R 58f, demo 278f (global 158f), full 3241f (108,03s). Continuous VO start global 100f, no gap at demo boundary 158f, original WAV unchanged. S02–S08 local timing unchanged, all later starts/cues -112f. Cover hero 3240f. New timing pending review.

**Riwayat — ACC preview S01–S02 dan subtitle rekaman (2026-11-29):** Q 100f, R 58f, demo 150f, S02 330f, S03 690f; full 3113f (103,77s). S02 global 308f, S03 global 638f, cover hero 3112f. Continuous VO start 100f dan split 158f tetap. LAN/paper cue global 192/241f. S02 guide sesuai preview; S03 guide satu baris, diam saat command/hold; S04–S07 guide tetap draft, S08 silent. Native QA, ASR baru dan Final ACC belum ada.

**Aktif — S04–S05 Relaxed Opening ACC (2026-11-29):** S04 1328–1723f (395f), S05 1723–2113f (390f), total 2908f (96,93s), cover hero 2907f. VO candidate exact preview, original+EDL retained, phrase guide provisional. S06–S08 shift -205f globally; local motion unchanged. Native QA, ASR, Sound/Final ACC pending.

**Aktif — S06–S07 V4 preview ACC (2026-11-29):** S06 2113–2433f (320f), S07 2433–2651f (218f), S08 2651–2831f, total 2831f (94,37s). Seluruh VO telah terpasang. S06 teks draft historis belum terverifikasi terhadap rekaman baru; guide playback OFF sampai ASR. S07 guide frasa provisional. Audio C exact preview, EDL dan original disimpan. Native motion audit, ASR, Sound/Final ACC pending.


**Aktif — Natural S06 + Selective Click ACC (2026-11-29):** 2831f (94,37s), scene durations unchanged. S06 active `s06-vo-original-clean.wav` exact approved gain-only uncut recording, 224640 samples / 48k PCM24 / 4.68s, global playback 2185–2326 exclusive. V4 stretched WAV retained as historical, never active; no EQ, additional stretch, pitch or gap. Pilot caption 150 words; S06 inverse EDL proposal uses prior Whisper and requires fresh ASR on current WAV; no final caption receipt. Nine native red highlight targets (4+4+1 S03–S05); S06 none. User approved preview, native render/GUI and Sound/Final ACC pending. `npm run dev` refreshes generated files and Auto VO ASR.
