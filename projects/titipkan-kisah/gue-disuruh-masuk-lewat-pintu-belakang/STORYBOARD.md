# Storyboard DRAFT • #02

Hak adaptasi dikonfirmasi. Tidak memakai wajah, lokasi atau gambar sumber. VO rekaman pemilik yang telah tersedia dipertahankan; frame proof adalah frame global manifest aktual 1848f/30fps, bukan clock authored. Status VO recorded, approval sync/visual/final belum ACC. Pergantian tone: neutral di ambang depan; sedikit hangat di ruang tamu; lebih cool di lorong; dialog dapur kaya warna kayu dan pantulan jendela; akhir malam tanpa hitam netral ke seluruh material. Satu keheningan setelah interupsi dan sesudah kalimat akhir. Tidak ada pelabelan emosi istri di luar fakta cerita.

### Creative Preflight: S01
- Intent: jalan ke pintu belakang, kemudian melihat diri dalam kaca; konteks ruang terungkap sebelum atribut profesi.
- Alternatif: jump cut ke kaca dan foreground tangan/helm terasa dipaksakan. Pilih satu world dengan gerak mata nyata.
- Pilihan: F0–74 langkah forward dengan 5 footfall F6/22/38/54/69, jalur melengkung ke kaca. F49–101 yaw kiri kontinu, pitch settle F119, kepala dan mata terpisah dari root tubuh. Pantulan mengikuti root dan orientasi tubuh pada bidang kaca; tahan ekspresi F138–149. Tidak ada tangan atau helm foreground; hanya helm di pantulan.
- Perhatian: satu worldId service-corridor pada source, focal tetap, gerak eye relatif badan, track target fisik berurutan; near clipping, z-order, reflective virtual actor, homography empat corner, grip, logo terbalik, safe zone dan axis.
- Kritik: dapur terlihat dari pintu, wastafel/rak piring, ember/keran/sapu sebagai functional prop dan pot sebagai context. Tidak mengklaim benda tersebut fakta arsip. Semua desain menggambarkan jalur servis yang berbeda dari ruang tamu, tanpa melodrama atau kemiskinan fiktif.
- Benchmark: TK-SPACE | fungsi visual sesuai beat | parallax dan target kaca terungkap dari arah nyata, bukan teleport.
- Proof pose: POSE f0/f30/f53/f74/f88/f105/f121/f137/f149/f165 | cek horizon, world lantai, footfall, proporsi siluet, grip helm pada pantulan dan hold identitas
- Animatic: f0/f166 | proof/R1-S01-A.mp4 | satu kamera berjalan lalu menoleh; silau mereda dan hold identitas
- Character proof: narator | src/scenes/StoryArt.tsx | f88/f105/f121/f137/f149/f165 | moving | pengemudi anonim beratribut Grab yang sama | tangan memegang helm hanya di refleksi; model badan utuh tetap berpijak di floor plane; batas nyata cermin menutup bagian bawah badan | jaket hijau-hitam bergradasi lembut, logo cermin mengikuti kaca | pandangan turun dan ditahan setelah head turn | rambut pendek dengan kepala tidak tertutup helm, detail wajah anonim.
- Performance beat: reaction | narator | f88/f105/f121/f137/f149/f165 | provisional | memakai seragam kerja menjadi petunjuk identitas yang tidak diterima | menoleh dari arah jalan, kepala settle, mata turun sedikit | tahan ruang untuk perasaan tanpa menambah dialog | eye origin kontinu, satu arah putar, tidak memindah properti | refleksi ialah dramatisasi visual yang user minta, bukan bukti kejadian asli.

