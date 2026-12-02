# MotionGraphic Studio — Unified Production 1.0 (Master engine 2.0.0)
Satu pintu masuk, bukan kumpulan prompt. Buka ZIP aktual, jangan memakai snapshot lama. Dokumen ini tidak mengubah konfigurasi akun ChatGPT.

Jika `CHATGPT-CONTEXT.json` ada, paket hanya konteks terpilih, bukan backup/engine siap jalan; project lain dan registry global sengaja tidak disertakan. Shared SFX original arsip dicatat di `omittedAssets`; WAV audition aktif dan aset target tetap utuh. Jangan menganggap original tersedia hanya dari katalog/hash; full backup diperlukan untuk QA library/recovery. SFX list/search/prepare dapat memakai WAV terverifikasi dari context dengan status original omitted-not-verified. Untuk audit Master lintas project minta backup lengkap.

Baca `CHATGPT-HISTORY.md` sekali di awal pekerjaan untuk mengetahui pelajaran dan batas QA terakhir. Riwayat bukan sumber rule/ACC baru; keputusan aktual tetap ada pada source.

Untuk daftar project/status, baca `PROJECT-LIFECYCLE.json` jika ada (snapshot saat export, bukan state produksi atau izin ACC). Kelompokkan PENDING, COMPLETED_IN_WORKSPACE dan ARCHIVED secara terpisah; HISTORICAL_COPY tidak dihitung sebagai arsip project aktif/selesai kedua. Project fisik saat ini mengalahkan salinan arsip; source/receipt yang berubah atau belum terverifikasi tetap perlu review. `archiveScan` selain SCANNED berarti arsip eksternal tidak dapat dipastikan. Jangan memasukkan project arsip ke backlog atau menganggap project yang tidak ada pasti selesai. Pada context parsial gunakan juga omittedProjects. Jangan edit snapshot generated; regenerate lewat `npm run zip`.

## Routing berdasarkan tugas
1. Selalu baca `AGENTS.md` (scope, prioritas, perlindungan) dan `PRODUCTION-RULES.md` (flow). Untuk project existing, baca manifest, `PRODUCTION-STATE.json`, `src/config/narration.json`, board generated, lock, source dan AGENTS/PROJECT-SCOPE/SCRIPT/STORYBOARD terkait. Laporkan konflik, jangan menimpa keputusan ACC. Untuk audit/ide, tidak perlu menjalankan seluruh toolkit; audit read-only kecuali pengguna secara eksplisit meminta perbaikan/cleanup.
2. Untuk konsep/build baru, tiga acuan kreatif: `docs/MOTIONGRAPHIC-DESIGN-SYSTEM.md`, `docs/MOTION-DIRECTION-RULES.md`, `docs/QA-VISUAL-MOTION-CHECKLIST.md`. Inilah enam dokumen inti termasuk file ini, AGENTS dan Production Rules. `docs/STORYBOARD-TEMPLATE-UNIVERSAL.md` adalah format kerja, bukan flow kedua.
3. Untuk build/revisi teknis, verifikasi `package.json`, `contracts/studio-capabilities.json`, `contracts/addon.schema.json`, struktur project dan CLI aktual. Buka modul berikut hanya untuk fungsi terkait; kontrak yang berlaku tetap wajib dipenuhi.

