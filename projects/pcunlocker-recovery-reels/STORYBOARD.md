# Storyboard — PCUnlocker

Current summary: Compact B, 1898 frames / 63.2667s. Earlier scene notes below are historical original keyframes; mapped timing and current cues in `production/compact-b-retime-receipt.json`.

| Scene | Durasi | VO | VO teks | Visual | Rekaman/sync | Final |
|---|---|---|---|---|---|---|
| S01 — Masalah & konflik | 0.00–4.27s | Password lupa, akun terkunci. | ACC | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S02 — Memory Gallery | 4.27–9.10s | Mana banyak file penting di dalamnya. Masa iya harus install ulang Windows? | ACC | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S03 — Respons | 9.10–13.10s | Eits, tenang dulu. Jangan buru-buru install ulang. | ACC | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S04 — Solusi | 13.10–17.87s | Kamu bisa coba aplikasi yang satu ini, namanya PCUnlocker. | ACC | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S05 — Persiapan | 17.87–26.13s | Caranya cukup simpel. Kamu tinggal download PCUnlocker, buat flashdisk bootable, lalu booting seperti biasa menggunakan flashdisk tadi. | DRAFT | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S06 — Demonstrasi | 26.13–31.63s | Setelah aplikasinya terbuka, kamu bakal melihat daftar akun lokal Windows yang terdeteksi. | DRAFT | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S07 — Pemulihan | 31.63–37.43s | Nah, di sini kamu tinggal pilih akun Windows kamu yang lupa password, lalu klik Reset Password. | DRAFT | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S08 — Konfirmasi | 37.43–41.77s | Setelah itu, kamu bisa masukin password baru, lalu klik OK. | DRAFT | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S09 — Restart | 41.77–46.77s | Kalau sudah berhasil, tinggal restart komputernya. | DRAFT | ACC (preview; native QA pending) | Playback placed / review | Belum |
| S10 — Hasil | 46.77–53.27s | Nah, sekarang kamu bisa coba login lagi. Nggak perlu install ulang, kan? | DRAFT | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S11 — CTA | 53.27–59.27s | Kalau kamu pernah lupa password Windows, waktu itu ngatasinnya gimana? Coba tulis di kolom komentar. | ACC | ACC_LOCKED_PENDING_NATIVE_QA | Playback placed / review | Belum |
| S12 — Cover Reels | 59.27–63.27s | Tanpa VO | none | ACC_LOCKED_PENDING_NATIVE_QA | Silent | Belum |

Scene 01: Dramatic F consistent UI; same full-blue geometry, lockout f102, hold to f149. Scene 02: Blue Reveal retained, gallery final pose by f85; centered slam f86–105, contact f93, restrained recoil, panel remains.

Scene 03: same gallery/panel pose; freeze f6–50 with large pause, stamp f51–64 and hold through f119. S04 Shape Match Transform ACC reference: carry stamped S03 at f0, collapse f0–13, isolate/center icon f0–18, morph f18–30, key f30–36, arrow f36–43; original vector f44 onward. Native continuity needs review. VO wording and scene durations unchanged; S01 guide timing only.

Scene 04: Icon Spotlight, Soft Scale-Up 92%→100% frame lokal 18–48; komposisi utama terpusat, nama muncul frame 81, fungsi frame 85, aksen frame 89. Logo vektor rekonstruksi dari referensi, bukan logo resmi vendor.

Scene 05: Soft Connected. Pose S04 ditahan, judul mereda, satu logo bertransformasi ke lembar ISO, beralih ke ilustrasi media, lalu laptop 720×434 px tanpa zoom. Subtitle cue 0–45/45–111/111–159/159–240. Ilustrasi recovery bukan UI aktual.

S06–10: UI tanpa laptop, lebar 960 px. S07–08: ukuran tombol stabil, highlight dan pointer Windows independen. Simulasi dengan akun contoh. Render native belum diuji.

**Unified Background (2026-11-25):** scene S02–S12 memakai dasar `#F7F7F5` dan radial putih 32% di 50% 42%, fade ke transparan pada 70%. S01 menjadi pengecualian full blue sesuai ACC preview D 2026-12-01. Shadow objek dan warna UI lain tetap. S10: desktop → Explorer → Memory Gallery; S11: bubble komentar dan ajakan; S12: cover LUPA PASSWORD WINDOWS?, logo SVG tiga layer, hold stabil frame 60–119. VO/durasi tetap. Preview source dan GUI native masih perlu QA.


