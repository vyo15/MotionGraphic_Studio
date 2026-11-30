# Native Interactive layer map — Easy2Boot

## Inventaris source aktual — backup 2026-11-30 13:42:29

Kontrak tetap `studio-inline-v2` (legacy). Enam scene dan bridge visual ACC/LOCKED; 2467 frame / 30 FPS. Ini inventaris AST, bukan blueprint v4 atau bukti Save-to-code.

| Source | Call-site Interactive | Nama literal | Child teks literal langsung* |
|---|---:|---:|---:|
| components/EditableSvgLayer.tsx | 1 | 0 | 0 |
| components/NativeSceneLayers.tsx | 317 | 317 | 83 |
| components/Scene03MergedWorkflow.tsx | 49 | 49 | 26 |
| components/Scene06EditableIcons.tsx | 7 | 0 | 1 |
| components/SceneTextVO.tsx | 8 | 7 | 7 |
| components/SubtitleTrack.tsx | 17 | 17 | 17 |
| scenes/Scene01Problem.tsx | 30 | 30 | 11 |
| scenes/Scene02Solution.tsx | 25 | 25 | 11 |
| scenes/Scene02To03MatchMove.tsx | 5 | 5 | 4 |
| scenes/Scene05Boot.tsx | 5 | 5 | 4 |
| scenes/Scene06Closing.tsx | 22 | 20 | 9 |
| Total | 486 | 475 | 173 |

* Text/Div/Span/P dengan child JSX teks literal tanpa child ekspresi; termasuk call-site yang mungkin tidak aktif pada default Props. Bukan jumlah target native independen.

- 145 entri `defaultProps.layerOverrides` pada manifest; kontrol posisi, transform dan teks mengikuti implementasi masing-masing layer. Bukan 145 target native yang dibuktikan.
- 11 call-site memakai nama dinamis; 11 label literal muncul lebih dari sekali. Beberapa wrapper dipakai ulang dan bagian SVG berasal dari `DOMParser`/hasil frame. Gunakan Props/source untuk elemen tersebut; jangan menganggap setiap objek draggable atau setiap teks bisa Save-to-code.
- Preview/edit per segmen memakai komposisi S01–S06 yang ada. Uji pilih objek/teks, drag, Save, reload dan render pada salinan kerja sebelum mengklaim native editability. Jangan simpan perubahan uji ke source ACC.
- Status: legacy / NOT VERIFIED untuk target native v4; bukan kegagalan render. VO guide draft, belum direkam; final belum ACC. Tidak ada perubahan visual/timing/audio dalam pembaruan inventaris.

## Peta kelompok SVG historis

Daftar berikut adalah peta referensi lama, bukan nama layer yang dijamin muncul di Studio saat ini. Gunakan source aktual di atas dan Props sebagai rujukan utama.

## S01 (18 selectable groups)

- `S01-layer-01` — Latar editorial dan grid
- `S01-layer-02` — Header editorial
- `S01-layer-03` — Footer editorial
- `S01-layer-04` — A — aheadline
- `S01-layer-05` — A — adev
- `S01-layer-06` — A — afile
- `S01-layer-07` — B — bheadline
- `S01-layer-08` — B — bneeded
- `S01-layer-09` — B — bflash
- `S01-layer-10` — B — bwrong
- `S01-layer-11` — B — bsub
- `S01-layer-12` — C — cheadline
- `S01-layer-13` — C — cpanel
- `S01-layer-14` — C — ccursor
- `S01-layer-15` — C — cclick
- `S01-layer-16` — D — dheadline
- `S01-layer-17` — D — dpanel
- `S01-layer-18` — D — dstop

## S02 (20 selectable groups)

- `S02-layer-01` — Latar editorial dan grid
- `S02-layer-02` — Header editorial
- `S02-layer-03` — Footer editorial
- `S02-layer-04` — A — ahead
- `S02-layer-05` — A — progress
- `S02-layer-06` — A — noRedo
- `S02-layer-07` — A — stopRing
- `S02-layer-08` — B — btitle
- `S02-layer-09` — B — bbadge
- `S02-layer-10` — B — busb
- `S02-layer-11` — B — bside
- `S02-layer-12` — C — ctitle
- `S02-layer-13` — C — cusb
- `S02-layer-14` — C — isoWin10
- `S02-layer-15` — C — isoWin11
- `S02-layer-16` — C — isoLinux
- `S02-layer-17` — C — pcounter
- `S02-layer-18` — D — dtitle
- `S02-layer-19` — D — dpanel
- `S02-layer-20` — D — dtag

## S03 (28 selectable groups)

