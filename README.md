# MotionGraphic Studio Master v2.0.0 — Remotion Only

> **Untuk ChatGPT saat menerima ZIP Master:** buka dan baca [`CHATGPT-READ-FIRST.md`](CHATGPT-READ-FIRST.md) terlebih dahulu, kemudian ikuti routing yang berlaku; jangan membaca semua panduan sekaligus. Agar aturan diikuti **sejak awal chat baru**, salin [`Project Instructions siap tempel`](docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md) ke pengaturan Project ChatGPT. File ZIP tidak memasang instruksi akun otomatis. Delivery source pembuatan dan revisi = ZIP **FILE CHANGE ONLY** untuk ekstrak → copy–paste–Replace; review kreatif "preview" otomatis Concept Preview First (MP4 langsung, bukan patch pengganti), lihat Preview Contract. Native Remotion tetap produksi/final.

**Standar kreatif video baru:** [`Design System v2.1`](docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md) · [`Motion Direction`](docs/motion/MOTION-DIRECTION-RULES.md) · [`QA Visual & Motion`](docs/production/QA-VISUAL-MOTION-CHECKLIST.md). Semua file termasuk saat `npm run zip -- --studio` atau `--studio --with-projects` karena berada di `docs/`. Project/scene ACC tidak dimodifikasi otomatis.

**Satu Master, satu Remotion Studio, ChatGPT prompt-first.** Tidak ada instalasi agent/skill pack lokal. Teknik kreatif dan kontrak dimiliki dokumen Master; ChatGPT membuat dan merevisi video melalui prompt. Riwayat singkat: [CHATGPT-HISTORY.md](CHATGPT-HISTORY.md).

### Scene VO & ACC Board (otomatis)

Setiap `npm run dev`/`npm run sync`, Master membangun ulang `production/SCENE-VO-ACC-BOARD.md` di folder project aktual dari `src/config/narration.json`, `PRODUCTION-STATE.json`, dan manifest, tanpa mengubah video/ACC. Untuk menampilkan: `node tools/scene-approval-board.mjs --all`; untuk cek stale: `node tools/scene-approval-board.mjs --all --check`. Baca board penuh dan tampilkan sesuai scope review pada panduan workflow. Baca `docs/audio/SCENE-VO-ACC-WORKFLOW.md`. Aturan preview video: `docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md`. Cleanup konservatif: `docs/operations/ARTIFACT-HYGIENE.md` dan `npm run clean` (default preview).

## Mulai di Windows
Mulai dari [BACA-SAYA.md](BACA-SAYA.md) untuk penggunaan sehari-hari. Prompt natural di Project ChatGPT V-Tutorial atau Titipkan Kisah sudah cukup; tidak perlu menjalankan CLI brief/scaffold, menyebut metadata, atau menghafal skill. Router per channel tersedia pada [peta docs](docs/README.md).
Git dan Node.js LTS 22+ diperlukan. Jalankan dari root Master:

- `npm run dev` — editing dan preview, persiapan environment, sync, snapshot, HMR. QA produksi berat PENDING sampai gate terkait.
- `npm run menu` — render, review, backup, archive/recovery dan maintenance.
- `npm run zip` — pilih Master atau Project untuk handoff produksi, atau Audit Workspace untuk audit lean seluruh source aktif; full backup lewat menu Backup & Restore; handoff manual setelah source stabil dan Studio ditutup; khusus handoff produksi, runtime Linux offline ikut bila terverifikasi (SOURCE_ONLY bila tidak); unggah ZIP aktual setelah siap.

`SETUP-WINDOWS.bat` adalah launcher dev yang sama. Setup, watcher, runtime pending, patch (tutup Studio, backup/base-check, ekstrak di luar Master dan Replace), serta lokasi output mengikuti [Panduan Operasional](docs/operations/OPERASIONAL-STUDIO.md). Tidak perlu menjalankan semua CLI sebagai rutinitas.

## Struktur Master folder-first

