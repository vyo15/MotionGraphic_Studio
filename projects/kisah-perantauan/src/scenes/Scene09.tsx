import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene09:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S09 — Lingkungan" data-qa-track="S09 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={true} two={false} night={0}/></Interactive.Div>
<Interactive.Div name="S09 — Foto keluarga" data-qa-track="S09 — Foto keluarga" style={{position:"absolute",left:425,top:615,width:155,height:208,translate:"0px 0px",scale:1,rotate:"0deg"}}><Photo/></Interactive.Div>
<Interactive.Div name="S09 — Printer thermal" data-qa-track="S09 — Printer thermal" style={{position:"absolute",left:630,top:700,width:290,height:215,translate:"0px 0px",scale:1,rotate:"0deg"}}><Printer feed={1}/></Interactive.Div>
<Interactive.Div name="S09 — Paket" data-qa-track="S09 — Paket" style={{position:"absolute",left:585,top:985,width:330,height:198,translate:"0px 0px",scale:1,rotate:"0deg"}}><Parcel/></Interactive.Div>
<Interactive.Div name="S09 — Surat beasiswa" data-qa-track="S09 — Surat beasiswa" style={{position:"absolute",left:320,top:860,width:410,height:487,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateY(${-175*E(8,46)+175*E(85,111)}px) rotate(${-3*E(8,46)+3*E(85,111)}deg)`}}><Letter/></Interactive.Div>
<Interactive.Div name="S09 — Tangan kiri" data-qa-track="S09 — Tangan kiri" style={{position:"absolute",left:240,top:1026,width:180,height:334,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateY(${-175*E(8,46)+175*E(85,111)}px)`}}><Arm mirror/></Interactive.Div>
<Interactive.Div name="S09 — Tangan kanan" data-qa-track="S09 — Tangan kanan" style={{position:"absolute",left:665,top:1026,width:180,height:334,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateY(${-175*E(8,46)+175*E(85,111)}px)`}}><Arm/></Interactive.Div>
</AbsoluteFill>;};
