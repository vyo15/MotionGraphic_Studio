# MOTIONGRAPHIC STUDIO — MOTION DIRECTION RULES v3.0 — FOCUS-DRIVEN & SEMANTIC CHOREOGRAPHY

**Tujuan:** kualitas motion Easy2Boot menjadi standar *prinsip*, bukan salinan efek. Berlaku default untuk video baru; tidak membuka scene ACC tanpa permintaan.

**Narrative intent handoff:** ambil arsitektur cerita dan viewer state IN/OUT dari Creative Intelligence v2.1 dan storyboard. Pilih objek utama, pemicu, aksi dan bukti state change yang membawa penonton ke pemahaman berikutnya. Jangan hanya mengganti headline di atas pose yang sama; aksi prosedural yang penting harus diperagakan. Gunakan shot, skala, kamera dan transisi yang mengarahkan perhatian pada informasi baru; hold jika membantu memahami. Tidak perlu gerak terus-menerus, kuota zoom/cut, atau perubahan style. Uji hook dan aksi berisiko dari kandidat aktual; pertahankan kontrak dan ACC.

## 0. Motion applicability — shared / channel / technique

Satu pemilik arah gerak: dokumen ini. Identitas channel ditentukan PRODUCTION-RULES §1A, bahasa visual oleh Design System, dan kontrak oleh Motion Plan. Gunakan **aturan universal + satu profil channel aktual (jika diketahui) + teknik/style yang benar-benar dipakai pada beat**. Profil channel lain bukan default tambahan. Legacy tanpa channel: gunakan maksud beat dan source aktual, jangan menebak metadata. Revisi tidak mereset pilihan atau membuka ACC. Permintaan eksplisit tetap dalam scope dan kontrak.

| Scope | Berlaku jika | Arah motion |
|---|---|---|
| Universal | Semua beat | Fokus, kontinuitas, gerak termotivasi, waktu natural, frame deterministic, state/pose yang konsisten, keterbacaan, editability dan keamanan visual |
| `teknologi` — V-Tutorial | Channel aktual teknologi | Pemahaman dan ketepatan langkah; tunjukkan prasyarat/aksi → respons nyata → hasil terbaca bila ada prosedur; konsep/diagram dapat memakai relasi, perbandingan atau hold tanpa klik/aksi buatan |
| `titipkan-kisah` — Titipkan Kisah | Channel aktual cerita | Pengalaman manusia; situasi → kejadian/observasi → reaksi/perubahan perhatian/emosi → ruang merasakan, hanya jika relevan. Hold, ekspresi, eye trace, napas, jeda, gesture ringan atau keheningan boleh membawa beat tanpa solusi, hasil teknis atau animasi baru. Jangan memaksa emosi sedih, gesture atau perubahan kamera pada setiap frasa. |
| UI / mekanisme / data | Beat benar-benar menunjukkan UI, mekanisme atau data | Akurasi state, hotspot, skala, respons, reading hold; berlaku juga jika cerita menampilkan perangkat yang penting, bukan karena channel teknologi saja |
| Tema 3 — Immersive POV | Beat menggunakan POV/karakter dalam ruang | Anatomi, pose, kontak, support, depth, perspektif dan continuity sesuai POV Authoring; berlaku sama untuk tutorial fisik dan cerita. Tidak memaksakan estetika storytelling pada tutorial, atau pointer tutorial pada cerita. |

Contoh: cerita membaca pesan di HP memakai eye trace, genggaman, reaksi/hold; jika isi layar penting, gunakan juga teknik UI. Tutorial kabel LAN memakai POV rig/contact + langkah crimp yang benar + hasil; tidak perlu menambah konflik atau acting emosional. Diagram DNS tanpa karakter memakai mekanisme dan fokus; tidak membutuhkan POV. Beat refleksi tanpa aksi baru memakai `hold`, action/reaction null sesuai Motion Plan, stateIn/stateOut yang jujur (perhatian/emosi/pose boleh tetap).

Catat channel aktual/rekomendasi, style/teknik per beat, tujuan motion dan alasan pada storyboard existing; QA hanya menilai cabang yang relevan, tandai N/A dengan alasan. Kontrak bersama tetap wajib; profil tidak mengubah caption, spatial bounds, timeline, runtime atau ACC. Tidak ada field, workflow atau gate tambahan.

## 1. Grammar per beat

**PESAN → OBJEK → PEMICU → AKSI → REAKSI → HASIL → HOLD → TRANSISI.** Ini grammar adaptif untuk beat aksi, bukan kewajiban semua beat. Untuk observasi/refleksi/establish/hold gunakan bagian yang bermakna sesuai §0; action/reaction boleh null menurut kontrak. Tentukan dulu *apa yang berubah pada pemahaman, perhatian atau pengalaman penonton*.  Jika objek hanya datang-pergi tanpa menjelaskan proses, kurangi atau ganti gerakan. Tiap scene harus punya **poin masuk**, satu fokus utama, dan **poin keluar** yang dirancang sebelum animasi dibuat.

