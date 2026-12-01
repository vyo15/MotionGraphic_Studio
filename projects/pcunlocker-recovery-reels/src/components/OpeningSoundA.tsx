import React from 'react';
import {Audio,Sequence,staticFile} from 'remotion';
import soundCues from '../../production/sound-cues.json';
// Opening A: legacy scene-local playback only. No additional global audio track.
const assets:Record<string,string>={
  'audio/sfx/keyboard-typing-01.wav':staticFile('videos/pcunlocker-recovery-reels/audio/sfx/keyboard-typing-01.wav'),
  'audio/sfx/dustyroom-cgs-27.wav':staticFile('videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-27.wav'),
  'audio/sfx/transition-swoosh-adh-01.wav':staticFile('videos/pcunlocker-recovery-reels/audio/sfx/transition-swoosh-adh-01.wav'),
  'audio/sfx/dustyroom-cgs-16.wav':staticFile('videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-16.wav'),
};
export const OpeningSoundA:React.FC<{scene:'S01'|'S02';volume:number}>=({scene,volume})=>{
 const offset=scene==='S01'?0:150;
 return <>{soundCues.cues.filter(c=>c.scene===scene&&c.status==='ready'&&c.file&&assets[c.file]).map(c=>{
  const duration=c.endFrame-c.startFrame+1;
  const gain=Math.min(1,Math.max(0,volume/0.85*Math.pow(10,(c.gainDb??0)/20)));
  const fade=(c as {previewTrimFadeFrames?:number}).previewTrimFadeFrames??0;
  return <Sequence key={c.id} name={c.id} from={c.startFrame-offset} durationInFrames={duration} layout="none"><Audio src={assets[c.file!]} volume={f=>gain*(fade?Math.max(0,Math.min(1,(duration-1-f)/fade)):1)}/></Sequence>;
 })}</>;
};
