import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {Camera,home,blend,smooth,mix,ConnectedHand,handBounds} from '../components/OpeningArt';
import {Desk,PhotoV14,ParcelV14,RightParcels,MoneyV14,ClosedWallet,RestLetter,RoomV14,Phone,PhoneRings} from '../components/V14BaselineArt';
import {Thermal} from '../components/V14Art';
import {Art,Letter,Motor,Laptop,Brother} from '../components/Art';
import {Speaker,PhonePlane,LetterPlane} from '../components/DepthArt';
export const Scene05:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>smooth(frame,a,b);
const view=blend({x:-1185,y:-1190,s:1.48},{x:-1230,y:-1230,s:1.52},E(0,109));
return <AbsoluteFill><Camera view={view}>
<Interactive.Div name="S05 — Lingkungan" data-qa-track="S05 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Desk/></Interactive.Div>
<Interactive.Div name="S05 — Foto keluarga" data-qa-track="S05 — Foto keluarga" style={{position:"absolute",left:445,top:656,width:175,height:240,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhotoV14/></Interactive.Div>
<Interactive.Div name="S05 — Printer thermal" data-qa-track="S05 — Printer thermal" style={{position:"absolute",left:765,top:690,width:320,height:250,translate:"0px 0px",scale:1,rotate:"0deg"}}><Thermal feed={1}/></Interactive.Div>
<Interactive.Div name="S05 — Surat beasiswa" data-qa-track="S05 — Surat beasiswa" style={{position:"absolute",left:128,top:985,width:355,height:230,translate:"0px 0px",scale:1,rotate:"0deg"}}><RestLetter/></Interactive.Div>
<Interactive.Div name="S05 — Uang tunai" data-qa-track="S05 — Uang tunai" style={{position:"absolute",left:130,top:1250,width:350,height:155,translate:"0px 0px",scale:1,rotate:"0deg"}}><MoneyV14/></Interactive.Div>
<Interactive.Div name="S05 — Paket" data-qa-track="S05 — Paket" style={{position:"absolute",left:540,top:1145,width:540,height:400,translate:"0px 0px",scale:1,rotate:"0deg"}}><ParcelV14/></Interactive.Div>
<Interactive.Div name="S05 — Paket siap kirim" data-qa-track="S05 — Paket siap kirim" style={{position:"absolute",left:1100,top:560,width:370,height:710,translate:"0px 0px",scale:1,rotate:"0deg"}}><RightParcels/></Interactive.Div>
<Interactive.Div name="S05 — HP — satu notifikasi" data-qa-track="S05 — HP — satu notifikasi" style={{position:"absolute",left:1090,top:1415,width:220,height:399.26,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhonePlane mode={frame<10?"idle":"message"}/></Interactive.Div>
<Interactive.Div name="S05 — Getaran notifikasi" data-qa-track="S05 — Getaran notifikasi" style={{position:"absolute",left:1052,top:1415,width:296,height:399.26,translate:"0px 0px",scale:1,rotate:"0deg"}}><PhoneRings opacity={E(8,14)*(1-E(24,38))}/></Interactive.Div>
</Camera>
</AbsoluteFill>;};
