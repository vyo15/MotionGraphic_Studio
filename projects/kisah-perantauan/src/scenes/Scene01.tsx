import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene01:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S01 — Lingkungan" data-qa-track="S01 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={true} two={false} night={0}/></Interactive.Div>
<Interactive.Div name="S01 — Foto keluarga" data-qa-track="S01 — Foto keluarga" style={{position:"absolute",left:425,top:615,width:155,height:208,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateX(${-32*Math.sin(Math.PI*E(32,144))}px)`}}><Photo/></Interactive.Div>
<Interactive.Div name="S01 — Surat beasiswa" data-qa-track="S01 — Surat beasiswa" style={{position:"absolute",left:145,top:870,width:235,height:280,translate:"0px 0px",scale:1,rotate:"0deg"}}><Letter/></Interactive.Div>
<Interactive.Div name="S01 — Printer thermal" data-qa-track="S01 — Printer thermal" style={{position:"absolute",left:630,top:700,width:290,height:215,translate:"0px 0px",scale:1,rotate:"0deg"}}><Printer feed={E(28,102)}/></Interactive.Div>
<Interactive.Div name="S01 — Paket utama" data-qa-track="S01 — Paket utama" style={{position:"absolute",left:560,top:985,width:340,height:204,translate:"0px 0px",scale:1,rotate:"0deg"}}><Parcel/></Interactive.Div>
<Interactive.Div name="S01 — Paket siap kirim" data-qa-track="S01 — Paket siap kirim" style={{position:"absolute",left:700,top:925,width:220,height:132,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateX(${-65*Math.sin(Math.PI*E(30,144))}px)`}}><Parcel mailer/></Interactive.Div>
<Interactive.Div name="S01 — Dompet tertutup" data-qa-track="S01 — Dompet tertutup" style={{position:"absolute",left:160,top:1190,width:210,height:121,translate:"0px 0px",scale:1,rotate:"0deg"}}><Wallet open={0}/></Interactive.Div>
<Interactive.Div name="S01 — Lengan packing" data-qa-track="S01 — Lengan packing" style={{position:"absolute",left:605,top:1006,width:190,height:354,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateY(${30*Math.sin(Math.PI*E(0,40))+180*E(48,100)}px)`,opacity:1-E(60,104)}}><Arm/></Interactive.Div>
</AbsoluteFill>;};
