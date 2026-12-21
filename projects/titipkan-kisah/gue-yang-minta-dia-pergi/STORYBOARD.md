# Storyboard DRAFT

Pesan inti: masih sayang, tapi tidak sanggup menjanjikan kapan. Puncak: ketika ia ditanya apakah ia masih sayang. Akhir: senyum dan rasa sayang masih dapat hadir bersamaan; jangan menyalahkan pasangan atau keluarga.

| Scene | Range global eksklusif | Fokus |
|---|---|---|
| S01 - Orang yang diminta pergi | 0–289 | wajah pasangan dan ruang diam menunjukkan beratnya permintaan |
| S02 - Yang ditanggung | 289–682 | meja keluarga, pembukuan dan perlengkapan sekolah bukan ukuran penghasilan |
| S03 - Harapan menunggu | 682–1091 | menerima kesetiaan pasangan tanpa memaksakan air mata atau visual orang baru |
| S04 - Satu pertanyaan | 1091–1409 | tahan pada reaksi sebelum dan setelah pertanyaan, tanpa efek tambahan |
| S05 - Foto pernikahan | 1409–1560 | foto ilustratif anonim mengubah harapan menjadi kenyataan; tidak mengasumsikan identitas pasangan nikah |
| S06 - Senyum yang tertahan | 1560–1839 | micro-smile tertahan dan tatapan turun, tanpa memberi akhir bahagia |
| S07 - Titipkan Kisah - Logo | 1839–1914 | logo D2 dari akhir pandangan yang sama tanpa zoom |

Risk-first: reaksi S04 pada eye-line tetap, posisi berbeda dari S01; S05 foto anonim tanpa wajah dan shadow kontak di receiver. Uji frame sekitar perubahan pandangan dan masuk/keluar scene, bukan menambah gestur.

Koreksi risk-first: gunakan pose toolkit seated agar bahu-lengan/pergelangan terbaca menyatu dan meja benar-benar menjadi receiver occlusion. S02 cut F526 ke pembukuan (besar medium insert, buka informasi gaji). S03 cut F965 ke sudut lebih dekat pada penolakan, tidak sweep/zoom, ruang dan tokoh tetap. Pastikan sample sebelum/sesudah kedua cut.


## Audit visual kedua (DRAFT)

- ruang-berdua: window key kiri, POV duduk dengan bahu narator di foreground; prop hanter cup dan textile hanya terlihat pada shot yang menampungnya. Actor IDs pasangan/narator dan model V04 tetap stabil.
- meja-tanggungan: label simbolik Ibu / sekolah adik / tabungan nikah, bukan tagihan asli atau angka. Pada F525/526 pindah ke pembukuan lebih dekat.
- F964/965 menolak, F1179/1180 pertanyaan. Tahan mata lalu bahu, ruang dan sumbu tetap; tidak menambah motif, menuduh keluarga atau memaksakan tangis.
- Foto anonim F1409-1559; ruang refleksi mengubah hierarki dan key jendela, bukan menetapkan lokasi kejadian. F1585/1620/1668/1740/1795 memperlihatkan onset/tahan/reda senyum setelah kepastian, lalu pandangan turun tanpa akhir bahagia pasti.
- F1838/1839 dan F1850/1889/1913 proof handoff dan hold brand. Frasa konsep 48/700/52, tanpa perubahan wording, timing, VO atau D2. Temuan perlu bukti native; tidak ada ACC.


