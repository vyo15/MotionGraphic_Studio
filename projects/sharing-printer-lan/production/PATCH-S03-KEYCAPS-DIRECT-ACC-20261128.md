# FILE CHANGE ONLY — S03 Keycaps → Run (ACC reference)

Base: `CHATGPT-LATEST(8).zip`, Master 2.0.0 / Remotion 4.0.538. Root-relative paths. Tutup Studio, backup folder `projects/sharing-printer-lan` di luar Master, cek hash lama pada tabel, ekstrak di luar Master, copy–paste folder `projects` lalu Replace jika tidak ada konflik edit lokal. Jangan copy jika hash lama berbeda tanpa merge manual. Jalankan `npm run sync` (regenerasi board) lalu `npm run dev`. Buka komposisi `SharingPrinterLan-S03`. Jika Props lokal masih menyimpan `control`, reset `runCommand` ke default baru. Tidak ada penghapusan file manual.

## Scope dan keputusan
- ACC referensi: `S03-Style-13-Keycaps-Then-Run-Preview.mp4`, 401f, 1080×1920 30 FPS; hanya opening S03. Native source baru, bukan video flatten.
- Host zoom asli 0–83f. Keycap Windows/R 84–128f, press mulai 104/109f; Run baru 129f (fade/scale), command Style 13 satu baris di bawah Run sejak 130f, typing 144–264f, hold baca sampai klik OK 349f. Langsung Network and Sharing Center. Camera arrival follows reference, menu hold extended before original click; post-click keyframes shifted +86f. No added decorative sound.
- Command `control /name Microsoft.NetworkAndSharingCenter` adalah satu Props target shared input/guide. Guide visual group native, token content Props-editable. Monospace fallback Consolas/Liberation Mono, SVG textLength for bounded single line; exact glyph parity with prototype Noto Sans Mono not verified. Keycap face/base/icon/labels separate literal callsites; frame-based motion computed in source. No new dependency.
- VO intro exact previous clean WAV, original MP3 backup. Playback local 6–189f (184f for 6.12s), subtitle 6–94,94–143,143–190 provisional; two-line first subtitle approved reference. Silence 190–401f reading/action hold. Tail narration and actions remain old draft, no new tail VO recording. No changes to other audio.
- S03 720→806f (+86f); full 3383→3469f (115.63s); S04–S08 shift only, all local durations and scene files preserved. Later caption source index references +1 because explicit silent beat inserted; no text/layout edits. Legacy S02 narration in latest ZIP still old despite newer VO text ACC in conversation; intentionally not changed in S03-only delivery.
- Removed 54 inactive page-0/1 JSX targets and 3 obsolete headlines/outlines from active S03 source/blueprint; base ZIP retains originals. 8 new native visual/text targets. No delete of files, no changes to Master engine, project registrations, dependency or other projects. Generated board checked via sync and omitted from delivery.
- Tail timing and exact runtime layout/listening still require native Studio review. Visual ACC reference does not imply GUI Save/reload, word-level alignment or final ACC.

## QA actually run
- `npm run addon:validate -- projects/sharing-printer-lan --strict --syntax`: 132 project files, 0 FAIL 0 WARN (before this report).
- `qa:native`: 674 targets, 0 FAIL 0 WARN; `qa:layers --strict`: 0 FAIL 0 WARN.
- Motion plan PASS metadata; spatial PASS declared geometry 3469f (not DOM trace); SFX PASS 45 cues.
- `npm run sync`: 6 projects, 63 compositions, 51 segments, 76 asset refs, 0 source issues; board check OK.
- Reference MP4 ffprobe 401 frames 30fps, decoded without errors. This is previously ACC prototype, not render of new source. No installed Remotion runtime in environment; native bundle/render, actual GUI editing, listening and ASR word-level not run.
- Protection: 103 unchanged project files (before report, excluding generated board changes), all old audio and all non-S03 scene files byte-identical. All later captions only index update.

## SHA256 for every delivered source/asset file

