import React from 'react';
import manifest from '../motiongraphic-video.json';
import {AbsoluteFill} from 'remotion';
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
export const SegmentVideo:React.FC<Props & {segmentIndex:number}>=(p)=>{const {segmentIndex}=p;const segment=manifest.segments[segmentIndex];if(!segment)return null;return <AbsoluteFill data-qa-root="composition"><LocalFonts/><EditorialBackground/>
{segmentIndex===0?<Scene01 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/>:null}
{segmentIndex===1?<Scene02 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/>:null}
{segmentIndex===2?<Scene03 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/>:null}
{segmentIndex===3?<Scene04 showSubtitles={p.showFinalCaptions?false:p.showSubtitles}/>:null}
<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/><FinalCaptionTrack enabled={p.showFinalCaptions} voiceEnabled={p.showVoiceOver} gain={p.voiceoverGain} offset={segment.startFrame} frames={segment.durationInFrames}/><SafeZoneGuide enabled={p.showSafeZone}/><SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation} offset={segment.startFrame}/></AbsoluteFill>;};