| Tahap | Pertanyaan sutradara | Pemeriksaan |
|---|---|---|
| Pesan | Satu hal apa yang ingin dipahami? | Bisa diringkas satu kalimat |
| Objek | Komponen apa yang mewakili topik? | Bisa dilihat, bukan hanya teks |
| Pemicu | Kenapa gerakan mulai sekarang? | Sesuai narasi/peristiwa |
| Aksi | Gerak apa yang bermakna? | Realistis sesuai mekanisme |
| Reaksi | Akibat yang terlihat? | Tidak mendahului pemicu |
| Hasil | Apa kondisi berbeda? | Ada bukti state akhir |
| Hold | Berapa lama perlu dipahami? | Visual memberi waktu baca |
| Transisi | Mengapa scene berikutnya muncul? | Hubungan bentuk/posisi/arah/konteks |

## 2. Ritme dan easing pada 30 FPS

Angka berikut **panduan awal**, bukan keharusan: entrance 0,25–0,5 dtk (~8–15 frame); transisi ringan 0,3–0,6 dtk (~9–18 frame); meaningful hold ±0,8–2 dtk (~24–60 frame). *Beat bridge* dapat lebih panjang bila menyampaikan informasi (seperti USB Match Move Easy2Boot). Narasi asli, hasil pembacaan di HP, dan source ACC lebih prioritas daripada durasi default.

- Gerakan penting memiliki **anticipation → action → follow-through**: mulai terarah, akselerasi wajar, menyentuh target, bereaksi, lalu stabil. Boleh memakai `spring` atau interpolasi kurva yang dirancang, jangan semua benda memantul.
- **Progressive reveal:** tampilkan satu perubahan penting per beat; Untuk beat UI: UI dibuka, tombol dipilih, proses terjadi, hasil ditahan. Untuk beat cerita: reveal situasi, ekspresi atau perubahan perhatian hanya bila termotivasi; pertahankan hold jika lebih kuat. Hindari entrance serentak tanpa hierarki.
- **Camera intent:** pan/zoom hanya saat mengikuti target atau menjelaskan hubungan/skala. Jangan zoom berulang untuk menyembunyikan UI salah atau mempercepat VO. Pastikan tidak memangkas teks/objek penting.
- **Continuity:** urutan pilihan: same object/carry → match move → match cut/bentuk/warna → motivated cut. Fade boleh digunakan bila sesuai ritme; jangan paksakan semua transisi memakai benda yang sama. Posisi akhir scene A harus kompatibel dengan posisi awal B, termasuk overlap frame dan status objek.
- **Status/penghitungan waktu:** jangan tampilkan hasil sukses sebelum tindakan benar terjadi. Jika memperlihatkan masa depan sebagai simulasi, beri konteks jelas sebelum kembali ke proses saat ini.
- **Keselamatan visual:** hindari flash berkedip, shake ekstrem, gerak cepat tanpa hold, atau ornamen tak perlu. Keterbacaan lebih penting daripada jumlah efek.

### Attention direction & pacing
Gunakan viewer promise dan mini payoff dari storyboard, sesuai `docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md`. Satu perubahan makna per beat; pertahankan eye trace, baca hasil sebelum fokus berpindah, hindari gerak kosmetik atau cut/zoom menurut interval tetap. Review onset aksi, reaksi, hold, handoff pada frame dan preview bergerak aktual. Perpendek repetisi hanya jika tidak menghilangkan langkah, reading time, narasi natural atau ACC; VO aktual tetap pemilik timing.

## 3. Pemilihan teknik otomatis sesuai topik

| Konten | Teknik utama | Yang wajib dieksekusi |
|---|---|---|
| Windows/software | Living Screencast | UI/shortcut/tombol/menu/feedback akurat; hotspot klik benar |
| SOP/prosedur | Instruction Manual | Urutan fisik yang dapat diikuti, indikator status |
| KPI/Excel/data | Data Storytelling | Nilai nyata, skala/label jujur, satu insight setiap beat |
| Jaringan/mekanisme | Precise Mechanism | Aliran, hubungan komponen, sebab→akibat bisa diikuti |
| Hook konsep/angka | Swiss Motion | Grid, tipografi presisi, peralihan fokus terencana |
| Pengalaman manusia / konflik sehari-hari | Immersive POV Flat Vector (Tema 3) | Subjective camera, anatomi seluruh tubuh, interaksi objek/karakter, soft shading dan continuity ruang; pindah ke UI asli jika perlu |

Teknik boleh dicampur dengan selektif. Impact Stamp/Card Break/Fold & Unfold/Match Move dari Easy2Boot **opsional**, bukan preset wajib. Jangan menyalin aset referensi pihak ketiga.

### Tema 3 — subjective camera & human choreography

