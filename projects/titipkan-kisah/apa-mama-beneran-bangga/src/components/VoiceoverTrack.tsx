import React from 'react';
import {Audio,Sequence,staticFile} from 'remotion';
import {OPENING_LEAD} from '../config/vo-visual-clock';
import manifest from '../../motiongraphic-video.json';
// Original PCM unchanged. One playback takes the lead-in as sequence placement, not a stretch.
export const VoiceoverTrack:React.FC<{enabled?:boolean;voiceEnabled?:boolean;gain?:number;offset?:number;frames?:number}>=({voiceEnabled=false,gain=1,offset=0,frames=manifest.durationInFrames})=>{
 const start=Math.max(offset,OPENING_LEAD),end=Math.min(OPENING_LEAD+1351,offset+frames);
 if(!voiceEnabled||start>=end)return null;
 return <Sequence from={start-offset} durationInFrames={end-start} layout="none"><Audio src={staticFile('videos/apa-mama-beneran-bangga/audio/voiceover/final-vo.wav')} trimBefore={start-OPENING_LEAD} trimAfter={end-OPENING_LEAD} volume={gain}/></Sequence>;
};