### Creative Preflight: S02
- Intent: POV masih di luar ruang berkumpul.
- Alternatif: Jangan pindahkan penonton ke dalam sofa, pertahankan daun pintu kiri.
- Pilihan: F166-225 motor dan helm Grab bertumpu, pandang naik; F226-336 pendekatan fisik ke fasad satu rumah dengan atap, post, lintel, jendela dan pintu ajar. F337-459 aktivitas keluarga terlihat lewat kaca (tamu pink dari belakang, teal profil, istri kerudung ungu ke dalam). Tidak ada tatapan pada POV. F460-469 ibu mertua membuka pintu, F470-528 menghalangi akses dengan stance kontak.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-WORKTABLE | fungsi visual sesuai beat | Tumpuan bersama dalam ruang yang terasa dihuni; bukan benda per adegan yang sama.
- Proof pose: CONTACT f166/f190/f225/f226/f270/f337/f374/f418/f459/f470/f490/f528 | cek tumpuan motor/helm, jendela, cup pada meja, profil ke dalam, dan pintu ajar
- Animatic: f166/f337 | proof/R1-S02-A.mp4 | pendekatan POV dari motor ke rumah, proyeksi dan kontak tetap
- Animatic 2: f337/f529 | proof/R1-S02-B.mp4 | aktivitas di dalam jendela, hanya ibu membuka pintu, stance kontak dan sambungan S03
- Character proof: tamu | src/scenes/StoryArt.tsx | f337/f374/f418/f459 | moving | identitas dan bahan konsisten dengan set relevan | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Character proof 2: istri | src/scenes/StoryArt.tsx | f337/f374/f418/f459/f528 | moving | kerudung ungu mengikuti sisi kanan sofa | badan bawah tersembunyi oleh meja depan yang opak | cahaya jendela menjadi pantul pada dress warna lokal | arah kepala tetap ke dalam percakapan | kerudung menutup rambut dan tengkuk tanpa garis keras
- Performance beat: reaction | tamu | f337/f374/f418/f459 | provisional | POV masih di luar ruang berkumpul. | Tatapan berpindah lebih dulu; kamera tetap di luar, cangkir menetap pada tatakan. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S03
- Intent: Satu arah tangan mengubah rute, bukan seluruh rumah yang bergerak.
- Alternatif: Pan SVG membuat lokasi berenang, gunakan tiga posisi camera.
- Pilihan: F529 pose ibu di ambang sama, gaze/kepala ke kiri lalu gesture rendah. F603-727 cut ke lorong servis dari S01, F727-746 hold pintu.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-SPACE | fungsi visual sesuai beat | Dua pintu harus dapat dibedakan dari denah, cahaya dan material; bukan lewat warna saja.
- Proof pose: POSE f529/f550/f565/f580/f602/f603/f620/f643/f664/f690/f715/f736/f746 | cek sol di ambang, gesture rendah, arah rute dan pintu servis
- Animatic: f529/f747 | proof/R1-S03-A.mp4 | arah kepala lalu telapak, cut ke lorong servis dan hold pintu
- Character proof: mertua | src/scenes/StoryArt.tsx | f529/f550/f565/f580/f602 | moving | ibu mertua dewasa, sanggul, baju zaitun konsisten | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Performance beat: reaction | mertua | f529/f550/f565/f580/f602 | provisional | Satu arah tangan mengubah rute, bukan seluruh rumah yang bergerak. | Jari dari rig lengan membangun eyeline; cut ke world S01, maju pada eye height dan focal tetap. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S04
- Intent: Diusik sebelum sempat jawab, bukan semua orang sudah berjajar.
- Alternatif: Jangan cut close pada F964: gunakan perubahan respons dalam group shot yang sama.
- Pilihan: F747-803 narator menunggu sendiri seated POV. F804-825 tamu muncul dari balik batas kiri, langkah bergantian. F825-849 sadar dan melihat, berhenti F849-875. F876-914 menunggu respons, F915-945 ibu keluar balik jamb tetap, istri jauh dari luar kanan. F945-971 tamu pindah gaze lalu F972-1019 ibu gestur kecil; hold F1020-1050. Kabinet solid toe kick menghalangi kaki secara fisik, tidak ada kaki melayang. F827/F849/F945 contact anchors untuk validasi.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-REACTION | fungsi visual sesuai beat | Gaze dan support anggota tubuh terbaca pada staging nyata, bukan menyalin karakter benchmark.
- Proof pose: POSE f747/f775/f803/f804/f811/f818/f825/f832/f840/f849/f858/f866/f875/f876/f895/f910/f914/f915/f922/f930/f938/f945/f952/f960/f970/f971/f972/f986/f1010/f1019/f1020/f1035/f1050 | cek ruang menunggu, muncul balik jamb, foot support, alih gaze, kutipan dan occlusion solid kabinet
- Animatic: f747/f915 | proof/R1-S04-A.mp4 | POV duduk, tamu masuk dari balik jamb, berhenti dan menunggu respons
- Animatic 2: f915/f1051 | proof/R1-S04-B.mp4 | ibu datang, istri perifer, gaze ahli arah dan hold reaksi; kabinet menumpu
- Character proof: tamu | src/scenes/StoryArt.tsx | f818/f825/f849/f875/f895/f914/f945/f972/f1050 | moving | identitas dan bahan konsisten dengan set relevan | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | bentuk wajah dibedakan tanpa mengklaim foto sumber
- Character proof 2: mertua | src/scenes/StoryArt.tsx | f922/f930/f945/f952/f972/f1019/f1050 | moving | ibu mertua dewasa bersanggul dan baju zaitun | torso tetap tersambung dan teroklusi di sisi belakang counter | cahaya pantul ubin tidak menggelapkan semua bahan jadi hitam | perubahan kepala dimulai setelah frame interupsi tanpa potongan kamera | sanggul konsisten dengan posisi di kusen depan
- Character proof 3: istri | src/scenes/StoryArt.tsx | f938/f945/f972/f1019/f1050 | moving | kerudung ungu yang sama terlihat di belakang kanan | counter tetap menyembunyikan tubuh bawah tanpa perubahan posisi | cahaya lembut pada lengan atas tidak saling menumpuk | tidak melakukan gerakan yang menyimpulkan maksud pribadi | kerudung tetap menutup rambut, telinga, tengkuk dan bahu
- Performance beat: dialogue | tamu | f818/f825/f849/f875/f895/f914/f945/f972/f1050 | provisional | Diusik sebelum sempat jawab, bukan semua orang sudah berjajar. | Pertanyaan, interupsi, hold, lalu cut perhatian ke istri benar-benar berurutan. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S05
- Intent: Tunggu jawaban yang tidak keluar.
- Alternatif: Menatap lama dengan gerak wajah berlebih menyimpulkan motif; gunakan hampir bertemu lalu turun.
- Pilihan: F1051-1136 istri dalam konteks dapur sama, F1137 cut ke reaksi istri saja, F1161-1203 gaze turun dan diam. F1204-1290 helm dan dompet di meja yang sama.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-REACTION | fungsi visual sesuai beat | Carry arah mata dan jeda, kemudian reveal objek yang mengikat perasaan ke pengalaman narator.
- Proof pose: POSE f1051/f1065/f1090/f1127/f1136/f1137/f1147/f1155/f1161/f1180/f1203/f1204/f1247/f1290 | cek cut reaksi istri sendiri, mata turun dan hold, insert helm/dompet menumpu
- Animatic: f1051/f1291 | proof/R1-S05-A.mp4 | konteks dapur, cut F1137 dan hold reaksi, lalu insert helm/dompet
- Character proof: istri | src/scenes/StoryArt.tsx | f1051/f1127/f1136/f1137/f1155/f1161/f1180/f1203 | moving | istri berkerudung ungu yang sama di seluruh scene | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | kerudung menutup rambut, telinga, tengkuk, bahan bergradasi lembut
- Performance beat: reaction | istri | f1051/f1127/f1137/f1155/f1161/f1180/f1203 | provisional | Tunggu jawaban yang tidak keluar. | Perubahan eye-line dulu, tidak membuat istri bertindak menuduh atau setuju. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S06
- Intent: Di rumah sendiri dahulu, lalu menghadapi permintaan maaf.
- Alternatif: Bila istri sudah di depan saat awal, penonton kehilangan perubahan set dan waktu.
- Pilihan: F1291-1358 helm dan kunci rumah. F1359 istri di bukaan pintu, cut ke stance stabil, air mata saat meminta maaf. F1440-1509 mendengar; F1510-1530 hold. F1531-1574 pembuka dan jeda, F1575-1651 aksi mata/postur turun. F1652-1682 helmet hold.
- Perhatian: pakai komposisi portrait; pantau konteks tangan dan subtitle bawah secara terpisah.
- Kritik: bantuan gambar bersifat adaptasi, tidak mengklaim akurasi lokasi, wajah atau perasaan seseorang.
- Benchmark: TK-REACTION | fungsi visual sesuai beat | Hold eye-level serta gerak kecil menunda respons, tidak mengklaim penonton pasti merasa tertentu.
- Proof pose: POSE f1291/f1324/f1358/f1359/f1399/f1422/f1439/f1440/f1450/f1474/f1509/f1510/f1520/f1531/f1560/f1591/f1620/f1651/f1652/f1682 | cek helm, bukaan pintu, stance dan tangis terkendali, jeda, reaksi akhir dan callback helm
- Animatic: f1291/f1510 | proof/R1-S06-A.mp4 | helm hadir sebelum istri; stance dan tangis terukur ketika nyusul, reaksi mendengar
- Animatic 2: f1510/f1683 | proof/R1-S06-B.mp4 | jeda lalu kalimat terakhir, tatapan/postur turun, kembali helm yang sama
- Character proof: istri | src/scenes/StoryArt.tsx | f1399/f1422/f1440/f1474/f1510/f1531/f1591/f1651 | moving | istri berkerudung ungu yang sama di seluruh scene | cek leher, bahu dan occlusion anggota tubuh | corak lokal chromatic dari jendela atau warna pantul | tatapan tidak serempak antar karakter | kerudung menutup rambut, telinga, tengkuk, bahan bergradasi lembut
- Performance beat: reaction | istri | f1399/f1422/f1440/f1474/f1510/f1531/f1591/f1651 | provisional | Di rumah sendiri dahulu, lalu menghadapi permintaan maaf. | Masuk, settle, jeda dan artinya tidak dilebihkan; tanpa lip-sync asli. | reaksi dibiarkan sesuai fakta narasi | POV tidak menambah kamera meluncur atau sudut baru tanpa alasan | tidak menyimpulkan niat karakter

