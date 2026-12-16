# CURRENT V7 — Undertow V6 mix + Smart Gap
Active music `public/audio/music/story-score-v3-undertow.wav` (CC BY 4.0 attribution in music-v3-audition.json); unchanged gain and score. V7 only shifts VO/foley/cue timing; no cue asset or gain changes. Original files retained. Native listening pending.

# V3 Undertow — DRAFT music-only audition
User supplied MP3; original offset 0s; derivative with EQ, slow level adaptation, 2.5 dB duck, narrative fade/quiet and closing silence. Source, rights and SHA in music-v3-audition.json. Pacing V1 ACC and all non-music bytes preserved. Native and subjective listening pending.

# Current sound — Emotional Pacing V1
S11 [1402,1534), 24-frame emotional hold [1405,1429); S12 [1534,1786), VO/subtitle end 1776, 10-frame hold; S13 typography [1786,1876), S14 transparent animated logo [1876,1951). 1951 frames / 65.03 s / 14 scenes. Original VO recordings and caption wording/style preserved; existing score gain automated, original SFX assets retained and later cues shifted. Closing local animation unchanged. Concept B ACC for direction only; native parity/sync/final pending.
Active score: `public/audio/music/story-score-pacing-draft.wav`; derived VO: `public/audio/voiceover/s09-s11-pacing-draft.wav`. S11 fabric cue [1437,1448] inclusive, impact 1438, gain -10 dB. Other active cue timings unchanged. No new ambience/instrument/foley. `sound-cues.json` is active cue authority.

## Historical sound direction (not current timing)
# Sound direction — CURRENT V10 (DRAFT)

S12 [1510,1762), VO/subtitle end 1752, 10-frame hold; S13 typography [1762,1852), S14 transparent animated logo [1852,1927). 1927 frames / 64.23 s / 14 scenes. No zoom, no CTA, no additional SFX. Logo SVG absolute foreground z2; background z0, dim z1, brand z3. Font 109 px (formerly 112) for estimated safe area, optical center unchanged. No native parity or new ACC.

Original VO, cue bytes, gain and global score unchanged. PCM score already silent before frame 1810; no new logo sting. Full/segment music playback clamped to composition end (1927); no audible tail removed based on zero PCM at former end. Listening remains unverified.

## Canonical cue inventory (from sound-cues.json)

| Cue | Scene | Impact frame | Status | Target | Reason |
|---|---|---:|---|---|---|
| cue-01 | S01 | 0 | omit | Opening — Surat beasiswa | Foley kertas V12 existing dipertahankan; mesin printer autentik belum tersedia. |
| cue-02 | S02 | 142 | omit | Opening — Foto keluarga | Nostalgia foto: music bed, tidak ada aksi fisik baru. |
| cue-03 | S03 | 297 | omit | Opening — Dompet dan isi | Gerak lengan diberi tekstur kain terpisah; bunyi dompet/koin asli belum tersedia. |
| sound-s03-cloth2 | S03 | 345 | ready | Opening — Lengan dompet | Tekstur kain sintetis sangat lembut untuk lengan yang bergerak; bukan rekaman dompet/koin. |
| cue-04 | S04 | 419 | omit | S04 — Abang — karakter soft | Kontras gaya hidup melalui score dan narasi; tidak ada aksi kontak jelas. |
| cue-05 | S05 | 575 | omit | S05 — HP — satu notifikasi | Getaran ponsel autentik belum tersedia; aksen pesan digital terpisah sebagai ilustrasi. |
| sound-s05-subtle | S05 | 585 | ready | S05 — HP — satu notifikasi | Aksen digital pendek saat UI pesan muncul; ilustrasi notifikasi, bukan rekaman ponsel asli. |
| cue-06 | S06 | 690 | omit | S06 — Celah kamar | Ruangan sempit: VO dan music bed saja; ambience autentik belum tersedia. |
| cue-07 | S07 | 807 | omit | S07 — Abang — karakter soft | Kontras kamar: tidak perlu efek cut. |
| cue-08 | S08 | 885 | omit | S08 — Motor — state | Kehilangan dan penggantian barang bukan bunyi benturan; VO/score. |
| cue-09 | S09 | 1069 | omit | S09 — Surat beasiswa | Gesekan surat memakai cue terpisah; tidak ada success chime. |
| sound-s09-slide | S09 | 1078 | ready | Opening — Surat beasiswa | Gesekan kertas sintetis mengikuti awal pengangkatan surat. |
| cue-10 | S10 | 1180 | omit | Ending — HP Bapak | Nada panggilan autentik belum tersedia; fokus pada VO dan penurunan musik. |
| sound-s11-cloth4 | S11 | 1438 | ready | Ending — Lengan HP dan reaksi | Tekstur lengan ringan, bukan benturan atau tangisan; hening setelahnya. |
| cue-11 | S11 | 1480 | omit | Ending — Lengan HP dan reaksi | Tidak memaksakan gebrakan/tangisan; tekstur kain terpisah lalu hening. |
| cue-12 | S12 | 1534 | omit | Opening — Foto keluarga | Refleksi: musik kembali lembut, tidak ada efek foto. |
| v9-cover-omit | S13 | 1786 | omit | Cover — Judul 1 | No new SFX; existing score tail preserves emotional continuity. |
| v9-logo-omit | S14 | 1876 | omit | Outro — Simbol percakapan | No logo sting; existing score decays, then silence. |

