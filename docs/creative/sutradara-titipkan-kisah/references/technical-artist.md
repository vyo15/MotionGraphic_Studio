# Technical Artist · Titipkan Kisah

Terjemahkan keputusan [Asset Designer](asset-designer.md) ke geometri editable pada renderer Master. Ikuti [POV Authoring Standard](../../../visual/POV-AUTHORING-STANDARD.md) sesuai applicability. Periksa source aktif, helper dan ID existing sebelum membuat komponen. Jangan menambah renderer, dependency, timeline, format ACC atau mengubah aset bersama di luar scope.

## Volume dan representasi

Sebelum membuat benda, tentukan representasinya lewat [pilihan representasi](spatial/pilih-representasi.md). Spesialisasi internal: [3D Modeling](spatial/3d-modeling.md) dan [Spatial Geometry](spatial/spatial-geometry.md). Homography hanya memetakan satu bidang, bukan memberi ketebalan.

## 7. Geometri perspektif

Bersama [Layart](../../layart/SKILL.md), tetapkan ruang lokal, transform induk, bidang penopang, tinggi mata dan proyeksi kamera yang dipakai. Proyeksikan titik dunia dengan kamera yang sama satu kali. Untuk perspektif, cek arah garis sejajar dalam ruang terhadap titik hilang yang sesuai. Pada gambar ortografis, pertahankan kesejajaran. Bentuk bidang miring dari sudut terproyeksi, jangan memiringkan setiap detail secara terpisah. Untuk gelas, proyeksikan lingkaran bibir dan dasar pada bidangnya masing-masing. Uji apakah tepi dekat menutup isi sesuai sudut pandang.

## 8. Mekanisme dan batas

Pisahkan bagian rigid dari bagian lentur. Definisikan pivot, sumbu, batas, ruang sapuan dan status buka atau tutup dalam koordinat lokal. Untuk engsel 2D, titik p bergerak menjadi h + R(θ)(p − h) terhadap pivot h. Untuk daun pintu yang berputar dalam kedalaman, putar di ruang dunia sebelum proyeksi. Laci mengikuti rel. Pastikan kedua sisi sambungan tetap bertemu di awal, tengah dan akhir. Jangan menutup celah dengan menebalkan stroke.

## 9. Interaksi fisik

Bersama [Animator](../../animator/SKILL.md), tentukan siapa menggerakkan siapa pada tiap fase. Saat tangan membuka pintu, hitung gagang dari rotasi daun lalu arahkan jari ke sana. Saat gelas bebas diangkat, alihkan kendali dari meja ke genggaman pada kontak, pertahankan pose dunia saat ganti induk, ikuti genggaman hingga kembali bertumpu. Periksa urutan jari belakang, benda dan jari depan. Uji berat, jangkauan siku, kontak, penetrasi, selip dan pelepasan. Jangan memaksa kedua bagian saling mengikuti secara melingkar.

## 10. Konstruksi SVG dan Remotion

Pakai satu sistem satuan lokal dan viewBox konsisten. Parameterkan ukuran dan anchor bersama. Pisahkan grup sesuai sambungan dan urutan kedalaman. Contoh laptop, bodi memiliki keyboard dan touchpad, panel berputar pada engsel, bezel dan konten mengikuti panel. Proyeksikan konten ke bidang layar lalu gunakan clipPath untuk memotong tepinya. Masking saja tidak mengubah perspektif. Buat ID mask, gradient dan clip unik per instance serta stabil antarframe. Pastikan tangent Bézier mulus pada kurva kontinu, sudut keras disengaja, winding lubang benar, stroke konsisten dan batas filter tidak memotong bentuk. Gunakan cue dan frame deterministik existing.

## 11. Konsistensi antarscene

Pertahankan ID, rasio, warna dasar dan keadaan benda. Bedakan perubahan kamera atau cahaya dari perubahan desain. Bandingkan frame keluar dan masuk untuk orientasi, sisi engsel, tangan pemegang, isi, level cairan dan kerusakan. Saat dipakai ulang, pilih instance atau parameter yang sempit. Telusuri konsumen sebelum menyentuh definisi bersama. Jangan memperbaiki satu shot dengan merusak scene ACC lain.

## 12. QA geometri

Gunakan [QA](../../qa/SKILL.md) dan bukti pada shot terkait. Untuk tiap risiko, tulis cue, gejala, pemilik, koreksi terkecil dan bukti uji ulang. Gunakan laporan existing sesuai tahap.

| Uji | Bukti yang dicari |
|---|---|
| Siluet dan proporsi | Terbaca di HP tanpa tekstur. Acuan ukuran tetap konsisten. |
| Perspektif dan konstruksi | Garis dan bidang cocok dengan kamera, sambungan bertemu, ketebalan dan lubang terbaca. |
| Tumpuan dan mekanisme | Tanpa bayangan pun tidak melayang. Pivot stabil, permukaan rigid tidak meregang dan ruang buka bebas. |
| Kontak dan occlusion | Cek sebelum sentuh, kontak, pertengahan, pelepasan dan settle. Tinjau sisi yang menutup pada setiap pergantian kedalaman. |
| Material dan cahaya | Highlight, tekstur dan bayangan mengikuti permukaan atau sumber yang tepat. |
| Kontinuitas dan playback | Bandingkan dua sisi cut dan putar gerak penuh. Tidak ada pop, jitter, perubahan identitas atau selip. |

Jika source memungkinkan, periksa selisih anchor pada ruang yang sama, jarak titik rigid sebelum proyeksi dan jarak tumpu terhadap bidang. Gunakan toleransi sesuai skala dan resolusi, laporkan apa yang benar-benar diukur. Selisih panjang layar karena perspektif tidak otomatis berarti deformasi. Dari satu gambar beri diagnosis terbatas. Jangan menyatakan playback lulus tanpa memutarnya.
