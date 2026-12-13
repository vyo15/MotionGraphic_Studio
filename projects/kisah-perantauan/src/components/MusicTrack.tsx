import React from 'react';
import {Audio,staticFile} from 'remotion';
import {smooth} from './V14Art';
// Independent music control. One file / one global frame envelope in full & scene review.
const level=(f:number)=>{
 const arc=.65+.19*smooth(f,158,245)-.21*smooth(f,264,345)+.21*smooth(f,1069,1170)-.75*smooth(f,1280,1370)+.60*smooth(f,1410,1488)-.22*smooth(f,1540,1750);
 return Math.max(0,arc)*smooth(f,-1,28)*(1-smooth(f,1780,1929));
};
export const MusicTrack:React.FC<{enabled?:boolean;gain?:number;start?:number;end?:number}>=({enabled=true,gain=1,start=0,end=1930})=> enabled?<Audio src={staticFile('videos/kisah-perantauan/audio/music/v14-original-piano.wav')} startFrom={start} endAt={end} volume={f=>Math.min(1,Math.max(0,gain)*.20*level(f+start))}/>:null;
