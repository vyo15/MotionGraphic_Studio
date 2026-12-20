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
export const SegmentVideo:React.FC<Props&{segmentIndex:number}>=(p)=>{const {segmentIndex}=p;const seg=manifest.segments[segmentIndex];if(!seg)return null;return <><LocalFonts/><ProjectContent {...p} timelineOffset={seg.startFrame} timelineFrames={seg.durationInFrames}/>{segmentIndex===6?<TitipkanKisahOutro background={<VectorPicture frame={authoredFrame(manifest.segments[6].startFrame-1)}/>}/>:null}
<SoundCueTrack enabled={p.showSfx} gain={p.sfxGain} segmentIndex={segmentIndex}/>{p.showConceptMix&&!p.showSfx&&!p.showVoiceOver&&!p.showRecordedVO?<ConceptMix start={seg.startFrame} end={seg.startFrame+seg.durationInFrames}/>:null}<SafeZoneGuide enabled={p.showSafeZone}/></>;};
