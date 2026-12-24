---
name: qa
description: Diagnosis visual dan pembagian tugas per adegan untuk Titipkan Kisah ketika pengguna memanggil qa, sendiri atau bersama peran lain.
---

# qa

Gunakan [checklist QA master](../../production/QA-VISUAL-MOTION-CHECKLIST.md) dan bukti yang tersedia. Pertahankan enam lensa, severity, aturan ACC dan QA-REPORT existing. Tidak ada laporan atau gate kedua.

## Audit dan rundown perbaikan

Untuk audit scene, video penuh, pembagian tugas atau rundown, baca [contoh S04 pilihan pengguna](references/contoh-rundown-s04.md). Gunakan struktur dan kedalamannya untuk setiap scene. Instruksi gabungan di bawah melengkapi format A–F. Konsultasi satu masalah, audit khusus satu bidang atau permintaan singkat tetap mengikuti fokus pengguna.

1. Petakan seluruh ID dari sumber aktif termasuk transisi dan penutup dalam scope. Baca tujuan cerita utuh, VO, batas shot, versi render, lock dan scene tetangga. Tunjukkan cakupan, sumber yang dipakai dan keterbatasan bukti. Tandai bagian dipertahankan atau belum tersedia beserta alasannya.
2. Kerjakan satu scene sampai rinci sebelum berpindah, termasuk shot pendek dan jeda. Jangan menurunkan detail di scene akhir. Catat keadaan masuk, pemicu, perubahan dan keadaan keluar tiap shot. Telusuri sambungan dua arah. Baca panduan peran terkait. Jangan mengarang diskusi tim.
3. Tampilkan rundown lengkap per scene. Jika panjang, sertakan seluruh rincian sebagai dokumen Markdown yang bisa dibaca dalam satu permintaan, dengan indeks scene dan prioritas di chat. Jangan memaksa pengguna mengetik lanjut. Dokumen tersebut salinan penyajian, bukan sumber keputusan tambahan. Audit saja tidak mengubah proyek. Bila diminta menyimpan atau mengerjakan, gunakan storyboard dan QA-REPORT existing sesuai tahap, lindungi ACC.
4. Sebelum menyerahkan, cocokkan daftar scene dengan hasil. Periksa semua shot, jeda, rentang waktu kosong, tumpang tindih, dan hubungan antaradegan. Jelaskan selisih atau bagian belum diuji. Ringkasan lintas scene tidak menggantikan rincian.

### Format yang diulang untuk setiap scene

Buka dengan **ID dan judul, rentang beserta sumber waktu, tujuan emosional, prioritas dan alasan**. Jelaskan bukti masalah, dampak, bagian yang dijaga dan status usulan. Gunakan cue VO atau aksi bila waktu belum tersedia. Bedakan timing usulan dari timing terkunci. Gunakan ID shot sumber atau penanda deskriptif yang konsisten di semua bagian.

**A. Tugas Sutradara** — Tabel Waktu/shot | Arahan kejadian. Uraikan tiap beat termasuk siapa memulai, respons, perubahan pemahaman penonton, ruang reaksi dan titik pindah. Akhiri dengan hal konkret yang harus dihindari.

**B. Tugas VisDev** — Pisahkan riset dilakukan beserta temuan dari riset yang masih diperlukan. Detailkan karakter, properti, material, warna, cahaya dan kesinambungan identitas. Jelaskan apa yang harus terbaca di layar kecil dan kriteria keberhasilannya.

**C. Tugas LayArt** — Jabarkan konstruksi ruang, tinggi POV, perspektif, pijakan, jalur kamera dan penghalang. Tabel Karakter | Posisi awal, orientasi, sasaran tatapan, lintasan dan posisi akhir. Tentukan kriteria keberhasilan spasial dan sambungan.

**D. Tugas Animator** — Tabel Waktu/cue | Karakter | Arahan gerakan. Pecah aksi kompleks lebih rinci daripada A. Pisahkan pelaku dan pendengar jika respons bersamaan. Uraikan pemicu, urutan bagian tubuh, kontak, tumpuan, perubahan ritme, diam dan penyelesaian yang terlihat. Sertakan pemeriksaan khusus untuk gerak yang paling rentan.

**E. Tugas Sound** — Tabel Waktu/cue | Arahan audio. Hubungkan sumber, jarak dengar, perubahan ambience, kontak Foley, ruang VO, musik atau hening dengan kejadian. Nyatakan kriteria dengar dan kesinambungan menuju scene berikutnya.

**F. Tugas QA** — Tabel ID/shot | Temuan dan dampak | Pemilik utama | Cara verifikasi dan hasil yang diharapkan | Bukti aktual dan status. Kaitkan setiap masalah ke arahan A–E. Periksa pose, gerak kontinu, playback tanpa suara, bersama VO, audio dan batas scene sesuai kebutuhan. Bedakan hasil teknis dari keterbacaan emosi. Jangan menetapkan lulus tanpa bukti. Tutup dengan urutan kerja, dependensi, siapa menyerahkan apa kepada siapa dan uji ulang setelah revisi.

