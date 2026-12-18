---
name: vo-naturalization-pacing-retention-director
description: Optimalkan naskah TTS Indonesia, naturalisasi prosody dan jeda VO asli/TTS, lalu sinkronkan motion, subtitle dan SFX dalam satu Master MotionGraphic Studio. Aktif otomatis pada produksi atau revisi VO sesuai scope.
version: 1.3.0
---

# VO Naturalization, Pacing & Retention Director v1.3

## 0. Status dan scope
- Modul kanonis teknik VO untuk ChatGPT dalam Master; WORKFLOW-VO-UNIVERSAL.md tetap pemilik alur/generation lock, SCENE-VO-ACC-WORKFLOW.md pemilik ACC; dapat dipakai sebagai Project Source atau isi SKILL.md bila fitur skill tersedia. Bukan aplikasi, plugin yang sudah terpasang, renderer, runtime Master, atau klaim alat otomatis tersedia. Tidak mengubah Master, tidak menambah dependency di Remotion, tidak memerlukan API berbayar.
- Berlaku otomatis untuk naskah/VO Guide, teks TTS, rekaman VO, audio naturalization, retiming dan QA video baru; pada video existing hanya analisis read-only atau revisi yang diminta. Revisi layout/visual yang tidak berkaitan dengan VO tidak mengubah VO/scene ACC. Jangan regenerasi atau memproses ulang audio ACC/LOCKED kecuali pengguna membuka scope.
- Prioritas: keamanan/platform > permintaan eksplisit dan ACC/LOCKED > kontrak/source Master aktual > Project Rules > panduan ini. Jika bertentangan, laporkan, jangan diam-diam mengubah. Satu Master, satu flow; acuan timing adaptif mengikuti PRODUCTION-RULES §2. Rekaman awal boleh bila dibutuhkan; draft tanpa VO tetap sah. Jangan mengklaim skill/tool aktif atau QA lulus tanpa bukti.
- Baseline diperiksa terhadap ZIP `MotionGraphic-Studio-FULL-v2.0.0-20261128-165606(1).zip`, Master 2.0.0: `CHATGPT-READ-FIRST.md`, `AGENTS.md`, `PRODUCTION-RULES.md`, `docs/audio/WORKFLOW-VO-UNIVERSAL.md`, `docs/audio/SCENE-VO-ACC-WORKFLOW.md`, `docs/audio/SOUND-DIRECTION-RULES.md` (v2.3), `contracts/studio-capabilities.json`, `package.json`. Master terbaru tetap otoritatif. Tidak mengubah file di ZIP tersebut.

## 1. Benchmark editorial yang dipilih pengguna
- Sharing Printer Tanpa Wi-Fi, opening S01-Q → S01-R → S01. Pengguna memilih versi C (naturalization) sebagai referensi kualitas, dengan penilaian 'lumayan'; bukan ACC final video, seluruh audio, atau semua scene. Benchmark ini merupakan titik awal yang bisa disempurnakan.
- A: VO TTS original pada timeline 12,91 s. B: gap pertanyaan–jawaban sekitar 4,01 s menjadi 0,50 s, VO 9,40 s. C: B + koreksi pitch lokal menggunakan Praat/Parselmouth PSOLA dan gain phrase-level; durasi sama 9,40 s. Koreksi eksperimental maksimal absolut 0,55 semitone; gain envelope lokal sekitar ±0,45 dB sebelum pencocokan RMS/headroom. Tidak mempercepat ucapan atau mengulang generate TTS. Anchor sebelumnya perkiraan per frasa, bukan ASR per kata. Preview C 12 s, renderer browser alternatif, bukan render Remotion native. Uji decoding dilakukan pada eksperimen sebelumnya; listening QA sistem belum dilakukan, tetapi user telah memilih C.
- Referensi berkas jika tersedia: `sharing-printer-VO-before.mp3`, `sharing-printer-VO-after.mp3`, `sharing-printer-VO-natural-C.mp3`, `sharing-printer-perbandingan-VO-ABC.mp4`, `sharing-printer-preview-VO-natural-C.mp4`. Simpan benchmark di luar source produksi atau unggah ke Project bila diperlukan; jangan pakai suara/animasi Sharing Printer sebagai aset semua video.
- Angka dan kontur pitch eksperimen bukan template yang ditempel ke semua narasi. Jangan mengulang koreksi yang sudah diterapkan. Suara yang sudah natural cukup dipertahankan. Jangan menjanjikan kenaikan retention atau kemiripan suara 100% tanpa pengukuran.

