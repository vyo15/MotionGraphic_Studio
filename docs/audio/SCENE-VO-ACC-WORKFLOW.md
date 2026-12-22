# SCENE VO & APPROVAL BOARD — ATURAN OTORITATIF v1.0

**Berlaku untuk:** semua diskusi, revisi, preview dan build video pada MotionGraphic Studio. **Tujuan:** ChatGPT selalu membaca narasi lengkap per scene dan status keputusan, menampilkan sesuai scope, tanpa menebak apa yang sudah ACC.

## 1. Satu sumber untuk setiap fakta

| Fakta | Source of truth | Dilarang |
|---|---|---|
| Nama, jumlah, urutan, durasi scene | `motiongraphic-video.json` (segments, FPS, duration) dan scene source bila registrasi berbedanya perlu diverifikasi | Mengubah manifest hanya demi menyesuaikan dashboard |
| Kata-kata VO & beat frame | `src/config/narration.json` | Mengambil paraphrase AI sebagai VO resmi |
| ACC visual, teks, keputusan dan lock | `PRODUCTION-STATE.json` plus catatan ACC yang spesifik (bila ada) | Menandai ACC otomatis hanya karena preview dibuat |
| Riwayat keputusan | `PRODUCTION-STATE.json` → `decisionLog` (catatan spesifik yang sudah ada juga dibaca) | Menimpa keputusan lama tanpa persetujuan |
| Foto/MP4/SFX dan pengujian nyata | File hasil dan laporan QA yang benar-benar tersedia | Menganggap cue JSON membuktikan suara atau klaim render selesai |

`production/SCENE-VO-ACC-BOARD.md` adalah **view turunan yang digenerate**, BUKAN sumber keputusan keempat. Jangan edit langsung isi generated view untuk merevisi keputusan.

## 2. Baca penuh, tampilkan sesuai scope (Unified Production 1.0)
Selalu baca board, manifest, narration, state, lock/source terkait sebelum membahas video aktif. Tampilkan VO asli lengkap seluruh scene (termasuk silent/bridge) beserta timing dan empat status pada awal pembahasan project/berpindah chat, review keseluruhan, ACC milestone, VO Guide atau jika diminta. Pada revisi kecil/preview satu scene dalam chat yang sama, cukup target, VO asli target, timing, status dan dampak continuity tetangga; jangan mengulang seluruh board tanpa fungsi. Tidak mengurangi kewajiban membaca atau melindungi ACC. AGENTS project lama yang meminta tampilan penuh setiap giliran adalah format review legacy; aturan tampilan ini berlaku tanpa mengubah keputusan kreatif.

- `VO TEKS`: `DRAFT/REVIEW/ACC/LOCKED`, terpisah dari sudah/tidak direkam.
- `VISUAL`: `DRAFT/REVIEW/DIPILIH/ACC/LOCKED`. **DIPILIH belum otomatis LOCKED**.
- `REKAMAN/SYNC`: guide saja, sudah direkam, tersinkron, atau belum teruji. Jangan menyamakan VO Guide dengan rekaman.
- `FINAL`: hanya ACC jika persetujuan final eksplisit tercatat pada state/decisionLog atau bukti keputusan yang sah. QA/render PASS bukan ACC; status sumber legacy tetap ditampilkan dengan batas bukti aktual. Visual ACC saja bukan final.
- **Komponen tambahan:** tampilkan status Sound ACC per cue dan caption dari generated board jika tersedia/relevan. Pisahkan audio tersedia/rekaman ACC dari sync yang terbukti, serta arah musik/mix review dari Sound ACC dan FINAL ACC; bila state/receipt tidak memiliki status terpisah, gunakan bukti/catatan existing atau `BELUM TERBUKTI`, jangan menambah field/status schema atau menyimpulkan ACC. Empat kategori utama board tetap kompatibel; tambahan hanya penyajian review sesuai scope.
- `PERUBAHAN TERBUKA`: tulis scope revisi, keputusan yang masih DRAFT, apa yang tetap LOCKED, dan konflik metadata bila ada.

**VO Guide untuk record/generate:** selain tampilan VO asli, timing dan empat status di atas, aktifkan format `VOXCPM2 GENERATION GUIDE LOCK v1.0` di `WORKFLOW-VO-UNIVERSAL.md`. Paket generation lengkap per scene/continuous yang diminta, dengan Full Control Instruction, Target Text A/B/C, arah intonasi/gap, rekomendasi dan preflight karakter; silent tanpa generation. Permintaan record umum memakai default VoxCPM2, manual-only mengikuti arahan latihan tanpa setting TTS wajib. Scope kecil tetap target saja; milestone/awal chat tetap board penuh. Kandidat TTS tidak mengubah narration, state, ACC atau generated board.

Saat pengguna mengatakan `Scene N ACC`: **jangan mengubah isi naskah dan scene lain**. Tentukan komponen yang benar-benar disetujui dari milestone/feedback aktual; bila tidak jelas jangan menyimpulkan semua komponen ACC. Perbarui status scene yang disetujui dan `decisionLog` di `PRODUCTION-STATE.json` melalui FILE CHANGE ONLY; jalankan generator ulang. Jangan mengubah VO text approval jika yang di-ACC hanya visual, dan sebaliknya.

**Jika status ACC hanya ada dalam percakapan namun tidak tersimpan dalam ZIP terbaru:** sebutkan bahwa metadata ZIP mungkin tertinggal; minta dasar/konfirmasi hanya jika tidak ada bukti lain. Jangan diam-diam menganggap DRAFT sebagai final.

