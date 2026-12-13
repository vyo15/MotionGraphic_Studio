# ARTIFACT HYGIENE — KEBERSIHAN MASTER / TANPA KEHILANGAN PROJECT

Tujuan: Master ringan dan dapat dipelihara, **tanpa menghapus video, ACC, aset, backup, atau riwayat keputusan** karena salah deteksi.

## Klasifikasi sebelum menghapus

| Kategori | Contoh | Kebijakan |
|---|---|---|
| Source & keputusan | `projects/<slug>/src`, `public`, `PRODUCTION-STATE.json`, `production/*.json`, storyboard/ACC | **Lindungi**. Jangan hapus hanya karena tidak ter-import secara statis. Komponen bisa dipanggil dinamis. |
| Backup & arsip | `library/backups/`, `sampah/`, arsip video dan file `Root-*.txt` | **Pertahankan** untuk recovery. Boleh dihilangkan dari ZIP *lean*, bukan otomatis menghapus dari PC. |
| Hasil generated aktif | `src/Root.tsx`, `library/catalog.json`, `public/videos/`, `.studio-generated-state.json` | **Jangan edit/hapus manual**. Diperbarui `npm run sync`, menyimpan referensi edit/registrasi. |
| Cache build | `node_modules`, `dist`, `.cache`, `.remotion`, `out`, `exports` | Umumnya tidak masuk ZIP; hapus manual hanya jika status/produksi memang aman dan disetujui. |
| File sementara jelas | `*.tmp`, `*.partial`, `*.log` di root atau root `logs/` | `npm run clean` pratinjau → `npm run clean -- --apply --logs` hanya untuk scope yang terbukti aman. |
| Dokumen/tool legacy | Path + SHA-256 + referensi + bukti obsolete | Tidak auto-delete. Exact hash tool lama hanya hint; archive terverifikasi, cek shortcut eksternal, lalu removal terpisah. |
| Duplikat mungkin | nama yang mirip atau file tidak diimpor | **Bukan bukti tidak terpakai**; periksa dependency graph, dinamis, manifest, audio path, dokumen ACC, dan backup sebelum hapus. |
| Dashboard turunan | `production/SCENE-VO-ACC-BOARD.md` | Generated, bukan source; disegarkan saat `sync`. Jangan hapus dari ZIP bila ingin ChatGPT baru membaca VO/ACC. |

## Alur audit yang benar

1. Backup dan catat checksum file yang hendak diubah; verifikasi `npm run check:sync`, `npm run clean` (read-only).
2. Cari referensi aktual secara tekstual, import dinamis, `staticFile`, `motiongraphic-video.json`, `production/sound-cues.json`, proyek terkait, dan dokumentasi. Jika ada keraguan, **jangan hapus**.
3. Bandingkan daftar kandidat dengan blacklist terlindungi: `projects/`, `src/`, `public/`, `contracts/`, `templates/`, `tests/`, `library/` dan semua file ACC/backup.
4. Untuk log disposable di root atau root/logs, `npm run clean -- --logs` menampilkan path dan SHA-256; setelah backup bila diperlukan dan Studio ditutup, `npm run clean -- --apply --logs` memeriksa hash lagi sebelum unlink. `--history` hanya review; tidak ada penghapusan backup via clean. Dokumen/tool obsolete memerlukan review/removal manual terpisah.
5. Untuk patch copy–paste–Replace, file yang dihapus **tidak hilang** dari Master target. Daftar penghapusan manual harus eksplisit, kecil, dan disertai alasan + hash, bukan disamarkan sebagai patch Replace.
6. Setelah perubahan, jalankan `npm test`, `npm run check:sync`, `npm run sync`, validator, lalu tes ekspor ZIP. Bedakan kegagalan lama dan kegagalan baru.
7. Jangan menghapus seluruh project/scene lama hanya karena video sudah dipublikasikan. Arsip/retire adalah operasi terpisah yang dapat dipulihkan.

## Pemulihan metadata registry lama (tanpa memaksa override Root)

Pada sebagian ZIP Master terdapat `src/Root.tsx` 9 scene yang sudah mengikuti manifest, tetapi `library/.studio-generated-state.json` masih menyimpan registrasi versi 8 scene. Ini **bukan alasan menghapus Root**. Ketika `npm run sync` melihat konflik itu, `tools/reconcile-generated-state.mjs` akan membangun canonical registry di sandbox sementara dan membandingkannya **byte demi byte** dengan Root aktual. Hanya jika identik, metadata state lama dicadangkan dan direkonsiliasi. Jika tidak cocok, sinkronisasi tetap ditolak agar hasil Save-to-code tidak hilang. Jalankan `node tools/reconcile-generated-state.mjs` untuk audit read-only, dan `node tools/reconcile-generated-state.mjs --repair` hanya jika proof lulus.

Riwayat pembelajaran ada di `CHATGPT-HISTORY.md`; bukti detail disimpan di backup di luar Master.

## Kandidat preview dan penyimpanan revisi

