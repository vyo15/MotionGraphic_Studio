import {freshCloth} from '../scenes/v32/material-cloth.mjs';
import React from 'react';
type Point={x:number;y:number};
export type HandPose='press'|'pinch'|'paper'|'phone'|'tap'|'rest';
const clamp=(t:number)=>Math.max(0,Math.min(1,t));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
// Pose-local silhouette: clockwise around the visible skin, ending under the cuff.
// Finger grouping intentionally leaves occluded digits implicit. No separate thumb shape.
const contours:Record<HandPose,string>={
 press:'M-29 47 C-29 28 -34 14 -44 -1 C-54 -16 -60 -25 -54 -32 C-48 -39 -41 -35 -31 -24 C-30 -23 -28 -24 -28 -29 L-32 -60 C-34 -70 -30 -76 -23 -76 C-16 -76 -12 -70 -10 -61 L-6 -43 C-5 -40 -3 -40 -3 -44 L-5 -77 C-5 -87 0 -92 7 -91 C15 -90 17 -84 17 -75 L18 -43 C18 -40 21 -40 22 -44 L25 -70 C26 -79 32 -82 39 -79 C45 -76 45 -69 43 -61 L39 -34 C39 -30 41 -30 43 -33 L50 -48 C54 -56 61 -57 66 -51 C70 -46 67 -38 64 -30 L53 -3 C44 16 30 25 29 47 Q0 54 -29 47Z',
 pinch:'M-29 47 C-24.05 35.65 -27.30 22.60 -35.26 7.58 C-42.13 -5.50 -53.14 -21.37 -50.03 -31.33 C-48.87 -40.20 -39.99 -42.65 -33.91 -37.35 C-27.84 -32.05 -24.60 -15.39 -16.89 -5.36 C-11.11 2.16 -4.70 -1.97 -2.99 -11.67 C-1.00 -19.97 -6.23 -28.32 -12.86 -32.80 C-22.54 -38.12 -36.40 -39.03 -39.97 -46.26 C-44.36 -54.05 -36.57 -58.44 -27.14 -58.11 C-11.33 -58.31 0.56 -52.69 13.58 -48.74 C26.59 -44.79 31.24 -32.00 35.32 -18.39 C40.51 -2.83 35.73 9.62 32.04 24.03 C28.94 33.99 28.34 42.03 29 47 Q0 54 -29 47Z',
 paper:'M-29 47 C-29 27 -36 20 -44 8 C-52 -3 -57 -15 -49 -22 C-42 -29 -31 -22 -23 -14 C-18 -9 -12 -11 -12 -17 C-12 -29 -8 -39 3 -42 C17 -45 28 -39 36 -31 C46 -22 50 -9 48 5 C46 23 31 35 29 47 Q0 54 -29 47Z',
 phone:'M-29 47 C-29 25 -35 20 -42 8 C-51 -6 -53 -15 -47 -22 C-41 -30 -33 -27 -23 -18 C-18 -13 -13 -13 -10 -18 C-8 -25 -10 -35 -8 -44 C-6 -55 1 -61 9 -58 C16 -56 19 -49 19 -40 C22 -50 30 -50 36 -43 C40 -37 39 -30 39 -25 C46 -29 53 -25 54 -15 C57 6 43 25 34 35 C30 39 29 43 29 47 Q0 54 -29 47Z',
 tap:'M-29 47 C-30 29 -39 14 -42 0 C-47 -13 -40 -25 -31 -23 C-25 -22 -21 -13 -18 -11 C-14 -8 -12 -12 -12 -19 L-13 -69 C-13 -80 -9 -86 -1 -86 C8 -86 12 -79 12 -68 L12 -21 C12 -17 15 -16 18 -19 C25 -25 34 -21 36 -13 C45 -17 53 -11 53 -1 C57 16 41 28 34 36 C30 40 29 43 29 47 Q0 54 -29 47Z',
 rest:'M-29 47 C-29 30 -36 19 -43 7 C-50 -5 -49 -15 -42 -20 C-35 -25 -29 -20 -23 -13 C-20 -9 -17 -12 -16 -17 C-12 -31 -7 -39 2 -38 C10 -38 12 -30 12 -23 C17 -35 29 -35 34 -26 C36 -22 35 -18 35 -14 C44 -22 52 -16 52 -7 C54 13 39 30 33 37 C30 41 29 44 29 47 Q0 54 -29 47Z'
};
export const OrganicPovHand=({at,anchor,side=1,pose,angle,scale=1,relax=0,paintId}:{at:Point;anchor:Point;side?:1|-1;pose:HandPose;angle?:number;scale?:number;relax?:number;paintId:string})=>{
 const uid=`${paintId}-organic-${React.useId().replace(/[^\w-]/g,'-')}`;
 const a=angle??-Math.atan2(anchor.x-at.x,anchor.y-at.y)*180/Math.PI;
 const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),t=clamp(relax);
 // Sleeve starts at the exact same local wrist cross-section. Skin extends under it 5 units.
 const local=(p:Point):Point=>({x:side*((p.x-at.x)*c+(p.y-at.y)*s)/scale,y:(-(p.x-at.x)*s+(p.y-at.y)*c)/scale});
 const root=local(anchor), dx=root.x,dy=root.y-43,L=Math.max(1,Math.hypot(dx,dy)),ux=dx/L,uy=dy/L;
 const nx=uy,ny=-ux,w=83/scale;
 const p=(x:number,y:number)=>`${x.toFixed(3)} ${y.toFixed(3)}`;
 const left=p(root.x-nx*w,root.y-ny*w),right=p(root.x+nx*w,root.y+ny*w);
 const sleeve=`M-29 42 C-32 ${mix(68,91,t)} ${p(root.x*.50-nx*65/scale,43+dy*.50-ny*65/scale)} ${left} Q${p(root.x,root.y+25)} ${right} C${p(root.x*.50+nx*65/scale,43+dy*.50+ny*65/scale)} 32 ${mix(68,91,t)} 29 42 Q0 49 -29 42Z`;
 const skin=pose==='phone'?`M-29 47 C-29 25 -36 18 -44 7 C${mix(-52,-47,t)} -5 ${mix(-63,-49,t)} -20 ${mix(-54,-42,t)} -28 C${mix(-47,-35,t)} -34 ${mix(-35,-27,t)} -28 ${mix(-22,-20,t)} -18 C-17 -14 -12 -16 -12 -22 C-12 ${mix(-42,-32,t)} -6 ${mix(-55,-42,t)} 7 ${mix(-56,-42,t)} C21 ${mix(-58,-43,t)} 36 -46 43 -33 C51 -20 53 -5 48 9 C43 27 31 37 29 47 Q0 54 -29 47Z`:contours[pose];
 return <g transform={`translate(${at.x} ${at.y}) rotate(${a}) scale(${side*scale} ${scale})`}><defs>
 <linearGradient id={`${uid}-skin`} x1=".13" y1=".1" x2=".88" y2=".9"><stop stopColor="#ebc1a2"/><stop offset=".57" stopColor="#dbac8f"/><stop offset="1" stopColor="#c7977e"/></linearGradient>
 <linearGradient id={`${uid}-cloth`} x1="0" y1=".28" x2="1" y2=".45"><stop stopColor={freshCloth.tealSleeve[4]}/><stop offset=".52" stopColor={freshCloth.tealSleeve[1]}/><stop offset="1" stopColor={freshCloth.tealSleeve[3]}/></linearGradient>
 <radialGradient id={`${uid}-form`} cx=".22" cy=".52" r=".66"><stop stopColor="#a36e58" stopOpacity=".19"/><stop offset="1" stopColor="#a36e58" stopOpacity="0"/></radialGradient>
 </defs><path d={skin} fill={`url(#${uid}-skin)`}/><path d={skin} fill={`url(#${uid}-form)`}/>{pose==='pinch'&&<path d="M3.59 -48.24 C14.37 -40.97 17.62 -27.92 19.22 -15.98" fill="none" stroke="#b2836a" strokeWidth="1.8" strokeLinecap="round" opacity=".42"/>}<path d={sleeve} fill={`url(#${uid}-cloth)`}/></g>;
};
