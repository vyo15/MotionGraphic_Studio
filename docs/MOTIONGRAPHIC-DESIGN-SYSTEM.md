# MOTIONGRAPHIC STUDIO — DESIGN SYSTEM v2.1 — Compact Typography, Balanced Visual & Isolated VO Guide

**Berlaku sebagai default untuk VIDEO BARU** dan revisi yang memang diminta mengubah desain. **Tidak meretrofit Easy2Boot, Shutdown Otomatis, atau scene/VO/style yang ACC**. Prioritas: instruksi terbaru user & LOCK/ACC > bukti source Master dan kebutuhan UI yang benar > Design System > preferensi kreatif. Setiap penyimpangan yang sengaja dipilih dicatat di storyboard/README, tidak diubah diam-diam.

## 1. Karakter visual

**Minimal Editorial:** editorial terang, ruang kosong terencana, fokus tunggal per beat, typography fungsional, objek/UI yang benar-benar memperagakan proses. Referensi Easy2Boot dipakai untuk **kualitas directing** (aksi→reaksi→hasil dan continuity), bukan kewajiban memakai Impact Stamp/Card Break/Fold & Unfold di semua video. Tidak menyalin branding, aset, musik, karakter, atau layout persis dari referensi lain. Satu video = satu topik/pesan inti, walau memiliki beberapa langkah.

### Tiga profil visual — Creative Style Bridge (authoring, bukan engine preset)

| Profil | ID | Pemilihan otomatis |
|---|---|---|
| Tema 1 — Minimal Editorial | `minimal-editorial` | Default untuk tip, diagram, data, abstraksi, typography dan CTA/cover; token Master tetap. |
| Tema 2 — Realistic UI / Living Screencast | `realistic-ui` | Tutorial software, konfigurasi dan demonstrasi yang membutuhkan UI/OS/shortcut/feedback akurat. Gaya native UI tidak diganti token editorial. |
| Tema 3 — Immersive POV Flat Vector | `immersive-pov-flat-vector` | Pengalaman sehari-hari, konflik/reaksi manusia, interaksi fisik dan hook/hasil yang lebih jelas bila penonton menjadi pemeran utama. Boleh third-person untuk beat yang memang perlu melihat tubuh/karakter lain. |

Tema 1 adalah default lama; Tema 2 memformalkan teknik yang sudah didukung, bukan tema runtime lama yang terpisah. Pilih per beat/scene sesuai pesan dan permintaan user; hybrid boleh (POV → UI asli → POV atau editorial). Jangan memaksakan manusia/POV untuk semua video, jangan mengubah style/ACC lama. Catat `creativeProfile` sebagai **label authoring di storyboard/README**, bukan field manifest, bukan `visualMode` caption atau `designContract` baru. Kontrak `compact-balanced-v1` dan semua gate existing tetap berlaku. Registry deskriptif `creativeStyleBridge.profiles` pada capabilities. Routing Tema 3: baca bagian ini, Motion Direction §Tema 3, QA Checklist §Tema 3, Portrait Camera dan Production Toolkit terkait.

### Tema 3 — visual identity, anatomi dan soft shading (v1.0 authoring)

**Style identity ≠ story identity.** Gunakan bahasa bentuk, proporsi dan shading yang konsisten, tetapi pilih karakter, lokasi, aset dan aksi berdasarkan kebutuhan cerita tiap topik; jangan menduplikasi benchmark atau memaksakan dialog/komposisi yang sama.

**Connected Cartoon POV:** ikuti `docs/POV-AUTHORING-STANDARD.md` untuk model sheet, proporsi satu unit kepala, aset hierarchical, UI state dan risk-first review. Default Tema 3 baru adalah flat cartoon editorial sederhana (bukan semi-realistik); pertahankan style ACC/brief eksplisit. Helper/rasio adalah kandidat, bukan preset wajib.

