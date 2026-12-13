import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {Camera,home,blend,smooth,mix,ConnectedHand,handBounds} from '../components/OpeningArt';
import {Desk,PhotoV14,ParcelV14,RightParcels,MoneyV14,ClosedWallet,RestLetter,RoomV14,Phone,PhoneRings} from '../components/V14BaselineArt';
import {Thermal} from '../components/V14Art';
import {Art,Letter,Motor,Laptop,Brother} from '../components/Art';
import {Speaker,PhonePlane,LetterPlane} from '../components/DepthArt';
export const Scene08:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>smooth(frame,a,b);
const view=blend({x:-460,y:-300,s:1.48},{x:-530,y:-337,s:1.55},E(0,75));const missing=(frame>=33&&frame<56)||(frame>=101&&frame<124);const color=frame<56?"#4c737a":frame<124?"#859b99":"#b66e4e";
return <AbsoluteFill><Camera view={view}>
<Interactive.Div name="S08 — Lingkungan" data-qa-track="S08 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><RoomV14 lux/></Interactive.Div>
<Interactive.Div name="S08 — Motor — state" data-qa-track="S08 — Motor — state" style={{position:"absolute",left:500,top:590,width:350,height:193,translate:"0px 0px",scale:1,rotate:"0deg"}}><Motor color={color} missing={missing}/></Interactive.Div>
<Interactive.Div name="S08 — Laptop — state" data-qa-track="S08 — Laptop — state" style={{position:"absolute",left:725,top:880,width:228,height:155.8,translate:"0px 0px",scale:1,rotate:"0deg"}}><Laptop color={color} missing={missing}/></Interactive.Div>
<Interactive.Div name="S08 — Speaker" data-qa-track="S08 — Speaker" style={{position:"absolute",left:960,top:935,width:43,height:90,translate:"0px 0px",scale:1,rotate:"0deg"}}><Speaker/></Interactive.Div>
<Interactive.Div name="S08 — Paket belanja" data-qa-track="S08 — Paket belanja" style={{position:"absolute",left:900,top:1400,width:190,height:135,translate:"0px 0px",scale:1,rotate:"0deg"}}><ParcelV14 label={false}/></Interactive.Div>
<Interactive.Div name="S08 — Indikator kehilangan" data-qa-track="S08 — Indikator kehilangan" style={{position:"absolute",left:480,top:824,width:380,height:55,translate:"0px 0px",scale:1,rotate:"0deg",opacity:missing?1:0}}><div style={{fontFamily:"MG Inter, Arial",fontSize:30,color:"#f8efe1",textAlign:"center"}}>{frame<100?"1× hilang":"2× hilang"}</div></Interactive.Div>
</Camera>
</AbsoluteFill>;};
