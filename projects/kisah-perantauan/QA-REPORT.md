# QA — DRAFT (source reconstruction)

## Master Read Receipt — PARTIAL
- Base: MotionGraphic-Studio-Backup-v2.0.0-20261211-170347.zip, full backup root MotionGraphic-Studio/. SHA-256 `7e194a69fa27b68c8697b3f3f90a6c2bc71e9987f584b120b1ae975b3e49c725`.
- Master 2.0.0; Remotion 4.0.538 (package.json). Core: CHATGPT-READ-FIRST.md, CHATGPT-HISTORY.md, AGENTS.md, PRODUCTION-RULES.md inspected. Routing/build contracts addon.schema.json, studio-capabilities.json (available; latter not fully audited), starter source/manifest, editable, motion, POV, camera, design, toolkit, creative/SEO, sound, local-first and QA excerpts inspected; not a verified complete production preflight. Motion Direction v3.0, Design System v2.1, Connected Cartoon POV v1.0, Sound Direction v2.5, Creative Intelligence v2.0 from Master routing/modules. VO workflow inspected for protection, no TTS/ASR/retime. No actual installed external skill claim.
- No existing Kisah Perantauan folder, manifest, generated board or native source found in base. V14 and V17-C concept MP4 references available. This is NEW editable JSX reconstruction, not a pixel-exact port of old non-native preview; camera planar, rig and poses approximate. V17-C selected, wallet/coins added per latest request; V18 budget arithmetic not used. No ACC created. Illustrative label, amounts, chat and room details, not verified personal facts.

## Checks (actual)
- PASS: `node tools/validate-addon.mjs projects/kisah-perantauan --syntax` with TypeScript global module available: 0 FAIL, 1 WARN (font provisioning on PC). Syntax/static, not bundle or render.
- PASS: `qa-native-editable.mjs` 80 declared literal wrapper targets, 0 FAIL, 0 WARN. GUI not tested.
- PASS: `qa-motion-plan.mjs` metadata, not measured alignment. POV contact/IK evidence not yet populated; motion/geometry plans DRAFT.
- PASS: `qa-sound-cues.mjs --strict` 13 explicit omit decisions; 7 asset gaps, no new sound assets or ACC. No listening verification.
- FAIL: `qa-spatial.mjs`: 1890 declared frames, 13 remaining overlap/content-boundary issue types; reduced from 48 by adjusting base layout. Hand contact, foreground/background overlap and ending fade still need visual review; nominal geometry not measured animation.
- PASS: Master local font pack verify, then font provision and `sync-projects.mjs --validate` in independent test copy. 4 projects, 45 compositions, 37 segments, 90 asset refs checked, 0 source problems. Generated outputs and font files not delivered; PC dev will provision from existing library. No dependency installation.
- PASS: AAC packet stream hash (FFmpeg stream copy) of reference mix equals V14: `5bbfe52d36c8d669989babb3093bc96b293130a0c8c4e33dadbfdd03124259dd`. 59.000 s. No new time stretch, gap insert, word alignment, or stem isolation. Reference mix is not approved VO, separate playback prop. Rights/listening for publication not verified.
- NOT RUN: actual Remotion native bundle/MP4, GUI Save/reload/drag, full/segment visual parity, spatial trace, listening, ASR. Production gate not passed: intentionally draft. Native appearance differs from prior concept preview until reviewed. Default guide OFF; optional guide approximate phrases, not final captions. Cover silent 4 s additional to original 59 s.

## Delivery
Only new files beneath `projects/kisah-perantauan/`. No generated board/catalog/Root, dependency changes, font files, external runtime, or deletions. Before apply: confirm base and folder absent; backup and close Studio. Use root-relative copy then npm run dev. Do not publish as final. Scope verification executed before packaging (see delivery report).
