import {MusicTrack} from './MusicTrack';
import {ReportCardPOV} from '../scenes/ReportCardPOV';
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {VectorPicture} from '../scenes/VectorPicture';
import {Closing} from '../scenes/Closing';
import {ConceptCaptions} from './ConceptCaptions';
import {FinalCaptionTrack} from './FinalCaptionTrack';
import {VoiceoverTrack} from './VoiceoverTrack';
import {SpatialProbe} from '../qa/SpatialProbe';
import manifest from '../../motiongraphic-video.json';
import narration from '../config/narration.json';
import {authoredFrame} from '../config/vo-visual-clock';
import {beatAtFrame,captionMode} from '../config/caption-policy.mjs';
import {lineBreaks} from '../config/concept-line-breaks';
export type Props={showMusic?:boolean;musicGain?:number;qaSpatialCapture?:boolean;qaSpatialIsolation?:string[];showSubtitles?:boolean;showCinematicSubtitles?:boolean;showFinalCaptions?:boolean;showVoiceOver?:boolean;showRecordedVO?:boolean;voiceoverGain?:number;showSafeZone?:boolean;showSfx:boolean;sfxGain:number;showConceptMix?:boolean};
export const ProjectContent:React.FC<Props&{timelineOffset:number;timelineFrames:number}>=(p)=>{
 const offset=p.timelineOffset;const f=useCurrentFrame()+offset;
 const vf=authoredFrame(f);
 const candidate=beatAtFrame(narration,f);const beat=captionMode(candidate)==='show'?candidate:undefined;
 const index=narration.beats.findIndex(b=>b.startFrame===beat?.startFrame);const split=lineBreaks[index];
 const lines=beat?(split>0?[beat.text.slice(0,split).trim(),beat.text.slice(split).trim()].filter(Boolean):[beat.text]):undefined;
 return <AbsoluteFill data-qa-root="composition" style={{backgroundColor:'#d4c3aa',isolation:'isolate'}}>
 {vf<2190?<AbsoluteFill data-qa-track="V32 — Bidang POV">{f>=210 && f<524 ? <ReportCardPOV frame={f-210} visualFrame={vf}/> : <VectorPicture frame={vf}/>}</AbsoluteFill>:null}
 {vf>=2100&&vf<2190?<Closing frame={vf}/>:null}
 <ConceptCaptions frame={f} visualFrame={vf} beat={beat} lines={lines} enabled={p.showCinematicSubtitles ?? true} finalEnabled={p.showFinalCaptions} highlightLast={vf<1350&&[1,3,7,14,15].includes(index)}/>
 {p.showMusic && !p.showConceptMix && <MusicTrack offset={offset} frames={p.timelineFrames} gain={p.musicGain??1}/>}
 <VoiceoverTrack voiceEnabled={p.showRecordedVO} gain={p.voiceoverGain} offset={offset} frames={p.timelineFrames}/><FinalCaptionTrack enabled={p.showFinalCaptions} voiceEnabled={p.showVoiceOver&&!p.showRecordedVO} gain={p.voiceoverGain} offset={offset} frames={p.timelineFrames}/><SpatialProbe enabled={p.qaSpatialCapture} isolate={p.qaSpatialIsolation} offset={offset}/></AbsoluteFill>;
};
