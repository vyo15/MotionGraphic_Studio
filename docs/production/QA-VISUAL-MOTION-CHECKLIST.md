# MOTIONGRAPHIC STUDIO — QUALITY GATE VISUAL & MOTION v2.0

**Delivery evidence mode:** Untuk Titipkan Kisah, per scene/lensa isi bukti frame/observasi aktual; periksa semua halaman dan playback menggunakan --review-ready dari QA render existing sesuai Preview Contract. Cacat major, FAIL, BELUM DIUJI atau bukti kosong/stale source/rule/video memblokir siap review; koreksi dan fresh recheck. Jangan samakan lulus teknis atau checklist kosmetik dengan kualitas. Tidak ada approval baru.


Checklist untuk **video baru dan revisi yang diminta**. Bukan janji semua pengujian tersedia. Gunakan status `PASS`, `FAIL`, `BELUM DIUJI`, `TIDAK RELEVAN` pada tiap pemeriksaan; lampirkan bukti (frame, timestamp, nama file, log) bila ada. Jangan menyebut “lulus QA” secara umum jika hanya source yang diperiksa.

**Master Read Receipt:** catat pada QA-REPORT existing dan laporan delivery sesuai Mandatory Master Preflight Lock di `CHATGPT-READ-FIRST.md`: identitas ZIP/jenis/hash bila tersedia, versi Master/modul, path aktual yang dibaca dan cakupan, scope/modul diterapkan, blocker dan status VERIFIED atau PARTIAL/BLOCKED. Tidak menggantikan static/runtime/listening/ACC; audit read-only cukup di chat. Jangan membuat file receipt baru atau mengubah laporan project di luar scope.

## Pre-preview gate

**Concept Preview First:** untuk review kreatif ikuti `docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md`: MP4 konsep aktual, probe/decode, contact sheet dari output sama, timing/VO/mix dan batas rekonstruksi dicatat. Status CONCEPT_PREVIEW DRAFT terpisah dari NATIVE_PREVIEW dan PREVIEW_BLOCKED. Preview konsep boleh dikirim tanpa native gate, tetapi bukan bukti production review-ready, full/segment parity, editable GUI, listening, atau FINAL ACC; gate produksi berikut tetap berlaku.
Jalankan `npm run addon:validate -- <folder-addon> --production --syntax` untuk video baru yang siap production review; gate ini sudah memeriksa motion, spatial, native, sound dan syntax. Gunakan `qa:motion`, `qa:spatial`, `qa:native`, `qa:layers` dan `qa:sound --strict` sebagai diagnostik terarah jika diperlukan, bukan workflow kreatif kedua. Periksa contact sheet, preview full/segment bergerak, audio, dan GUI secara terpisah; koreksi error yang ditemukan sebelum menunjukkan preview jika bisa. Jangan menahan source yang diminta hanya karena runtime tidak tersedia: beri status belum diuji. Untuk final, ulangi gate setelah sync dan cek MP4/audio nyata.

### Creative evidence & self-correction
Untuk video baru dan aspek revisi terkait, gunakan `docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md`: cek viewer promise/first visual, progres dan payoff, kejelasan fakta/prosedur, cognitive load, meaningful hold, continuity, visual–VO, CTA/cover. Review dari source/plan dan frame/MP4/audio/GUI sesuai tahap; jangan mengklaim render atau listening dari metadata. Catat scene/beat/frame, expected vs observed, severity, bukti, perbaikan dan recheck pada laporan QA existing. Koreksi dalam scope sebelum preview jika memungkinkan; ACC tetap terkunci. Rubrik editorial opsional bukan gate mesin dan tidak menggantikan gate teknis. Tanpa bukti gunakan BELUM DIUJI; source draft/diagnostik bukan review-ready.

**First-preview evidence:** di QA-REPORT existing catat candidate/source fingerprint, composition/profile/Props, scope, evidence status, versi preview. Per scene/beat cek first frame, trigger, impact, respons, hasil/hold terbaca dan last frame; sample rapat sebelum/saat/sesudah aksi sulit. Pada handoff bandingkan state, posisi, scale, UI, kamera dan cursor; full/segment pada frame global dan Props sama. Hook dinilai dari perubahan yang terlihat, bukan adanya judul; hasil nyata terverifikasi atau contoh diberi label. Putar normal speed dan cek ukuran HP. Setelah VO aktual tersedia cek caption sesuai profil/preset yang didukung: word-caption satu kata tanpa box bila opt-in; cinematic phrase cek grouping, aksen, 1–2 baris dan timing aktual; proposal/preview-only bukan gate final, jalur `cinematic-phrase-v1` final opt-in mengikuti receipt dan measured QA Final Caption Workflow. Cover kosong; motion-only caption OFF. Catat severity, expected/observed, bukti, perbaikan, open/closed, recheck dan coverage; re-render perubahan sebelum menyebut visual terverifikasi. GUI Save/reload dan listening bukti terpisah. Tidak ada critical/major yang diketahui untuk review-ready. Runtime tidak tersedia = DRAFT/diagnostik. Jumlah feedback user bukan jumlah bug; bandingkan milestone dan kompleksitas setara, tanpa skor fiktif. Lihat Creative Intelligence §5–7.

**Review handoff discipline:** use the existing QA-REPORT template to distinguish six lenses (creative, audience, visual, motion, audio, technical), the risk-first prototype, and evidence coverage. For each relevant lens write PASS/FAIL/BELUM DIUJI/TIDAK RELEVAN with evidence or reason. Before calling a candidate review-ready, every known critical/major finding must be closed by a fresh recheck tied to the current candidate; any unresolved blocker stays explicit. Separate source-only, actual frame, playback, listening and GUI evidence; do not infer one from another. A concept preview remains DRAFT. Do not add a machine gate that guesses subjective quality or upgrades ACC. When a fix changes an earlier beat, inspect both adjacent handoffs; no whole-project rework outside scope.

**Anti-monotony evidence (Creative Intelligence v2.1):** di QA-REPORT existing cek hook/first action, viewer state IN/OUT, motivasi antarbeat, langkah yang benar-benar diperagakan, bukti payoff, variasi framing yang fungsional, meaningful hold, serta music direction/cue atau omit beralasan. Cek actual pixels semua scene: glyph rusak/tofu, encoding, teks terpotong, keterbacaan dan layout. Periksa first/peak/end aksi dan handoff. Pada CONCEPT_PREVIEW DRAFT pun koreksi temuan critical/major yang dapat diselesaikan sebelum delivery; jika blocker nyata, laporkan yang terbuka dan dampaknya, jangan menyebut review-ready. Catat versi/hash kandidat sebelum–sesudah, frame/timestamp, tindakan dan fresh recheck aktual; jangan menilai estetika dari metrik pixel, source, decode atau jumlah cue saja. Revisi kecil hanya target + continuity, tidak membuka ACC. Tidak ada machine gate untuk rasa penasaran atau skor retention.

### Style-aware QA & design intent protection
Pemilik keputusan diagnosis editorial di enam lensa existing, bukan schema/gate/runtime/approval baru. Gunakan Design System §Style-aware representation, style aktual, tujuan beat, scope user, source/preview yang direview, state dan decisionLog. Preferensi/konsep disukai menjadi baseline desain untuk bagian terkait; bukan visual/native/final ACC otomatis. ACC/LOCK tetap mengikuti AGENTS.

