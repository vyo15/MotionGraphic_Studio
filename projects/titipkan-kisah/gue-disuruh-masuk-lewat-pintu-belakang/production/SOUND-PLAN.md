# Sound DRAFT - Perspective

| Cue | Scene | Objek | Aksi | Impact frame | Event | Skala | Intent | Keputusan | Alasan |
|---|---|---|---|---:|---|---|---|---|---|
| front-gathering-bed | S01 | S01 - Ambang pintu | Suasana acara jauh dari jalur samping dan kaca | 0 | hold | small | foley | ready | Walla CC0 difilter ketat, sumber ruangan jauh dari posisi narator; turunkan lagi 8 dB. Belum ada listening/VO aktual. |
| front-helmet-contact | S01 | S01 - Ambang pintu | Helm ditopang sambil melangkah | 30 | hold | small | silent | omit | Helm tidak berbenturan, tidak menambah efek ketuk dekoratif; langkah memakai cue footfall tersendiri. |
| ojol-s01-footfall-1 | S01 | S01 - Ambang pintu | Kontak telapak kaki kiri F6 | 6 | contact | small | foley | ready | Kontak sinkron dengan data S01_FOOTFALLS; rekaman sepatu ubin, transien terukur, audition pendengaran pending. |
| ojol-s01-footfall-2 | S01 | S01 - Ambang pintu | Kontak telapak kaki kanan F22 | 22 | contact | small | foley | ready | Kontak sinkron dengan data S01_FOOTFALLS; rekaman sepatu ubin, transien terukur, audition pendengaran pending. |
| ojol-s01-footfall-3 | S01 | S01 - Ambang pintu | Kontak telapak kaki kiri F38 | 38 | contact | small | foley | ready | Kontak sinkron dengan data S01_FOOTFALLS; rekaman sepatu ubin, transien terukur, audition pendengaran pending. |
| ojol-s01-footfall-4 | S01 | S01 - Ambang pintu | Kontak telapak kaki kanan F54 | 54 | contact | small | foley | ready | Kontak sinkron dengan data S01_FOOTFALLS; rekaman sepatu ubin, transien terukur, audition pendengaran pending. |
| ojol-s01-footfall-5 | S01 | S01 - Ambang pintu | Tumpuan terakhir dan mulai pivot F69 | 69 | contact | small | foley | ready | Kontak sinkron dengan data S01_FOOTFALLS; rekaman sepatu ubin, transien terukur, audition pendengaran pending. |
| inside-gathering-bed | S02 | S02 - Rumah acara | Suasana acara teredam - inside | 150 | hold | small | foley | ready | Walla CC0 difilter ketat, bukan dialog; level rendah. Penilaian listening belum dilakukan. |
| cup-return-contact | S02 | S02 - Rumah acara | Cangkir kembali ke permukaan setelah gerak tamu | 280 | hold | small | silent | omit | Frame kontak dan material meja harus dibuktikan. Jangan pakai suara cangkir pecah atau pop. |
| side-occlusion | S03 | S03 - Pintu belakang | Suasana acara teredam - threshold | 483 | hold | small | foley | ready | Walla CC0 difilter ketat, bukan dialog; level rendah. Penilaian listening belum dilakukan. |
| side-walla-extra | S03 | S03 - Pintu belakang | Suasana acara teredam - side | 550 | hold | small | foley | ready | Walla CC0 difilter ketat, bukan dialog; level rendah. Penilaian listening belum dilakukan. |
| route-footsteps | S03 | S03 - Pintu belakang | Lintasan samping: satu atau dua tumpuan sepatu bila terbaca | 579 | hold | small | silent | omit | Potongan POV tidak otomatis membuktikan tumpuan atau material; jangan gunakan langkah berulang sembarang. |
| rear-occlusion | S03 | S03 - Pintu belakang | Suasana acara teredam - rear | 655 | hold | small | foley | ready | Walla CC0 difilter ketat, bukan dialog; level rendah. Penilaian listening belum dilakukan. |
| kitchen-empty-room | S04 | S04 - Percakapan dapur | Dapur belakang hening menunggu | 771 | hold | small | foley | ready | Rekaman room tone dipotong per scene dengan tail dan gain yang tercatat; pasang sangat rendah, bukan suara aktivitas, dialog, atau bukti kejadian. |
| kitchen-entry-steps | S04 | S04 - Percakapan dapur | Tamu memasuki ruang belakang | 857 | hold | small | silent | omit | Hanya satu langkah ringan bila tumpuan jelas dan cue rekaman cocok; posisi masuk saja tidak membuktikan kontak. |
| kitchen-interrupt-space | S04 | S04 - Percakapan dapur | Jaga pertanyaan dan interupsi tetap depan | 964 | hold | small | silent | omit | Tanpa aksen, voice proxy atau efek tekan; ucapan harus tetap menjadi informasi primer. |
| after-hold-silence | S05 | S05 - Diam di dapur | Menahan hening sesudah ucapan | 1170 | hold | small | silent | omit | Tidak menambah suara helm atau riser; posisi helm bukan aksi sentuh baru. |
| night-room-tone | S06 | S06 - Istri berhenti | Suasana malam tertahan lalu istri masuk | 1410 | hold | small | foley | ready | Rekaman room tone dipotong per scene dengan tail dan gain yang tercatat; pasang sangat rendah, bukan suara aktivitas, dialog, atau bukti kejadian. |
| night-entry-steps | S06 | S06 - Istri berhenti | Istri masuk tanpa mendahului makna narasi | 1467 | hold | small | silent | omit | Tidak membunyikan tiap pergeseran; cue hanya jika tampak kontak kaki dan jenis lantai terverifikasi. |
| omit-cover | S07 | Cover - Judul akhir | cover judul ditahan dalam hening | 1800 | hold | small | silent | omit | Tidak ada VO, BGM, atau foley pada cover. |
| titipkan-kisah-d2 | S08 | Outro — Simbol percakapan | Logo Titipkan Kisah D2 | 1898 | reveal | small | reveal | ready | Gesekan kertas pada tanda kutip dan nada akhir saat nama tampil. |

