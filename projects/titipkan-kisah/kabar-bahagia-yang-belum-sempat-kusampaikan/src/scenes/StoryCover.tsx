import React from 'react';
import {AbsoluteFill,Interactive,interpolate,Easing} from 'remotion';
export const StoryCover:React.FC<{f:number;children:React.ReactNode}>=({f,children})=>{
 const fade=(a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.quad)});
 const alpha=fade(4,26)*(1-fade(76,89)), shade=fade(0,21)*(1-fade(76,89));
 return <AbsoluteFill>
 {children}
 <AbsoluteFill style={{background:'radial-gradient(ellipse at 54% 75%, transparent 10%, #13212066 58%, #102021cc 100%), linear-gradient(180deg, #101b2070 13%, #101b20b0 30%, #101b2030 58%)',opacity:shade}}/>
 <Interactive.Div name="S06 - Judul sampul" data-qa-track="S06 - Judul sampul" style={{position:'absolute',left:160,right:180,top:420,height:206,textWrap:'balance',textAlign:'center',fontFamily:'MG Manrope, Arial, sans-serif',fontSize:93,fontWeight:750,lineHeight:1.10,letterSpacing:-3,color:'#f8f4ea',opacity:alpha}}>
 Kabar Bahagia yang Tak Sampai
 </Interactive.Div>
 </AbsoluteFill>;
};