### Creative Preflight: S01
- Animatic: f0/f289 | animatics/S01-1-F0-289.mp4 | Periksa arah mata setelah kalimat pembuka, bahu POV yang diam, dan jejak cangkir di meja.
- Intent: Arah tatap sebelum dan setelah permintaan pergi.
- Alternatif: hindari shot frontal generik dan gerak dekoratif; uji hold atau motivated cut sesuai perubahan informasi.
- Pilihan: bandingkan reaksi yang mendahului penjelasan, bukan lintasan kamera.
- Perhatian: bahu foreground menempatkan narator, mata pasangan bergerak ke tepi dekat lalu turun.
- Kritik: Periksa bukti actual pada ukuran HP dan boundary. Ini rencana, bukan klaim PASS visual atau ACC.
- Benchmark: TK-EYELINE | Arah tatap sebelum dan setelah permintaan pergi | bandingkan reaksi yang mendahului penjelasan, bukan lintasan kamera
- Proof pose: GAZE f24/f79/f119/f176/f288 | bahu foreground menempatkan narator, mata pasangan bergerak ke tepi dekat lalu turun
- Character proof: pasangan | src/scenes/StoryArt.tsx | f24/f79/f119/f176/f288 | moving | Wajah built-in young, rambut cokelat sebahu; perbedaan bahu dan kulit tetap. | Duduk tersangga kursi dengan tangan di lap, receiver meja menutup bagian bawah. | Kayu dan kain menerima broad warm key dari jendela kiri, form shadow bukan hitam. | Arah mata berubah setelah permintaan pergi, tahan bahu, kemudian kembali tatap. | Layer rambut utama dan belakang saling menyambung, bukan ditempel pada bahu.
- Character proof 2: narator | src/scenes/StoryArt.tsx | f24/f79/f119/f176 | still | Tokoh narator memakai outline bahu teal dan rambut lebih pendek. | Tepi tubuh keluar frame, duduk tetap di depan meja tanpa aksi baru. | Kain teal punya warm bounce sesuai pihak yang membelakangi jendela. | Bahu diam memberi kesempatan pasangan bereaksi, tanpa mengarang gesture. | Hanya massa rambut belakang yang terlihat; wajah sengaja di luar sumbu.
- Performance beat: reaction | pasangan | f24/f79/f119/f176/f288 | provisional | Penonton mendengar permintaan tanpa menyimpulkan pasangan diusir. | Arah mata berubah setelah permintaan pergi, tahan bahu, kemudian kembali tatap. | Tahan wajah pasangan sesudah kalimat pertama sebelum pindah konteks. | Bahu belakang narator di foreground kanan menjaga sumbu mata duduk. | Tidak mengarang dialog pasangan saat pembukaan; ucapan milik narator.

### Creative Preflight: S02
- Animatic: f289/f526 | animatics/S02-1-F289-526.mp4 | Periksa susunan notebook dan bukti urusan sekolah, bayangan kertas dan hierarki sebelum cut.
- Animatic 2: f526/f682 | animatics/S02-2-F526-682.mp4 | Periksa cut yang mendekatkan topik tabungan, posisi lembar sekolah dan alas yang tetap bertumpu.
- Intent: Kehidupan dan tanggung jawab terbaca dari meja.
- Alternatif: hindari shot frontal generik dan gerak dekoratif; uji hold atau motivated cut sesuai perubahan informasi.
- Pilihan: bandingkan notebook, bahan dan label simbolik, jangan menebak biaya asli.
- Perhatian: label Ibu, sekolah adik, tabungan terbaca; receiver contact dan perspektif tetap.
- Kritik: Periksa bukti actual pada ukuran HP dan boundary. Ini rencana, bukan klaim PASS visual atau ACC.
- Benchmark: TK-WORKTABLE | Kehidupan dan tanggung jawab terbaca dari meja | bandingkan notebook, bahan dan label simbolik, jangan menebak biaya asli
- Proof pose: CUT f427/f525/f526/f610/f681 | label Ibu, sekolah adik, tabungan terbaca; receiver contact dan perspektif tetap
- Character absent: Frame F427/F525/F526 hanya memperlihatkan meja dan label tanggungan, tanpa anggota tubuh.
- Performance absent: Tidak ada aktor bermain pada frame insert; yang berubah hanya perhatian penonton pada benda.

