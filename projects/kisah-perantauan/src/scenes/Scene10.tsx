import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {Camera,home,blend,smooth,mix,ConnectedHand,handBounds} from '../components/OpeningArt';
import {Desk,PhotoV14,ParcelV14,RightParcels,MoneyV14,ClosedWallet,RestLetter,RoomV14,Phone,PhoneRings} from '../components/V14BaselineArt';
import {Thermal} from '../components/V14Art';
import {Art,Letter,Motor,Laptop,Brother} from '../components/Art';
import {Speaker,PhonePlane,LetterPlane} from '../components/DepthArt';
export const Scene10:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>smooth(frame,a,b);
const rise=E(0,32),x=mix(1090,700,rise)-180*E(83,166),y=mix(1415,1025,rise),w=mix(220,300,rise),h=w*490/270;const gx=x+w-12,gy=y+h*.7,hb=handBounds(gx,gy,"right");const view=blend({x:-350,y:-15,s:1.04},{x:-30,y:-4,s:1.015},E(72,160));
return <AbsoluteFill><Camera view={view}>
<Interactive.Div name="S10 — Lingkungan" data-qa-track="S10 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Desk/></Interactive.Div>
<Interactive.Div name="S10 — Foto keluarga" data-qa-track="S10 — Foto keluarga" style={{position:"absolute",left:445,top:656,width:175,height:240,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhotoV14/></Interactive.Div>
<Interactive.Div name="S10 — Printer thermal" data-qa-track="S10 — Printer thermal" style={{position:"absolute",left:765,top:690,width:320,height:250,translate:"0px 0px",scale:1,rotate:"0deg"}}><Thermal feed={1}/></Interactive.Div>
<Interactive.Div name="S10 — Surat beasiswa" data-qa-track="S10 — Surat beasiswa" style={{position:"absolute",left:128,top:985,width:355,height:230,translate:"0px 0px",scale:1,rotate:"0deg"}}><RestLetter/></Interactive.Div>
<Interactive.Div name="S10 — Uang tunai" data-qa-track="S10 — Uang tunai" style={{position:"absolute",left:130,top:1250,width:350,height:155,translate:"0px 0px",scale:1,rotate:"0deg"}}><MoneyV14/></Interactive.Div>
<Interactive.Div name="S10 — Paket" data-qa-track="S10 — Paket" style={{position:"absolute",left:540,top:1145,width:540,height:400,translate:"0px 0px",scale:1,rotate:"0deg"}}><ParcelV14/></Interactive.Div>
<Interactive.Div name="S10 — Paket siap kirim" data-qa-track="S10 — Paket siap kirim" style={{position:"absolute",left:1100,top:560,width:370,height:710,translate:"0px 0px",scale:1,rotate:"0deg"}}><RightParcels/></Interactive.Div>
<Interactive.Div name="S10 — HP — panggilan Bapak" data-qa-track="S10 — HP — panggilan Bapak" style={{position:"absolute",left:x,top:y,width:w,height:h,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhonePlane rise={rise} mode={frame<28?"contact":frame<65?"calling":"connected"} seconds={Math.floor(Math.max(0,frame-65)/30)}/></Interactive.Div>
<Interactive.Div name="S10 — Tangan HP" data-qa-track="S10 — Tangan HP" style={{position:"absolute",left:hb.x,top:hb.y,width:hb.w,height:hb.h,translate:"0px 0px",scale:1,rotate:"0deg",pointerEvents:"none"}}><ConnectedHand x={gx} y={gy} angle={-35} side="right" kind="grip" scale={1} contact={0}/></Interactive.Div>
</Camera>
</AbsoluteFill>;};
