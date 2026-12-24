# VO Studio · Titipkan Kisah
Sound menjalankan langkah ini sendiri untuk VO terisolasi. Ikuti WORKFLOW-VO-UNIVERSAL dan SOUND-DIRECTION-RULES. Simpan job JSON UTF-8 di scratch lokal di luar produksi, jangan di vo-inbox atau public. Path relatif terhadap job. Satu job untuk take dengan teks sama. Dari root Master jalankan `node tools/tk-vo.mjs "path/job.json"`. Output folder unik di sebelah job. Jangan kirim suara ke layanan luar.

```json
{
  "channel":"titipkan-kisah",
  "takes":[{"file":"A.wav","transcribe":true},{"file":"B.wav","transcribe":true}],
  "text":"Aku masih ingat hari itu.",
  "noise":"light",
  "deess":false,
  "presets":["natural","warm"]
}
```

1. Dengarkan sumber dulu. Bandingkan desis saat jeda dengan napas dan artefak sintetis. Default noise off, light untuk desis stabil, deep hanya jika CLI deep-filter tersedia dan mendukung kompensasi delay. Jika gagal, laporkan dan coba light pada salinan. Jangan menumpuk denoiser. Untuk suara bersih tetap sertakan opsi tanpa reduksi.
2. Pilih natural untuk netral, warm untuk narator, intimate untuk keraguan atau bisikan, cinematic untuk monolog, dialogue untuk konsonan. Deess hanya jika S menusuk. EQ, kompresi, gain dan limiter untuk kandidat WAV 24 bit 48 kHz. Target stem sekitar −17 LUFS jika aman, cek true peak dan delta. Reference hanya gain. Samakan persepsi volume saat mendengar dengan menurunkan yang lebih keras. Jangan paksa loudness untuk potongan pendek. Periksa awal, akhir dan sync, desis, suara berair, pumping dan napas. Jika memburuk pilih original. Mix final mengikuti aturan Master terpisah.
3. Gunakan teks ucapan persis tanpa petunjuk panggung. Pakai "asr":"path/caption-asr.json" jika ada pasangan hash sesuai atau transcribe true untuk Whisper Master yang siap. Tanpa ASR hilangkan kedua opsi dan cek manual. Periksa VO-QUALITY-REPORT.md dan review.json. Dengarkan ±2 detik tiap selisih. Bedakan ejaan, nama, angka dan salah ASR dari kata hilang, tertukar atau tidak jelas. Jangan mengubah naskah ACC.
4. Sound dan perspektif Sutradara meninjau per kalimat sesuai tujuan scene. Catat waktu, kata fokus, jeda, ritme, emosi yang diinginkan vs terdengar, konsistensi identitas, napas dan transisi. Pertahankan suara bergetar yang disengaja. Tanpa audio terdengar tandai belum dinilai.
5. Urutan ASR hanya untuk antrean dengar. Pilih take yang benar dan paling meyakinkan setelah mendengarkan secara utuh. Jika perlu tambahkan "comp":[[1,0,2.4],[2,2.5,4.8]] di job dengan batas aktual dalam detik pada jeda alami. Nomor mulai 1. Comp mono memakai fade tepi 5 ms. Cek ulang klik, level, kontinuitas, kata terpotong, timing, ASR dan lip sync pada hasil. Jika lolos, salin pilihan ke VO-RECOMMENDED.wav di scratch dan tambahkan alasan serta batas uji ke laporan. Jangan otomatis menerapkan kandidat.
6. Bila semua take gagal, buat REGENERATE.md di folder hasil hanya untuk rentang gagal terkonfirmasi. Sertakan scene, timecode, kutipan ACC persis, konteks kiri/kanan terpisah, diagnosis, target tekanan dan jeda, referensi suara dan control instruction pilihan pengguna, parameter/seed bila diketahui. Gunakan Generation Guide VoxCPM2 Master. Jika generator tersedia dan pembuatan diminta, buat hanya kalimat tersebut lalu bandingkan dan comp ulang di scratch. Jika tidak tersedia berikan paket siap tempel. Jangan mengklaim sudah generate atau membuka ACC.
