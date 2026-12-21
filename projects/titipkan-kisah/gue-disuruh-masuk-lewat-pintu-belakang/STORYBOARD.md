# Storyboard DRAFT • #02

Hak adaptasi dikonfirmasi. Tidak memakai wajah, suara, lokasi atau gambar sumber. Frame provisional mengikuti narasi, bukan naskah timing final. Pergantian tone: neutral di ambang depan; sedikit hangat di ruang tamu; lebih cool di lorong; dialog dapur kaya warna kayu dan pantulan jendela; akhir malam tanpa hitam netral ke seluruh material. Satu keheningan setelah interupsi dan sesudah kalimat akhir. Tidak ada pelabelan emosi istri di luar fakta cerita.

### Creative Preflight: S01
- Intent: jalan ke pintu belakang, kemudian melihat diri dalam kaca; konteks ruang terungkap sebelum atribut profesi.
- Alternatif: jump cut ke kaca dan foreground tangan/helm terasa dipaksakan. Pilih satu world dengan gerak mata nyata.
- Pilihan: F0–74 langkah forward dengan 5 footfall F6/22/38/54/69, jalur melengkung ke kaca. F49–101 yaw kiri kontinu, pitch settle F119, kepala dan mata terpisah dari root tubuh. Pantulan mengikuti root dan orientasi tubuh pada bidang kaca; tahan ekspresi F138–149. Tidak ada tangan atau helm foreground; hanya helm di pantulan.
- Perhatian: satu worldId service-corridor pada source, focal tetap, gerak eye relatif badan, track target fisik berurutan; near clipping, z-order, reflective virtual actor, homography empat corner, grip, logo terbalik, safe zone dan axis.
- Kritik: dapur terlihat dari pintu, wastafel/rak piring, ember/keran/sapu sebagai functional prop dan pot sebagai context. Tidak mengklaim benda tersebut fakta arsip. Semua desain menggambarkan jalur servis yang berbeda dari ruang tamu, tanpa melodrama atau kemiskinan fiktif.
- Benchmark: TK-SPACE | fungsi visual sesuai beat | parallax dan target kaca terungkap dari arah nyata, bukan teleport.
- Proof pose: POSE f0/f30/f53/f74/f88/f105/f121/f137/f149 | cek horizon, proyeksi lantai, footfall, proporsi siluet kepala-bahu-pelvis, sambungan leher, grip helm, tumpuan kaki, ekspresi dan jarak dari subtitle.
- Animatic: f0/f150 | proof/S01-A.mp4 | satu kamera jalan kemudian menoleh; silau kaca mereda, fokus wajah sebadan, hold identitas.
- Character proof: narator | src/scenes/StoryArt.tsx | f88/f105/f121/f137/f149 | moving | pengemudi anonim beratribut Grab yang sama | tangan memegang helm hanya di refleksi; model badan utuh tetap berpijak di floor plane; batas nyata cermin menutup bagian bawah badan | jaket hijau-hitam bergradasi lembut, logo cermin mengikuti kaca | pandangan turun dan ditahan setelah head turn | rambut pendek dengan kepala tidak tertutup helm, detail wajah anonim.
- Performance beat: reaction | narator | f88/f105/f121/f137/f149 | provisional | memakai seragam kerja menjadi petunjuk identitas yang tidak diterima | menoleh dari arah jalan, kepala settle, mata turun sedikit | tahan ruang untuk perasaan tanpa menambah dialog | eye origin kontinu, satu arah putar, tidak memindah properti | refleksi ialah dramatisasi visual yang user minta, bukan bukti kejadian asli.

