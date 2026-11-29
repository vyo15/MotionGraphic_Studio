# Riwayat singkat MotionGraphic Studio — baca sebelum produksi
Status: engine 2.0.0 / Remotion 4.0.538. Ini memori pembelajaran, bukan flow/rule/ACC kedua. Aturan berlaku ada di CHATGPT-READ-FIRST.md dan pemilik modul. ACC per-video tetap di PRODUCTION-STATE.json + decisionLog.

## Awal → sekarang
- v1.x: beberapa flow/editor/prompt dan audit terpisah membuat maintenance berat. Sistem disederhanakan menjadi satu Remotion Studio, add-on per video, file-change-only. Jangan menghidupkan lagi editor/renderer paralel.
- v2.0.0: motion/spatial/native/sound production gate, camera toolkit, VO guide, ACC identity dan local SFX. Unified Production 1.0 mengurangi prompt berulang; enam dokumen obsolete dihapus oleh user. Log PC 27 Nov 2026: 6 project, 61 komposisi, 49 segmen, 68 referensi aset, 0 masalah sumber; Studio built. Easy2Boot legacy masih WARN karena blueprint belum ada; GUI Save/reload, render dan listening tidak dibuktikan oleh log.
- Sound Sharing Printer: Soft Editorial sintetis, text-adaptive opt-in. Bukan rekaman fisik; naturalitas/final belum ACC. Rekaman nyata dan listening masih diperlukan. Jangan retrofit visual ACC.
- Cleanup lanjutan: pengarah duplikat dan laporan migrasi lama keluar dari Master aktif; CLI flow membaca Production Rules; pemeriksaan inline dan direct-text disatukan. Riwayat detail tersedia di backup ZIP sebelum cleanup.

- Automasi operasional: dev menjadi pintu harian; startup gate, log ringkas dan ZIP handoff otomatis setelah perubahan stabil. Log PC: 157 lulus, 3 gagal, 6 skip; fixture scaffold gagal resolve TypeScript pada Windows, diperbaiki dengan resolusi dependency host. QA patch Linux: 163 lulus, 2 gagal (subtitle Easy2Boot legacy), 6 skip; 5 tes automasi lulus. GUI/render Windows belum diuji ulang. Tidak perlu mengetik sync/flow/test/zip berulang.

- Prompt-first: audit GitHub menemukan instalasi agent duplikat; hapus installer, wrapper dan salinan skill lokal, pertahankan teknik di Motion Direction serta sound/QA/ACC. GitHub hanya mencerminkan source yang sudah di-push. Pelajaran 21 Nov: timeline/manifest/narration harus menutup durasi yang sama; jangan mengklaim scene yang dibuat ulang identik/ACC.

- Konsolidasi delivery: semua ZIP FILE CHANGE ONLY root-relative; starter lengkap termasuk silent/segment/sound, review gate otomatis, recovery importer lama tidak aktif di dev; inbox lama tidak menghalangi handoff. QA Linux: 169 lulus, 2 gagal subtitle Easy2Boot legacy, 6 skip; pilot root-relative draft/review/revisi/export lulus; 6 project lama identik. SFX 41 WAV sintetis valid secara PCM/metadata. GUI/render/listening belum diuji. Jangan copy paket multi-file saat Studio membaca source; backup, cek base, tutup Studio.

## Pelajaran yang mencegah revisi berulang
| Kesalahan terdahulu | Pencegahan / pemilik |
|---|---|
| Hook/CTA tidak nyambung; visual cuma mengulang VO | Uji beat aksi–reaksi–hasil dan handoff di Motion Direction; review preview bergerak. |
| Cursor meleset; UI terlalu kecil; teks/angka tertutup | Periksa hotspot, spatial plan dan safe zone pada frame aksi serta hold. Design System + QA. |
| Subtitle ganda atau terlambat; cover terlalu penuh | Design System dan narration sebagai sumber tunggal; cek cue/hasil crop. |
| Terlalu banyak SFX, suara sintetis dianggap natural | Sound Direction + Local-First + Soft Editorial; mouse fisik wajib rekaman sesuai aksi atau omit. Sharing Printer tap sintetis tidak terdengar seperti klik; empat WAV HunteR CC0 (deklarasi embedded) kini di library, 13 cue dipulihkan dan dua klik kanan tetap omit. Reuse Startup Windows ditolak karena bukan sumber yang dipilih. Jangan mengganti/mengubah bytes aset asli. Listening tetap wajib. |
| Layer terlihat tetapi Save/reload tidak terbukti | Editable Contract; uji native target nyata, jangan klaim 100% dari hitungan JSX. |
| Revisi menyentuh scene yang sudah ACC | Scope, state dan decisionLog; jangan reset ACC atau edit generated board. |
| Banyak rules/prompt dan test fixture copy list menjadi basi | Perbaiki satu pemilik aturan/komponen/test; CLI mengikuti dokumen resmi; fixture copy tool tree. |

