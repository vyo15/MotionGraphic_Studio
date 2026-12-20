# VO Guide VoxCPM2 — Buka File & Aplikasi Otomatis

Status: **DRAFT / ALL SPOKEN SCENES RECORDED FOR REVIEW**, bukan audio ACC atau sinkronisasi. Sumber: backup 20261202-130553 + Patch 1 SHA-256 terverifikasi. Master v2.0.0, VOXCPM2 Generation Guide Lock v1.0. Update S02: draft VO mengikuti label rekaman (pun); visual ACC, sound, dan timeline tetap. S01–S05 review recording tersedia; sync pending. Rekam produksi setelah review visual ACC sesuai scope; S05–S06 masih draft dan konflik S01 belum selesai.

## Status lengkap

| Scene | Waktu visual | VO TEKS | VISUAL | REKAMAN/SYNC | FINAL |
|---|---|---|---|---|---|
| S01 | 0.00–28.50 dtk | ACC | ACC_REFERENCE_PENDING_NATIVE_QA | Rekaman review tersedia / belum sync | Belum ACC |
| S02 | 28.50–44.50 dtk | DRAFT | ACC_REFERENCE_PENDING_NATIVE_QA | Rekaman review tersedia / belum sync | Belum ACC |
| S03 | 44.50–54.50 dtk | DRAFT | ACC_REFERENCE_PENDING_NATIVE_QA | Rekaman review tersedia / belum sync | Belum ACC |
| S04 | 54.50–63.50 dtk | DRAFT | ACC_REFERENCE_PENDING_NATIVE_QA | Rekaman review tersedia / belum sync | Belum ACC |
| S05 | 63.50–76.50 dtk | CTA ACC / hasil DRAFT | DRAFT | Rekaman review tersedia / belum sync | Belum ACC |
| S06 | 76.50–81.50 dtk | none | DRAFT | Silent (tanpa VO) | Belum ACC |

## Setting bersama — satu kali

Controllable Voice Cloning, reference audio asli yang sama; Ultimate Cloning OFF, CFG 2.0, Text Normalization OFF, Reference Enhancement OFF jika audio bersih. LocDiT Steps 10 dan seed tetap **hanya bila tersedia**. A/B/C memakai setting identik; hanya Target Text berubah. Reference audio tidak tersedia di backup project ini. Ini baseline eksperimen Master, bukan jaminan kualitas atau bukti setting UI aktual. Jangan re-clone TTS.

Hitung gabungan = panjang Full Control Instruction + panjang Target Text + 2. Target <1000 karakter, batas demo yang pernah dilaporkan 1200 (bukan universal). A/B/C hanya varian baca; sumber narration/caption tidak berubah. Tidak ada timestamp kata atau gap terukur sebelum audio.

## S01 — Hook — Buka satu-satu? (0.00–28.50 dtk)

**VO asli (verbatim):**

Pernah nggak sih kepikiran, gimana kalau setiap mulai kerja, semua aplikasi langsung kebuka sendiri tanpa harus buka satu-satu? Kayaknya praktis banget, kan? Tapi... emang bisa? Jawabannya bisa!

Beat silent 23,70–28,50 detik: title cara, tanpa VO tambahan. Generate pertanyaan dan jawaban sebagai satu continuous take; jangan baca seolah setiap cue harus selesai tepat pada frame draft.

**Special Instruction (EN):** Open with genuine curiosity, stress “langsung kebuka sendiri”, rise gently on both questions, then answer with warm confidence. Keep the question-to-answer pause short and finish decisively.

**Full Control Instruction — 611 karakter:**

```text
Natural Indonesian podcast host and technology educator. Relaxed, warm, confident, energetic, and engaging. Moderate conversational pace, expressive pitch variation, clear articulation, natural word stress, and short meaningful pauses. Avoid rushing, mumbling, monotone speech, and exaggerated emotions. Preserve the reference speaker's vocal identity, timbre, natural pitch range, speaking style, and Indonesian accent. Open with genuine curiosity, stress “langsung kebuka sendiri”, rise gently on both questions, then answer with warm confidence. Keep the question-to-answer pause short and finish decisively.
```

**Target Text A — Natural — 194 karakter; gabungan 807:**

```text
Pernah nggak sih kepikiran, gimana kalau setiap mulai kerja, semua aplikasi langsung kebuka sendiri tanpa harus buka satu-satu? Kayaknya praktis banget, kan? Tapi... emang bisa? Jawabannya bisa!
```

Alirkan pertanyaan pertama; jeda alami setelah tanda tanya.

**Target Text B — Expressive — 193 karakter; gabungan 806:**

