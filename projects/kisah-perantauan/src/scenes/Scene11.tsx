import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {Camera,home,blend,smooth,mix,ConnectedHand,handBounds} from '../components/OpeningArt';
import {Desk,PhotoV14,ParcelV14,RightParcels,MoneyV14,ClosedWallet,RestLetter,RoomV14,Phone,PhoneRings} from '../components/V14BaselineArt';
import {Thermal} from '../components/V14Art';
import {Art,Letter,Motor,Laptop,Brother} from '../components/Art';
import {Speaker,PhonePlane,LetterPlane} from '../components/DepthArt';
export const Scene11:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>smooth(frame,a,b);
const release=E(0,28),x=mix(520,1090,release),y=mix(1025,1415,release),w=mix(300,220,release),h=w*490/270;const exit=E(27,47),fist=E(47,65)*(1-E(88,107));const gx=mix(mix(x+w-12,1300,exit),535,fist),gy=mix(mix(y+h*.7,2110,exit),1365,fist),hb=handBounds(gx,gy,"right");const view=blend({x:-30,y:-4,s:1.015},home,E(0,48));
return <AbsoluteFill><Camera view={view}>
<Interactive.Div name="S11 — Lingkungan" data-qa-track="S11 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Desk/></Interactive.Div>
<Interactive.Div name="S11 — Foto keluarga" data-qa-track="S11 — Foto keluarga" style={{position:"absolute",left:445,top:656,width:175,height:240,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhotoV14/></Interactive.Div>
<Interactive.Div name="S11 — Printer thermal" data-qa-track="S11 — Printer thermal" style={{position:"absolute",left:765,top:690,width:320,height:250,translate:"0px 0px",scale:1,rotate:"0deg"}}><Thermal feed={1}/></Interactive.Div>
<Interactive.Div name="S11 — Surat beasiswa" data-qa-track="S11 — Surat beasiswa" style={{position:"absolute",left:128,top:985,width:355,height:230,translate:"0px 0px",scale:1,rotate:"0deg"}}><RestLetter/></Interactive.Div>
<Interactive.Div name="S11 — Uang tunai" data-qa-track="S11 — Uang tunai" style={{position:"absolute",left:130,top:1250,width:350,height:155,translate:"0px 0px",scale:1,rotate:"0deg"}}><MoneyV14/></Interactive.Div>
<Interactive.Div name="S11 — Paket" data-qa-track="S11 — Paket" style={{position:"absolute",left:540,top:1145,width:540,height:400,translate:"0px 0px",scale:1,rotate:"0deg"}}><ParcelV14/></Interactive.Div>
<Interactive.Div name="S11 — Paket siap kirim" data-qa-track="S11 — Paket siap kirim" style={{position:"absolute",left:1100,top:560,width:370,height:710,translate:"0px 0px",scale:1,rotate:"0deg"}}><RightParcels/></Interactive.Div>
<Interactive.Div name="S11 — HP diturunkan" data-qa-track="S11 — HP diturunkan" style={{position:"absolute",left:x,top:y,width:w,height:h,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhonePlane rise={1-release} mode={frame<12?"connected":"idle"}/></Interactive.Div>
<Interactive.Div name="S11 — Tangan melepas HP" data-qa-track="S11 — Tangan melepas HP" style={{position:"absolute",left:hb.x,top:hb.y,width:hb.w,height:hb.h,translate:"0px 0px",scale:1,rotate:"0deg",pointerEvents:"none"}}><ConnectedHand x={gx} y={gy} angle={-35} side="right" kind="grip" scale={1} contact={0}/></Interactive.Div>
</Camera>
</AbsoluteFill>;};
