# Maintenance, backup, import, rollback

Operasional normal memakai `npm run dev` dan `npm run zip` hanya bila handoff diperlukan. Command di halaman ini untuk diagnosis/backup khusus, bukan checklist harian. Lihat [Operasional Studio](OPERASIONAL-STUDIO.md).

- Root/katalog/mirror aset otomatis: jangan edit `src/Root.tsx`, `library/catalog.json`, atau `public/videos` secara manual.
- `npm run sync`: jalankan preflight sebelum capture props; snapshot registrasi/manifests, stage mirror aset dan rollback ketika sync gagal. Data proyek kreatif tidak dihapus otomatis. Sebelum upgrade besar, ekspor Master lengkap.
- `npm run zip -- --studio`: **Master Engine Only**, tanpa video dan backup historis; font lokal dan tiga pack CC0 dependency starter disertakan, bukan pack personal/preferensi; hanya smoke test subset, bukan full regression (`ENGINE-ONLY.json` menandai distribusi). `--with-projects` menambahkan seluruh video tanpa backup historis. `--full` membawa semuanya termasuk riwayat; tidak ada penghapusan data PC ketika ZIP dibuat.
- Project lama tetap dilindungi oleh catalog missing-project guard. Arsip project FINAL ACC dan restore melalui Kelola Project (eksternal). Soft-delete `npm run delete` / `npm run restore` tetap recovery legacy, bukan flow utama.
- Delivery mengikuti `AGENTS.md` (FILE CHANGE ONLY) dan prosedur di `OPERASIONAL-STUDIO.md`. Importer ZIP dan tool patch native lama hanya recovery; pemeriksaan central-directory bukan jaminan keamanan kode.
- QA: `npm run check` (alias `npm run qa`; gate statis sama dengan startup/handoff, ditambah release, inventaris legacy, layer, motion/spatial, sound, katalog SFX, approval dan freshness board serta TypeScript; dependency hilang = gate belum lulus) kemudian `npm run qa:render -- file.mp4 --src projects/slug`. Keluaran QA di `qa-out/<video>` dan tidak termasuk backup lean.
- Startup/sync normal tidak menghapus backup. Review historis eksplisit tersedia; backup tidak dihapus oleh clean. Untuk penghapusan, verifikasi cadangan dan pilih file spesifik, jangan massal berdasarkan nama `backup` atau `frames`.


## Kebersihan artefak dan perlindungan scene ACC

Baca `docs/ARTIFACT-HYGIENE.md` sebelum menghapus file. `npm run clean` preview-only secara default dan hanya melaporkan file pada allowlist. Jangan menafsirkan file historis/backup/komponen dynamic sebagai sampah. Jangan hapus `PRODUCTION-STATE.json`, `src/config/narration.json`, ataupun `production/SCENE-VO-ACC-BOARD.md` dari ZIP Master bersama project. Jika memang ada penghapusan aman, berikan daftar file manual; ZIP FILE CHANGE ONLY dengan Replace tidak menghapus file lama.

## Pembersihan yang disengaja

Pemilik kebijakan cleanup: [Artifact Hygiene](ARTIFACT-HYGIENE.md). `npm run clean` default read-only; `--logs` memeriksa hanya log sistem, `--history` review backup tanpa delete. Apply log eksplisit setelah menutup Studio dan backup sesuai kebijakan. Tidak ada penghapusan dokumen berdasarkan nama atau backup massal. Untuk file obsolete gunakan daftar removal terpisah dengan hash dan arsip terverifikasi, bukan Replace ZIP.

## Organisasi dan penamaan (lokasi CLI stabil)

Kelompokkan **secara logis dahulu**, bukan rename massal: semua path existing adalah kompatibilitas CLI/import/fixture; lokasi root-resolver mengasumsikan `tools/` tingkat pertama. Nama baru: tools dan test lowercase-kebab-case (`*.test.mjs`), komponen PascalCase, dokumen UPPERCASE-KEBAB-CASE, slug lowercase-kebab-case. Jangan rename manifest, narration, state, board, Root, slug/ID, atau bukti ACC. Perpindahan fisik hanya jika import, path resolver, package scripts, export, discovery dan recovery telah diuji dan ada manfaat nyata. `npm test` dan startup berbagi recursive discovery `run-regression.mjs`; subfolder test baru tetap harus memakai path fixture yang benar.

| Kelompok | Tool representative (path tetap di tools/) |
|---|---|
| Environment | dependency-integrity, environment-setup, media-executables, font-library, prepare-studio |
| Studio | start-studio, sync-projects, auto-sync-watch, studio-props-bridge, studio-session-backup |
| Production/ACC | validate-addon, scaffold-addon, production-scope, production-lock, approval-identity, scene-approval-board |
| Motion/spatial | qa-motion-plan, auto-spatial, capture-spatial, spatial-* |
| Audio/VO/caption | sfx-local, sfx-audition-policy, sound-review, vo-*, caption-*, qa-sound-cues, qa-captions |
| Render/QA | render-*, qa-render, studio-preflight, check-*, run-regression, check-release |
| Storage | master-export-inputs, zip-*, export-paths, project-storage, project-completion, clean-master |
| Recovery compatibility | import-inbox, import-video, normalize-project-assets, apply-addon-patch, reconcile-generated-state, retire-unregistered |
| Diagnostics | chatgpt-preview-runtime (native Linux offline only), spatial-pilot, smoke-remotion, doctor |
| Legacy retained | launch-studio.ps1, stop-studio.ps1 (shortcut eksternal belum terverifikasi); studio-history.mjs (test/riwayat editor lama); generate-starter-sfx.py (provenance) |