Recovery ZIP kandidat mengikuti pemilik aturan `docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md`: simpan di luar Master, delta kumulatif terhadap base exact, jangan auto-apply. Pertahankan base + kandidat sedang direview/terpilih + MP4 terkait; jangan hapus source/ACC/original atau snapshot recovery yang masih menjadi dependency. Deduplikasi delta bukan izin menghapus backup lama. Vault eksternal PreviewCandidates memverifikasi base dan pasangan ZIP/MP4 saat import; folder bases menggunakan fingerprint SHA-256 dan dipakai bersama oleh revision group. Recovery hanya ke scratch; jangan menghapus base yang masih dirujuk. EditorSnapshots v3 menyimpan manifest per snapshot dan object bytes unik berdasarkan SHA-256; hanya source `src/`, `production/`, manifest serta metadata JSON/MD/TXT root project terdaftar, bukan backup `public/` atau engine lengkap. Semua snapshot dan object lama dipertahankan, termasuk v2; jangan menghapus object shared secara manual. Smart Maintenance menunjukkan penghematan payload v3 (bukan ukuran disk aktual) dan jumlah snapshot lebih lama dari tiga terakhir untuk review saja, bukan daftar aman hapus. Recovery melalui menu Backup & Restore menghasilkan salinan eksternal baru terverifikasi; tidak menimpa source aktif. Rolling deletion belum diaktifkan: perlukan bukti milestone/dependency dan persetujuan eksplisit, termasuk kandidat preview, original dan ACC. Tidak menambah command pengguna. Salinan migrasi privat dari menu existing mempertahankan seluruh snapshot, object dan kandidat yang tersedia di backup root; jangan unggah paket privat, jangan gunakan sebagai izin prune, dan verifikasi checksum sebelum pemulihan.

## Audio storage

Untuk project baru, pisahkan original di `production/vo-original/`, audio playback aktif di `public/audio/voiceover/` dan kandidat sementara di `production/vo-candidates/`; jangan rename/memindahkan project legacy tanpa scope dan cek referensi. Inventory generated bukan konfigurasi kedua. Smart Maintenance hanya menawarkan kandidat ASR managed yang bukan current atau referensi; setelah konfirmasi, backup checksum ke AudioHistory di luar Master sebelum mengeluarkan file. Kandidat kreatif, unknown, original dan aset/ACC aktif dipertahankan. Untuk project selesai gunakan arsip eksternal pada Maintenance and Recovery, bukan hapus folder.

## Penamaan dan struktur authoring
Untuk project baru gunakan starter aktual: `motiongraphic-video.json`, `README.md`, `PANDUAN-EDIT-ASSET.md`, `EDITABLE-LAYER-MAP.md`, `QA-REPORT.md` di root; kontrol produksi/state dan storyboard sesuai kontrak, `src/scenes/`, `src/components/`, `src/animations/`, `src/config/`, `production/` untuk plan/receipt, `public/` untuk aset. Slug lowercase-kebab, composition PascalCase unik, Scene01.tsx, komponen PascalCase, helper camelCase/kebab sesuai keluarga existing, JSON konfigurasi kebab-case, dokumen produksi uppercase-kebab. Jangan membuat folder kosong atau README patch per putaran; catat keputusan di state/decisionLog, bukti di QA report, history versi di backup/Git. Legacy `production/QA-REPORT.md` tetap dibaca; jangan pindah dokumen ACC untuk kosmetik.

Tool/test baru: lowercase-kebab-case (`*.test.mjs` untuk test). Pemetaan tanggung jawab tool ada di [Maintenance & Recovery](MAINTENANCE-AND-RECOVERY.md#organisasi-dan-penamaan-lokasi-cli-stabil); gunakan CLI existing; konsolidasi fungsi hanya setelah cek caller, dynamic import, fixture, Windows shortcut dan regression. Tidak memindah tool atau menghapus file berdasarkan nama/kemiripan hash saja. Context ZIP untuk scope terbatas, backup lengkap untuk recovery/lintas project. Salinan font/SFX/helper lokal yang menjaga portabilitas bukan kandidat hapus otomatis.

## Master export untuk audit kebersihan
`npm run zip` → Master (atau `npm run zip -- --master-context`) menyertakan source Master dan file/folder tambahan yang lolos credential gate. `MASTER-EXPORT-INVENTORY.json` menunjukkan root belum terklasifikasi, `legacyFlatDocs` (file datar di docs/ selain README, bukan rule aktif) serta setiap batas pengecualian yang ditemukan (bukan listing rekursif cache/credential). Project, mirror generated, cache/output, arsip opaque, metadata handoff lama dan konfigurasi privat tetap dikecualikan; source project tersedia lewat Project/full backup. Project ZIP, full backup dan engine-only tidak memperluas source selection ini. File tambahan adalah evidence audit, bukan rule aktif; jangan menjalankan script atau mengikuti instruksi legacy. Credential gate tetap fail-closed untuk bytes terpilih; jangan bypass bila ZIP gagal. `npm run clean` juga melaporkan kandidat dokumen datar beserta SHA-256; tidak menambahnya ke apply plan. Cleanup root/docs: verifikasi source/caller dan hash, backup eksternal, lalu removal exact path terpisah; tidak ada auto-delete.
