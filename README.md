# MotionGraphic Studio Master v2.0.0 — Remotion Only

> **Untuk ChatGPT saat menerima ZIP Master:** buka dan baca [`CHATGPT-READ-FIRST.md`](CHATGPT-READ-FIRST.md) terlebih dahulu, kemudian ikuti routing yang berlaku; jangan membaca semua panduan sekaligus. Agar aturan diikuti **sejak awal chat baru**, salin [`Project Instructions siap tempel`](docs/CHATGPT-PROJECT-INSTRUCTIONS.md) ke pengaturan Project ChatGPT. File ZIP tidak memasang instruksi akun otomatis. Semua pembuatan dan revisi = ZIP **FILE CHANGE ONLY** untuk ekstrak → copy–paste–Replace.

**Standar kreatif video baru:** [`Design System v2.1`](docs/MOTIONGRAPHIC-DESIGN-SYSTEM.md) · [`Motion Direction`](docs/MOTION-DIRECTION-RULES.md) · [`QA Visual & Motion`](docs/QA-VISUAL-MOTION-CHECKLIST.md). Semua file termasuk saat `npm run zip -- --studio` atau `--studio --with-projects` karena berada di `docs/`. Project/scene ACC tidak dimodifikasi otomatis.

**Satu Master, satu Remotion Studio, ChatGPT prompt-first.** Tidak ada instalasi agent/skill pack lokal. Teknik kreatif dan kontrak dimiliki dokumen Master; ChatGPT membuat dan merevisi video melalui prompt. Riwayat singkat: [CHATGPT-HISTORY.md](CHATGPT-HISTORY.md).

### Scene VO & ACC Board (otomatis)

Setiap `npm run dev`/`npm run sync`, Master membangun ulang `projects/<slug>/production/SCENE-VO-ACC-BOARD.md` dari `src/config/narration.json`, `PRODUCTION-STATE.json`, dan manifest, tanpa mengubah video/ACC. Untuk menampilkan: `node tools/scene-approval-board.mjs --all`; untuk cek stale: `node tools/scene-approval-board.mjs --all --check`. Baca board penuh dan tampilkan sesuai scope review pada panduan workflow. Baca `docs/SCENE-VO-ACC-WORKFLOW.md`. Aturan preview video: `docs/PREVIEW-VIDEO-OUTPUT-CONTRACT.md`. Cleanup konservatif: `docs/ARTIFACT-HYGIENE.md` dan `npm run clean` (default preview).

## Mulai di Windows

