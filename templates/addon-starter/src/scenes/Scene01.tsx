import React from 'react';
import {AbsoluteFill,Interactive,interpolate,useCurrentFrame} from 'remotion';
import {CLAMP} from '../animations/interaction';
export const Scene01:React.FC<{showSubtitles?:boolean}> = ({showSubtitles=false}) => {
 const frame=useCurrentFrame();
 return <AbsoluteFill>
    <Interactive.Div name="S01 — Judul" data-qa-track="S01 — Judul" style={{position:'absolute',left:120,top:565,width:800,height:210,fontFamily:'MG Poppins, Poppins, Arial, sans-serif',fontSize:64,fontWeight:800,color:'#202020',textAlign:'center',lineHeight:1.05,opacity:1,translate:'0px 0px',scale:1,rotate:'0deg',letterSpacing:'-0.03em'}}>Mau buka Run tanpa mencari menu?</Interactive.Div>
 </AbsoluteFill>;
};
