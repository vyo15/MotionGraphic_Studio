import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {Camera,home,blend,smooth,mix,ConnectedHand,handBounds} from '../components/OpeningArt';
import {Desk,PhotoV14,ParcelV14,RightParcels,MoneyV14,ClosedWallet,RestLetter,RoomV14,Phone,PhoneRings} from '../components/V14BaselineArt';
import {Thermal} from '../components/V14Art';
import {Art,Letter,Motor,Laptop,Brother} from '../components/Art';
import {Speaker,PhonePlane,LetterPlane} from '../components/DepthArt';
export const Scene09:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>smooth(frame,a,b);
const rise=E(9,40),reach=E(0,9),x=mix(128,269,rise),y=mix(985,440,rise),w=mix(355,530,rise),h=w*400/380;const q=(u:number,v:number)=>({x:x+w/380*((.86+.14*rise)*u-.23*(1-rise)*v+111-82*rise),y:y+h/400*((.55+.45*rise)*v+9)});const lp=q(10,340),rp=q(309,340),lx=mix(-170,lp.x-13,reach),ly=mix(2110,lp.y+22,reach),rx=mix(1250,rp.x+13,reach),ry=mix(2110,rp.y+22,reach),lb=handBounds(lx,ly,"left"),rb=handBounds(rx,ry,"right");const view=blend(home,{x:-20,y:-8,s:1.04},rise);
return <AbsoluteFill><Camera view={view}>
<Interactive.Div name="S09 — Lingkungan" data-qa-track="S09 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Desk/></Interactive.Div>
<Interactive.Div name="S09 — Foto keluarga" data-qa-track="S09 — Foto keluarga" style={{position:"absolute",left:445,top:656,width:175,height:240,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhotoV14/></Interactive.Div>
<Interactive.Div name="S09 — Printer thermal" data-qa-track="S09 — Printer thermal" style={{position:"absolute",left:765,top:690,width:320,height:250,translate:"0px 0px",scale:1,rotate:"0deg"}}><Thermal feed={1}/></Interactive.Div>
<Interactive.Div name="S09 — Uang tunai" data-qa-track="S09 — Uang tunai" style={{position:"absolute",left:130,top:1250,width:350,height:155,translate:"0px 0px",scale:1,rotate:"0deg"}}><MoneyV14/></Interactive.Div>
<Interactive.Div name="S09 — Paket" data-qa-track="S09 — Paket" style={{position:"absolute",left:540,top:1145,width:540,height:400,translate:"0px 0px",scale:1,rotate:"0deg"}}><ParcelV14/></Interactive.Div>
<Interactive.Div name="S09 — Paket siap kirim" data-qa-track="S09 — Paket siap kirim" style={{position:"absolute",left:1100,top:560,width:370,height:710,translate:"0px 0px",scale:1,rotate:"0deg"}}><RightParcels/></Interactive.Div>
<Interactive.Div name="S09 — Surat beasiswa" data-qa-track="S09 — Surat beasiswa" style={{position:"absolute",left:x,top:y,width:w,height:h,translate:"0px 0px",scale:1,rotate:"0deg"}}><LetterPlane rise={rise}/></Interactive.Div>
<Interactive.Div name="S09 — Tangan kiri" data-qa-track="S09 — Tangan kiri" style={{position:"absolute",left:lb.x,top:lb.y,width:lb.w,height:lb.h,translate:"0px 0px",scale:1,rotate:"0deg",pointerEvents:"none"}}><ConnectedHand x={lx} y={ly} angle={23} side="left" kind="grip" scale={1} contact={0}/></Interactive.Div>
<Interactive.Div name="S09 — Tangan kanan" data-qa-track="S09 — Tangan kanan" style={{position:"absolute",left:rb.x,top:rb.y,width:rb.w,height:rb.h,translate:"0px 0px",scale:1,rotate:"0deg",pointerEvents:"none"}}><ConnectedHand x={rx} y={ry} angle={-23} side="right" kind="grip" scale={1} contact={0}/></Interactive.Div>
</Camera>
</AbsoluteFill>;};
