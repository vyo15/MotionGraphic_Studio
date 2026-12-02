# MOTIONGRAPHIC STUDIO — SOUND DIRECTION SYSTEM v2.4 — Living Editorial (motion-responsive refinement)

**Status:** standar default untuk **video baru** dan revisi sound yang diminta. **Tidak berlaku retroaktif** pada Easy2Boot, Shutdown Otomatis, VO, scene, atau sound yang sudah `ACC/LOCKED` tanpa permintaan pengguna. **Sumber aturan sound utama**: dokumen ini; cara implementasi: bagian berikut dan `docs/SFX-LOCAL-FIRST.md`; validator: `tools/qa-sound-cues.mjs`; quality gate: `docs/QA-VISUAL-MOTION-CHECKLIST.md`.

> **Prinsip:** suara membuat tindakan terasa nyata dan hubungan scene terasa hidup. **Setiap gerakan objek yang bermakna diberi respons suara yang sesuai (atau omit beralasan); tidak perlu efek pada setiap frame, caption, atau gerakan kamera mikro.** Ketepatan, ruang untuk VO, ritme, dan silence lebih berharga daripada banyak efek. Jangan mengklaim audio sudah dibuat, didengar, di-mix, atau dirender hanya dari JSON/dokumen.

## 1. Prioritas dan workflow

1. **Naskah DRAFT + storyboard lebih dulu.** Tentukan aksi yang *layak* mendapat SFX, serta tempat yang justru harus hening. Tulis rencana audio per beat meskipun belum ada audio.
2. **Bangun motion + SFX aktual → preview bersuara + Interactive Sound Review/revisi → ACC visual dan Sound ACC terpisah.** Jangan meminta VO rekaman atau menambahkan musik final sebagai syarat awal.
3. **Sejak build pertama**, tentukan cue per frame (`startFrame`, `impactFrame`, `endFrame`) dan aset sumber yang sah. `planned` hanya untuk storyboard/prototype belum selesai; sebelum delivery build pertama semua cue harus `ready` atau `omit` beralasan.
4. **VO Guide** dipakai sebagai penanda urutan beat. Pengguna **baru merekam VO** setelah visual disetujui.
5. **Rekaman VO masuk → sinkronisasi natural**: sesuaikan cue, subtitle, musik dan sound berdasarkan timing rekaman nyata tanpa mempercepat suara sembarangan atau merusak ACC.
6. **Preview + render + listening QA** → revisi mixing → final setelah bukti. QA metadata atau file WAV saja **bukan** uji mendengar.

Khusus permintaan “bedah/audit/storyboard”: **tidak mengubah source**. Jika user meminta *langsung build*, kerjakan add-on lengkap tanpa approval tambahan; wajib pasang SFX aktual dan lulus gate produksi sebelum delivery; laporkan jika render/listening belum diuji.

## 2. Rumus sound per beat

**PESAN → OBJEK → PEMICU → AKSI → REAKSI → HASIL → HOLD → TRANSISI** dipasangkan dengan **SOUND INTENT → CUE (atau `omit`) → ATTACK/IMPACT → TAIL → HANDOFF**.

Untuk setiap beat tentukan:
- **Mengapa terdengar?** Tindakan fisik/UI, penegasan dramatis, perubahan state, atau ambience yang memberi konteks.
- **Apa sumber/karakternya?** Click kecil, thump, pop ringan, movement, drag/drop, confirmation, riser/transform, ambience atau silence.
- **Di frame berapa?** Perbedaan waktu muncul objek, mulai bergerak, momen kontak/klik, respons, dan berhenti. Impact SFX harus selaras dengan aksi, bukan sekadar scene cut.
- **Seberapa penting?** Prioritas 1 = membantu memahami tindakan; 2 = membantu penekanan; 3 = dekoratif → default `omit`.
- **Apa pengaruhnya ke VO/scene berikutnya?** Jangan menumpuk efek, menutup kata, atau memotong ekor suara mendadak pada transisi.

Pada storyboard tulis kolom tambahan: `Sound intent | Cue/omit | Timing (frame atau detik perkiraan) | Peran terhadap VO | Handoff/tail | Status`. Gunakan `production/SOUND-PLAN.md` dari starter untuk keputusan per-scene; cue final masuk `production/sound-cues.json`.

## 3. Bahasa suara berdasarkan gerakan (bukan daftar efek wajib)

