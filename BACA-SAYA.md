# ChatGPT Preview Runtime Handoff — Remotion native

Helper pendukung di luar Master. Tidak mengubah project, dependency version, package-lock, ACC, renderer, atau workflow edit PC. Bukan MP4 atau runtime yang sudah berisi dependency.

## Sekali setup (Windows, internet aktif)
1. Ekstrak helper di folder **induk** MotionGraphic-Studio (sejajar folder Master). Jangan copy patch Sharing Printer dulu.
2. Buka CMD/PowerShell dari root Master yang ada `package.json` dan `package-lock.json`.
3. Jalankan:
   `node ..\chatgpt-preview-runtime.mjs pack .`
4. Jika berhasil, terminal menampilkan `UPLOAD ONLY:` dan nama file `CHATGPT-PREVIEW-RUNTIME-4.0.538-<hash>.tar.gz` di folder induk. Upload file tersebut ke ChatGPT; tidak perlu upload node_modules Windows. Jangan upload file cache/log/npmrc lain.

Helper melakukan npm ci dengan target Linux x64 glibc pada folder temp, script instalasi OFF, tes npm ci offline, verifikasi versi paket inti dan paket native, verifikasi cache, lalu kemas cache publik dan receipt saja. Tidak mengedit Master. Internet diperlukan hanya saat pack. Bila gagal, kirim error asli. Ukuran belum diukur; bisa puluhan/ratusan MB, bukan target ukuran yang dijamin. Jika melewati limit upload, runtime belum tersedia dan perlu pendekatan handoff lain, jangan klaim sukses.

## Untuk ChatGPT setelah runtime diunggah
- Buka ZIP Master aktual dan patch di salinan kerja terisolasi; cek base hash terlebih dahulu. Jangan menerapkan patch di PC sampai user ACC.
- Verifikasi archive entries aman (path relatif, no symlink/hardlink), ekstrak runtime ke direktori terpisah. `runtime-receipt.json` mengikat versi dan checksum kedua manifest dependency.
- Jalankan `node chatgpt-preview-runtime.mjs install <candidate-copy> <extracted-runtime-folder>` di Linux x64 glibc dengan Node 22+. Harus folder kandidat tanpa node_modules. Offline npm ci lalu esbuild dan Remotion module smoke; jangan menganggap render lulus dari smoke.
- Jalankan `node chatgpt-preview-runtime.mjs render <candidate-copy> SharingPrinterLan <new-output.mp4>`. Helper menggunakan sync, profil preview existing, temporary Props, CLI Remotion asli, Chromium sistem dan scale 0.5 (540x960 untuk 1080x1920), 30 FPS sesuai source; tidak mengubah timeline. Ini diagnostic render bukan gate Social, tidak mencatat ACC. Periksa ffprobe, full decode, contact sheet dan review aktual sesuai Master. Runtime browser kompatibilitas tetap harus diuji.
- Untuk preview scene/range, gunakan CLI Remotion yang sama sesuai docs versi aktual dan kontrak Master; tidak membuat renderer kedua. Jika browser gagal, laporkan pesan asli; jangan mengganti motion.

## Reuse
Runtime hanya diperlukan jika lockfile/package berubah atau cache tidak lagi tersedia dalam environment ChatGPT. Simpan file runtime di PC terpisah. Jangan masukkan dalam CHATGPT-LATEST, backup harian, Git atau patch project. Tidak ada background runtime atau jaminan persistensi antar chat.

## QA helper pada lingkungan ChatGPT 30 Nov 2026
Node 22.16.0, npm 10.9.2, Chromium 144, FFmpeg tersedia. npm registry DNS gagal. Syntax + plan pada lockfile backup aktual lulus (303 paket locked, 263 target candidate); missing receipt ditolak. Pack dengan internet di Windows, offline install sesungguhnya, dan render belum diuji. Tidak ada dependency di dalam ZIP helper ini.
