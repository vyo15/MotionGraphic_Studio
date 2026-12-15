# Sound direction V1 — DRAFT (S01–S13)

Original VoxCPM 4 WAV unchanged, global timing unchanged. Original project piano V14, printed envelope; V12 paper foley isolated from original stem with numerical validation. Opening music preserved through 12.30s then continuity ramp. Cover silent from frame 1810. No SFX on camera movement; no fake printer/phone call or crying. Synthetic local cue audition pending. `showMusic/musicGain` separate from `showSfx/sfxGain`.

| Scene | Intent / omission |
|---|---|
| S01 | Foley kertas V12 existing dipertahankan; mesin printer autentik belum tersedia. |
| S02 | Nostalgia foto: music bed, tidak ada aksi fisik baru. |
| S03 | Gerak lengan diberi tekstur kain terpisah; bunyi dompet/koin asli belum tersedia. |
| S04 | Kontras gaya hidup melalui score dan narasi; tidak ada aksi kontak jelas. |
| S05 | Getaran ponsel autentik belum tersedia; aksen pesan digital terpisah sebagai ilustrasi. |
| S06 | Ruangan sempit: VO dan music bed saja; ambience autentik belum tersedia. |
| S07 | Kontras kamar: tidak perlu efek cut. |
| S08 | Kehilangan dan penggantian barang bukan bunyi benturan; VO/score. |
| S09 | Gesekan surat memakai cue terpisah; tidak ada success chime. |
| S10 | Nada panggilan autentik belum tersedia; fokus pada VO dan penurunan musik. |
| S11 | Tidak memaksakan gebrakan/tangisan; tekstur kain terpisah lalu hening. |
| S12 | Refleksi: musik kembali lembut, tidak ada efek foto. |
| S13 | Cover silent: musik dan SFX berhenti sebelum frame 1810. |

| Cue | Start | Impact | End inclusive | Gain |
|---|---:|---:|---:|---:|
| Gerak lengan saat membuka dompet | 353 | 356 | 365 | -10 dB |
| Satu notifikasi pesan | 596 | 596 | 600 | -5 dB |
| Surat mulai diangkat | 1078 | 1078 | 1092 | -1 dB |
| Lengan bergerak menurunkan HP | 1413 | 1414 | 1424 | -10 dB |

Music envelope: struggle → contrast → hope at S09 → near silence S10 quotation → reflection S12 → silent cover. S04–S13 are legacy visual drafts; reconfirm physical cue alignment after shot revisions, not a new music redesign.

## Canonical cue inventory

| Cue | Scene | Objek | Aksi | Impact frame | Event | Skala | Intent | Keputusan | Alasan |
|---|---|---|---|---:|---|---|---|---|---|
| cue-01 | S01 | Opening — Surat beasiswa | Printer & packing | 0 | hold | medium | silent | omit | Foley kertas V12 existing dipertahankan; mesin printer autentik belum tersedia. |
| cue-02 | S02 | Opening — Foto keluarga | Foto keluarga | 142 | hold | medium | silent | omit | Nostalgia foto: music bed, tidak ada aksi fisik baru. |
| cue-03 | S03 | Opening — Dompet dan isi | Dompet dan koin | 304 | hold | medium | silent | omit | Gerak lengan diberi tekstur kain terpisah; bunyi dompet/koin asli belum tersedia. |
| sound-s03-cloth2 | S03 | Opening — Lengan dompet | Gerak lengan saat membuka dompet | 356 | move | small | transition | ready | Tekstur kain sintetis sangat lembut untuk lengan yang bergerak; bukan rekaman dompet/koin. |
| cue-04 | S04 | S04 — Abang — karakter soft | Abang | 430 | hold | medium | silent | omit | Kontras gaya hidup melalui score dan narasi; tidak ada aksi kontak jelas. |
| cue-05 | S05 | S05 — HP — satu notifikasi | Getar HP | 586 | hold | medium | silent | omit | Getaran ponsel autentik belum tersedia; aksen pesan digital terpisah sebagai ilustrasi. |
| sound-s05-subtle | S05 | S05 — HP — satu notifikasi | Satu notifikasi pesan | 596 | reveal | small | technology | ready | Aksen digital pendek saat UI pesan muncul; ilustrasi notifikasi, bukan rekaman ponsel asli. |
| cue-06 | S06 | S06 — Celah kamar | Kamar sempit | 696 | hold | medium | silent | omit | Ruangan sempit: VO dan music bed saja; ambience autentik belum tersedia. |
| cue-07 | S07 | S07 — Abang — karakter soft | Kamar luas | 807 | hold | medium | silent | omit | Kontras kamar: tidak perlu efek cut. |
| cue-08 | S08 | S08 — Motor — state | Hilang/pengganti | 885 | hold | medium | silent | omit | Kehilangan dan penggantian barang bukan bunyi benturan; VO/score. |
| cue-09 | S09 | S09 — Surat beasiswa | Surat | 1069 | hold | medium | silent | omit | Gesekan surat memakai cue terpisah; tidak ada success chime. |
| sound-s09-slide | S09 | Opening — Surat beasiswa | Surat mulai diangkat | 1078 | move | small | foley | ready | Gesekan kertas sintetis mengikuti awal pengangkatan surat. |
| cue-10 | S10 | Ending — HP Bapak | Telepon | 1180 | hold | medium | silent | omit | Nada panggilan autentik belum tersedia; fokus pada VO dan penurunan musik. |
| sound-s11-cloth4 | S11 | Ending — Lengan HP dan reaksi | Lengan bergerak menurunkan HP | 1414 | move | small | transition | ready | Tekstur lengan ringan, bukan benturan atau tangisan; hening setelahnya. |
| cue-11 | S11 | Ending — Lengan HP dan reaksi | Gebrakan meja | 1456 | hold | medium | silent | omit | Tidak memaksakan gebrakan/tangisan; tekstur kain terpisah lalu hening. |
| cue-12 | S12 | Opening — Foto keluarga | Refleksi | 1510 | hold | medium | silent | omit | Refleksi: musik kembali lembut, tidak ada efek foto. |
| outro-reflection-silent | S13 | Outro — Teks refleksi 1 | Reflection and final CTA hold | 1810 | hold | small | silent | omit | Reflection and CTA intentionally silent, no new music or VO. |
| outro-wyzowl-foley-paper-slide | S13 | Outro — Simbol percakapan | Quote entrance | 1991 | reveal | small | foley | ready | V9 reviewed concept: Quote entrance; original CC0 WAV and gain, frame-quantized cue. |
| outro-wyzowl-whoosh-medium-soft | S13 | Outro — Simbol percakapan | Outline drawing | 2023 | move | small | whoosh | ready | V9 reviewed concept: Outline drawing; original CC0 WAV and gain, frame-quantized cue. |
| outro-wyzowl-impact-light-soft | S13 | Outro — Simbol percakapan | Logo settles | 2042 | settle | small | impact | ready | V9 reviewed concept: Logo settles; original CC0 WAV and gain, frame-quantized cue. |
| outro-wyzowl-swish-soft | S13 | Outro — Teks brand Kisah | Wordmark convergence | 2054 | reveal | small | transition | ready | V9 reviewed concept: Wordmark convergence; original CC0 WAV and gain, frame-quantized cue. |


2026-12-15: Outro V4 adds four original CC0 cues at frame-quantized V9 offsets. Reflection/CTA hold and original cover remain silent. Story music/VO unchanged. Sound ACC not inferred.

V5 compact: cover unmounted; source music and VO unaffected, same four original cues shifted with logo; no new sound.
