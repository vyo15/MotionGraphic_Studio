import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene06:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S06 — Lingkungan" data-qa-track="S06 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={false} two={true} night={0}/></Interactive.Div>
<Interactive.Div name="S06 — Celah kamar" data-qa-track="S06 — Celah kamar" style={{position:"absolute",left:445,top:1020,width:190,height:280,translate:"0px 0px",scale:1,rotate:"0deg"}}><div style={{width:"100%",height:"100%",background:"transparent"}}/></Interactive.Div>
</AbsoluteFill>;};
