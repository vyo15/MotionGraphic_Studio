import React from 'react';
import {Audio, staticFile} from 'remotion';
// One printed original piano score, global frame slices; no duplicate playback.
export const MusicTrack:React.FC<{enabled?:boolean;gain?:number;start?:number;end?:number}>=({enabled=true,gain=1,start=0,end=1930})=>enabled&&start<1810?<Audio src={staticFile('videos/kisah-perantauan/audio/music/story-score-v1.wav')} startFrom={start} endAt={Math.min(end,1810)} volume={Math.max(0,Math.min(1,gain))}/>:null;