| Peristiwa nyata di layar | Opsi SFX | Timing & fungsi | Kondisi `omit` |
|---|---|---|---|
| Hook/pertanyaan penting | Single soft emphasis, tap, subtle pop | Saat satu kata/objek kunci muncul | Hook sudah kuat dengan VO; tidak perlu efek |
| Typography muncul | Soft reveal / pop pendek | Pada reveal utama, bukan setiap kata | Teks hanya caption/subtitle atau reveal minor |
| Kursor klik UI (mouse fisik) | Rekaman mouse asli, single/double sesuai aksi | Attack tekan selaras dengan pointer-down; release tetap natural | Klik minor atau rekaman belum tersedia; jangan ganti dengan pop/tap sintetis |
| Keyboard/shortcut | 1–2 key tap yang realistis | Pada penekanan tuts, bukan suara mengetik tak relevan | Menutupi VO / mengulang efek lain |
| Drag/drop, file/ISO berpindah | Pick + drop ringan | Kontak awal/objek sampai tujuan; prioritas pada drop | Pergerakan hanya dekoratif |
| Benturan, stamp, warning | Short impact / thump | Puncak benturan + tail yang sesuai massa benda | Tidak ada kontak atau perubahan state |
| Kartu pecah/terbelah | Soft break / crack | Saat objek benar-benar terbelah, bukan saat mulai mendekat | Objek tidak terlihat pecah |
| Object morph/fold/unfold | Subtle transform/whoosh bertekstur | Sesuai arah dan durasi perubahan | Perubahan lambat, VO cukup sebagai penghubung |
| Pan/zoom/kamera | Biasanya silence; whoosh sangat lembut opsional | Saat gerak besar mengubah fokus cerita | Gerakan kamera kecil / menjelaskan detail UI |
| Progress/countdown | Indikator sangat selektif | Trigger awal/finish; jangan bunyi untuk setiap persen | Timer hanya sedang berjalan/hold |
| Status sukses / hasil terkonfirmasi | Soft confirm / success ping | **Setelah** hasil terlihat dan benar-benar terjadi | Hasil masih simulasi/pending/ambigu |
| Pindah scene tanpa aksi | Audio bridge atau silence | Hanya bila kontinuitas perlu dibantu | Cut biasa sudah jelas; whoosh generik akan repetitif |
| CTA | Tap/focus ringan pada aksi komentar | Saat kartu komentar/tap benar-benar bereaksi | Hanya teks pertanyaan muncul |
| CTA → COVER | Gunakan tail/warna sound objek yang sama, atau fade sederhana | Sambung tanpa ledakan efek baru | VO baru selesai dan cover butuh ruang tenang |
| Cover animated mini-demo | 1 cue untuk aksi utama bila perlu; akhir stabil | Selama mini-demo, **hold thumbnail 1–2 dtk tenang** | Menambah musik/chime justru mengganggu frame penutup |

Durasi contoh, **bukan angka wajib**: UI click 40–120 ms; pop 80–250 ms; whoosh/transform 100–450 ms; impact 100–500 ms; confirm 150–600 ms. Panjang sebenarnya mengikuti aksi dan aset. **Bukan semua gerakan harus bersuara.**

## 4. Transisi antar-scene: sound continuity

- **Match Move/objek terbawa:** pertahankan karakter SFX (timbre/spatial sense) dan ekor bunyi bila realistis, bukan ulang click/whoosh baru saat batas scene.
- **Morph/Fold & Unfold:** sound dimulai ketika transformasi terlihat, mencapai puncak pada perubahan utama, berakhir saat bentuk baru menetap.
- **Card Break/Impact Stamp:** impact mengikuti tabrakan dan reaksi, bukan scene change; tail boleh menjadi penghubung ke scene berikutnya dengan fade halus.
- **Match Cut / informasi baru:** boleh **tanpa SFX**. Musik bed halus atau silence dapat menjaga continuity lebih baik.
- **Tutorial UI:** sound mengikuti state perubahan di dalam satu interface. Hindari suara transisi yang menutupi bunyi klik/keterbacaan UI.
- **Kesenjangan/gap:** jangan ada sound yang tiba-tiba terpotong; jangan biarkan tail melewati scene bila materi baru tidak terkait.
- **Overlap audio lintas scene:** jika benar-benar dibutuhkan, tempatkan pada track/parent audio yang jelas dan berlabel, tetapkan satu penanggung jawab cue, jangan memutar cue yang sama di dua scene maupun root sekaligus. Handoff harus diuji di titik boundary.
- **CTA → COVER:** jangan memotong kalimat CTA; gunakan objek yang relevan sebagai penghubung, satu transisi audiovisual yang bermakna, dan tahan akhir cover tanpa efek baru yang mengambil fokus dari thumbnail.

**Aturan anti-monoton:** jangan memakai jenis whoosh/ping yang sama di setiap scene. Variasikan intensitas, sound texture, durasi atau bahkan gunakan silence; jaga keluarga karakter suara tetap konsisten dengan Minimal Editorial (clean, halus, presisi, tidak bombastis).

## 5. Sound hierarchy, mixing, dan kenyamanan menonton

**Prioritas:** (1) VO jelas, (2) informasi aksi yang harus terdengar, (3) musik/ambience penunjang. Tidak wajib memakai musik; hindari SFX atau musik yang terus-menerus berbunyi sehingga menimbulkan kelelahan mendengar.

