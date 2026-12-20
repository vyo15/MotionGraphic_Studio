import React from 'react';
import {Interactive} from 'remotion';
import {ramp} from '../animations/timing';
export const Closing:React.FC<{frame:number}>=({frame})=>{
 const t=(frame-2100)/30;
 const title=ramp(t,.12,.72)*(1-ramp(t,2.38,2.72));
 return <div style={{position:'absolute',inset:0,isolation:'isolate'}}>
 {frame>=2104&&frame<2182?<><Interactive.Div name="S06 — Judul baris 1" data-qa-track="S06 — Judul baris 1" style={{position:'absolute',left:160,top:1034,width:760,height:84,lineHeight:'84px',textAlign:'center',fontFamily:'MG Inter, Inter, Arial, sans-serif',fontWeight:700,fontSize:84,color:'#F8F4EA',opacity:title,zIndex:2}}>Apa Mama</Interactive.Div><Interactive.Div name="S06 — Judul baris 2" data-qa-track="S06 — Judul baris 2" style={{position:'absolute',left:160,top:1140,width:760,height:84,lineHeight:'84px',textAlign:'center',fontFamily:'MG Inter, Inter, Arial, sans-serif',fontWeight:700,fontSize:84,color:'#F8F4EA',opacity:title,zIndex:2}}>Beneran Bangga?</Interactive.Div></>:null}
 </div>;
};
