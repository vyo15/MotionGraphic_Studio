import React,{useEffect,useState} from 'react';
import {Interactive,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender} from 'remotion';
import manifest from '../../motiongraphic-video.json';
// S01 partial ASR pilot only; raw evidence in production/S01-R-S01-ASR.json.
// Reference ASR coordinates use original global start 212; map to current manifest below. Intervals are half-open,
// rounded once to 30fps. No separate audio track and no camera transform.
let pending:Promise<void>|undefined;
const load=()=>pending??=new FontFace('MG Open Sans',`url('${staticFile('videos/sharing-printer-lan/fonts/opensans/OpenSans-Variable.ttf')}')`,{weight:'300 800',style:'normal'}).load().then(f=>{document.fonts.add(f);});
const PilotFont:React.FC=()=>{const [handle]=useState(()=>delayRender('Sharing Printer pilot Open Sans'));useEffect(()=>{load().then(()=>continueRender(handle)).catch(e=>cancelRender(e));},[handle]);return null;};
// Pilot B: per-word accent from the actual continuous WAV (Praat F0 + RMS).
// Values are review candidates, NOT forced alignment or final caption ACC.
// Global frames preserve the accent phase across S01-R → S01. No audio changes.
const accents = [
  [214, 220, 227, 1.061], // TENANG
  [227, 244, 247, 1.032], // TERNYATA
  [247, 251, 254, 1.026], // ADA
  [254, 262, 265, 1.023], // CARA
  [265, 277, 282, 1.030], // SUPAYA
  [282, 287, 290, 1.012], // SATU
  [290, 296, 304, 1.017], // PRINTER
  [304, 309, 312, 1.063], // BISA
  [312, 322, 330, 1.021], // DIGUNAKAN
  [330, 332, 338, 1.070], // OLEH
  [338, 341, 356, 1.023], // BEBERAPA
  [356, 363, 378, 1.010], // KOMPUTER
] as const;
const easeAccent=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
const accentAt=(g:number)=>{
 const cue=accents.find(([start,,end])=>g>=start&&g<end);
 if(!cue)return 1;
 const [start,peak,end,max]=cue;
 const progress=g<=peak?(g-start)/(peak-start):(end-1-g)/(end-1-peak);
 return 1+(max-1)*easeAccent(progress);
};
export const WordCaptionPilot01:React.FC<{sceneIndex:number;enabled:boolean}>=({sceneIndex,enabled})=>{
 const frame=useCurrentFrame();
 const g=frame+manifest.segments[sceneIndex].startFrame-manifest.segments[1].startFrame+212;
 if(!enabled||!(sceneIndex===1||sceneIndex===2))return null;
 return <><PilotFont/>
 <div style={{position:"absolute",inset:0,transformOrigin:"520px 1505px",transform:`scale(${accentAt(g)})`}}>
 {g>=214 && g<227 && <Interactive.Div name="S01 — ASR Word 01" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>TENANG</Interactive.Div>}
 {g>=227 && g<247 && <Interactive.Div name="S01 — ASR Word 02" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>TERNYATA</Interactive.Div>}
 {g>=247 && g<254 && <Interactive.Div name="S01 — ASR Word 03" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>ADA</Interactive.Div>}
 {g>=254 && g<265 && <Interactive.Div name="S01 — ASR Word 04" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>CARA</Interactive.Div>}
 {g>=265 && g<282 && <Interactive.Div name="S01 — ASR Word 05" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>SUPAYA</Interactive.Div>}
 {g>=282 && g<290 && <Interactive.Div name="S01 — ASR Word 06" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>SATU</Interactive.Div>}
 {g>=290 && g<304 && <Interactive.Div name="S01 — ASR Word 07" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>PRINTER</Interactive.Div>}
 {g>=304 && g<312 && <Interactive.Div name="S01 — ASR Word 08" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>BISA</Interactive.Div>}
 {g>=312 && g<330 && <Interactive.Div name="S01 — ASR Word 09" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>DIGUNAKAN</Interactive.Div>}
 {g>=330 && g<338 && <Interactive.Div name="S01 — ASR Word 10" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>OLEH</Interactive.Div>}
 {g>=338 && g<356 && <Interactive.Div name="S01 — ASR Word 11" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>BEBERAPA</Interactive.Div>}
 {g>=356 && g<378 && <Interactive.Div name="S01 — ASR Word 12" style={{position:"absolute",left:150,top:1475,width:740,height:60,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"MG Open Sans",fontWeight:700,fontSize:46,lineHeight:1.15,letterSpacing:0,color:"#EFFC00",WebkitTextStroke:"5px #202020",paintOrder:"stroke fill",whiteSpace:"nowrap",textAlign:"center",background:"transparent"}}>KOMPUTER</Interactive.Div>}
 </div></>;
};