## Historical sound direction (not active cue inventory)

# Sound direction — CURRENT 2026-12-16 (DRAFT, S01–S13)

Original VoxCPM 4 WAV unchanged, global timing unchanged. Original project piano V14, printed envelope; V12 paper foley isolated from original stem with numerical validation. Opening music preserved through 12.30s then continuity ramp. Story score ends at frame 1810; S13 compact outro has no VO/music bed, four existing logo cues and intentional silent reflection. No SFX on camera movement; no fake printer/phone call or crying. Synthetic local cue audition pending. `showMusic/musicGain` separate from `showSfx/sfxGain`.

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
| S13 | Compact emotional outro: story music berhenti frame 1810; reflection/CTA silent, empat cue logo existing; tidak ada title cover dalam timeline. |

| Cue | Start | Impact | End inclusive | Gain |
|---|---:|---:|---:|---:|
| Gerak lengan saat membuka dompet | 353 | 356 | 365 | -10 dB |
| Satu notifikasi pesan | 596 | 596 | 600 | -5 dB |
| Surat mulai diangkat | 1078 | 1078 | 1092 | -1 dB |
| Lengan bergerak menurunkan HP | 1413 | 1414 | 1424 | -10 dB |

Music envelope: struggle → contrast → hope at S09 → near silence S10 quotation → reflection S12 → intentional silence/brand cues S13. S04–S13 are legacy visual drafts; reconfirm physical cue alignment after shot revisions, not a new music redesign.

**Current evidence:** 21 canonical cue (8 ready/13 omit), QA statis PASS; 5 gap tetap perlu audition. Local recorded search untuk printer, wallet, coin, vibration, room-tone, phone tanpa exact match. A/B proxy kandidat B memperkuat dinamika bed tanpa mengganti VO/SFX; envelope dan hasil ukur ada di QA-REPORT CURRENT. Kandidat belum diapply, listening belum terverifikasi. `sound-cues.json` dan aset existing tetap sumber aktual; tidak menaikkan ACC.

## Canonical cue inventory

