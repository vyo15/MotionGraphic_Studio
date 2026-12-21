import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
const ease=(f:number,a:number,b:number)=>{const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t);};

// Same turquoise lunchbox motif as S04 and S05, in a settled new close insert.
// No camera motion; the room and shadows remain still.
export const CoverArt:React.FC<{editable?:boolean}>=({editable=false})=>{
 const hero=<>
 <g transform="translate(145 493) rotate(-6) scale(1.57)">
  <ellipse cx="78" cy="72" rx="100" ry="25" fill="url(#coverAO)"/><ellipse cx="77" cy="70" rx="74" ry="9" fill="url(#coverContact)"/>
  <path d="M4 28Q5 17 17 15H139Q152 16 152 30L146 64Q143 70 134 71H19Q7 69 6 59Z" fill="url(#coverCase)"/>
  <path d="M0 17Q0 6 19 5H139Q157 7 157 18L153 28Q152 33 137 33H16Q2 31 1 26Z" fill="#42685c"/>
  <path d="M5 16Q6 8 22 8H138Q151 9 152 17Q152 25 138 26H20Q6 24 5 16Z" fill="url(#coverLid)"/>
  <path d="M20 16H137" stroke="#d5e5ce" strokeWidth="1.4" opacity=".42" strokeLinecap="round"/>
  <path d="M68 28H91V49Q80 54 68 49Z" fill="url(#coverLatch)"/>
  <path d="M20 59Q73 61 140 58" stroke="#b1caba" opacity=".22" fill="none"/>
 </g>
 </>;
 return <svg width="1080" height="1920" viewBox="0 0 540 960" aria-label="Kotak bekal Ibu di meja rumah, diam" style={{position:'absolute',inset:0}}>
 <defs>
  <linearGradient id="coverWall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#493e36"/><stop offset=".68" stopColor="#6b5445"/><stop offset="1" stopColor="#8c7259"/></linearGradient>
  <linearGradient id="coverTable" x1="0" y1="0" x2=".65" y2="1"><stop stopColor="#b39a7a"/><stop offset=".47" stopColor="#8d725a"/><stop offset="1" stopColor="#4e453c"/></linearGradient>
  <radialGradient id="coverLight" cx=".39" cy=".46" r=".65"><stop stopColor="#f2d4a6" stopOpacity=".34"/><stop offset=".62" stopColor="#cfab7c" stopOpacity=".06"/><stop offset="1" stopColor="#463c35" stopOpacity="0"/></radialGradient>
  <radialGradient id="coverAO"><stop stopColor="#44392c" stopOpacity=".62"/><stop offset=".48" stopColor="#44392c" stopOpacity=".39"/><stop offset="1" stopColor="#44392c" stopOpacity="0"/></radialGradient>
  <radialGradient id="coverContact"><stop stopColor="#44392c" stopOpacity=".74"/><stop offset=".62" stopColor="#44392c" stopOpacity=".52"/><stop offset="1" stopColor="#44392c" stopOpacity="0"/></radialGradient><linearGradient id="coverCase" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#9ebca6"/><stop offset=".36" stopColor="#719583"/><stop offset="1" stopColor="#3d6256"/></linearGradient>
  <linearGradient id="coverLid" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#c1cfaa"/><stop offset=".42" stopColor="#9cad91"/><stop offset="1" stopColor="#688674"/></linearGradient>
  <linearGradient id="coverLatch"><stop stopColor="#e2c69b"/><stop offset="1" stopColor="#b59067"/></linearGradient>
  <linearGradient id="coverFabric" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#8daf9e"/><stop offset=".48" stopColor="#668b82"/><stop offset="1" stopColor="#3d615d"/></linearGradient>
  <radialGradient id="coverVignette" cx=".5" cy=".46" r=".72"><stop offset=".46" stopColor="#292d30" stopOpacity="0"/><stop offset="1" stopColor="#292d30" stopOpacity=".50"/></radialGradient>
 </defs>
 <rect width="540" height="960" fill="url(#coverWall)"/>
 <g opacity=".34">
  <path d="M0 65H116V353H0Z" fill="#463d32"/><path d="M0 76H104V337H0Z" fill="#7e8e86"/>
  <path d="M50 76V337M0 220H104" stroke="#c7ba96" strokeWidth="4"/>
  <path d="M0 76H30L25 342H0Z" fill="#b89b7c"/>
  <path d="M0 354H127L138 366H0Z" fill="#55483b"/>
  <path d="M0 280L104 211L104 337H0Z" fill="#536b64"/>
 </g>
 <path d="M0 419L540 387V960H0Z" fill="url(#coverTable)"/>
 <path d="M0 421L540 389" stroke="#d2b68e" strokeOpacity=".53" strokeWidth="2"/>
 {Array.from({length:11},(_,i)=><path key={i} d={'M-20 '+(455+i*48)+'Q260 '+(422+i*50)+' 560 '+(408+i*52)} fill="none" stroke={i%3?'#5e493c':'#d0b085'} strokeOpacity={i%3?.14:.22} strokeWidth={i%3?1.2:1.7}/>)}
 <path d="M0 426L172 412L432 778L194 918Z" fill="#ecd0a1" opacity=".09"/>
 <rect width="540" height="960" fill="url(#coverLight)"/>
 <g transform="translate(360 629) rotate(9) scale(1.05)">
  <ellipse cx="59" cy="32" rx="85" ry="22" fill="url(#coverAO)"/><ellipse cx="64" cy="34" rx="63" ry="7" fill="url(#coverContact)"/>
  <path d="M0 7Q51-1 117 7L127 34Q70 42 7 34Z" fill="url(#coverFabric)"/>
  <path d="M4 29Q65 35 126 28" stroke="#c4d2b9" strokeOpacity=".47" strokeWidth="1.5" fill="none"/>
  <path d="M19 14Q58 16 101 12M43 5L52 18L37 24" stroke="#395a52" strokeOpacity=".36" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
 </g>
 {editable?<Interactive.G name="Cover - Bekal" data-qa-track="Cover - Bekal" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>{hero}</Interactive.G>:<g>{hero}</g>}
 <rect width="540" height="960" fill="url(#coverVignette)" pointerEvents="none"/>
 </svg>;
};
export const TitleCover:React.FC=()=>{
 const f=useCurrentFrame(),opacity=ease(f,0,14)*(1-ease(f,78,89));
 return <AbsoluteFill><CoverArt editable/>
 <Interactive.Div name="Cover - Judul" data-qa-track="Cover - Judul" style={{position:'absolute',left:150,top:445,width:760,height:260,display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',fontFamily:'MG Manrope, Arial, sans-serif',fontSize:104,fontWeight:800,lineHeight:1.08,letterSpacing:-2.5,color:'#FAF1DF',textAlign:'center',whiteSpace:'normal',textShadow:'0 4px 24px rgba(47,37,29,.30)',opacity,translate:'0px 0px',scale:1,rotate:'0deg'}}>
  Maafin Aku, Bu
 </Interactive.Div></AbsoluteFill>;
};