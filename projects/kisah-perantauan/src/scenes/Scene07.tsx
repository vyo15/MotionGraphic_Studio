import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene07:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S07 — Lingkungan" data-qa-track="S07 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={true} desk={false} two={false} night={0}/></Interactive.Div>
<Interactive.Div name="S07 — Motor di parkiran" data-qa-track="S07 — Motor di parkiran" style={{position:"absolute",left:565,top:590,width:190,height:104,translate:"0px 0px",scale:1,rotate:"0deg"}}><Motor color="#4c737a"/></Interactive.Div>
<Interactive.Div name="S07 — Laptop" data-qa-track="S07 — Laptop" style={{position:"absolute",left:695,top:815,width:225,height:154,translate:"0px 0px",scale:1,rotate:"0deg"}}><Laptop color="#687d82"/></Interactive.Div>
<Interactive.Div name="S07 — Paket belanja" data-qa-track="S07 — Paket belanja" style={{position:"absolute",left:680,top:1140,width:240,height:144,translate:"0px 0px",scale:1,rotate:"0deg"}}><Parcel/></Interactive.Div>
<Interactive.Div name="S07 — Speaker" data-qa-track="S07 — Speaker" style={{position:"absolute",left:872,top:825,width:48,height:100,translate:"0px 0px",scale:1,rotate:"0deg"}}><div style={{width:"100%",height:"100%",borderRadius:8,background:"#3a4444",boxShadow:"5px 8px 0 #63544466"}}/></Interactive.Div>
<Interactive.Div name="S07 — Abang — karakter soft" data-qa-track="S07 — Abang — karakter soft" style={{position:"absolute",left:120,top:595,width:405,height:765,translate:"0px 0px",scale:1,rotate:"0deg"}}><Brother breath={Math.sin(frame/25)*2} blink={Math.max(0,1-Math.abs((frame%95)-55)/3)}/></Interactive.Div>
</AbsoluteFill>;};
