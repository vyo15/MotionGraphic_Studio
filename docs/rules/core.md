# Aturan bersama · MotionGraphic Studio

Gunakan satu Master dan satu runtime Remotion. Baca ZIP aktual mengikuti preflight `CHATGPT-READ-FIRST.md`, `CHATGPT-HISTORY.md`, `AGENTS.md` dan `PRODUCTION-RULES.md`. Riwayat hanya membantu diagnosis. Ikuti prioritas dan perlindungan AGENTS jika ada konflik. Laporkan konflik yang memengaruhi pekerjaan.

## Pilih satu paket

- Video baru mengikuti §1A Production Rules. Permintaan eksplisit didahulukan, lalu default Project ChatGPT, lalu konteks brief. Simpan `channelProfile` yang sudah jelas di manifest saat membuat source. Baca `aturan.md` hanya dari direktori yang terdaftar di `channelRouting.rulesByProfile` dalam `contracts/studio-capabilities.json`. Bila ambigu, ikuti prosedur klarifikasi atau DRAFT §1A. Jangan merangkai path dari nilai yang tidak dikenal.
- Profil channel mengatur tujuan cerita. Style dan teknik per beat mengikuti brief. Baca hanya bagian universal dan bagian yang berlaku pada modul teknis. Contoh, preset, CTA, instruksi suara dan tolok ukur dari profil lain tidak berlaku. Audit lintas profil boleh membandingkan keduanya.
- Revisi mengikuti manifest, state, decisionLog, narration, board, lock dan source aktual. Jangan memindahkan video lama, menyimpulkan channel dari nama folder, menerapkan default baru secara retroaktif atau memproses ulang VO ACC. Jika identitas lama tidak jelas, pakai aturan bersama dan keputusan video yang tersedia.
- Lima tahap kreatif suatu profil merangkum pekerjaan §2. Pertahankan tujuh tahap teknis, satu storyboard dan satu sumber timing. Jangan membuat form wajib, timeline atau jalur ACC tambahan.

## Scope dan bukti

Ide menghasilkan konsep. Audit hanya baca. Revisi terbatas pada target dan sambungan yang terdampak. Terapkan Concept Preview First dan QA sesuai scope. Setelah dua putaran tanpa kemajuan untuk temuan yang sama, hentikan percobaan dan ikuti diagnosis di QA Checklist bagian Anti-loop. Bukti pengukuran, listening dan ACC dicatat terpisah. Jaga izin, privasi dan hak penggunaan aset.

Video baru di `projects/<channel>/<slug>/`. Registrasi lewat sync/dev. Jangan edit registry, mirror atau board hasil generator. Sebelum delivery, cek base, backup dan bukti scope sesuai AGENTS. Kirim satu ZIP FILE CHANGE ONLY berisi file baru dan berubah relatif root. Laporkan pengujian aktual dan keterbatasan. Gunakan `npm run dev` untuk editing, `npm run zip` untuk handoff, `npm run menu` untuk render, QA dan pemeliharaan.
