import React from 'react';
import {AbsoluteFill,Interactive} from 'remotion';
import {StoryArt} from './StoryArt';
const ease=(f:number,a:number,b:number)=>{const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)};
export const StoryCover:React.FC<{frame:number;showTitle?:boolean}>=({frame,showTitle=true})=><AbsoluteFill style={{backgroundColor:'#544e40'}}>
<StoryArt index={0} f={130} capture={false}/>
<AbsoluteFill style={{background:'linear-gradient(180deg,rgba(30,35,30,.63) 0%,rgba(44,46,35,.52) 27%,rgba(44,45,34,.06) 48%,rgba(34,37,30,.1) 71%,rgba(29,32,27,.62) 100%)'}}/>
{showTitle&&<Interactive.Div name="Cover - Judul cerita" data-qa-track="Cover - Judul cerita" style={{position:'absolute',left:160,top:325,width:760,height:290,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'MG Manrope, sans-serif',fontWeight:750,fontSize:105,lineHeight:'112px',textAlign:'center',whiteSpace:'normal',color:'#F5F1EA',translate:'0px 0px',scale:1,rotate:'0deg',opacity:ease(frame,0,14)*(1-ease(frame,76,89))}}>Motor Terakhir Bapak</Interactive.Div>}
</AbsoluteFill>;