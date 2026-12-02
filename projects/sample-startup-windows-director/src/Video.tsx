import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile} from 'remotion';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
import {Scene05} from './scenes/Scene05';
import {Scene06} from './scenes/Scene06';
import {VideoProps,DEFAULT_PROPS} from './config/props';
import {DESIGN} from './config/design';
import {SoundCueTrack} from './components/SoundCueTrack';
import {ReviewCaptionTrack} from './components/ReviewCaptionTrack';
export const Video:React.FC<VideoProps>=(input)=>{
 const p={...DEFAULT_PROPS,...input};
 return <AbsoluteFill style={{backgroundColor:p.backgroundColor,fontFamily:DESIGN.font}}>
  <Sequence name="S01 — Hook" from={0} durationInFrames={423}><Scene01 {...p}/></Sequence>
  <Sequence name="S02 — Siapkan shortcut" from={423} durationInFrames={396}><Scene02 {...p}/></Sequence>
  <Sequence name="S03 — Folder Startup" from={819} durationInFrames={195}><Scene03 {...p}/></Sequence>
  <Sequence name="S04 — Copy & Paste" from={1014} durationInFrames={162}><Scene04 {...p}/></Sequence>
  <Sequence name="S05 — Hasil & CTA" from={1176} durationInFrames={333}><Scene05 {...p}/></Sequence>
  <Sequence name="S06 — Cover Reels" from={1509} durationInFrames={150}><Scene06 {...p}/></Sequence>
  {p.voiceEnabled!==false && <Sequence name="VO S01 review" from={0} durationInFrames={275} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s01-review.wav")} volume={0.85}/></Sequence>}
  {p.voiceEnabled!==false && <Sequence name="VO S02 review" from={423} durationInFrames={377} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s02-review.wav")} volume={0.85}/></Sequence>}
  {p.voiceEnabled!==false && <Sequence name="VO S03 review" from={819} durationInFrames={160} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s03-review.wav")} volume={0.85}/></Sequence>}
  {p.voiceEnabled!==false && <Sequence name="VO S04 review" from={1014} durationInFrames={131} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s04-review.wav")} volume={0.85}/></Sequence>}
  {p.voiceEnabled!==false && <Sequence name="VO S05 review" from={1176} durationInFrames={305} layout="none"><Audio src={staticFile("videos/sample-startup-windows-director/audio/voiceover/s05-review.wav")} volume={0.85}/></Sequence>}
  <ReviewCaptionTrack enabled={p.showReviewCaptions && !p.showSubtitles && p.voiceEnabled}/>
  <SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/>
 </AbsoluteFill>;
};
