import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene12:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S12 — Lingkungan" data-qa-track="S12 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={true} two={false} night={.07*(1-E(80,270))}/></Interactive.Div>
<Interactive.Div name="S12 — Foto keluarga" data-qa-track="S12 — Foto keluarga" style={{position:"absolute",left:425,top:615,width:155,height:208,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateY(${-20*E(60,240)}px)`}}><Photo/></Interactive.Div>
<Interactive.Div name="S12 — Printer thermal" data-qa-track="S12 — Printer thermal" style={{position:"absolute",left:630,top:700,width:290,height:215,translate:"0px 0px",scale:1,rotate:"0deg"}}><Printer feed={1}/></Interactive.Div>
<Interactive.Div name="S12 — Surat setelah benturan" data-qa-track="S12 — Surat setelah benturan" style={{position:"absolute",left:145,top:870,width:235,height:280,translate:"0px 0px",scale:1,rotate:"0deg",transform:"translate(18px,10px) rotate(3deg)"}}><Letter/></Interactive.Div>
<Interactive.Div name="S12 — Paket setelah benturan" data-qa-track="S12 — Paket setelah benturan" style={{position:"absolute",left:585,top:985,width:330,height:198,translate:"0px 0px",scale:1,rotate:"0deg",transform:"translate(18px,8px)"}}><Parcel/></Interactive.Div>
<Interactive.Div name="S12 — HP setelah panggilan" data-qa-track="S12 — HP setelah panggilan" style={{position:"absolute",left:420,top:1000,width:180,height:327,translate:"0px 0px",scale:1,rotate:"0deg",transform:"translateY(85px) rotate(65deg) scale(.66)"}}><Phone mode="idle"/></Interactive.Div>
<Interactive.Div name="S12 — Ending fade" data-qa-track="S12 — Ending fade" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg",opacity:E(270,299)}}><div style={{width:"100%",height:"100%",background:"#17191a"}}/></Interactive.Div>
</AbsoluteFill>;};
