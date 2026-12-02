# PREVIEW VIDEO OUTPUT CONTRACT — MOTION GRAPHIC

**Trigger:** pengguna meminta `preview scene`, `lihat animasi`, `coba 5 style animasi`, `perbaiki transisi`, `coba video`, atau permintaan lain yang jelas menginginkan gerakan.

1. **Output utama wajib preview benar-benar bergerak** (MP4 yang bisa diputar; GIF bergerak boleh bila relevan dan kualitas mencukupi). Gambar statis bukan video dan tidak boleh menggantikan tanpa penjelasan.
2. Video preview scene menampilkan animasi dari timeline source yang dimaksud, dengan durasi, FPS, scene ID, dan path benar; bila revisi transisi tampilkan beat sebelum & sesudahnya agar continuity terlihat.
3. Jika diminta N alternatif style untuk **animasi**, hasil yang ditargetkan adalah N alternatif gerak, bukan N gambar diam. Jika user hanya meminta konsep/storyboard, gambar dapat menjadi acuan visual.
4. Bila rendering tidak tersedia/gagal, katakan jujur **preview belum berhasil**; berikan source/diagnosis yang tersedia. Jangan menyebut contact sheet, mockup, screenshot, atau kode sebagai hasil video siap tonton.
5. Lakukan cek file ada, probe durasi, FPS, resolusi, frame tidak kosong, teks tidak terpotong, transisi dan sound (jika relevan), serta uji playback jika tersedia. Bedakan dari cek source tanpa render.
6. Sertakan contact sheet frame asli per scene setiap satu detik dan frame akhir, plus frame rapat di sekitar aksi/transisi yang bermasalah, dengan timecode lokal/global. Preview dan contact sheet harus berasal dari kandidat yang sama; laporkan perbedaan wrapper, Props, preset, terhadap Studio. Remotion native adalah satu-satunya renderer produksi; prototype non-native yang diminta eksplisit bukan preview native, bukan bukti parity/ACC.
7. Preview tidak otomatis memberi ACC. Setelah pengguna menyatakan ACC, perbarui PRODUCTION-STATE.json + decisionLog melalui FILE CHANGE ONLY sesuai scope; board VO/ACC dibuat ulang oleh sync, tidak diedit atau dikirim sebagai patch manual.

Audio preview mengikuti `docs/SOUND-DIRECTION-RULES.md` dan `docs/SFX-LOCAL-FIRST.md`. Jika sound ditinjau, sertakan Interactive Sound Review HTML dari render scene SFX OFF yang sama, bukan pengganti MP4; ikuti Sound Direction v2.4.

## Animation preservation pada revisi
Ikuti ANIMATION PRESERVATION LOCK di AGENTS.md. MP4/GIF preview harus mempertahankan gerak asli di luar scope, bukan mengganti bagian bergerak dengan screenshot/fade dari gambar. Compositing frame video asli hanya boleh untuk prototype terbatas yang jujur; source final tetap editable. Bila native render gagal, laporkan; jangan klaim hasil identik tanpa pembandingan.

### Sound Review delivery
Untuk preview scene yang memiliki SFX untuk ditinjau, sertakan MP4 aktual + HTML **per scene** (bukan library global). Format referensi ACC: portrait motion di kiri, kontrol cue di kanan, Play motion + SFX, A/B, gain, Silent, ACC dan JSON. Gunakan generator existing melalui render menu `--mode scene --profile preview --sound-review` (lihat Sound Direction untuk kontrak dan fallback). Jika tidak ada cue untuk ditinjau, HTML tidak perlu. Jangan mengirim preview yang tidak dapat dimainkan sebagai hasil teruji.

### Native preview receipt (existing QA-REPORT)
Record source candidate SHA/scope, engine version, composition ID/full or segment offset and duration, resolved preset/Props (including VO/caption/SFX), output SHA/probe and playback/review status. Full and segment must be from same native source snapshot and visual preset; compare matching global frames at boundaries/actions with actual motion and sound. Do not substitute compositing/browser reconstruction or a different source after review. If source changes, receipt is historical until native recheck. Studio Save/reload is separate from source-editable; only actual GUI evidence can prove it. Runtime unavailable = DRAFT/diagnostic, not final or review-ready; no workaround bypassing platform policy.
