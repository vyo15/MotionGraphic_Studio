import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile} from 'remotion';
import {Scene01} from './scenes/Scene01';import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';import {Scene04} from './scenes/Scene04';
import {Scene05} from './scenes/Scene05';import {Scene06} from './scenes/Scene06';
import {VideoProps,DEFAULT_PROPS} from './config/props';
import {DESIGN} from './config/design';
import {SoundCueTrack} from './components/SoundCueTrack';
import {ReviewCaptionTrack} from './components/ReviewCaptionTrack';
import manifest from '../motiongraphic-video.json';
export const SegmentVideo:React.FC<VideoProps&{segmentIndex:number}>=({segmentIndex,...rest})=>{
 const p={...DEFAULT_PROPS,...rest};
 return <AbsoluteFill style={{backgroundColor:p.backgroundColor,fontFamily:DESIGN.font}}>
  {segmentIndex===0?<Scene01 {...p}/>:null}
  {segmentIndex===1?<Scene02 {...p}/>:null}
  {segmentIndex===2?<Scene03 {...p}/>:null}
  {segmentIndex===3?<Scene04 {...p}/>:null}
  {segmentIndex===4?<Scene05 {...p}/>:null}
  {segmentIndex===5?<Scene06 {...p}/>:null}
  {segmentIndex===0 && p.voiceEnabled!==false && <Sequence name="VO S01 review" from={0} durationInFrames={275} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s01-review.wav")} volume={0.85}/></Sequence>}
  {segmentIndex===1 && p.voiceEnabled!==false && <Sequence name="VO S02 review" from={0} durationInFrames={377} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s02-review.wav")} volume={0.85}/></Sequence>}
  {segmentIndex===2 && p.voiceEnabled!==false && <Sequence name="VO S03 review" from={0} durationInFrames={160} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s03-review.wav")} volume={0.85}/></Sequence>}
  {segmentIndex===3 && p.voiceEnabled!==false && <Sequence name="VO S04 review" from={0} durationInFrames={131} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s04-review.wav")} volume={0.85}/></Sequence>}
  {segmentIndex===4 && p.voiceEnabled!==false && <Sequence name="VO S05 review" from={0} durationInFrames={305} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s05-review.wav")} volume={0.85}/></Sequence>}
  <ReviewCaptionTrack enabled={p.showReviewCaptions && !p.showSubtitles && p.voiceEnabled && segmentIndex<5} offset={manifest.segments[segmentIndex]?.startFrame??0}/>
  <SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/>
 </AbsoluteFill>;
};
