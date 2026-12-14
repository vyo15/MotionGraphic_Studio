import React from 'react';
import {Sequence} from 'remotion';
import {VoiceGuideOverlay, type VoiceGuideBeat} from './VoiceGuideOverlay';
export type VoiceGuideProps = {voiceGuide?: {status?: string;beats: VoiceGuideBeat[]}};
/** Explicit supported caption switches; never alter unrelated content or audio. */
export function voiceGuideVideoProps<P extends Record<string, any>>(props:P):P {
  const result:Record<string, any>={...props};
  for(const key of ['showSubtitles','showFinalCaptions','showCinematicSubtitles','showScene01Subtitles','showOnScreenCaptions','showCaptions','scene01ShowCaptions']) {
    if(Object.prototype.hasOwnProperty.call(props,key))result[key]=false;
  }
  for(const key of Object.keys(props))if(/^scene\d+ShowTextVO$/.test(key)&&typeof props[key]==='boolean')result[key]=false;
  // Legacy Easy2Boot uses !showSubtitles for draft text, while showOnScreenCaptions gates audience captions.
  if(Object.prototype.hasOwnProperty.call(props,'showOnScreenCaptions')&&Object.prototype.hasOwnProperty.call(props,'showSubtitles'))result.showSubtitles=true;
  return result as P;
}
/** Separate VO Guide composition: native Remotion Props are editable and persist to narration.json via sync. */
export const createFullPreviewComposition = <P extends Record<string, any>>(
  VideoComponent: React.ComponentType<P>, durationInFrames: number,
  guideBeats?: ReadonlyArray<VoiceGuideBeat>,
): React.FC<P & VoiceGuideProps> => {
  const Full: React.FC<P & VoiceGuideProps> = ({voiceGuide,...props}) => <>
    <Sequence
      name="VIDEO LENGKAP — preview gabungan"
      durationInFrames={durationInFrames}
    >
      <VideoComponent {...(guideBeats !== undefined ? voiceGuideVideoProps(props) : props) as unknown as P}/>
    </Sequence>
    {guideBeats ? <VoiceGuideOverlay beats={voiceGuide?.beats ?? guideBeats}/> : null}
  </>;
  Full.displayName = guideBeats ? 'VOGuidePreview' : 'FullPreview';
  return Full;
};