- Flat vector dominan (solid base, bentuk bersih, detail selektif); **soft natural shading** sebagai kandidat benchmark yang disukai user pada preview Shutdown Otomatis 2026-12-08, bukan ACC produksi atau bukti native. Tidak photoreal, outline hitam tebal, tekstur kulit, glow/airbrush/blur besar, bidang bayangan kasar atau highlight plastik. Setiap warna kulit adalah pilihan karakter, bukan satu warna wajib.
- Satu palet per karakter/material: base dominan, highlight lembut, form shadow turunan base, contact shadow lokal. Arah cahaya world dicatat (key/ambient/fill bila relevan); arah gradient lokal mengikuti transform/mirror pose, bukan berpindah acak. `softPalette` mulai strength 0.22 (rentang dibatasi 0..0.45 pada helper, bukan fisika nyata), turunkan jika detail/warna terlalu kontras. Contoh kulit `#E4B394`, warna bayangan/hangat disesuaikan lingkungan; tidak hitam/putih murni pada kulit. Hindari gradient terpisah per tulang; gunakan satu medan warna dan kontur yang menyambung. Shading stabil lintas frame; saat malam→pagi perubahan motivasional dan konsisten pada kulit, pakaian, furnitur, kontak.
- Anatomi untuk **semua manusia**: identitas dan proporsi tetap per karakter, kepala/leher/bahu/torso/pinggul/lengan/siku/pergelangan/tangan/kaki/lutut/pergelangan kaki/pijakan; ekspresi dan postur sesuai akting. Empat jari dengan 3 ruas, ibu jari 2 ruas + orientasi pangkal, handedness benar; telapak dan panjang relatif jari, foreshortening/occlusion natural. Tidak wajib semua lima jari terlihat bila memang tertutup objek. Bentuk menyatu, tidak joint disk, gap, bone stretch, siluet patah atau kuku/detail berlebihan. Perubahan pose menjaga volume dan sambungan baju/kulit; pose kompleks perlu kontur authored multi-angle, bukan sekadar memutar silhouette datar.
- Ruangan full environment sesuai konteks, foreground/midground/background, perspektif, anchor, skala, horizon, material, depth dan z-order konsisten. Bayangan kontak mengikuti permukaan/jarak; tidak ada tangan melayang atau tembus objek. Elemen dekoratif tidak merebut fokus. Warna malam boleh lebih gelap/warm, pagi lebih terang; tema 1 tetap off-white default. Satu fokus dan typography Master.
- **Safe zone tidak dilonggarkan:** dinding/lantai/latar dekoratif boleh full-bleed; tangan aksi, target, karakter bermakna, UI/teks, dan foreground yang terdaftar tetap x120–920/y280–1360 dengan gap caption ≥80. Jika POV fisik menuntut crop lengan di tepi, desain ulang framing agar informasi dan foreground terdaftar tetap lolos; jangan melabeli tangan/aktor sebagai background untuk melewati gate. Caption screen-space dan preview motion OFF, cover silent. Jaga crop 3:4 dan keterbacaan HP. Tidak menambah overlay gelap di caption atau memindah zona tanpa persetujuan dan kontrak aktual.
- Source tetap SVG/React/Remotion native; split layer room, karakter, tangan/lengan, objek, UI, lampu/shadow, camera, screen-space text/caption; tidak bake scene sebagai PNG/MP4. Native call-site literal unik dan blueprint untuk target yang dijanjikan, detail rig internal source/Props-editable sampai terbukti GUI. Copy helper lokal dari `templates/production-toolkit/src/pov/` hanya sesuai kebutuhan, bukan import lintas project. Semua helper adalah starting point DRAFT, bukan rig medis/3D lengkap atau sertifikat hasil.

## 2. Design tokens (default)

| Token | Nilai | Penggunaan |
|---|---|---|
| `background` | `#F7F7F5` | Kanvas off-white |
| `surface` | `#FFFFFF` | UI card/dialog |
| `ink` | `#202020` | Judul, body, caption penting |
| `secondary` | `#646464` | Teks sekunder yang harus terbaca |
| `muted` | `#888888` | Dekorasi/metadata besar saja; hindari untuk teks kecil |
| `accent` | `#DF805F` | Satu titik fokus, status progres, pemicu/hasil; bukan semua objek |
| `stroke` | `#E7E7E5` | Border tipis, divider, garis grid samar |
| `success` | `#31A878` | Status berhasil **bersama** ikon/teks |