- Atur **gain per cue**, bukan satu volume sama untuk semua WAV. Evaluasi *perceived loudness* dan spektrum—suara klik tinggi dapat terasa lebih menusuk daripada thump walau peak sama.
- **Ducking manual/otomatis berbasis timeline:** turunkan musik/SFX saat kata penting, naikkan kembali secara bertahap setelah VO. Jangan membuat pumping atau perubahan volume mendadak.
- Jangan mengunci angka volume Remotion (`0..1`) sebagai standar universal karena rekaman aset dan VO berbeda. `gainDb` adalah titik awal, wajib didengarkan dan disesuaikan.
- Sisakan **headroom**; cek clipping/true peak di audio hasil MP4. Rujukan awal saat menyiapkan stem VO terisolasi: kira-kira −16 hingga −18 LUFS integrated bila sesuai karakter suara; jangan dianggap target mix publikasi. Untuk MP4 akhir gunakan target dan gate tunggal pada `OPERASIONAL-STUDIO.md` (section Render & publikasi native); tidak ada jaminan normalisasi platform.
- Cek keseimbangan stereo/mono; pastikan SFX penting masih terdengar di speaker HP mono/kecil. Hindari bass berlebihan, treble tajam, ambience terlalu keras, reverb/echo tak sengaja, dan audio click/pop di awal/akhir file.
- Gunakan **fade masuk/keluar** pada bed/tail bila perlu; jangan memberi fade yang membuat click atau impact kehilangan sinkronisasi. Cek attack asli dengan waveform saat tersedia.
- Jangan sengaja menambah suara yang menyerupai notifikasi sistem/konfirmasi berhasil jika tidak ada perubahan state yang benar—untuk tutorial Windows realisme lebih penting daripada efek.
- **Silence disengaja** pada jeda, hold hasil, pertanyaan, dan final cover boleh menjadi keputusan sound yang benar.

## 6. Aset dan lisensi

- Untuk mouse fisik gunakan koleksi rekaman CC0/Public Domain terverifikasi (prioritas pack HunteR4708 setelah WAV dan hak tersedia); tag `mouse` + satu aksi yang tepat. Scroll bukan double click, dan klik kanan khusus tidak diasumsikan tersedia. Lihat pemetaan aset pada `docs/SFX-LOCAL-FIRST.md`. Jika belum ada rekaman yang cocok, omit beralasan, bukan pop sintetis.
- Simpan master/audio asli per project di `projects/<slug>/public/audio/sfx/`; VO mentah di `public/audio/voiceover/` setelah rekaman, musik di `public/audio/music/` bila digunakan dan kontrak Master mendukungnya. Nama file stabil, deskriptif, ASCII dan tidak menimpa aset ACC.
- WAV PCM berkualitas baik (48 kHz dapat dipilih bila aset baru) atau format yang didukung tool; mono SFX dekat, stereo hanya saat spatial cue/ambience memang diperlukan. **Jangan memaksakan resampling atau format baru untuk project lama.**
- `source.kind` sesuai skema aktual (`own`, `openverse`, `real-recording`, `earshot`, `licensed-other`); catat judul, pencipta, URL sumber, lisensi, URL lisensi, izin komersial dan atribusi bila diwajibkan. Bukti halaman asal lebih kuat daripada hasil pencarian Openverse.
- Jangan mengambil SFX/musik dari Easy2Boot, video contoh, CapCut, brand atau internet tanpa hak. Aset original boleh dipakai ulang hanya jika hak, scope dan pengemasannya jelas; **jangan mengubah project lain**.
- Jangan menambah dependensi baru hanya demi sound; Master v2.0.0 memakai Remotion 4.0.538. `Real SFX` adalah metodologi skill pihak lain, bukan renderer terpasang; `earshot` opsional, tidak diasumsikan tersedia.
- Jika file belum dibuat/diunduh dan belum diperiksa, status `planned`; jangan membuat file palsu, mengisi metadata lisensi asal, atau menamai stem placeholder sebagai final.

## 7. Cue sheet dan implementasi Remotion (kontrak Master aktual)

File: `projects/<slug>/production/sound-cues.json` (`schemaVersion: 1`). Minimal cue: `id`, `scene`, `action`, `startFrame`, `impactFrame`, `endFrame`, `status`, `file`, `source`; `gainDb` direkomendasikan. `kind` dan `sceneFrame` boleh dipakai bila kode project mendukung.

- **Frame dalam JSON: absolut terhadap full video** seperti implementasi Easy2Boot dan Shutdown. Jika scene component memakai `Sequence` lokal, kurangi startFrame scene dengan benar. Catat scene boundaries dari komposisi aktual, jangan menebak.
- Dalam Master ini validator menganggap `startFrame ≤ impactFrame ≤ endFrame` dan `endFrame < durationInFrames`. Implementasi `SceneSoundCues` saat ini menggunakan `durationInFrames = endFrame - startFrame + 1`, sehingga **endFrame inklusif** untuk cue. Jangan tertukar dengan end frame **eksklusif** pada VO Guide/narration beats.
- `status: planned` untuk cue belum memiliki aset; `status: ready` **hanya** bila aset tersedia. `status: omit` = keputusan disengaja tidak memakai SFX. Status dokumen `draft/review/ready/final` bukan bukti mix sudah didengar.
- Catat `gainDb` dan hubungan cue dengan VO/objek; pastikan `impactFrame` sesuai frame aksi. Jangan menempatkan klik sebelum kursor menekan atau confirmation sebelum sistem berhasil.
- Di scene gunakan `Sequence` + `Audio` / `Html5Audio` dari `remotion` yang memang terpasang, serta **path literal** `staticFile('videos/<slug>/audio/sfx/nama.wav')` setelah sync. Jangan mengimpor `@remotion/media` / `@remotion/sfx` tanpa pemeriksaan dependency.
- **Cegah double audio**: satu cue satu jalur playback. Bila legacy scene-wide WAV sudah ada, audit dan turunkan/matikan yang bentrok sebelum menambah one-shot. Jangan ubah legacy ACC tanpa izin.
- **Metadata tidak otomatis memutar SFX.** Pastikan cue benar-benar dipanggil source pada titik semestinya; sinkronisasi dan durasi file tidak diverifikasi cukup oleh JSON saja.
- Editing: beri nama track/cue, pisahkan stem SFX/VO/music. Jangan flatten semua audio ke MP4 tunggal tanpa mempertahankan sumber dan cue. Setiap revisi sound mempertahankan ID/slug/layer ACC.

