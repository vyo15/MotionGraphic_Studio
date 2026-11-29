# Panduan operasional — Remotion Studio

Dokumen ini menyatukan panduan penggunaan Studio, audio, dan aturan edit visual yang sebelumnya tersebar dalam beberapa file root.

## Penggunaan harian

1. Cukup `npm run dev` dari root Master. Dependency Node yang hilang dipasang melalui npm ci. Dev juga menjalankan Automatic Environment Setup (lihat bagian di bawah). Startup menjalankan pemulihan font lokal yang diketahui hilang (Sharing Printer, hanya pack resmi terverifikasi), release check, sync, source/asset, sintaks, editable, layout, snapshot dan regression suite. Kegagalan gate/test menghentikan startup dengan log. Log detail di folder eksternal `Logs/Studio-startup.log`; error/warning tetap terlihat.
2. Untuk paket FILE CHANGE ONLY baru/revisi: tutup Studio, ekstrak di luar Master, cek backup/hash, salin isi ke root Master, buka kembali dev. Jangan masukkan paket ini ke inbox. Import ZIP lama hanya kompatibilitas recovery. Edit TSX menggunakan hot reload; perubahan manifest, Props, VO, segmen dan aset ditangani watcher. Tidak perlu sync manual rutin.
3. Pilih full, segmen atau `<ID>VOGuide`; simpan edit dan periksa Save → reload. Dev tidak membuat ZIP. Jalankan `npm run zip` setelah source stabil: gate, refresh ASR, verifikasi inventory/timeline dan backup Master bertanggal di folder eksternal `Master/`. Backup sebelumnya tidak ditimpa. Jika ASR/source berubah, ulangi setelah stabil. ASR_FAILED tercatat eksplisit, bukan timestamp valid. Upload manual; log `Logs/ChatGPT-export.log`.
4. AUTO SPATIAL sampling setelah source stabil; legacy NOT RUN. Render & Review menggunakan gate aktual sesuai profil. Spatial diagnosis khusus lewat CLI (Production Toolkit). Smart Maintenance satu tindakan; regression rutin pada dev, bukan tiap Save. `MOTION_STUDIO_AUTO_SPATIAL=0` menonaktifkan sampling otomatis.

## Fresh clone / komputer lain

Git dan Node.js LTS minimum 22 harus tersedia sebelum clone/npm. Clone branch yang benar dan gunakan `npm install` (atau `npm ci` untuk lock persis), lalu `npm run dev`. Opsional `SETUP-WINDOWS.bat` setelah clone memeriksa Node/npm dan menjalankan npm ci + dev; jika Node belum tersedia, minta installer yang disetujui IT. Tidak memaksa elevasi.

Dev memakai satu `tools/environment-setup.mjs`: cek FFmpeg/FFprobe melalui resolver; bila keduanya tidak siap pada Windows, coba WinGet Gyan.FFmpeg scope user, tanpa elevasi atau perubahan PATH manual. Override absolut yang salah tidak ditimpa. Gunakan `MG_ALLOW_WINGET=0` untuk menolak WinGet. Installer resmi caption existing mengisi cache per-user (Whisper 1.5.5, adapter 4.0.538, Small multilingual, Open Sans), memverifikasi checksum resmi Small dan menggunakan kembali paket valid. Browser disiapkan melalui CLI Remotion existing `browser ensure`; bukan uji render. Font lokal dan SFX library diverifikasi. `MG_AUTO_SETUP=0` melewatkan provisioning eksternal; izin IT dan akses internet tetap diperlukan. Pada non-Windows FFmpeg dipasang lewat package manager yang disetujui operator, bukan sudo otomatis. Runtime yang tidak lengkap ditandai PENDING; editing boleh berjalan jika static gate lulus, ASR/render yang membutuhkan alat tersebut tetap belum siap. Smart Maintenance mengulang setup yang sama. Jangan menonaktifkan kebijakan kantor, antivirus atau TLS. Cache/runtime/backup di luar repo; commit/push source dan aset yang diperlukan, bukan mirror atau scratch. `.gitattributes` mencegah konversi CRLF/LF pada checkout agar hash source/ACC tidak berubah; jangan renormalisasi project historis. Clone tidak membawa arsip eksternal maupun edit belum di-push.

Regression rutin memakai cache ASR fixture terisolasi; transkripsi aktual tidak dijalankan oleh test ekspor/pilot. Uji Whisper nyata melalui VO produksi, bukan klaim dari fixture. `npm run prod` tidak memasang runtime.

## Preview cepat — `npm run prod`