### Creative Preflight: S02
- Intent: POV masih di luar ruang berkumpul.
- Alternatif: Jangan pindahkan penonton ke dalam sofa, pertahankan daun pintu kiri.
- Pilihan: Guest teal seated, guest kedua merespons, istri bob ungu, cangkir tetap di meja dengan tatakan, piring kue dan tisu; bahu mertua masuk akhir.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-WORKTABLE | fungsi visual sesuai beat | Tumpuan bersama dalam ruang yang terasa dihuni; bukan benda per adegan yang sama.
- Proof pose: CONTACT f180/f324/f352/f387/f420/f447/f482 | cek arah pandang, tumpuan permukaan dan urutan visibilitas
- Animatic: f150/f390 | proof/S02-A.mp4 | Tumpuan bersama dalam ruang yang terasa dihuni; bukan benda per adegan yang sama.
- Animatic 2: f300/f483 | proof/S02-B.mp4 | party props remain grounded; same doorway interrupted by approaching father.
- Character proof: tamu | src/scenes/StoryArt.tsx | f324/f352/f387/f420 | moving | identitas dan bahan konsisten dengan set relevan | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Character proof 2: istri | src/scenes/StoryArt.tsx | f180/f352/f420 | moving | potongan bob tetap ungu di sisi kanan sofa | badan bawah tersembunyi oleh meja depan yang opak | cahaya jendela menjadi pantul pada dress warna lokal | arah mata tidak bergerak bersama tangan pemilik cangkir | batas rambut mengikuti siluet leher tanpa garis keras
- Performance beat: reaction | tamu | f324/f352/f387/f420 | provisional | POV masih di luar ruang berkumpul. | Tatapan berpindah lebih dulu; kamera tetap di luar, cangkir menetap pada tatakan. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S03
- Intent: Satu arah tangan mengubah rute, bukan seluruh rumah yang bergerak.
- Alternatif: Pan SVG membuat lokasi berenang, gunakan tiga posisi camera.
- Pilihan: Mertua tetap dari arah kanan dan mengisyaratkan sisi kiri; cut ke world lorong S01 yang sama, maju ke pintu servis dengan pipa, ember, pot dan ubin konsisten.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-SPACE | fungsi visual sesuai beat | Dua pintu harus dapat dibedakan dari denah, cahaya dan material; bukan lewat warna saja.
- Proof pose: POSE f491/f513/f555/f596/f597/f635/f664/f665/f716/f755 | cek arah pandang, tumpuan permukaan dan urutan visibilitas
- Animatic: f483/f771 | proof/S03-A.mp4 | Dua pintu harus dapat dibedakan dari denah, cahaya dan material; bukan lewat warna saja.
- Character proof: mertua | src/scenes/StoryArt.tsx | f491/f513/f555 | moving | identitas dan bahan konsisten dengan set relevan | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Performance beat: reaction | mertua | f491/f513/f555/f596 | provisional | Satu arah tangan mengubah rute, bukan seluruh rumah yang bergerak. | Jari dari rig lengan membangun eyeline; cut ke world S01, maju pada eye height dan focal tetap. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S04
- Intent: Diusik sebelum sempat jawab, bukan semua orang sudah berjajar.
- Alternatif: Jangan cut close pada F964: gunakan perubahan respons dalam group shot yang sama.
- Pilihan: Meja dengan ruang kosong hingga 856; tamu melintas F857+, mata nanya, arah mata dan jeda, tanpa memaksakan tangan narator.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-REACTION | fungsi visual sesuai beat | Gaze dan support anggota tubuh terbaca pada staging nyata, bukan menyalin karakter benchmark.
- Proof pose: POSE f790/f850/f857/f871/f891/f910/f926/f952/f963/f964/f987/f1035/f1080 | cek arah pandang, tumpuan permukaan dan urutan visibilitas
- Animatic: f771/f991 | proof/S04-A.mp4 | Gaze dan support anggota tubuh terbaca pada staging nyata, bukan menyalin karakter benchmark.
- Animatic 2: f950/f1170 | proof/S04-B.mp4 | interrupted gaze settles while wife remains right.
- Character proof: tamu | src/scenes/StoryArt.tsx | f871/f891/f910/f952/f964/f1035 | moving | identitas dan bahan konsisten dengan set relevan | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Character proof 2: mertua | src/scenes/StoryArt.tsx | f952/f963/f964/f987/f1035 | moving | rambut pendek dan baju zaitun memiliki profil berbeda | torso tetap tersambung dan teroklusi di sisi belakang counter | cahaya pantul ubin tidak menggelapkan semua bahan jadi hitam | perubahan kepala dimulai setelah frame interupsi tanpa potongan kamera | kepala pendek konsisten dengan posisi di kusen depan
- Character proof 3: istri | src/scenes/StoryArt.tsx | f891/f952/f964/f987/f1035 | moving | bob ungu yang sama terlihat di belakang kanan | counter tetap menyembunyikan tubuh bawah tanpa perubahan posisi | cahaya lembut pada lengan atas tidak saling menumpuk | tidak melakukan gerakan yang menyimpulkan maksud pribadi | helai bob tidak keluar dari kontur pelipis yang stabil
- Performance beat: dialogue | tamu | f871/f891/f910/f952/f964/f1035 | provisional | Diusik sebelum sempat jawab, bukan semua orang sudah berjajar. | Pertanyaan, interupsi, hold, lalu cut perhatian ke istri benar-benar berurutan. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S05
- Intent: Tunggu jawaban yang tidak keluar.
- Alternatif: Menatap lama dengan gerak wajah berlebih menyimpulkan motif; gunakan hampir bertemu lalu turun.
- Pilihan: Istri tetap sisi kanan; Cut perhatian ke istri dari set yang sama lalu F1292 helm sudah menumpu di meja; tidak menampilkan tangan palsu.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-REACTION | fungsi visual sesuai beat | Carry arah mata dan jeda, kemudian reveal objek yang mengikat perasaan ke pengalaman narator.
- Proof pose: POSE f1185/f1225/f1268/f1291/f1292/f1316/f1350/f1409 | cek arah pandang, tumpuan permukaan dan urutan visibilitas
- Animatic: f1170/f1410 | proof/S05-A.mp4 | Carry arah mata dan jeda, kemudian reveal objek yang mengikat perasaan ke pengalaman narator.
- Character proof: istri | src/scenes/StoryArt.tsx | f1185/f1225/f1268/f1291 | moving | identitas dan bahan konsisten dengan set relevan | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Performance beat: reaction | istri | f1185/f1225/f1268/f1291 | provisional | Tunggu jawaban yang tidak keluar. | Perubahan eye-line dulu, tidak membuat istri bertindak menuduh atau setuju. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S06
- Intent: Di rumah sendiri dahulu, lalu menghadapi permintaan maaf.
- Alternatif: Bila istri sudah di depan saat awal, penonton kehilangan perubahan set dan waktu.
- Pilihan: Helm diam di bangku dengan kunci; cut waktu F1467, istri bergerak masuk, napas/kilau mata tipis, tahan 18f lalu jawab tanpa zoom; F1764 kembali visor.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-REACTION | fungsi visual sesuai beat | Hold eye-level serta gerak kecil menunda respons, tidak mengklaim penonton pasti merasa tertentu.
- Proof pose: POSE f1410/f1432/f1466/f1467/f1485/f1502/f1518/f1542/f1614/f1636/f1702/f1763/f1764/f1799 | cek arah pandang, tumpuan permukaan dan urutan visibilitas
- Animatic: f1410/f1630 | proof/S06-A.mp4 | Hold eye-level serta gerak kecil menunda respons, tidak mengklaim penonton pasti merasa tertentu.
- Animatic 2: f1630/f1800 | proof/S06-B.mp4 | cek 18f diam, kalimat berat dan kembali ke visor
- Character proof: istri | src/scenes/StoryArt.tsx | f1485/f1502/f1518/f1542/f1614 | moving | identitas dan bahan konsisten dengan set relevan | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Performance beat: reaction | istri | f1485/f1502/f1518/f1542/f1614 | provisional | Di rumah sendiri dahulu, lalu menghadapi permintaan maaf. | Masuk, settle, jeda dan artinya tidak dilebihkan; tanpa lip-sync asli. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S07
- Intent: martabat dari kalimat terakhir dirangkum oleh judul, bukan drama baru.
- Alternatif: freeze wajah akan mengulang konflik; pilih callback helm anonim dan ambang cahaya.
- Pilihan: transisi terarah dari plate malam; judul stabil pada canvas portrait tanpa zoom.
- Perhatian: judul krem di tengah, geometri helm dari scene sebelumnya tanpa wordmark di bangku; uji crop tengah 3:4 dan pemisahan dari caption.
- Kritik: tidak ada brand, lokasi, gestur, atau ucapan tambahan; matikan musik dan subtitle.
- Benchmark: TK-MEMORY | objek awal kembali dengan fungsi emosional baru | bandingkan fungsi callback, bukan layout atau grading
- Proof pose: N/A | cover editorial tanpa karakter; cek grounding helm dan jarak judul terhadap hero
- Animatic: f1800/f1890 | proof/S07-A.mp4 | uji kekokohan hold, readability 3:4 serta judul hilang sebelum D2
- Character absent: Hanya helm, kunci dan ambang; tanpa anggota tubuh maupun refleksi orang.
- Performance absent: Tidak ada acting orang atau gerak kamera; perubahan perhatian melalui fade judul.