## 8. QA bertahap — jangan samakan source dengan output nyata

| Tahap | Pemeriksaan minimum | Klaim yang sah |
|---|---|---|
| Storyboard | Cue/omit dan fungsi transisi per scene, ruang VO, CTA→Cover | `DIRENCANAKAN` |
| Source | Aset ditemukan, cue/frame terurut, asal/lisensi, tidak ada duplikasi terlihat dalam kode | `SOURCE CHECKED` |
| Validator | `node tools/qa-sound-cues.mjs projects/<slug> --strict` | `CUE METADATA VALID` jika lulus; **bukan** bukti audible |
| Preview | Audisi time-aligned untuk click/impact/tail, boundary, panjang WAV, dual-track | `PREVIEW DIAUDISI` bila benar-benar didengar |
| Render MP4 | Audit suara, drop/cut, clipping, loudness/true peak dengan FFmpeg jika tersedia | `RENDER AUDIO DICEK` setelah didengar + diukur |
| Perangkat | Speaker HP, headphone, volume rendah, mono fold-down, kalimat VO | `LISTENING QA LULUS` jika seluruh tes relevan dilakukan |

**Wajib cek khusus:** perubahan scene saat transisi, ketepatan click/hotspot, suara kejutan terlalu keras, suara berulang, gap senyap tak disengaja vs silence yang direncanakan, clipping, subtitle/VO, lisensi aset, fade-out akhir, dan akhir cover yang tenang. Jika tooling tidak ada, tandai `BELUM DIUJI` dan jangan menyatakan final quality 100%.

### Batas otomatisasi saat ini

`tools/qa-sound-cues.mjs` memvalidasi skema dasar, frame dalam total durasi, keberadaan/header minimum audio, dan metadata hak pakai. **Belum** memvalidasi apakah impact cocok dengan frame visual, apakah WAV ter-decode sepenuhnya, durasi WAV vs cue, cross-scene audio, sound ganda di root+scene, waveform/mixing, audio licensing di situs asal, atau kualitas hasil MP4. Audit itu memerlukan inspeksi source/preview/render dan listening aktual. Jangan menyebutnya otomatis teruji.

## 9. Aturan keputusan untuk ChatGPT baru

1. Baca dokumen ini setelah `CHATGPT-READ-FIRST.md` dan aturan produksi. Jangan meminta pengguna menjelaskan sound/style/VO dari awal jika sudah ada di Master.
2. Saat **membuat video baru**, lakukan sound planning otomatis (termasuk `omit`), tanpa bertanya “mau sound effect?”; semua SFX aktual tetap dipilih berdasarkan tindakan dan ketersediaan lisensi.
3. Saat **merevisi** sound/scene, ubah hanya file terkait; jangan mengubah scene, tempo VO, cue, sound assets atau narasi yang sudah ACC di project lain.
4. Kirim revisi sebagai **FILE CHANGE ONLY** berisi file baru/berubah dengan path relatif Master agar pengguna copy–paste–Replace. Jika hanya audit/storyboard, jangan tulis source.
5. Laporkan tiga status terpisah: `sound plan`, `asset/source implementation`, dan `audio rendering/listening QA`.

## AUTOMATIC SOUND IMPLEMENTATION LOCK v2.2

Video baru wajib SFX aktual sejak build pertama, tanpa menunggu ACC visual/VO. `planned` hanya untuk storyboard/prototype belum selesai, bukan delivery lengkap. Semua aksi/transisi dievaluasi; `omit` wajib beralasan, termasuk bila seluruh video memang hening. Full/segment menggunakan sumber cue yang sama, tanpa double playback. cover tanpa VO/subtitle; mini-demo boleh SFX; hero hold tenang. Setelah ACC, pertahankan cue/visual terkunci dan hanya sesuaikan dengan izin; mixing final setelah VO.

Gate baru `soundImplementationContract: "cue-track-v1"` pada manifest video baru. Isi `production/sound-cues.json` (schemaVersion 1, status review/ready/final, tidak kosong, setiap scene punya cue atau omit). Untuk ready: file WAV/MP3/OGG asli, source/licence, gainDb, frame absolut inklusif; cue tidak melewati batas segment. Copy `templates/sound-cue-track/SoundCueTrack.tsx` ke `src/components/` tanpa mengubah mesin track; buat `SoundAssets.ts` dengan map literal `'audio/sfx/nama.wav': staticFile('videos/<slug>/audio/sfx/nama.wav')`. Import track pada entry dan SegmentVideo jika segments ada; satu callsite full `<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/>` dan segment `<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/>`. Props default `showSfx: true`, `sfxGain: 1`; edit cue JSON / WAV / gain, bukan track mesin. Jika semua omit, map kosong boleh. Untuk project tanpa segments, cue pakai S01 dan hanya entry full.