- `S03-layer-01` — Latar editorial dan grid
- `S03-layer-02` — Header editorial
- `S03-layer-03` — Footer editorial
- `S03-layer-04` — Penghubung dari scene sebelumnya
- `S03-layer-05` — A — aTitle
- `S03-layer-06` — A — aUsb
- `S03-layer-07` — A — panel dan elemen dasar
- `S03-layer-08` — A — aFolder
- `S03-layer-09` — A — file1
- `S03-layer-10` — A — file2
- `S03-layer-11` — A — aDone
- `S03-layer-12` — B — bTitle
- `S03-layer-13` — B — bExplorer
- `S03-layer-14` — B — bPointer
- `S03-layer-15` — B — bClick
- `S03-layer-16` — C — cTitle
- `S03-layer-17` — C — cWindow
- `S03-layer-18` — C — cDrop
- `S03-layer-19` — C — cFocus
- `S03-layer-20` — C — cPointer
- `S03-layer-21` — C — cClick
- `S03-layer-22` — D — dTitle
- `S03-layer-23` — D — dPanel
- `S03-layer-24` — D — dPointer
- `S03-layer-25` — D — dClick
- `S03-layer-26` — E — eTitle
- `S03-layer-27` — E — eProgress
- `S03-layer-28` — E — eFolder

## S04 (23 selectable groups)

- `S04-layer-01` — Latar editorial dan grid
- `S04-layer-02` — Header editorial
- `S04-layer-03` — Footer editorial
- `S04-layer-04` — Penghubung dari scene sebelumnya
- `S04-layer-05` — intro — introTitle
- `S04-layer-06` — intro — introExplorer
- `S04-layer-07` — intro — introPointer
- `S04-layer-08` — win10 — win10Title
- `S04-layer-09` — win10 — win10Win
- `S04-layer-10` — win10 — win10Flying
- `S04-layer-11` — win10 — win10Cursor
- `S04-layer-12` — win11 — win11Title
- `S04-layer-13` — win11 — win11Win
- `S04-layer-14` — win11 — win11Flying
- `S04-layer-15` — win11 — win11Cursor
- `S04-layer-16` — linux — linuxTitle
- `S04-layer-17` — linux — linuxWin
- `S04-layer-18` — linux — linuxFlying
- `S04-layer-19` — linux — linuxCursor
- `S04-layer-20` — final — finalTitle
- `S04-layer-21` — final — finalWindow
- `S04-layer-22` — final — extraFile
- `S04-layer-23` — final — finalChip

## S05 (28 selectable groups)

- `S05-layer-01` — Latar editorial dan grid
- `S05-layer-02` — Header editorial
- `S05-layer-03` — Footer editorial
- `S05-layer-04` — Penghubung dari scene sebelumnya
- `S05-layer-05` — stageA — titleA
- `S05-layer-06` — stageA — pcA
- `S05-layer-07` — stageA — pcScreenA
- `S05-layer-08` — stageA — usbFlying
- `S05-layer-09` — stageA — linkPulse
- `S05-layer-10` — stageB — titleB
- `S05-layer-11` — stageB — panel dan elemen dasar
- `S05-layer-12` — stageB — bootRows
- `S05-layer-13` — stageB — panel dan elemen dasar
- `S05-layer-14` — stageC — titleC
- `S05-layer-15` — stageC — panel dan elemen dasar
- `S05-layer-16` — stageC — highlightFolder
- `S05-layer-17` — stageC — panel dan elemen dasar
- `S05-layer-18` — stageD — titleD
- `S05-layer-19` — stageD — panel dan elemen dasar
- `S05-layer-20` — stageD — isoWin11
- `S05-layer-21` — stageD — bootAction
- `S05-layer-22` — stageD — loading
- `S05-layer-23` — stageE — titleE
- `S05-layer-24` — stageE — panel dan elemen dasar
- `S05-layer-25` — stageE — winLogo
- `S05-layer-26` — stageE — panel dan elemen dasar
- `S05-layer-27` — stageE — doneBadge
- `S05-layer-28` — Komposisi cursor

## S06 (18 selectable groups)

- `S06-layer-01` — Latar editorial dan grid
- `S06-layer-02` — Header dan footer
- `S06-layer-03` — Penghubung dari scene sebelumnya
- `S06-layer-04` — problem — problemTitle
- `S06-layer-05` — problem — oldUsb
- `S06-layer-06` — problem — needCard
- `S06-layer-07` — problem — repeatPanel
- `S06-layer-08` — multi — multiTitle
- `S06-layer-09` — multi — multiUsb
- `S06-layer-10` — multi — isoA
- `S06-layer-11` — multi — isoB
- `S06-layer-12` — multi — isoC
- `S06-layer-13` — Komposisi comment
- `S06-layer-14` — cover — panel dan elemen dasar
- `S06-layer-15` — cover — coverTitle
- `S06-layer-16` — cover — coverUsb
- `S06-layer-17` — cover — coverIso
- `S06-layer-18` — cover — coverCaption