### Creative Preflight: S07
- Intent: martabat dari kalimat terakhir dirangkum oleh judul, bukan drama baru.
- Alternatif: freeze wajah akan mengulang konflik; pilih callback helm anonim dan ambang cahaya.
- Pilihan: F1683-1772 title muncul dari frame akhir S06, helm tetap, teks gading tengah, hold sebelum fade.
- Perhatian: judul krem di tengah, geometri helm dari scene sebelumnya dengan wordmark Grab dari helm pada frame akhir; uji crop tengah 3:4 dan pemisahan dari caption.
- Kritik: tidak ada brand tambahan, lokasi, gestur, atau ucapan tambahan; matikan musik dan subtitle.
- Benchmark: TK-MEMORY | objek awal kembali dengan fungsi emosional baru | bandingkan fungsi callback, bukan layout atau grading
- Proof pose: N/A | cover editorial tanpa karakter; cek grounding helm, frame sambung F1682/1683, judul dan safe crop F1717/f1738/f1772
- Animatic: f1683/f1773 | proof/R1-S07-A.mp4 | hold dan readability judul di frame aktual helm, tanpa latar baru
- Character absent: Hanya helm, kunci dan ambang; tanpa anggota tubuh maupun refleksi orang.
- Performance absent: Tidak ada acting orang atau gerak kamera; perubahan perhatian melalui fade judul.

