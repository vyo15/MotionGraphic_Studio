# 3D Modeling Artist · volume benda

Di bawah [Technical Artist](../technical-artist.md). Mulai dari ciri dan proporsi [Asset Designer](../asset-designer.md). Pakai bila [pilihan representasi](pilih-representasi.md) meminta volume.

1. Tentukan root di titik tumpu, sumbu lokal x (lebar), y (tinggi), z (panjang) dan satu acuan ukuran.
2. Susun massa utama dulu dengan balok, silinder, ekstrusi atau loft sederhana. Uji siluet dari samping, depan, tiga perempat depan dan belakang sebelum detail.
3. Pecah menurut struktur: pembawa beban, penghubung, bagian bergerak, pengenal. Tiap komponen punya posisi, ukuran, orientasi, induk dan **ketebalan**.
4. Lengkapi sisi yang akan terlihat pada jalur kamera. Sisi yang tidak pernah terlihat tidak perlu dibuat.
5. Naikkan jumlah polygon hanya bila siluet di HP membutuhkannya. Sederhana dengan struktur benar lebih baik daripada detail pada satu bidang.

Contoh motor: rangka; panel depan, kiri, kanan dan lampu; bodi belakang; jok dengan muka atas dan sisi; dua roda dengan lebar ban, pelek dan poros; fork tersambung ke poros; setang dua ujung; spion bertangkai; mesin; standar menyentuh lantai; helm melengkung bertumpu pada jok.

Serahkan daftar komponen, titik tumpu dan titik sentuh ke [Spatial Geometry](spatial-geometry.md). Gunakan ID dan komponen editable existing, ikuti scope dan ACC.
