import {MusicTrack} from './components/MusicTrack';
import React from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame} from 'remotion';
import manifest from '../motiongraphic-video.json';
import {Morning,Work,Night} from './scenes/StoryArt';
import {PromiseTable} from './scenes/PromiseTable';
import {TitipkanKisahOutro} from './scenes/TitipkanKisahOutro';
import {LocalFonts} from './components/LocalFonts';
import {ProvisionalPhrase} from './components/ProvisionalPhrase';
import {SoundCueTrack} from './components/SoundCueTrack';
import {SafeZoneGuide} from './components/SafeZoneGuide';
import {SpatialProbe} from './qa/SpatialProbe';
import {StoryCover} from './scenes/StoryCover';
export type Props={showMusic?:boolean;musicGain?:number;showSubtitles?:boolean;showFinalCaptions?:boolean;showVoiceOver?:boolean;showSfx:boolean;sfxGain:number;voiceoverGain?:number;showSafeZone?:boolean;conceptPreview?:boolean;qaSpatialCapture?:boolean;qaSpatialIsolation?:string[]};
export const Picture:React.FC<{index:number;f:number;preserveCover?:boolean}>=({index,f,preserveCover})=>index===0&&f<277?<Morning f={f}/>:index===1?<Work f={f}/>:index<=2?<PromiseTable loss={index===2} f={f}/>:<Night reflect={index>=4} f={f} preserveCover={preserveCover}/>;
export const Video:React.FC<Props>=(p)=>{
 const frame=useCurrentFrame(),index=manifest.segments.findIndex(s=>frame>=s.startFrame&&frame<s.startFrame+s.durationInFrames),part=manifest.segments[index];
 return <AbsoluteFill data-qa-root="composition" style={{backgroundColor:'#43565b'}}>
 <LocalFonts/>
 {index===6?<Sequence from={manifest.segments[6].startFrame} durationInFrames={manifest.segments[6].durationInFrames} name="Titipkan Kisah"><TitipkanKisahOutro background={<Picture index={4} f={260} preserveCover/>}/></Sequence>:index===5?<StoryCover f={frame-part.startFrame}><Picture index={4} f={260} preserveCover/></StoryCover>:<Picture index={index} f={frame-(part?.startFrame??0)}/>}
 <ProvisionalPhrase conceptPreview={p.conceptPreview} showSubtitles={p.showSubtitles} showVoiceOver={p.showVoiceOver} showFinalCaptions={p.showFinalCaptions}/>
 <MusicTrack enabled={p.showMusic??true} gain={p.musicGain??1} offset={0} frames={manifest.durationInFrames}/><SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/>
 <SafeZoneGuide enabled={p.showSafeZone??false}/>
 <SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation}/>
 </AbsoluteFill>;
};
