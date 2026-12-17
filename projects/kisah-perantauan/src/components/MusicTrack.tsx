import React from 'react';
import {Audio, staticFile} from 'remotion';
import manifest from '../../motiongraphic-video.json';
const scoreEnd=Math.min(1951,manifest.durationInFrames);
// One printed licensed audition score, global frame slices; no duplicate playback.
export const MusicTrack:React.FC<{enabled?:boolean;gain?:number;start?:number;end?:number}>=({enabled=true,gain=1,start=0,end=scoreEnd})=>enabled&&start<scoreEnd?<Audio src={staticFile('videos/kisah-perantauan/audio/music/v22-undertow-minimal.wav')} startFrom={start} endAt={Math.min(end,scoreEnd)} volume={Math.max(0,Math.min(1,gain))}/>:null;
