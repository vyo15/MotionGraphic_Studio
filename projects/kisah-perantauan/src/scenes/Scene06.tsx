import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {Camera,home,blend,smooth,mix,ConnectedHand,handBounds} from '../components/OpeningArt';
import {Desk,PhotoV14,ParcelV14,RightParcels,MoneyV14,ClosedWallet,RestLetter,RoomV14,CrampedRoom,Phone,PhoneRings} from '../components/V14BaselineArt';
import {Thermal} from '../components/V14Art';
import {Art,Letter,Motor,Laptop,Brother} from '../components/Art';
import {Speaker,PhonePlane,LetterPlane} from '../components/DepthArt';
export const Scene06:React.FC=()=>{const frame=useCurrentFrame();const E=(a:number,b:number)=>smooth(frame,a,b);
const view=blend(home,{x:-8,y:-16,s:1.015},E(10,95));
return <AbsoluteFill><Camera view={view}>
<Interactive.Div name="S06 — Lingkungan" data-qa-track="S06 — Lingkungan" style={{position:"absolute",left:0,top:0,width:1080,height:1920,translate:"0px 0px",scale:1,rotate:"0deg"}}><CrampedRoom/></Interactive.Div>
<Interactive.Div name="S06 — Celah kamar" data-qa-track="S06 — Celah kamar" style={{position:"absolute",left:300,top:1430,width:480,height:490,translate:"0px 0px",scale:1,rotate:"0deg"}}><Art w={480} h={490}><path d="M120 0H360L480 490H0Z" fill="#969a88"/></Art></Interactive.Div>
</Camera>
</AbsoluteFill>;};
