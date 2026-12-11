import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene02:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S02 — Lingkungan" data-qa-track="S02 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={true} two={false} night={.08*E(30,110)}/></Interactive.Div>
<Interactive.Div name="S02 — Foto keluarga" data-qa-track="S02 — Foto keluarga" style={{position:"absolute",left:425,top:615,width:155,height:208,translate:"0px 0px",scale:1,rotate:"0deg"}}><Photo/></Interactive.Div>
<Interactive.Div name="S02 — Printer thermal" data-qa-track="S02 — Printer thermal" style={{position:"absolute",left:630,top:700,width:290,height:215,translate:"0px 0px",scale:1,rotate:"0deg"}}><Printer feed={1}/></Interactive.Div>
<Interactive.Div name="S02 — Surat beasiswa" data-qa-track="S02 — Surat beasiswa" style={{position:"absolute",left:145,top:870,width:235,height:280,translate:"0px 0px",scale:1,rotate:"0deg"}}><Letter/></Interactive.Div>
<Interactive.Div name="S02 — Paket" data-qa-track="S02 — Paket" style={{position:"absolute",left:585,top:985,width:330,height:198,translate:"0px 0px",scale:1,rotate:"0deg"}}><Parcel/></Interactive.Div>
<Interactive.Div name="S02 — Dompet tertutup" data-qa-track="S02 — Dompet tertutup" style={{position:"absolute",left:165,top:1170,width:240,height:138,translate:"0px 0px",scale:1,rotate:"0deg"}}><Wallet open={0}/></Interactive.Div>
</AbsoluteFill>;};