### Creative Preflight: S03
- Animatic: f682/f965 | animatics/S03-1-F682-965.mp4 | Periksa lift tatapan saat masih mau menunggu serta sumbu dan jejak ruang yang tetap.
- Animatic 2: f965/f1091 | animatics/S03-2-F965-1091.mp4 | Periksa arah mata turun dan bahu tertahan setelah cut penolakan, tanpa pan bergoyang.
- Intent: Membedakan menunggu dan menolak melalui tatapan.
- Alternatif: hindari shot frontal generik dan gerak dekoratif; uji hold atau motivated cut sesuai perubahan informasi.
- Pilihan: bandingkan perubahan mata lalu bahu tanpa paksaan air mata.
- Perhatian: dari menunggu ke menolak dengan sumbu dan identitas tetap.
- Kritik: Periksa bukti actual pada ukuran HP dan boundary. Ini rencana, bukan klaim PASS visual atau ACC.
- Benchmark: TK-PERFORMANCE-REACTION | Membedakan menunggu dan menolak melalui tatapan | bandingkan perubahan mata lalu bahu tanpa paksaan air mata
- Proof pose: GAZE f704/f792/f964/f965/f1015/f1090 | dari menunggu ke menolak dengan sumbu dan identitas tetap
- Character proof: pasangan | src/scenes/StoryArt.tsx | f704/f792/f964/f965/f1015/f1090 | moving | Gunakan shape muda berbaju rose yang sama dengan pembuka, tanpa bentuk rupa orang asli. | Ujung sleeve masuk ke pergelangan dan pose lap didukung kursi, bukan tangan melayang. | Key jendela memisah rambut gelap dari dinding hangat dan kain terlipat lembut. | Dari tatapan stabil saat menunggu ke mata turun dan bahu mundur pada penolakan. | Siluet rambut sebahu mengikuti kepala menunduk dengan massa belakang terhubung.
- Performance beat: reaction | pasangan | f704/f792/f964/f965/f1015/f1090 | provisional | Menunggu sukarela dan penolakan terbaca tanpa harus menunjukkan laki-laki lain. | Dari tatapan stabil saat menunggu ke mata turun dan bahu mundur pada penolakan. | Tahan mata yang turun setelah cut berpindah ke reaksi yang lebih dekat. | Kamera tetap di sumbu duduk; cut hanya saat subteks penolakan muncul. | Tangis disebut narator saja, jangan menambah air mata yang tidak perlu.

### Creative Preflight: S04
- Animatic: f1091/f1210 | animatics/S04-1-F1091-1210.mp4 | Periksa perpindahan OTS ke close-up tepat pada pertanyaan, sumbu tatapan dan skala reaksi.
- Animatic 2: f1210/f1409 | animatics/S04-2-F1210-1409.mp4 | Periksa respons kecil saat narator menjawab dan hold tanpa kata sebelum foto.
- Intent: Pertanyaan mengubah fokus dari ruang bersama ke pendengar.
- Alternatif: hindari shot frontal generik dan gerak dekoratif; uji hold atau motivated cut sesuai perubahan informasi.
- Pilihan: bandingkan sebelum, saat dan setelah pertanyaan tanpa dolly atau zoom.
- Perhatian: periksa arah mata, bend kelopak dan bahu ketika pertanyaan serta jawaban muncul.
- Kritik: Periksa bukti actual pada ukuran HP dan boundary. Ini rencana, bukan klaim PASS visual atau ACC.
- Benchmark: TK-DIALOGUE | Pertanyaan mengubah fokus dari ruang bersama ke pendengar | bandingkan sebelum, saat dan setelah pertanyaan tanpa dolly atau zoom
- Proof pose: CUT f1108/f1148/f1179/f1180/f1221/f1260/f1310/f1408 | periksa arah mata, bend kelopak dan bahu ketika pertanyaan serta jawaban muncul
- Character proof: pasangan | src/scenes/StoryArt.tsx | f1108/f1148/f1179/f1180/f1221/f1260/f1310/f1408 | moving | Parameter wajah dan pakaian sama, framing lebih rapat tidak mengganti identitas. | Support tetap duduk; tangan berada di lap dan tertutup tepi frame ketika close. | Highlight kiri pada mata, kulit dan rambut konsisten dengan prop sekeliling. | Mata menahan pertanyaan, badan berhenti sepersekian saat jawaban, kemudian bahu reda. | Rambut sebahu menjaga kontur di leher saat bahu reaksi, tanpa outline hitam.
- Character proof 2: narator | src/scenes/StoryArt.tsx | f1108/f1148/f1179 | still | Tokoh narator memakai outline bahu teal dan rambut lebih pendek. | Tepi tubuh keluar frame, duduk tetap di depan meja tanpa aksi baru. | Kain teal punya warm bounce sesuai pihak yang membelakangi jendela. | Bahu diam memberi kesempatan pasangan bereaksi, tanpa mengarang gesture. | Hanya massa rambut belakang yang terlihat; wajah sengaja di luar sumbu.
- Performance beat: reaction | pasangan | f1108/f1148/f1179/f1180/f1221/f1260/f1310/f1408 | provisional | Pertanyaan muncul setelah dia diminta menerima orang lain; tidak memperjelas niat orang tua. | Mata menahan pertanyaan, badan berhenti sepersekian saat jawaban, kemudian bahu reda. | Pilih napas pendek dan gaze hold, bukan senyum tiba-tiba atau lip sync palsu. | Cut over-shoulder ke tight reaction dalam satu sumbu, bukan bergerak mendekati muka. | Kemarahannya disebut sumber, tapi motif lamaran orang tua tidak disimpulkan.