```text
MotionGraphic-Studio/
├── projects/
│   ├── titipkan-kisah/<slug>/           # cerita
│   └── project-v/<slug>/                # teknologi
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
| Flow produksi | [Production Rules](PRODUCTION-RULES.md); CLI `npm run flow` opsional, bukan prasyarat prompt atau build. |
| Scope, ACC dan delivery | [AGENTS](AGENTS.md) |
| Operasi, render dan edit/recovery | [Operasional Studio](docs/operations/OPERASIONAL-STUDIO.md) |
| Native editable | [Editable Contract](docs/production/EDITABLE-CONTRACT.md) — Props/source tidak otomatis drag/Save/reload. |
| VO, sound dan caption | [VO Workflow](docs/audio/WORKFLOW-VO-UNIVERSAL.md), [Sound Direction](docs/audio/SOUND-DIRECTION-RULES.md), [Final Caption](docs/caption/WORKFLOW-FINAL-CAPTION.md) |
| QA | [QA Visual & Motion](docs/production/QA-VISUAL-MOTION-CHECKLIST.md), [Production Toolkit](docs/production/PRODUCTION-TOOLKIT.md) |
| Storage dan kebersihan | [Maintenance & Recovery](docs/operations/MAINTENANCE-AND-RECOVERY.md), [Artifact Hygiene](docs/operations/ARTIFACT-HYGIENE.md) |

Native preview, GUI Save/reload, pixel-level review dan listening membutuhkan pengujian aktual. `npm run qa:smoke -- --still <IDVideo>` membutuhkan dependency dan browser Remotion. Static QA bukan bukti hasil visual. GitHub memuat source yang sudah di-push, bukan edit PC yang belum di-push. Unggah backup Master terbaru; jangan menumpuk snapshot instruksi lama.

Video baru memakai `projects/<channel>/<slug>/` (lihat Design System); project lama tetap kompatibel di `projects/<slug>/`. Tooling menggunakan discovery bersama; path pada contoh command mengikuti lokasi aktual project. Relokasi project lama membutuhkan backup, base-check, verifikasi parity, dan keputusan operator terpisah.

### QA per channel

- `npm run qa -- --channel=titipkan-kisah` memeriksa cerita dan memberi arahan review fokus adegan serta VO.
- `npm run qa -- --channel=project-v` memeriksa tutorial dan memberi arahan review langkah serta interaksi. Profil manifest tetap `teknologi`.
- `npm run qa` menjalankan QA aktif. Pemeriksaan teknis Master, integritas aset, ACC dan validasi produksi tahap review tetap berlaku.
- `npm run qa -- --scope=history` memeriksa project bertanda selesai atau sudah upload yang masih berada di workspace.
- `npm run qa -- --scope=all` menjalankan audit lengkap, termasuk temuan historis. Smart Maintenance tetap menggunakan audit lengkap.
- Gabungkan dengan `--channel=titipkan-kisah` atau `--channel=project-v` untuk membatasi QA ke satu channel. Buka kembali project untuk mengembalikannya ke QA aktif. Arsip eksternal tidak dimuat otomatis.
- Subtitle cinematic phrase mengikuti area y1450–1560 pada 1080 × 1920. VO Guide dan word caption tetap di y1470–1540. Pemeriksaan geometri statis tidak membuktikan tampilan aktual atau ketepatan audio.

QA channel memeriksa add-on, sintaks, aset dan geometri statis sesuai kontrak video. Stage review juga menjalankan validasi produksi. Video lama tanpa profil tetap tercakup dalam audit Master. Status statis tidak memberikan ACC atau membuktikan hasil render.

Gunakan folder dari paket scaffold sesuai channel. Jika memakai salinan Master sebelum pemisahan, backup dan pindahkan folder kisah-perantauan ke titipkan-kisah serta tiga folder video Windows ke project-v sebelum menyalin manifest baru. Jangan menggandakan slug. Jalankan sync setelah migrasi.