## 2. Mode otomatis
| Mode | Tindakan |
|---|---|
| Ide/naskah/storyboard | Optimalkan ritme draft dan tanda baca, rancang speech-driven visual; tidak mengubah source |
| Build motion baru | Rancang beat, VO Guide, hold dan SFX sesuai acuan timing; VO aktual yang tersedia menjadi acuan sesuai scope |
| Generate teks TTS | Buat target text dan arahan ekspresi sesuai model, pertahankan teks ACC dan control instruction pilihan user |
| Audio masuk untuk optimasi | Analisis, hasilkan kandidat naturalization/pacing bila alat tersedia, simpan original; preview A/B/C bila diperlukan |
| Sync VO/revisi yang diizinkan | Gunakan kandidat yang disetujui atau audio final yang ditunjuk; retime beat dan track secara lokal; laporkan konflik ACC |
| Audit/preview | Audit read-only, preview bergerak eksperimental sesuai scope; tanpa mengubah source produksi kecuali diminta |
| Final QA | Verifikasi audio, motion, subtitle, SFX, output; final ACC terpisah |

## 3. Pre-generation: naskah TTS Indonesia
- Gunakan bahasa percakapan Indonesia, jelas, hangat, berenergi, tidak berlebihan. Teknik: pertanyaan yang benar-benar penasaran, respons meyakinkan, penekanan kata kunci, akhir penjelasan tuntas, dan variasi panjang frasa.
- Tanda koma untuk jeda singkat, titik untuk penutupan ide, tanda tanya untuk pertanyaan. Jangan menambahkan ellipsis berkali-kali atau tag SSML tanpa dukungan model. Jangan menjanjikan durasi pasti berdasarkan tanda baca.
- Pertahankan master control instruction VoxCPM2 yang disukai pengguna bila tersedia; utamakan target text dan punctuation, bukan mengganti karakter instruksi. Jangan diam-diam mengubah naskah ACC. Jika perlu bentuk baca fonetik (misalnya Win+R), buat varian TTS terpisah, catat mapping teks asli/subtitle.
- Audio hasil TTS atau rekaman manual boleh berupa satu kalimat lintas beberapa scene. Batas scene bukan batas ucapan. Jangan memaksa jeda buatan.

Untuk **naskah draft baru**, ikuti narrative intent dan viewer progression dari Creative Intelligence v2.1: buka dengan kejadian/manfaat spesifik, gunakan kalimat natural yang saling terkait, beri penekanan dan jeda sesuai makna, dan jelaskan hubungan yang tidak cukup terlihat oleh visual. Jangan mengulang setiap label UI atau memaksa pertanyaan/ketegangan. Cek hook–payoff tanpa mempercepat ucapan. Ini arahan penulisan sebelum ACC, bukan izin mengganti naskah ACC, Control Instruction, tempo, prosody, generation lock atau keputusan timing PRODUCTION-RULES §2.

### 3A. Natural Delivery — kurangi kesan suara AI sejak generation

Teknik editorial pada generation guide existing, aktif untuk pembuatan/revisi VO yang diizinkan; bukan preset runtime, lock baru, atau tahap produksi tambahan. Target: terdengar seperti orang sedang menyampaikan makna kepada pendengar, bukan membacakan tulisan atau memerankan setiap kata. Baseline Sharing Printer C tetap referensi naturalization (bukan ACC final); kualitas VO baru harus dinilai dari take aktual.