Fresh clone: Git dan Node.js LTS 22+ sebagai prasyarat; dari root cukup `npm run dev` atau `SETUP-WINDOWS.bat`. Setup yang sama memasang dependency npm yang belum tersedia, menguji WinGet secara aktual, memasang FFmpeg/FFprobe jika perlu, dan memverifikasi keduanya sebelum menandai READY. Runtime yang gagal tetap PENDING; kebijakan IT, internet dan opt-out provisioning tetap dihormati. Lihat [Fresh clone / komputer lain](docs/OPERASIONAL-STUDIO.md#fresh-clone--komputer-lain).

Backup Master sebelum memasang patch. Untuk pekerjaan harian cukup `npm run dev`. Untuk melihat project yang sudah disinkronkan, gunakan `npm run prod` (preview cepat, tanpa regression, backup, sync atau watcher Master). Setelah patch/Save/perubahan aset, gunakan dev kembali. Prod bukan mode read-only native Studio dan bukan final QA. Instalasi dependency yang belum tersedia, sync, static gate, snapshot dan regression test sebelum sesi berjalan otomatis. Ekstrak FILE CHANGE ONLY di luar Master, backup dan cek base, lalu salin ke root Master. Untuk perubahan multi-file, tutup Studio dahulu agar tidak membaca source setengah tersalin. Jalankan kembali dev; watcher menangani perubahan source normal, registrasi, VO Guide dan mirror aset. Inbox lama hanya kompatibilitas arsip, bukan flow harian. Edit layer TSX biasa tetap hot reload.

Setelah source stabil, tutup Studio dan jalankan `npm run zip` bila ingin handoff: `../MotionGraphic-Studio-Backups/Master/MotionGraphic-Studio-Backup-v<versi>-YYYYMMDD-HHmmss.zip` dibuat manual (Master + project tanpa backup historis). Dev tidak membuat ZIP. Jika source/ASR sedang berubah atau gate gagal, ZIP sebelumnya dipertahankan. Upload ke ChatGPT setelah pesan **ZIP siap upload ke ChatGPT**; ASR_FAILED tetap dicatat sebagai belum tertranskripsi. Lihat [Panduan Operasional](docs/OPERASIONAL-STUDIO.md).

Render dari Studio atau menu. Untuk pekerjaan khusus (render Final Social HQ, arsip/pulihkan, backup, maintenance) gunakan `npm run menu`. CLI diagnostik tetap tersedia di package.json, bukan daftar perintah yang harus dihafal. Regression test dijalankan saat dev; render MP4, Save/reload dan listening QA tidak diklaim oleh startup.

## Struktur Master folder-first

```text
MotionGraphic-Studio/
├── projects/
│   └── <slug>/                          # setiap video dalam folder mandiri
├── src/                                 # komposisi, auto-generated saat sync
├── public/videos/                       # mirror aset dari project, jangan edit
├── library/catalog.json                # katalog auto-generated
├── library/.studio-generated-state.json # status internal sync
├── library/masuk/                       # kompatibilitas ZIP lama (bukan flow harian)
├── contracts/                           # manifest schema + capabilities untuk ChatGPT
├── templates/addon-starter/             # starter project baru (draft, contoh kerja)
├── docs/                                # SOP universal, VO & maintenance
├── tools/                               # alat Remotion, render, impor, audit, ZIP
├── tests/                               # tes regresi Remotion
└── package.json
```

**Render:** gunakan `npm run menu` → Render MP4 → Full Video / Scene Pilihan / Semua Scene → HQ / Preview Cepat. Full HQ memilih Final Social jika caption opt-in; legacy HQ adalah diagnostik, bukan final. Final gate wajib dan tidak ada fallback saat ditolak; scene default Preview Cepat. Lihat [Operasional Studio](docs/OPERASIONAL-STUDIO.md).

## Audio, editability, dan batas yang benar

**Sound Direction v2.4 — Living Editorial:** semua video baru menggunakan [`docs/SOUND-DIRECTION-RULES.md`](docs/SOUND-DIRECTION-RULES.md) untuk sound planning, efek relevan per aksi/transisi, kontinuitas antar-scene, voice-first mixing, SFX berlisensi, dan QA mendengar. Template baru memuat `templates/addon-starter/production/SOUND-PLAN.md`; ini tidak mengganti sound pada video ACC. Render & Review > Interactive Sound Review menyediakan Sound Audition Library dan Interactive Sound Review (MP4 normal + SFX-OFF + HTML offline); hasil pilihan JSON kembali ke ChatGPT untuk FILE CHANGE ONLY.

Audio sumber dipertahankan di masing-masing `projects/<slug>/public/`. Untuk mengatur voice-over dan musik, lihat [Panduan Operasional](docs/OPERASIONAL-STUDIO.md). Aturan produksi ada di [PRODUCTION-RULES.md](PRODUCTION-RULES.md).

Remotion Studio **tidak otomatis membuat semua node React draggable**. Layer `Interactive`, Properties/Props dan struktur masing-masing video menentukan apa yang bisa diedit secara visual. Layer dengan animasi/posisi computed belum tentu bebas drag-and-drop. Tidak ada editor voice-over waveform multi-track bawaan tambahan dalam paket ini. Editabilitas penuh tidak boleh diklaim tanpa pengujian per layer.

Backup dan output render disimpan sesuai [Maintenance](docs/MAINTENANCE-AND-RECOVERY.md).

Catatan batas uji: UI Remotion di Windows, drag/edit manual, dan render MP4 aktual memerlukan uji langsung di PC pengguna.

## Produksi dan pemeliharaan

- Flow resmi dan QA produksi: [PRODUCTION-RULES.md](PRODUCTION-RULES.md). `npm run flow -- --steps` membaca flow yang sama; `npm run flow -- --new "Judul"` membuat brief, bukan upload otomatis.
- Operasional dan editing: [docs/OPERASIONAL-STUDIO.md](docs/OPERASIONAL-STUDIO.md), [docs/EDITABLE-CONTRACT.md](docs/EDITABLE-CONTRACT.md), [docs/WORKFLOW-VO-UNIVERSAL.md](docs/WORKFLOW-VO-UNIVERSAL.md).
- Semua paket ChatGPT: FILE CHANGE ONLY, copy–paste–Replace setelah cek base hash dan backup. Tool import/patch lama hanya recovery kompatibilitas, tidak digunakan untuk produksi harian.
- QA bundle/satu frame: `npm run qa:smoke -- --still <IDVideo>` membutuhkan dependency dan Chromium Remotion. Render dan listening tetap perlu uji aktual.
- Project ChatGPT: ganti seluruh instruksi dengan [docs/CHATGPT-PROJECT-INSTRUCTIONS.md](docs/CHATGPT-PROJECT-INSTRUCTIONS.md). Unggah Backup Master bertanggal terbaru untuk sumber aktual, terutama jika edit Studio belum di-push. GitHub menyimpan riwayat dan source yang sudah di-push, bukan mirror live PC. Jangan unggah prompt/snapshot lama bersamaan.

**Setup komputer baru:** clone source yang sudah di-push, pastikan Git dan Node.js LTS 22+ tersedia, jalankan `npm run dev` (npm ci otomatis hanya bila dependency lockfile tidak lengkap/tidak cocok). Runtime, browser, model dan font dipersiapkan otomatis bila diizinkan; Smart Maintenance untuk repair. Lihat [Operasional Studio](docs/OPERASIONAL-STUDIO.md). Poppins utama, Manrope alternatif; Inter untuk informasi teknis dan guide legacy sesuai Design System. Font pack lokal dan OFL/hash diprovision hanya ke project compact-balanced-v1; project lama tidak berubah. Jika unduhan gagal, Studio lama tetap bisa dijalankan; project baru tanpa font valid hanya draft. Rujuk [Design System](docs/MOTIONGRAPHIC-DESIGN-SYSTEM.md).

### QA otomatis
Workflow harian: `npm run dev` (sync, gate statis, backup, regression test, Studio dan event sampling otomatis untuk project terinstrumentasi). Untuk full preview / full final / declared spatial, tutup Studio lalu render sesuai profil atau CLI diagnosis `node tools/auto-spatial.mjs <slug> sample|full|social`. Lihat `docs/PRODUCTION-TOOLKIT.md` untuk batas bukti, hasil dan diagnosis.

## Final Caption — word-caption-v1

Final Caption/Local ASR optional: [workflow](docs/WORKFLOW-FINAL-CAPTION.md). ChatGPT + ASR otomatis, native caption + social; Sound Review dalam Render & Review. Setup cache lokal; project lama legacy.
