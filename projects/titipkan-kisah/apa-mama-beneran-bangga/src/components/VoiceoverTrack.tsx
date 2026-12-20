import React from 'react';
import {Audio,staticFile} from 'remotion';

// The S03 pause is in the PCM master. Keep one media node across every scene cut.
export const VoiceoverTrack:React.FC<{enabled?:boolean;voiceEnabled?:boolean;gain?:number;offset?:number;frames?:number}>=({voiceEnabled=false,gain=1,offset=0,frames=1561})=>{
 const end=Math.min(1351,offset+frames);
 if(!voiceEnabled || offset>=end) return null;
 return <Audio src={staticFile('videos/apa-mama-beneran-bangga/audio/voiceover/final-vo.wav')}
   trimBefore={offset} trimAfter={end} volume={gain}/>;
};