Terapkan Connected Cartoon POV dalam `docs/visual/POV-AUTHORING-STANDARD.md`: world-first, pose-to-pose, rig parent–child, contact-driven choreography, state continuity dan motivated framing. Uji beat paling berisiko sebelum polish; tidak menambah fase approval.

Pilih POV jika meningkatkan pemahaman/empati (bukan efek wajib); establish dunia yang sama, eye trace ke objek, aksi manusia → respons nyata → hasil → hold. Sudut third-person/cut bermotif jika harus menjelaskan postur atau memperlihatkan aktor lain. Jangan otomatis menambahkan karakter baru, dialog, tindakan atau waktu yang tidak ada di naskah. Untuk Shutdown Otomatis, eksperimen POV soft shadow hanya benchmark, bukan izin membuka scene ACC atau mengubah VO.

- Per karakter tetapkan handedness, skala/proporsi, silhouette, style dan pose awal/akhir sesuai Design System §Style-aware representation. Pilih pose-based SVG, envelope/contour deformation, FK/IK bounded atau teknik lain sesuai kebutuhan melalui POV Authoring; panjang tulang dan batas sendi untuk rig bila digunakan, bukan syarat detail visual. Terapkan weight transfer, center of mass/pijakan, anticipation/action/follow-through, overlap gerak dan breathing/blink seperlunya. Tidak meluruskan atau meregangkan ekstrem untuk mencapai target yang unreachable; ubah pose/posisi/kamera. Pergelangan dan lengan bergerak sebagai rantai yang sama; pertemuan kulit/pakaian overlap natural tanpa disk/garis keras. Siluet/grip mengikuti kontak dan tekanan; ubah pose hanya saat gesture membutuhkannya, tidak wajib animasi jari terpisah bila grip sudah stabil. Untuk pose sulit/side/back/grip, author contour dan occlusion order sesuai view; cek aktor tambahan juga. Evaluasi kualitas hasil melalui QA Checklist §Style-aware QA & design intent protection.
- Interaction anchors dan attachment: ketika grip aktif, transform objek mengikuti anchor genggaman yang sama; setelah release, pindahkan constraint ke support yang sesuai dan pertahankan hasil/state. Jangan menggerakkan objek dan tangan dengan kurva independen yang hanya kebetulan berdekatan. Untuk pointing, cek arah target tanpa memaksa kontak.
- Interaction anchors: target permukaan tombol/key/mouse/USB/kabel/HP, sisi kontak jari/grip, orientasi dan kedalaman; reach → contact → force/action → object feedback → release → settle. Kunci target dan tangan dalam ruang koordinat yang sama; jangan parallax terpisah benda yang bersentuhan. Rencanakan contact frame, error posisi, hold, occlusion/collision, bayangan kontak; cek frame sebelum/saat/sesudah. Tidak boleh mengklaim IK/contact hanya dari metadata. Foot plant/seat support untuk full-body; tidak melayang/sliding.
- POV camera sebagai arah pandang manusia: pan/tilt/reframe termotivasi, parallax selektif 2.5D, horizon dan ukuran perspektif stabil. Foreshortening dan arah tangan benar dari sudut mata; hindari shake, roll ekstrem, jump atau eye-blink flash. Eyelid/blink hanya bila bermakna (mis. mengantuk), jangan menutupi demonstrasi/teks wajib. Match move ke layar/UI yang benar dan kembali ke ruang dengan state sama; gunakan motivated cut bila perspektif berbeda. Pakai Portrait Camera Standard; caption tetap screen-space.
- Layer environment/light dan aksi memakai frame deterministik dari `useCurrentFrame()+sceneOffset` sesuai manifest global untuk full/segment. Waktu aksi sesuai beat VO, bukan speed-up; simpan keputusan di storyboard dan motion/spatial plan existing. Tidak tambah vocabulary runtime; gunakan ID existing (establish/focus-handoff/state-transform/path-motion/hold/shared-element/motivated-cut), detail human action di alasan. Sound cue/omit aktual pada kontak, langkah, geser kursi, keyboard atau room tone sesuai Sound Direction (CC0/recorded yang sesuai), bukan whoosh setiap kedipan. Jangan paksa ambient stereo/foley atau mengganti audio ACC. Preview/QA tetap native sesuai Master.

