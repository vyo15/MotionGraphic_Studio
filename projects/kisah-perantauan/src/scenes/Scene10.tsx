import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene10:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S10 — Lingkungan" data-qa-track="S10 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={true} two={false} night={0}/></Interactive.Div>
<Interactive.Div name="S10 — Foto keluarga" data-qa-track="S10 — Foto keluarga" style={{position:"absolute",left:425,top:615,width:155,height:208,translate:"0px 0px",scale:1,rotate:"0deg"}}><Photo/></Interactive.Div>
<Interactive.Div name="S10 — Printer thermal" data-qa-track="S10 — Printer thermal" style={{position:"absolute",left:630,top:700,width:290,height:215,translate:"0px 0px",scale:1,rotate:"0deg"}}><Printer feed={1}/></Interactive.Div>
<Interactive.Div name="S10 — Surat beasiswa" data-qa-track="S10 — Surat beasiswa" style={{position:"absolute",left:145,top:870,width:235,height:280,translate:"0px 0px",scale:1,rotate:"0deg"}}><Letter/></Interactive.Div>
<Interactive.Div name="S10 — Paket" data-qa-track="S10 — Paket" style={{position:"absolute",left:585,top:985,width:330,height:198,translate:"0px 0px",scale:1,rotate:"0deg"}}><Parcel/></Interactive.Div>
<Interactive.Div name="S10 — HP — panggilan Bapak" data-qa-track="S10 — HP — panggilan Bapak" style={{position:"absolute",left:360,top:752,width:335,height:608,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateY(${-120*E(5,36)+70*E(195,225)}px)`}}><Phone mode={frame<28?"contact":frame<65?"calling":"connected"} seconds={Math.floor(Math.max(0,frame-65)/30)}/></Interactive.Div>
<Interactive.Div name="S10 — Tangan HP" data-qa-track="S10 — Tangan HP" style={{position:"absolute",left:650,top:1026,width:180,height:334,translate:"0px 0px",scale:1,rotate:"0deg",transform:`translateY(${-120*E(5,36)+70*E(195,225)}px)`}}><Arm mirror/></Interactive.Div>
</AbsoluteFill>;};