**Diagnosis sebelum revisi:** catat kandidat temuan dengan lokasi/beat/frame dan aturan yang berlaku, expected/observed, bukti dan root cause pada QA-REPORT existing. Kelompokkan laporan berulang yang berasal dari sebab sama, tanpa menghapus raw evidence. Bedakan cacat aktual, masalah metadata/evidence, masalah tooling/kontrak, pilihan artistik valid, dan preferensi baru. Temuan AABB/heuristik, perbedaan helper/template atau rekomendasi kreatif bukan sendiri bukti cacat visual. Jika belum ada bukti yang diperlukan, tandai BELUM DIUJI dan lakukan diagnosis terarah; jangan menamai false positive tanpa bukti. Hard gate yang gagal tetap FAIL sampai diperbaiki/diverifikasi menurut kontrak aktual; tidak boleh waiver/relabel, mengecilkan/memindah fokus, mengubah threshold atau menurunkan standar untuk hijau. Jika visual valid tetapi kontrak gagal, laporkan konflik dan perbaiki pemilik kontrak secara eksplisit dalam scope Master, bukan redesign otomatis project.

| Kasus | Keputusan editorial / tindakan |
|---|---|
| Finger grouping, jari tidak digambar satu per satu, pose-based SVG, detail kulit minimal | Sah bila sesuai style dan gesture/contact/continuity terbaca; pertahankan baseline. |
| Sambungan tubuh terlihat terputus, bentuk tempelan mengganggu, jari menembus benda atau kontak gagal | Temuan visual/motion jika terbukti pada frame/playback; perbaiki kontur/pose/kontak sesuai scope, bukan paksa photorealism. |
| Crop periferal POV atau overlap natural grip | Cek fungsi fokus, occlusion, caption dan kontrak existing; bukti visual tidak otomatis menghapus FAIL deklaratif. |
| Informasi penting tertutup, prosedur salah, focus/continuity hilang | Tetap temuan material; style bukan pengecualian. |
| Template/helper berbeda, metadata lama, bukti stale | Verifikasi source aktual, perbaiki metadata/owner bila diizinkan; jangan mengganti visual yang valid. |
| Perbaikan bersinggungan dengan ACC/LOCK atau preferensi yang sudah dipilih | Jaga keputusan; laporkan konflik jika benar-benar material, jangan membuka ACC atau mengganti arah desain otomatis. |

**Anti-loop:** baca keputusan dan upaya sebelumnya sebelum mencoba lagi. Pilih koreksi terkecil pada akar masalah yang terbukti. Bandingkan baseline dan kandidat pada beat/frame/props setara, termasuk dua handoff terdampak; cek invariant style, scope dan ACC. Tutup hanya temuan yang fresh recheck-nya berhasil, simpan bukti sebelum/sesudah pada laporan existing. Jangan mengulang koreksi tertutup pada source/evidence yang tidak berubah kecuali ada regresi, bukti baru atau permintaan user; source/bukti yang berubah perlu recheck aspek terdampak, bukan reset seluruh review. Jika solusi menimbulkan regresi, kembali ke kandidat terakhir yang terverifikasi atau hentikan perubahan itu, diagnosis penyebab, jangan bolak-balik redesign. Stop jika tidak ada temuan material dalam scope atau ada blocker yang membutuhkan bukti/keputusan; laporkan blocker secara spesifik. Tidak menjanjikan nol revisi, tidak mengubah status ACC, tidak menganggap DRAFT sebagai final.

**Batas dua putaran tanpa kemajuan.** Berlaku per temuan dan target yang sama. Satu putaran mencakup satu hipotesis, perubahan terarah dan perbandingan yang setara. Catat target, kandidat, variabel, bukti dan hasil di QA-REPORT existing. Setelah dua putaran berturut-turut tanpa perbaikan yang dapat ditunjukkan, hentikan percobaan pada temuan itu sebelum revisi ketiga. Pertahankan kandidat terbaik dan diagnosis akar masalah. Periksa konflik instruksi, sumber aktif, timing, layer, aset, kontrak dan bukti playback sesuai gejala. Uji penyebab secara terisolasi. Lanjut hanya dengan bukti baru atau hipotesis berbeda yang dapat diuji dan kriteria keberhasilan jelas. Bila perlu keputusan pengguna, sampaikan hambatan spesifik. Jangan menunggu dua putaran jika terjadi regresi atau pelanggaran ACC. Temuan lain yang independen tetap berjalan. Batas ini tidak mengubah gate atau menutup temuan yang belum selesai.

**Satu temuan, satu koordinasi:** gunakan QA-REPORT existing sebagai daftar temuan lintas modul. Gabungkan laporan berbagai lensa jika akar masalah sama; tetapkan owner per akar masalah, scene/beat/frame, evidence, severity, scope/ACC terlindungi, dependensi terdampak dan recheck. Skill visual, motion, audio dan kreatif memasok diagnosis/bukti; jangan menjalankan loop desain terpisah untuk temuan yang sama. Jika dependensi memerlukan perubahan di luar scope/ACC, laporkan konflik dan usulkan perubahan minimum, jangan apply otomatis. Koreksi kritis/major yang dapat dikerjakan dalam scope sebelum preview; minor tidak memicu redesign tanpa kebutuhan. Recheck lokal dan handoff relevan; full/final gate tetap wajib ketika memasuki tahap tersebut. Gunakan Anti-loop di atas sebagai satu-satunya aturan stop/reopen; tidak membuat report/gate/approval tambahan.

### Spatial evidence
Gunakan `node tools/capture-spatial.mjs projects/<slug>` untuk project baru yang memakai screen-space-v1 setelah sync; `--full` untuk coverage lengkap, `--mode final` untuk guide OFF. Validasi trace dengan `qa:spatial --trace ... --require-full --mode preview|final`. Catat jenis bukti, status, coverage, freshness, dan frame PNG. `PASS_SAMPLED` tidak setara full, `STALE` harus capture ulang setelah edit. Tidak tersedia runtime = NOT RUN/INCOMPLETE. Lihat Production Toolkit; jangan paksa capture untuk project ACC/legacy. Periksa pixel, GUI Save/reload, klik dan z-order secara manual sampai gate tersebut teruji.

## A. Pre-build: kebenaran cerita

- [ ] Brief, viewer promise dan satu pesan utama jelas; arsitektur naratif adaptif dipilih berdasarkan topik. Problem–solution delapan tahap hanya opsi, bukan urutan wajib. CTA, penutup dan thumbnail sesuai applicability Design System §6; cover tersendiri tidak wajib untuk cerita.
- [ ] Narasi/VO draft dan kata yang sudah ACC dibedakan; tidak mengubah hook/teks/scene LOCKED.
- [ ] Storyboard memakai grammar adaptif Motion Direction §0–1 untuk beat penting; aksi/reaksi/hasil hanya bila relevan. Observasi, refleksi dan hold tanpa aksi baru sah; jangan membuat aksi palsu demi checklist.
- [ ] Tahap tutorial/fakta UI/shortcut/angka dan konsekuensi tindakan diverifikasi dengan referensi sesuai konteks; tidak ada hasil “sukses” palsu, nilai contoh yang disajikan sebagai aktual, atau UI salah sasaran.
- [ ] Setiap scene punya *handoff* ke scene berikutnya; durasi, overlap, start-end frames, dan audio masuk/keluar dinyatakan eksplisit.

## B. Visual/brand

- [ ] `docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md` dipakai atau override brand kit dicatat; setiap scene satu focal point.
- [ ] Font **benar-benar tersedia saat render**; Poppins/Inter/Manrope lokal sesuai font-lock, Open Sans untuk final word-caption opt-in; draft fallback tidak boleh diberi status review. Gaya headline, subtitle, kode, label tidak bercampur tanpa alasan.
- [ ] Typography terbaca pada preview berskala 25–33% (simulasi layar HP); cek pemenggalan, overflow, line-height, dominasi teks, glyph hilang/tofu dan karakter rusak pada frame aktual.
- [ ] Teks sekunder penting tidak memakai abu terlalu pudar; uji kontras / plate teks pada latar rumit. Warna status selalu ditemani ikon/label.
- [ ] Hero/CTA/objek penting x=120–920, y=280–1360; guide x=120–920, y=1470–1540; background boleh full frame. Review crop 3:4 dan overlay Reels aktual.
- [ ] Tulisan terkait compact; untuk kelompok editorial standalone, gap visual 48–80 px dari teks, antarobjek 40–80 px (bukan jarak fisik world POV); jangan mepet atau kopong. Ukur glyph actual, tidak hanya bounding box; tidak ada overflow/wrap guide.
- [ ] Kartu, shadow, radius, ikon, background grid, stroke, perspektif dan alignment konsisten, tetapi UI software tetap meniru aslinya.
- [ ] Screenshot/aset tidak pecah, stretched, watermarked, atau melanggar lisensi; catat provenance bila ada.

