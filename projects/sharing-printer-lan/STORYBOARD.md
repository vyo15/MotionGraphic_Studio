**Status aktif 2026-11-30 — 2.415 frame / 80,50 detik / 9 segmen.** S01 129f; S02 IP Focus V2 native reconstruction; S05 359f; S07 CTA 2061–2235f; S08 2235–2415f. S06 tidak aktif: tanpa scene, VO, caption, SFX atau freeze dari S06. Transisi CTA hanya dari S05 (8f). Seluruh rekaman VO asli tetap disimpan. Sound dan caption review, native parity/GUI/render/listening belum diuji. Bagian lama di bawah adalah riwayat, bukan instruksi aktif.

# Storyboard aktif & rencana

| Scene | Durasi | VO | Visual/Aksi | Animasi | Editable | Sound | Status |
|---|---:|---|---|---|---|---|---|
| S01-Question | 3,33s | Printer kamu belum punya fitur Wi-Fi? | tipografi per frasa | soft fade, bold, coral Wi-Fi, Focus & Resolve, hold | 6 teks native + coral | VO clean, start 9f; SFX omit | V10 ACC referensi; compact transition review |
| S01-Response | 1,93s | Tenang, ternyata ada cara | tipografi respons | reveal, reflow, fade | 2 teks native | VO kontinu; segment lokal 0f | V4 ACC; sync provisional |
| S01 | 4,30s | supaya satu printer bisa digunakan oleh beberapa komputer. | printer biasa, dua PC, headline, hasil cetak | retime 1,3x, path, hold | PC, kabel, printer, headline, 2 subtitle | 2 cue asli + VO kontinu; segment lokal 0f | V10 ACC referensi; sync provisional |
| S02 | 11s | SCRIPT | fitur sharing, IP kedua PC | shared element, contextual topic hold | ikon, IP, kabel, dua headline | cue asli | V13 ACC referensi |
| S03 | 23s | Intro ACC referensi; tail rekaman/sync provisional | zoom host → keycaps 2D → Run → direct command → Network Center → sharing/save | key press sebelum UI, typing + hold, menu retimed sesuai VO | keycaps, command guide, UI, cursor, subtitle | VO intro + tail clean, typing dan klik; shortcut omit | ACC opening reference, native review |
| S04 | 13,17s | SCRIPT | Devices and Printers → Printer Properties → Sharing → OK | cursor click | UI, dialog, cursor, cue | planned | referensi visual ACC |
| S05 | 11,97s | SCRIPT | Win+R, UNC, Connect, instalasi | natural typing | desktop, Run, Explorer, cursor, cue | planned | referensi visual ACC |
| S07 | 5,80s | SCRIPT | bubble percakapan → printer → komentar Aku juga pernah pakai cara ini. | fade, reflow, natural typing, hold; tanpa slide/getar | bubble, avatar, printer, teks Props, caret, ikon kirim, subtitle | planned/omit | VO dan visual referensi ACC |
| S08 | 6s | silent | mini-demo LAN/USB dan cetak → Sharing Printer Tanpa Wi-Fi, skala 88% | fade, progressive reveal, hero hold | monitor, kabel, printer, judul per baris, scale | planned/omit | ACC referensi |

Timing aktif 2908 frames (96,93s); S01–S05 VO tersedia, S06–S07 belum rekaman; S08 silent.


## V10 — ACC referensi 2026-11-28
Opening 560f: Question 198f, Response 84f, Demo 278f; full 3395f (113,17s), 10 segmen. +78f untuk seluruh segmen/cue/guide setelah question; local timing, VO dan WAV tetap. Demo source asli +112px screen, headline mengikuti objek (gap referensi ~95px), S02 mengikuti V10 selama 36f (+112→+80px), lalu settle ke posisi asli sampai 78f. Silent hold demo frame 526–559, cover thumbnail lokal 179/global 3394. Native parity/GUI/listening pending. Lima teks baru (tiga tanda tanya, dua headline) + satu coral target; tidak ada raster bake.

S01-R/S01: VO full kontinu 5,64s mulai global 224f, tanpa gap pada batas 282f. Segment editor memakai dua potongan asli bertetangga (58f kandidat). Subtitle dan headline kedua maju 5f mengikuti VO demo. Durasi scene, topology/SFX tetap; listening/word-level/native QA pending.

**Riwayat — Continuous VO ACC:** 3383f (112,77s); question 186f (6,2s), response 84f, demo 278f; opening 548f. Full VO kontinu mulai 212f, batas demo 270f, akhir sequence 382f; cover hero terakhir 3382f (lokal 179). Catatan angka lama adalah riwayat. Hold akhir Wi-Fi dipangkas 12f, tanpa mengubah waveform, reveal/resolve, scene lain atau local cue. Native/listening final belum diuji.

**Update S03:** 3469f (115,63s); opening S03 preview 401f; sisa S03 405f dari frame lama 315–719, +86f global S04–S08.

**Riwayat S03 VO:** 690f; tail 401–657f, menu click 464/528/587/646; final hold hingga 690f. Seluruh S04+ local timing tetap.

**Riwayat — opening pacing review:** Q 100f, R 58f, demo 278f (global 158f), full 3241f (108,03s). Continuous VO start global 100f, no gap at demo boundary 158f, original WAV unchanged. S02–S08 local timing unchanged, all later starts/cues -112f. Cover hero 3240f. New timing pending review.

**Riwayat — ACC preview S01–S02 dan subtitle rekaman (2026-11-29):** Q 100f, R 58f, demo 150f, S02 330f, S03 690f; full 3113f (103,77s). S02 global 308f, S03 global 638f, cover hero 3112f. Continuous VO start 100f dan split 158f tetap. LAN/paper cue global 192/241f. S02 guide sesuai preview; S03 guide satu baris, diam saat command/hold; S04–S07 guide tetap draft, S08 silent. Native QA, ASR baru dan Final ACC belum ada.

**Aktif — S04–S05 Relaxed Opening ACC (2026-11-29):** S04 1328–1723f (395f), S05 1723–2113f (390f), total 2908f (96,93s), cover hero 2907f. VO candidate exact preview, original+EDL retained, phrase guide provisional. S06–S08 shift -205f globally; local motion unchanged. Native QA, ASR, Sound/Final ACC pending.

**Aktif — S06–S07 V4 preview ACC (2026-11-29):** S06 2113–2433f (320f), S07 2433–2651f (218f), S08 2651–2831f, total 2831f (94,37s). Seluruh VO telah terpasang. S06 teks draft historis belum terverifikasi terhadap rekaman baru; guide playback OFF sampai ASR. S07 guide frasa provisional. Audio C exact preview, EDL dan original disimpan. Native motion audit, ASR, Sound/Final ACC pending.