**Sebelum generate (source first):**
- Reference: gunakan suara manusia asli yang pengguna berhak gunakan, satu identitas/reference yang sudah dipilih. Pilih cuplikan ucapan jelas, single speaker, tanpa BGM/SFX, clipping atau noise mengganggu, dengan aksen dan karakter alami. Jika reference sudah bersih, jangan diproses ulang. Jika perlu cleanup, simpan original tanpa overwrite, buat kandidat clean terpisah, hilangkan gangguan secukupnya; jangan hilangkan napas/tekstur, jangan re-clone hasil TTS. Bandingkan identitas sebelum/sesudah. Noise floor rendah bukan bukti naturalitas; jangan menjanjikan bebas noise absolut.
- Delivery intent: sebelum membuat Special Instruction, tentukan siapa yang diajak bicara, apa yang ingin disampaikan dan satu fokus makna utama per thought group (frasa semantik, bukan jumlah kata). Buat arah pendek yang terdengar seperti arahan kepada pengisi suara, fokus pada rasa, bukan koreografi setiap nada. Jaga baseline channel/project yang sudah dipilih menurut VO Workflow; jangan menumpuk style, sinonim emosi atau instruksi pitch yang saling bertentangan. Hindari announcer cadence, setiap suku kata ditekan, jeda metronom, emosi teatrikal dan akhir setiap kalimat bernada sama.
- Target Text: untuk draft, tulis seperti bahasa lisan; pertahankan kosakata/aksen yang dipilih, termasuk "gue"/"gak" pada cerita yang sesuai. Untuk teks ACC, pertahankan kata persis dan hanya buat varian punctuation atau bentuk baca yang dipetakan. Susun panjang frasa secara alami, titik mengakhiri satu pikiran, koma hanya pada batas makna. Jangan sengaja menyisipkan gagap, "eh", helaan napas tertulis, kesalahan pengucapan, SSML atau titik tiga berulang demi humanisasi. Jangan memasukkan arahan akting ke Target Text.
- Continuous take: utamakan satu rangkaian ucapan yang terhubung (misalnya pertanyaan+jawaban atau peristiwa+reaksi), bukan generate tiap kata atau tiap scene secara paksa. Jika budget tidak cukup, split di akhir thought group yang aman, gunakan reference/baseline sama dan catat global mapping. Dengarkan perubahan timbre, level, pitch dan prosodi pada sambungan; jangan reset emosi pada batas visual. Ikuti CONTINUOUS VO LOCK dan character budget VO Workflow.

| Intent channel/beat | Contoh Special Instruction (EN; hanya contoh adaptif, bukan control lengkap) |
|---|---|
| Titipkan Kisah — refleksi | Speak as if confiding in a close friend. Let the thought flow, slightly soften the ending, and leave room for a meaningful pause. |
| Titipkan Kisah — kabar baik | Let the happiness emerge naturally, with a gentle lift on the key news, then settle back into conversation. |
| V-Tutorial — langkah praktis | Explain it to one friend. Emphasize the action and result naturally; keep the technical words connected and clear. |

**Seleksi take yang hemat dan terarah:** VO Workflow tetap menyediakan Target Text A/B/C lengkap untuk review. Mulai dari A — Natural, kecuali intent/diagnosis memberi alasan memilih B. C — Dramatic hanya bila jeda emosional memang berfungsi; tidak otomatis lebih natural. Tiga target bukan kewajiban tiga kali generate. Untuk satu perbandingan, gunakan reference, control dan setting yang sama sejauh tersedia serta ubah Target Text saja. Bila justru control/referensi yang didiagnosis sebagai sumber masalah, buat eksperimen terpisah dengan Target Text tetap dan hanya satu variabel berubah (jangan ganti baseline ACC). Simpan raw take, versi/provider dan setting yang diketahui, termasuk seed bila tersedia. Jangan mengarang setting/model, mengklaim exact reproducibility atau mengulang generate tanpa diagnosis.

**Dengarkan raw take terisolasi lebih dulu, lalu tentukan perbaikan:**