### Cinematic POV Direction — performance & editorial handoff Titipkan Kisah
Applicability sesuai Creative Intelligence §Cinematic POV Direction. Mulai dari maksud manusia, bukan daftar efek: perhatian/niat → persiapan yang diperlukan → aksi atau perubahan tatapan → reaksi/settle → ruang memahami. Pilih pose stabil, micro-gesture atau diam bila lebih tepat; jangan menambah gerak tangan, napas/bob, atau efek setiap frasa. Saat menoleh, pertahankan dukungan tubuh, posisi prop dan grip bila masih dipegang; lepaskan hanya jika aksi menunjukkan release. Pertahankan kontinuitas velocity/easing pada batas keyframe dan frame deterministik; cek onset/mid/settle untuk jitter, snapping, perubahan ukuran atau gerak kamera yang tidak sinkron dengan tubuh. Untuk cut/flashback, catat alasan hubungan perhatian, state, waktu atau kontras emosi, serta pose keluar/masuk; jangan menambahkan transition/zoom untuk menyembunyikan continuity yang rusak. Aksi penting harus mempunyai dampak yang terlihat bila relevan, bukan semua beat wajib aksi–hasil. Kamera dan rig mengikuti modul pemilik; suara/VO/caption tetap sesuai scope/ACC dan modul masing-masing.

#### First-pass human performance - Titipkan Kisah
Gunakan preview S01 Apa Mama Beneran Bangga (pilihan B, 20 Des 2026) sebagai acuan karakter stilisasi, bukan template pose atau ekspresi seragam. Terapkan pada beat relevan sebelum memperluas seluruh scene:
- Tetapkan identitas visual tokoh (siluet, rahang, mata, alis, ciri usia) dan maksud emosi per beat. Bedakan tatapan, ketegangan wajah, senyum, jeda, reaksi dan settle; mata memimpin gerak kepala saat tepat. Tahan pose bila diam lebih bermakna. Jangan memaksakan senyum, sedih atau gesture yang bertentangan dengan cerita.
- Gunakan anatomi stilisasi yang menyatu: bahu, siku, pergelangan, telapak dan jari yang terbaca. Kontak meja/prop mengikuti anchor world dan proyeksi kamera, grip dan release berurutan, support/occlusion dan contact shadow menyatakan bobot. Hindari tangan sarung tinju, lengan tabung, interseksi, prop transparan/melayang dan stretch untuk menutup gap.
- Pisahkan figur dari latar dengan siluet, nilai warna, arah cahaya dan hierarki edge sesuai style; bukan 3D atau shading berlebihan. Kamera hanya mendekat/beralih fokus ketika penonton perlu membaca informasi atau reaksi; cek ekspresi pada layar HP serta continuity antar shot.
- Periksa cue subtitle bersama prop, tangan dan title pada onset/hold/settle; kosongkan area baca lewat staging dan framing, jaga grip bila prop dipindah. Pertahankan ukuran, safe zone, timing, dan aturan tanpa shadow/panel jika itu kontrak channel; ubah hanya sesuai pemilik caption bila staging benar-benar tidak cukup.
- Sebelum full preview, buat satu native Remotion candidate bergerak untuk beat berisiko paling tinggi, A/B dengan audio dan durasi yang sama. Pilih benchmark kreatif, perluas sesuai emosi scene, lalu cek titik risiko setiap scene dan playback. Frame statis atau metadata PASS saja tidak membuktikan feel. Ikuti QA & anti-loop yang sudah ada; jangan menambah gate, renderer, atau menganggap pilihan benchmark sebagai ACC seluruh video.
- Pertahankan VO, subtitle, mix, timing, closing dan ACC di luar scope. Periksa ulang hanya risiko aktual dan perubahan terkait; bila hasil tidak membaik, diagnosis akar masalah sebelum revisi berikutnya.

#### Cinematic first-pass execution - Titipkan Kisah (proof before polish)
Terapkan director's shooting notes/storyboard dan POV Authoring yang sudah berlaku. Pilih shot berdasar fungsi: establish/wide untuk ruang; medium/two-shot untuk relasi; close-up untuk detail emosi; insert untuk pemicu; POV reveal dari arah pandang; reaction hold untuk mencerna; motivated cut/match untuk kesinambungan. Shot type dan teknik dapat beririsan, bukan kuota jenis shot atau cut per frasa. Jika shot tidak memberi informasi/emosi baru, pertahankan framing; periksa identitas, eye-line dan skala dalam screen HP.
- **Proof pose:** key pose diam, antisipasi, aksi/puncak, kontak/release/settle bila relevan. Tinjau siluet, bahu-siku-wrist, pijakan, penekanan, material, occlusion dan state prop sebelum polish. Jika pose rusak, perbaiki bentuk/constraint, bukan zoom, blur atau shadow penutup.
- **Proof shot:** native candidate bergerak pada beat paling berisiko dengan timing/acuan VO yang sama; gunakan A/B hanya bila ada pilihan kreatif bermakna. Cek mata/tangan/hero object pada ukuran HP dan area caption. Uji visual tanpa suara untuk kejernihan aksi, lalu dengan audio untuk makna/feel. Tidak menuntut semua kisah dipahami tanpa narasi.
- **Proof continuity:** cek sebelum/pada/sesudah beat dan cut, posisi, pose, prop, arah kamera/cahaya, akhir dan awal playback bersama caption/SFX. Untuk title ke outro lanjutkan persepsi state akhir, hindari reset blur/luma; periksa frame tetangga. Tidak ada flash, zoom-out logo atau reset state tanpa maksud.
- P0 = kegagalan aksinya (pose terputus, kehilangan anchor, fokus kritis tidak terbaca, flash, ACC/timing rusak); P1 = kualitas akting/fokus perlu dipoles; P2 = opsi estetika. Catat di QA-REPORT yang sama dan render ulang rentang yang terdampak, kemudian full preview sekali setelah continuity. Jangan menambah gate, renderer, timeline, workflow, skill wajib baru, atau mengklaim bukti dari metadata PASS. Video lama hanya scope revisi yang diminta; camera null legacy tetap jujur untuk proyeksi stylized yang belum dimodelkan dalam contract.

