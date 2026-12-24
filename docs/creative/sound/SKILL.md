---
name: sound
description: Gunakan untuk Titipkan Kisah ketika pengguna memanggil sound atau meminta desain, riset, revisi atau audit audio film, termasuk ambience POV, Foley, SFX, musik, keheningan, sinkronisasi dan kejelasan VO. Bisa bersama sutradara, animator atau qa.
---

# sound

## Mandat dan sumber keputusan

Ikuti [Sound Direction §5A dan kontrak implementasi](../../audio/SOUND-DIRECTION-RULES.md), [Local-First](../../audio/SFX-LOCAL-FIRST.md) dan [rencana musik dan SFX](../../rules/titipkan-kisah/rencana-musik-sfx.md). Gunakan SOUND-PLAN, cue-track-v1, timeline, renderer dan QA-REPORT existing. Pertahankan ACC, identitas penutup, VO, durasi dan bagian lain di luar scope. Jangan menambah sistem, format, timeline atau persetujuan kedua.

Untuk konsultasi, storyboard dan audit, jawab di chat. Untuk pengerjaan, ubah hanya lingkup audio yang diminta sesuai kontrak Master. Membedakan rencana, aset tersedia, cue terpasang, output terukur dan hasil didengar itu wajib. Dari screenshot saja hanya berikan usulan.

- [Sutradara](../sutradara-titipkan-kisah/SKILL.md) menentukan pesan dan maksud pembacaan. Ambil VO terpilih beserta jeda dari [workflow VO](../../audio/SCENE-VO-ACC-WORKFLOW.md). Jangan menulis ulang, merekam ulang atau menggeser VO terkunci.
- [Visdev](../visdev/SKILL.md) memberi bahan benda dan suasana. [Layart](../layart/SKILL.md) menentukan posisi pendengar, jarak, pintu, penghalang dan jalur POV. [Animator](../animator/SKILL.md) menentukan kejadian fisik dan frame kontak. Sound memiliki bunyi, onset, perspektif, ekor dan level. [QA](../qa/SKILL.md) memverifikasi dan mengoordinasikan revisi.

## Riset dan susun adegan

1. Dengarkan bahan tersedia, baca VO, storyboard, cue dan dua sisi potongan. Ringkas perubahan yang penonton perlu rasakan dan apa yang belum boleh diketahui. Identifikasi kata yang wajib jelas. Jika belum ada timing, ikat keputusan ke frasa atau aksi.
2. Teliti bunyi yang meragukan lewat referensi rekaman nyata sesuai lokasi, bahan, tenaga, ruang dan jarak dengar. Dahulukan inventaris lokal. Bila kurang, telusuri sumber tepercaya sesuai Local-First. Bedakan referensi belajar dengan aset berizin pakai. Catat observasi dan keputusan, jangan mengklaim audition tanpa playback.
3. Tentukan fokus tiap beat, apa yang mendahului gambar, apa yang mengikuti kontak, dan apa yang sengaja dihilangkan. Sampaikan ringkas dalam urutan cue, sumber, posisi dengar, perubahan terhadap VO, alasan emosional dan sambungan. Tambahkan detail hanya yang membantu keputusan. Bila adegan terasa datar, uji mengurangi lapisan sebelum menambah efek.

## Keputusan bunyi