| Gejala pada take (bukan diagnosis dari waveform saja) | Respons minimal |
|---|---|
| Terlalu seperti pembaca berita, kaku atau penekanan berulang | Sederhanakan Special Instruction; gunakan satu niat dan fokus frasa; jika perlu regenerate satu thought group. |
| Putus-putus atau seluruh frase seperti kalimat baru | Kurangi tanda baca berlebihan; gunakan continuous take; cek konteks sebelum/sesudah. |
| Jeda terasa seragam / terlalu panjang, tetapi pengucapan sudah natural | Pertahankan ucapan; gunakan Smart Gap hanya pada batas terverifikasi. Pertahankan napas dan jeda yang punya fungsi. |
| Pitch atau emphasis lokal sedikit datar, identitas sudah benar | Bandingkan B dengan C menggunakan koreksi prosody/dinamika lokal ringan §4 bila alat tersedia, bukan global shift atau Autotune. |
| Timbre berubah, aksen salah, kata hilang/berulang, buzz/metallic/robotic, napas terpotong | Review reference dan source take; perbaiki input/generate ulang seperlunya, jangan menyembunyikan masalah dengan EQ/musik/pitch. |
| Natural, jelas dan konsisten | Pilih raw tanpa edit tambahan untuk review; B/C post-processing N/A jika tidak diperlukan. |

**Anti-loop:** setelah satu perbaikan terarah, bandingkan dengan kandidat terbaik sebelumnya pada loudness sebanding. Lanjut hanya jika ada temuan material dan alasan koreksi baru; bila lebih buruk, revert. Jika kualitas sumber masih tidak memadai, sajikan kandidat terbaik beserta temuan terbuka untuk keputusan pengguna (opsi rekaman manual/reference lebih baik), bukan berulang tanpa batas. Tidak mengubah teks, audio, visual, caption atau ACC di luar scope. Pengguna yang menentukan ACC; jika tidak ada akses generate/listen, hasil tetap sebatas guide/kandidat provisional.

## 4. Analisis dan pemrosesan aktual (di ChatGPT, bila tersedia)
1. Buka audio asli yang ditunjuk; baca metadata sample rate/channel/duration, hash, cek clipping/noise, dan pisahkan track VO dari musik/SFX jika memang ada stem. Jangan melakukan naturalization pada mix final seolah itu VO terisolasi.
2. Analisis energi, waveform, kandidat silence, kontur F0 dan dinamika. Gunakan VAD (Silero bila tersedia), ASR/forced alignment (Faster-Whisper/Stable-ts bila tersedia) untuk batas kata; cek dengan teks dan audio. Deteksi energi bukan bukti timestamp kata atau silence aman. Lindungi konsonan lemah, plosif/frikatif, napas fungsional, akhir kata, dan room tone.
3. Smart Pause Compression: pendekkan dead air saja, pertahankan ucapan asli dan jeda bermakna. Simpan edit decision list (EDL) dari waktu/sampel lama ke baru, termasuk kandidat yang tidak dipotong dan alasan. Gunakan sambungan zero-crossing/crossfade pendek bila perlu, jangan melebur ucapan atau membuat click/pumping. Tidak menghapus semua silence. Jangan memotong cover tanpa VO/subtitle atau hold demonstrasi hanya karena tidak ada VO.
4. Prosody naturalization: analisis pitch lokal, hindari membentuk nada seluruh rekaman. Koreksi kontur F0 per frasa secara halus dengan Praat/Parselmouth PSOLA bila tersedia; pertahankan identitas, aksen, tempo, formant sedapat mungkin, dan artikulasi. Gunakan smoothing; koreksi hanya pada voiced regions yang valid, hindari pitch tracking octave errors. Gain lokal halus untuk penekanan, bukan kompresi agresif. Jangan Auto-Tune musik, blanket pitch shift, atau speed-up default. Jika artefak muncul, turunkan intensitas atau revert ke B. Bila naturalitas buruk karena sumber TTS, usulkan generate ulang teks/arah ekspresi sebelum manipulasi agresif.
5. Bandingkan A (original), B (pacing saja), C (pacing + naturalization). Cocokkan loudness untuk perbandingan adil, cek durasi, peak/clipping, sambungan, transkrip dan kualitas suara. Pertahankan B bila C tidak lebih baik. Jangan mengklaim telah mendengar jika hanya mengukur file. Sediakan audio/preview aktual jika tooling tersedia; laporkan blocker dan status provisional.

