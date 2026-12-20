# Compact B — applied for review, 2026-12-02
Base `MotionGraphic-Studio-Backup-v2.0.0-20261202-130553.zip`. 1898 frames / 30 fps. User approved applying B. Existing design ACC preserved; final/listening not approved.

Before `npm run dev`, copy the official Open Sans files from the existing local Master caption cache into `projects/pcunlocker-recovery-reels/public/fonts/opensans-caption/`. In Git Bash from Master root:

```bash
mkdir -p projects/pcunlocker-recovery-reels/public/fonts/opensans-caption && cp "$HOME/.motiongraphic-caption/opensans/"{OpenSans-Variable.ttf,OFL.txt,font-lock.json} projects/pcunlocker-recovery-reels/public/fonts/opensans-caption/
```
If MG_CAPTION_CACHE is configured, use that cache instead. Official font already provisioned on user's PC per log; if missing use existing `npm run caption:font` first. No font binary included in this patch.

`showFinalCaptions` true by default, `showVoGuide`/`showSubtitles` false. For legacy guide toggle Final Captions off and both guide flags on. Word caption shares same source for full and segment. CTA typography is visual content independent of draft guide. Original raw ASR retained; 118 reviewed-as-candidate groups, including two ordinary unresolved groups (`di sini`, `ulang kan?`) retained rather than inventing boundaries. This legacy project has NOT been migrated to final word-caption-v1 receipt: review and official font provision must precede final approval. The word caption is an editable native preview, not a final publication gate. No new sound/final ACC. Generated board, timeline, inventory and registry regenerate via Master dev. Native render/listening pending.

Full and segment caption clock uses candidate absolute frame intervals independent of the legacy phrase guide so the first word of S09 can cross the S08/S09 boundary by one frame. Recording-guide composition disables the native caption; the existing Master VO Guide overlay remains independent.

## 2026-12-02 — S02 rerecord
Prior Compact B audio/caption receipt historical for S02. New source and mapping: `vo-s02-rerecord-edl.json`. S01 PCM identical, 1898 frames and all visual/SFX clocks unchanged. S02 word captions withheld until new ASR and listening; other 106 entries retained. Legacy guide is provisional. No final ACC. Font already supplied in latest backup; no manual font copy needed.

## 2026-12-02 — S02 hybrid
New first phrase retained; old question exact PCM at global f202. See `vo-s02-hybrid-edl.json`. New first phrase word captions withheld pending ASR; six old question candidate captions shifted +6 frames; other 106 unchanged. Full/segment share source. No new ACC.
