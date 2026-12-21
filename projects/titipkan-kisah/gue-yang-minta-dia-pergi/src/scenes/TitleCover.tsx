import React from 'react';
import {AbsoluteFill,Interactive} from 'remotion';
const smooth=(f:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t);};

function PhotoHero(){
 return <g transform="translate(304 507) rotate(-9 217 187)">
 <defs>
  <linearGradient id="cover3-paper" x1="0%" y1="0%" x2="80%" y2="95%"><stop stopColor="#eee1bf"/><stop offset=".55" stopColor="#c7b48a"/><stop offset="1" stopColor="#93836a"/></linearGradient>
  <linearGradient id="cover3-photo" x1="0%" y1="0%" x2="38%" y2="100%"><stop stopColor="#97a895"/><stop offset=".58" stopColor="#5f776b"/><stop offset="1" stopColor="#4d625d"/></linearGradient>
  <radialGradient id="cover3-ao"><stop stopColor="#182524" stopOpacity=".66"/><stop offset=".50" stopColor="#182524" stopOpacity=".33"/><stop offset="1" stopColor="#182524" stopOpacity="0"/></radialGradient>
  <clipPath id="cover3-printclip"><rect x="28" y="27" width="375" height="323" rx="5"/></clipPath>
 </defs>
 <ellipse cx="237" cy="374" rx="307" ry="150" fill="url(#cover3-ao)"/>
 <path d="M0 15H435L433 410L8 418Z" fill="#68584a" opacity=".78"/>
 <rect width="431" height="412" rx="9" fill="url(#cover3-paper)"/>
 <g clipPath="url(#cover3-printclip)">
  <rect x="28" y="27" width="375" height="323" fill="url(#cover3-photo)"/>
  <path d="M50 352V191Q72 61 229 71Q361 74 384 190V351" fill="none" stroke="#d7c595" strokeWidth="19" opacity=".71"/>
  <path d="M28 325Q109 263 186 308Q292 260 404 293V356H28Z" fill="#526862"/>
  <path d="M160 352Q170 281 193 258Q190 226 218 212Q250 204 262 231Q265 259 253 271L291 352Z" fill="#d3c7a6"/>
  <path d="M186 273Q184 218 221 214Q250 213 258 236L276 303Q240 284 219 307Q197 294 174 306Z" fill="#e7d8b5"/>
  <path d="M284 355Q291 298 317 282Q312 251 337 233Q366 218 382 250Q390 283 372 298L412 355Z" fill="#475855"/>
  <path d="M309 258Q312 225 343 223Q379 222 388 252L383 263Q369 240 350 249L317 271Z" fill="#394341"/>
  {[[55,95],[71,124],[99,98],[329,90],[350,121],[375,111],[80,265],[365,252]].map(([x,y],i)=><g key={i} opacity=".79"><path d={'M'+x+' '+y+'q-29-22-17-35q26 0 27 21q13-27 31-22q3 25-21 38z'} fill={i%2?'#7d906a':'#a2a57e'}/><circle cx={x+9} cy={y-5} r={i%2?7:9} fill={i%2?'#bc9876':'#ded0a0'}/></g>)}
  <path d="M27 25L114 25L408 294V350H369Z" fill="#f3e2b1" opacity=".13"/>
 </g>
 <rect x="26" y="25" width="379" height="326" rx="6" fill="none" stroke="#a6997d" strokeWidth="3"/>
 </g>;
}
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