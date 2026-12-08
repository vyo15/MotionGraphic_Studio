# MotionGraphic Studio Master v2.0.0 — Remotion Only

> **Untuk ChatGPT saat menerima ZIP Master:** buka dan baca [`CHATGPT-READ-FIRST.md`](CHATGPT-READ-FIRST.md) terlebih dahulu, kemudian ikuti routing yang berlaku; jangan membaca semua panduan sekaligus. Agar aturan diikuti **sejak awal chat baru**, salin [`Project Instructions siap tempel`](docs/CHATGPT-PROJECT-INSTRUCTIONS.md) ke pengaturan Project ChatGPT. File ZIP tidak memasang instruksi akun otomatis. Delivery source pembuatan dan revisi = ZIP **FILE CHANGE ONLY** untuk ekstrak → copy–paste–Replace; review kreatif "preview" otomatis Concept Preview First (MP4 langsung, bukan patch pengganti), lihat Preview Contract. Native Remotion tetap produksi/final.

**Standar kreatif video baru:** [`Design System v2.1`](docs/MOTIONGRAPHIC-DESIGN-SYSTEM.md) · [`Motion Direction`](docs/MOTION-DIRECTION-RULES.md) · [`QA Visual & Motion`](docs/QA-VISUAL-MOTION-CHECKLIST.md). Semua file termasuk saat `npm run zip -- --studio` atau `--studio --with-projects` karena berada di `docs/`. Project/scene ACC tidak dimodifikasi otomatis.

**Satu Master, satu Remotion Studio, ChatGPT prompt-first.** Tidak ada instalasi agent/skill pack lokal. Teknik kreatif dan kontrak dimiliki dokumen Master; ChatGPT membuat dan merevisi video melalui prompt. Riwayat singkat: [CHATGPT-HISTORY.md](CHATGPT-HISTORY.md).

### Scene VO & ACC Board (otomatis)

Setiap `npm run dev`/`npm run sync`, Master membangun ulang `projects/<slug>/production/SCENE-VO-ACC-BOARD.md` dari `src/config/narration.json`, `PRODUCTION-STATE.json`, dan manifest, tanpa mengubah video/ACC. Untuk menampilkan: `node tools/scene-approval-board.mjs --all`; untuk cek stale: `node tools/scene-approval-board.mjs --all --check`. Baca board penuh dan tampilkan sesuai scope review pada panduan workflow. Baca `docs/SCENE-VO-ACC-WORKFLOW.md`. Aturan preview video: `docs/PREVIEW-VIDEO-OUTPUT-CONTRACT.md`. Cleanup konservatif: `docs/ARTIFACT-HYGIENE.md` dan `npm run clean` (default preview).

## Mulai di Windows
Git dan Node.js LTS 22+ diperlukan. Jalankan dari root Master:

- `npm run dev` — editing, persiapan environment, sync, static gate, snapshot dan regression.
- `npm run prod` — preview cepat source yang sudah disinkronkan, bukan edit/Save/final QA.
- `npm run menu` — render, review, backup, archive/recovery dan maintenance.
- `npm run zip` — backup/handoff manual setelah source stabil dan Studio ditutup; runtime Linux offline ikut bila terverifikasi (SOURCE_ONLY bila tidak); unggah ZIP aktual setelah siap.

`SETUP-WINDOWS.bat` adalah launcher dev yang sama. Setup, watcher, runtime pending, patch (tutup Studio, backup/base-check, ekstrak di luar Master dan Replace), serta lokasi output mengikuti [Panduan Operasional](docs/OPERASIONAL-STUDIO.md). Tidak perlu menjalankan semua CLI sebagai rutinitas.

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

## Modul pemilik

| Kebutuhan | Sumber |
|---|---|
| Flow produksi | [Production Rules](PRODUCTION-RULES.md); `npm run flow -- --steps` membaca flow ini, `npm run flow -- --new "Judul"` hanya membuat brief. |
| Scope, ACC dan delivery | [AGENTS](AGENTS.md) |
| Operasi, render dan edit/recovery | [Operasional Studio](docs/OPERASIONAL-STUDIO.md) |
| Native editable | [Editable Contract](docs/EDITABLE-CONTRACT.md) — Props/source tidak otomatis drag/Save/reload. |
| VO, sound dan caption | [VO Workflow](docs/WORKFLOW-VO-UNIVERSAL.md), [Sound Direction](docs/SOUND-DIRECTION-RULES.md), [Final Caption](docs/WORKFLOW-FINAL-CAPTION.md) |
| QA | [QA Visual & Motion](docs/QA-VISUAL-MOTION-CHECKLIST.md), [Production Toolkit](docs/PRODUCTION-TOOLKIT.md) |
| Storage dan kebersihan | [Maintenance & Recovery](docs/MAINTENANCE-AND-RECOVERY.md), [Artifact Hygiene](docs/ARTIFACT-HYGIENE.md) |

Native preview, GUI Save/reload, pixel-level review dan listening membutuhkan pengujian aktual. `npm run qa:smoke -- --still <IDVideo>` membutuhkan dependency dan browser Remotion. Static QA bukan bukti hasil visual. GitHub memuat source yang sudah di-push, bukan edit PC yang belum di-push. Unggah backup Master terbaru; jangan menumpuk snapshot instruksi lama.
