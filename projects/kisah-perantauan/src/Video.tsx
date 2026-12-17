import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame} from 'remotion';
import manifest from '../motiongraphic-video.json';
import {LocalFonts} from './components/LocalFonts';
import {SafeZoneGuide} from './components/SafeZoneGuide';
import {SpatialProbe} from './qa/SpatialProbe';
import {Guide} from './components/Guide';
import {SoundCueTrack} from './components/SoundCueTrack';
import {MusicTrack} from './components/MusicTrack';
import {OpeningSoundTrack} from './components/OpeningSoundTrack';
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
import {EmotionalOutro,StoryCover} from "./scenes/EmotionalOutro";
export type Props={showSubtitles?:boolean;showScene01Subtitles?:boolean;showCinematicSubtitles?:boolean;showSafeZone?:boolean;showSfx:boolean;sfxGain:number;showMusic?:boolean;musicGain?:number;showVoiceover?:boolean;qaSpatialCapture?:boolean;qaSpatialIsolation?:string[]};
export const Video:React.FC<Props>=(p)=>{const frame=useCurrentFrame();return <AbsoluteFill data-qa-root="composition"><LocalFonts/>
<Sequence from={manifest.segments[0].startFrame} durationInFrames={manifest.segments[0].durationInFrames} name="S01"><Scene01/></Sequence>
<Sequence from={manifest.segments[1].startFrame} durationInFrames={manifest.segments[1].durationInFrames} name="S02"><Scene02/></Sequence>
<Sequence from={manifest.segments[2].startFrame} durationInFrames={manifest.segments[2].durationInFrames} name="S03"><Scene03/></Sequence>
<Sequence from={manifest.segments[3].startFrame} durationInFrames={manifest.segments[3].durationInFrames} name="S04"><Scene04/></Sequence>
<Sequence from={manifest.segments[4].startFrame} durationInFrames={manifest.segments[4].durationInFrames} name="S05"><Scene05/></Sequence>
<Sequence from={manifest.segments[5].startFrame} durationInFrames={manifest.segments[5].durationInFrames} name="S06"><Scene06/></Sequence>
<Sequence from={manifest.segments[6].startFrame} durationInFrames={manifest.segments[6].durationInFrames} name="S07"><Scene07/></Sequence>
<Sequence from={manifest.segments[7].startFrame} durationInFrames={manifest.segments[7].durationInFrames} name="S08"><Scene08/></Sequence>
<Sequence from={manifest.segments[8].startFrame} durationInFrames={manifest.segments[8].durationInFrames} name="S09"><Scene09/></Sequence>
<Sequence from={manifest.segments[9].startFrame} durationInFrames={manifest.segments[9].durationInFrames} name="S10"><Scene10/></Sequence>
<Sequence from={manifest.segments[10].startFrame} durationInFrames={manifest.segments[10].durationInFrames} name="S11"><Scene11/></Sequence>
<Sequence from={manifest.segments[11].startFrame} durationInFrames={manifest.segments[11].durationInFrames} name="S12"><Scene12/></Sequence>
<Sequence from={manifest.segments[12].startFrame} durationInFrames={manifest.segments[12].durationInFrames} name="S13 Cover"><StoryCover/></Sequence>
<Sequence from={manifest.segments[13].startFrame} durationInFrames={manifest.segments[13].durationInFrames} name="S14 Titipkan Kisah"><EmotionalOutro/></Sequence>
{p.showVoiceover!==false?<Sequence name="VO V22 selected" from={0} durationInFrames={1776} layout="none"><Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} volume={1}/></Sequence>:null}<MusicTrack enabled={p.showMusic!==false} gain={p.musicGain??1}/><OpeningSoundTrack enabled={false} gain={p.sfxGain}/><SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/><Guide frame={frame} enabled={p.showCinematicSubtitles??(frame<manifest.segments[0].durationInFrames?(p.showScene01Subtitles??p.showSubtitles):p.showSubtitles)}/><SafeZoneGuide enabled={p.showSafeZone}/><SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation}/></AbsoluteFill>;};
