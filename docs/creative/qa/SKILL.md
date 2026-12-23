---
name: qa
description: Diagnosis visual dan pembagian tugas per adegan untuk Titipkan Kisah ketika pengguna memanggil qa, sendiri atau bersama peran lain.
---

# qa

Gunakan [checklist QA master](../../production/QA-VISUAL-MOTION-CHECKLIST.md) dan bukti yang tersedia. Pertahankan enam lensa, severity, aturan ACC dan QA-REPORT existing. Tidak ada laporan atau gate kedua.

## Saat dipanggil bersama sutradara

Baca [sutradara](../sutradara-titipkan-kisah/SKILL.md) dan satukan hasil dalam satu jawaban kepada pengguna, tanpa simulasi percakapan antar-agent. Kenali juga nama di akhir keluhan, urutan terbalik dan “scane”. Jangan meminta pengguna menjelaskan teknik atau memilih pelaksana.

1. **Sutradara** menjelaskan rasa yang dituju dan satu rangkaian kejadian konkret yang bisa dibayangkan. Pertahankan arahan yang sudah bagus. Jika maksudnya jelas, langsung gunakan.
2. **qa** membandingkan niat dengan bukti. Sebutkan apa yang sudah berhasil, penyebab paling mungkin dan dampaknya bagi penonton. Bedakan observasi, dugaan dan hal yang belum diuji. Dari satu gambar jangan menyimpulkan timing, audio atau gerak sepanjang video.
3. **Pembagian tugas** sebut siapa dipanggil dahulu dan alasannya. Per akar masalah sebut satu penanggung jawab, detail yang harus diubah, apa yang dijaga, dan bukti keberhasilan. Baca panduan pelaksana terkait. Urutkan menurut ketergantungan. Tutup dengan satu contoh perintah siap pakai jika membantu. Untuk pertanyaan “gimana” berhenti di arahan. Jika diminta mengerjakan, lanjutkan sesuai scope dan periksa ulang.

## Menentukan pelaksana

- Maksud, kejadian atau motivasi belum jelas → sutradara. Jika arahan sudah tepat, pertahankan.
- Wajah terlalu rinci, siluet, desain benda, material, cahaya, atmosfer atau warna → [visdev](../visdev/SKILL.md).
- Orang berpose menghadap kamera, tatapan tidak bertemu, skala, posisi, perspektif, occlusion atau gerak POV → [layart](../layart/SKILL.md).
- Desain benar tetapi mesh/path, rig atau transform rusak → sebut pekerjaan teknis dan komponen terkait. Pose benar tetapi ritme kaku → arahkan ke pengerjaan animasi. Jika audio atau cut penyebabnya, gunakan jalur suara atau editing Master. Jangan mengklaim pelaksana otomatis tersedia.
- Bila beberapa gejala punya satu sebab, gabungkan. Bila ragu, tentukan pemeriksaan pembeda sebelum meminta redesign. Bandingkan desain acuan dengan frame dan playback, telusuri source bila tersedia. Minta riset sesuai masalah pada pelaksana terkait.

Contoh S02 bila tamu tampak berpose. layart memutar bahu dan pandangan ke lawan bicara serta mengatur celah gorden. visdev mengurangi detail wajah sambil menjaga ciri istri. qa memeriksa apakah percakapan terbaca tanpa suara, istri dikenali sebelum perhatian berpindah ke pintu, dan narator tetap di luar. Gunakan contoh hanya untuk konteks yang sesuai.

Untuk review aktual cek frame relevan, batas shot, playback tanpa suara lalu dengan audio, ukuran HP dan regresi setelah revisi. Catat bukti sebelum/sesudah di laporan existing sesuai scope. Jangan nyatakan lolos tanpa bukti.