- 2026-11-28: tambah 58 WAV produksi eksternal CC0 (50 Dustyroom, 1 pop, 1 whoosh, 6 typing excerpts), sumber asli disimpan terpisah dengan hash. PCM24 support; Sortir pengguna memilih 37 KEEP dan 21 DROP; DROP keluar dari katalog aktif; 42 file WAV DROP dibersihkan setelah cek referensi/hash, backup Master sebagai rollback. Dustyroom 29 KEEP dikelompokkan kandidat fungsi dari analisis teknis, bukan listening; pemilihan ID eksplisit setelah audition. Project lama tidak diubah.
- 2026-11-28: tambah 4 SFX Freesound CC0 (2 swoosh, riser, shutter+flash) PCM24, original identik; 45 eksternal aktif + 41 template kompatibilitas. Kategori dari sumber, alignment envelope, listening belum dilakukan.

- 2026-11-28: konsolidasi gate harian dan audit penuh; perbaiki subtitle native Easy2Boot yang hilang berdasarkan fallback/naskah, pertahankan timing, transform lokal dan ACC. Silent marker tidak ditampilkan di VO Guide. QA runtime tetap terpisah.

- 2026-11-28: ACC Poppins utama, Inter guide, Manrope alternatif; compact typography, balanced visual, isolated VO Guide satu baris tanpa block. Starter dan spatial gate opt-in compact-balanced-v1; font lokal OFL perlu download sekali di PC (DNS unduhan diblokir di sandbox). Gate deklaratif starter 600 frame + test style/gap dan transaksi font dengan fixture lulus; font/render/GUI nyata belum diuji. Legacy tidak dimigrasikan.

- 2026-11-28: ACC Interactive Sound Review (auto select, WAV Solo/A-B, replay scene SFX OFF, gain, silent, ACC cue dan preferensi eksplisit). New compact menggunakan audition-v1 eksternal CC0; pending tetap kandidat dan legacy tidak fallback. JSON terikat hash; proposal read-only, patch hanya cue ACC. Tidak ada retrofit. Browser playback ≠ listening final; adaptive typing scene tidak didukung v1.

- 2026-11-28: ACC format Sound-Audition-Interactive-Demo sebagai layout review scene (portrait kiri, kartu aksi kanan, play/A-B/gain/Silent/ACC/JSON). ZIP CHATGPT-LATEST(2) belum memuat patch audition-v1; integrasikan kembali patch dengan base hash cocok, tanpa mengubah project lama. Player menggunakan render scene SFX OFF dan WAV aktual; tidak ada renderer kedua. Adaptive typing tetap fallback WAV/MP4, bukan klaim replay identik.

