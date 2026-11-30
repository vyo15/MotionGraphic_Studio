# Maintenance, backup, import, rollback

Operasional normal memakai `npm run dev` dan `npm run zip` hanya bila handoff diperlukan. Command di halaman ini untuk diagnosis/backup khusus, bukan checklist harian. Lihat [Operasional Studio](OPERASIONAL-STUDIO.md).

- Root/katalog/mirror aset otomatis: jangan edit `src/Root.tsx`, `library/catalog.json`, atau `public/videos` secara manual.
- `npm run sync`: jalankan preflight sebelum capture props; snapshot registrasi/manifests, stage mirror aset dan rollback ketika sync gagal. Data proyek kreatif tidak dihapus otomatis. Sebelum upgrade besar, ekspor Master lengkap.
- `npm run zip -- --studio`: **Master Engine Only**, tanpa video dan backup historis. `--with-projects` menambahkan seluruh video tanpa backup historis. `--full` membawa semuanya termasuk riwayat; tidak ada penghapusan data PC ketika ZIP dibuat.
- Project lama tetap dilindungi oleh catalog missing-project guard. Arsip project FINAL ACC dan restore melalui Kelola Project (eksternal). Soft-delete `npm run delete` / `npm run restore` tetap recovery legacy, bukan flow utama.
- Delivery mengikuti `AGENTS.md` (FILE CHANGE ONLY) dan prosedur di `OPERASIONAL-STUDIO.md`. Importer ZIP dan tool patch native lama hanya recovery; pemeriksaan central-directory bukan jaminan keamanan kode.
- QA: `npm run check` (alias `npm run qa`; gate statis sama dengan startup/handoff, ditambah release, inventaris legacy, layer, motion/spatial, sound, katalog SFX, approval dan freshness board serta TypeScript; dependency hilang = gate belum lulus) kemudian `npm run qa:render -- file.mp4 --src projects/slug`. Keluaran QA di `qa-out/<video>` dan tidak termasuk backup lean.
- Startup/sync normal tidak menghapus backup. Cleanup historis eksplisit tersedia, bukan prosedur rutin. Untuk penghapusan, verifikasi cadangan dan pilih file spesifik, jangan massal berdasarkan nama `backup` atau `frames`.


## Kebersihan artefak dan perlindungan scene ACC

Baca `docs/ARTIFACT-HYGIENE.md` sebelum menghapus file. `npm run clean` preview-only secara default dan hanya melaporkan file pada allowlist. Jangan menafsirkan file historis/backup/komponen dynamic sebagai sampah. Jangan hapus `PRODUCTION-STATE.json`, `src/config/narration.json`, ataupun `production/SCENE-VO-ACC-BOARD.md` dari ZIP Master bersama project. Jika memang ada penghapusan aman, berikan daftar file manual; ZIP FILE CHANGE ONLY dengan Replace tidak menghapus file lama.

## Pembersihan yang disengaja

1. Jalankan `npm run clean` untuk preview daftar file sistem lama yang diketahui aman.
2. Jalankan `npm run clean -- --apply --logs` untuk membersihkan dokumen legacy di allowlist dan file `.log`, `.tmp`, `.partial` hanya di root Master atau `logs/`. **Tidak menyentuh `projects/`, `src/`, katalog, mirror, `out/` dan log di luar Master.**
3. Kalau ingin menghapus `library/backups/` historis, simpan ZIP backup terlebih dahulu lalu gunakan `npm run clean -- --apply --history`. Opsi ini memang menghapus titik pemulihan lama dari disk.
4. Untuk log render yang berada **di luar Master**, tinjau dan hapus secara manual hanya jika tidak diperlukan untuk troubleshooting.

Untuk file obsolete hasil audit terkini gunakan daftar penghapusan bersama patch, setelah backup dan cek hash. `clean` hanya menawarkan `tools/check-master-no-code.mjs` jika hash persis sama dengan hasil audit; file modifikasi lokal dipertahankan. Jangan gunakan daftar penghapusan dari patch lama atau `rm -rf projects/`.

## Master kosong dan konflik registry
Jika project telah diarsipkan dengan sah, `npm run sync` merekonsiliasi snapshot stale hanya apabila bukti registry canonical cocok. Jika konflik local edits, pulihkan dari backup atau gunakan prosedur dalam [Artifact Hygiene](ARTIFACT-HYGIENE.md); jangan paksa overwrite Root/state. Riwayat kasus terdahulu ada di `CHATGPT-HISTORY.md`.

## Project storage — arsip eksternal terverifikasi

Tutup Studio. Kelola Project > Selesaikan & Arsipkan menyediakan dua jalur: konfirmasi penyimpanan SELESAI/UPLOAD (satu atau beberapa project, tanpa render ulang, state produksi/QA/ACC tidak diubah), atau FINAL ACC & ARSIPKAN setelah receipt Full HQ valid. Kelola Project > Daftar Project & Status melihat status saja. Pada jalur FINAL ACC, project dengan binding completion wajib CURRENT (source, MP4 dan persetujuan cocok); klaim FINAL ACC legacy tanpa receipt tetap dilabeli historis. Untuk project yang sudah FINAL ACC, konfirmasi arsip tidak mencatat ACC baru. Lihat Operasional Studio untuk alur lengkap. Sistem memakai export root existing `MotionGraphic-Studio-Backups/ArchivedProjects/` (override `MOTIONGRAPHIC_STUDIO_EXPORT_DIR`). Backup folder mentahan lengkap + `archive-manifest.json` berisi SHA256, ukuran dan tree per file. EngineSnapshots menyimpan snapshot core bersama berdasarkan hash (Root generated tidak disalin); archive terverifikasi sebelum workspace dikeluarkan via staging/soft-delete guard dan sync, rollback saat gagal. Archive bukan MP4; MP4 hasil render tetap di folder MP4 eksternal. Simpan arsip dan EngineSnapshots bersama; backup kedua ke drive lain disarankan.

Kelola Project > Pulihkan Project memverifikasi tree, checksum, ID/slug dan kompatibilitas exact core sebelum restore; tidak menimpa project aktif. Jika core berbeda, gunakan Master kompatibel dari snapshot (perlu registrasi ulang dan dependency sesuai lock); jangan migrasi ACC otomatis. Arsip asli dipertahankan. Menu sampah lama tetap tersedia. Smart Maintenance: storage overview, audit duplikat aset read-only, verifikasi archive dan scan kandidat ASR historis melalui dry-run dan konfirmasi. Audio inventory detail tetap via `node tools/project-storage.mjs inventory <slug>`. Cleanup hanya kandidat managed yang tidak current atau direferensikan, dipindah ke AudioHistory eksternal terverifikasi; tidak menghapus original, aset aktif, candidate kreatif, unknown, ACC atau library. Workspace/ASR lock tertinggal setelah crash harus diperiksa manual, tidak diambil alih diam-diam.
