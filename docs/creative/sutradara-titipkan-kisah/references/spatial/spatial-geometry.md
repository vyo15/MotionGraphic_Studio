# Spatial Geometry Specialist · satu ruang yang konsisten

Di bawah [Technical Artist](../technical-artist.md), melengkapi bagian 7 dan 8 di sana. Bekerja dengan [Layart](../../../layart/SKILL.md).

- Satu sistem dunia: x kanan, y atas, z depan, seperti helper `connected-pov.mjs`. Catat satuan. Susun transform lokal, induk, dunia, lalu kamera. Proyeksi dilakukan sekali oleh kamera yang sama untuk ruang, benda dan bayangan.
- Koordinat lokal benda bervolume memakai tiga sumbu. Koordinat `u, v` saja berarti bidang datar.
- `projectEye` melempar galat untuk titik di balik near plane. Potong bidang atau ubah framing, jangan menjepit angka.
- Permukaan tertutup boleh dibuang bila membelakangi kamera (backface culling). Lembaran tipis seperti kain atau kaca tidak. Urutkan permukaan menurut kedalaman. Bila dua permukaan saling memotong, urutan rata-rata bisa salah, pecah permukaannya.
- Roda punya dua muka terpisah selebar ban. Lingkaran diproyeksikan dari titik pada bidangnya, bukan elips yang diputar manual.
- Pijakan: titik tumpu berada pada tinggi lantai di semua frame. Benda diam memiliki transform dunia yang tidak berubah walaupun kamera bergerak.
- Layer SVG dan 3D, bila kelak dipakai bersama, wajib berbagi posisi mata, focal, pusat gambar dan urutan kedalaman. Uji dengan titik acuan yang sama pada keduanya.
