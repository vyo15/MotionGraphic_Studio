import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene05:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S05 — Lingkungan" data-qa-track="S05 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={true} two={false} night={0}/></Interactive.Div>
<Interactive.Div name="S05 — Foto keluarga" data-qa-track="S05 — Foto keluarga" style={{position:"absolute",left:425,top:615,width:155,height:208,translate:"0px 0px",scale:1,rotate:"0deg"}}><Photo/></Interactive.Div>
<Interactive.Div name="S05 — HP — satu notifikasi" data-qa-track="S05 — HP — satu notifikasi" style={{position:"absolute",left:330,top:835,width:285,height:517,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateX(${frame<24?Math.sin(frame*2.4)*5*(1-frame/24):0}px)`}}><Phone mode={frame<13?"idle":"message"}/></Interactive.Div>
</AbsoluteFill>;};