Jalankan `npm run qa:sound -- projects/<slug> --strict` dan `npm run addon:validate -- projects/<slug> --production --syntax`; gate production otomatis cek kontrak audio. Legacy tanpa marker tetap kompatibel pada pemeriksaan non-production. Gate adalah pemeriksaan statis (metadata, aset, canonical track, pemanggilan source dan timing), bukan bukti runtime/audible; render MP4 pertama dengan SFX, periksa audio stream/peak serta listening QA. Jika render tidak tersedia, tandai belum teruji; jangan klaim preview/audio final. Tidak mengubah proyek ACC lain.

## Local-First adapter v3.0 (pengadaan; kontrak cue tetap v2.2)
Baca `docs/SFX-LOCAL-FIRST.md` untuk setiap build/preview baru. Gunakan WAV lokal dan CLI `tools/sfx-local.mjs` sebelum render: verifikasi katalog, pilih karakter/aksi, staging cue dan map, copy aset ke add-on. Openverse hanya kurasi opsional, Real SFX metode, Earshot opsional jika tersedia. Tidak ada API/network saat render; tidak mengklaim suara sintetis sebagai rekaman. Library/pack tidak menggantikan listening QA, dan tidak ada retrofit project lama.


**Living Editorial / LOCAL-FIRST quality gate:** gunakan kebijakan pemilihan dan listening di dokumen ini; pengadaan, provenance, dan receipt di `docs/SFX-LOCAL-FIRST.md`. Tidak retrofit proyek ACC.

## Text-adaptive track (opt-in only)
Keep manifest `soundImplementationContract: cue-track-v1`; optionally set `soundTrackVariant: text-adaptive-v1`. Copy `templates/sound-cue-track/SoundCueTrack.text-adaptive-v1.tsx` to `src/components/SoundCueTrack.tsx` and `SoundTyping.ts` alongside it. Both are canonical for this variant. Legacy template unchanged. Only use when visual text reveal actually follows a supported formula; verify it against source and test changed/empty Props.

Ready typing cue has one PCM16 WAV no longer than one frame, plus `typing: {prop,mode,originFrame,localStart,localEnd,...}`. Modes: rate (startSeconds, charsPerSecond; floor), offsets (increasing offsets from localStart; floor proportion of visible steps), round (round proportional progress). Start/end match the rule window, frame bounds inclusive. Cue impactFrame for typing marks window start, not necessarily first audible tap. One sound per frame of increased visible character count; if several characters appear in one frame use one sound. Empty or no visible increment = silent. Full/segment share one schedule; source and props only, not a claim of native editing of audio timeline. `textProps` at both entry callsites must map typing props to `p.<prop>` in first occurrence cue order. Maintain metadata when visual timing changes; do not edit approved visual to match sound. `qa:sound --strict` checks exact canonical track, valid prop/window/mode and WAV length. This is not a generic ASR alignment engine or proof of actual rendered sync.


## Interactive Sound Review — ACC 2026-11-28
Auto Select → Listen → Compare → Replay → ACC → Remember. Gunakan `audition-v1` pada video baru compact-balanced-v1: pilih SFX eksternal CC0/Public Domain yang sesuai role, character, intensitas, durasi aksi dan batas segment; prioritaskan Preferred lalu Alternative. Pending-function/listening hanya kandidat audition, kecuali pack Wyzowl terverifikasi boleh auto-select untuk draft motionSound (bukan ACC); KEEP tidak berarti fungsi disetujui. Legacy sintetis tidak fallback otomatis; bila tidak cocok, omit beralasan. Mouse dan key tap tetap wajib rekaman fisik sesuai aksi.

Setiap preview yang meninjau sound berisi MP4 aktual dan HTML Sound Review offline berbasis **render scene yang sama dengan showSfx:false**, tetap mempertahankan bed VO/music jika ada. HTML memutar WAV aktual, menyediakan Solo, A/B gain sama, replay motion, gain, silent, alternatif relevan, ACC per cue dan preferensi opsional. Jangan klaim waveform tiruan atau tombol mockup sebagai audio playable. Jika render tidak tersedia, beri WAV audition saja dan nyatakan motion context belum tersedia; jangan pakai animasi tiruan sebagai preview aktual.

**Format review yang ACC (Sound-Audition-Interactive-Demo):** satu HTML self-contained offline per scene, preview portrait di kiri, kartu aksi/cue di kanan (mobile ditumpuk). Di bawah video ada Play motion + SFX, Pause, Stop/reset dan progress; tiap kartu memuat dropdown relevan/Silent, Play terpilih, A (awal) dan B (pilihan) dengan gain sama, gain slider, replay aksi, ACC eksplisit, serta preferensi opsional. Hasil pilihan/JSON terlihat dan bisa disalin atau diekspor; jangan meminta pengguna membuka Studio untuk audition. Katalog global 45 aset hanya opsional, bukan pengganti review scene. Gunakan video Remotion SFX OFF aktual; jika unsupported atau render gagal, laporkan dan beri audition WAV terpisah, bukan HTML mockup diklaim aktual. Tidak perlu mengirim full katalog pada setiap preview.

