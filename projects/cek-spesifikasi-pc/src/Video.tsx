import React from 'react';
import manifest from '../motiongraphic-video.json';
import {AbsoluteFill,Sequence} from 'remotion';
import {SpatialProbe} from './qa/SpatialProbe';
import {LocalFonts} from './components/LocalFonts';
import {SafeZoneGuide} from './components/SafeZoneGuide';
import {EditorialBackground} from './components/EditorialBackground';
import {FinalCaptionTrack} from './components/FinalCaptionTrack';
import {SoundCueTrack} from './components/SoundCueTrack';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
type Props={qaSpatialCapture?:boolean;qaSpatialIsolation?:string[];showSubtitles?:boolean;showFinalCaptions?:boolean;showVoiceOver?:boolean;voiceoverGain?:number;showSafeZone?:boolean;showSfx:boolean;sfxGain:number};
export const Video:React.FC<Props>=(p)=>(<AbsoluteFill data-qa-root="composition"><LocalFonts/><EditorialBackground/>
<Sequence from={manifest.segments[0].startFrame} durationInFrames={manifest.segments[0].durationInFrames} name="S01"><Scene01 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/></Sequence>
<Sequence from={manifest.segments[1].startFrame} durationInFrames={manifest.segments[1].durationInFrames} name="S02"><Scene02 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/></Sequence>
<Sequence from={manifest.segments[2].startFrame} durationInFrames={manifest.segments[2].durationInFrames} name="S03"><Scene03 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/></Sequence>
<Sequence from={manifest.segments[3].startFrame} durationInFrames={manifest.segments[3].durationInFrames} name="S04"><Scene04 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/></Sequence>
<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/><FinalCaptionTrack enabled={p.showFinalCaptions} voiceEnabled={p.showVoiceOver} gain={p.voiceoverGain}/><SafeZoneGuide enabled={p.showSafeZone}/><SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation}/></AbsoluteFill>);
