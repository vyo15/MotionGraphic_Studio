> **CURRENT SOUND REVIEW:** Living Editorial D implementation candidate, 1820f unchanged; new music and motion cues, no per-cue Sound ACC; prior no-BGM baseline below.

> **CURRENT PACING REVIEW:** REVIEW 2026-11-29: 1820 frames / 60.67s. V3 timing from latest preview; no BGM. Selected VO PCM unchanged at 1x, boundary padding adjusted. Previous 9 SFX review choices retained, timing remapped; no new sound selection or ACC. Cover silent. ASR/listening/native QA pending.

# Scope aktif — 2026-11-29

11 scene, 1820 frame, 60.67 detik, 1080x1920/30fps. S03 replacement review; no new ACC.

| Scene | Frame [start,end) | Detik | VO asli | Status |
|---|---|---|---|---|
| S01Ketiduran | 0–155 | 5.17 | Pernah nggak sih ketiduran pas lagi nonton, tapi laptopnya masih nyala semalaman? | Visual ACC sebelumnya; layout review / VO teks ACC |
| S02Download | 155–299 | 4.80 | Atau malah sebaliknya, udah ngantuk, tapi download belum selesai? | Visual ACC sebelumnya; layout review / VO teks ACC |
| S03Pertanyaan | 299–380 | 2.70 | Emang ada solusinya? | Visual ACC sebelumnya; layout review / VO teks ACC |
| S04Solusi | 380–533 | 5.10 | Tenang, kamu bisa atur laptop biar mati sendiri secara otomatis. | Visual ACC / VO teks ACC |
| S05RunKlikOK | 533–749 | 7.20 | Caranya gampang. Tekan Windows + R, lalu ketik perintah ini, lalu klik OK. | Visual ACC / VO teks ACC |
| S06MatchMove | 749–854 | 3.50 | Nah, sekarang kita lihat cara kerjanya. | Visual ACC / VO teks ACC |
| S07CaraKerjanya | 854–1175 | 10.70 | Slash es artinya shutdown. Slash te untuk timer. Nah, kalau mau atur waktunya, tiga ribu enam ratus berarti satu jam, karena satuannya detik. | Visual ACC / VO teks ACC |
| S08KalauNggakJadi | 1175–1310 | 4.50 | Kalau nggak jadi? Tenang, shutdown-nya bisa dibatalkan. | Visual ACC / VO teks review |
| S09BatalkanShutdown | 1310–1514 | 6.80 | Buka Run lagi, ketik shutdown slash a. Jadwal shutdown berhasil dibatalkan. | Visual ACC / VO teks review |
| S10CTA | 1514–1670 | 5.20 | Kalau kamu punya cara lain yang lebih praktis, coba share di kolom komentar! | Dipilih / VO teks review |
| S11CoverReels | 1670–1820 | 5.00 | Silent | Dipilih / Silent |

## Arsip historis — bukan scope atau timing aktif

# Project Scope — Shutdown Otomatis (Scene 01–05)

ID: `ShutdownOtomatisHookRealistis`  
Slug: `shutdown-otomatis-hook-realistis`  
Master: MotionGraphic Studio v1.8.1 / Remotion 4.0.538  
Format: 1080×1920, 30 FPS, 1.140 frame / 38 detik.

Scene 01–04 sudah ACC dan **source aslinya tidak diubah** pada revisi ini.
Scene 05 telah dipilih pengguna dari 5 alternatif: **nomor 02, Swiss Motion** (7,5 detik); dibangun sebagai layer React/SVG native editable. Scene 06–07 belum dibangun.

Naskah VO 01–07 sudah ACC; rekaman VO final belum ada. Subtitle preview tanpa blok hitam. Jangan mengubah Scene 01–04, Master core, atau project Easy2Boot untuk perubahan Scene 05.

Delivery setiap revisi: FILE CHANGE ONLY, ZIP top-level `shutdown-otomatis-hook-realistis/` siap ekstrak→copy ke `projects/`→Merge, hanya file baru/berubah. Backup edit lokal dahulu; copy-paste tidak melakukan cek checksum otomatis.