#### Performance subtext & editorial pacing - Cinematic POV v1.2
Satu beat memiliki intent dan perubahan fokus/reaksi (atau alasan hold). Buat key pose IN/peak/OUT yang benar-benar berbeda makna bila diperlukan: anticipation, weight shift/support, asimetri, secondary action/overlap/follow-through, reaction delay dan moving hold yang kecil. Uji pose karakter tanpa VO/subtitle: muka identitas berbeda, eyelid/alis/mulut tidak seragam; arah mata, kepala, bahu, siku, pergelangan dan jari tersambung, kontak alat/meja jelas. Tangan dekoratif/fist, lengan tabung, kaki terpisah dan gerak berlebihan adalah temuan saat mengganggu makna; tetap stylized, jangan mengejar anatomi foto. Ragu dapat berupa hampir meraih lalu berhenti; kecewa dapat berupa tatapan turun perlahan; kasih sayang dapat berupa menyodorkan teh lalu hold, bukan senyum berlebihan. Tindakan dan reaksi mengikuti cue asli, beri waktu membaca/merasakan; jangan tambah gesture, gerakan kamera, foley atau ketegangan yang tidak dibutuhkan. Potong saat pemicu perhatian atau perubahan waktu/aksi, bukan karena takut adegan diam. Jika arah kontinu tidak natural, gunakan cut dari world yang sama menurut Portrait Camera. Pada revisi feedback yang berulang, diagnosis blocking/rig/look penyebab, bukan iterasi efek kosmetik. Uji onset/mid/contact/release/settle sebelum preview, pertahankan audio/ACC.

#### Object micro-animation & physical interaction — Cinematic POV v1.1
Applicability Creative Intelligence §Cinematic POV Direction. Dari rig/state pemilik di POV Authoring, pilih gerak berdasarkan fungsi dan material, bukan dekorasi. Rancang key poses: approach/anticipation bila perlu → contact → aksi/reaksi → release/settle → hold yang diperlukan. Benda menunggu kontak sebelum mengikuti tangan, tetap pada support hingga diangkat, berpindah bersama grip dan menyimpan state setelah dilepas. Tekanan jari, kertas melengkung, lipatan, resistance/berat dan follow-through harus sesuai benda dan skala; jangan menambah bounce atau noise idle pada semua prop. Hinge/slot/anchor konsisten; material rigid tidak melar untuk mencapai target. Cek velocity/easing pada sambungan fase, kontak sebelum/saat/setelah, occlusion/ketebalan dan shadow sesuai world. Frame-derived deterministic, full/segment mengikuti state/offset yang sama; jangan gunakan random/time-dependent jitter. Jika kontak tak tercapai, perbaiki pose/rig atau staging, bukan stretch/teleport. Rancang cue/omit sesuai aksi dan material (mis. kertas, klik, lipatan) melalui SOUND-PLAN/motionSound existing; Sound Direction/Local-First memiliki pemilihan aset, timing/mix/ACC. Tidak menambah atau mengganti VO, caption atau sound yang dilindungi.

## 4. Realisme, state, dan teknik Remotion

Teknik UI/klik berikut hanya berlaku bila beat memuat tindakan UI nyata. Aturan determinisme dan editable berlaku universal.