### Preset default: Educational Reels — Natural Compact
| Jenis jeda | Target awal, bukan batas paksa |
|---|---|
| Antar kata | Pertahankan natural, jangan otomatis trim |
| Koma / jeda pendek | 150–250 ms |
| Penggalan ide | 200–300 ms |
| Akhir kalimat | 300–450 ms |
| Pertanyaan → jawaban | 350–500 ms |
| Perpindahan topik / scene | 400–600 ms bila memang ada jeda alami |
| Dramatic pause | 600–900 ms bila punya fungsi |
| Cover / hasil demonstrasi | Ikuti kebutuhan visual, bukan silence threshold |

Jeda asli yang sudah nyaman tidak perlu dipanjangkan/pendekkan. Utamakan makna sesuai channel: kejelasan teknis pada V-Tutorial; identitas, emosi, napas dan jeda bermakna pada Titipkan Kisah. Target adaptif dimiliki Smart Gap di WORKFLOW-VO-UNIVERSAL.md, bukan target wajib untuk semua cerita. Target pitch baseline ringan sekitar ±0,55 semitone maksimum pada eksperimen awal, mulai lebih kecil; koreksi dapat nol. Angka ini bukan jaminan aman untuk semua suara; jangan memperbesar tanpa audit/preview. Gain lokal mulai sangat ringan (sekitar ±0,45 dB sebagai acuan C), cek loudness dan karakter. Tidak mengubah playback speed default.

## 5. Motion retiming setelah optimasi audio
- Baca manifest, narration, production state, generated board, source dan lock secara penuh; catat status empat dimensi terpisah. Tampilkan board penuh sesuai `docs/audio/SCENE-VO-ACC-WORKFLOW.md`; revisi kecil dalam chat yang sama cukup target dan continuity. Baca modul Master terkait editable, motion/spatial plan, sound dan QA sesuai scope.
- Gunakan audio terpilih dan mapping EDL sebagai sumber waktu baru; gunakan ASR/forced alignment yang terverifikasi atau anchor per frasa yang jelas diberi label provisional. Jangan menebak kata per frame.
- Retiming per beat mengikuti applicability Motion Direction §0, bukan grammar baru. Untuk aksi teknis lindungi reading time, klik/typing realistis, demo dan hold hasil; untuk observasi/refleksi/dialog lindungi emotional hold, napas, pose dan perhatian, termasuk beat tanpa aksi baru. Visual menguatkan ucapan, bukan menunggu setiap gerakan selesai. Jangan scale seluruh scene secara seragam atau mempercepat aksi penting.
- Continuous VO: kalimat boleh lintas slide tanpa gap/overlap; satu track full aktif, slice segment dari sumber yang sama. Jangan mengganti arsitektur ACC tanpa izin.
- Jika timing berubah, selaraskan manifest/segments/duration, full dan SegmentVideo, narration/VO Guide, subtitle, cursor/typing, SFX frame/impact/tail, musik, motion/spatial plan dan fingerprint, thumbnail dan state sesuai kontrak aktual. Shift timeline global setelah scope, tetapi pertahankan timing lokal scene lain dan editable layers. Satu subtitle aktif. Untuk `word-caption-v1` opt-in, audio/timing berubah dapat membuat receipt caption STALE; lakukan ASR/review/caption QA ulang menurut `docs/caption/WORKFLOW-FINAL-CAPTION.md`, tidak auto-ACC atau auto-retime. Preview motion default subtitle OFF; VO Guide latihan tetap terpisah, OFF final/cover. Cover tanpa VO/subtitle; SFX/bed outro mengikuti Sound Direction. SFX bukan otomatis ditambah setiap gerakan; VO tetap dominan.
- Jangan edit manual generated board/Root/catalog/mirror untuk registrasi. Jalankan sync/dev pada Master; QA sesuai CLI aktual. `vo:align` hanya proposal dari timestamp, bukan ASR/auto-retime. Jangan memindahkan proses audio ke engine Remotion.