Ekspor JSON dan kirim ke ChatGPT. Validasi project fingerprint, katalog, ID/asset hash dan timing memakai `tools/sound-review.mjs check`. JSON hanya proposal, tidak auto-write; baca state/ACC dan lindungi visual/VO/scene/asset terkunci. Terapkan hanya cue yang dicentang ACC; pertahankan sound lain, copy WAV exact bytes, update cue/map/plan/provider-log dan catat Sound ACC di decisionLog dan merge `soundApprovals` dari proposal ke PRODUCTION-STATE.json setelah cue source benar-benar sesuai; board generated membaca fingerprint dan menandai STALE bila cue berubah. Jangan mengganti map seluruhnya atau memberi Sound ACC pada cue lain. Preferensi permanen disimpan hanya atas pilihan eksplisit ke `library/sfx/audition-preferences.json` (merge, jangan reset), tidak memberi ACC video lain. Full/segment tetap satu SoundCueTrack.

Runtime browser review bukan final mix: periksa audio aktual render Remotion, impact, tail, overlap, clipping, VO clarity dan listening. Review mendukung PCM one-shot dan text-adaptive-v1: event frame berasal dari SoundTyping canonical, gain offset dari track canonical, Props default harus sama dengan render. Solo/A/B mendengar satu sampel; Replay aksi/Play motion memutar semua event. Alternatif adaptive wajib recorded PCM16 <= satu frame, bukan cuplikan typing panjang; jika tidak tersedia, pertahankan sampel legacy atau omit atas ACC, jangan buat fallback baru. Lihat perintah di SFX Local-First.

Final mixing tetap di Master: target publikasi dan gate output dimiliki Operasional Studio. Pertahankan VO dominan, gain SFX sesuai review, musik opsional; ducking atau koreksi hanya bila diperlukan, berdasarkan listening. Tidak ada auto-processing rekaman ACC.


## Living Editorial — v2.4 (arah default video baru; legacy hanya scope sound yang diminta)
Benchmark karakter: Shutdown preview D (VO + bed instrumental + motion micro-SFX), dipilih pengguna 29-11-2026. Bukan ACC per cue, bukan mix universal. Pertahankan visual, VO, caption, timing dan lock di luar scope. **Motion-responsive authoring (wajib pada video baru, tidak retrofit):** buka source motion/beat/scene aktual dan inventaris semua kejadian visual bermakna di `production/SOUND-PLAN.md`: objek/layer, aksi, frame onset/contact/settle, skala visual, berat/material/kecepatan, karakter suara, cue ID atau alasan silence. Satu baris per aksi independen; kelompok layer yang bergerak serempak sebagai satu aksi boleh satu cue (cantumkan anggota), bukan satu cue generik untuk seluruh scene. Bandingkan plan dengan keyframes dan playback aktual, termasuk masuk/keluar objek, perubahan state, transisi dan cover; hold, caption dan cursor glide minor boleh silent. Jangan sengaja menghilangkan bunyi gerakan yang bermakna hanya karena library terbatas; cari sumber CC0/Public Domain legal saat authoring, audition kandidat yang sesuai, laporkan gap bila gagal. Tidak mengambil audio dari referensi atau synth fallback.

Pada `sfx-local prepare`, gunakan field authoring opsional `motionSound: {target, event, scale, required, reason}` untuk setiap request baru (schema cue tetap 1, tanpa marker manifest baru). `target` nama objek/layer, `event` reveal/move/contact/reaction/transform/settle/result/transition/typing/hold, `scale` micro/small/medium/large berdasarkan persepsi berat/ukuran, bukan ukuran bounding box saja; `required` true untuk aksi yang membutuhkan bunyi; `reason` jelaskan karakter/material/tempo, konteks dan keputusan mix. Gunakan `role`, tag, `character`, `intensity` dan budget durasi existing. Pilih berbeda sesuai aksi: klik/ketik fisik = rekaman tepat, gerak kecil = micro texture singkat, gerak panel besar = movement lebih penuh dengan tail sesuai jarak, contact = attack presisi, perubahan bentuk = texture berbeda, hasil = feedback hanya jika benar terjadi. Jangan menyamakan semua gerakan menjadi whoosh/pop, atau memaksa efek berlebihan pada tiap frame. Gerak cepat tidak otomatis keras; objek berat tidak otomatis bass. Prioritas VO, fokus, konteks. Gunakan `required:false` dan reason untuk silence disengaja atau gap aset yang tidak kritis; gap berbeda dari silence kreatif. Required yang belum dapat dipenuhi memblokir staging/QA terkait sampai ditemukan aset atau keputusan editorial yang sah, bukan diganti suara palsu.