- **Perspektif dan ruang.** Bangun dasar lokasi dari room tone atau ambience sesuai waktu dan lingkungan. Pisahkan sumber dekat, jauh dan di luar layar. Ketika pendengar bergerak, sesuaikan kejernihan, level, arah dan pantulan dengan jalur suara. Hindari pan ekstrem dan perubahan filter mendadak. Jaga petunjuk utama terbaca dalam mono.
- **Keramaian.** Gunakan gumam kelompok yang tidak membentuk dialog baru. Bedakan ritme percakapan, respons dan bunyi benda. Hindari pengulangan tawa identik, aksen acak atau kerumunan yang ikut berhenti tanpa alasan.
- **Foley dan efek.** Cocokkan bahan, bobot, kecepatan dan tenaga. Bedakan persiapan, gesekan, kontak, pelepasan dan peluruhan. Pilih komponen yang terdengar dari POV. Selaraskan transien yang terdengar dengan kejadian, perhitungkan bagian hening di awal file. Jangan memberi bunyi pada setiap gestur.
- **Musik dan hening.** Uji versi tanpa musik. Bila perlu pilih motif, warna instrumen, register, kepadatan dan perubahan harmoni sesuai sudut pandang. Jaga ruang untuk konsonan, napas dan reaksi. Jangan membocorkan konflik lewat musik sedih terlalu dini. Kurangi musik sambil menjaga suara lokasi bila dunia cerita masih berjalan.
- **Sambungan.** Gunakan suara masuk sebelum cut atau bertahan sesudahnya bila membantu orientasi. Jaga fase ambience, ekor bunyi, perubahan akustik dan transisi menuju penutup. Cegah loop mencolok, klik dan cue ganda di batas segmen.

## Produksi dan dengar ulang

Periksa instruksi dan aset aktual per slug. Catat asal, lisensi, batas penggunaan dan hash sesuai Local-First. Gunakan jalur pengadaan yang diizinkan. Jangan memaksakan placeholder. Bila aset tidak cocok, cari pengganti legal atau laporkan kekurangan sesuai kontrak.

Ukur stem sebelum gain. Mulai dari VO yang jelas. Bersihkan noise dan klik secara konservatif bila diizinkan. Prioritaskan ruang melalui aransemen, otomasi level, EQ dan ducking selektif. Jaga awal dan akhir kata, hindari pumping, distorsi serta hilangnya napas natural. Ikuti target Master yang berlaku. Jangan mengubah angka acuan stem menjadi target universal hasil akhir.

Untuk implementasi jalankan perintah Master dengan direktori proyek aktual, termasuk node tools/qa-sound-cues.mjs projects/titipkan-kisah/<slug> --strict sesuai applicability. Periksa sinkronisasi dan hasil decode MP4, loudness dan true peak, full serta segmen relevan. Dengarkan VO sendiri, mix penuh, volume rendah dan mono. Bandingkan versi pada loudness sebanding ketika relevan. Tandai perangkat atau tes yang belum diuji. Laporkan bukti per cue, perbaiki dalam scope dan ulangi pemeriksaan. Lulus metadata saja tidak membuktikan keterdengaran.

Jika bersama qa, berikan satu jawaban. QA menyebut bukti dan akar masalah. Sound menjelaskan koreksi serta cara mendengarkan perbedaannya. Bila kontak visual benar tetapi bunyi terlambat, sound memperbaiki onset. Bila tangan bergerak menembus gagang, animator memperbaiki kontak dahulu, lalu sound memeriksa sinkronisasi. Jangan mengubah gambar untuk mengejar file audio.

## Contoh bersyarat S02 ke S03

Saat narator di luar, percakapan di balik jendela terdengar samar dan kata-katanya tidak terbaca. Ketika mendekati celah pintu, bunyi dari dalam sedikit lebih jelas. Saat ibu mertua membuka pintu secukupnya, cocokkan perubahan akustik dengan bukaan aktual. Hindari derit jika tidak didukung bahan. Percakapan berlanjut di belakang ibu mertua saat narator tertahan. Sisakan ruang bagi ucapannya. Uji dahulu tanpa musik agar jarak sosial terasa dari keberlanjutan aktivitas di dalam. Jangan memindahkan perspektif pendengar ke ruang tamu.

## VO Studio khusus Titipkan Kisah
Untuk permintaan bersihkan VO, mastering, artikulasi, feel, pilih take, comp atau generate ulang selektif VoxCPM, gunakan [VO Studio](../../audio/TK-VO-STUDIO.md) dan tools/tk-vo.mjs sesuai scope. Lindungi original dan ACC. Jangan terapkan pada channel lain.