**Production Progress (view turunan):** generator existing merangkum baris visual ACC/LOCKED, VO/silent/beat hilang, stage manifest, status kontrak caption dan fingerprint Sound ACC; next action merujuk tahap Master, bukan gate atau state baru. Silent eksplisit tidak memiliki recording/sync; beat hilang bukan bukti silent. Klaim `recordingSync` per-scene legacy dan status global ditampilkan sebagai klaim sumber; baca notes/decisionLog dan WAV/receipt untuk rekonsiliasi ACC rekaman, baseline caption dan timing, tanpa inferensi dari kata bebas. QA-REPORT current, native, listening, GUI dan FINAL ACC tetap bukti terpisah. Tidak menghitung persentase kualitas atau mengubah state saat sync.

## 3. Alur PC dan auto-sync

- `npm run sync` atau `npm run dev` membaca project dan membuat/memperbarui `projects/<slug>/production/SCENE-VO-ACC-BOARD.md` dari sumber data, tanpa mengubah scene, VO, status, atau file registrasi secara manual.
- `node tools/scene-approval-board.mjs --all` menampilkan semua board ke terminal **read-only**.
- `node tools/scene-approval-board.mjs <slug>` menampilkan satu board read-only.
- `node tools/scene-approval-board.mjs --all --check` memeriksa board sudah mutakhir tanpa menulis.
- `node tools/scene-approval-board.mjs --all --write` memperbarui board saja; berguna setelah mengedit `PRODUCTION-STATE.json` secara sah.
- `node tools/scene-approval-board.mjs --all --json` menghasilkan struktur machine-readable untuk integrasi di masa depan.

**Catatan:** `npm run sync` menghasilkan board di **komputer pengguna**. ChatGPT di chat baru **tidak mendapat file PC tersebut secara otomatis**. Pengguna mengunggah ZIP Project terbaru bersama ZIP Master yang kompatibel, atau memakai connector yang benar-benar terhubung. ChatGPT wajib membacanya; aturan dalam ZIP saja tidak otomatis menjadi Project Instructions.

## 4. Perlindungan ACC dan konflik sumber

- Jika manifest menampung satu scene dengan beat Bridge, board boleh **memecah tampilan review** tanpa mengubah manifest atau timeline source. Contoh: Easy2Boot S02 memuat `BRIDGE02TO03`.
- Klasifikasi slot: beat baru boleh memberi `type: "bridge"` dengan `parentSceneId` ID manifest yang sah dan rentang frame di dalam induknya; `type: "scene"` menegaskan beat biasa. Label teknis legacy utuh seperti `BRIDGE02TO03` tetap didukung. Isi judul cerita seperti “Cuma pengantar” bukan penanda bridge. Metadata induk/rentang yang konflik atau overlap tidak dipecah dan tetap dilaporkan; review tidak mengubah manifest/narasi/ACC.
- Warning board tetap menyimpan pesan aslinya dan kode `warningDetails`: `APPROVAL_PENDING` menjaga pilihan visual tanpa mengubahnya menjadi ACC; `TIMING_CONFLICT` memicu review timing; `SOURCE_MISSING`/`SOURCE_CONFLICT`, `VO_UNVERIFIED`, dan `SOUND_UNVERIFIED` mengarahkan diagnosis masing-masing. Warning tidak dikenal tetap ditampilkan dan didiagnosis, bukan ditebak sebagai konflik timing.
- Jika narration/status/scene source tidak sinkron, tandai `PERIKSA`, jangan melakukan koreksi kreatif otomatis.
- ACC visual yang tersimpan untuk keseluruhan scene tidak menyatakan VO per beat sudah ACC.
- Jika file `PRODUCTION-STATE.json` tidak ada, beri status `BELUM TERBUKTI`, jangan buat ACC fiktif.
- Hindari reset status saat `npm run sync`; `PRODUCTION-STATE.json` baru hanya dibuat jika project belum punya.

## 5. Empat gate QA

1. **Data:** semua scene dan VO terlihat; timing tidak tumpang tindih/hilang; cover tanpa VO/subtitle benar; audio outro mengikuti Sound Direction.
2. **Editorial:** status tidak tertukar, keputusan ACC tidak berubah; catatan per-scene akurat.
3. **Teknis:** generator idempotent (run kedua tidak mengganti board bila tidak ada perubahan), `npm run sync` berhasil, ZIP include board.
4. **Visual/Audio:** preview MP4 dan listening adalah uji terpisah, **bukan** otomatis lulus karena metadata benar.

## 6. Delivery revisi

Revisi video/Master selalu ZIP **FILE CHANGE ONLY** berisi path relatif root Master, tidak perlu menyalin ulang project utuh. Jika ada file yang mesti dihapus, perintah Replace tidak bisa menghapusnya: buat **daftar hapus manual** terpisah dengan alasan dan pemeriksaan konflik. Jangan membuat BAT/installer untuk delete otomatis.

## Final Caption - word-caption-v1 / cinematic-phrase-v2 untuk opt-in baru (v1 existing tetap didukung)

Caption ACC terpisah: board derived membaca DRAFT/NEEDS_REVIEW/ACC/STALE/FAIL dari native literal + receipt SHA. Jangan set FINAL ACC atau rekaman otomatis. Legacy tanpa opt-in ditampilkan LEGACY; bukan penolakan baseline ACC atau izin migrasi. Lihat `../caption/WORKFLOW-FINAL-CAPTION.md`.