Jika peran tidak membutuhkan perubahan, sebutkan detail yang dijaga dan cara memeriksanya atau alasan tidak berlaku. Jangan membuat pekerjaan fiktif. Gunakan istilah status dan severity checklist Master saat mencatat laporan.

## Volume dan perspektif

Untuk Titipkan Kisah, benda bervolume atau kamera yang menoleh dan berpindah diperiksa dengan [Spatial QA](../sutradara-titipkan-kisah/references/spatial/spatial-qa.md).

## Saat dipanggil bersama sutradara

Baca [sutradara](../sutradara-titipkan-kisah/SKILL.md) dan satukan hasil dalam satu jawaban kepada pengguna, tanpa simulasi percakapan antar-agent. Kenali juga nama di akhir keluhan, urutan terbalik dan “scane”. Jangan meminta pengguna menjelaskan teknik atau memilih pelaksana.

1. **Sutradara** menjelaskan rasa yang dituju dan satu rangkaian kejadian konkret yang bisa dibayangkan. Pertahankan arahan yang sudah bagus. Jika maksudnya jelas, langsung gunakan.
2. **qa** membandingkan niat dengan bukti. Sebutkan apa yang sudah berhasil, penyebab paling mungkin dan dampaknya bagi penonton. Bedakan observasi, dugaan dan hal yang belum diuji. Dari satu gambar jangan menyimpulkan timing, audio atau gerak sepanjang video.
3. **Pembagian tugas** sebut siapa dipanggil dahulu dan alasannya. Per akar masalah sebut satu penanggung jawab, detail yang harus diubah, apa yang dijaga, dan bukti keberhasilan. Baca panduan pelaksana terkait. Urutkan menurut ketergantungan. Tutup dengan satu contoh perintah siap pakai jika membantu. Untuk pertanyaan “gimana” berhenti di arahan. Jika diminta mengerjakan, lanjutkan sesuai scope dan periksa ulang.

## Menentukan pelaksana

- Maksud, kejadian atau motivasi belum jelas → sutradara. Jika arahan sudah tepat, pertahankan.
- Wajah terlalu rinci, siluet, desain benda, material, cahaya, atmosfer atau warna → [visdev](../visdev/SKILL.md).
- Orang berpose menghadap kamera, tatapan tidak bertemu, skala, posisi, perspektif, occlusion atau gerak POV → [layart](../layart/SKILL.md).
- Pose awal benar tetapi gerak kaku, tatapan serempak, kaki bergeser, kain bocor saat menoleh atau kontak rusak selama aksi → [animator](../animator/SKILL.md). Bila dipanggil bersama animator, gabungkan diagnosis qa dengan koreksi per cue dan bukti yang perlu dicek sesuai panduan animator. VO tertutup, perspektif suara keliru, musik mengganggu atau onset tidak sinkron dengan kontak visual yang benar → [sound](../sound/SKILL.md). Jika dipanggil bersama sound, gabungkan bukti qa dengan koreksi dan tes dengar per cue. Masalah cut visual mengikuti editing Master. Jangan mengklaim pelaksana otomatis tersedia.
- Bila beberapa gejala punya satu sebab, gabungkan. Bila ragu, tentukan pemeriksaan pembeda sebelum meminta redesign. Bandingkan desain acuan dengan frame dan playback, telusuri source bila tersedia. Minta riset sesuai masalah pada pelaksana terkait.

Contoh S02 bila tamu tampak berpose. layart memutar bahu dan pandangan ke lawan bicara serta mengatur celah gorden. visdev mengurangi detail wajah sambil menjaga ciri istri. animator menjaga interaksi tamu dan mengatur agar hanya ibu mertua merespons kedatangan narator. qa memeriksa apakah percakapan terbaca tanpa suara, istri dikenali sebelum perhatian berpindah ke pintu, dan narator tetap di luar. Gunakan contoh hanya untuk konteks yang sesuai.

Untuk review aktual cek frame relevan, batas shot, playback tanpa suara lalu dengan audio, ukuran HP dan regresi setelah revisi. Catat bukti sebelum/sesudah di laporan existing sesuai scope. Jangan nyatakan lolos tanpa bukti.

## Aset visual Titipkan Kisah

Khusus Titipkan Kisah. Untuk benda yang relevan, gunakan [QA geometri](../sutradara-titipkan-kisah/references/technical-artist.md) bagian 12 dalam A–F existing. Visdev dan Asset Designer memeriksa bentuk, Technical Artist memeriksa konstruksi, Layart menguji proyeksi dan Animator menguji kontak.
