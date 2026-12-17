import React from 'react';
import phrases from '../config/phrase-captions.json';

// Project-local cinematic phrase DRAFT. One screen-space track for full and segment.
// Use the actual selected V22 audio candidate clock, emotional pauses and the original adaptive palette.
// Text only: no backing gradient, shadow, outline, movement or per-scene scaling.
export const OpeningCaption: React.FC<{frame:number}> = ({frame}) => {
  const cue = (phrases.cues as Array<{start:number;end:number;text:string;accent:string;palette?:string}>).find(c => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const lines = cue.text.split('\n');
  // Palette changes occur on cue boundaries, never during a displayed phrase.
  const photo = cue.palette === 'photo';
  const primary = photo ? '#493B30' : '#F8F4EA';
  const accent = photo ? '#735022' : '#F2D4A0';
  const opacity = Math.min(1, (frame-cue.start+1)/3, (cue.end-frame)/3);
  return <g data-qa-caption="active" data-caption-start={cue.start*1000/30} data-caption-end={cue.end*1000/30} opacity={opacity} fontFamily="MG Inter, Inter, Arial, sans-serif" fontSize={44} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{color:primary}}>
    {lines.map((line,i)=>{
      const j = cue.accent ? line.indexOf(cue.accent) : -1;
      return <text key={i} x={520} y={1505+(i-(lines.length-1)/2)*50} fill={primary}>{j<0 ? line : <>{line.slice(0,j)}<tspan fill={accent} fontWeight={700}>{cue.accent}</tspan>{line.slice(j+cue.accent.length)}</>}</text>;
    })}
  </g>;
};

export const Guide: React.FC<{frame:number;enabled?:boolean}> = ({frame,enabled}) => {
  if (!enabled) return null;
  return <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position:'absolute',left:0,top:0,pointerEvents:'none'}}><OpeningCaption frame={frame}/></svg>;
};
