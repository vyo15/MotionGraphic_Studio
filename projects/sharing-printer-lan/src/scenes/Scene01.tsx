import React from 'react';
import {AbsoluteFill,Audio,Interactive,Sequence,staticFile,useCurrentFrame} from 'remotion';
import {Topology01} from '../components/Topology01';
import {Captions01} from '../components/Captions01';
import {ramp} from '../animations/motion';
import type {VideoProps} from '../config/props';
export const Scene01:React.FC<VideoProps>=({showSubtitles,showVoiceover=true,voiceoverGain=1})=>{
 const f=useCurrentFrame();
 // User ACC preview: beat-specific topology time mapping, same original editable objects.
 const keys=[[0,2.45],[5,2.6],[30,4.05],[34,4.15],[48,5],[52,5.45],[66,6.3],[78,7.15],[83,7.35],[105,8.45],[109,8.5],[120,9],[150,9.17]];
 const i=keys.findIndex(k=>k[0]>=f);const a=keys[Math.max(0,i-1)],b=keys[Math.max(0,i)];
 const t=i<0?9.17:i===0?keys[0][1]:a[1]+(b[1]-a[1])*(f-a[0])/(b[0]-a[0]);
 const exit=1-ramp(f,136,150);
 // Separate visual anchor: +112 screen pixels after outer 0.8 scale.
 return <AbsoluteFill style={{opacity:ramp(f,0,7)}}>
    {showVoiceover && <Sequence name="VO S01" from={0} durationInFrames={112} layout="none"><Audio src={staticFile('videos/sharing-printer-lan/audio/voiceover/s01-demo-clean.wav')} volume={Math.max(0,Math.min(1,Number.isFinite(voiceoverGain)?voiceoverGain:1))}/></Sequence>}
  <div style={{position:'absolute',inset:0,transform:'translateY(140px)'}}><Topology01 t={t}/></div>
  <div style={{position:'absolute',inset:0,opacity:ramp(f,9,20)*exit}}>
    <Interactive.Div name="S01 — Headline 1 printer" style={{position:'absolute',left:40,top:306.25,width:1000,height:100,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'MG Poppins, sans-serif',fontSize:80,fontWeight:700,lineHeight:1.1,color:'#202020',textAlign:'center'}}>1 PRINTER</Interactive.Div>
  </div>
  <div style={{position:'absolute',inset:0,opacity:ramp(f,65,77)*exit}}>
    <Interactive.Div name="S01 — Headline banyak komputer" style={{position:'absolute',left:40,top:420,width:1000,height:72,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'MG Poppins, sans-serif',fontSize:60,fontWeight:700,lineHeight:1.1,color:'#202020',textAlign:'center'}}>BANYAK KOMPUTER</Interactive.Div>
  </div>
  <Captions01 showSubtitles={showSubtitles}/>
 </AbsoluteFill>;
};
