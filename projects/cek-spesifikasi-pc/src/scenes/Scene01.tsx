import React from 'react';
import {AbsoluteFill,Interactive,interpolate,useCurrentFrame} from 'remotion';
import {ComputerReadoutGlyph} from '../components/VisualGlyphs';
import {CLAMP} from '../animations/interaction';
export const Scene01:React.FC<{showSubtitles?:boolean}> = () => {
 const frame=useCurrentFrame();
 return <AbsoluteFill>
    <Interactive.Div name="S01 — Judul" data-qa-track="S01 — Judul" style={{position:'absolute',left:120,top:370,width:800,height:170,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg',fontFamily:'MG Poppins, Poppins, Arial, sans-serif',fontSize:68,fontWeight:800,color:'#202020',textAlign:'center',lineHeight:1.2}}>Cek spesifikasi PC</Interactive.Div>
    <Interactive.Div name="S01 — Komputer" data-qa-track="S01 — Komputer" style={{position:'absolute',left:280,top:650,width:480,height:330,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg'}}><ComputerReadoutGlyph progress={interpolate(frame,[9,48],[0,1],CLAMP)}/></Interactive.Div>
    <Interactive.Div name="S01 — Label" data-qa-track="S01 — Label" style={{position:'absolute',left:150,top:1060,width:740,height:95,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg',fontFamily:'Segoe UI, Arial, sans-serif',fontSize:42,fontWeight:600,color:'#202020',textAlign:'center',lineHeight:1.2}}>Tanpa buka casing</Interactive.Div>
 </AbsoluteFill>;
};