| Cue | Scene | Objek | Aksi | Impact frame | Event | Skala | Intent | Keputusan | Alasan |
|---|---|---|---|---:|---|---|---|---|---|
| cue-01 | S01 | Opening — Surat beasiswa | Printer & packing | 0 | hold | medium | silent | omit | Foley kertas V12 existing dipertahankan; mesin printer autentik belum tersedia. |
| cue-02 | S02 | Opening — Foto keluarga | Foto keluarga | 142 | hold | medium | silent | omit | Nostalgia foto: music bed, tidak ada aksi fisik baru. |
| cue-03 | S03 | Opening — Dompet dan isi | Dompet dan koin | 297 | hold | medium | silent | omit | Gerak lengan diberi tekstur kain terpisah; bunyi dompet/koin asli belum tersedia. |
| sound-s03-cloth2 | S03 | Opening — Lengan dompet | Gerak lengan saat membuka dompet | 345 | move | small | transition | ready | Tekstur kain sintetis sangat lembut untuk lengan yang bergerak; bukan rekaman dompet/koin. |
| cue-04 | S04 | S04 — Abang — karakter soft | Abang | 419 | hold | medium | silent | omit | Kontras gaya hidup melalui score dan narasi; tidak ada aksi kontak jelas. |
| cue-05 | S05 | S05 — HP — satu notifikasi | Getar HP | 575 | hold | medium | silent | omit | Getaran ponsel autentik belum tersedia; aksen pesan digital terpisah sebagai ilustrasi. |
| sound-s05-subtle | S05 | S05 — HP — satu notifikasi | Satu notifikasi pesan | 585 | reveal | small | technology | ready | Aksen digital pendek saat UI pesan muncul; ilustrasi notifikasi, bukan rekaman ponsel asli. |
| cue-06 | S06 | S06 — Celah kamar | Kamar sempit | 690 | hold | medium | silent | omit | Ruangan sempit: VO dan music bed saja; ambience autentik belum tersedia. |
| cue-07 | S07 | S07 — Abang — karakter soft | Kamar luas | 807 | hold | medium | silent | omit | Kontras kamar: tidak perlu efek cut. |
| cue-08 | S08 | S08 — Motor — state | Hilang/pengganti | 885 | hold | medium | silent | omit | Kehilangan dan penggantian barang bukan bunyi benturan; VO/score. |
| cue-09 | S09 | S09 — Surat beasiswa | Surat | 1069 | hold | medium | silent | omit | Gesekan surat memakai cue terpisah; tidak ada success chime. |
| sound-s09-slide | S09 | Opening — Surat beasiswa | Surat mulai diangkat | 1078 | move | small | foley | ready | Gesekan kertas sintetis mengikuti awal pengangkatan surat. |
| cue-10 | S10 | Ending — HP Bapak | Telepon | 1180 | hold | medium | silent | omit | Nada panggilan autentik belum tersedia; fokus pada VO dan penurunan musik. |
| sound-s11-cloth4 | S11 | Ending — Lengan HP dan reaksi | Lengan bergerak menurunkan HP | 1438 | move | small | transition | ready | Tekstur lengan ringan, bukan benturan atau tangisan; hening setelahnya. |
| cue-11 | S11 | Ending — Lengan HP dan reaksi | Gebrakan meja | 1480 | hold | medium | silent | omit | Tidak memaksakan gebrakan/tangisan; tekstur kain terpisah lalu hening. |
| cue-12 | S12 | Opening — Foto keluarga | Refleksi | 1534 | hold | medium | silent | omit | Refleksi: musik kembali lembut, tidak ada efek foto. |
| outro-reflection-silent | S13 | Outro — Teks refleksi 1 | Reflection and final CTA hold | 1810 | hold | small | silent | omit | Reflection and CTA intentionally silent, no new music or VO. |
| outro-wyzowl-foley-paper-slide | S13 | Outro — Simbol percakapan | Quote entrance | 1991 | reveal | small | foley | ready | V9 reviewed concept: Quote entrance; original CC0 WAV and gain, frame-quantized cue. |
| outro-wyzowl-whoosh-medium-soft | S13 | Outro — Simbol percakapan | Outline drawing | 2023 | move | small | whoosh | ready | V9 reviewed concept: Outline drawing; original CC0 WAV and gain, frame-quantized cue. |
| outro-wyzowl-impact-light-soft | S13 | Outro — Simbol percakapan | Logo settles | 2042 | settle | small | impact | ready | V9 reviewed concept: Logo settles; original CC0 WAV and gain, frame-quantized cue. |
| outro-wyzowl-swish-soft | S13 | Outro — Teks brand Kisah | Wordmark convergence | 2054 | reveal | small | transition | ready | V9 reviewed concept: Wordmark convergence; original CC0 WAV and gain, frame-quantized cue. |


2026-12-15: Outro V4 adds four original CC0 cues at frame-quantized V9 offsets. Reflection/CTA hold and original cover remain silent. Story music/VO unchanged. Sound ACC not inferred.

V5 compact: cover unmounted; source music and VO unaffected, same four original cues shifted with logo; no new sound.


### V4 voice-first audition (DRAFT)
- Exact V3 score excerpt, existing envelope/ducking and silence; track playback gain -8 dB, VO playback gain +3.5 dB, SFX unchanged. Original WAV bytes, cuts and frame timing unchanged. Full and segment entries updated consistently. Concept remux of existing S09–S12 visuals, source-aligned PCM proxy; native/browser gain parity and listening pending. No new ACC.


### V5 Undertow voice presence (DRAFT)
- User selects Undertow; gain refinements pending review. Relative to V4: music -1.5 dB additional, VO +0.5 to +1.2 dB via smooth global-frame gain anchors (narrative beat-based, not word alignment); no pitch, rate, PCM, score edit, SFX, captions, visual or timing change. Existing 24-frame silence retained. Full and segment use same gain curve. Original score and attribution unchanged. Preview is a remux of verified V4 Concept visual stream; numerical source-aligned mix, native playback and subjective listening pending. No new ACC on mix.


### V6 Undertow voice harmony (DRAFT)
- V5 full recovery and preview verified; Master PROJECT_CONTEXT SHA-256 dc1210308928d6e41fba68c6dbf0b2b9ee32618d90a96b7faab550a09a80461f. Prior receipt PARTIAL, targeted reread Sound Direction v2.6, VO Naturalization v1.2, full/segment playback, manifest/state/narration, scope and generated board (historical stale 1927 frame view, not edited).
- Playback-only gain micro-automation based on existing provisional narration beats and smoothed VO RMS; preserve V5 music, SFX, pitch, source PCM, timing, visual/subtitle, all ACC. V5 dialog gain unchanged frames [1287,1429), inserted silence [1405,1429) numerically identical. Direction changes and RMS corrections bounded -1.15 to +1.0 dB, no noise gate or compression of silence, no word-level alignment claims. Full/segment share global frame helper. Non-native remux identical V5 video stream; listening/native parity pending; no new ACC.