- Untuk tutorial, storyboard wajib menyebut *state awal*, trigger yang dilakukan pengguna, *state setelah aksi*, serta screenshot/UI/OS yang dijadikan referensi. Perintah seperti `shutdown` memiliki akibat nyata; ilustrasi harus benar secara sebab-akibat.
- Animasi memakai `useCurrentFrame`, `interpolate`, `spring`, `Sequence` dari Remotion yang terpasang; timing deterministik dan sama saat preview/render. Tidak menggunakan random tanpa seed, `setInterval` atau animasi CSS yang berjalan bebas pada layer utama.
- **Source-editable ≠ Studio-draggable.** Layer penting diberi nama dan dipisahkan. Pisahkan posisi dasar, offset pengguna, dan transform animasi. Uji drag/save/reload bila mengklaim editable di Studio. Jangan menyembunyikan properti kunci pada komponen yang tidak dapat diseleksi.
- Petunjuk klik selektif (beat UI saja): prioritaskan native selection/hover dan hotspot cursor; kotak merah tipis, transparan hanya untuk menu/opsi yang penting atau sulit ditemukan, muncul saat target terlihat, sebelum aksi, hilang setelah reaksi. Jangan menumpuk outline coral dan merah, menutupi label, atau menyorot tombol OK sebelum input selesai. Satu fokus dominan, layer native editable; cek frame aktual.
- SFX dipasang pada aksi yang benar-benar terjadi, bukan *whoosh* otomatis. Mix dan cue merujuk `docs/audio/SOUND-DIRECTION-RULES.md`.
- Untuk transisi yang membawa objek, rencanakan **sound handoff** juga (tail, audio bridge atau silence yang disengaja), bukan sekadar visual match-move. Aturan lengkap mapping, anti-duplikasi, voice-first mix, serta CTA→Cover: `docs/audio/SOUND-DIRECTION-RULES.md`.

## 5. Checklist scene handoff dan cover

Sebelum scene diserahkan, tulis: waktu & frame, pesan, naskah/beat, visual masuk, puncak aksi, hasil, hold, visual keluar, objek pembawa continuity, teks penting, layer editable, dan status ACC. Pastikan tidak ada gap/overlap yang menyebabkan flash kosong atau double objek. Simpan keputusan di `STORYBOARD.md` dan status di `PRODUCTION-STATE.json` pada project baru.

**Handoff setelah VO:** ukur akhir playback VO aktual (exclusive frame, cek EOF/ASR/listening) dan akhir caption, frame settle aksi/kamera, onset cover/CTA/logo serta onset terbaca penuh. Hitung jarak ke beat berikutnya, jangan menyisakan silent tail lama secara kebetulan. Hold refleksi panjang tetap valid bila bermakna; tidak ada durasi universal. Bila user memilih batas hold eksplisit, simpan `postVoHold: {maxFrames, reason}` pada beat silent `hold` segera setelah beat voiced di motion-plan existing; validator memeriksa durasi deklaratif, bukan bukti akustik. Sinkronkan manifest, narration, full/segment, sound/caption/plan dan state tanpa mengubah VO ACC.

**Jika dipilih, scene cover tersendiri** setelah CTA mengikuti profil cover Design System §6 (mini-demo untuk teknologi atau emotional callback untuk Titipkan Kisah), judul singkat, hero object, hold 1–2 dtk. Simpan nomor still frame jika siap ekspor. Jangan memotong layer CTA/caption dengan transisi cover sebelum VO selesai.

## 6. Motion Decision System v3.0 (wajib pada video baru)

Gunakan Lampiran A (Decision Matrix) dan Lampiran B (Motion Vocabulary) di dokumen ini; baca juga `docs/visual/PORTRAIT-CAMERA-STANDARD.md`, `docs/motion/MOTION-PLAN-CONTRACT.md`. Gunakan otomatis berdasarkan tugas. Teknik di bagian 3 terinspirasi prinsip kreatif [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar), bukan kode, aset atau tema yang disalin. Gunakan identitas visual yang dipilih dari tiga profil kreatif di Design System; Minimal Editorial hanya untuk Tema 1 atau brief yang memilihnya; tidak memasang engine lain.

- Tafsirkan makna beat VO, bukan kata kunci literal: intent → target fokus → state awal → gerak yang diperlukan (atau `hold`) → aksi → reaksi → hasil → hold → handoff. Satu fokus dominan. Pilih gerakan minimum yang memberi informasi baru.
- Atur eye trace: titik akhir perhatian A menjadi titik masuk B. Untuk aplikasi yang sama, pertahankan world, UI state, posisi cursor, kamera, dan momentum; jangan reset scene hanya karena batas Sequence. Match/motivated cut jika konteks memang berubah.
- Portrait UI landscape: establish → zoom in jika detail perlu dibaca → pan/tracking target → aksi dan reaksi → hold → zoom out hanya jika konteks diperlukan. Rasio UI asli; world space terpisah dari subtitle/background screen space. Jangan pan tiap gerak cursor.
- CLEAN FOCUS MOTION LOCK: tidak memakai Slide Mask dekoratif, full-page slide generik, spin/flip atau bounce berlebihan sebagai default; crop viewport teknis, native OS clipping, dan reveal fungsional berbeda dari Slide Mask dekoratif. Jangan paksa morph atau zoom. Hormati override eksplisit/ACC.
- Collision-free: sediakan ruang sebelum aset masuk, periksa bounding box termasuk transform, shadow/teks, seluruh lintasan dan z-order. Overlap native UI (menu/dialog) boleh jika fokus aktif dan label penting tidak tertutup. Pisahkan UI, cursor, subtitle dan kamera; jangan meratakan komposisi.
- Motion plan per beat wajib untuk produksi baru: `production/motion-plan.json` dengan `motionPlanContract: "focus-driven-v1"` pada manifest. Sumber naskah dan rentang beat tetap `src/config/narration.json`; fase memakai offset lokal, bukan timeline VO kedua. cover tanpa VO/subtitle/bridge direncanakan juga. Draft sebelum VO; setelah audio aktual, sesuaikan onset/hold tanpa mengubah ACC tanpa izin.
- Jalankan `node tools/qa-motion-plan.mjs projects/<slug>` sebelum preview yang akan diajukan untuk review; strict add-on validator juga memeriksa kontrak bila dideklarasikan. PASS hanya metadata. Inspeksi frame dan MP4, serta uji native editing terpisah. Tidak ada migrasi project lama atau klaim otomatisasi pemilihan gerakan saat runtime.

