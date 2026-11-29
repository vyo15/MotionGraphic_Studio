import React from 'react';
import {AbsoluteFill,Interactive,interpolate,useCurrentFrame} from 'remotion';
import {CLAMP} from '../animations/interaction';
export const Scene03:React.FC<{showSubtitles?:boolean}> = ({showSubtitles=false}) => {
 const frame=useCurrentFrame();
 return <AbsoluteFill>
    <Interactive.Div name="S03 — Judul" data-qa-track="S03 — Judul" style={{position:'absolute',left:120,top:570,width:800,height:310,fontFamily:'MG Poppins, Poppins, Arial, sans-serif',fontSize:64,fontWeight:700,color:'#202020',textAlign:'center',lineHeight:1.1,opacity:1,translate:'0px 0px',scale:1,rotate:'0deg',letterSpacing:'-0.02em'}}>Coba tulis di komentar.</Interactive.Div>
 </AbsoluteFill>;
};