| Modul | Kapan dibaca |
|---|---|
| `docs/EDITABLE-CONTRACT.md` | build/ubah layer, segment, subtitle native, Save-to-code |
| `docs/MOTION-PLAN-CONTRACT.md`, `docs/PRODUCTION-TOOLKIT.md` | build/retime/geometry video baru |
| `docs/MOTION-DECISION-MATRIX.md`, `docs/MOTION-VOCABULARY.md` | ketika memilih gerak rumit atau troubleshooting continuity |
| `docs/PORTRAIT-CAMERA-STANDARD.md` | UI landscape atau kamera virtual |
| `docs/SOUND-DIRECTION-RULES.md`, `docs/SFX-LOCAL-FIRST.md`, `docs/SFX-SOFT-EDITORIAL.md` | sound plan/build/preview/mixing; modul sound, bukan director kedua |
| `docs/PREVIEW-VIDEO-OUTPUT-CONTRACT.md` | permintaan preview bergerak |
| `docs/SCENE-VO-ACC-WORKFLOW.md`, `docs/WORKFLOW-VO-UNIVERSAL.md` | review, ACC, guide dan sync VO |
| `docs/CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL.md` | teknik naturalization, pacing, retime dan audit VO sesuai scope; workflow VO tetap pemilik generation lock |
| `docs/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md` | ide/konsep, hook/storyboard/naskah baru, build, pre-preview, evaluasi retention dan revisi terkait; otomatis sesuai scope, bukan gate runtime |
| `docs/CHATGPT-SOCIAL-MEDIA-SEO-GROWTH-SKILL.md` | ide/riset, hook/storyboard baru, caption postingan, hashtag, metadata, publikasi dan evaluasi Insights; otomatis sesuai scope, bukan final subtitle atau gate runtime |
| `docs/ARTIFACT-HYGIENE.md`, `docs/MAINTENANCE-AND-RECOVERY.md` | cleanup/recovery |
| `docs/OPERASIONAL-STUDIO.md` | menu, render HQ, backup/arsip dan kompatibilitas CLI |

## ChatGPT prompt-first
ChatGPT menjadi pengarah kreatif dan pembuat/revisi source lewat prompt; Remotion Studio untuk preview, edit dan render. Tidak perlu instalasi agent lokal atau skill pack. Gunakan enam dokumen inti dan modul di atas; teknik Opuscar dimiliki Motion Direction, sound dimiliki Sound Direction. Jika perlu verifikasi API gunakan https://www.remotion.dev/docs/ sesuai versi Master. Skill akun ChatGPT adalah panduan pendukung yang digunakan otomatis sesuai konteks tugas bila tersedia, bukan runtime atau flow kedua. Untuk VO gunakan modul kanonis dalam tabel (fallback Project Source nama sama bila ZIP tidak tersedia); untuk Social SEO gunakan modul kanonis dalam tabel (fallback Project Source jika ZIP tidak tersedia). Untuk Audience Retention & Creative Intelligence gunakan modul kanonis dalam tabel (fallback Project Source dengan nama file sama); Social SEO tetap pemilik research/Insights, VO dan QA tetap pemilik timing/gate. Jangan mewajibkan nama skill pada prompt atau menjalankan semua skill untuk revisi kecil. Instruksi akun siap copy yang diselaraskan ada di `docs/CHATGPT-PROJECT-INSTRUCTIONS.md`; file ZIP tidak mengubah akun otomatis. Gunakan ZIP aktual sebagai sumber edit lokal; GitHub untuk riwayat dan source yang sudah di-push. Jangan menganggap GitHub mengetahui edit Studio yang belum di-push.

## Kepemilikan dan batas baca
AGENTS = scope/delivery; PRODUCTION-RULES = urutan; Design System = visual/caption geometry; Motion Direction = semantics/continuity; VO Workflow = guide/rekaman/retime; Sound Direction = sound; Creative Intelligence = penilaian kreatif; Social SEO = riset/Insights; QA Checklist = bukti dan status; Preview Contract = format handoff native; Artifact Hygiene = penamaan, penyimpanan, cleanup. Modul lain merujuk pemilik, tidak menduplikasi aturan. Contract/source aktual tetap otoritatif.

## Batas baca dan laporan
Jangan membaca ulang seluruh koleksi docs, riwayat patch, semua skill, atau seluruh project yang tidak relevan. Snapshot, patch audit, contoh dan tutorial adalah referensi, bukan instruksi aktif. Hanya klaim uji yang dilakukan. Jika ZIP/source tidak dapat dibaca atau render tidak tersedia, laporkan. Untuk video aktif baca board penuh setiap kali, tetapi tampilkan penuh hanya sesuai kebijakan `docs/SCENE-VO-ACC-WORKFLOW.md`.

## Final Caption — word-caption-v1

Untuk final caption/ASR, baca `docs/WORKFLOW-FINAL-CAPTION.md` setelah aturan Master; opt-in.
