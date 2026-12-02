# QA report — DRAFT (not preview or ACC)

2026-12-02 — Pilot First Preview Quality. 720 frame / 24 s / 30 FPS / 1080×1920; 4 scenes including silent cover. Topic selected for pilot by assistant. All approvals DRAFT/NOT_RECORDED/NOT_FINAL. No actual preview SHA or measured editorial score yet.

| Check | Status | Evidence |
|---|---|---|
| Technical facts / story | Source review | Win+R → msinfo32 → System Information; Microsoft support reference in STORYBOARD.md; simplified UI, not an actual OS screenshot |
| Add-on / syntax | PASS static with provisioned local fonts | validate-addon --strict --syntax; 64 files; 0 fail, 0 warn; global TS 5.8.3, not lockfile TS |
| Motion plan | PASS static | qa-motion-plan |
| Spatial | PASS declared geometry | qa-spatial; 720 frames; not painted DOM evidence |
| Sound | PASS static | qa-sound-cues --strict; 12 cue entries (5 ready candidates, 7 omit); no listening |
| Caption | DRAFT | qa-captions; actual VO and ASR not yet available; no caption playback |
| Full / segment native and transitions | BLOCKED | Offline npm ci ENOTCACHED (zod 4.5.4); native Remotion dependencies unavailable; no MP4 |
| Studio Save/reload / real editable layers | NOT TESTED | Native runtime required |
| Actual VO / word caption / listening | NOT TESTED | Motion first; visual ACC required before VO production |

| ID / scope | Category / severity | Expected vs observed | Fix / recheck |
|---|---|---|---|
| Q01 / scene source | source hygiene | Duplicate lineHeight property found during source review | Removed redundant property; syntax rechecked |
| Q02 / runtime | blocker | Native render needed for visual gate; dependency cache missing | No replacement renderer; native gate remains open |
| Q03 / delivery | font provisioning | Local fonts needed for actual preview | Existing canonical font pack provisioned in test copy; raw patch ships placeholder, prepare-studio provisions from Master on dev |

| Q04 / S01 | creative / major for first preview | Opening was static for 90 frames | Progressive readout frames 9–48; actual artwork marked for anchor measurement. Source/declared geometry rechecked; actual motion OPEN |
| Q05 / S03 | clarity / major | Output showed only field names | Example PC, Intel Core i5 and 8 GB labeled as illustration; field 3 height revised. Static geometry PASS, pixel/readability OPEN |
| Q06 / S02 | sound / review | Typing had no matching sound candidate | Existing recorded CC0 keyboard burst 1.06 s, frames 200–231; visual typing 200–228. Provenance/PCM/cue PASS; alignment/listening OPEN. Physical shortcut and Enter taps still omit |
| Q07 / full + segment | timing / maintainability | Duplicate timing numbers and static parser not resolving manifest import | Both use manifest; audio-inventory parser understands root manifest default import. Regression rechecked PASS; native frame parity OPEN |
| Q08 / caption | static QA / prevention | CSS decorative outline and kebab-case keys escaped previous validator | Existing validator hardened; targeted regression PASS. Actual VO/word-caption pixels and timing remain OPEN |

2026-12-02 — Master quality & hygiene v2.4: source and declared-plan inspection only. Internal source corrections recorded above; historical correction rounds not instrumented; number of known issues is not number of rounds. User feedback rounds: N/A (no actual preview). No new ACC. Editorial score: N/A pending actual playback. Candidate ID/fingerprint and playback/GUI/audio coverage must be recorded when rendering on supported runtime. Compare 3–5 comparable videos at same milestone; no reduction in revisions demonstrated yet.

VO draft unchanged (30 FPS; exclusive end):

| Frames | Original text |
|---|---|
| 0–90 | Mau cek spesifikasi PC tanpa buka casing? |
| 90–190 | Tekan Windows dan R bersamaan. |
| 190–330 | Ketik em es info tiga dua. |
| 330–390 | Lalu tekan Enter. |
| 390–525 | Di sini, kamu bisa cek model, prosesor, sampai kapasitas RAM. |
| 525–570 | Simpan tips ini. |
| 570–720 | Silent cover (no VO/caption) |