| Root-relative path | Old SHA256 (NEW = absent) | New SHA256 |
|---|---|---|
| `projects/sharing-printer-lan/EDITABLE-LAYER-MAP.md` | `be731b3ee4cc4ca5e81dc818c2836bcf37884fc2a7f6d42a0215f1e7f81a687d` | `81abfb042272f111951a78332a95e91ed5367e020748fce4e791f614db59f5a3` |
| `projects/sharing-printer-lan/PANDUAN-EDIT-ASSET.md` | `ce790660570f4415cc6dd68f12af5a3cdd90756a827c285ab908bc257247e00d` | `a79ab235cb3f6f7e8ed667e16f4de3dbe89d3adb008ce12f1ac30ff4f6bc2ff0` |
| `projects/sharing-printer-lan/PRODUCTION-STATE.json` | `463552b0d6436dc92fc0cb144a4251f6b6ff045152028b40cafa4347f9d21b9a` | `ef4c2b22c87ef8fd6836f62217b31967f5863f4b3193a18d70e1a25aa690f03b` |
| `projects/sharing-printer-lan/README.md` | `e1c4d7a0945da4913a433fd5d28ef085b860e23b7b3f5a5fa86e4bbeb59537e9` | `5b4acc1ad025902f20280cf8c73a3533b7ae8f9234ce4d6ad0e36bc36f8f8ef9` |
| `projects/sharing-printer-lan/SCRIPT.md` | `47ee0236b5850ade23fb76f80c90e534f580fe636909e9adb8443996f1b837b3` | `1ebc71738bd0b932e6d90e3fee39e5172d43e57ad317c0861069ad5dc8eb5b14` |
| `projects/sharing-printer-lan/STORYBOARD.md` | `d50e9ee09976bce46bece37561aec2d7cfb8d07373aef82f84dc31cf4834981e` | `572a8d8ab924a2949dcb5c7341f2ba853c2134561a709220ddbcb38b0d22fff1` |
| `projects/sharing-printer-lan/motiongraphic-video.json` | `4895346153288beb5397dad7d5af88c54a4a342591fa817e0bcc0d38cc87a2cc` | `f5213178b8b33b7c3ac861327e9289e126ca76e6bf2913b99b90168ad7ac07b3` |
| `projects/sharing-printer-lan/production/MOTION-PLAN.md` | `14df12fae22d90dc3ab0f22b61611685f33ffcc69b9862f3486e4b51f674cb23` | `d6779190ae5a6bfd61f6137a68acdf011b4013b00d7482fb030b315daec5d6f9` |
| `projects/sharing-printer-lan/production/S03-DIRECT-INTRO-VO-RECORDING.json` | `NEW` | `3230725172821ea5127a850a4e7d5c4fc31d90cc973931a00ffb55c913f0462e` |
| `projects/sharing-printer-lan/production/SOUND-PLAN.md` | `cea3010c50af116209fd77871d1923a99fbce25c0c280b2246f7a7cdbbe3232d` | `617254c819e9f301f0e0fc3490ee7e63695eca74e7227cbe71afe5433de876bc` |
| `projects/sharing-printer-lan/production/editable-blueprint.json` | `7fe8f1da0d963c77b990e580b700fb9da2c0069e0bb38b8e7f437a0c930d6d56` | `a9a6d1b7ee65115fd6e0ede89d2103b0e999393b7a870e52ef6843a4939b010e` |
| `projects/sharing-printer-lan/production/motion-plan.json` | `d040f25b63e7ef5e98d350634af6ea59e2d32a2f895128be5263a604b3529278` | `9fd38015179a51de10d50f720f018bd251ec313b77d5205e7990d75eba5057a5` |
| `projects/sharing-printer-lan/production/sound-cues.json` | `103e5f60b627ad4b29917fa1556c93673c8e1861acbe8d6adcf672ec16721be7` | `191f1640c3bcd58e336280d88207ef6fdb118e5211df4ef67ad5196b4d5a98e0` |
| `projects/sharing-printer-lan/production/spatial-plan.json` | `fe12f3a1b71f24f5ad9a683d21ada6c7faf9e2e9a3cb59dd4a071bb100b95f03` | `887278006ff35a472f17f8f3d2ea46450222d73f244123b222ed9fae0665f05c` |
| `projects/sharing-printer-lan/public/audio/voiceover/s03-direct-intro-clean.wav` | `NEW` | `ad585873ae22da1b0da34faa3a9086f0a4cea177964e516672e6899c3d74b5dd` |
| `projects/sharing-printer-lan/public/audio/voiceover/s03-direct-intro-original.mp3` | `NEW` | `5d80385e6ef44f0a22c72d2dc8bade37c8f2c16b220e44fa4b2bbe1a7becfa31` |
| `projects/sharing-printer-lan/src/Video.tsx` | `fb9ce2afb51696f6d1ac6ae625daa8fc2dcc9e8546304055f2b8bcc9efaf06d1` | `98af3842f1152c47fd926728806b70303da0b3f772276263acd4e372e59a050b` |
| `projects/sharing-printer-lan/src/components/Captions03.tsx` | `81c6dd217322fac6d80014a6b2bb128c6ba8a046ee023686507445660f377012` | `385b50a60c75e5897a0efde289db57b5993659d438da8f5ec25aef531f97af8c` |
| `projects/sharing-printer-lan/src/components/Captions04.tsx` | `70d329356ef773f8fbeffec652be0c37572b56659980fb695aaf6daac4beb948` | `5fa955e677f93a84ab569e0ede89000ddbb122f40c2c16dc7f66db52c5072c4b` |
| `projects/sharing-printer-lan/src/components/Captions05.tsx` | `f8b0eb52f9395c7227a689e78c883735b8b65c242f547e8d13d256c9ea0f8b32` | `71dc23036e41fdc846353b5a46783165b89c8faf73688812ce552ab6b8ee2d93` |
| `projects/sharing-printer-lan/src/components/Captions06.tsx` | `f41b0425cb97a44efb33746f1f977d985d1f71193d0b5cf7371e45493bdad05c` | `9a4c78b12ba531475d9005169f34cb76748856e166e23622effe3096cebf9e8d` |
| `projects/sharing-printer-lan/src/components/Captions07.tsx` | `ece600ac3bc91bc6a4cad488ed4beff484a18063f3ce2a253f14a5877edd0327` | `2a5525c5cc52dccb1769039ba0e8d9a47d75863274e86138a5a8a569bbaed216` |
| `projects/sharing-printer-lan/src/components/Shortcut03.tsx` | `NEW` | `615df18bb4bb78987234d9c35706e31f2beb2dbb943148ceec79949dd1d69421` |
| `projects/sharing-printer-lan/src/components/WindowsNetworkUI.tsx` | `2a7372a15277358c7b194a194e1a756b6e3ceeafc67eece5895736b2a282c5a6` | `7b47f5959b9dea5820442fd18fbe1fef8ba7e778538b55824b7dbcb8e928238b` |
| `projects/sharing-printer-lan/src/config/narration.json` | `19698a809a6e8c4ab0dd3001319bb6d0ffddd41842ebc7ce0d28647e4eb046ed` | `6b0afe44160cbecb368f72bcb1808ade9f4928248169d993457e01611cf960e8` |
| `projects/sharing-printer-lan/src/config/props.ts` | `baa8fd19546626baab84256bf3fa773c69910075b1e1d552859ed587817e8974` | `b836a450934bdd29087badb9277f990a7d4b1ef0d61b72d17eade5e8901e77c9` |
| `projects/sharing-printer-lan/src/config/scene03-timing.json` | `e46545df30f5eccdc55b389d08be073d693ccb680230670f47a10c790751fb59` | `c2b8ae30ef147feaefbbeb6911cf0582ff23476780a0b520438f47fd2fd31e6c` |
| `projects/sharing-printer-lan/src/scenes/Scene03.tsx` | `39526c40a61c9df4a761b71be01de6537849053963251873090b0af2622c2f3f` | `44ff0d9d69872ddff1a62325baf3102fa91367d6253f5761063ebc7851e72570` |

This report is new; it deliberately does not include its own self-hash.
