import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
import {CinematicGrade} from '../components/CinematicGrade';
const smooth=(t:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
const BUBBLE='M-70 98 L-110 128 Q-115 132 -115 125 V98 H-117 C-141 98 -157 82 -157 58 V-58 C-157 -82 -141 -98 -117 -98 H117 C141 -98 157 -82 157 -58 V58 C157 82 141 98 117 98 H-70 Z';
const QUOTE='M0 12 C0 -21 17 -42 45 -50 Q49 -51 50 -47 L53 -35 Q54 -31 49 -30 C33 -25 25 -15 23 -4 H46 Q51 -4 51 1 V39 Q51 44 46 44 H5 Q0 44 0 39 Z';
// V10: exact terminal S12 framing derived from the manifest. No zoom or separate backdrop.
const terminalFrame=manifest.segments[11].startFrame+manifest.segments[11].durationInFrames-1-24;
// Separate editable title and brand layers: never mount invisible duplicate tracks.
const ClosingBackground:React.FC<{focus:number}>=({focus})=><>
<AbsoluteFill style={{zIndex:0,filter:`blur(${focus*12}px)`}}><CinematicGrade look="opening" endingFrame={terminalFrame}><EndingCinematicWorld frame={terminalFrame-manifest.segments[8].startFrame}/></CinematicGrade></AbsoluteFill>
<AbsoluteFill style={{zIndex:1,backgroundColor:'#292720',opacity:focus*.48}}/>
</>;
export const StoryCover:React.FC=()=>{const f=useCurrentFrame(),title=smooth(f,0,9)*(1-smooth(f,81,90));return <AbsoluteFill style={{isolation:'isolate',fontFamily:'MG Manrope, Arial, sans-serif'}}>
<ClosingBackground focus={0}/>
<Interactive.Div name="Cover — Judul 1" data-qa-track="Cover — Judul 1" style={{position:'absolute',zIndex:2,left:90,top:458,width:900,height:112,display:'flex',justifyContent:'center',alignItems:'center',fontSize:94,fontWeight:800,color:'#493B30',opacity:title,translate:'0px 0px',scale:1,rotate:'0deg'}}>Anak Bungsu</Interactive.Div>
<Interactive.Div name="Cover — Judul 2" data-qa-track="Cover — Judul 2" style={{position:'absolute',zIndex:2,left:90,top:570,width:900,height:112,display:'flex',justifyContent:'center',alignItems:'center',fontSize:94,fontWeight:800,color:'#735022',opacity:title,translate:'0px 0px',scale:1,rotate:'0deg'}}>Juga Lelah</Interactive.Div>
</AbsoluteFill>;};
export const EmotionalOutro:React.FC=()=>{const f=useCurrentFrame()+90,focus=smooth(f,90,101),u=Math.max(0,(f-90)/30)*1.85;
const q1=smooth(u,.43,1.38),q2=smooth(u,.61,1.58),outline=smooth(u,1.03,1.95),name1=smooth(u,1.97,2.70),name2=smooth(u,2.33,3.02);
return <AbsoluteFill style={{isolation:'isolate',fontFamily:'MG Manrope, Arial, sans-serif'}}>
<ClosingBackground focus={focus}/>
<svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:'absolute',left:0,top:0,zIndex:2}}><Interactive.G name="Outro — Simbol percakapan" data-qa-track="Outro — Simbol percakapan" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><g transform="translate(540 815) scale(1.65)">
<path d={BUBBLE} fill="none" stroke="#F5F1EA" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-outline} opacity={Math.min(1,outline*7)}/>
<path d={QUOTE} fill="#CE9076" transform={`translate(${-58-96*(1-q1)} ${-14+24*(1-q1)-17*Math.sin(Math.PI*q1)}) scale(${.83+.17*q1})`} opacity={Math.min(1,q1*3)}/>
<path d={QUOTE} fill="#CE9076" transform={`translate(${9-67*(1-q2)} ${-14+53*(1-q2)-17*Math.sin(Math.PI*q2)}) scale(${.83+.17*q2})`} opacity={Math.min(1,q2*3)}/></g></Interactive.G></svg>
<AbsoluteFill style={{zIndex:3,top:1060,height:140,display:'flex',flexDirection:'row',justifyContent:'center',alignItems:'center',gap:24}}>
<Interactive.Div name="Outro — Teks brand Titipkan" data-qa-track="Outro — Teks brand Titipkan" style={{fontSize:109,fontWeight:750,color:'#F5F1EA',whiteSpace:'nowrap',translate:`${-12*(1-name1)}px 0px`,scale:1,rotate:'0deg',opacity:name1}}>Titipkan</Interactive.Div>
<Interactive.Div name="Outro — Teks brand Kisah" data-qa-track="Outro — Teks brand Kisah" style={{fontSize:109,fontWeight:750,color:'#F5F1EA',whiteSpace:'nowrap',translate:`${12*(1-name2)}px 0px`,scale:1,rotate:'0deg',opacity:name2}}>Kisah</Interactive.Div></AbsoluteFill>
</AbsoluteFill>;};
