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
export const SegmentVideo:React.FC<Props & {segmentIndex:number}>=(p)=>{const frame=useCurrentFrame();const segmentIndex=p.segmentIndex;const s=manifest.segments[segmentIndex];if(!s)return null;return <AbsoluteFill data-qa-root="composition"><LocalFonts/>
{p.segmentIndex===0?<Scene01/>:null}
{p.segmentIndex===1?<Scene02/>:null}
{p.segmentIndex===2?<Scene03/>:null}
{p.segmentIndex===3?<Scene04/>:null}
{p.segmentIndex===4?<Scene05/>:null}
{p.segmentIndex===5?<Scene06/>:null}
{p.segmentIndex===6?<Scene07/>:null}
{p.segmentIndex===7?<Scene08/>:null}
{p.segmentIndex===8?<Scene09/>:null}
{p.segmentIndex===9?<Scene10/>:null}
{p.segmentIndex===10?<Scene11/>:null}
{p.segmentIndex===11?<Scene12/>:null}
{p.segmentIndex===12?<StoryCover/>:null}
{p.segmentIndex===13?<EmotionalOutro/>:null}
{p.showVoiceover!==false&&p.segmentIndex===0?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={0} endAt={145} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===1?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={145} endAt={283} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===2?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={283} endAt={390} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===3?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={390} endAt={570} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===4?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={570} endAt={690} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===5?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={690} endAt={807} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===6?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={807} endAt={885} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===7?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={885} endAt={1069} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===8?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={1069} endAt={1180} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===9?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={1180} endAt={1402} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===10?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={1402} endAt={1544} volume={1}/>:null}
{p.showVoiceover!==false&&p.segmentIndex===11?<Audio src={staticFile('videos/kisah-perantauan/audio/voiceover/v22-selected-vo.wav')} startFrom={1544} endAt={1776} volume={1}/>:null}<MusicTrack enabled={p.showMusic!==false} gain={p.musicGain??1} start={s.startFrame} end={s.startFrame+s.durationInFrames}/><OpeningSoundTrack enabled={false} gain={p.sfxGain} start={s.startFrame} end={s.startFrame+s.durationInFrames}/><SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/><Guide frame={frame+s.startFrame} enabled={p.showCinematicSubtitles??(segmentIndex===0?(p.showScene01Subtitles??p.showSubtitles):p.showSubtitles)}/><SafeZoneGuide enabled={p.showSafeZone}/><SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation} offset={s.startFrame}/></AbsoluteFill>;};