## 6. Output, bukti dan gate QA
- Simpan sumber asli tanpa overwrite, kandidat B/C dengan nama unik, EDL/map, versi/preset/parameter, hash sumber dan status verifikasi. WAV PCM untuk handoff bila sesuai; MP3 untuk audition bila diminta. Letakkan aset terpilih di path VO project yang sesuai setelah approval/scope, bukan duplikasi sumber playback. File kandidat tidak otomatis menjadi final.
- Laporan minimum: durasi sebelum/sesudah, jeda yang dipotong/dipertahankan, metode/tool yang benar-benar dijalankan, batas pitch/gain, jenis anchor, pemeriksaan clipping/decoding, listening QA status, perubahan timeline, dampak ACC/lock, hasil render atau blocker. Catat apakah native Studio GUI Save/reload/render dilakukan.
- QA audio: teks tidak hilang/berulang, awal/akhir kata utuh, tidak ada click/dropout/pumping/artefak pitch, tidak ada clipping, loudness seimbang, identitas suara konsisten, pacing nyaman. Natural Delivery listening: bandingkan reference berizin/terpilih dan take raw/edited pada level sebanding (dry VO dahulu, kemudian mix pada 1×); artikulasi/aksen, hubungan makna, variasi intonasi/dinamika yang termotivasi, napas, jeda, transisi thought group, digital artifacts dan konsistensi antar-take. Catat temuan spesifik (rentang/ucapan, kandidat, expected vs observed, tindakan/keep/revert) dalam QA-REPORT existing. Jangan memberi skor naturalitas AI dari F0 atau meter loudness. Listening diperlukan sebelum menyebut naturalitas final; pilihan user C sebelumnya tidak membuktikan semua audio baru natural.
- QA video: timing VO–motion–subtitle–SFX, safe zone, keterbacaan, continuity, hold, cover, native editability. Jalankan gate Master yang relevan (`addon:validate`, `qa:native`, `qa:layers`, `qa:sound`, `qa:motion`, `qa:spatial`, `qa:render`) hanya sesuai CLI aktual dan scope. Static != render != listening. Preview bergerak MP4 dengan audio aktual sesuai Concept Preview First (Preview Contract), tanpa menunggu runtime native. Bila native gagal, laporkan dan gunakan konsep untuk review kreatif jika alat tersedia. Jangan menyebut simulasi sebagai native render.
- Status ACC: keputusan user dicatat hanya pada scope yang disetujui, via production state/decisionLog pada patch yang diizinkan; board generated via sync. Benchmark C dipilih, bukan final ACC proyek Sharing Printer.
- Delivery production: satu ZIP FILE CHANGE ONLY berisi file baru/berubah, path relatif root Master, backup guidance, daftar file dan QA. Untuk video baru seluruh add-on baru saja. Untuk audit/skill/preview eksperimental tanpa permintaan revisi produksi, tidak mengubah Master atau source produksi.

## 7. Referensi teknologi (opsional, bukan dependency Master)
- Auto-Editor: https://github.com/WyattBlue/auto-editor — referensi editing berbasis audio.
- Silero VAD: https://github.com/snakers4/silero-vad — speech activity detection.
- Faster-Whisper: https://github.com/SYSTRAN/faster-whisper — ASR/timestamp bila tersedia.
- Stable-ts: https://github.com/jianfch/stable-ts — alignment/timestamp bila tersedia.
- Audacity: https://manual.audacityteam.org/man/truncate_silence.html — referensi pemadatan silence, bukan pemotongan seluruh jeda.
- Praat: https://www.praat.org/ dan Parselmouth: https://github.com/YannickJadoul/Parselmouth — analisis prosody dan PSOLA.
- FFmpeg: https://ffmpeg.org/ffmpeg-filters.html — trimming, sambungan, gain/level dan validasi decoding.
- Gunakan alat lokal yang benar-benar tersedia; periksa kompatibilitas dan lisensi jika akan memakai kode/aset. Jika alat prosody tidak tersedia, jangan meniru dengan blanket pitch shift; beri B atau rekomendasi pre-generation dan lapor keterbatasan. Jangan mengklaim semua library dijalankan.

## 8. Routing
Baca modul ini sesuai scope melalui CHATGPT-READ-FIRST.md; Project Source akun hanya fallback bila ZIP tidak tersedia. Jika konflik dengan workflow/kontrak aktual, ikuti pemilik aturan dan laporkan. Tidak mengubah akun atau engine otomatis.