Warna status warning/error hanya bila ada konteks; pilih warna berkontras baik dan tetap sertakan simbol/label. **Jangan mengandalkan warna saja untuk menyampaikan informasi.** Pada bidang coral `#DF805F`, pakai tinta gelap `#202020` untuk teks penting (kontras nominal sekitar **5,73:1**); teks putih di atas coral hanya sekitar **2,84:1** sehingga bahkan tidak mencapai target 3:1 untuk teks besar. Teks `#646464` di atas off-white memiliki kontras sekitar **5,52:1**, sedangkan `#888888` hanya sekitar **3,30:1**. Angka dihitung dari token warna sRGB, **bukan pengujian seluruh frame render**. Target pemeriksaan *teks biasa* setara WCAG 4.5:1 dan teks besar 3:1 sebagai pedoman visual; ini adalah **target desain**, bukan klaim bahwa semua video telah diuji aksesibilitasnya.

### Kebijakan font dan konsistensi render

- **Poppins** utama, Inter untuk VO Guide/informasi teknis, Manrope alternatif editorial. Gunakan satu sans utama per video; Segoe UI untuk UI Windows asli, Consolas/Courier New untuk CMD. Jangan membundel font sistem Windows.
- Font OFL 1.1 disediakan melalui `library/fonts/`: sekali pada PC jalankan `node tools/font-library.mjs --install`. Backup aktual dapat membawa font binary yang sudah terverifikasi; bila belum tersedia, installer memakai sumber resmi, menyertakan lisensi dan mengunci SHA-256. Starter dan video baru opt-in `designContract: "compact-balanced-v1"` memakai `LocalFonts.tsx` dan aset lokal `public/fonts/`. Startup/scaffold memprovision hanya placeholder resmi tanpa menimpa project lain. `MG Poppins`, `MG Inter`, `MG Manrope` adalah alias lokal agar font video lama tidak terpengaruh. Loader menunggu font sebelum render. Draft boleh fallback, **review wajib font lokal valid**. Jangan klaim tampilan font sebelum render nyata.
- Native layer tetap menggunakan nilai literal inline untuk family, size, weight, lineHeight, letterSpacing, posisi dan ukuran; token `design.ts` untuk starting default saja. Uji Save/reload terpisah.

**OBJECT-CENTERED COMPOSITION LOCK:** tetapkan anchor objek utama dari visual bounds aktual setelah transform (bukan bounding box container/headline). Gunakan optical centering dalam safe zone; untuk scene objek, headline mengikuti objek dengan gap 48–80 px sebagai titik awal, boleh lebih lega berdasarkan review/ACC (contoh 95 px), bukan memindahkan objek demi teks. VO Guide independen. Saat headline muncul/hilang, objek tidak bergeser kecuali gerak bermotif/ACC. Untuk typography-only, teks adalah objek utama; UI camera tetap mengikuti fokus aksi. Cek per beat dan transisi, termasuk perubahan jumlah objek. Tidak mewajibkan retrofit scene ACC.

Implementasi QA: `objectAnchors` mengikat primary-object dan kelompok headline; ukur subtree artwork bertanda `data-qa-visual` (aproksimasi bounds, bukan centroid piksel). Gap adaptif dinyatakan pada plan dan gerak bermotif beralasan. Saran koreksi memindahkan headline sebagai kelompok, bukan anchor; tidak melakukan forced reflow atau mengubah ACC. Lihat [Production Toolkit](PRODUCTION-TOOLKIT.md).

## 3. Typography 1080×1920 — starting scale adaptif

| Elemen | Font | Weight | Ukuran default (rentang) | Line height | Letter spacing |
|---|---|---:|---|---:|---|
| Hook | Poppins | 800 | 84 (72–96) px | 1.05 | −0.03em |
| Headline | Poppins | 700 | 64 (56–72) px | 1.10 | −0.02em |
| Subheadline | Poppins | 600 | 48 (42–54) px | 1.15 | −0.01em |
| Deskripsi | Poppins | 400 | 38 (32–42) px | 1.25 | 0 |
| Label objek | Poppins | 500 | 30 (26–34) px | 1.20 | 0 |
| Angka utama | Poppins | 800 | 112 (96–140) px | 1.05 | −0.03em |
| CTA | Poppins | 700 | 64 (56–80) px | 1.10 | −0.02em |
| Cover | Poppins | 800 | 80 (68–96) px | 1.05 | −0.03em |
| Guide legacy (kompatibilitas saja) | Inter | 500 | 36 (32–36) px | 1.20 | 0 |
| Final Caption (opt-in) | Open Sans | 700 | 46 px | 1.15 | 0 |
| Command | monospace | 500–600 | 32–48 px | adaptif | 0 |

