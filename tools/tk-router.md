# Titipkan Kisah
Klik dua kali Titipkan-Kisah.cmd di root Master. Satu pesan per sesi. Tidak membawa riwayat Desktop.

- Ketik `cari naskah: Sejak Bapak meninggal` untuk pencarian literal lokal per baris. Setelah tanda titik dua semua teks dianggap kata kunci. Hasil terbatas pada berkas standar yang tersedia.
- Untuk pertanyaan bebas seperti `Sutradara, evaluasi scene 4 di motor-satu-satunya-bapak`, launcher menjalankan Codex CLI baca-saja dengan akun aktif dan dapat memakai kuota. Sebutkan slug. Untuk edit atau render gunakan sesi produksi biasa.
- Dari root Master jalankan `node tools/tk-router.mjs --dry-run "audit semua scene"` untuk memeriksa pilihan tanpa memanggil AI. Jalankan `node --test tools/tk-router.test.mjs` untuk tes.
- Pemilihan berdasarkan kata kunci di classify dan tiers. Tidak ada eskalasi otomatis bila model gagal. Cek model akun sebelum mengganti tiers. Tidak ada perubahan default Desktop.
- Untuk mengukur hasil bandingkan penggunaan token CLI pada pertanyaan setara dengan model default dan router. Periksa juga ketepatan jawaban dan rujukan file.

## Pencarian Titipkan Kisah
Untuk pencarian fakta di projects/titipkan-kisah, batasi ke slug dan berkas relevan. Gunakan pencarian teks lokal dahulu. Contoh dari root Master: `node tools/tk-router.mjs "cari naskah: Sejak Bapak meninggal"`. Gunakan format eksplisit "cari jenis: istilah" dengan jenis naskah, scene, layer, aset, vo, status atau qa. Jangan jalankan prompt bebas melalui CLI dari dalam chat. Jika hasil kosong, coba kata inti atau file terkait. Verifikasi status dan ACC dari state aktif. Aturan preflight produksi tetap berlaku. Model sesi Desktop tidak berubah.

## Satu panggilan Sutradara

Contoh dari root Master, `node tools/tk-router.mjs --dry-run "Sutradara, VO scene 3 kurang menyentuh"`. Hasil menampilkan arahan awal untuk Acting Coach dan Sound. Tanpa --dry-run, launcher meneruskan instruksi ke satu sesi Codex baca-saja. Sebut proyek, scene dan kebutuhan jika belum jelas. Panduan Sutradara menyesuaikan peran berdasarkan konteks, bukti dan permintaan. Di chat proyek, panggil Sutradara langsung. Tidak perlu launcher atau subagent untuk koordinasi editorial.

## Arah spasial

Adegan dengan benda bervolume, kamera POV atau keluhan gepeng menambah enam spesialisasi spasial pada petunjuk awal. Pilihan 2D atau 3D dijelaskan di docs/creative/sutradara-titipkan-kisah/references/spatial/pilih-representasi.md. Cek terhitung: `node tools/tk-spatial.mjs shot.json`. Tes: `node --test tools/tk-spatial.test.mjs`.