Gunakan setelah `npm run dev` berhasil menyiapkan project. Membuka Studio yang sama pada port 3000; tanpa instalasi dependency, sync, static production gate, regression, backup, auto spatial, auto sync, auto VO ASR maupun auto ZIP. Hanya pemeriksaan read-only kesiapan CLI, Root, katalog, Props dan keberadaan aset literal/mirror. Jika belum siap, keluar dengan pesan untuk menjalankan dev; tidak otomatis memperbaiki atau menimpa source. Pemeriksaan ini bukan jaminan freshness semua aset, VO, atau kualitas render. Mode ini **bukan** read-only native Studio: jangan Save/edit di prod; gunakan dev untuk itu dan setelah perubahan source/patch. Tutup sesi dev sebelum prod dan sebaliknya. Tidak memengaruhi workflow render/menu/QA.

## Audio dan VO

- Upload rekaman ke ChatGPT dengan scene/track. Setelah preview dan ACC yang relevan, pasang FILE CHANGE ONLY termasuk audio aktif dan konfigurasi. Dev menemukan sumber playback yang dapat dibuktikan dari source, menjalankan ASR lokal dan menghasilkan inventory/timeline review. `production/vo-inbox/` hanya fallback rekaman yang belum dipasang; tidak perlu menyalin audio aktif. Mirror `public/videos/` generated, jangan diedit. Lihat [Final Caption Workflow](WORKFLOW-FINAL-CAPTION.md).
- Visual dan naskah draft disetujui **sebelum** merekam. Komposisi VO Guide adalah panduan, bukan subtitle final atau transkripsi otomatis.
- Setelah rekaman, atur timing, trim, volume, dan subtitle melalui konfigurasi/Props yang didukung video itu; cek hasil MP4.
- Master tidak menyediakan waveform multitrack atau DAW tersendiri.

## Editing yang aman

- Pertahankan `basePosition`, `userTransform`, dan `animationTransform` pada komponen baru. Animasi gunakan `useCurrentFrame()`, `interpolate()`, dan `spring()`.
- Gunakan `Interactive` hanya sesuai API Remotion yang terpasang. Nilai computed tidak otomatis dapat diubah langsung di timeline.
- Project dengan kontrak edit lama dipertahankan, tidak dimigrasikan otomatis. Baca juga [Aturan Produksi](../PRODUCTION-RULES.md).

## Hasil ekspor

Menu **Export & Backup** hanya dua pilihan: Backup Master (`npm run zip`) dan Backup Video Editable (`npm run zip -- <ID>`). Master berisi engine + project aktif dan evidence handoff, bukan arsip eksternal atau mirror/cache. Nama `MotionGraphic-Studio-Backup-v<versi>-YYYYMMDD-HHmmss.zip` dan `<slug>-Backup-YYYYMMDD-HHmmss.zip` memakai waktu lokal PC; suffix angka hanya saat bentrok. Tidak overwrite. Backup terbit setelah validasi central directory dan source stabil. Backup lama tetap kompatibel. CLI `--studio`, `--with-projects`, `--full`, `--all`, `--diagnostic` khusus recovery/kompatibilitas, bukan workflow harian.


Lihat [User Flow](../PRODUCTION-RULES.md) untuk pembuatan bersama ChatGPT, dan [Kontrak Editable](EDITABLE-CONTRACT.md) untuk standar add-on baru.

## Pemulihan perubahan visual dan folder tidak terdaftar

- Sebelum Studio dimulai, source aktif secara otomatis dibackup **di luar Master** (3 snapshot terakhir; tidak masuk ZIP Master), supaya penghapusan layer akibat `Delete` dapat dibandingkan/dipulihkan tanpa menimpa project lain. Lihat [Studio Editing & Recovery](STUDIO-EDITABILITY-AND-RECOVERY.md).
- `npm run retire:unregistered` menampilkan folder video yang ada di disk tetapi tidak ada di katalog. `--apply` memindahkannya ke folder backup luar Master. Jangan jalankan apabila ingin mendaftarkannya ulang saat sync.
- Sync manual adalah fallback diagnostik jika watcher bermasalah; jangan mengulangnya sebagai ritual harian.

## Render & publikasi native (pemilik workflow operasional)

`npm run menu` → Render MP4 adalah satu pintu. Pilih video, lalu **Full Video / Scene Pilihan (satu atau beberapa) / Semua Scene**, kemudian **HQ / Preview Cepat**. Default interaktif: HQ untuk full, Preview Cepat untuk scene. HQ menentukan profil dari kontrak source sebelum render: full dengan deklarasi caption memakai Final Social (`social`); legacy tanpa opt-in dan scope scene memakai HQ Diagnostic (`high`), diberi label bukan final. Full non-opt-in modern juga `high` diagnostik dengan gate spatial yang berlaku. Deklarasi caption yang tidak valid atau receipt stale tidak dialihkan ke diagnostik setelah gate gagal. Social hanya full, memerlukan opt-in caption, review stage, current receipt + spatial full; bila ditolak, tampilkan blocker, jangan fallback. Preview Cepat memakai Props project; caption review yang memaksa track final tersedia melalui CLI `--profile caption-review`. CLI non-interaktif tanpa profil tetap strict social untuk full dan preview untuk scene; `--profile high`, `preview`, `social`, `caption-review` dan alias angka historis tetap kompatibel. `--profile capcut` hanya kompatibilitas historis, bukan menu atau flow produksi. Tidak ada migrasi legacy atau perubahan ACC.

