import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame} from 'remotion';
import manifest from '../motiongraphic-video.json';
import {LocalFonts} from './components/LocalFonts';
import {SafeZoneGuide} from './components/SafeZoneGuide';
import {SpatialProbe} from './qa/SpatialProbe';
import {Guide} from './components/Guide';
import {SoundCueTrack} from './components/SoundCueTrack';
import {Scene01} from "./scenes/Scene01";
import {Scene02} from "./scenes/Scene02";
import {Scene03} from "./scenes/Scene03";
import {Scene04} from "./scenes/Scene04";
import {Scene05} from "./scenes/Scene05";
import {Scene06} from "./scenes/Scene06";
import {Scene07} from "./scenes/Scene07";
import {Scene08} from "./scenes/Scene08";
import {Scene09} from "./scenes/Scene09";
import {Scene10} from "./scenes/Scene10";
import {Scene11} from "./scenes/Scene11";
import {Scene12} from "./scenes/Scene12";
import {Scene13} from "./scenes/Scene13";
export type Props={showSubtitles?:boolean;showSafeZone?:boolean;showSfx:boolean;sfxGain:number;showReferenceAudio?:boolean;referenceGain?:number;qaSpatialCapture?:boolean;qaSpatialIsolation?:string[]};
export const Video:React.FC<Props>=(p)=>{const frame=useCurrentFrame();return <AbsoluteFill data-qa-root="composition"><LocalFonts/>
<Sequence from={0} durationInFrames={158} name="S01"><Scene01/></Sequence>
<Sequence from={158} durationInFrames={112} name="S02"><Scene02/></Sequence>
<Sequence from={270} durationInFrames={120} name="S03"><Scene03/></Sequence>
<Sequence from={390} durationInFrames={120} name="S04"><Scene04/></Sequence>
<Sequence from={510} durationInFrames={150} name="S05"><Scene05/></Sequence>
<Sequence from={660} durationInFrames={90} name="S06"><Scene06/></Sequence>
<Sequence from={750} durationInFrames={90} name="S07"><Scene07/></Sequence>
<Sequence from={840} durationInFrames={189} name="S08"><Scene08/></Sequence>
<Sequence from={1029} durationInFrames={111} name="S09"><Scene09/></Sequence>
<Sequence from={1140} durationInFrames={230} name="S10"><Scene10/></Sequence>
<Sequence from={1370} durationInFrames={100} name="S11"><Scene11/></Sequence>
<Sequence from={1470} durationInFrames={300} name="S12"><Scene12/></Sequence>
<Sequence from={1770} durationInFrames={120} name="S13"><Scene13/></Sequence>
{p.showReferenceAudio!==false?<Sequence from={0} durationInFrames={1770} layout="none"><Audio src={staticFile('videos/kisah-perantauan/audio/reference-mix.m4a')} volume={p.referenceGain??1}/></Sequence>:null}<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/><Guide frame={frame} enabled={p.showSubtitles}/><SafeZoneGuide enabled={p.showSafeZone}/><SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation}/></AbsoluteFill>;};
