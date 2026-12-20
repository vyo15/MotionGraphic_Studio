export type VideoProps = {
  voiceEnabled?: boolean;
  showReviewCaptions?: boolean;
  showVoGuide?: boolean;
  showSubtitles?: boolean;
  showDraftCaptions?: boolean;
  backgroundColor?: string;
  showSfx?: boolean;
  sfxGain?: number;
};
// Clean motion default; native VO guide remains available via showSubtitles and VOGuide composition.
export const DEFAULT_PROPS:Required<VideoProps>={
  voiceEnabled:true,
  showReviewCaptions:true,
  showVoGuide:true,
  showSubtitles:false,
  showSfx:true,
  sfxGain:1,
  showDraftCaptions:false,
  backgroundColor:'#F7F7F5'
};