```text
Pernah nggak sih kepikiran, gimana kalau setiap mulai kerja, semua aplikasi langsung kebuka sendiri, tanpa harus buka satu-satu? Kayaknya praktis banget, kan? Tapi, emang bisa? Jawabannya bisa!
```

Tekankan manfaat, beri koma sebelum kontras tanpa harus; pertanyaan pendek naik lalu jawaban turun tegas.

**Target Text C — Dramatic — 195 karakter; gabungan 808:**

```text
Pernah nggak sih kepikiran, gimana kalau setiap mulai kerja, semua aplikasi langsung kebuka sendiri, tanpa harus buka satu-satu? Kayaknya praktis banget, kan? Tapi... emang bisa? Jawabannya bisa!
```

Jeda penasaran setelah Tapi, jangan ditahan berlebihan; jawab segera.

**Rekomendasi:** B — menjaga energi sambil mengurangi risiko dead air setelah Tapi. Pertanyaan→jawaban 350–500 ms; jeda setelah pertanyaan pertama adaptif.

## S02 — Membuat shortcut (28.50–44.50 dtk)

**VO asli (verbatim):**

Kalau belum ada shortcut aplikasi atau file, cari di File Explorer, lalu klik kanan. Pilih Show more options, lalu Send to, Desktop (create shortcut). Shortcut pun sudah siap.

**Special Instruction (EN):** Sound like a patient technology tutor. Keep the Windows menu labels distinct and accurately pronounced. Stress “klik kanan” and “Show more options”; finish with a light, confident confirmation.

**Full Control Instruction — 614 karakter:**

```text
Natural Indonesian podcast host and technology educator. Relaxed, warm, confident, energetic, and engaging. Moderate conversational pace, expressive pitch variation, clear articulation, natural word stress, and short meaningful pauses. Avoid rushing, mumbling, monotone speech, and exaggerated emotions. Preserve the reference speaker's vocal identity, timbre, natural pitch range, speaking style, and Indonesian accent. Sound like a patient technology tutor. Keep the Windows menu labels distinct and accurately pronounced. Stress “klik kanan” and “Show more options”; finish with a light, confident confirmation.
```

**Target Text A — Natural — 175 karakter; gabungan 791:**

```text
Kalau belum ada shortcut aplikasi atau file, cari di File Explorer, lalu klik kanan. Pilih Show more options, lalu Send to, Desktop (create shortcut). Shortcut pun sudah siap.
```

Alirkan langkah pertama; label menu tetap utuh.

**Target Text B — Expressive — 174 karakter; gabungan 790:**

```text
Kalau belum ada shortcut aplikasi atau file, cari di File Explorer, lalu klik kanan. Pilih Show more options, lalu Send to, Desktop, create shortcut. Shortcut pun sudah siap.
```

Beri jeda pendek antarmenu dan akhir instruksi; tanda kurung diubah menjadi koma untuk bentuk baca.

**Target Text C — Dramatic — 174 karakter; gabungan 790:**

```text
Kalau belum ada shortcut aplikasi atau file, cari di File Explorer. Lalu klik kanan. Pilih Show more options, lalu Send to, Desktop, create shortcut. Shortcut pun sudah siap!
```

Uji pemisahan tindakan klik kanan dan konfirmasi yang lebih tegas, tanpa jeda dramatis panjang.

**Rekomendasi:** B — instruksi menu lebih mudah dibedakan. Koma 150–250 ms; akhir ide 300–450 ms; tidak memberi jeda di dalam nama menu.

## S03 — Membuka folder Startup (44.50–54.50 dtk)

**VO asli (verbatim):**

Selanjutnya, tekan Windows + R, ketik shell titik dua startup, lalu Enter.

**Special Instruction (EN):** Explain the keyboard shortcut and command with precise, calm articulation. Give “Windows plus R” and “shell titik dua startup” distinct emphasis, then finish clearly on “Enter”.

**Full Control Instruction — 598 karakter:**

```text
Natural Indonesian podcast host and technology educator. Relaxed, warm, confident, energetic, and engaging. Moderate conversational pace, expressive pitch variation, clear articulation, natural word stress, and short meaningful pauses. Avoid rushing, mumbling, monotone speech, and exaggerated emotions. Preserve the reference speaker's vocal identity, timbre, natural pitch range, speaking style, and Indonesian accent. Explain the keyboard shortcut and command with precise, calm articulation. Give “Windows plus R” and “shell titik dua startup” distinct emphasis, then finish clearly on “Enter”.
```

**Target Text A — Natural — 77 karakter; gabungan 677:**

```text
Selanjutnya, tekan Windows plus R, ketik shell titik dua startup, lalu Enter.
```

Instruksi berurutan dalam satu aliran.

