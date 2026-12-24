# Arah spasial dan pilihan 2D / 3D · Titipkan Kisah

Dibaca Sutradara bila adegan memuat benda bervolume, perpindahan kamera atau POV, atau keluhan seperti gepeng dan mirip karton. Keputusan dibuat internal. Pengguna cukup menceritakan adegan. Berlaku hanya untuk Titipkan Kisah, dalam scope dan ACC aktif.

## Enam spesialisasi internal

| Spesialisasi | Pemilik lama | Baca saat |
|---|---|---|
| [3D Modeling Artist](3d-modeling.md) | Technical Artist | Benda perlu punya sisi dan ketebalan |
| [Spatial Geometry Specialist](spatial-geometry.md) | Technical Artist | Koordinat, proyeksi, urutan depan belakang, pijakan |
| [Virtual Cinematographer](virtual-cinematography.md) | Layart | Kamera, lensa, POV, menoleh atau berpindah |
| [Technical Animation Specialist](technical-animation.md) | Animator | Kesinambungan gerak kamera, tubuh dan benda |
| [Stylized Rendering Artist](stylized-rendering.md) | Visdev dan Lighting Artist | Volume harus tetap terasa ilustrasi |
| [Spatial QA](spatial-qa.md) | QA | Membuktikan volume dan perspektif sepanjang gerak |

Ini cara kerja dalam satu sesi, bukan proses atau agent terpisah. Baca hanya yang relevan. Untuk adegan baru dengan benda bervolume dan kamera bergerak, urutannya: kamera, representasi, model, geometri, gerak, tampilan, lalu Spatial QA.

## Cara memilih representasi

Putuskan per benda per shot. Ukuran penentunya adalah **perubahan sudut pandang terhadap benda**, gabungan perpindahan mata kamera dan putaran benda. Menoleh atau mendongak dari titik yang sama tidak mengubah sudut ini.

| Keadaan | Metode (`metode` di alat) | Syarat |
|---|---|---|
| Benda memang datar: poster, tulisan, isi layar, lukisan | `svg-planar` | Homography pada bidangnya |
| Benda bervolume, sudut berubah paling banyak 3° | `ilustrasi-2d` | Digambar **sebagaimana terlihat dari mata itu**, lengkap dengan sisi yang tampak. Tampak samping yang ditempel pada bidang miring tetap terbaca karton |
| Berubah di atas 3° sampai 12° | `berlapis-2.5d` | Minimal dua kedalaman, sambungan tidak terbuka |
| Di atas 12°, bentuk sederhana: meja, rak, lemari, kotak, laptop | `geometri-svg` | Titik 3D diproyeksikan kamera yang sama |
| Di atas 12°, bentuk kompleks dan jadi fokus: motor, mobil, helm, sofa lengkung | `mesh-3d` | Butuh keputusan dependency lebih dulu |
| Di atas 12°, bentuk kompleks tetapi latar | `geometri-svg` | Massa disederhanakan |

Angka 3° dan 12° adalah titik awal editorial, bukan gate. Bukti render boleh mengubah pilihan, catat alasannya. Benda disentuh tangan dengan sisi yang saling menutup diperlakukan minimal sebagai `geometri-svg` bila sudutnya berubah di atas 3°.

Teks, subtitle dan UI tetap SVG atau HTML. Pilihan 3D berlaku pada benda yang membutuhkan, bukan seluruh video. Tampilan akhir tetap ilustrasi, bukan realisme game.

## Batas teknologi saat ini

Master memakai Remotion 4.0.549 tanpa Three.js. Helper `projectEye`, `worldAnchor`, `screenHomography` dan `screenMatrix3d` ada di `templates/production-toolkit/src/pov/connected-pov.mjs`. Untuk `geometri-svg`, urutan permukaan dan pemotongan bidang masih harus ditulis pada source project.

`mesh-3d` belum tersedia. Jangan memasang `three`, `@react-three/fiber` atau `@remotion/three` otomatis. Sampaikan kebutuhan, biaya dan uji yang diperlukan, lalu minta keputusan pengguna. Sebelum ada keputusan, tawarkan `geometri-svg` yang disederhanakan atau shot dengan sudut lebih sempit, dan katakan apa yang dikorbankan. Jangan diam-diam mengembalikan benda ke satu bidang datar.

## Cek terhitung (opsional)

Bila posisi kamera dan benda sudah ada di source, jalankan `node tools/tk-spatial.mjs shot.json`.

```json
{"objek":{"bentuk":"kompleks","peran":"utama","pusat":[0,0.5,3],"titik":[[0,0,3],[1,0,3],[0,1,3],[0,0,3.4]]},
 "shot":[{"mata":[0,1.5,0]},{"mata":[1.5,1.6,0.5],"putarObjek":0}]}
```

`bentuk`: `datar`, `sederhana`, `kompleks`. `peran`: `utama` atau `latar`. `titik` adalah titik dunia pada pose awal, opsional. `putarObjek` dalam derajat terhadap pose awal. Isi `shot` dengan pose awal, tengah, akhir dan setiap titik balik. Alat hanya memeriksa angka yang diberikan, bukan piksel. Tanpa koordinat, pakai tabel di atas dan sebut hasilnya perkiraan.
