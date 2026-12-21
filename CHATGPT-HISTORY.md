# Riwayat singkat MotionGraphic Studio — baca sebelum produksi
Status: engine 2.0.0 / Remotion 4.0.549. Ini memori pembelajaran, bukan flow/rule/ACC kedua. Aturan berlaku ada di CHATGPT-READ-FIRST.md dan pemilik modul. ACC per-video tetap di PRODUCTION-STATE.json + decisionLog. Log patch lengkap sebelum ringkasan ini ada di riwayat Git, bukan bahan baca wajib.
## Fakta yang masih berlaku
- Satu Master dan satu runtime Remotion, tanpa editor, agent atau renderer kedua. Delivery selalu satu ZIP FILE CHANGE ONLY root-relative: backup, cek base hash, tutup Studio, ekstrak di luar Master, lalu Replace. Dev adalah pintu harian.
- Concept Preview First: MP4 konsep non-native untuk review kreatif. Native render tetap gate produksi. Rekonstruksi, hasil statis dan preview tidak membuktikan ACC, parity native, listening atau Save/reload.
- GitHub hanya memuat source yang sudah di-push. Timeline, manifest dan narration harus menutup durasi yang sama. Project lama tidak dimigrasikan dan ACC tidak direset.
- Sound: library lokal CC0 dan pilihan pengguna (KEEP/DROP) diutamakan, bytes aset asli tidak diubah, sintetis bukan rekaman fisik. Caption final word-caption-v1 opt-in. Penutup D2 Titipkan Kisah memakai satu cue dengan ekor utuh.
- PC pengguna (Windows): FFmpeg/ASR/font perlu diverifikasi di PC. Runtime Windows, GUI native, render final dan listening tidak dapat dibuktikan dari sandbox Linux. Jangan melewati gate atau memaksa upgrade dependency.
- Router v4.1: `docs/rules/core.md` memilih satu paket channel. Lima tahap kreatif Titipkan Kisah (VO-led) dipetakan ke tujuh tahap teknis. Dua putaran tanpa kemajuan memicu diagnosis (Anti-loop di QA Checklist).
## Pelajaran yang mencegah revisi berulang
| Kesalahan terdahulu | Pencegahan / pemilik |
|---|---|
| Hook/CTA tidak nyambung; visual cuma mengulang VO | Uji beat aksi–reaksi–hasil dan handoff di Motion Direction; review preview bergerak. |
| Cursor meleset; UI terlalu kecil; teks/angka tertutup | Periksa hotspot, spatial plan dan safe zone pada frame aksi serta hold. Design System + QA. |
| Subtitle ganda atau terlambat; cover terlalu penuh | Design System dan narration sebagai sumber tunggal; cek cue/hasil crop. |
| Terlalu banyak SFX, suara sintetis dianggap natural | Sound Direction + Local-First + Soft Editorial; mouse fisik wajib rekaman sesuai aksi atau omit. Jangan mengubah bytes aset asli. Listening tetap wajib. |
| Layer terlihat tetapi Save/reload tidak terbukti | Editable Contract; uji native target nyata, jangan klaim 100% dari hitungan JSX. |
| Revisi menyentuh scene yang sudah ACC | Scope, state dan decisionLog; jangan reset ACC atau edit generated board. |
| Banyak rules/prompt dan test fixture copy list menjadi basi | Perbaiki satu pemilik aturan/komponen/test; CLI mengikuti dokumen resmi; fixture copy tool tree. |
| JSX di baris baru setelah `return` tanpa kurung diam-diam mengembalikan undefined | Kurung JSX pada return dan uji output komponen pada frame hold; PASS sintaks saja tidak cukup. |
| Titipkan Kisah: latar panjang sebelum klimaks, pembuka berupa kalimat sambungan | Aturan Titipkan Kisah tahap 2 dan Brief Emosi §2: uji pembuka tanpa kalimat sebelumnya, padatkan latar hanya sebelum naskah ACC bila sebab-akibat tetap jelas; setelah ACC ikuti Story Fidelity & VO Lock. |
| Titipkan Kisah: musik datar sepanjang video, ekor sunyi di akhir, jeda tidak terencana | Rencana Musik dan SFX: peta jeda, ducking terukur, listening terpisah. Angka seperti LRA hanya hipotesis, bukan gate. |
| Titipkan Kisah: penonton tidak merasa "aku tidak sendirian" | Aturan Titipkan Kisah bagian Audiens: satu kalimat untuk penonton setelah reaksi tokoh, tanpa mengubah naskah ACC. |
| Arah rasa belum disepakati sebelum storyboard, revisi berputar pada selera | Brief Emosi §0 Kunci Rasa: tiga baris, satu konfirmasi di chat. Revisi satu masalah utama per putaran. |
| Titipkan Kisah: wajah seragam, tangan/prop tidak berpijak, ekspresi dan subtitle sulit dibaca | Motion Direction First-pass human performance: benchmark S01 pilihan B (20 Des 2026), adaptasi emosi per beat, native A/B dan cek risiko sebelum full preview; bukan ACC otomatis. |
| Cinematic scene: kamera tepat tetapi pose tidak terbukti; title ke logo reset cahaya | Proof pose/shot/continuity di pemilik rules dan storyboard; sambungan frame aktual, jangan ganti state pada outro. Pilot Apa Mama Beneran Bangga 20 Des 2026, status draft. |
| Titipkan Kisah: ruang terbaca sebagai dekorasi, prop/callback berubah identitas, dan 0 FAIL teknis belum menunjukkan feel | Creative Intelligence: world before camera + visual intention; Storyboard: jejak aktivitas dan focal order; QA: lima diagnosis visual dan fresh recheck. Audit 5 project 21 Des 2026: 40 segmen, 5 render native, benchmark 0 FAIL, masih DRAFT; bukan ACC. |

## Cara merawat log
Catat hanya perubahan Master yang penting, kesalahan lintas video dan status bukti yang masih relevan. Ringkas/replace catatan yang sudah superseded, target maksimal 60 baris. Tidak menyimpan VO, storyboard, daftar seluruh file, atau ACC per-scene di sini. Simpan detail patch di backup atau riwayat Git di luar bahan baca wajib. Jangan catat hasil QA yang belum dilakukan.
- 2026-12-19: penyederhanaan riwayat; pelajaran lintas video dipertahankan, log patch teknis lama dihapus dari bahan baca wajib. Tanpa migrasi video atau perubahan ACC.
