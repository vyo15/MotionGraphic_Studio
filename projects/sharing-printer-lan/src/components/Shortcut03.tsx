import React from 'react';
import {Interactive} from 'remotion';
import {ramp} from '../animations/motion';
// ACC preview keycaps in local design coordinates. Outer SceneLayout maps to 0.8x screen.
export const Shortcut03: React.FC<{frame:number}> = ({frame}) => {
 const w=ramp(frame,84,96),r=ramp(frame,90,102),exit=ramp(frame,120,129);
 const wp=ramp(frame,104,110)*(1-ramp(frame,115,121));
 const rp=ramp(frame,109,115)*(1-ramp(frame,118,123));
 const faceColor=(p:number)=>`rgb(${Math.round(255-18*p)},${Math.round(255-48*p)},${Math.round(253-59*p)})`;
 const scale=(q:number,p:number)=>(.85+.15*q)*(1-.055*p)*(1-.12*exit);
 return <svg width={1080} height={1385} style={{position:'absolute',left:0,top:0,pointerEvents:'none'}}>
  <g opacity={w*(1-exit)} transform={`translate(${406-57.5*(1-w)} ${912.5+31.25*(1-w)-15*exit}) scale(${scale(w,wp)})`}>
   <Interactive.G name="S03 — Windows key base" style={{opacity:1}}><rect x={-95} y={-67.5} width={190} height={155} rx={25} fill="#D3D2CC"/></Interactive.G>
   <g transform={`translate(0 ${10*wp})`}>
    <Interactive.G name="S03 — Windows key face" style={{opacity:1}}><rect x={-95} y={-77.5} width={190} height={155} rx={25} fill={faceColor(wp)} stroke="#CBCBC6" strokeWidth={2.5}/></Interactive.G>
    <Interactive.G name="S03 — Windows key icon" style={{opacity:1}}><path d="M-35 -35h32.5v32.5H-35z M3.75 -35h32.5v32.5H3.75z M-35 3.75h32.5v32.5H-35z M3.75 3.75h32.5v32.5H3.75z" fill="#202020"/></Interactive.G>
   </g>
  </g>
  <g opacity={r*(1-exit)} transform={`translate(${681+57.5*(1-r)} ${912.5+31.25*(1-r)-15*exit}) scale(${scale(r,rp)})`}>
   <Interactive.G name="S03 — R key base" style={{opacity:1}}><rect x={-77.5} y={-67.5} width={155} height={155} rx={25} fill="#D3D2CC"/></Interactive.G>
   <g transform={`translate(0 ${10*rp})`}>
    <Interactive.G name="S03 — R key face" style={{opacity:1}}><rect x={-77.5} y={-77.5} width={155} height={155} rx={25} fill={faceColor(rp)} stroke="#CBCBC6" strokeWidth={2.5}/></Interactive.G>
    <Interactive.Text name="S03 — R key label" x={0} y={2} textAnchor="middle" style={{fontFamily:'MG Poppins, sans-serif',fontWeight:600,fontSize:80,fill:'#202020',dominantBaseline:'central'}}>R</Interactive.Text>
   </g>
  </g>
  <g opacity={r*(1-exit)}><Interactive.Text name="S03 — Shortcut plus" x={540} y={912.5} textAnchor="middle" style={{fontFamily:'MG Poppins, sans-serif',fontWeight:600,fontSize:62.5,fill:'#646464',dominantBaseline:'central'}}>+</Interactive.Text></g>
 </svg>;
};
