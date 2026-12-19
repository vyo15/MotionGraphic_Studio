# Rencana Musik dan SFX · Titipkan Kisah

Isi arah suara saat storyboard, kemudian lengkapi `production/SOUND-PLAN.md` dan QA-REPORT yang sudah ada. Ikuti Sound Direction §5A dan SFX Local-First. Jangan mengganti cue, rekaman, lisensi, mix atau keputusan ACC lewat template. Waktu mengikuti beat aktual. Semua angka contoh di sini adalah hipotesis uji.

## Rancangan per beat

Contoh di bawah untuk cerita reflektif. Sesuaikan dengan peristiwa. Cerita bahagia boleh memakai perubahan yang berbeda.

| Beat · timecode/frame | VO dan ruang dengar | Musik | Ambience, SFX dan sambungan |
|---|---|---|---|
| Pembuka · … | Kalimat pertama utuh | Masuk tipis setelah kata pertama atau mulai tanpa musik | Pilih satu bunyi yang menjelaskan lokasi … |
| Latar · … | Sisakan napas setelah detail penting | Motif sederhana, turunkan di bawah ucapan | Foley sesuai kontak objek. Omit bila mengganggu … |
| Menjelang puncak · … | Apa yang sedang ditunggu? | Uji turun hingga musik berhenti sebelum kalimat penting | Sisakan room tone. Hindari efek yang membocorkan respons … |
| Puncak dan reaksi · … | Jaga awal kata, akhir suku kata dan ruang sesudahnya | Tahan masuknya kembali motif sampai reaksi terbaca | Jeda VO bisa berisi napas. Hindari menimpa dengan impact … |
| Penutup · … | Refleksi lalu sapaan jika sesuai naskah | Masuk kembali perlahan sesudah reaksi, reda saat sapaan | Dengarkan transisi dari cerita ke identitas … |
| Identitas · … | Tanpa VO dan subtitle | Akhiri ekor dengan halus. Jika D2 aktif, selesaikan bed sebelum cue D2 | Jaga satu cue D2 dan tail utuh bila tersedia. Periksa akhir sampai frame terakhir … |

Untuk setiap cue catat objek, aksi dan fase, frame masuk/impact/akhir, aset lokal dan hak pakai, gain, alasan pemilihan atau omit. Pakai sumber suara aktual saat build. Musik dan ambience terpisah dari cue agar ducking dapat diuji. Pertahankan satu sumber timing untuk full dan segmen.

## Peta jeda

Untuk cerita sekitar satu menit, coba **3–4 jeda yang disengaja** bila ada ruang. Tiga adalah titik eksplorasi, bukan kuota. Catat jeda yang benar-benar membantu. Jangan memperpanjang rekaman, membuang napas atau menambah hening untuk mengejar angka.

| Fungsi | Mulai–akhir aktual | Durasi | Apa yang berhenti? | Apa yang tetap terdengar? |
|---|---|---|---|---|
| Setelah detail pertama | …–… | … ms | … | … |
| Menunggu respons | …–… | … ms | … | … |
| Menyerap kalimat puncak | …–… | … ms | … | … |
| Sebelum refleksi jika perlu | …–… | … ms | … | … |

Bedakan jeda ucapan, musik berhenti dan hening seluruh mix. Ukur batas di waveform atau stem, lalu dengarkan kedua tepinya pada 1×. Tandai tujuan tiap jeda. Gabungkan interval bertumpuk agar satu momen tidak terhitung dua kali. Diam tak terencana pada akhir file, dropout dan potongan kata adalah temuan tersendiri.

## QA audio terukur

1. **Identitas.** Catat nama dan hash MP4, rentang waktu, versi mix, track, alat, tanggal dan kondisi pemutaran. Utamakan file ekspor lengkap. Labeli cuplikan agar tidak dibandingkan langsung dengan video penuh.
2. **Level.** Gunakan hasil `tools/qa-render.mjs` pada `report.json` melalui QA Master. Catat `loudness.I` (LUFS), `loudness.LRA` (LU), `loudness.TP` (true peak, dBTP). Gunakan gate Social aktual. Nilai hilang atau filter tidak tersedia berarti BELUM DIUJI. Jangan mengganti nilai hilang dengan nol.
3. **Dinamika.** Uji **LRA > 6 LU** sebagai hipotesis kreatif untuk cerita yang memerlukan kontras. Nilai lebih rendah mengundang pemeriksaan perubahan antarbeat. Nilai lebih tinggi juga perlu dicek agar dialog tidak tenggelam. LRA seluruh mix tidak membuktikan musik datar, emosi, jumlah jeda atau ducking. Sampel pendek bisa kurang mewakili cerita. Jangan meregangkan dinamika untuk mengejar angka.
4. **Ducking.** Pilih jendela VO aktif dan periksa gain musik saat masuk, selama ucapan, dan sesudahnya. Jika memungkinkan bandingkan stem musik sebelum dan sesudah ducking pada interval identik, tanpa mengubah aransemen, gain lain atau normalisasi. Catat RMS dBFS dengan jendela dan kanal sama. Delta = sesudah − sebelum dalam dB. Contoh simulasi −26 menjadi −31 dBFS menghasilkan −5 dB. Bed yang memang berhenti dicatat sebagai mute. Jika hanya ada mix stereo, tandai besaran ducking BELUM TERVERIFIKASI. Jangan mengurangkan loudness dua bagian mix untuk menebak level musik.
5. **Listening.** Bandingkan A/B pada level dengar sebanding. Dengarkan dry VO, lalu mix 1× di headphone dan speaker HP, cek mono serta volume rendah. Periksa kejelasan kata, pumping, klik, napas, continuity, ruang reaksi dan tail hingga akhir. Tanpa akses dengar catat BELUM DIUJI. Waveform tidak membuktikan listening atau ACC.

| Bukti QA | Kandidat A | Kandidat B | Keputusan dan alasan |
|---|---|---|---|
| File, hash, cakupan | … | … | … |
| I / LRA / TP | … | … | … |
| Jeda bermakna dan timecode | … | … | … |
| Ducking, jendela, sumber dan delta | … | … | … |
| Ujung dialog, akhir musik dan frame terakhir | … | … | … |
| Listening dan keterbatasan | … | … | … |

Bekukan VO dan visual ketika membandingkan perubahan musik. Ubah satu variabel per percobaan. Bila dua putaran tidak memperbaiki temuan yang sama, ikuti Anti-loop QA. Pertahankan kandidat terbaik yang terverifikasi. Review cue native dan ACC pengguna tetap terpisah.
