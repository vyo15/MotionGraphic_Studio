# Retime review (not ACC)

Base 20261202-152226. One Master. 1659 frames / 55.3s.

## Required local font copy before dev
The same supplied Master already has the Open Sans OFL font under `projects/pcunlocker-recovery-reels/public/fonts/opensans-caption/`. Copy that existing user-owned folder locally into `projects/sample-startup-windows-director/public/fonts/opensans-caption/` (do not overwrite a different existing asset). The expected SHA-256 for the TTF is `36643644f318a812aab2d2ed3bb98f8cf0872527f835fe9398d95fe6b9adb878`. No font binary is distributed with this patch.

## Review boundaries
All VO audio files stay unchanged; playback volume 0.85 for headroom. S01 ASR recognizes only until “Kayaknya praktis banget kan?”. The missing question and answer stay as silent visuals and rehearsal text, not fabricated timed captions. S04 ASR has an extra “ke”; verify actual words. Native word-caption review uses the existing Master layer/preset; legacy contract not migrated, no final caption receipt. Explicitly verify legibility, including S01 supporting label near caption, and fast transitions after retime. VOGuide composition suppresses review captions; normal full/segment use review captions by default. S06 silent. No native render/GUI/listening ACC.