### Adaptive Emotional Color & Lighting — visual evidence (conditional, bukan gate baru)
Applicability dari Design System §1A dan lighting §5A; integrasikan ke lensa visual/continuity dan QA-REPORT existing. Untuk project baru review semua beat relevan; revisi hanya scope/handoff. Bukti static/geometry berbeda dari frame/playback/native/listening; tidak mengubah aturan PASS/ACC existing.
- [ ] Intent: natural base, viewer state dan alasan retain/local/global/omit; grading tidak berubah hanya karena cut. Warna tidak memaksa nostalgia atau stereotip emosi; periksa subtext/acting jika perubahan kurang terasa.
- [ ] Continuity: bandingkan shot yang berbagi world/objek/pose; warna kulit, pakaian, material, state dan arah cahaya konsisten; beda world/cut termotivasi. Uji onset, ramp, hold, release, scene boundary, full/segment dengan frame/props sama; tanpa double grade, reset, flicker atau exposure pumping.
- [ ] Depth/tone: siluet, form shading, contact/cast/occlusion, material/foreground–background masih terbaca; tidak wash putih, highlight clip, shadow crush, muddy hue, saturasi ekstrem, halo atau blur/glow menutupi aksi. Focal light tidak berpindah tanpa motivasi. Periksa teks/caption/UI dan warna fungsional, safe zone, legibility HP.
- [ ] Evidence: A/B frame setara (normal vs candidate; waktu/komposisi/props sama), risk dark/bright/skin/paper, first/last dan sampel rapat transisi; actual MP4 playback normal speed pada HP bila tersedia. Histogram/waveform/range, chroma/vectorscope, clipping dan neutral/skin sample jika tersedia/relevan; tulis ruang warna/metrik/crop, jangan menyamakan luma RGB dengan luminansi atau menetapkan target angka universal. Numeric helper test bukan visual PASS.
- [ ] Output: cek codec, pixel format, color range/matrix/primaries/transfer aktual dan konversi/preview parity; jangan retag tanpa transform. Catat expected/observed, frame/time, hash/version, severity, fix dan fresh recheck. `BELUM DIUJI` bila alat/bukti tidak ada, `TIDAK RELEVAN` beralasan. Tidak klaim native/full-segment/display/listening/ACC dari scratch preview atau hash.
Manual fixture/pilot (bukan hasil uji): per-scene sepia switch → continuity finding; bright wash bahagia → turunkan lift/kembalikan form; sedih clip detail → lindungi shadow; natural sepanjang kisah → valid jika mendukung cerita; UI teknis/warna status → lindungi dan gunakan grade hanya pada bagian relevan; cerita keluarga/pencapaian/kehilangan → review A/B tanpa mengarahkan penonton. Ukur komentar dan temuan sebelum klaim efek psikologis/penurunan revisi.

### CLEAN FOCUS v2.1 — gate wajib untuk video BARU

- [ ] Pada frame hook, aksi utama, hasil, CTA dan cover, **tidak ada** running header/footer, badge `01 — HOOK`, label produksi, progress bar dekoratif, garis coral melintang, border halaman atau metadata template yang tak punya makna bagi penonton.
- [ ] Tiap elemen overlay punya **fungsi yang bisa dijelaskan** (petunjuk, target klik, hasil, status asli); yang hanya memanis dihapus. Progress/taskbar Windows yang asli **tidak dianggap** clutter.
- [ ] Demo/objek utama berukuran dominan dan terbaca pada HP; **headline tidak menetap selama demonstrasi** dan tidak ada duplikasi headline + caption + subtitle untuk ucapan yang sama.
- [ ] Latar awal off-white polos untuk Tema 1; Tema 2 mengikuti UI asli, Tema 3 boleh full environment sesuai Design System; jika grid/tekstur/ornamen dipakai, ada alasan fungsi dan tidak bersaing dengan UI. Teks yang sudah selesai fungsinya hilang tepat waktu.
- [ ] Audit **contact sheet semua scene** untuk overlay persisten, bukan hanya cek still pertama; source-only tidak boleh diberi status PASS render/visual.

### TEXT HIERARCHY & SUBTITLE LOCK v2.0 — gate wajib video baru

- [ ] Setiap beat mengikuti adaptive caption policy Design System: show dengan caption sesuai profil dan dukungan aktual (word opt-in, cinematic phrase proposal/preview-only atau final opt-in; tidak wajib cue draft); omit dengan typography literal lengkap, reading time dan bukti runtime; none silent/cover. ASR dan VO Guide khusus tetap lengkap. Timing draft bukan bukti sinkron rekaman.
- [ ] Supporting text memiliki fungsi tambahan yang dicatat (parameter, arti, nilai, status, batasan atau `omit`); tidak ada headline yang mengulang subtitle/UI. Jika subtitle+demo cukup, hapus teks atas.
- [ ] Periksa hook, cue word caption, aksi, transisi, CTA dan cover: gap min 80 px dari foreground informasi, context POV tidak beririsan dengan caption, screen-space; satu baris dan clean punctuation hanya untuk word-caption-v1, simbol teknis internal utuh. Cinematic phrase mempertahankan case/punctuation, cek 1–2 baris; final opt-in mengikuti receipt/geometri frasa, bukan gate final word. Legacy guide bila diaktifkan tetap diuji style/geometry.
- [ ] Preview motion default `showSubtitles: false`; tidak ada kewajiban track guide draft. Full/segment konsisten; word caption dan guide lama tidak menumpuk, cover tanpa VO/subtitle, safe zone hanya Studio.
- [ ] Cue native memiliki nama unik, literal dan target blueprint sesuai kontrak; edit teks/timing konsisten dengan naskah. Uji Save/reload jika GUI tersedia; source-only bukan PASS visual/GUI.

## C. Gerak, continuity, dan layar software

- [ ] Pada beat aksi: trigger sebelum aksi, reaksi setelahnya, serta hasil/hold yang sesuai. Pada beat observasi/refleksi: motivasi fokus/pose/hold dan continuity yang terbukti, tanpa aksi atau sukses buatan.
- [ ] Progressive reveal, easing, motion blur (bila ada), anticipation/follow-through tidak menutupi konten.
- [ ] Jika ada UI interaktif: kursor/hotspot klik, target drag, fokus input, dan respons UI akurat; tidak ada pointer melintas/berhenti pada area yang salah.
- [ ] Kamera hanya bergerak jika membantu pemahaman; tidak ada zoom/shake/flash generik repetitif.
- [ ] Transition A→B tidak menduplikasi objek, mengubah ukuran secara mendadak, membuat flash kosong, atau meninggalkan overlay lama.
- [ ] Tidak ada objek/layer saling menumpuk secara tak sengaja, teks keluar frame, elemen penting hilang/terpotong saat transisi.
- [ ] Screenshot/contact sheet semua scene berisi frame awal, key action/pose atau observasi/hold yang relevan, hasil bila ada dan akhir; inspeksi rapat ± beberapa frame pada titik transisi dan tindakan sulit.

