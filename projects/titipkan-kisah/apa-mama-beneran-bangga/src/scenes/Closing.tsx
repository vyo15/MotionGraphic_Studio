import React from 'react';
import {Interactive} from 'remotion';
import {ramp} from '../animations/timing';
export const Closing:React.FC<{frame:number}>=({frame})=>{
 const t=(frame-2100)/30;
 const title=ramp(t,.33,.80)*(1-ramp(t,2.43,2.77));
 return <div style={{position:'absolute',inset:0,isolation:'isolate'}}>
 {frame>=2104&&frame<2182?<><Interactive.Div name="S06 — Judul baris 1" data-qa-track="S06 — Judul baris 1" style={{position:'absolute',left:146,top:1504,width:310,height:60,lineHeight:'60px',textAlign:'center',fontFamily:'MG Inter, Inter, Arial, sans-serif',fontWeight:700,fontSize:54,color:'#49372B',opacity:title,zIndex:2}}>Apa Mama</Interactive.Div><Interactive.Div name="S06 — Judul baris 2" data-qa-track="S06 — Judul baris 2" style={{position:'absolute',left:428,top:1504,width:478,height:60,lineHeight:'60px',textAlign:'center',fontFamily:'MG Inter, Inter, Arial, sans-serif',fontWeight:700,fontSize:54,color:'#49372B',opacity:title,zIndex:2}}>Beneran Bangga?</Interactive.Div></>:null}
 </div>;
};
