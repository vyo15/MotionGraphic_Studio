import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene13:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="opening" endingFrame={frame+1810}><EndingCinematicWorld frame={frame+741}/></CinematicGrade><Interactive.Div name="S13 — Judul cover" data-qa-track="S13 — Judul cover" style={{position:"absolute",left:100,top:1450,width:880,height:130,translate:"0px 0px",scale:1,rotate:"0deg",fontFamily:"MG Poppins, Arial",fontSize:64,fontWeight:600,color:"#493B30",textAlign:"center",lineHeight:1.1,opacity:Math.min(1,frame/28)}}>Kisah Perantauan</Interactive.Div></AbsoluteFill>;};