### Creative Preflight: S05
- Animatic: f1409/f1560 | animatics/S05-1-F1409-1560.mp4 | Periksa fokus pada cetakan anonim, permukaan kertas dan penerima bayangan pada meja.
- Intent: Foto menjadi bukti visual sebelum reaksi.
- Alternatif: hindari shot frontal generik dan gerak dekoratif; uji hold atau motivated cut sesuai perubahan informasi.
- Pilihan: bandingkan bentuk, kontak dan informasi berikut hierarki, bukan orang nyata.
- Perhatian: foto ilustratif anonim dan decenter, tidak mengasumsikan siapa pasangan.
- Kritik: Periksa bukti actual pada ukuran HP dan boundary. Ini rencana, bukan klaim PASS visual atau ACC.
- Benchmark: TK-INSERT | Foto menjadi bukti visual sebelum reaksi | bandingkan bentuk, kontak dan informasi berikut hierarki, bukan orang nyata
- Proof pose: POSE f1428/f1460/f1495/f1559 | foto ilustratif anonim dan decenter, tidak mengasumsikan siapa pasangan
- Character absent: Frame F1428/F1495/F1559 hanya insert foto ilustratif tanpa wajah nyata atau aktor bergerak.
- Performance absent: Tidak ada aktor bermain pada frame insert; yang berubah hanya perhatian penonton pada benda.

### Creative Preflight: S06
- Animatic: f1560/f1839 | animatics/S06-1-F1560-1839.mp4 | Periksa foto yang sama tetap bertumpu, mata dari foto ke reaksi dan senyum satu sisi yang mereda.
- Intent: Senyum muncul lalu mereda sebelum pengakuan akhir.
- Alternatif: hindari shot frontal generik dan gerak dekoratif; uji hold atau motivated cut sesuai perubahan informasi.
- Pilihan: bandingkan kelopak dan sudut bibir pada ruang yang jauh lebih tenang.
- Perhatian: mata, napas dan postur bertahap; foto tetap bertumpu.
- Kritik: Periksa bukti actual pada ukuran HP dan boundary. Ini rencana, bukan klaim PASS visual atau ACC.
- Benchmark: TK-SUBTEXT | Senyum muncul lalu mereda sebelum pengakuan akhir | bandingkan kelopak dan sudut bibir pada ruang yang jauh lebih tenang
- Proof pose: GAZE f1585/f1620/f1668/f1740/f1795/f1838 | mata, napas dan postur bertahap; foto tetap bertumpu
- Character proof: narator | src/scenes/StoryArt.tsx | f1585/f1620/f1668/f1740/f1795/f1838 | moving | Narator short-hair berwarna teal, proporsi wajah dan bahu sejalan dengan silhouette pembuka. | Duduk tetap pada kursi, tangan tidak meraih; foto bertumpu dan seluruh prop diam. | World key jendela malam memberi cool fill dan bounce ringan dari kain/meja. | Senyum tumbuh pelan dari tatapan foto lalu sudut bibir turun ketika rasa sayang diucapkan. | Rambut pendek memakai massa depan/belakang terang dingin dan tidak mengubah bentuk kepala.
- Performance beat: reaction | narator | f1585/f1620/f1668/f1740/f1795/f1838 | provisional | Kepastian untuk dia bisa membuat lega tanpa menghapus kehilangan narator. | Senyum tumbuh pelan dari tatapan foto lalu sudut bibir turun ketika rasa sayang diucapkan. | Sesudah puncak senyum, tahan kepala yang kembali turun dan napas lebih kecil. | Off-axis reaction termotivasi untuk satu senyum yang memang dialami narator. | Tidak mengatakan narator memulai hubungan baru atau mengetahui perasaan mantan.

