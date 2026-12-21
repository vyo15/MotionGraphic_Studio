import React from 'react';
import {limbPath,solveLimb,type Point,type Limb} from './geometry.mjs';
import {softPalette,chromaticMaterialTones,chromaticMaterialStops,type Lighting,type WorldLight} from './shading.mjs';
import {handSkeleton,type HandPose,type HandOptions} from './hand-kinematics.mjs';

// Illustrative dorsal hand silhouette, adapted from the project's anatomical POV experiment.
// Local wrist anchor (0,0), extends toward -Y. Five digits, including lateral thumb.
// This is NOT a full finger skeleton: for grip/pinch/side view author a suitable outline and contact anchors.
export const dorsalHandPath=(flex=0)=>{
 const f=Math.max(0,Math.min(1,flex));const a=9*f,b=13*f,c=15*f,d=11*f;
 return `M-20 10 L-22 -18 C-23 -31 -32 -47 -35 -62 L-44 ${-89+a} Q-49 ${-98+a} -43 ${-102+a} Q-37 ${-105+a} -33 ${-97+a} L-24 -76 L-29 ${-113+b} Q-30 ${-123+b} -22 ${-124+b} Q-15 ${-124+b} -13 ${-115+b} L-6 -79 L-9 ${-127+c} Q-9 ${-137+c} 0 ${-138+c} Q8 ${-138+c} 9 ${-129+c} L13 -78 L17 ${-118+d} Q18 ${-127+d} 26 ${-125+d} Q34 ${-124+d} 33 ${-115+d} L31 -70 Q34 -54 40 -62 L48 -78 Q54 -85 61 -80 Q67 -74 61 -65 L46 -40 Q38 -27 25 -22 L20 10 Z`;
};
/** Articulated dorsal silhouette for mild poses: same fill field over overlapping curved shapes.
 * Deep grip/self-occlusion requires a pose-specific outline and correct draw order. */
const ArticulatedHand:React.FC<{pose:HandPose;options?:HandOptions;fill:string}>=({pose,options,fill})=>{
 const skeleton=handSkeleton(pose,options);
 const widths={little:8,ring:9,middle:10,index:10,thumb:12};
 return <g fill={fill}>
  <path d="M-20 10 L-24 -15 Q-35 -30 -41 -50 Q-36 -65 -13 -69 Q16 -72 36 -58 Q43 -44 43 -26 Q34 -11 20 10Z"/>
  {Object.entries(skeleton).map(([digit,chain])=>{
   const w=widths[digit as keyof typeof widths],pts=chain.joints;
   // Rounded connected sections share one user-space gradient. No visible joint stroke or per-bone color.
   return <g key={digit}>{pts.slice(1).map((b,i)=>{
    const a=pts[i],r=w*(1-i*.13),rr=r*.87;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<.001)return <circle key={i} cx={a.x} cy={a.y} r={r}/>;
    const nx=-dy/d,ny=dx/d;
    const path=`M${a.x+nx*r} ${a.y+ny*r} L${b.x+nx*rr} ${b.y+ny*rr} A${rr} ${rr} 0 0 0 ${b.x-nx*rr} ${b.y-ny*rr} L${a.x-nx*r} ${a.y-ny*r} A${r} ${r} 0 0 0 ${a.x+nx*r} ${a.y+ny*r}Z`;
    return <g key={i}><path d={path}/><circle cx={a.x} cy={a.y} r={r}/><circle cx={b.x} cy={b.y} r={rr}/></g>;
   })}</g>;
  })}
 </g>;
};
export type LightAxis={x1:number;y1:number;x2:number;y2:number};
const defaultAxis:LightAxis={x1:-60,y1:-90,x2:60,y2:50};
/** Caller provides unique stable ID for each instance; anchor and orientation in same space as sleeve. */
export const VectorHand:React.FC<{id:string;wrist:Point;angle:number;scale:number;mirror?:boolean;flex?:number;skin:string;lighting?:Lighting;world?:WorldLight;saturation?:number;axis?:LightAxis;outline?:string;pose?:HandPose;handOptions?:HandOptions}>=({id,wrist,angle,scale,mirror=false,flex=0,skin,lighting,world,saturation,axis=defaultAxis,outline,pose,handOptions})=>{
 const p=softPalette(skin,lighting),chromatic=world?chromaticMaterialStops(chromaticMaterialTones(skin,'skin',world,{saturation})):null,gradient=`${id}-skin`;const d=outline??dorsalHandPath(flex);
 return <g transform={`translate(${wrist.x} ${wrist.y}) rotate(${angle}) scale(${mirror?-scale:scale} ${scale})`}>
  <defs><linearGradient id={gradient} gradientUnits="userSpaceOnUse" {...axis}>{chromatic?chromatic.map(stop=><stop key={stop.offset} offset={stop.offset} stopColor={stop.color}/>):<><stop offset="0" stopColor={p.highlight}/><stop offset=".55" stopColor={p.base}/><stop offset="1" stopColor={p.form}/></>}</linearGradient></defs>
  {pose&&!outline?<ArticulatedHand pose={pose} options={handOptions} fill={`url(#${gradient})`}/>:<path d={d} fill={`url(#${gradient})`}/>}
 </g>;
};
/** Sleeve/arm silhouette and same wrist anchor. Keep the hand slightly inside cuff; no joint disks or heavy outlines. */
export const VectorArm:React.FC<{id:string;limb:Limb;radii:[number,number,number];sleeve:string;skin:string;handAngle:number;handScale:number;mirror?:boolean;flex?:number;lighting?:Lighting;handAxis?:LightAxis;outline?:string;pose?:HandPose;handOptions?:HandOptions}>=({id,limb,radii,sleeve,skin,handAngle,handScale,mirror,flex,lighting,handAxis,outline,pose,handOptions})=>{
 const p=softPalette(sleeve,lighting);
 return <g>
  <path d={limbPath(limb.root,limb.joint,limb.end,radii)} fill={p.base}/>
  <VectorHand id={`${id}-hand`} wrist={limb.end} angle={handAngle} scale={handScale} mirror={mirror} flex={flex} skin={skin} lighting={lighting} axis={handAxis} outline={outline} pose={pose} handOptions={handOptions}/>
 </g>;
};
export type BodyPose={head:Point;neck:Point;hip:Point;leftShoulder:Point;rightShoulder:Point;leftHip:Point;rightHip:Point;leftWrist:Point;rightWrist:Point;leftAnkle:Point;rightAnkle:Point};
export type BodyProportions={headRadius:number;upperArm:number;forearm:number;thigh:number;shin:number;shoulderRadius:number;elbowRadius:number;wristRadius:number;hipRadius:number;kneeRadius:number;ankleRadius:number;handScale:number};
/** Planar body seed. All lengths in the same authored body-space. Reuse immutable proportions across poses. */
export function solveBody(p:BodyPose,s:BodyProportions){
 return {leftArm:solveLimb(p.leftShoulder,p.leftWrist,s.upperArm,s.forearm,{bend:1}),rightArm:solveLimb(p.rightShoulder,p.rightWrist,s.upperArm,s.forearm,{bend:-1}),leftLeg:solveLimb(p.leftHip,p.leftAnkle,s.thigh,s.shin,{bend:-1,minAngle:15,maxAngle:178}),rightLeg:solveLimb(p.rightHip,p.rightAnkle,s.thigh,s.shin,{bend:1,minAngle:15,maxAngle:178})};
}
/** Source-editable frontal/three-quarter starting artwork, NOT a generic all-angle actor.
 * Override proportions, silhouette, hair, facial details, shoes, clothing, bend direction and hand poses for each character/shot.
 * Author must inspect reachability, elbow/knee orientation, weight support, occlusion and contact in actual frames. */
