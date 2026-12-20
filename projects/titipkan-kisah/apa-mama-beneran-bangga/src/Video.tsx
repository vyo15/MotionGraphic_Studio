import {Sequence} from 'remotion';
import {VectorPicture} from './scenes/VectorPicture';
import {TitipkanKisahOutro} from './scenes/TitipkanKisahOutro';
import React from 'react';
import {ProjectContent,Props} from './components/ProjectContent';
import {LocalFonts} from './components/LocalFonts';
import {SafeZoneGuide} from './components/SafeZoneGuide';
import {SoundCueTrack} from './components/SoundCueTrack';
import {ConceptMix} from './components/ConceptMix';
import manifest from '../motiongraphic-video.json';
import {authoredFrame} from './config/vo-visual-clock';
export const Video:React.FC<Props>=(p)=><><LocalFonts/><ProjectContent {...p} timelineOffset={0} timelineFrames={manifest.durationInFrames}/><Sequence from={manifest.segments[6].startFrame} durationInFrames={manifest.segments[6].durationInFrames} name="Titipkan Kisah"><TitipkanKisahOutro background={<VectorPicture frame={authoredFrame(manifest.segments[6].startFrame-1)}/>}/></Sequence>
<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain}/>{p.showConceptMix&&!p.showSfx&&!p.showVoiceOver&&!p.showRecordedVO?<ConceptMix start={0} end={manifest.durationInFrames}/>:null}<SafeZoneGuide enabled={p.showSafeZone}/></>;