## Reusable authoring and continuity — implementation of existing rules
Inspect `templates/addon-starter/src/components/VisualGlyphs.tsx`, `animations/interaction.ts`, and `templates/production-toolkit` camera/geometry before creating a new equivalent. Reuse local source/glyph/pure frame helper, not a fixed scene template; copy into the new add-on (no cross-project import). Windows dialogs, keyboard, folders, PCs, switches, cursors and camera are building blocks for relevant beats only; actual OS state and controls must be authored per topic. Native named callsites, literal text/style and source/Props-only internals remain separate. Do not turn native layers into one opaque component. For each carry/match/cut check the storyboard handoff fields and frame before/on/after boundary; a camera match alone does not prove UI/cursor continuity. Keep the same world and focus when the story remains there, explain intentional cuts. Use `cursorHotspot` with glyph viewBox; compare actual target/impact frame. Reuse only if it reduces duplication without harming realism or editability.

## Lampiran A — Motion Decision Matrix v1.0

Untuk semua topik, pilih teknik berdasarkan fungsi narasi dan state visual. Matrix bukan daftar efek yang harus dihabiskan. Jika informasi sudah jelas, `hold` lebih baik daripada animasi baru. Teknik kategori Living Screencast/SOP/Data/Mechanism/Swiss Motion tetap berlaku.

| Intent (ID) | Kondisi / pertanyaan | Primary motion (ID) | Pendukung / batasan |
|---|---|---|---|
| introduce | Objek/konteks belum dikenali | establish | Fit utuh, reveal sederhana; jangan mulai terlalu dekat |
| detail | Informasi terlalu kecil atau butuh pemeriksaan | focus-zoom | Fit target dan konteks penting, jangan zoom subtitle |
| point | Menunjuk bagian yang sudah terlihat | selective-emphasis | Kontras/warna/hold; tidak perlu zoom jika terbaca |
| shift-focus | Target lain di world yang sama | focus-handoff | Pan/target tracking bila perlu; jangan reset |
| click | Ada tindakan klik yang sah | cursor-action | Target terlihat → arrive → hover bila relevan → click → respons asli |
| drag | Aset dipindah dengan cursor | drag-tracking | Hotspot dan objek terikat; release menghasilkan state benar |
| type | Mengisi input | natural-typing | Fokus input, urutan ketik realistis; hold nilai lengkap |
| change | Kondisi berubah | state-transform | Morph hanya bila bentuk bermakna; bukan selalu animasi bentuk |
| flow | Transfer/aliran/arah | path-motion | Jalur nyata, state asal dan tujuan, label terbaca |
| sequence | Proses bertahap | progressive-build | Tampilkan aksi satu per satu; tidak semua layer masuk serentak |
| compare | Membandingkan data/objek | spatial-reflow | Skala jujur, beri ruang, satu dimensi perhatian |
| result | Menunjukkan outcome | result-hold | Respons setelah aksi, hasil bertahan, cursor park |
| recap | Kembali ke konteks atau cover | context-zoom-out | Hanya bila dibutuhkan; hero frame/mini-demo tetap utuh |
| bridge | Menyambung konteks berikutnya | shared-element | Carry/match move atau motivated cut jika dunia berbeda |
| pause | Tidak ada informasi visual baru | hold | Stabil, tanpa efek tambahan |

Input keputusan gerak adalah narrative intent, viewer state IN/OUT dan bukti visual di storyboard (Creative Intelligence v2.1). Pilih teknik yang memperjelas perubahan state/relasi; jika tidak ada informasi baru, gunakan hold atau omit gerak dekoratif yang beralasan. Matriks tidak memaksa satu teknik per jenis cerita.

