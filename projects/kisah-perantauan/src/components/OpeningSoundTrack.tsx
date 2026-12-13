import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
// Candidate V12 piano + paper foley only; original VO is independent.
export const OpeningSoundTrack:React.FC<{enabled:boolean;gain:number;start?:number;end?:number}>=({enabled,gain,start=0,end=430})=>!enabled||start>=430?null:<Sequence from={0} durationInFrames={Math.min(430,end)-start} layout="none" name="Opening — piano dan foley DRAFT"><Audio src={staticFile('videos/kisah-perantauan/audio/music/opening-v12-support.wav')} startFrom={start} endAt={Math.min(430,end)} volume={Math.max(0,Math.min(1,gain))}/></Sequence>;
