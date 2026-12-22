import React from 'react';
import {Interactive} from 'remotion';
import {ramp} from '../animations/timing';

export const Closing:React.FC<{frame:number}>=({frame})=>{
 const t=(frame-2100)/30;
 const title=ramp(t,29/30,40/30)*(1-ramp(t,84/30,89/30));
 if(frame<2129||frame>=2190)return null;
 // Let the look land first. Use the shirt area, leaving the face and cup uncovered. No text backing.
 return <div style={{position:'absolute',inset:0,isolation:'isolate'}}>
  <Interactive.Div name="S06 — Judul baris 1" data-qa-track="S06 — Judul baris 1" style={{position:'absolute',left:160,top:936,width:760,height:84,lineHeight:'84px',textAlign:'center',fontFamily:'MG Manrope, Arial, sans-serif',fontWeight:700,fontSize:68,color:'#F8F4EA',whiteSpace:'nowrap',opacity:title,zIndex:2}}>Apa Mama</Interactive.Div>
  <Interactive.Div name="S06 — Judul baris 2" data-qa-track="S06 — Judul baris 2" style={{position:'absolute',left:160,top:1026,width:760,height:98,lineHeight:'98px',textAlign:'center',fontFamily:'MG Manrope, Arial, sans-serif',fontWeight:780,fontSize:82,letterSpacing:-.9,color:'#F8F4EA',whiteSpace:'nowrap',opacity:title,zIndex:2}}>Beneran Bangga?</Interactive.Div>
 </div>;
};
