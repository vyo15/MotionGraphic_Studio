import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {Camera,home,blend,smooth,mix,ConnectedHand,handBounds} from '../components/OpeningArt';
import {Desk,PhotoV14,ParcelV14,RightParcels,MoneyV14,ClosedWallet,RestLetter,RoomV14,Phone,PhoneRings} from '../components/V14BaselineArt';
import {Thermal} from '../components/V14Art';
import {Art,Letter,Motor,Laptop,Brother} from '../components/Art';
import {Speaker,PhonePlane,LetterPlane} from '../components/DepthArt';
export const Scene04:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>smooth(frame,a,b);
const view=blend({x:-7,y:-14,s:1.02},home,E(4,72));
return <AbsoluteFill><Camera view={view}>
<Interactive.Div name="S04 — Lingkungan" data-qa-track="S04 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><RoomV14 lux/></Interactive.Div>
<Interactive.Div name="S04 — Motor di parkiran" data-qa-track="S04 — Motor di parkiran" style={{position:"absolute",left:610,top:586,width:210,height:115.16,translate:"0px 0px",scale:1,rotate:"0deg"}}><Motor color="#4c737a"/></Interactive.Div>
<Interactive.Div name="S04 — Laptop" data-qa-track="S04 — Laptop" style={{position:"absolute",left:755,top:864,width:180,height:123,translate:"0px 0px",scale:1,rotate:"0deg"}}><Laptop color="#687d82"/></Interactive.Div>
<Interactive.Div name="S04 — Speaker" data-qa-track="S04 — Speaker" style={{position:"absolute",left:942,top:839,width:51,height:106.25,translate:"0px 0px",scale:1,rotate:"0deg"}}><Speaker/></Interactive.Div>
<Interactive.Div name="S04 — Paket belanja" data-qa-track="S04 — Paket belanja" style={{position:"absolute",left:900,top:1400,width:190,height:135,translate:"0px 0px",scale:1,rotate:"0deg"}}><ParcelV14 label={false}/></Interactive.Div>
<Interactive.Div name="S04 — Abang — karakter soft" data-qa-track="S04 — Abang — karakter soft" style={{position:"absolute",left:-20,top:676,width:455,height:860,translate:"0px 0px",scale:1,rotate:"0deg"}}><Brother blink={Math.max(0,1-Math.abs(frame%100-54)/3)} breath={0.7*Math.sin(frame/20)}/></Interactive.Div>
</Camera>
</AbsoluteFill>;};
