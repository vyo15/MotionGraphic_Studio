import React from 'react';
import phrases from '../config/phrase-captions.json';

// One global timeline; opening layout is the V15 concept baseline (SVG baselines).
// Use the same component for native full/segment and concept preview, no extra track.
export const OpeningCaption: React.FC<{frame:number}> = ({frame}) => {
  if (frame < 0 || (frame >= 696 && frame < 1069)) return null;
  const cue = phrases.cues.find(c => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const lines = cue.text.split('\n');
  const photo = (frame >= 142 && frame < 304) || frame >= 1677;
  const primary = photo ? '#493B30' : '#F8F4EA';
  const accent = photo ? '#735022' : '#F2D4A0';
  const opacity = Math.min(1, (frame-cue.start+1)/3, (cue.end-frame)/3);
  return <g data-qa-caption="active" data-caption-start={cue.start*1000/30} data-caption-end={cue.end*1000/30} opacity={opacity} fontFamily="MG Inter, Inter, Arial, sans-serif" fontSize={frame>=430&&frame<586?44:34} fontWeight={500} textAnchor="middle" style={{color:primary}}>
    {lines.map((line,i)=>{
      const j = cue.accent ? line.indexOf(cue.accent) : -1;
      return <text key={i} x={520} y={(frame>=430&&frame<586?1734:1518)+(i-(lines.length-1)/2)*35} fill={primary} stroke={frame>=1069?(photo?"#E9D8B8":"#493B30"):undefined} strokeWidth={frame>=1069?1.8:undefined} strokeOpacity={frame>=1069?.40:undefined} paintOrder={frame>=1069?"stroke fill":undefined}>{j<0 ? line : <>{line.slice(0,j)}<tspan fill={accent} fontWeight={600}>{cue.accent}</tspan>{line.slice(j+cue.accent.length)}</>}</text>;
    })}
  </g>;
};

// Existing ASR candidate phrase cues, on one global timeline for all scenes. Listening review pending.
export const Guide: React.FC<{frame:number;enabled?:boolean}> = ({frame,enabled}) => {
  if (!enabled) return null;
  if ((frame >= 0 && frame < 696) || frame >= 1069) return <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position:'absolute',left:0,top:0,pointerEvents:'none'}}><OpeningCaption frame={frame}/></svg>;
  if (frame >= 0) {
    const cue = phrases.cues.find(c => frame >= c.start && frame < c.end);
    if (!cue) return null;
    const opacity = Math.min(1, (frame-cue.start+1)/3, (cue.end-frame)/3);
    const photo = frame >= 142 && frame < 304;
    const accentStart = cue.accent ? cue.text.indexOf(cue.accent) : -1;
    const content = accentStart < 0 ? cue.text : <>{cue.text.slice(0,accentStart)}<span style={{color:photo?'#735022':'#F2D4A0',fontWeight:600}}>{cue.accent}</span>{cue.text.slice(accentStart+cue.accent.length)}</>;
    return <div style={{position:'absolute',left:120,top:1470,width:800,height:70,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',opacity}}>
      <div data-qa-caption="active" data-caption-start={cue.start*1000/30} data-caption-end={cue.end*1000/30} style={{position:'relative',fontFamily:'MG Inter, Inter, Arial, sans-serif',fontSize:34,fontWeight:500,lineHeight:'35px',textAlign:'center',color:photo?'#493B30':'#F8F4EA',whiteSpace:'pre-line'}}>{content}</div>
    </div>;
  }
  return null;
};
