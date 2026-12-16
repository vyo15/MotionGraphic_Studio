import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
// Candidate V12 isolated paper foley only; original VO is independent.
export const OpeningSoundTrack:React.FC<{enabled:boolean;gain:number;start?:number;end?:number}>=({enabled,gain,start=0,end=419})=>!enabled||start>=419?null:<Sequence from={0} durationInFrames={Math.min(419,end)-start} layout="none" name="Opening — foley kertas DRAFT"><Audio src={staticFile('videos/kisah-perantauan/audio/music/opening-v12-foley-smart-gap-v7.wav')} startFrom={start} endAt={Math.min(419,end)} volume={Math.max(0,Math.min(1,gain))}/></Sequence>;