### Review sesuai channel (enam lensa existing, bukan gate baru)
- Terapkan Motion Direction §0: universal + profil channel aktual + teknik/style per beat. Di QA-REPORT existing beri N/A beralasan untuk cabang yang tidak relevan (mis. cursor pada refleksi, human rig pada diagram); jangan memberi PASS untuk bukti yang belum ada. Gate kontrak/ACC tetap wajib, bukan N/A.
- Titipkan Kisah: cek perkembangan emosi, akting, kontinuitas world/pose, perspektif, depth/contact, consent/anonymization bila relevan, caption/CTA yang menghormati cerita; bukan kewajiban menunjukkan solusi teknis. Teknologi: cek kebenaran prosedur, prasyarat, bukti hasil, reading time dan UI/aksi fisik. Style 03 pada teknologi tetap membutuhkan QA anatomi/POV.
- Bedakan world geometry dan focus bounds di review. Jangan memperkecil/menggeser dunia atau memalsukan role agar lulus gate. Kontrak compact-balanced-v1 aktual tetap berlaku; laporkan DRAFT/blocker apabila staging tidak kompatibel. Tidak melonggarkan validator atau mengubah ACC. Caption cinematic tersedia pada review DRAFT player, opt-in native preview-only dan opt-in final `cinematic-phrase-v1`; band phrase berbeda, gap/fokus tetap, final mengikuti receipt dan measured QA pemilik.

### Tema 3 — QA khusus Immersive POV Flat Vector (conditional, bukan gate/flow kedua)

- [ ] Jalankan self-correction Connected Cartoon POV (`docs/visual/POV-AUTHORING-STANDARD.md`) sebelum kirim: periksa model sheet, pose dan continuity, four-corner UI, actual grip/tip, hinge/support, output frame sebelum/saat/sesudah aksi. Catat before/after dan blocker di QA-REPORT; static sample bukan visual PASS. Beat Tema 3 baru memakai metadata `pov` di motion-plan existing; cek declared samples via qa:motion dan cek kelengkapan manual, tanpa migrasi legacy.

- [ ] **Subjective camera / World/perspective:** periksa posisi mata, motivasi pan/tilt, view/focal, anchor, support, occlusion dan perubahan framing pada shot aktual; jangan menyamakan zoom dengan putaran mata.
- [ ] **Topic specificity / Physical interaction / Continuity:** karakter, objek, aksi, UI dan payoff menjawab brief topik ini; verifikasi attachment, target kontak, reaksi serta state IN/OUT. Jangan sekadar mengganti label pada animasi contoh.
- [ ] Review evidence: catat temuan, severity, koreksi dan fresh recheck pada QA-REPORT existing dengan frame/timestamp/log. Jika bukti render/pose belum ada, tandai BELUM DIUJI. Cross-topic validation untuk perubahan helper reusable boleh memakai fixture berbeda sesuai risiko; tidak perlu render tiga video setiap project. Jangan menganggap test numerik sebagai visual PASS.
- [ ] Profile, world/camera, identity/handedness/proporsi semua karakter, light direction dan target interaksi tercatat di storyboard/QA-REPORT; pilih POV karena fungsi cerita, bukan dekorasi. Tidak mengubah ACC atau narasi luar scope.
- [ ] Contact sheet tiap scene dan frame rapat onset/impact/release: tangan/jari (termasuk ibu jari bila relevan), bahu/leher/torso/siku/pinggul/lutut/kaki masuk akal untuk style aktual: siluet menyatu, sambungan halus, proporsi/volume stabil, tanpa gap, bent joint patah, stretch tidak termotivasi atau silhouette bertumpuk salah. Finger grouping sah sesuai Design System; cek occlusion dan gesture terbaca pada grip/pose ekstrem, bukan hitung ruas/jari terlihat; cek karakter tambahan/arah mirror, kaki berpijak/tubuh disangga kursi, tidak sliding.
- [ ] Jika memakai IK, cek reachable atau re-pose; untuk semua teknik periksa target/contact error dalam screen-space (threshold sesuai shot), actual fingertip/key/grip dan respons objek sesudah kontak, bukan cuma jarak wrist. Tidak ada penetration, hover palsu atau tangan menembus layar; kontak/occlusion/z-order/shadow stabil. Untuk 2.5D, plane kontak sama dan skala/perspektif/focal point konsisten.
- [ ] Base flat dominan, soft natural shading, highlight/contact shadow lembut dan lokal; arah cahaya, tint/material, warna kulit dan silhouette konsisten lintas pose/frame; tidak ada hard banding, glow, flicker, over-gradient atau outline kasar. Periksa malam/pagi dan karakter kedua di frame aktual, bukan hanya palet.
- [ ] Look continuity Tema 3: bandingkan risk shot awal dengan semua beat relevan (target + continuity pada revisi), model sheet, material response, world key/fill, support/receiver, shadow lift/settle, hair/ear/hand contour dan edge/opacity tanpa seams. Gunakan bukti frame dan playback aktual; test helper/TypeScript/still tidak membuktikan motion atau ACC.
- [ ] Terapkan review evidence §6 Cinematic Organic Vector skill untuk beat Tema 3 yang relevan: actual support/contact/cast receiver, penumbra saat lift/release, continuous form shading, material, wajah/rambut/telinga, world-light stability selama pose/camera, caption isolation. Bukti frame + playback dan fresh recheck pada QA-REPORT existing; tanpa render/playback tetap BELUM DIUJI, bukan gate mesin atau ACC baru.
- [ ] Camera subjective motivasional, depth/foreground/midground/background/anchor konsisten; transition POV↔UI menjaga identity/state, blink tidak menutup informasi. Semua foreground terdaftar; tangan aktif/target/karakter penting, teks/caption dan crop sesuai compact-balanced-v1. Jika memakai `pov-context`, periksa alasan dan klasifikasi per track, crop tepi kamera, kontinuitas rig, text-free, overlap/occlusion dan caption nonintersection sesuai Production Toolkit; jangan menandai foreground sebagai background. Cover silent.
- [ ] Native named targets terpisah dan literal dengan blueprint, internal pose/lighting editable via source/Props; test Save/reload target yang dijanjikan dan matching full/segment frame. Validasi gate existing dan render MP4 native, playback ukuran HP/normal speed, audio kontak/listening jika relevan. Catat per-item PASS/FAIL/BELUM DIUJI; helper/unit/TS syntax bukan bukti anatomi visual/IK motion/GUI. Jangan promote DRAFT jika evidence belum cukup.

### Cinematic POV Direction — evidence Titipkan Kisah (conditional)
Hanya bila applicability Creative Intelligence §Cinematic POV Direction terpenuhi; gunakan enam lensa dan QA-REPORT existing, bukan gate mesin atau approval baru. Untuk revisi kecil cek target + handoff yang terdampak; untuk build baru cek semua beat POV dan batas terkait. Catat expected/observed, frame/time, versi/hash kandidat, severity, fix dan fresh recheck. N/A beralasan bila teknik tidak relevan.
- [ ] Story/attention: maksud, fakta/representasi, privasi, viewer state IN/OUT, motivasi aksi atau hold jelas; silent-view normal speed menunjukkan fungsi visual (tidak wajib memahami seluruh VO).
- [ ] Reveal bila direncanakan: frame awal tidak membocorkan informasi target; frame lintasan menunjukkan penemuan natural tanpa prop teleport/pop, frame akhir terbaca/hold; perubahan makna objek lama juga valid bila terlihat. Pan tanpa fungsi yang dimaksud = temuan koreksi.
- [ ] World/acting: periksa frame awal, sampel rapat sekitar gerak/contact, frame akhir, support/depth/occlusion, identitas/ukuran prop, panjang lengan, grip/release dan kamera settle; playback ukuran HP/normal speed tanpa jitter atau snapping yang belum diselesaikan.
- [ ] Continuity/emotion: bandingkan shot sebelum/sesudah (termasuk kembali dari memori), state dunia, arah perhatian, waktu dan hubungan makna; visual bukan montase benda tak terhubung. Audio/VO/caption hanya dinilai sesuai bukti dan scope, bukan diubah otomatis.
- [ ] Self-correction: prioritas temuan penyutradaraan sebelum polish; perbaiki critical/major yang dapat diperbaiki, re-render/review kandidat yang sama dan cek handoff. Jika hanya storyboard/static/source, jangan klaim playback/visual PASS; jika belum dapat diatasi, sebut blocker dan DRAFT. Tidak ada ACC otomatis atau klaim nol revisi.

