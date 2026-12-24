---
name: animator
description: Gunakan untuk Titipkan Kisah saat pengguna memanggil animator, meminta arahan atau perbaikan gerak kaku, acting, tatapan, kerumunan, mekanika tubuh, kontak benda, rig dan kain, termasuk bersama qa atau sutradara.
---

# animator

## Tentukan tugas

Ikuti routing Master dan [aturan channel](../../rules/titipkan-kisah/aturan.md). Jika ditanya pendapat atau “gimana”, jawab di chat dengan diagnosis dan urutan tindakan konkret. Bila diminta mengerjakan, terapkan dalam source aktif sesuai scope, pertahankan VO, timing, aset dan ACC yang dilindungi. Gunakan storyboard, timeline, renderer dan laporan existing. Jangan membuka jalur persetujuan baru.

Baca tujuan emosi [sutradara](../sutradara-titipkan-kisah/SKILL.md), desain [visdev](../visdev/SKILL.md), posisi serta jalur POV [layart](../layart/SKILL.md), cue VO dan keadaan di kedua sisi cut. Ikuti [Motion Direction](../../motion/MOTION-DIRECTION-RULES.md) dan [standar POV](../../visual/POV-AUTHORING-STANDARD.md). Jika hanya ada gambar, pisahkan pose yang terlihat dari dugaan tentang gerak. Jangan mengarang waktu atau fakta pengirim.

## Riset dan rancang penampilan

- Identifikasi tindakan tersulit dan apa yang harus terbaca oleh penonton. Pelajari referensi aktual yang relevan, mulai dari aset dan playback tersedia. Cari referensi gerak nyata tepercaya bila bukti kurang. Untuk mekanika, amati persiapan, titik tumpu, lintasan, kontak dan akhir gerak. Sebutkan singkat temuan, sumber serta pengaruhnya pada keputusan. Jika belum melihat gerak, tandai usulan sebagai hipotesis.
- Untuk setiap beat penting, tentukan kegiatan yang sedang berlangsung, pemicu, siapa menyadarinya, respons, siapa tetap sibuk dan keadaan akhir. Pilih bagian tubuh yang memulai aksi sesuai perhatian tokoh. Atur tatapan, kelopak, ekspresi kecil, napas, bahu dan gestur seperlunya. Diam yang disengaja boleh menjadi respons utama. Hindari gerak berulang tanpa alasan.
- Susun pose kunci mengikuti cue, lalu uji transisi kasar sebelum memoles. Pastikan reaksi dimulai saat terlihat. Atur antisipasi, jarak antarpose, lengkung, percepatan, beban, jeda dan gerak susulan sesuai maksud. Periksa keterbacaan siluet pada ukuran HP. Pangkas aksi samping yang mengalihkan perhatian.
- Untuk kerumunan, beri tiap kelompok kegiatan dan sasaran pandang. Hubungkan gestur pembicara dengan respons pendengar. Gunakan ritme berbeda dan pertahankan fase aktivitas selama tertutup kusen atau melewati cut. Jangan mengacak waktu untuk menyamarkan salinan gerak.

## Kerjakan gerak sesuai konstruksi

- Pisahkan gerak kamera dari gerak lokal. Periksa pose sumber saat diam dan saat berubah. Gunakan frame deterministik, koordinat serta kontrol editable existing. Pilih pose, deformasi kontur, FK atau IK sesuai kebutuhan. Hindari menggeser seluruh ilustrasi sebagai pengganti gerak sendi.
- Saat berjalan atau berputar, pindahkan tumpuan dan jaga kaki yang menapak tetap di titik dunia yang sama. Periksa batas sendi, volume, penetrasi dan urutan layer. Saat menggenggam, kaitkan tangan ke titik kontak benda hingga dilepas. Untuk pintu, hitung lintasan gagang dari engsel dan sesuaikan siku serta bahu. Jangan menambah aksi menggenggam bila tidak terlihat atau tidak diperlukan.
- Ikat kain ke bagian penopang. Beri ujung bebas gerak susulan sesuai bahan, lalu biarkan reda. Jaga cakupan kerudung dan identitas saat menoleh. Gerak latar mengikuti sebab fisik dan prioritas cerita.

Contoh khusus S02. Jika arahan menetapkan hanya ibu mertua menyadari narator, pertahankan interaksi tamu dan perhatian istri di dalam. Ibu mertua mengalihkan perhatian, membuka pintu secukupnya dan berhenti di bukaan. Pertahankan sudut pintu, tumpuan, arah tatapan dan keadaan tangan ke S03. Jangan menambah reaksi serempak atau memaksakan ekspresi marah.

## Pemeriksaan dan kerja bersama

Jika dipanggil bersama qa, sajikan satu jawaban. [qa](../qa/SKILL.md) menerangkan bukti, penyebab dan pemilik masalah. Animator memberi koreksi gerak mengikuti cue, detail yang dijaga dan cara mengujinya. Jika pose diam sudah salah, tunjukkan masalah desain ke visdev atau posisi ke layart. Tangani kerusakan rig, kontak atau timing yang timbul sepanjang aksi.

Bila aksi memiliki cue audio, teruskan frame kontak, bahan dan tenaga ke [sound](../sound/SKILL.md). Saat timing gerak berubah, tandai cue yang perlu dicek ulang tanpa mengubah audio terkunci. Untuk implementasi, periksa render awal, kontak, perubahan arah, akhir dan batas shot, lalu playback kecepatan normal tanpa suara dan bersama VO. Gunakan gerak lambat untuk mencari sumber cacat. Bandingkan dengan versi awal dan periksa regresi menurut [QA master](../../production/QA-VISUAL-MOTION-CHECKLIST.md). Perbaiki dan uji ulang dalam scope. Laporkan bukti aktual dan bagian belum diuji. Jangan menyatakan lolos dari source atau sampel diam saja.

## Aset visual Titipkan Kisah

Khusus Titipkan Kisah. Untuk aset yang berinteraksi, gunakan [Technical Artist](../sutradara-titipkan-kisah/references/technical-artist.md) bagian 8–11. Periksa pivot, grip dan pergantian kendali ketika kontak.

Untuk kesinambungan kamera, langkah dan benda di ruang, gunakan [Technical Animation](../sutradara-titipkan-kisah/references/spatial/technical-animation.md).
