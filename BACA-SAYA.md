# MotionGraphic Studio — cukup prompt natural dan tiga command

**Mulai di Project ChatGPT yang sesuai:** V-Tutorial untuk teknologi, Titipkan Kisah untuk cerita penonton; satu Master di PC. Contoh: "Buatkan video cara sharing printer tanpa Wi-Fi" atau "Buat cerita anak rantau yang merindukan ibunya". Untuk revisi cukup sebut bagian yang kurang bagus; untuk preview minta lihat video; ACC diberikan eksplisit pada bagian yang disetujui. ChatGPT membaca ZIP aktual, memilih modul dan menyiapkan source/QA sesuai Production Rules. Tidak perlu form, nama skill, slug, metadata atau command scaffold.

| Command dari root Master | Kapan dipakai |
|---|---|
| `npm run dev` | Buka Studio untuk editing/preview. |
| `npm run zip` | Tutup Studio dahulu. Pilih **Master** untuk sistem/rule atau **Project** untuk video target; pilih **Audit Workspace** untuk Master + semua project aktif tanpa cache/mirror atau QA/runtime. Unggah ZIP terbaru secara manual ke Project ChatGPT yang sesuai. |
| `npm run menu` | Dashboard project, render, sound, QA, ZIP, backup/restore, Google Drive & Git, maintenance dan informasi sistem. |

**FILE CHANGE ONLY:** tutup Studio → backup + cek base hash → ekstrak di luar Master → copy isi ke root dan Replace → `npm run dev` untuk editing atau `npm run zip` untuk handoff. ZIP normal otomatis sync output generated yang aman sebelum static gate; jika ada konflik native Props, rekonsiliasi lewat dev. Tidak ada auto-apply atau installer tambahan. Jika hanya ingin konsep/preview, jangan menerapkan patch sebelum diminta/disetujui.

Pindah PC: menu **Google Drive & Git → Buat salinan pindah komputer**, pilih disk eksternal privat, verifikasi salinan di PC baru; jangan unggah salinan privat. Clone terpisah untuk Git history, jangan overwrite source yang berbeda. Hubungkan kembali Drive bila diperlukan.

PC baru: Git + Node.js LTS 22 (minimum 22.16.0) atau 24 + npm 10–12, clone repository, masuk root, jalankan `npm run dev` (atau `SETUP-WINDOWS.bat`). Jangan jalankan npm run install atau npm audit fix --force. Command lain, termasuk `npm run flow`, tetap tersedia sebagai alat opsional/diagnostik; bukan langkah harian.

Jika static QA gagal saat ZIP, paket DIAGNOSTIC tetap dibuat untuk scope terkait, dengan `CHATGPT-HANDOFF-REPORT.json`. Kirim paket itu; jangan reset project. Cache offline Linux bila terverifikasi; SOURCE_ONLY bukan native render siap. Full backup melalui menu Backup & Restore; Master context bukan backup lengkap. `npm run doctor` hanya jika diagnosis diperlukan. Detail: [Operasional Studio](docs/operations/OPERASIONAL-STUDIO.md), [Production Rules](PRODUCTION-RULES.md), [Preview Contract](docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md). Git tidak membawa edit lokal belum di-push. Jangan hapus project, ACC atau backup.

**Supaya revisi tidak berputar (Titipkan Kisah):** sebelum storyboard ChatGPT mengirim tiga baris Kunci Rasa; balas "ya" atau koreksi. Saat merevisi, tulis per catatan: (1) di mana, scene atau detik; (2) yang terasa sekarang; (3) yang ingin terasa; (4) yang jangan diubah. Contoh: "Detik 36–46 terasa terburu-buru padahal bagian paling berat. Ingin ada jeda sebelum kalimat Bapak. VO dan scene lain jangan diubah." Satu putaran untuk satu masalah utama. Jika dua putaran belum cocok, minta ChatGPT berhenti dan menjelaskan akar masalahnya.
