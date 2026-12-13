import React from 'react';
import {softPalette,type Lighting} from './shading.mjs';
export type HeadView='front'|'threeQuarter'|'profile'|'down';
export type Expression='neutral'|'concern'|'relief';
/** Four authored contours in shared head space. A model-sheet seed, not interpolated 3D or a universal actor. */
export const headContours={
 front:{face:'M-48 -17Q-51 -58 0 -60Q51 -58 48 -17L44 19Q36 53 0 59Q-36 53 -44 19Z',hair:'M-48 -5Q-65 -52 -27 -64Q12 -78 39 -52Q58 -39 48 -3L33 -24Q7 -16 -18 -36L-40 -17Z',eyes:[[-20,0],[20,0]],nose:'M0 5L-4 17Q0 22 5 18',mouth:[0,34],ear:[48,9]},
 threeQuarter:{face:'M-47 -23Q-45 -62 5 -61Q43 -61 48 -23L57 5L48 12Q43 48 13 59Q-24 54 -40 23Z',hair:'M-46 9Q-65 -35 -36 -59Q8 -79 40 -50L48 -21Q22 -21 -5 -37L-28 -18L-36 10Z',eyes:[[-9,0],[31,-2]],nose:'M24 4L35 16L23 19',mouth:[21,33],ear:[-43,8]},
 profile:{face:'M-49 -23Q-48 -64 -4 -62Q32 -62 42 -29L44 -6L61 10L47 15L46 34Q38 53 9 58L-33 35Z',hair:'M-46 24Q-66 -4 -52 -40Q-32 -77 11 -65Q38 -59 42 -28L23 -31L4 -17L-18 12L-24 35Z',eyes:[[30,-1]],nose:'M43 -6L61 10L47 15',mouth:[37,34],ear:[-22,9]},
 down:{face:'M-48 -25Q-47 -64 0 -65Q47 -64 48 -25L40 24Q27 52 0 52Q-27 52 -40 24Z',hair:'M-48 -10Q-60 -57 -22 -71Q17 -81 44 -52Q56 -32 48 -10L26 -20Q0 -15 -23 -28Z',eyes:[[-19,9],[19,9]],nose:'M0 12L-3 23L4 24',mouth:[0,36],ear:[48,3]}
} as const;
export const CharacterHead:React.FC<{id:string;view:HeadView;expression:Expression;skin:string;hair:string;lighting?:Lighting;gaze?:number;blink?:number}>=({id,view,expression,skin,hair,lighting,gaze=0,blink=0})=>{
 const v=headContours[view],p=softPalette(skin,lighting),g=`${id}-head`,eyeHeight=Math.max(.6,(expression==='concern'?5:3.8)*(1-Math.max(0,Math.min(1,blink)))),[mx,my]=v.mouth;
 return <g><defs><linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop stopColor={p.highlight}/><stop offset=".55" stopColor={p.base}/><stop offset="1" stopColor={p.form}/></linearGradient></defs>
 <ellipse cx={v.ear[0]} cy={v.ear[1]} rx="9" ry="14" fill={p.form}/><path d={v.face} fill={`url(#${g})`}/><path d={v.hair} fill={hair}/>
 {v.eyes.map(([x,y],i)=><g key={i}><path d={`M${x-8} ${y-10}Q${x} ${y-(expression==='concern'?19:14)} ${x+8} ${y-10}`} stroke={hair} strokeWidth="2.8" fill="none" strokeLinecap="round"/><ellipse cx={x} cy={y} rx="7" ry={eyeHeight} fill="#fff9f0"/><ellipse cx={x+Math.max(-3,Math.min(3,gaze))} cy={y} rx="2.8" ry={Math.min(3,eyeHeight)} fill={hair}/></g>)}
 <path d={v.nose} stroke={p.contact} strokeWidth="1.6" fill="none" strokeLinecap="round"/><path d={`M${mx-8} ${my}Q${mx} ${my+(expression==='relief'?9:expression==='concern'?-5:2)} ${mx+8} ${my}`} fill="none" stroke="#84574e" strokeWidth="2.6" strokeLinecap="round"/>
 </g>;
};
