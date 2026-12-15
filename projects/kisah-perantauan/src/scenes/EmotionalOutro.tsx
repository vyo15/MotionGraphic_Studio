import React from 'react';
import {AbsoluteFill, Interactive, useCurrentFrame, useVideoConfig} from 'remotion';

// V5 compact: same wording/visual hierarchy, 5.6s reflection + 5.1s brand signature. Local frame clock.
const smooth=(t:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
const BUBBLE='M-70 98 L-110 128 Q-115 132 -115 125 V98 H-117 C-141 98 -157 82 -157 58 V-58 C-157 -82 -141 -98 -117 -98 H117 C141 -98 157 -82 157 -58 V58 C157 82 141 98 117 98 H-70 Z';
const QUOTE='M0 12 C0 -21 17 -42 45 -50 Q49 -51 50 -47 L53 -35 Q54 -31 49 -30 C33 -25 25 -15 23 -4 H46 Q51 -4 51 1 V39 Q51 44 46 44 H5 Q0 44 0 39 Z';
export const EmotionalOutro:React.FC=()=>{
 const frame=useCurrentFrame(), {fps}=useVideoConfig(), t=frame/fps, u=t-5.6;
 const a=smooth(t,.08,.50),b=smooth(t,.56,1.06),c=smooth(t,2.80,3.22),d=smooth(t,3.36,3.86);
 const fade1=1-smooth(t,2.50,2.80),fade2=1-smooth(t,5.30,5.60);
 const q1=smooth(u,.43,1.38),q2=smooth(u,.61,1.58),outline=smooth(u,1.03,1.95);
 const name1=smooth(u,1.97,2.70),name2=smooth(u,2.33,3.02),cta=smooth(u,3.05,3.85);
 return <AbsoluteFill style={{backgroundColor:'#151515',fontFamily:'MG Manrope, Arial, sans-serif'}}>
 {t<2.8?<>
 <Interactive.Div name="Outro — Teks refleksi 1" data-qa-track="Outro — Teks refleksi 1" style={{position:'absolute',left:132,top:877,width:776,height:72,display:'flex',alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',fontSize:47,fontWeight:700,lineHeight:1,color:'#F5F1EA',translate:`${12*(1-a)}px 0px`,scale:1,rotate:'0deg',opacity:a*fade1}}>Kita mungkin tak saling mengenal.</Interactive.Div>
 <Interactive.Div name="Outro — Teks refleksi 2" data-qa-track="Outro — Teks refleksi 2" style={{position:'absolute',left:132,top:962,width:776,height:80,display:'flex',alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',fontSize:56,fontWeight:750,lineHeight:1,color:'#F5F1EA',translate:`${12*(1-b)}px 0px`,scale:1,rotate:'0deg',opacity:b*fade1}}>Kisah kita pun berbeda.</Interactive.Div>
 </>:t<5.6?<>
 <Interactive.Div name="Outro — Teks koneksi 1" data-qa-track="Outro — Teks koneksi 1" style={{position:'absolute',left:132,top:877,width:776,height:72,display:'flex',alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',fontSize:54,fontWeight:700,lineHeight:1,color:'#F5F1EA',translate:`${12*(1-c)}px 0px`,scale:1,rotate:'0deg',opacity:c*fade2}}>Namun, lewat sebuah kisah,</Interactive.Div>
 <Interactive.Div name="Outro — Teks koneksi 2" data-qa-track="Outro — Teks koneksi 2" style={{position:'absolute',left:132,top:962,width:776,height:80,display:'flex',alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',fontSize:58,fontWeight:800,lineHeight:1,color:'#CE9076',translate:`${12*(1-d)}px 0px`,scale:1,rotate:'0deg',opacity:d*fade2}}>kita bisa saling memahami.</Interactive.Div>
 </>:<>
 <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute',left:0,top:0}}>
 <Interactive.G name="Outro — Simbol percakapan" data-qa-track="Outro — Simbol percakapan" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
 <g transform="translate(540 828)">
 <path d={BUBBLE} fill="none" stroke="#F5F1EA" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-outline} opacity={Math.min(1,outline*7)}/>
 <path d={QUOTE} fill="#CE9076" transform={`translate(${-58-96*(1-q1)} ${-14+24*(1-q1)-17*Math.sin(Math.PI*q1)}) scale(${.83+.17*q1})`} opacity={Math.min(1,q1*3)}/>
 <path d={QUOTE} fill="#CE9076" transform={`translate(${9-67*(1-q2)} ${-14+53*(1-q2)-17*Math.sin(Math.PI*q2)}) scale(${.83+.17*q2})`} opacity={Math.min(1,q2*3)}/>
 </g></Interactive.G></svg>
 <Interactive.Div name="Outro — Teks brand Titipkan" data-qa-track="Outro — Teks brand Titipkan" style={{position:'absolute',left:209,top:1006,width:384,height:122,display:'flex',alignItems:'center',justifyContent:'center',fontSize:96,fontWeight:750,lineHeight:1,whiteSpace:'nowrap',color:'#F5F1EA',translate:`${-12*(1-name1)}px 0px`,scale:1,rotate:'0deg',opacity:name1}}>Titipkan</Interactive.Div>
 <Interactive.Div name="Outro — Teks brand Kisah" data-qa-track="Outro — Teks brand Kisah" style={{position:'absolute',left:612,top:1006,width:259,height:122,display:'flex',alignItems:'center',justifyContent:'center',fontSize:96,fontWeight:750,lineHeight:1,whiteSpace:'nowrap',color:'#F5F1EA',translate:`${12*(1-name2)}px 0px`,scale:1,rotate:'0deg',opacity:name2}}>Kisah</Interactive.Div>
 <Interactive.Div name="Outro — CTA" data-qa-track="Outro — CTA" style={{position:'absolute',left:172,top:1139,width:736,height:56,display:'flex',alignItems:'center',justifyContent:'center',fontSize:40,fontWeight:600,lineHeight:1,whiteSpace:'nowrap',color:'#C1BBB5',translate:`${8*(1-cta)}px 0px`,scale:1,rotate:'0deg',opacity:cta}}>Bagaimana dengan kisahmu?</Interactive.Div>
 </>}
 </AbsoluteFill>;
};