## Cara merawat log
Catat hanya perubahan Master yang penting, kesalahan lintas video dan status bukti yang masih relevan. Ringkas/replace catatan yang sudah superseded, target maksimal 60 baris. Tidak menyimpan VO, storyboard, daftar seluruh file, atau ACC per-scene di sini. Simpan detail patch di backup di luar Master. Jangan catat hasil QA yang belum dilakukan.
- 2026-11-28: ACC desain final caption `capcut-word-pop-v1` (Open Sans Bold 700, 46 px, outer stroke 2 px, #EFFC00/#202020, X520/Y1505); Master `word-caption-v1` opt-in. Local Whisper.cpp adapter, native literal caption, separate review/receipt/QA, social profile, restored Sound Review. Old projects untouched. Runtime ASR/model download, native GUI Save/reload, actual render/listening require PC pilot; no automatic scene retime/mix approval. See `docs/WORKFLOW-FINAL-CAPTION.md`.

- 2026-11-28: PC membuktikan Whisper/model/font terinstal; FFmpeg/FFprobe 9.1 WinGet berjalan di Git Bash tetapi doctor semula false, lalu true dengan override absolut. Resolver bersama PATH/WinGet/override untuk caption, SFX dan render QA; tidak mengubah project atau dependency. Runtime ASR/GUI/final render tetap memerlukan pilot PC.

- 2026-11-29: modul editorial Social Media SEO & Growth Director v1.0 ditambahkan ke routing Master. Riset dan metadata empat platform, data provenance, evaluasi Insights dan eksperimen; tidak mengubah flow Motion First, ACC, final subtitle, project lama atau runtime. Pilot contoh bersifat provisional; belum ada pengukuran akun/publikasi.

- 2026-11-29: sinkronisasi petunjuk Project v2.0 dan routing otomatis sesuai scope untuk motion, VO, sound dan Social SEO; mempertahankan VOXCPM2 Generation Guide Lock. Modul Social SEO v1.0 sudah ada di ZIP aktual, tidak ditulis ulang. Aktivasi akun memerlukan pemasangan petunjuk sekali; tidak mengubah runtime atau keputusan ACC.
- 2026-11-29: preview motion tanpa overlay subtitle draft; VO Guide rekaman tetap. Clean word caption hanya display (titik/koma/ellipsis kalimat, simbol teknis tetap); raw ASR/VO/ACC tidak diubah. Pulihkan routing expressive/prosody agar regression startup konsisten.

- 2026-11-29: Roadmap 05 Audience Retention & Creative Intelligence v1.0 terintegrasi editorial: viewer promise, hook, progress/payoff, cognitive load, self-correction berbukti dan learning revisi/Insights. Social SEO tetap pemilik riset/metrik, VO/QA tetap pemilik timing/gate. Tidak mengubah runtime atau project/ACC. Pilot dan efektivitas retention belum dibuktikan.

- 2026-11-29: log startup Windows gagal ENOENT pada fixture test-studio-* yang dihapus saat test ekspor backup paralel. Isolasi fixture edit/QA dan history di temp eksternal; test backup memeriksa semua manifest nyata. Tidak mengabaikan ENOENT, mengubah ZIP runtime, project, ACC atau menonaktifkan regression.

- 2026-11-29: pengguna memilih karakter Shutdown D (Living Editorial + motion micro-SFX) dan meminta penerapan ke Shutdown/Master. Sound Direction v2.4: coverage per gerak bermakna, bed terpisah, sourcing CC0 on demand saat authoring, tidak auto-promote. Bukti review D bukan native render/per-cue ACC; ketikan dan mix perlu QA aktual. Refinement: inventaris gerak per objek, motionSound hint, gain skala/intensitas/RMS provisional, tie-break variasi legal, required no-fit tidak auto-omit, starter reveal/cover dengan 3 WAV eksternal; cover tanpa VO/subtitle, SFX/bed outro boleh. Tidak retrofit project. Listening/native belum diuji.

- 2026-11-29: menu render disederhanakan menjadi tiga scope dan dua kualitas; HQ memilih jalur Social/diagnostik dari kontrak source sebelum render, bukan fallback saat gate gagal. CLI historis, encoder, QA, Props dan project/ACC tetap.

- Completion lifecycle: Full HQ receipt eksternal terikat source/MP4, review operator dan FINAL ACC di state/decisionLog, arsip existing tetap eksplisit dengan freshness check; tidak mengubah source video atau auto-publish.

- Completion UX: menu 2 langsung Full HQ jika belum siap, review receipt yang valid tanpa render ulang, satu pilihan FINAL ACC & arsip melalui storage existing. Menu 5 read-only; QA FFmpeg menggunakan fps_mode passthrough (log Windows 9.1 menolak vsync), kegagalan decode menjadi laporan FAIL. Tidak retrofit project/ACC; receipt lama tanpa hash source valid tidak diadopsi. Uji fixture Linux dan decode FFmpeg 7.1.5; Windows native belum diuji.

- 2026-11-29: konsolidasi operasional lima menu; FINAL ACC/arsip di Kelola Project, backup bertanggal non-overwrite, VO/caption via ChatGPT dengan ASR existing, Smart Maintenance dan persiapan render tanpa snapshot editing. CLI recovery tetap kompatibel; tidak mengubah project/ACC.
