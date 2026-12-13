import React from 'react';
import {Art,Phone,Letter} from './Art';
import {Bedroom} from './V14Art';
export const RoomDepth:React.FC<{lux:boolean;two?:boolean}>=({lux,two=false})=><Bedroom lux={lux} two={two}/>;
// A real desk phone: same device and screen at all angles; contact shadow stays on the desk.
export const PhonePlane:React.FC<{mode:'idle'|'message'|'contact'|'calling'|'connected';rise?:number;seconds?:number}>=({mode,rise=0,seconds=0})=><Art w={270} h={490}>
 <path d="M26 316L229 316 270 465 12 475Z" fill="#594934" opacity={.16*(1-rise)}/>
 <g transform={`translate(${(1-rise)*54} ${(1-rise)*116}) skewX(${(1-rise)*-8}) scale(1 ${.66+.34*rise})`}><svg width="270" height="490" viewBox="0 0 270 490"><Phone mode={mode} seconds={seconds}/></svg></g>
 </Art>;
// Paper projection interpolates from resting on the same desk plane to facing the viewer.
export const LetterPlane:React.FC<{rise:number}>=({rise})=><Art w={380} h={400}>
 <path d="M10 202L310 202 367 240 40 240Z" fill="#695b47" opacity={.14*(1-rise)}/>
 <g transform={`matrix(${.86+.14*rise} 0 ${-.23*(1-rise)} ${.55+.45*rise} ${111-82*rise} 9)`}><svg width="320" height="380" viewBox="0 0 320 380"><Letter/></svg></g>
 </Art>;
// A chair behind the seated character, grounded on the floor (not a floating sprite).
export const Seat=()=> <Art w={365} h={690}><path d="M41 216Q38 190 62 190H189Q217 192 219 223V431H41Z" fill="#8b978b"/><path d="M44 413L234 420 279 460 74 473Z" fill="#7c8b80"/><path d="M76 469V650M246 457V645" stroke="#716456" strokeWidth="13" strokeLinecap="round"/></Art>;
export const Speaker=()=> <Art w={48} h={100}><ellipse cx="24" cy="93" rx="23" ry="6" fill="#695748" opacity=".2"/><path d="M3 9L40 4 47 12V89L9 95 3 89Z" fill="#435554"/><path d="M9 15L42 11V85L9 90Z" fill="#334747"/><circle cx="25" cy="39" r="10" fill="#70827d"/><circle cx="25" cy="68" r="13" fill="#788b82"/><circle cx="25" cy="68" r="5" fill="#354746"/></Art>;