Manual decision fixtures (bukan bukti render): cerita POV menoleh ke target yang sudah tampak tanpa perubahan makna → redesign atau hold; cerita POV refleksi diam yang berfungsi → valid tanpa reveal; flashback kembali ke meja dengan objek berpindah tanpa sebab → continuity finding; V-Tutorial POV → cabang ini N/A, QA POV universal tetap; revisi visual dengan VO ACC → rekaman tetap, hanya sinkronisasi bila dalam scope. Jangan jadikan contoh sebagai plot/template wajib.

#### Rendered director evidence v1.2 (di pre-preview QA existing)
- [ ] Silhouette: inspeksi pose dari source/actual frame, cek kepala-lengan-jari-kaki dan overlap; grayscale bukan silhouette segmentation.
- [ ] Thumbnail & grayscale: fokus utama, depth, tangency, subtitle dan prop terbaca pada HP; cek warna asli untuk identitas/material.
- [ ] Contact: frame onset/contact/release, actual anchor, occlusion, support/cast shadow dan weight, bukan data metadata saja.
- [ ] Continuity: frame sebelum/tepat/setelah cut/handoff, world/eye/focal/axis, object state dan lampu; bedakan motivated cut dari flash.
- [ ] Motion: lihat normal speed tanpa VO, lalu frame-step/slow pada risiko; hold berarti keputusan, bukan dead zone otomatis.
- [ ] Attention & color continuity: urutan lihat-baca-dengar-rasakan; bandingkan look sebelum/sesudah, highlight soft, grade material/skin dan caption; cari flicker/banding MP4.
- [ ] Recheck: koreksi critical/major sebelum preview, catat expected/observed, frame/hash kandidat, fix dan recheck pada QA-REPORT; konsep DRAFT bukan final ACC. Jangan terus polish bila problem blocking/acting/camera masih ada.
QA Render yang sama (tools/qa-render.mjs dengan --src project, --segment bila perlu) otomatis menyusun director review untuk channel titipkan-kisah; --director-review explicit opt-in untuk konteks lain. Color/grayscale sheets memakai frame render asli di sekitar batas scene/beat, declared contact/interaction, cue dan pose, dengan indeks global/lokal; halaman dilengkapi sehingga tidak berhenti pada 42 frame awal. Lihat report.json dan gambar. Map bukti per scene/shot, bukan machine PASS kreatif: tool tidak mengukur anatomy/silhouette artistik, contact aktual, perasaan penonton atau warna yang tepat. Jika MP4/metadata scope tidak cocok, laporkan data belum terbukti; review manual masih wajib. Jangan tambah approval, renderer, timeline atau status ACC.

#### Prop, production design & shooting evidence — Cinematic POV v1.1
Applicability dan scope mengikuti bagian Cinematic POV di atas; masukkan pada enam lensa/QA-REPORT existing, bukan gate runtime. Pre-build cek riset/alternatif/plan; during build cek rig/proyeksi; pre-preview periksa kandidat bergerak dan lakukan fresh recheck setelah koreksi.
- [ ] Narrative: hero/functional/context prop punya fungsi; detail/keadaan tidak mengarang fakta atau bocor identitas; alternatif shot utama dipilih karena makna, bukan efek. Untuk lokasi baru/berubah, bukti Location Identity: identitas, fungsi, penghuni dan jejak aktivitas tertulis di storyboard; pada render aktual silent-view phone-scale, cek apakah jejak bermakna, support/occlusion/state dan hierarki fokus konsisten (bukan sekadar banyak prop). Sederhanakan clutter atau perbaiki set sebelum preview; close-up/ruang kosong boleh N/A beralasan. Untuk dua peristiwa/waktu berbeda, bandingkan shot keluar-masuk aktual: apakah perbedaan fungsi lokasi, aktivitas, blocking, eye pose/framing atau kondisi ruang terbaca? Jika identik tanpa alasan naratif, re-stage sebelum polish. Visual rhyme boleh jika perbedaan event tetap jelas; jangan paksa variasi pada dunia kontinu. Catat expected/observed serta fresh recheck.
- [ ] Composition: silhouette, proporsi, ketebalan, material, detail tier dan bagian fungsional terbaca di HP; benda grounded, depth/occlusion, sumber cahaya dan shadow konsisten; caption/safe zone tetap.
- [ ] Motion/acting: frame sebelum–saat–sesudah contact/hinge/slot, grip/release, weight/resistance, deformasi material, settle; tidak ada jitter, snapping, stretching atau prop teleport. Cek playback normal + frame-step pada risiko.
- [ ] Continuity: ID/ukuran/warna/state prop, support, world lighting, eye target, frame awal–akhir dan handoff sebelum/sesudah memori/cut tetap benar; camera move/insert/reveal sesuai intent, tidak menggeser world tanpa alasan.
- [ ] Audio/caption: cue/omit sesuai aksi/material, protected bounds dan continuity, listening/sync hanya jika aktual tersedia; tidak mengubah VO/caption ACC di luar scope.
- [ ] Technical/evidence: expected vs observed dengan kandidat/version/hash, frame/time, severity, correction dan fresh recheck; bedakan storyboard/static/geometry dari render, listening, GUI dan native parity. Critical (privasi/ACC) atau major (mekanisme/proyeksi/kontak/continuity gagal) yang belum selesai menghalangi klaim review-ready; minor/pilihan artistik dicatat menurut scope. N/A beralasan jika teknik tidak dipakai; BELUM DIUJI jika bukti tidak tersedia.

Manual pilot cases (bukan hasil uji aktual): label keluar dari slot salah → mechanism finding; dompet berganti bentuk saat dibuka → shared pivot/state finding; lampu/shadow bergeser hanya karena head turn → world/light finding; hero prop terlalu generik atau detail berisik → design finding; insert tanpa alasan → pilih hold/reframe; V-Tutorial POV dan non-POV Titipkan Kisah → N/A untuk cabang ini, universal QA tetap. Gunakan fixture lokal atau project berizin dalam scope pilot; bandingkan temuan major dan revisi berulang terhadap baseline aktual, jangan menyatakan peningkatan tanpa bukti.

## D. VO, subtitle, musik, SFX

**Sound QA (Sound Direction aktual):** rujuk `docs/audio/SOUND-DIRECTION-RULES.md`. Isi status per baris dengan bukti; validator `qa:sound` menguji metadata/asset dan wiring statis pada kontrak cue-track-v1, bukan kualitas mix.