**Target Text B — Expressive — 77 karakter; gabungan 677:**

```text
Selanjutnya, tekan Windows plus R. Ketik shell titik dua startup, lalu Enter.
```

Pisahkan tindakan membuka Run dan mengetik perintah; ucapkan command utuh.

**Target Text C — Dramatic — 77 karakter; gabungan 677:**

```text
Selanjutnya, tekan Windows plus R. Ketik shell titik dua startup. Lalu Enter!
```

Pisahkan tiga aksi dengan penekanan Enter, tanpa memperpanjang jeda di dalam command.

**Rekomendasi:** B — pemisahan Run dan command jelas. Titik 300–450 ms, koma 150–250 ms. Windows plus R adalah bentuk baca Windows + R; command layar tetap shell:startup.

## S04 — Salin shortcut ke Startup (54.50–63.50 dtk)

**VO asli (verbatim):**

Nah, tinggal copy shortcut tadi, lalu paste ke folder Startup yang terbuka.

**Special Instruction (EN):** Keep the instruction simple and reassuring. Emphasize “copy” and “paste” as two distinct actions. Pronounce Startup clearly and finish with a relaxed falling cadence.

**Full Control Instruction — 587 karakter:**

```text
Natural Indonesian podcast host and technology educator. Relaxed, warm, confident, energetic, and engaging. Moderate conversational pace, expressive pitch variation, clear articulation, natural word stress, and short meaningful pauses. Avoid rushing, mumbling, monotone speech, and exaggerated emotions. Preserve the reference speaker's vocal identity, timbre, natural pitch range, speaking style, and Indonesian accent. Keep the instruction simple and reassuring. Emphasize “copy” and “paste” as two distinct actions. Pronounce Startup clearly and finish with a relaxed falling cadence.
```

**Target Text A — Natural — 75 karakter; gabungan 664:**

```text
Nah, tinggal copy shortcut tadi, lalu paste ke folder Startup yang terbuka.
```

Dua aksi mengalir, tanpa jeda buatan.

**Target Text B — Expressive — 75 karakter; gabungan 664:**

```text
Nah, tinggal copy shortcut tadi. Lalu paste ke folder Startup yang terbuka.
```

Pisahkan copy dan paste pada batas ide.

**Target Text C — Dramatic — 76 karakter; gabungan 665:**

```text
Nah, tinggal copy shortcut tadi. Lalu, paste ke folder Startup yang terbuka.
```

Uji jeda pendek setelah Lalu untuk antisipasi paste; bukan jeda panjang.

**Rekomendasi:** B — kedua tindakan dapat dibedakan tanpa memaksa ucapan lambat. Titik 300–450 ms, jeda topik 400–600 ms bila perlu.

## S05 — Hasil & CTA (63.50–76.50 dtk)

**VO asli (verbatim):**

Sekarang, setiap kali login Windows, aplikasi atau file tadi bakal kebuka sendiri. Nah, kalau kamu, aplikasi apa yang paling sering dibuka pas mulai kerja? Coba tulis di komentar!

Bagian hasil masih draft; CTA locked. Generate sebagai satu continuous take hanya setelah visual disetujui.

**Special Instruction (EN):** Deliver the result with understated satisfaction. Stress “login Windows” and “kebuka sendiri”. Shift into a friendly genuine question with a rising contour, then invite comments warmly without shouting.

**Full Control Instruction — 623 karakter:**

```text
Natural Indonesian podcast host and technology educator. Relaxed, warm, confident, energetic, and engaging. Moderate conversational pace, expressive pitch variation, clear articulation, natural word stress, and short meaningful pauses. Avoid rushing, mumbling, monotone speech, and exaggerated emotions. Preserve the reference speaker's vocal identity, timbre, natural pitch range, speaking style, and Indonesian accent. Deliver the result with understated satisfaction. Stress “login Windows” and “kebuka sendiri”. Shift into a friendly genuine question with a rising contour, then invite comments warmly without shouting.
```

**Target Text A — Natural — 179 karakter; gabungan 804:**

```text
Sekarang, setiap kali login Windows, aplikasi atau file tadi bakal kebuka sendiri. Nah, kalau kamu, aplikasi apa yang paling sering dibuka pas mulai kerja? Coba tulis di komentar!
```

Hasil dan pertanyaan menyatu alami; beri jeda wajar sebelum CTA.

**Target Text B — Expressive — 179 karakter; gabungan 804:**

```text
Sekarang, setiap kali login Windows, aplikasi atau file tadi bakal kebuka sendiri. Nah, kalau kamu, aplikasi apa yang paling sering dibuka pas mulai kerja? Coba tulis di komentar!
```

Sama dengan A karena tanda baca asli sudah memadai; ekspresi berasal dari control yang sama.