Tool memberi kandidat gain per cue ketika `gainDb` tidak eksplisit: offset skala micro/small/medium/large −5/−2/0/+3 dB, intensity subtle/normal/strong −2/0/+2 dB, koreksi maksimum ±4 dB dari RMS blok 20 ms terkeras relatif −12 dBFS, terhadap gain katalog; hasil dibatasi −80..0 dB. Ini titik awal teknis, bukan loudness perseptual, normalisasi atau mix final. Gain eksplisit tetap menang. Periksa attack, spektrum, masking VO, headroom dan volume HP melalui audition/render; adjust per cue. Untuk auto-selection motionSound, gunakan prioritas dan prinsip Transition default di bawah: hak, karakter, fungsi, fit, konteks dan preferensi tetap dijaga; intensity memakai metadata/tag sebagai petunjuk, bukan pengukuran loudness. Variasi transisi hanya di antara kandidat sebanding; aksi non-transisi tetap memakai riwayat per scene. Pengulangan sengaja untuk mekanisme sama boleh; varian harus tetap sesuai aksi. Tidak mengubah bytes WAV maupun preference/ACC. Wyzowl terverifikasi boleh auto-select draft motionSound dengan tag tepat; OGSI terkurasi setelah original terverifikasi juga boleh auto-select draft dengan tag spesifik; pack pending lain tetap kandidat eksplisit. Tidak ada auto-approve. Saat apply pilihan Sound Review, pertahankan target/event/reason, clear assetGap bila aset sudah benar, dan ubah required menjadi false hanya jika silence disetujui eksplisit; update cue/hash/state sesuai scope.

Cue coverage mengikuti perubahan yang terlihat: reveal, start movement, contact, settle, typing, transform, response, result, transition/handoff. Periksa dari motion/source aktual per beat, bukan menempel jumlah cue dari video benchmark. Satu respons untuk satu aksi; grouped micro-actions boleh satu cue; jangan bunyikan tiap persen, cursor glide kecil, atau caption. Untuk typing nyata sinkronkan kenaikan karakter (atau cuplikan rekaman sesuai jendela); bila teks/timing diedit, re-review cue; adaptive hanya bila kontrak mendukung. Physical mouse tetap rekaman CC0 exact bytes + bukti hak, bukan pop desain.

Layer terpisah: VO 1x (dominan), physical SFX, motion/texture SFX, bed instrumental tanpa vokal (opsional menurut karakter dan hak), ambience hanya bila diperlukan. Gunakan bed kontinu dengan fade lembut dan ducking berdasarkan VO jika tersedia; bila hanya energi mix, label proxy. Ducking awal 4–7 dB sebagai kandidat, bukan gain wajib. Envelope baked boleh untuk review bila disimpan terpisah dari VO/SFX, jelaskan cara rebuild jika VO/timing berubah. Full dan segment mengambil slice bed yang sama, satu playback owner; showMusic/musicGain dan showSfx/sfxGain terpisah jika dipakai, default sesuai scope; cover tanpa VO/subtitle; SFX mini-demo dan ekor bed boleh, fade natural, silence hanya keputusan kreatif atau ACC lama. Jangan tambah runtime, dependency, atau track VO campuran. Gunakan musik orisinal yang disetujui pengguna atau aset dengan hak komersial/redistribusi jelas; jangan mengambil musik dari video referensi.

Jika library belum punya aset yang sesuai, ChatGPT otomatis cari sumber eksternal CC0/Public Domain saat authoring, periksa halaman asal dan bukti hak per aset, download bila akses legal tersedia, simpan WAV lokal + provenance dan checksum, lalu audition kandidat. Ikuti SFX Local-First (termasuk staging dan importer); tidak perlu menunggu koleksi user lengkap. Jika hanya dibutuhkan satu video, boleh staging aset project-local dengan receipt, tidak auto-promote ke global preferred. Aset turunan non-mouse hanya untuk edit yang disetujui (contoh D-style trim/fade/excerpt), simpan original terpisah, source/derived hash, parameter dan path; tidak mengganti bytes sumber/katalog. Mouse asli tidak diproses ulang. Jangan bypass login, gunakan preview MP3 tak berizin, atau synth fallback lama. Jika download/rights/fit gagal, omit dan sebut gap. Preferensi global hanya setelah user eksplisit memilih aset; tidak infer dari persetujuan karakter mix.

QA: peta cue/omit per gerakan bermakna, cek overlap/duplicate, frame/segment tails, exact source refs, loudness/peak, VO clarity, mono, continuity dan audio outro cover tanpa VO/subtitle. Bandingkan current vs Living Editorial pada visual/VO sama; review HTML existing dari native SFX OFF dengan bed retained, tidak klaim jika runtime tidak tersedia. SFX density bukan target angka atau bukti kualitas. Jika musik gain/VO berubah, periksa headroom/ducking dan render ulang. Sound ACC tetap per cue; persetujuan arah ≠ final.