- [ ] Sound intent (`cue`/`omit`) sudah dipetakan untuk setiap gerakan objek bermakna dari source/keyframe aktual (bukan hanya per scene); cocokkan SOUND-PLAN dengan cue ID dan frame aksi, skala/material, gain per cue, asset gap, varian yang cocok dan grup serempak. Uji actual full/segment dan listening; metadata tidak membuktikan coverage visual.
- [ ] SFX klik/impact/drop/success terdengar **sesuai frame aksi visual**; tidak ada sound sukses sebelum hasil benar terjadi.
- [ ] Living Editorial: periksa respons suara/omit setiap perubahan objek bermakna, provenance CC0, bed terpisah, ducking, overlap, gain dan audio outro cover tanpa VO/subtitle; tidak ada density target atau klaim listening dari metadata.
- [ ] Tail SFX pada batas scene tidak terpotong/digandakan; satu cue satu playback track (cek root vs scene/legacy scene-WAV).
- [ ] Variasi texture/dinamika menjaga video hidup namun tidak monoton, berisik, atau menguras perhatian.
- [ ] VO dominan; ducking, fade, headroom, klik tajam/peaking, musik dan ambience di-audisi bersama rekaman natural.
- [ ] Adaptive Audio Storytelling (§5A): mood/bed legal atau omit, scoring per beat, musical accent/payoff, source-aware gain (metric/window tercatat), VO + key SFX protection, full/segment bed slice parity dan listening full mix. Jika kandidat dibandingkan, gunakan loudness sebanding; cek HP/mono/volume rendah. Catat hasil/limitasi di QA-REPORT existing, bukan ACC otomatis.
- [ ] Intelligent Sound Authoring (Sound Direction §5A / Local-First): explicit asset gap vs intentional silence, per-item rights/immutable original + derived hashes, acquired assets pending until audition, score source/instrument/renderer receipt and bed separated, physical material/impact/tail, POV acoustic depth, emotional timing/no premature reveal, gain-matched comparisons and HP/mono. Metadata/MIDI/download success are not listening or Sound ACC; report access/tool blockers rather than substituting synthesis.
- [ ] Aset audio ada/ter-decode, durasi WAV cocok dengan cue, path & lisensi benar; `planned` tidak disebut `ready`.
- [ ] CTA tidak terpotong oleh cover; sound handoff cocok dengan objek yang diteruskan; hold thumbnail final tidak terganggu efek.
- [ ] Untuk cerita Titipkan Kisah, gunakan bagian QA audio terukur di `docs/rules/titipkan-kisah/rencana-musik-sfx.md`. Catat I, LRA, true peak, timecode jeda yang disengaja, bukti ducking dan ekor akhir di QA-REPORT. Pisahkan hasil pengukuran, listening dan ACC. Patokan kreatif tidak menentukan PASS/FAIL otomatis.
- [ ] Audit MP4 akhir sesuai gate publikasi pada `OPERASIONAL-STUDIO.md` (loudness/true peak wajib untuk Social), speaker HP, headphone, mono, volume rendah, dan silent spots disengaja.

- [ ] Jika VO belum direkam, statusnya jelas `DRAFT/VO GUIDE` dan bukan klaim audio final.
- [ ] VO Natural Delivery (modul teknik VO §3A/§6 dan VO Workflow): untuk take baru/revisi VO dalam scope, reference/izin dan identitas konsisten, ucapan/naskah utuh, penekanan, napas, intonasi, jeda dan sambungan natural sesuai intent; evaluasi dry VO dulu lalu mix 1× pada level sebanding, bandingkan hanya kandidat yang dibutuhkan. Jika raw terbaik, pertahankan; perbaikan lokal/re-generation hanya atas temuan aktual. Catat listening aktual, keep/revert dan blocker pada QA-REPORT existing; metrik bukan bukti suara manusiawi, tidak auto-ACC atau membuka rekaman locked.
- [ ] Setelah rekaman VO tersedia, sinkronkan onset/caption/hold terhadap **ucapan aktual**, jangan mempercepat suara demi mengejar durasi.
- [ ] Keterbacaan subtitle mengikuti gate Text Hierarchy di bagian B. Hak penggunaan musik/stock sound mencakup tujuan monetisasi bila relevan. Jika listening tidak tersedia, tandai `BELUM DIUJI`.

## E. Cover Reels / thumbnail

- [ ] Untuk Titipkan Kisah dengan D2 aktif, periksa penutup D2 sesuai Sound Direction dan keputusan proyek. Pastikan satu cue saja, logo utuh, tanpa VO/caption, akhir WAV utuh, SFX OFF senyap pada track D2, full dan segmen sama. Catat jika belum diuji.

- [ ] Pilih penutup dan thumbnail sesuai Design System §6; cover tersendiri default teknologi, tidak wajib untuk Titipkan Kisah. Jika tidak ada scene cover, review outro dan thumbnail tanpa menambah scene.
- [ ] Jika cover animatif dipilih, mini-demo 1–3 aksi merangkum mekanisme untuk teknologi atau emotional callback untuk cerita, kemudian hero frame stabil **1–2 detik**.
- [ ] Judul dan objek utama terbaca pada video penuh 9:16 **dan crop 3:4**, tidak tertutup elemen UI aplikasi.
- [ ] `coverFrame` dipilih pada titik tanpa kursor, blur, gerak utama, watermark atau tulisan yang hilang; masih jelas pada thumbnail kecil.
- [ ] File still PNG/JPG hanya dilaporkan jika benar-benar diekspor.

## F. Editability, source, runtime, dan delivery
- Mixed HTML/SVG: untuk setiap elemen fokus yang dijanjikan (termasuk simbol logo, bukan hanya wordmark), catat expected vs visible pada frame onset, mid-animation, settled dan terminal; cek clipping, opacity, transform, stacking context/paint order dan overlay pada full serta segment. AST/blueprint/bounds/decode tidak membuktikan pixel visibility. Gunakan kontrak foreground SVG di Editable Contract; native tidak tersedia = finding native recheck terbuka, jangan klaim resolved dari prototype.
- Handoff akhir VO: catat exclusive playback/caption end, settle dan first visible/full title, durasi silent hold aktual/target serta alasan. Cek ulang setelah retime pada boundary dan audio end sesuai Motion Direction. Tidak memotong ucapan/reading time atau menganggap semua hold panjang salah.
- Sebelum FILE CHANGE ONLY, cocokkan CURRENT README, PROJECT-SCOPE, STORYBOARD, motion/sound plan, state dan manifest/narration/source. Riwayat boleh tetap jika jelas superseded; generated board/inventory diregenerasi di salinan QA, bukan payload. Laporan yang berbeda dari source adalah metadata finding, bukan izin rollback. Periksa byte kandidat yang diuji vs ZIP final; jika preview non-native, recheck explicit foreground visibility dan timing di native pada PC sebelum klaim parity atau penutupan defect.

- [ ] JSON manifest sesuai schema; ID/slug/path/fps/frame total konsisten; tidak ada import/aset hilang.
- [ ] Layer bernama, independen, z-index dan config yang disepakati tersedia; perbedaan source-editable/Props-editable/Studio-editable diuji, jangan klaim otomatis.
- [ ] Bila mungkin: typecheck/validator, test, sync, smoke frame, render MP4, pemeriksaan codec/resolusi/FPS, serta frame transition contact sheet. **Tuliskan apa yang dijalankan, jangan samakan statis dengan render.**
- [ ] Jika Studio GUI tersedia, uji select→drag/edit→Save-to-code→reload→render untuk layer yang dijanjikan editable.
- [ ] Tidak menyentuh project/scene lain atau `Root/index/catalog/mirror` generated; ACC dan file lokal dijaga.
- [ ] **Revisi/Master fix:** ZIP FILE CHANGE ONLY, hanya file baru/berubah dengan path relatif **dari dalam `MotionGraphic-Studio/`**. Tidak ada file yang tidak berubah; sebelum Replace cek risiko edit lokal.
- [ ] **Video baru:** ZIP FILE CHANGE ONLY dengan seluruh file baru dalam `projects/<channel>/<slug>/`, manifest, source, storyboard, README dan panduan aset; bukan seluruh Master.
- [ ] Untuk chat baru: ZIP Master terbaru benar-benar dibuka dan `CHATGPT-READ-FIRST.md` dibaca; dokumen ZIP tidak otomatis mengubah Project Instructions.

## Ringkasan QA yang dikirim ChatGPT

