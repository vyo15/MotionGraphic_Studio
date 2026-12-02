import React from 'react';
import {AbsoluteFill,Interactive,interpolate,useCurrentFrame} from 'remotion';
import {ComputerGlyph,WindowsMark} from '../components/VisualGlyphs';
import {CLAMP} from '../animations/interaction';
export const Scene04:React.FC<{showSubtitles?:boolean}> = () => {
 const frame=useCurrentFrame();
 return <AbsoluteFill>
    {frame>=0&&frame<45? <Interactive.Div name="S04 — Command" data-qa-track="S04 — Command" style={{position:'absolute',left:160,top:610,width:720,height:130,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg',fontFamily:'Segoe UI, Arial, sans-serif',fontSize:72,fontWeight:700,color:'#202020',textAlign:'center',backgroundColor:'#FFFFFF',border:'2px solid #E7E7E5',borderRadius:12,lineHeight:'130px'}}>msinfo32</Interactive.Div> : null}
    {frame>=20&&frame<45? <Interactive.Div name="S04 — Mini result" data-qa-track="S04 — Mini result" style={{position:'absolute',left:160,top:830,width:720,height:150,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg',fontFamily:'Segoe UI, Arial, sans-serif',fontSize:48,fontWeight:600,color:'#202020',textAlign:'center',backgroundColor:'#FFFFFF',border:'2px solid #E7E7E5',borderRadius:12,lineHeight:'150px'}}>System Information</Interactive.Div> : null}
    {frame>=45&&frame<150? <Interactive.Div name="S04 — Judul" data-qa-track="S04 — Judul" style={{position:'absolute',left:120,top:380,width:800,height:95,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg',fontFamily:'MG Poppins, Poppins, Arial, sans-serif',fontSize:66,fontWeight:800,color:'#202020',textAlign:'center',lineHeight:1.2}}>Cek spesifikasi PC</Interactive.Div> : null}
    {frame>=45&&frame<150? <Interactive.Div name="S04 — Hero" data-qa-track="S04 — Hero" style={{position:'absolute',left:280,top:620,width:480,height:330,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg'}}><ComputerGlyph/></Interactive.Div> : null}
    {frame>=45&&frame<150? <Interactive.Div name="S04 — Command hero" data-qa-track="S04 — Command hero" style={{position:'absolute',left:150,top:1070,width:740,height:100,boxSizing:'border-box',translate:'0px 0px',scale:1,rotate:'0deg',fontFamily:'Segoe UI, Arial, sans-serif',fontSize:48,fontWeight:700,color:'#202020',textAlign:'center',lineHeight:1.2}}>Win + R → msinfo32</Interactive.Div> : null}
 </AbsoluteFill>;
};
