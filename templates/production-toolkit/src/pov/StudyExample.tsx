import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Interactive} from 'remotion';
import {VectorArm,VectorBody} from './HumanVector';
import {ContactShadow,DepthLayer} from './Environment';
import {mixPoint,solveLimb,smooth,contactError} from './geometry.mjs';
import {handPoses,handSkeleton} from './hand-kinematics.mjs';
/** Authoring example only, not a registered composition or an approved scene.
 * Adapt to actual global frame/offset, visual blueprint, spatial plan and narration. */
export const POVStudyExample:React.FC<{sceneOffset?:number}>=({sceneOffset=0})=>{
 const frame=useCurrentFrame()+sceneOffset, t=smooth((frame-10)/30);
 const camera={x:0,y:0,z:0,focal:800,cx:520,cy:790};
 const lighting={light:'#f5ddba',shadow:'#655851',strength:.22};
 const handScale=.55,tip=handSkeleton(handPoses.typing).index.tip,target={x:472,y:1055};
 const wrist=mixPoint({x:360,y:1190},{x:target.x-tip.x*handScale,y:target.y-tip.y*handScale},t);
 const limb=solveLimb({x:185,y:1300},wrist,185,180,{bend:1});
 const contact=limb.reachable&&contactError({x:limb.end.x+tip.x*handScale,y:limb.end.y+tip.y*handScale},target)<3&&t===1;
 const second={head:{x:720,y:410},neck:{x:720,y:480},hip:{x:720,y:755},leftShoulder:{x:641,y:505},rightShoulder:{x:799,y:505},leftHip:{x:678,y:750},rightHip:{x:762,y:750},leftWrist:{x:606,y:740},rightWrist:{x:831,y:740},leftAnkle:{x:677,y:1085},rightAnkle:{x:776,y:1085}};
 const size={headRadius:59,upperArm:126,forearm:121,thigh:179,shin:178,shoulderRadius:37,elbowRadius:27,wristRadius:17,hipRadius:47,kneeRadius:33,ankleRadius:24,handScale:.37};
 return <AbsoluteFill style={{backgroundColor:'#DFD0BE'}}>
  <svg width="1080" height="1920" viewBox="0 0 1080 1920">
   <rect width="1080" height="1920" fill="#DFD0BE"/>
   <DepthLayer anchor={{x:-380,y:-320,z:1100}} camera={camera}><rect width="440" height="350" rx="12" fill="#8CABA9"/><path d="M220 0V350M0 175H440" stroke="#F0E4D2" strokeWidth="14"/></DepthLayer>
   <Interactive.G name="POV example guest" style={{translate:'0px 0px',rotate:'0deg',scale:1,opacity:1}}>
    <VectorBody id="example-guest" pose={second} size={size} skin="#C58F70" shirt="#A87C6A" pants="#4D565C" hair="#343431" lighting={lighting} handAngles={[180,180]}/>
   </Interactive.G>
   <path d="M120 1010H920V1360H120Z" fill="#B99478"/>
   <Interactive.G name="POV example laptop" style={{translate:'0px 0px',rotate:'0deg',scale:1,opacity:1}}>
    <rect x="340" y="710" width="330" height="290" rx="18" fill="#343C43"/><rect x="356" y="726" width="298" height="258" rx="8" fill="#ECF0EB"/><path d="M340 1000H670L720 1120H290Z" fill="#74868C"/>
    <rect x="438" y="1044" width="68" height="22" rx="4" fill={contact?'#DF805F':'#4D565C'}/>
   </Interactive.G>
   <ContactShadow id="example-arm" x={limb.end.x} y={limb.end.y-14} rx={62} ry={22} surface="#B99478" lighting={lighting}/>
   <Interactive.G name="POV example actor arm" style={{translate:'0px 0px',rotate:'0deg',scale:1,opacity:1}}>
    <VectorArm id="example-actor" limb={limb} radii={[45,34,21]} sleeve="#61797A" skin="#E4B394" handAngle={0} handScale={handScale} lighting={lighting} pose={handPoses.typing}/>
   </Interactive.G>
  </svg>
 </AbsoluteFill>;
};
