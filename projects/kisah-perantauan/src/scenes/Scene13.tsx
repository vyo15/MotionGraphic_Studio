import React from "react";
import {AbsoluteFill,Interactive,interpolate,Easing,useCurrentFrame} from "remotion";
import {Room,Photo,Parcel,Printer,Letter,Wallet,Coin,Notebook,Phone,Motor,Laptop,Brother,Arm,Fly} from "../components/Art";
export const Scene13:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>interpolate(frame,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});return <AbsoluteFill>
<Interactive.Div name="S13 — Lingkungan" data-qa-track="S13 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><Room lux={false} desk={true} two={false} night={0}/></Interactive.Div>
<Interactive.Div name="S13 — Foto keluarga" data-qa-track="S13 — Foto keluarga" style={{position:"absolute",left:425,top:615,width:155,height:208,translate:"0px 0px",scale:1,rotate:"0deg"}}><Photo/></Interactive.Div>
<Interactive.Div name="S13 — Printer thermal" data-qa-track="S13 — Printer thermal" style={{position:"absolute",left:630,top:700,width:290,height:215,translate:"0px 0px",scale:1,rotate:"0deg"}}><Printer feed={1}/></Interactive.Div>
<Interactive.Div name="S13 — Surat beasiswa" data-qa-track="S13 — Surat beasiswa" style={{position:"absolute",left:145,top:870,width:235,height:280,translate:"0px 0px",scale:1,rotate:"0deg"}}><Letter/></Interactive.Div>
<Interactive.Div name="S13 — Paket" data-qa-track="S13 — Paket" style={{position:"absolute",left:585,top:985,width:330,height:198,translate:"0px 0px",scale:1,rotate:"0deg"}}><Parcel/></Interactive.Div>
<Interactive.Div name="S13 — Dompet" data-qa-track="S13 — Dompet" style={{position:"absolute",left:160,top:1190,width:225,height:130,translate:"0px 0px",scale:1,rotate:"0deg"}}><Wallet open={.85}/></Interactive.Div>
<Interactive.Div name="S13 — Judul cover" data-qa-track="S13 — Judul cover" style={{position:"absolute",left:120,top:300,width:800,height:185,translate:"0px 0px",scale:1,rotate:"0deg",fontFamily:"MG Poppins, Arial",fontSize:82,fontWeight:700,color:"#273731",textAlign:"center",lineHeight:1.1}}>Kisah Perantauan</Interactive.Div>
</AbsoluteFill>;};
