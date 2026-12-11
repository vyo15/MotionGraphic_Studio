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
{p.segmentIndex===12?<Scene13/>:null}
{p.showReferenceAudio!==false&&s.startFrame<1770?<Audio src={staticFile('videos/kisah-perantauan/audio/reference-mix.m4a')} startFrom={s.startFrame} volume={p.referenceGain??1}/>:null}<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/><Guide frame={frame+s.startFrame} enabled={p.showSubtitles}/><SafeZoneGuide enabled={p.showSafeZone}/><SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation} offset={s.startFrame}/></AbsoluteFill>;};
