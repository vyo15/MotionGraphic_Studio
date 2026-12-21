import React from 'react';
import {Audio,Sequence,staticFile} from 'remotion';
import manifest from '../../motiongraphic-video.json';
export const VoiceoverTrack:React.FC<{enabled:boolean;gain:number;offset:number;frames:number}>=({enabled,gain,offset,frames})=>{
 const end=Math.min(offset+frames,manifest.segments[6].startFrame);
 if(!enabled||offset>=end||gain<=0)return null;
 return <Sequence from={0} durationInFrames={end-offset} layout="none"><Audio src={staticFile('videos/gue-disuruh-masuk-lewat-pintu-belakang/audio/voiceover/final-vo.wav')} trimBefore={offset} trimAfter={end} volume={Math.min(1,gain)}/></Sequence>;
};
