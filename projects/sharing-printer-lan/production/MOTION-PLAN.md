**Status aktif 2026-11-30 — 2.415 frame / 80,50 detik / 9 segmen.** S01 129f; S02 IP Focus V2 native reconstruction; S05 359f; S07 CTA 2061–2235f; S08 2235–2415f. S06 tidak aktif: tanpa scene, VO, caption, SFX atau freeze dari S06. Transisi CTA hanya dari S05 (8f). Seluruh rekaman VO asli tetap disimpan. Sound dan caption review, native parity/GUI/render/listening belum diuji. Bagian lama di bawah adalah riwayat, bukan instruksi aktif.

# Motion direction

S01 dan S02: object reflow, hasil cetak, continuity dari pose akhir. S03: zoom host → Run → satu Control Panel shell tetap → page swap saat klik → state radio berubah → Save kembali ke Network Center. Camera/cursor keyframes: src/config/scene03-timing.json. Subtitle screen-space di luar world. Spatial plan menguji safe region dan sample fokus, bukan pengukuran DOM.


## Patch S04–S05 (2026-11-27)
- 540 + 450 frame; preview visual ACC, rekonstruksi native belum diuji. UI layer bernama di WindowsPrinterUI.tsx dan WindowsConnectUI.tsx; Topology05, Captions04/05; scene04/05-timing.json untuk cursor dan aksi. hostAddress Props untuk ketikan UNC; bila alamat berubah, sesuaikan juga label Explorer/instalasi dan IP pada S02. SFX hanya planned/omit.
- Nama layer per komponen di editable-blueprint.json. Dialog asli overlap parent disengaja. Scene 01–03 source tidak berubah.

## S06–08 (ACC referensi)
S06: carry frame akhir S05 → desktop → Notepad → dialog Print → selected EPSON → klik Print → topologi data LAN/USB → paper feed (clip path) → host power. S07: fade 17 frame, satu komposisi tanpa slide/getar/rotasi; bubble kiri keluar sebelum bubble kanan tumbuh, printer output, komentar typed prop dan send; subtitle tunggal. S08: fade 17 frame, cover skala 950/1080 × 1690/1920, mini-demo, hero title dan hold 108–179. Thumbnail global 3110. Fade uses Freeze so same JSX source at full/segment boundary. Motion/spatial QA metadata only; all 26 mock HTML sample frames evaluated and reviewed, not native render.

## V4 — historical opening
120f question, 84f response, 278f demo. Fade per frasa sesuai preview V4; hanya Wi-Fi? membesar. Demo Topology01 asli, mapping f=89+local/1.3 sampai 275, hold akhir. Match pose ke S02. Semua beat berikutnya +206f; CTA fade menonaktifkan subtitle lama. Cover hero global frame 3316.

V4 caption switch global frame 329; silent hold 448–481 (34f), narration silent beat eksplisit; posisi cue berikutnya sama.


## V10 — ACC referensi 2026-11-28
Opening 560f: Question 198f, Response 84f, Demo 278f; full 3395f (113,17s), 10 segmen. +78f untuk seluruh segmen/cue/guide setelah question; local timing, VO dan WAV tetap. Demo source asli +112px screen, headline mengikuti objek (gap referensi ~95px), S02 mengikuti V10 selama 36f (+112→+80px), lalu settle ke posisi asli sampai 78f. Silent hold demo frame 526–559, cover thumbnail lokal 179/global 3394. Native parity/GUI/listening pending. Lima teks baru (tiga tanda tanya, dua headline) + satu coral target; tidak ada raster bake.

## S02 V13 dan S03 Hybrid — ACC referensi
S02: headline PRINTER SHARING local 78–168f, JARINGAN YANG SAMA 168–329f; hold topik. S03: host +96px screen, Run +80px, UI +128px; settle frame 696–719 sebelum S04. KOMPUTER UTAMA / WIN + R, enam outline coral mengikuti world UI dan kamera. Keyframe aksi/cursor, guide dan WAV identik. Tidak menambah scene/durasi. Native QA pending.

**Update continuous VO ACC:** question 186f, opening 548f, full 3383f; VO kontinu mulai 212f hingga 382f (batas demo 270f); gap buatan 0f. Seluruh cue global setelah question -12f; local timing, WAV, gain, typing dan scene lain tetap. Angka sebelumnya riwayat. Hold question -12f review.

## S03 direct command ACC reference
Keycaps 84–128f; Win tekan 104–121, R 109–123, Run baru 129; command Style 13 130–348, typing 144–264, klik OK 349, Network Center langsung. Tail lama 315–719 diteruskan pada 401–805f, pose kedatangan kamera mengikuti preview ACC; menu ditahan sampai klik lama yang digeser; seluruh aksi setelah klik dipertahankan. VO intro 6–190f; 190–401f silent reading/action hold. Native render belum diuji.


## VO S02 — 2026-11-29
S02 VO 20261129: local topic 63–151f / 151–329f, topology icon 63–78f, network 151–167f, labels 191–207f, IP 234–254f. Original handoff and duration 330f preserved. Phrase anchors provisional.

## S03 VO tail — 2026-11-29
First 401f untouched; retime four menu beats only, local clicks 464/528/587/646, final frame 689. Full 3353f; S04+ local timing preserved. Provisional phrase anchors; native review pending.

**Riwayat — opening pacing review:** Q 100f, R 58f, demo 278f (global 158f), full 3241f (108,03s). Continuous VO start global 100f, no gap at demo boundary 158f, original WAV unchanged. S02–S08 local timing unchanged, all later starts/cues -112f. Cover hero 3240f. New timing pending review.

**Aktif — ACC preview S01–S02 dan subtitle rekaman (2026-11-29):** Q 100f, R 58f, demo 150f, S02 330f, S03 690f; full 3113f (103,77s). S02 global 308f, S03 global 638f, cover hero 3112f. Continuous VO start 100f dan split 158f tetap. LAN/paper cue global 192/241f. S02 guide sesuai preview; S03 guide satu baris, diam saat command/hold; S04–S07 guide tetap draft, S08 silent. Native QA, ASR baru dan Final ACC belum ada.

**V5 ACC preview — 2026-11-30:** S07 2061–2235f (174f), S08 2235–2415f; VO starts 2065f, ends 2210f, word/phrase timing unchanged. 8f soft S05-only fade, bubble/printer/reflow/typing retimed via composed motion map; CTA SFX +9/+68/+96/+153f, keyboard derived 49f CC0 excerpt, cover SFX -44f. Original VO, previous visual scene source and native layer names unchanged. No Sound/Caption/Final ACC; native render and listening pending.
