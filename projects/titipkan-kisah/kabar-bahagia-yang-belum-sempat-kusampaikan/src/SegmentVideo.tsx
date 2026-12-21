import {MusicTrack} from './components/MusicTrack';
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../motiongraphic-video.json';
import {Picture,Props} from './Video';
import {TitipkanKisahOutro} from './scenes/TitipkanKisahOutro';
import {LocalFonts} from './components/LocalFonts';
import {ProvisionalPhrase} from './components/ProvisionalPhrase';
import {SoundCueTrack} from './components/SoundCueTrack';
import {SafeZoneGuide} from './components/SafeZoneGuide';
import {SpatialProbe} from './qa/SpatialProbe';
import {StoryCover} from './scenes/StoryCover';
export const SegmentVideo:React.FC<Props&{segmentIndex:number}>=(p)=>{
 const {segmentIndex}=p;const f=useCurrentFrame(),i=segmentIndex,s=manifest.segments[i];
 if(!s)return null;
 return <AbsoluteFill data-qa-root="composition" style={{backgroundColor:'#43565b'}}>
 <LocalFonts/>
 {i===6?<TitipkanKisahOutro background={<Picture index={4} f={260} preserveCover/>}/>:i===5?<StoryCover f={f}><Picture index={4} f={260} preserveCover/></StoryCover>:<Picture index={i} f={f}/>}
 <ProvisionalPhrase conceptPreview={p.conceptPreview} showSubtitles={p.showSubtitles} showVoiceOver={p.showVoiceOver} showFinalCaptions={p.showFinalCaptions} offset={s.startFrame}/>
 <MusicTrack enabled={p.showMusic??true} gain={p.musicGain??1} offset={s.startFrame} frames={s.durationInFrames}/><SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/>
 <SafeZoneGuide enabled={p.showSafeZone??false}/>
 <SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation} offset={s.startFrame}/>
 </AbsoluteFill>;
};
