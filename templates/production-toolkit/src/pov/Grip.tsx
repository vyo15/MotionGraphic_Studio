import React from 'react';
import {phoneGrip,walletSupport,pinchGrip} from './grip.mjs';

type Props={id:string;skin?:string;shade?:string;nail?:string;children:React.ReactNode};
function paint(id:string,skin='#ffcfaa',shade='#d48d6d',pinch=false,wallet=false){
 if(!/^[A-Za-z][A-Za-z0-9_-]*$/.test(id))throw Error('Supply a unique SVG grip id');
 return <linearGradient id={id+'-skin'} gradientUnits="userSpaceOnUse" x1={pinch?50:0} y1={pinch?-57:wallet?490:100} x2={pinch?85:250} y2={pinch?104:wallet?940:350}>
  <stop stopColor={skin}/><stop offset="1" stopColor={shade}/>
 </linearGradient>;
}
/** Apply all placement, scale and mirroring outside the grip group. */
export function SupportGrip({id,skin,shade,nail='#ffdbc0',children,kind,swipe=0}:Props & ({kind:'phone';swipe?:number}|{kind:'wallet';swipe?:never})){
 const device=kind==='phone'?phoneGrip(swipe):null;
 const pose=device??walletSupport();
 const phone=device?.nail;
 return <g>
  <defs>{paint(id,skin,shade,false,!phone)}
   <mask id={id+'-visible'} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-400" y="-400" width="1500" height="1800">
    <rect x="-400" y="-400" width="1500" height="1800" fill="white"/><path d={pose.thumbMask} fill="black"/>
   </mask>
  </defs>
  <path d={pose.skin} fill={'url(#'+id+'-skin)'}/>
  <g mask={'url(#'+id+'-visible)'}>{children}</g>
  <g transform={phone?`translate(${phone.x} ${phone.y}) rotate(27)`:'translate(139 552) rotate(47)'}>
   <rect x={phone?-7:-13} y={phone?-9:-17} width={phone?14:26} height={phone?18:34} rx={phone?6:11} fill={nail} opacity={.7}/>
  </g>
 </g>;
}
/** Children are the held prop, in local coordinates, between index and thumb. */
export function PinchGrip({id,skin,shade,nail='#ffdbc0',pressure,children}:Props & {pressure:number}){
 const p=pinchGrip(pressure),fill='url(#'+id+'-skin)';
 return <g><defs>{paint(id,skin,shade,true)}</defs>
  <path fill={fill} d={p.back}/>{children}
  <g transform={`translate(0 ${p.offsetY}) rotate(${p.angle})`}>
   <path d={p.thumb} fill={fill}/><path d={p.nail} fill={nail} opacity={.76}/>
  </g>
 </g>;
}