**Target Text C — Dramatic — 181 karakter; gabungan 806:**

```text
Sekarang, setiap kali login Windows, aplikasi atau file tadi bakal kebuka sendiri. Nah, kalau kamu... aplikasi apa yang paling sering dibuka pas mulai kerja? Coba tulis di komentar!
```

Uji jeda penasaran setelah kalau kamu, bukan jeda panjang sebelum hasil.

**Rekomendasi:** A — sudah natural dan CTA asli terjaga; B sengaja sama, C hanya eksperimen. Perpindahan hasil→CTA 400–600 ms bila natural; akhir pertanyaan naik, ajakan turun hangat.

## S06 — Cover Reels (76.50–81.50 dtk)

Tanpa VO, tanpa subtitle dan tanpa generation. Pertahankan cover silent.

## Rencana sinkronisasi setelah VO tersedia (bukan timing baru)

| Scene | Anchor source saat ini | Tindakan setelah audio terpilih |
|---|---|---|
| S01 | Proof 9,03–17,27s; login reveal 10,62s; Excel 11,58s; Gmail 12,68s; ERP 14,05s; pertanyaan masuk 19,70s; jawaban masuk 22,02s; bridge silent 23,70–28,50s | Align benefit, question, answer; kurangi dead air aman dari VO saja; evaluasi hold visual dengan referensi ACC dan izin retime. |
| S02 | Global frame 985 klik kanan; 1071 Show more options; 1210 Desktop (create shortcut) | Cocokkan kata dan gesture, jangan scale seluruh scene; pertahankan jalur kursor dan hold hasil. |
| S03 | Lokal Run masuk 2,52–2,92s; typing 3,90–6,40s; folder muncul 7,45–8,07s | Align Win+R, command utuh dan Enter; jangan mempercepat demonstrasi demi VO. |
| S04 | Lokal keyboard Ctrl+C 2,25–3,75s, Ctrl+V 5,25–6,50s; shortcut hasil paste 6,25–6,75s | Align copy dan paste, lindungi jeda untuk membuka folder. |
| S05 | Lokal Excel reveal 3,15–3,60s, siap 3,70–4,14s; CTA masuk 6,22–6,73s; ajakan komentar 10,92–11,25s | Setelah ACC visual, align hasil lalu CTA; jangan trim cover demi VO. |
| S06 | 76,50–81,50s; coverFrame 2395 | Tetap silent; jika global start bergeser, geser coverFrame secara konsisten. |

Semua nilai di atas adalah anchor source/draft, bukan ASR. Full/segment, narration, cue, guide, metadata, sound dan geometry harus diselaraskan setelah audio terpilih. S01 source masih bertentangan dengan keputusan visual tanpa ikon; jangan membuka ACC otomatis.

## Handoff rekaman

1. Pasang Patch 1 dahulu jika belum, lalu Patch 2 setelah base-check. Jalankan `npm run dev`; review visual S05/S06 serta konflik S01. Gunakan `SampleStartupWindowsDirectorVOGuide` untuk latihan; preview biasa tetap clean.
2. Setelah visual ACC sesuai scope, gunakan reference asli; generate A dan kandidat rekomendasi (C hanya jika perlu). Kirim WAV original per scene atau continuous yang diberi label jelas, tanpa mix SFX/musik dan tanpa cut manual. S06 tidak perlu audio.
3. ChatGPT backup original, analisis waveform/VAD/ASR dan F0 bila tersedia. Hanya edit jeda aman pada batas ucapan terverifikasi; pertahankan tempo 1×. B pacing/C naturalization opsional sesuai kebutuhan, simpan EDL/mapping dan review A/B/C. Jangan klaim naturalitas tanpa listening.
4. Setelah audio dipilih, retime secara lokal mengikuti NATURAL TIMING LOCK, jaga continuous track satu sumber dan slice segment. Update manifest/full/segment, narration, cue guide, SFX timing, coverFrame, state serta motion/spatial plan bila berlaku; ASR ulang jika audio berubah. Final caption opt-in terpisah.

**Status terbaru:** VO review S01–S05 tersedia. S05 hasil draft mengikuti label audio (tanpa Selesai!), CTA terkunci tetap; ASR aktual, listening, native render, retiming dan visual ACC S05/S06 masih pending. Guide bukan pengganti bukti tersebut.


**2026-12-02 retime review:** current timing is manifest + production/retime-review-map.json; older timings above historical. `showReviewCaptions:true` enables native ASR review when `showSubtitles:false` and VO enabled; `showSubtitles:true` switches to rehearsal guide. No final caption migration/ACC. S01 ASR missing last question and answer; script retained.