Legacy tidak dipanggil dalam daily dev kecuali mekanisme kompatibilitas yang memang ada. Tidak ada retirement tanpa bukti shortcut, caller, history dan backup. Project history tetap di path asli; `production/HISTORY-INDEX.md` bila tersedia hanya indeks bukti, bukan rule aktif. Handoff lama, CapCut review lama dan catatan patch tidak menjadi workflow. Keputusan aktif hanya state/decisionLog + lock. Jangan deduplikasi aset portable atau hapus  source berdasarkan static import saja.

## Master kosong dan konflik registry
Jika project telah diarsipkan dengan sah, `npm run sync` merekonsiliasi snapshot stale hanya apabila bukti registry canonical cocok. Jika konflik local edits, pulihkan dari backup atau gunakan prosedur dalam [Artifact Hygiene](ARTIFACT-HYGIENE.md); jangan paksa overwrite Root/state. Riwayat kasus terdahulu ada di `CHATGPT-HISTORY.md`.

## Project storage — arsip eksternal terverifikasi

Tutup Studio. Kelola Project > Selesaikan & Arsipkan menyediakan dua jalur: konfirmasi penyimpanan SELESAI/UPLOAD (satu atau beberapa project, tanpa render ulang, state produksi/QA/ACC tidak diubah), atau FINAL ACC & ARSIPKAN setelah receipt Full HQ valid. Kelola Project > Daftar Project & Status melihat status saja. Pada jalur FINAL ACC, project dengan binding completion wajib CURRENT (source, MP4 dan persetujuan cocok); klaim FINAL ACC legacy tanpa receipt tetap dilabeli historis. Untuk project yang sudah FINAL ACC, konfirmasi arsip tidak mencatat ACC baru. Lihat Operasional Studio untuk alur lengkap. Sistem memakai export root existing `MotionGraphic-Studio-Backups/ArchivedProjects/` (override `MOTIONGRAPHIC_STUDIO_EXPORT_DIR`). Backup folder mentahan lengkap + `archive-manifest.json` berisi SHA256, ukuran dan tree per file. EngineSnapshots menyimpan snapshot core bersama berdasarkan hash (Root generated tidak disalin); archive terverifikasi sebelum workspace dikeluarkan via staging/soft-delete guard dan sync, rollback saat gagal. Archive bukan MP4; MP4 hasil render tetap di folder MP4 eksternal. Simpan arsip dan EngineSnapshots bersama; backup kedua ke drive lain disarankan.

Kelola Project > Pulihkan Project memverifikasi tree, checksum, ID/slug dan kompatibilitas exact core sebelum restore (metadata-only candidate memerlukan konfirmasi eksplisit); tidak menimpa project aktif. Jika core berbeda, gunakan Master kompatibel dari snapshot (perlu registrasi ulang dan dependency sesuai lock); jangan migrasi ACC otomatis. Arsip asli dipertahankan. Menu sampah lama tetap tersedia. Smart Maintenance: storage overview, audit duplikat aset read-only, verifikasi archive dan scan kandidat ASR historis melalui dry-run dan konfirmasi. Audio inventory detail tetap via `node tools/project-storage.mjs inventory <slug>`. Cleanup hanya kandidat managed yang tidak current atau direferensikan, dipindah ke AudioHistory eksternal terverifikasi; tidak menghapus original, aset aktif, candidate kreatif, unknown, ACC atau library. Workspace/ASR lock tertinggal diperiksa melalui `npm run doctor`. Recovery otomatis hanya untuk pemilik yang terbukti berhenti; lock aktif, rusak atau identitas tidak pasti tetap memblokir. Tutup operasi terkait, cek PID dan child process; backup lock sebelum recovery manual yang benar-benar diperlukan. Jangan menghapus lock aktif.


Google Drive Archive adalah transport opsional atas format arsip eksternal existing, bukan pengganti backup/recovery. Setup, mode CLOUD REQUIRED/LOCAL ONLY, retry, download dan batas MP4/engine/credential: lihat [Google Drive Archive di Operasional Studio](OPERASIONAL-STUDIO.md#google-drive-archive-opsional-satu-master). Cloud gagal sebelum pengeluaran source; restore tetap exact-runtime (metadata-only candidate eksplisit); kebijakan cloud lokal terpisah dari token. Backup eksternal lokal/cloud tidak dihapus otomatis.