Ukuran bukan batas kaku; cek ukuran glyph aktual, bukan hanya kotak layer. Hook satu baris, transparan, satu gagasan, 6–8 kata bila cocok. Maks dua tingkat hierarki utama; jangan menambahkan gap antarbaris di luar line height. Teks terkait compact, objek tetap lega. Jangan mengecilkan UI asli tanpa zoom fokus.

## 4. Komposisi, safe zone, grid, UI

- Output default `1080×1920`, `30 FPS`, `9:16`. Safe zone internal konservatif (bukan spesifikasi resmi Instagram; sumber angka `contracts/spatial-profiles.json`): kiri 120, kanan 160, atas 280, bawah 350 px; pusat X=520, lebar maks 800 px. Area visual **x=120–920, y=280–1360**, VO Guide **x=120–920, y=1470–1540**; pusat Y=1505. Background boleh full frame. Pada format lain skala proporsional atau catat override. Periksa crop, antarmuka Reels aktual dan lintasan transform/camera. `showSafeZone` hanya overlay Studio, default OFF, tidak ikut render.
- **Spacing:** antarbaris judul memakai line height 1.05–1.10; judul/subjudul 8–16 px; judul/deskripsi 12–24; label/keterangan 8–16; tulisan/objek 48–80; antarobjek 40–80; antargrup visual 64–100; objek/label 16–24. Jarak minimum **80 px** dari bounds objek ke word caption saat tampil, ideal 100–120; jangan geser guide acak. Optical spacing lebih penting dari memaksa grid. Jangan isi whitespace dengan dekorasi atau memperbesar objek tanpa tujuan.
- **Lebar objek awal:** laptop/PC 640–800, jendela Windows 660–800, Run 500–660, CMD 680–800, ikon utama 120–220, ikon pendukung 64–100, jam 420–560, diagram jaringan 640–800, shortcut 460–720, cursor 28–38 px. Gunakan zoom terarah untuk detail, bukan membesarkan seluruh scene.
- Gunakan grid 8 px sebagai alat bantu alignment, bukan gap wajib. Satu focal point pada satu waktu, hindari tiga judul besar atau banyak card aktif sekaligus. Setiap objek memiliki nama/fungsi/z-order yang jelas.
- **Cards:** radius awal 20–28 px, stroke 1–2 px, shadow lembut (contoh `0 12px 32px rgba(32,32,32,0.08)`), padding sesuai isi; bukan efek bevel/glow berlebihan. Pada *realistic Windows UI*, utamakan ukuran, menu, alignment dan radius **asli software**, jangan memaksakan radius editorial pada komponen native.
- Grid latar hanya bila membantu komposisi, opacity sangat rendah, jangan bertabrakan dengan garis UI. Icon set satu keluarga outline/solid yang koheren; samakan stroke visual dan radius, jangan campur ikon 3D, outline tipis, dan kartun tebal tanpa alasan.
- Gunakan teks **center** saat ia benar-benar fokus tunggal; alignment kiri untuk langkah teknis/daftar. Jangan membuat border, underline, badge atau tanda tanya hanya sebagai pemanis generik. Ornamen harus menegaskan pertanyaan, status, atau arah perhatian.
- Kursor/hotspot, target klik, dan zoom UI harus realistis. Gunakan sorotan pada aksi aktual, bukan pointer menyilang layar; jangan tampilkan menu/hasil teknis yang tak benar.

### Content Group & Caption Isolation Lock — bagian dari compact-balanced-v1

Batas komposisi untuk 1080×1920 (skala referensi, kecuali final word-caption tetap portrait 1080×1920/30 fps). Satu sumber angka: `contracts/spatial-profiles.json`; token starter mencerminkan kontrak. Ini **bukan layout grid kaku** dan bukan flow baru.

| Zona | Y (px) | Penggunaan |
|---|---:|---|
| Margin atas | 0–280 | Ruang risiko overlay/UI; background boleh penuh |
| Highlight | 280–480 | Hook/headline bila diperlukan |
| Objek utama | 520–1240 | Demo/UI/diagram, fleksibel tanpa label |
| Supporting text | 1264–1360 | Label/hasil/penjelasan bila diperlukan |
| Ruang pemisah | 1360–1470 | Kosong dari foreground |
| VO Guide / final caption | 1470–1540 | Satu track aktif; X520/Y1505 |
| Buffer bawah | 1540–1570 | Tidak diisi foreground |
| Margin bawah | 1570–1920 | Ruang risiko overlay/UI |