Render satu MP4 native berisi VO, SFX/musik sesuai Props ACC dan caption adaptif; guide/overlay OFF, cover tanpa VO/subtitle; SFX/bed outro sesuai Sound Direction dan ACC. Output di `MotionGraphic-Studio-Backups` di luar Master. Profil Social H264 CRF16 PNG frame, yuv420p, BT.709, AAC 256k 48kHz; tidak memakai bitrate video bersamaan dengan CRF. Props sementara memakai resolver yang sama untuk capture dan render; tidak menimpa source.

Post QA Social: codec/pixel format/color space/primaries/transfer, 1 video + 1 audio stream AAC 48kHz, dimensi, FPS, frame count dan durasi harus cocok; integrated loudness -14 ±2 LUFS, true peak ≤ -1 dBTP (target internal, bukan jaminan algoritma platform). Durasi dan start time video/audio diperiksa terpisah (toleransi satu frame + 50 ms untuk padding/edit list); container yang tampak lengkap tidak boleh menutupi stream audio terpotong. Decode gagal = FAIL; hash MP4 sebelum/sesudah QA harus sama. Metadata hilang = INCOMPLETE; FAIL/WARN menyimpan MP4 diagnostik, bukan final eligible. QA output mencatat hash MP4 dan kelayakan teknis; playback MP4 di HP, listening, review layout dan persetujuan FINAL ACC tetap wajib, terpisah dari teknis. Jangan auto-normalize audio ACC. Review source audio mengikuti Sound Direction; perbaiki mix di Master, render ulang, bukan di editor kedua.

### Completion & arsip setelah Full HQ

Kelola Project > Selesaikan & Arsipkan adalah satu pintu penyelesaian: pilih nomor video, Full HQ otomatis jika IN PROGRESS / RENDER OUTDATED; jika HQ REVIEW langsung review hasil yang ada, jika COMPLETED langsung tawarkan arsip. Daftar/status dan Pulihkan Project berada di Kelola Project. Render & Review tidak mencatat FINAL ACC atau mengarsipkan. Enter pada pilihan video membatalkan. Full HQ memakai profil sesuai kontrak source. Receipt eksternal `Completion/<slug>/` dibuat hanya jika QA tanpa WARN/FAIL dan hash source/MP4 cocok. Social wajib gate Social; HQ Diagnostic tanpa caption opt-in dapat menjadi kandidat arsip, bukan Social PASS atau bukti spatial legacy. Preview, scene, CapCut, QA gagal atau source berubah tidak menghasilkan receipt. UNVERIFIED diblokir dengan alasan; tidak ada bypass.

Setelah HQ valid, tonton MP4 penuh, cek visual/VO/sync, caption, sound/listening, native Save/reload dan tutup Studio. Pilih **1. FINAL ACC & ARSIPKAN** untuk menyetujui dan mengarsipkan dalam satu konfirmasi; Enter/0 menunda tanpa ACC. State + decisionLog diperbarui dengan backup eksternal tanpa mengubah approval scene/sound/caption terpisah. Arsip memakai pemeriksaan existing receipt/source/MP4, backup eksternal dan rollback. Jika arsip gagal, FINAL ACC tetap tercatat jika masih valid; kembali ke Kelola Project > Selesaikan & Arsipkan untuk mencoba arsip lagi. Klaim FINAL ACC legacy dipertahankan dengan peringatan dan persetujuan arsip eksplisit. Tidak mengarsipkan otomatis tanpa pilihan operator. Perubahan source/MP4 membatalkan kelayakan arsip terkini; riwayat ACC tidak dihapus. MP4 dan arsip eksternal tidak ikut ZIP handoff. Simpan Completion, MP4, ArchivedProjects, EngineSnapshots dan backup di drive aman.

## Menu ringkas
1. Buka Remotion Studio — Dev / Prod.
2. Render & Review Video — render full/scene dan Interactive Sound Review.
3. Export & Backup — Master / Video Editable.
4. Kelola Project — status aktif/arsip, rename, selesaikan & arsipkan, pulihkan.
5. Smart Maintenance — persiapan, audit, regression, dry-run cleanup, storage, verifikasi arsip; pemindahan ASR historis hanya setelah konfirmasi.

VO/caption ditangani ChatGPT melalui FILE CHANGE ONLY; ASR watcher dan handoff tetap otomatis. Caption ACC, listening dan native Save/reload tetap memerlukan persetujuan/bukti; CLI caption tersedia untuk diagnosis/review khusus. Render menu memakai persiapan `--render`: sync dan gate tetap, tanpa backup sesi edit, regression atau setup Whisper yang tidak diperlukan untuk render. Tutup Studio sebelum persiapan/render menu. Tidak ada penghapusan otomatis atas source/ACC/backup.