| Pemeriksaan | Status | Bukti / batasan |
|---|---|---|
| Storyboard & ACC | ... | ... |
| Source/manifest/import | ... | ... |
| Typography/layout/crop | ... | ... |
| Transisi/frame | ... | ... |
| VO/subtitle/SFX | ... | ... |
| Native editable | ... | ... |
| Render MP4 & inspeksi | ... | ... |
| Cover thumbnail | ... | ... |

**Aturan keputusan:** bila kriteria keras gagal (mis. source tak valid, hasil demonstrasi keliru, konten di luar frame, file ACC ditimpa, patch berisi file tak diminta), jangan melabeli produk “final siap publikasi”. Laporkan blocker dan perbaikan terarah.

## G. Focus-driven motion v3.0 — gate video baru

- [ ] `node tools/qa-motion-plan.mjs projects/<slug>` PASS metadata; fingerprint sesuai narration aktual. Jangan menyamakan PASS dengan visual.
- [ ] Satu target dominan per beat, pilihan gerak mempunyai alasan semantik; hold jika tidak ada informasi baru. Tidak ada Slide Mask dekoratif, zoom reset, gerak generik atau efek yang bersaing.
- [ ] UI landscape fit/zoom uniform, camera pan terencana; target/cursor/hotspot/menu/hasil terbaca saat dibutuhkan. Subtitle/background di screen space stabil. Pose world kontinu pada carry; full/segment cocok pada frame yang sama.
- [ ] Cek bounds transform selama lintasan: awal/akhir dan frame antara, khususnya ±3 frame sekitar aksi, cut dan overlap; untuk gerak cepat tinjau tiap frame. Tidak ada clipping/occlusion penting atau benturan dengan subtitle, judul, safe area; overlap native UI yang disengaja dicatat. Periksa hasil sebenarnya, bukan hanya deklarasi focusSamples.
- [ ] VO draft vs rekaman aktual dibedakan; cue, action, reaction, hold dan sound handoff sinkron; cover tanpa VO/subtitle, SFX/bed outro sesuai aksi dan hold cukup.
- [ ] Preview bergerak dan native GUI Save/reload diuji secara terpisah; jika tidak tersedia tandai BELUM DIUJI. Tidak mengubah ACC tanpa izin.

## Gate release 2.0.0
Untuk video baru gunakan production gate di atas (flag produksi eksplisit; scaffold/legacy tetap dapat memakai `--strict`). `npm run qa:motion -- --all` melewati legacy tanpa kontrak, bukan PASS visual. `npm run release:check` memeriksa konsistensi versi sebelum ekspor Master. Lihat `CHATGPT-HISTORY.md` untuk pelajaran historis, bukan aturan produksi.

## Production Toolkit v1.0 — Master 2.0.0
See `docs/production/PRODUCTION-TOOLKIT.md` for spatial-plan, camera helpers, VO alignment and approval QA; production flow and gate are owned by `PRODUCTION-RULES.md`.

### Audit Master
`npm run dev` hanya readiness editing, bukan bukti static/regression PASS. ZIP diagnostic tetap menyimpan FAIL/BLOCKED dan tidak menyatakan production-ready. `npm run check` dan `npm run qa` adalah alias full gate; daftar daily/full gate dimiliki `tools/studio-preflight.mjs`. Full gate memeriksa freshness board tanpa menulis, SFX library, layer, approval, sound dan spatial sesuai kontrak, serta typecheck. `npm test` dijalankan terpisah (regression suite); render/GUI/listening tetap terpisah.

## Gate revisi terbatas (scope / animation / natural timing / object-centered)
- Sebelum delivery, ekstrak ZIP aktual ke base read-only dan salinan candidate. Gunakan `verifyDeliveryScope(baseRoot,candidateRoot,{allowedPaths,protectedPaths})` dari `tools/master-export-inputs.mjs` (internal Node helper, bukan command harian); path root-relative persis, tanpa wildcard. Hash seluruh source set lean, laporkan diff/hash dan daftar impact; tidak otomatis menyimpulkan ACC atau mengedit timing. Jalankan pada candidate sebelum sync; kemudian sync pada salinan QA terpisah dan periksa ulang perubahan source kreatif yang tidak diizinkan. ZIP harus berisi byte yang diuji dan hanya path hasil diff.
- Jalankan shared daily gate dan gate full yang relevan, lalu seluruh regression suite existing pada candidate terpasang, termasuk project lain, sebelum menyebut patch siap dipasang. Jika gagal, perbaiki akar masalah atau laporkan FAIL yang belum selesai; dependency/runtime tidak tersedia = BELUM DIUJI, bukan PASS. Gunakan fixture tetap untuk kontrak engine dan pemeriksaan aktual manifest/role/frame untuk live project; jangan menghapus assertion hanya demi hijau.
- Untuk perubahan Master, jalankan release:check dan integritas modul pada kandidat final sebelum packaging (termasuk HISTORY dan metadata); jangan menganggap regression terarah menggantikan release/full suite. Untuk Titipkan Kisah, review konsep dan final QA memeriksa izin/privasi sesuai PRODUCTION-RULES §2, termasuk identitas pihak ketiga dan reference voice; jangan menyimpan data pribadi mentah dalam laporan jika tidak diperlukan.
- Impact retime: periksa hasil routing terhadap manifest/segments, narration/VO Guide, camera/cursor/typing, sound, spatial/motion fingerprint, ASR/playback/caption freshness, cover/thumbnail dan state/decisionLog. Jangan ubah sumber yang tidak terdampak. Review visual full/segment dengan wrapper/Props/preset sama; perbedaan harus disebut eksplisit.
- Bandingkan source dan preview sebelum–sesudah: perubahan hanya target ACC; motion lokal, aset, font, subtitle, cue, easing dan scene tetangga tetap. Jangan menerima screenshot sebagai pengganti motion.
- Cek object bounds aktual, optical center, gap headline dan guide pada frame aksi/hold/handoff; pengecualian berdasarkan ACC dicatat.
- Jika durasi berubah, cocokkan manifest, Sequence, segment, narration, cue/typing, spatial/motion plan, thumbnail dan state. Jangan menekan timing untuk mengejar angka.
- Nyatakan batas static QA versus native render, GUI Save/reload dan listening; jangan mengklaim pixel parity tanpa bukti.

- QA VO kontinu: ikuti `WORKFLOW-VO-UNIVERSAL.md` (CONTINUOUS VO LOCK); periksa gap buatan, potongan/overlap di boundary visual, dual playback full/segment, alignment subtitle/highlight dan listening aktual. Metadata/VAD bukan bukti sinkron kata.

### Spatial Intelligence Paket 01/02
- [ ] Video review baru: kontrak layer semantik, native/plain identity, protected visibility, overlap berbatas waktu; plan statis lulus.
- [ ] Capture trace v3 sesuai preset/frame/scope; data tidak lengkap atau stale tidak dianggap lulus. Sampling bukan full QA.
- [ ] Review temuan overlap/occlusion, font/layout/clip, cursor hotspot/response, scene transition dan cover; kandidat `WARNING` membutuhkan inspeksi PNG/MP4, terutama paint/mask/shape kompleks.
- [ ] `review.html` dan report JSON: frame/scene/layer, rekomendasi, bukti terpilih. Uji actual full/segment, native Save/reload dan listening pada PC; tidak ada forced layout atau ACC otomatis.

### Paket 03/04 — QA gate terintegrasi
- [ ] Baca `layout-advice.json` sebagai usulan screen-space, jangan forced layout; review alignment, spacing, hierarchy, text-fit dan reading time. Terapkan perubahan source hanya dalam scope yang diizinkan; re-capture dan bandingkan.
- [ ] Preview diagnostik bukan PASS. Final Social/HQ Diagnostic review baru: bukti full scope sesuai preset dan fingerprint current; post-render QA, SHA-256 output, contact sheet dan review visual/listening terpisah. Warning/fail mempertahankan MP4 diagnostik, bukan final ACC.
- [ ] `CACHED_SAMPLE` hanya bukti historis input sama, bukan pengukuran browser sesi ini; handoff bounded summary, tidak menggantikan trace lokal. Lihat Production Toolkit untuk queue, batas capture dan status runtime.

