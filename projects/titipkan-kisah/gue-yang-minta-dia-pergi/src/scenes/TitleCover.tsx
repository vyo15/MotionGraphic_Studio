import React from 'react';
import {Photo} from './StoryArt';
import {AbsoluteFill,Interactive} from 'remotion';
const smooth=(f:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t);};

function PhotoHero(){return <Photo cover/>;}
export const CoverArtwork:React.FC<{tracked?:boolean;light?:number}>=({tracked=false,light=1})=><AbsoluteFill style={{isolation:'isolate',backgroundColor:'#303b3c'}}>
 <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute',inset:0,zIndex:1}} role="img" aria-label="Foto pernikahan ilustratif di atas meja, tanpa identitas">
  <defs><linearGradient id="cover3-base" x1="0%" y1="0%" x2="70%" y2="100%"><stop stopColor="#716d59"/><stop offset=".32" stopColor="#586765"/><stop offset=".68" stopColor="#3a4848"/><stop offset="1" stopColor="#263236"/></linearGradient>
   <radialGradient id="cover3-window" cx=".32" cy=".29" r=".69"><stop stopColor="#dfc095" stopOpacity=".32"/><stop offset=".52" stopColor="#c6a985" stopOpacity=".11"/><stop offset="1" stopColor="#c6a985" stopOpacity="0"/></radialGradient>
   <linearGradient id="cover3-lower" x1="0%" y1="12%" x2="0%" y2="100%"><stop stopColor="#273337" stopOpacity="0"/><stop offset="1" stopColor="#1f292e" stopOpacity=".46"/></linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#cover3-base)"/>
  <path d="M0 155L753 0L1006 0L0 499Z" fill="#d9c5a4" opacity=".08"/>
  <path d="M0 569L1022 72L1080 91L0 649Z" fill="#d9c5a4" opacity=".08"/>
  <rect width="1080" height="1920" fill="url(#cover3-window)" opacity={light}/>
  <rect y="1130" width="1080" height="790" fill="url(#cover3-lower)"/>
  {tracked?<Interactive.G name="Cover - Foto yang ditinggalkan" data-qa-track="Cover - Foto yang ditinggalkan" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><PhotoHero/></Interactive.G>:<PhotoHero/>}
 </svg>
</AbsoluteFill>;

export const TitleCover:React.FC<{frame:number}>=({frame})=>{
 const alpha=smooth(frame,9,27)*(1-smooth(frame,73,86));
 const light=.82+.18*smooth(frame,0,21);
 return <AbsoluteFill style={{isolation:'isolate'}}>
  <CoverArtwork tracked light={light}/>
  <Interactive.Div name="Cover - Judul awal" data-qa-track="Cover - Judul awal" style={{position:'absolute',left:123,top:1023,width:794,height:100,lineHeight:'100px',textAlign:'center',fontFamily:'MG Manrope, Arial, sans-serif',fontWeight:760,fontSize:83,color:'#f4ead1',zIndex:3,opacity:alpha}}>Aku Melepasmu</Interactive.Div>
  <Interactive.Div name="Cover - Judul akhir" data-qa-track="Cover - Judul akhir" style={{position:'absolute',left:123,top:1129,width:794,height:98,lineHeight:'98px',textAlign:'center',fontFamily:'MG Manrope, Arial, sans-serif',fontWeight:750,fontSize:77,color:'#ead0aa',zIndex:3,opacity:alpha}}>Karena Sayang</Interactive.Div>
 </AbsoluteFill>;
};