### Aturan keputusan
1. Tentukan target fokus dan apakah penonton sudah punya konteks. Bila target sudah besar, pilih selective-emphasis/hold, bukan zoom berulang.
2. Bedakan fokus narasi (objek yang dibahas) dengan pointer (alat tindakan). Kamera mengikuti fokus, bukan setiap pixel cursor. Pan pada world yang sama; reframe ketika dialog mengubah ukuran target.
3. Rencanakan exit/entry: `carry` (world dan pose sama), `match` (focal point match; world boleh berubah), `cut` (perubahan konteks beralasan), `start` (beat pertama saja). Jangan menyembunyikan discontinuity dengan fade.
4. Jika aset lama menghalangi, reflow/exit lebih dahulu. Satu target aktif; overlap asli UI diizinkan hanya jika tidak menghalangi informasi yang sedang dijelaskan.
5. Selaraskan aksi dengan frasa VO, bukan seluruh scene. Draft timing di awal; setelah rekaman sinkronkan ke ucapan aktual, termasuk jeda. Jangan memaksa audio dipercepat.
6. Pilih primary motion dari vocabulary; matrix adalah rekomendasi default, boleh berbeda dengan alasan tercatat. Sound cue/omit mengikuti Sound Direction aktual (`SOUND-DIRECTION-RULES.md`). Jangan menganggap motion plan sebagai bukti render atau ACC.

### Contoh teknik UI: File Explorer (bukan default lintas channel)
- “Buka lokasi folder” → establish; tampilan landscape fit di viewport portrait.
- “Perhatikan nama folder” → focus-zoom bila label kecil, atau selective-emphasis jika sudah terbaca.
- “Lihat informasi ukuran” → focus-handoff/pan ke panel; kamera menunggu target stabil, lalu reading hold.
- “Sekarang kembali ke daftar” → context-zoom-out bila perlu konteks; jangan reset jika beat berikutnya masih pada panel yang sama.

**Auto SFX (kontrak implementasi cue-track-v1):** wajib implementasi sejak build pertama; `planned` bukan status delivery. Ikuti cue-track-v1 dan gate produksi pada `docs/audio/SOUND-DIRECTION-RULES.md`.

## Lampiran B — Motion Vocabulary v1.0

ID berikut dipakai dalam `production/motion-plan.json`. Primary motion menunjukkan keputusan dominan, secondary motion opsional dicatat di storyboard. Tidak ada engine preset baru; implementasikan sesuai source Remotion yang kompatibel.

| ID | Makna / penggunaan |
|---|---|
| establish | Tampilkan objek atau world utuh, beri konteks |
| focus-zoom | Zoom uniform ke target, terencana dan terukur |
| selective-emphasis | Kontras, highlight fungsional, subtle scale |
| focus-handoff | Pindahkan perhatian dari target lama ke target baru |
| cursor-action | Natural path, target lock, hover, aksi, respons |
| drag-tracking | Objek menempel pada hotspot saat drag |
| natural-typing | Input aktif, ketikan natural, hold nilai lengkap |
| state-transform | State before/after, morph jika relevan |
| path-motion | Aliran objek mengikuti lintasan bermakna |
| progressive-build | Perubahan berurutan dan cause-effect |
| spatial-reflow | Layout bergeser dengan ruang aman |
| result-hold | Tampilkan hasil dan tahan untuk membaca |
| context-zoom-out | Kembali ke konteks tanpa reset state |
| shared-element | Carry object, match move, focal match |
| hold | Static hold atau gerakan alami yang masih berlangsung |
| camera-pan | Bergeser ke target lain pada world yang sama |
| target-tracking | Kamera mengikuti fokus aktif, tidak mengejar cursor |
| adaptive-reframe | Sesuaikan ukuran frame target/dialog |
| controlled-exit | Keluarkan aset lama secara halus untuk memberi ruang |
| motivated-cut | Cut bermakna ketika world/konteks berubah |

Prioritas: eye trace, focus handoff, shared element, action/reaction, progressive build, reflow, hold. Kontekstual: morph, path, stagger, subtle scale, fade. Parallax sangat selektif. Hindari Slide Mask dekoratif, spin/flip, excessive bounce, generic slide, random zoom, flash atau whoosh otomatis. Crop native UI dan clipping kamera bukan Slide Mask dekoratif. Easing awal: ease-in-out untuk kamera; ease-out untuk reveal; spring critically/over-damped jika diperlukan; jangan memaksa overshoot. Pakai frame-based `interpolate`/`spring`, bukan CSS animation.

Character acting Titipkan Kisah: pose dan ekspresi mengikuti subteks, anticipation/reaction/hold, tatapan, jaw/neck/head, shoulder/spine dan hand support. Jangan menggunakan body sway, anggukan atau zoom sebagai filler; gerak bermotif atau hold. Untuk actor baru/terdampak ikuti POV Authoring §5, bukti 3+ frame dan moving animatic dalam Creative Preflight existing. No automatic ACC, no additional timeline.

**Directed Performance v1.0 (Titipkan Kisah):** actor psychology grounded in story, focal actor or narrator, separate gaze/head/body/hand timing, listener reaction, POV performance and subtext guard. Pose keyframe helper optional; no movement or new dialog solely because a preset exists. See POV Authoring §6 for performance preflight/actual silent and audio review. Existing director/animatic/approval flow stays the same.