**Dynamic Focus — plan ACC 2026-11-26 (S06–S09):** Camera viewport x50 y390 w980 h900; subtitle dan label tidak ikut zoom. S06 establish lalu fokus daftar; S07 carry pose, pan ke aksi, dialog reframe; S08 dialog stabil, UI belakang redup, kembali ke konteks; S09 fokus aksi lalu kembali ke fit sebelum login. Kamera memakai frame bersama mulai S06; posisi dan timing klik/SFX asli dipertahankan. Source kamera editable di `src/components/FocusCamera.tsx`; outline dan dim merupakan layer Interactive terpisah. Tidak ada perubahan VO, frame scene atau aset. S09 masih REVIEW native; S06–S08 lock UI tetap.

**Opening ACC 2026-11-26:** POV Hook + Connected Storytelling. VO/timing tetap; SFX preview lama dipertahankan, perlu sync/listening QA. Native camera dan Studio Save/reload belum diuji.

**S10 Relaxed Pacing V4 ACC (2026-11-26):** 303 frame; S09 login match, S10 input 0–66, desktop 66–114, Explorer 114–198, galeri/hold 198–303 (transition overlaps only at handoffs). Subtitle cue 0–150 / 150–303. CTA dan cover offset +123 frame; durasi masing-masing tidak berubah. File contoh, bukan jaminan pemulihan. Native QA belum dilakukan.

**CTA 04 + Opening Motion Revision ACC (2026-11-26):** S11 270 frame. Satu ilustrasi komentar, tiap bagian terpisah; VO 0–96 / 96–174 / 174–255, hold 255–270. Tipografi VO menjadi satu-satunya subtitle; frame transisi teks tidak tumpang tindih. Simbol kirim masuk lokal 181–215. S12 120 frame: carry CTA pose 269 melalui Freeze dan crossfade lokal 0–17, tiga SVG asli membentuk ikon, judul 36–60, nama 50–63, hold 63–119. Cover tanpa VO; outgoing CTA hanya pada awal handoff. Omit SFX kedua scene sesuai preview ACC. Total 73,1 detik, coverFrame 2163.

**Technical continuity revision — 2026-11-26 (review, not new ACC).** S06: local f0–11 opaque recovery laptop, f12 content switches inside screen, f12–36 uniform screen expansion, f34–46 label reveal; existing list camera cue f75 preserved. S07: camera reaches dialog-fit at local f154, opaque dialog scale-in f154–166, holds through f179. S08: opaque dialog settles/closes f128–136; dim recedes f128–140. S09: exclusive app/restart state at f58, camera returns to fit; restart text/spinner fade f112–124 before login background transition. S10: login controls fade f63–75 before opaque desktop; Explorer retains original timing; desktop shrinks/lifts f204–228 with late fade f220–228; five opaque gallery cards grow f208–246 (artwork emerges from Explorer), confirmation f248–264, hold through f302. S04/S11/S12: spatially separated outgoing fades, final ACC poses unchanged. Durations/VO unchanged (2193f). SFX retained, needs listening and recorded-VO alignment; no final approval.


**S05 → S06 — Style 01 Clean Match Cut ACC (2026-11-27; supersedes prior S06 screen-dive/opaque-screen handoff only).** S05 source/last pose unchanged. S06 local f0–3 carry exact S05 f239 (no outgoing subtitle or audio), f4 cut to opaque application, centered uniform scale 0.94→1 through f24 with ease-in-out, hold full window f24–75, original label reveal f34–46 and original Dynamic Focus f75 onward. No crossfade, blank state or dual UI. Existing S06 subtitle cue f0–75 / f75–180, original SFX omit, 180-frame duration and final camera pose unchanged. Camera group is a named Interactive target; child UI/text layers unchanged. Native Save/reload and render pending.

**Continuous Camera Flow — S07–S08 ACC (2026-11-27; supersedes prior S07–S08 camera/dialog timings only).** Shared camera holds through f276 (local S07 f96), reframe f276–326 (local S07 f96–146) in 50 frames, then holds at zoom 1.27 until S08 closing phase. S07 feedback f124–129–136–141, dialog group reveal f154–166. S08 close/dim f128–144; next camera pose unchanged. Subtitle, original artwork/cursor, click timing, audio and 2193-frame timeline unchanged. Native and audio QA pending.

**S09 Fixed Frame Restart — ACC preview 2026-12-01 (supersedes earlier S09 Dynamic Focus only):** local f0–57 fixed camera and app, f58–137 fixed identical panel with restarting spinner, f138–149 original login pose (direct cut); no zoom, no UI crossfade. S08/S10 and VO/duration unchanged. Native render/GUI pending.

**S10 Success Badge Celebration B — visual reference ACC 2026-12-02:** login/desktop/Explorer original; fixed Explorer through f302, large badge at f178, check draw f183–192, sparkle f190–209, hold result. Old gallery payoff superseded; VO and duration unchanged. S11 inherited frozen carry uses new S10 pose; no CTA source edit. Simulated result only; native QA pending.