### Creative Preflight: S08
- Intent: nama kanal hadir tanpa menghapus sisa emosi
- Alternatif: hard cut warna solid menghapus keadaan terakhir; pertahankan plate ambang dari cover
- Pilihan: blocking memakai Titipkan Kisah - Logo sebagai petunjuk perhatian utama
- Perhatian: satu fokus utama di area tengah atas, caption terpisah di lantai atau area gelap bawah
- Kritik: tidak mengklaim tempat, wajah, motif atau suara sebagai rekaman asli; audit posisi objek dan jeda
- Benchmark: TK-MEMORY | gambar yang kembali punya fungsi baru pada akhir | bandingkan frame akhir, blur, dim dan wordmark tanpa pan
- Proof pose: POSE f1890/f1900/f1940/f1964 | periksa perubahan perhatian, dukungan pose, serta objek tetap di world
- Animatic: f1890/f1965 | proof/S08-A.mp4 | bandingkan frame akhir, blur, dim dan wordmark tanpa pan
- Character absent: Plate ambang dan logo tidak memuat tubuh atau pantulan orang.
- Performance absent: Outro berupa transisi grafis; tidak ada performa tubuh atau VO.


## Rombak penyutradaraan DRAFT

Lokasi dibuat koheren untuk adaptasi, bukan klaim rekonstruksi: teras → ruang duduk dari luar → sudut samping → belakang dengan dapur pada sisi dalam → counter; pulang malam adalah rumah terpisah. Helm yang sama ditopang tangan/permukaan, bukan paket makanan. Seluruh subtitle/narasi, durasi, cover, D2 dan status pending dipertahankan. Daftar di atas adalah rencana proof asli. Review native sebelum ACC.

## Continuity pass: kandidat Connected Story
S01 persis candidate reflected-plant. S02 cut flashback ke pintu depan yang hangat dan acara keluarga; bukan memindahkan kaca. S03 isyarat rig kiri lalu rute servis yang sama, posisi pot/pipa/pintu permanen. S04 cut masuk dapur, awal kosong sebelum ketiga tokoh masuk; counter mengoklusi bagian bawah tubuh. S05 cut statis ke perhatian pada istri dari set/posisi yang sama lalu helm bertumpu di meja. S06 match prop di rumah malam dan istri datang dari kanan, tear terikat pose wajah. S07 menggunakan model helm yang sama tanpa logo dari S01/S05/S06; S08 mempertahankan D2 logo. Isi narasi, timing, VO provisional, sound asli, dan status ACC tetap pending.
