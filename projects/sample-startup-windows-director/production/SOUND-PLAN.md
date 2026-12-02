# SOUND PLAN — legacy preview, canonical playback (2 Desember 2026)

Sound belum ACC. Source sebelum patch diputar oleh Sequence scene; sekarang satu SoundCueTrack template Master pada full dan segment. `showSfx:true`, `sfxGain:1` default. Gain diubah di metadata agar sama dengan **volume source lama**, bukan menurunkan/menguatkan bunyi. End frame inklusif. WAV asli tetap byte-identik. S03 composite hanya satu playback dari frame 1335 hingga 1634, dengan peristiwa Win+R pada 1409, Enter pada 1540 dan typing di antaranya (anchor source, bukan onset akustik terverifikasi). S04 composite satu playback 1635–1904, anchor copy 1693. Tidak ada bunyi baru, musik, atau VO.

| ID | Scene | Aksi | Window absolut | Impact | Gain | Status | File/alasan |
|---|---|---|---|---|---|---|---|
| s01-answer | S01 | Jawabannya BISA! muncul | 677–689 | 677 | -13.979 dB | ready | audio/sfx/soft_editorial_tick.wav |
| s01-tutorial | S01 | Slide cara tutorial masuk | 732–744 | 732 | -16.478 dB | ready | audio/sfx/soft_editorial_tick.wav |
| s02-right_click | S02 | Klik kanan file Excel | 985–988 | 985 | -14.895 dB | ready | audio/sfx/single_click_realistic.wav |
| s02-more | S02 | Show more options | 1071–1074 | 1071 | -15.918 dB | ready | audio/sfx/single_click_realistic.wav |
| s02-desktop | S02 | Desktop create shortcut | 1210–1213 | 1210 | -14.895 dB | ready | audio/sfx/single_click_realistic.wav |
| s02-minimize | S02 | Minimize Explorer | 1268–1271 | 1268 | -16.478 dB | ready | audio/sfx/single_click_realistic.wav |
| s03-win-r | S03 | Composite legacy WAV: Win+R, typing shell:startup, Enter (one playback) | 1335–1634 | 1409 | -0.915 dB | ready | audio/sfx/scene03-preview-cues.wav |
| s04-vo-copy-paste | S04 | Keyboard copy and paste shortcut into Startup (composite 9s track) | 1635–1904 | 1693 | -1.938 dB | ready | audio/sfx/scene04-preview-cues.wav |
| s05-result-omit | S05 | Login and Excel auto-launch | 1905–2090 | 1905 | — | omit | Draft review; no fake click or unreviewed asset. Consider CC0 motion texture after VO. |
| s05-cta-omit | S05 | Question and comment CTA | 2091–2294 | 2091 | — | omit | Draft review; keep narration focus until sound audition. |
| s06-cover-omit | S06 | Silent mini-demo and hero | 2295–2444 | 2295 | — | omit | Maintain silent cover decision. |

S01 auto-open tanpa klik palsu; S02 legacy click asal internal/derived belum mempunyai provenance CC0 recorded yang cukup untuk production v2.4. S03/S04 composite tetap untuk continuity preview, tidak dinyatakan physical recording atau natural. Omit S05 sementara; S06 silent. Aset CC0 baru dipilih melalui audition sesuai aksi setelah VO/timing stabil. Right-click recorded belum tersedia dalam indeks HunteR; jangan substitusi synthetic atau single-click sebagai klik kanan final. SoundImplementationContract tidak diaktifkan sampai provenance/receipt dan review sesuai Master; track canonical digunakan sebagai persiapan kompatibilitas. Interactive Sound Review memerlukan native MP4 SFX OFF; jika tidak ada, audition WAV tanpa motion context. Tidak ada listening/ACC baru.