- Seluruh **foreground yang terdaftar**, termasuk label bawah objek, kaki monitor, kabel, cursor, popup, teks UI, hasil cetak dan transisi berisi foreground, harus berada dalam x120–920 / y280–1360 pada frame terlihat. Background tidak boleh menyamarkan foreground untuk menghindari gate. Teks penjelas eksternal berjarak 24–40 px dari objek (label dekat 16–24 px); label internal UI mengikuti software asli. Hitung union bounds objek dan teks; bukan jarak dari hero saja. Zona highlight/objek/supporting adalah rekomendasi awal, bukan batas individual wajib. Jika tidak ada label, objek dapat memakai ruang visual hingga Y1360. Typography-only, CTA dan cover tetap adaptif; cover tanpa VO/subtitle, cek crop tengah 3:4.
- Caption/guide berada di screen-space, terpisah dari transform kamera. Zona y1470–1540 eksklusif, batas termasuk stroke/bounds teks. Gap vertikal dari elemen foreground terbawah minimal 80 px pada frame yang menampilkan caption/guide, ideal 100–120. Izin overlap antarobjek tidak membatalkan batas konten/gap. Jangan menurunkan caption, mengecilkan caption secara paksa, atau memindahkan ACC secara otomatis. Hapus teks redundan → rapikan spacing/posisi label → reframe kelompok utuh tanpa mengubah keyframe/timing → pecah beat bila memang perlu dan disetujui.
- **Reels organik:** margin internal 280/350/120/160 (atas/bawah/kiri/kanan), bukan spesifikasi resmi Instagram. Overlay Studio memberi petunjuk komposisi, hanya jika `showSafeZone`, tidak ikut render. Periksa preview pada perangkat/aplikasi aktual: rail tombol kanan, teks deskripsi, username, bottom navigation, ukuran layar, dan crop. Tidak ada jaminan bebas overlay untuk semua kondisi.
- **Reels Ads:** referensi terpisah, advisory-only; Meta menyarankan sedikitnya 14% atas, 35% bawah, 6% sisi ([panduan Meta](https://www.facebook.com/business/ads-guide/update/video/instagram-reels/outcome-engagement)). Pada 1080×1920: margin konservatif bulat ke atas 269/672/65/65, batas bawah Y1248. Caption organik Y1505 tidak memenuhi zona ini. Jangan otomatis mengubah preset ACC atau mengklaim social organic sebagai Ads-ready; minta scope layout iklan terpisah. QA trace menulis `socialPlacementAdvisory` pada report, tanpa memblokir publikasi organik.
- QA deklaratif semua frame + trace aktual full/segment untuk gate final. Semua teks/objek yang berpotensi menutup caption dicatat sebagai track semantik; track `text`/`ui-control` tidak boleh dikecualikan karena `protected:false`. Pengukuran adalah bounds, bukan deteksi piksel/glyph sempurna; layer tak terdaftar tidak dapat dijamin. Jangan migrasi project legacy; cek collision aktual dahulu dan revisi lokal setelah izin.

## 4A. CLEAN FOCUS v2.1 — anti *template chrome* (default video BARU)

**Scene bukan slide presentasi.** Desain harus membantu penonton memahami **aksi nyata pada objek utama**. Area yang kosong lebih baik daripada elemen pemanis. Gunakan aturan ini pada proses generasi, storyboard, build dan QA. **Jangan mengubah project lama/scene ACC** tanpa permintaan. Tidak membatasi headline/label yang memang diperlukan untuk memahami topik.

- **DILARANG secara default pada video yang diekspor:** running header/footer (contoh `WINDOWS / WORKFLOW`, `WINDOWS TIPS / STARTUP`), badge `01 — HOOK`, nomor scene untuk kebutuhan produksi, garis pemisah sepanjang tepi, progress bar dekoratif, garis aksen bergerak di bagian atas/bawah, border halaman, watermark/template label, metadata scene, serta label ``hero``/``headline`` yang tidak menambah pemahaman. Semua penanda produksi hanya ada pada storyboard, timeline editor, atau VO Guide — **bukan** visual final.
- **Headline kontekstual, bukan judul yang selalu menetap:** maksimal satu pesan utama ketika perlu (hook singkat, petunjuk aksi, atau cover). Saat demo layar/software berjalan, biasanya **tidak perlu** headline tambahan; nama aplikasi/shortcut/hasil tampil hanya ketika penonton perlu membacanya. Jangan memasang judul besar di atas, caption yang mengulang judul di bawah, plus subtitle VO sekaligus.
- **Objek dulu:** pada tutorial Windows, desktop/jendela/kursor/hasil tindakan mengambil area visual dominan dan cukup besar untuk HP. Jangan mengecilkan desktop demi memberi ruang untuk label dekoratif. Taskbar Windows, title bar aplikasi, progress asli software, dan penunjuk tahap yang diperlukan **tetap boleh** karena bagian dari demonstrasi; bedakan dari bar palsu milik template.
- **Latar sederhana:** off-white polos `#F7F7F5` sebagai awal. Grid bukan kewajiban; default **tanpa grid** pada visual demonstrasi, dan hanya gunakan grid sangat samar bila benar-benar membantu alignment dan tak bersaing dengan UI. Coral dipakai untuk menekankan trigger/hasil, bukan menggarisi tepi scene.
- **Teks layar sesuai VO:** pilih nol atau satu frasa penegas pendek pada suatu beat, tidak perlu semua elemen informasi aktif bersamaan. Fade out teks yang tidak relevan **sebelum** demo/kursor menjadi fokus. Preview motion bersih: tidak membuat atau mengaktifkan overlay subtitle VO draft. Word caption hanya setelah VO aktual dan review, sesuai WORKFLOW-FINAL-CAPTION.md. Ikuti §5A; jangan duplikasi tulisan besar.
- **Transisi bermakna:** lanjutkan objek, gerakan kursor, atau perubahan UI; tidak perlu garis, headline, label chapter maupun progress bar untuk menandai pindah scene. Tahan hasil tindakan cukup lama supaya penonton paham.
- **Pengecualian terkendali:** progress bar yang merepresentasikan proses sungguhan, menu asli software, state/status data, label keselamatan wajib, atau arahan brand yang diminta pengguna boleh ditampilkan; catat tujuan fungsionalnya. Jangan menambahkan elemen dekoratif hanya demi mengisi ruang kosong.

**Pertanyaan QA tiap elemen:** “Kalau elemen ini dihapus, apakah penonton kehilangan informasi atau sulit mengikuti aksi?” Jika **tidak**, hapus dari render. Periksa terutama frame awal, saat aksi utama, akhir scene, dan cover: apakah ada lebih dari satu *focal point* atau chrome yang masih menempel?

**Object-centered composition:** gunakan kejadian dan bukti yang dipilih di storyboard sebagai pusat hierarchy; jangan mengulang pola headline/diagram/card pada semua beat. Variasikan framing hanya untuk fungsi pemahaman. Uji first visual, aksi dan hasil pada skala HP; pastikan glyph aktual tidak rusak/tofu atau terpotong. Gunakan font lokal yang mendukung karakter, atau pemisah/ikon visual yang ekuivalen dan jelas tanpa mengubah makna/teks ACC. Token, safe zone, typography dan caption lock tetap berlaku.

## 5. Subtitle, audio, ritme, dan keterbacaan

**Sound identity terkunci:** gunakan `docs/SOUND-DIRECTION-RULES.md` untuk tonal palette audio Minimal Editorial (ringan, presisi, bukan agresif), mapping cue/`omit` per beat, continuity lintas scene, CTA→Cover, dan voice-first mixing. Visual style boleh konsisten tanpa setiap gerak/slide menghasilkan whoosh.


- VO rekaman pengguna **setelah motion ACC**; sebelum itu gunakan naskah draft/VO Guide terpisah. Timing beat, frame dan teks layar harus mengikuti satu sumber konfigurasi per project.
- VO Guide untuk latihan/rekam tersedia sebagai teks dan komposisi terpisah; bukan overlay motion. Area caption tetap dicadangkan untuk word caption aktual, gap min 80 px.
- SFX hanya ketika ada *aksi terlihat*, cek onsets secara frame; VO harus tetap dominan. Rujuk `docs/SOUND-DIRECTION-RULES.md` dan `docs/WORKFLOW-VO-UNIVERSAL.md` (jangan duplikasi sound dari root dan scene).

## 5A. TEXT HIERARCHY & SUBTITLE LOCK v2.0 — wajib untuk video baru

**Narration explains → motion demonstrates → text emphasizes.** Pisahkan tiga peran; jangan memperlakukan subtitle sebagai headline atau teks pendukung sebagai subtitle kedua. Berlaku pada storyboard, source, preview dan QA video baru; revisi existing hanya dalam scope yang diminta, ACC tetap terkunci. Override eksplisit user (mis. video tanpa subtitle atau tanpa VO) dicatat pada storyboard/README.

| Peran | Fungsi | Default layout |
|---|---|---|
| Supporting text | Parameter, definisi, konversi, perbandingan, status, batasan, target atau penekanan yang membantu aksi | Atas atau callout dekat objek, muncul saat diperlukan; nol atau satu frasa penegas per beat, ideal 2–6 kata, bukan judul permanen |
| Main visual | UI/objek/kursor/diagram memperagakan aksi dan hasil; teks UI asli tetap utuh | Tengah, dominan, terbaca di HP; jangan mengecilkan demo untuk label opsional |
| Subtitle VO | Menyampaikan ucapan pada beat show; typography lengkap menggantikan caption pada beat omit, tanpa mengubah VO ACC | Bawah, center, posisi konsisten, satu baris, transparan |

**Anti-double-function:** sebelum menambah supporting text, tanyakan apakah ia menambah pemahaman yang belum jelas dari subtitle + objek/UI. Jika tidak, hilangkan. Teks perintah/shortcut yang benar-benar dibutuhkan tetap ada dalam UI atau callout; jangan membuat salinan headline tambahan. Boleh menekankan kata teknis yang sama apabila fungsinya menunjuk parameter/objek, bukan mengulang satu kalimat. Jangan memaksa teks atas pada semua scene. Hook boleh punya satu penegasan singkat jika visual membutuhkan; CTA typography lengkap tidak memakai subtitle tambahan; CTA objek memakai subtitle sesuai policy; cover tanpa VO/subtitle hanya judul/objek (tanpa subtitle, tanpa CTA sisa).

| VO / subtitle | Hindari headline yang sama | Pendukung fungsional |
|---|---|---|
| Copy alamat folder tadi. | Copy alamat folder | Tidak perlu; seleksi address bar + Ctrl+C |
| Pilih huruf drive yang belum dipakai. | Pilih huruf drive | `Z:` = drive tujuan (callout pada parameter) |
| Ketik shutdown minus S. | Ketik shutdown minus S | `/s` = Shutdown |
| Masukkan 3600 detik. | Masukkan 3600 detik | 3600 detik = 1 jam |
| Folder muncul sebagai drive Z. | Folder jadi drive Z | Satu sumber data |
| Drive hilang setelah restart. | Drive hilang setelah restart | Mapping sementara (hanya jika membantu) |

**Adaptive word caption policy:** `src/config/narration.json` pemilik tunggal keputusan per beat, bukan timeline baru. `captionPolicy: "show"` untuk demonstrasi objek/UI dan mixed yang memerlukan ucapan tambahan; `"omit"` untuk typography yang menyampaikan seluruh ucapan; `"none"` untuk silent/cover. Sertakan `visualMode` (`typography`, `object`, `mixed`, `silent`) dan `captionReason`. Mixed yang visual utamanya typography dapat dibagi menjadi beat typography dan beat objek; jangan menghilangkan informasi yang belum tampak. Untuk `omit`, `captionTarget` menunjuk satu native headline/text yang dilindungi, literal cocok dengan seluruh naskah (normalisasi kapital/tanda baca), terlihat utuh sepanjang beat, reading time minimal 1 detik dan maksimal 4 kata/detik. Jika typography kinetik belum mencakup pesan lengkap sepanjang beat, bagi beat dengan benar atau gunakan caption `show`; jangan menghilangkan caption hanya karena ada ikon/teks. Semua beat pada project yang mengadopsi policy harus eksplisit. Project lama tanpa policy mempertahankan perilaku lama. `showSubtitles: false` default preview; captionPolicy berlaku pada word caption aktual. VO tetap aktif, ASR dan VO Guide khusus tetap lengkap. Jangan menghapus kata dari ASR untuk menyembunyikan caption. `show` memakai kata aktual dari ASR/review, waktu half-open, tanpa overlap; tidak membutuhkan cue draft. Cover tanpa VO/subtitle. Full/segment memakai frame global yang sama; jika kata melintasi boundary, visibilitas mengikuti beat, interval kata dan audio tidak berubah.

**Implementasi (preview bersih):** `showSubtitles: false` default pada starter; video baru tidak wajib menulis cue/layer subtitle draft atau track `vo-guide`. Jika tidak ada layer, tidak perlu mengarang cue untuk lulus QA. Kode/contoh guide lama hanya kompatibilitas diagnostik; tidak menjadi output produksi baru. Project ACC/legacy tidak dimigrasikan otomatis. Komposisi `<ID>VOGuide` untuk latihan tetap terpisah; naskah dan punctuation tetap utuh. Jika guide lama diaktifkan eksplisit, validator tetap memeriksa style, cue, geometri dan gap; tidak boleh menumpuk dengan final caption. Word caption screen-space memakai preset dan ASR di `WORKFLOW-FINAL-CAPTION.md` (bukan subtitle draft).

**Final:** gunakan `docs/WORKFLOW-FINAL-CAPTION.md` untuk ASR, preset, review dan receipt. Matikan guide sementara; final caption hanya pada beat show. Render/publikasi native via `docs/OPERASIONAL-STUDIO.md`. Tidak ada finishing manual editor kedua. QA hook, setiap cue/aksi, batas scene, CTA dan cover; source, render, audio dan GUI dilaporkan terpisah.

## 6. Cover Reels setelah CTA

- Pada **video baru** scene COVER adalah penutup **tersendiri setelah CTA** (kecuali user memilih lain). Durasi awal 4–6 dtk, dengan 1–3 aksi mini-demonstrasi inti topik → hero composition → **hold stabil 1–2 detik**.
- Pilih **satu hero object** berhubungan dengan isi dan CTA; bukan slide judul yang tidak bergerak. Judul ideal 3–6 kata, manfaat/topik langsung dipahami, dekorasi minimal.
- Review full 9:16 **dan crop tengah 3:4** (konten penting aman dalam perkiraan bidang tengah y≈240–1680), serta preview UI profil dan overlay Instagram yang berlaku. Perhatikan teks kecil/ikon yang masih harus terlihat. Hindari menaruh judul di pojok atau belakang UI.
- Catat `coverFrame` (frame hold tanpa blur/pointer/loading/gerak utama) di README atau metadata project jika didukung. Render *still image* PNG/JPG bila pipeline tersedia; jangan mengklaim sudah diekspor sebelum file benar-benar ada.

## 7. Kontrol perubahan/style-lock

- **Video baru**: mulai dari tokens starter `templates/addon-starter/src/config/design.ts`. Boleh override karena brand kit, fakta UI, konteks, atau user—**catat alasannya** dalam `STORYBOARD.md`/README. Jangan mengubah font/theme seluruh project hanya demi meniru teknik lain.
- **Video lama atau scene ACC/LOCKED**: hormati nilai nyata pada source, walau warna/typography berbeda dari default. Upgrade style baru hanya atas permintaan eksplisit, patch terbatas pada yang dituju.
- Data, screenshot, icon, font, SFX, dan musik pihak ketiga: catat asal/lisensi; jangan copy aset tanpa izin. Jangan menggunakan citra hasil generatif sebagai pengganti UI yang harus dapat diedit/berinteraksi.
- Setiap pengiriman harus diperiksa dengan `docs/QA-VISUAL-MOTION-CHECKLIST.md`; beri bukti QA, bukan label “professional/100% editable” tanpa pengujian.

## Final Caption — word-caption-v1

**Final Caption terpisah dari VO Guide:** `capcut-word-pop-v1` — Open Sans Bold 700, 46 px, outer stroke 2 px #202020, fill #EFFC00, X520/Y1505, max800, satu baris uppercase, tanpa background/shadow/bounce. Min gap80 dari seluruh foreground termasuk supporting text, isolated y1470–1540 sesuai §4, tidak saat jeda/cover, tidak ikut camera zoom. Preset desain ACC bukan bukti render/VO ACC. Guide unchanged. Untuk VO aktual, rule review Expressive Caption mewajibkan pertimbangan aksen sesuai prosody (kandidat B stroke luar 2,5 px, scale 1,00–1,07) sesuai workflow; jangan menerapkan sebagai preset final otomatis atau mengubah legacy. Lihat `WORKFLOW-FINAL-CAPTION.md` sebagai pemilik rule dan status runtime.