## Audit 2026-12-21 — Original musical DRAFT
Di Ambang Pintu: Martabat dan penantian; musik menghilang saat tamu bertanya, mertua merendahkan dan jawaban terakhir. Tidak membocorkan motif istri. WAV original procedural, separate from D2, VO and SFX; global timing 1800 frame, controlled pauses in production/music/score.json, SHA256 36b4b5c14639c5da1f3f98e67f551a17679ef363098e3e1aa319a67b3ee5044c. Music toggle showMusic/musicGain; full and segment use same slice. RMS -31 dBFS measured, not perceived loudness. Listening/mix review and VO retiming pending; physical ambience gap not hidden by invented sounds. No original reference audio.


## Future perspective match (not mixed or heard)
Use one continuous, verified, non-intelligible gathering recording as the spatial reference, not a new loop at every cut.
- F0–149: front threshold; gentle 850–1,000 Hz low-pass and high-pass around 75 Hz, quieter than the inside reference.
- F150–482: open interior; ease into ~1.8–2.4 kHz in the first 8–12 frames. Keep the bed behind speech and never duplicate crowd voices as pasted-in lines. Place a ceramic contact only on the confirmed return frame and surface after picture is locked.
- F483–549: maintain the same crowd source while the host redirects him. At F550, begin attenuation and narrower top end through the side path (~700–850 Hz). At F655 rear threshold, drop further (~350–500 Hz) and fade to a stable rear room bed before the waiting beat. Use carry/crossfade, not an audible filter jump.
- F771–1169: stay in the rear room perspective. Keep interruption F964 unscored by any new effect. Add footsteps only on visible weight transfer or another clear spatial cue and where flooring matches the provenance.
- F1170–1409: no new Foley or emotional sound accent. F1410–1799: even, independent night room tone only if an appropriate real recording can be acquired and auditioned. F1800 cover silent; existing D2 cue unchanged.
Levels and filters above are starting points, not final gain values. No performed or measured mix for omitted cues. Existing procedural score continues unchanged; tune creative fades only after comparisons with actual VO.

S04 rear room and S06 night now use distinct bounded excerpts of one CC0 real house recording; technical provenance verified, playback listening pending. No party walla, cup or footstep was merged; candidate sources do not yet prove intelligibility or physical fit.

Update: CC0 walla 0684 is a low, double-filtered draft atmosphere on F0–770 only. Source is French group discussion; lowpass and measured attenuation do not establish intelligibility or listening approval. Room tone S04/S06; no walla S04 onward. No cup or steps; no contact match claim.