### Creative Preflight: S07
- Animatic: f1839/f1929 | animatics/S07-1-F1839-1929.mp4 | Periksa foto diam, judul dua baris muncul dan hold sebelum menghilang.
- Intent: Pergi bukan berarti berhenti sayang; gunakan foto sebagai pengingat yang tidak menjelaskan siapa pasangannya.
- Alternatif: Jangan tambah adegan, casting baru, slogan, pan atau zoom; pilih satu artefak yang sudah muncul.
- Pilihan: Foto anonim stabil, broad warm key berangsur masuk; dua baris judul terbaca sebelum memudar, bukan fade gelap seluruh frame.
- Perhatian: Baca dua baris cover di crop pusat 3:4 dan layar vertikal; prioritas setelah foto; tanpa VO, musik dan caption.
- Kritik: Bandingkan F1838/1839, tahan F1885, dan periksa F1928/1929 agar cover dan logo memakai foto sama.
- Benchmark: TK-INSERT | artefak mengikat makna tanpa dialog baru | cek visual foto tunggal sebagai callback, headline tidak menutupi foto atau zona periferal
- Proof pose: POSE f1839/f1866/f1885/f1911/f1928 | cek reveal, dua baris, full hold dan foto diam sebelum logo
- Character absent: F1839–1928 hanya foto kecil dengan figur tanpa identitas; tidak ada tokoh yang bermain di scene.
- Performance absent: Adegan silent tanpa performance; pembacaan judul dan foto yang stabil menjadi arah fokus.

### Creative Preflight: S08
- Animatic: f1929/f2004 | animatics/S08-1-F1929-2004.mp4 | Periksa defocus yang menyambung dengan cover, wordmark D2 dan hold tanpa zoom-out.
- Intent: Ambil alih atensi ke logo yang sama setelah judul benar-benar hilang.
- Alternatif: Jangan potong balik ke narator atau tambahkan fade flash; pertahankan foto settle sebelum defocus.
- Pilihan: Warisi artwork foto settle tanpa judul sebagai frame pertama; pertahankan komponen dan WAV D2.
- Perhatian: F1928/F1929 tanpa perubahan komposisi; logo masuk lokal pada pola lama dan kata-kata brand terbaca.
- Kritik: Bukti still dan parity full/segment diperlukan, bukan klaim render atau ACC.
- Benchmark: TK-TRANSITION | pindah fokus tanpa flash atau perubahan skala | bandingkan hold foto dan onset defocus, bukan bentuk promo
- Proof pose: CUT f1929/f1940/f1979/f2003 | periksa first frame, transisi defocus, hold wordmark dan timing D2
- Character absent: Foto kecil yang sudah settle menjadi latar; tidak ada tokoh hidup atau momen akting di F1929–2003.
- Performance absent: Logo D2 meneruskan foto tetap tanpa membangun akting atau menambahkan teks cerita.

## Connected Story pass — 21 Desember 2026
S01/S03/S04 memakai satu layout fisik yang sama. S01 reaksi pembuka, S03 kenangan dan F965 cut penolakan, S04 pertanyaan F1180 menjadi editorial crop statis, bukan perubahan posisi tokoh, meja dan prop. Lipatan kain, cup dan jejak permukaan selalu berada di world yang sama. Meja menutup lap/ujung tangan yang tidak diperlukan. S02 dua framing melalui satu parent transform yang mempertahankan posisi buku, amplop, label simbolik, tas, cup dan pen. S05 foto anonim satu aset SVG, S06 pose narator di ruang malam dengan cetakan yang sama di meja, S07–S08 memakai cetakan sama di plate cover dan brand. D2, subtitle/narasi, durasi serta ACC dipertahankan. Periksa proof native F79/131/288, 289/525/526/681, 682/964/965/1090/1091/1179/1180/1408, 1409/1559/1560/1665/1730/1838/1839/1885/1928/1929/2003. Belum native-rendered pada kandidat sampai root melakukan QA.