Production review baru: `SOUND-PLAN.md` wajib memakai tabel `Cue | Scene | Objek | Aksi | Impact frame | Event | Skala | Intent | Keputusan | Alasan` seperti starter, satu baris per cue/omit, persis sesuai JSON. Tambahkan onset/settle visual, karakter/material, kelompok dan peran VO dalam catatan bila relevan; `motionSound` wajib pada setiap entri; ready wajib intent, gain eksplisit -80..0 dB, WAV PCM, hash, asset ID, creator, URL dan rightsEvidence CC0/Public Domain. Validator mencocokkan ID/hash, metadata sumber/karakter/fungsi katalog (pending category hanya kandidat audition, bukan ACC), atau receipt project-local pada provider log sesuai Local-First. Validator memeriksa metadata dan kecocokan bytes, bukan kebenaran lisensi eksternal, kelengkapan inventaris visual atau listening. Legacy tidak dimigrasikan.

### First-preview sound evidence (Living Editorial)
Use the existing SOUND-PLAN/cue JSON/provider receipt to account for each meaningful action/response/hold. Review native full mix and scene SFX-OFF video + offline Sound Review using the exact candidate; compare gain-matched alternatives, event scale/material, onset/impact, tail at boundary, repetitive motifs and VO masking, including silence where appropriate. Check asset/hash/licence/decoded PCM and actual interval before mixing; source metadata/FFprobe do not prove naturalness. In QA-REPORT record checked cue, frame, expected vs heard, candidate gain, recheck/listening status; only actual explicit per-cue user selection is Sound ACC. No new fallback library or synthetic substitution for physical action.

## Transition default — Intelligent Selection (2026-12-02)
Untuk video baru, gunakan library lokal sejak build pertama; tidak perlu Showcase, audition katalog atau approval tambahan sebelum preview biasa. Lima prinsip:

1. **Context first:** baca motion aktual, gunakan role/tag spesifik dan `motionSound.reason` yang menjelaskan gerakan. Slide halus = air/whoosh; swipe layar = swipe/glass; kertas = paper; zoom-in/out sesuai arah; collapse = reverse; perubahan bentuk = morph/shrink/stretch; digital = glitch hanya bila visual mendukung. Tag eksplisit mengalahkan petunjuk kata sederhana pada reason (tag zoom umum masih dapat diperjelas arah). Jangan mengandalkan reason sebagai pemahaman bahasa penuh; bila ambigu, pilih tag yang tepat. Untuk transisi umum, selector membatasi keluarga netral/air/swish; keluarga khusus tidak dipakai hanya untuk variasi. `character` dan tag role tetap filter wajib, `either` tetap memprioritaskan recorded yang cocok; pakai `synthetic` bila memang menginginkan designed SFX. Jika tidak ada kandidat sesuai, cari aset sah, koreksi intent atau putuskan silence secara sadar, bukan fallback acak.
2. **Creative freedom:** satu SFX cukup bila tepat; layer tambahan hanya jika memperkuat aksi independen (mis. paper slide + light impact, zoom + digital blip, riser + settle). Buat request terpisah per fungsi dengan frame dan gain sendiri pada cue-track-v1 existing; jangan layer otomatis, jangan mengubah WAV asli. Silence bila tepat.
3. **Natural synchronization:** sesuaikan `impactFrame` dengan sync point aktual (Wyzowl `upstream.syncMeets`: move-peak, arrival, release, action-start atau instant), bukan selalu pada cut. Gunakan `targetDurationFrames`, `maxDurationFrames` dan fit segmen; tidak memotong tail atau mengubah kontrak boundary. Periksa timing kandidat hasil staging terhadap keyframe; bila tidak cocok, pilih tag/ID lain atau revisi anchor dalam scope.
4. **Non-generic:** selector draft menilai preferensi yang sah, karakter, kecocokan intensity, lalu durasi sebanding (bucket selisih 150 ms sebagai heuristik); baru menghindari aset transisi terakhir dan pemakaian berulang lintas scene. Urutan selection berdasarkan impactFrame; deterministik, boleh mengulang suara yang paling cocok. ID eksplisit, audition manual, dan proteksi ACC tetap berlaku. Tidak mengganti audio existing secara otomatis.
5. **Voice priority:** gunakan gain adaptif existing atau gain eksplisit sesuai kebutuhan, ruang VO dan headroom; review attack, tail, overlap, mono, dan masking pada preview aktual. Metadata/QA statis bukan listening; tidak ada auto-approve.

### OGSI complementary palette (setelah import)
Aturan lima prinsip tetap. Untuk OGSI pakai `motionSound` dan role + tag spesifik: `transition` + `swish`, `paper`, `cloth`, `window-expand`, `window-collapse`, `panel-open`, `panel-close`; `impact` + `paper`, `glass`, `metal`, `wood`, `soft-landing`; `foley` + `latch` atau `metal-click`; `confirm`/`warning` hanya bila hasil benar terjadi; `technology` + `mechanical-open`, `mechanical-close`, `digital-rise` hanya bila visual jelas membutuhkan karakter tersebut. Role tags wajib seperti biasa. Gunakan karakter synthetic/either untuk designed candidate; jangan mengklaim recorded. Wyzowl tetap opsi umum; jangan memilih OGSI spesifik hanya demi variasi. Anchor OGSI estimasi attack/peak, bukan sync point resmi; QA pada preview biasa, tidak perlu katalog approval tambahan.