export const VectorBody:React.FC<{id:string;pose:BodyPose;size:BodyProportions;skin:string;shirt:string;pants:string;hair:string;lighting?:Lighting;handAngles:[number,number]}>=({id,pose:p,size:s,skin,shirt,pants,hair,lighting,handAngles})=>{
 const l=solveBody(p,s),sk=softPalette(skin,lighting),tr=softPalette(shirt,lighting),r=s.headRadius;
 const xy=(q:Point)=>`${q.x} ${q.y}`;
 const leg=(a:Limb)=>limbPath(a.root,a.joint,a.end,[s.hipRadius,s.kneeRadius,s.ankleRadius]);
 return <g>
  <path d={leg(l.leftLeg)} fill={pants}/><path d={leg(l.rightLeg)} fill={pants}/>
  <ellipse cx={l.leftLeg.end.x} cy={l.leftLeg.end.y+s.ankleRadius*.65} rx={s.ankleRadius*1.65} ry={s.ankleRadius} fill={hair}/>
  <ellipse cx={l.rightLeg.end.x} cy={l.rightLeg.end.y+s.ankleRadius*.65} rx={s.ankleRadius*1.65} ry={s.ankleRadius} fill={hair}/>
  <path d={`M${xy(p.leftShoulder)} Q${xy(p.neck)} ${xy(p.rightShoulder)} L${xy(p.rightHip)} Q${xy(p.hip)} ${xy(p.leftHip)} Z`} fill={tr.base}/>
  <VectorArm id={`${id}-left`} limb={l.leftArm} radii={[s.shoulderRadius,s.elbowRadius,s.wristRadius]} sleeve={shirt} skin={skin} handAngle={handAngles[0]} handScale={s.handScale} lighting={lighting}/>
  <VectorArm id={`${id}-right`} limb={l.rightArm} radii={[s.shoulderRadius,s.elbowRadius,s.wristRadius]} sleeve={shirt} skin={skin} handAngle={handAngles[1]} handScale={s.handScale} mirror lighting={lighting}/>
  <path d={`M${p.neck.x-r*.32} ${p.neck.y} L${p.head.x-r*.32} ${p.head.y+r*.58} L${p.head.x+r*.32} ${p.head.y+r*.58} L${p.neck.x+r*.32} ${p.neck.y} Z`} fill={sk.base}/>
  <ellipse cx={p.head.x} cy={p.head.y} rx={r*.84} ry={r} fill={sk.base}/>
  <path d={`M${p.head.x-r*.84} ${p.head.y} Q${p.head.x-r*1.12} ${p.head.y-r*1.25} ${p.head.x} ${p.head.y-r} Q${p.head.x+r} ${p.head.y-r*1.18} ${p.head.x+r*.84} ${p.head.y-r*.12} Q${p.head.x+r*.2} ${p.head.y-r*.65} ${p.head.x-r*.3} ${p.head.y-r*.48} Z`} fill={hair}/>
  <circle cx={p.head.x-r*.3} cy={p.head.y+r*.02} r={r*.055} fill={hair}/><circle cx={p.head.x+r*.3} cy={p.head.y+r*.02} r={r*.055} fill={hair}/>
  <path d={`M${p.head.x-r*.17} ${p.head.y+r*.4} Q${p.head.x} ${p.head.y+r*.48} ${p.head.x+r*.17} ${p.head.y+r*.4}`} stroke={sk.contact} strokeWidth={r*.035} fill="none" strokeLinecap="round"/>
 </g>;
};