### Creative Preflight: S08
- Intent: nama kanal hadir tanpa menghapus sisa emosi
- Alternatif: hard cut warna solid menghapus keadaan terakhir; pertahankan plate ambang dari cover
- Pilihan: F1773-1847 logo D2 di latar actual final scene.
- Perhatian: satu fokus utama di area tengah atas, caption terpisah di lantai atau area gelap bawah
- Kritik: tidak mengklaim tempat, wajah, motif atau suara sebagai rekaman asli; audit posisi objek dan jeda
- Benchmark: TK-MEMORY | gambar yang kembali punya fungsi baru pada akhir | bandingkan frame akhir, blur, dim dan wordmark tanpa pan
- Proof pose: POSE f1773/f1790/f1810/f1830/f1847 | cek D2 logo hadir di latar aktual, tidak ada pose karakter
- Animatic: f1773/f1848 | proof/R1-S08-A.mp4 | logo D2 menyambung frame terakhir, blur dan dim hanya latar
- Character absent: Plate ambang dan logo tidak memuat tubuh atau pantulan orang.
- Performance absent: Outro berupa transisi grafis; tidak ada performa tubuh atau VO.


## Rombak penyutradaraan DRAFT

Lokasi dibuat koheren untuk adaptasi, bukan klaim rekonstruksi: teras → ruang duduk dari luar → sudut samping → belakang dengan dapur pada sisi dalam → counter; pulang malam adalah rumah terpisah. Helm yang sama ditopang tangan/permukaan, bukan paket makanan. Seluruh subtitle/narasi, durasi, cover, D2 dan status pending dipertahankan. Daftar di atas adalah rencana proof asli. Review native sebelum ACC.

## Continuity pass: kandidat Connected Story
S01 persis candidate reflected-plant. S02 cut flashback ke pintu depan yang hangat dan acara keluarga; bukan memindahkan kaca. S03 isyarat rig kiri lalu rute servis yang sama, posisi pot/pipa/pintu permanen. S04 cut masuk dapur, awal kosong sebelum ketiga tokoh masuk; counter mengoklusi bagian bawah tubuh. S05 cut statis ke perhatian pada istri dari set/posisi yang sama lalu helm bertumpu di meja. S06 match prop di rumah malam dan istri datang dari kanan, tear terikat pose wajah. S07 menggunakan model helm dan wordmark Grab yang sama dari frame akhir S06; S08 mempertahankan D2 logo. Isi narasi, timing, VO recorded dengan file dan timing dipertahankan, sound aktual dari kandidat, dan status ACC tetap pending.


Rekreasi terisolasi PC kantor dari riwayat arah K2; bukan klaim pemulihan source byte-identical. Native R1 selesai dirender: receipt mencatat 112 frame; animatic proof/R1-... adalah rencana potongan dari MP4 R1 (verifikasi file dan playback masih diperlukan). Tidak ada ACC dibuka.
