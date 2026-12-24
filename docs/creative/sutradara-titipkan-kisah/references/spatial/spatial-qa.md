# Spatial QA · bukti volume dan perspektif

Bagian dari [QA](../../../qa/SKILL.md), bersama [Artistic QA](../art/artistic-qa.md) dan [checklist Master](../../../../production/QA-VISUAL-MOTION-CHECKLIST.md). Severity, status dan laporan existing. Tidak ada gate, skor atau laporan baru.

## Sebelum polish

Uji benda dengan bentuk polos pada posisi kamera awal, tengah dan akhir. Untuk benda utama yang berputar atau dikelilingi, tambah samping, depan dan tiga perempat. Ambil still dari renderer aktual, lalu putar seluruh perjalanan pada kecepatan normal. Jika masih terbaca karton, perbaiki konstruksi atau shot sebelum mewarnai.

| Periksa | Kriteria |
|---|---|
| Volume | Benda utama punya ketebalan; titik geometrinya tidak sebidang |
| Sisi tampak | Muka yang seharusnya terlihat memang ada pada sudut itu |
| Perspektif | Ruang, benda dan bayangan memakai kamera yang sama |
| Parallax | Ada hanya bila mata berpindah, arahnya sesuai kedalaman |
| Pijakan | Roda, kaki dan standar menyentuh lantai di semua frame |
| Occlusion | Yang dekat menutup yang jauh, tidak ada pop saat urutan berganti |
| Kekakuan | Jarak lokal antar titik rigid tetap |
| Sambungan | Tidak ada lubang atau celah terbuka |
| Kamera | Tanpa loncatan posisi atau arah |

`node tools/tk-spatial.mjs` memeriksa angka deklarasi (sudut pandang dan bidang datar; pijakan tidak diperiksa). Hasil `TANPA_TEMUAN` bukan lulus visual. Bounding box juga bukan bukti volume. Sebut frame dan playback yang benar-benar diperiksa, tandai sisanya belum diuji. Ikuti Anti-loop QA setelah dua putaran tanpa kemajuan.