### Final A–E refinement
- [ ] Validate containment, bounded protected fade, exact primary family/weight and explicit preset subtitle policy. No glyph-level certification from computed metadata.
- [ ] Declare object anchor and headline group for new compact object scenes. Review artwork bounds, drift, gap and alignment; never move locked anchor solely for text.
- [ ] Review pointer-events-none candidates and differential pixel evidence if available; no waiver from approximate masks. Plain text reflow candidate only; re-capture after source change.
- [ ] Run staged pilot baseline and expected faults; benchmark capture and verify browser/full-segment/native Save/reload/MP4/listening on PC. Check unified dev watcher, menu and QA handoff. Automatic scoped diagnostic ZIP if normal static gate fails; fail-closed on archive safety/integrity.

- [ ] Content Group & Caption Isolation Lock (Design System §4): seluruh foreground informasi dan supporting text terdaftar, visible bounds + text bounds di area x120–920/y280–1360; caption/guide y1470–1540, gap min80 dari elemen informasi terbawah termasuk cursor/popup/transisi. POV context yang valid boleh crop periferal tetapi tidak beririsan dengan caption/guide; cek actual dan bukan klasifikasi otomatis dari channel. Tidak ada forced shrink, auto-edit ACC atau pengecualian overlap yang menghapus gap. Cek actual full dan segment; uji caption/guide terpisah, cover tanpa VO/subtitle dan crop 3:4.
- [ ] Simulasi UI Instagram organik (rail kanan, username/deskripsi, navigasi) diperiksa pada perangkat/aplikasi aktual; overlay Studio bukan jaminan. `socialPlacementAdvisory` pada report hanya untuk risiko Ads; bila publikasi Ads diminta, perlu layout dan review terpisah, bukan otomatis memindahkan caption ACC.

## Final Caption — word-caption-v1

Caption opt-in: word timing, font loaded, painted bounds termasuk outline, safe zone, min gap80, single track, full/segment parity, cover tanpa VO/subtitle, audio SHA, current receipt, loudness/listening. Social gate bukan human review. Untuk kandidat Expressive Caption, periksa bukti prosody, peak/scale, painted bounds pada aksen maksimum, continuity lintas scene, listening A/B dan status kandidat; jalur final otomatis masih baseline statis. Lihat `WORKFLOW-FINAL-CAPTION.md`.

### QA-REPORT.md — process measurement (existing report)
Maintain one clearly labeled CURRENT summary at the top, tied to candidate identity and date: scope/ACC protected, evidence actually run, open findings and next action in Master stages. Move superseded CURRENT headings into HISTORICAL evidence without deleting decisions, raw results or receipts; never reuse old PASS as proof of a changed candidate. Separate missing/stale evidence from an actual defect. Declared spatial FAIL prevents official measured capture; inspect actual source/preview for diagnosis, correct proven plan/source mismatch and rerun declared QA before capture; do not bypass gate or invent overlap/role exceptions. An ordinary DRAFT render is diagnostic only, not measured spatial PASS.
Record: candidate SHA/reference, duration and scene count; evidence type/path/frame; stage-specific PASS/FAIL/BELUM DIUJI/TIDAK RELEVAN; finding ID, category, severity, expected/observed, fix, recheck; separate internal iterations, user feedback rounds and preferences. First user preview receipt = actual delivered artifact/version; do not count draft source as preview. Compare 3–5 completed similar videos at same milestone (duration, complexity, native QA coverage); missing is N/A not zero. Final/VO/listening and ACC are separate. See Creative Intelligence §6 for metric ownership.

### Pembanding preview pertama di QA-REPORT
Untuk cakupan Cinematic POV Titipkan Kisah (scene baru atau shot dengan perubahan fungsi/risiko), sebelum full render isi temuan existing dengan frame/path still pose native dan hasil nyata (atau N/A beralasan). Sebelum review user, catat ID/frame rujukan, frame kandidat pada sheet aktual, satu hasil teramati pada skala HP, dan perbedaan yang disengaja. Pakai lensa yang relevan pada receipt existing; jangan menilai piksel identik atau menyalin pose yang cacat dari contoh. Missing proof atau cacat mayor (misal sleeve terputus, grip menembus, shot hilang orientasi, subtitle merebut fokus) menahan review-ready sampai terkoreksi/diuji; DRAFT diagnostik tetap boleh. Uji juga dua sisi cut yang berubah dan satu beat tetangga terlindungi; catat bila belum bisa diuji, jangan beri PASS. Jika keluhan sama muncul lagi, catat bukti sebelumnya, akar masalah pada fungsi/pose/anchor dan perubahan terkecil, lalu uji ulang frame yang sama plus tetangga, bukan mengulang variasi kosmetik.
Bandingkan kandidat pertama dan revisi pada skala HP dan kecepatan normal, dengan Props dan frame global setara. Gunakan kolom temuan existing. Catat hasil teramati, frame bukti, perubahan terkecil dan recheck. Tanpa playback tandai belum diuji.
- Untuk konsep Titipkan Kisah periksa setiap beat show, awal/tengah/akhir frasa, batas segmen, tidak ada teks ganda atau sisa di cover. Bandingkan full dan segmen. Uji lagi dengan VO terpilih.
- Pada interaksi cek pendekatan, sentuhan, angkat, tahan dan lepas. Amati kontur, sambungan, bayangan kontak, benda kaku dan anchor saat kamera bergerak. Bandingkan juga frame antara.
- Tonton tanpa suara. Catat perubahan perhatian atau emosi yang bisa dibaca dari gestur, benda dan jeda. Untuk setiap gerak kamera sebutkan informasi yang terungkap. Periksa posisi, arah dan kecepatan kedua sisi cut.
- Dengarkan VO solo, lalu mix dan versi tanpa musik pada level setara. Catat suku kata tertutup, bunyi mendahului aksi, tail terpotong dan ruang hening. Periksa ulang pada speaker HP dan headphone sebelum menyimpulkan.
- Catat waktu build, jumlah revisi mayor hingga review dan regresi pada beat yang dilindungi. Bandingkan ulang hanya dengan pekerjaan sejenis. Reuse komponen teruji bila pose, material dan fungsi cocok.
### Uji kualitas generasi (terpisah dari unit test)
Simpan di QA existing atau folder evidence audit, jangan menjadi gate ACC otomatis. Gunakan brief dan aset yang sama, dua generasi nyata dengan Master sebelum/sesudah, label acak A/B tanpa memberi tahu reviewer versi mana, dan review gerak/HP normal sebelum membuka label. Mulai dari: duduk dan dudukan kursi; grip HP; reach/saucer; dialog keluarga dan eyeline; POV berputar; kos; meja kerja; telepon dan warna; perpindahan waktu; revisi wajah; revisi kamera; revisi caption. Satu kasus gagal jika ada major pada target atau di luar scope. Tandai penyebab lama yang berulang, bukan sekadar jumlah komentar.

`node tools/creative-pair-score.mjs reviewed-pairs.json` menghitung first preview pass/rate, ronde revisi, serta jumlah temuan anatomy, continuity, repeat dan outside-scope. SchemaVersion 1 dengan pairs [{caseId,brief,reviewerBlinded:true,after:"A"|"B",a:{videoSha256,firstPreviewPass,revisionRounds,findings:[{type,frame,observed}]},b:{...}}]. Isi dari review nyata, bukan skor asumsi atau unit test. Simpan hasil dan jumlah kasus; jangan menyimpulkan perbaikan umum dari satu pasangan.
