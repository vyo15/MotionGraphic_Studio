import React from 'react';
import {laptopGeometry,projectEye,worldAnchor,fitScreenContent} from './connected-pov.mjs';
import type {EyeCamera} from './connected-pov.mjs';
import type {Point3} from './geometry.mjs';
import {ScreenPlane} from './ScreenPlane';
/** Source-only reference asset for frontal/three-quarter views; caller owns depth/occlusion,
 * literal Interactive call-sites, screen-state source, shadow, near-plane framing and spatial QA. */
export const ProjectedLaptop:React.FC<{
 root:Point3;yaw:number;camera:EyeCamera;dimensions:Parameters<typeof laptopGeometry>[0];
 uiWidth:number;uiHeight:number;children:React.ReactNode;
}>=({root,yaw,camera,dimensions,uiWidth,uiHeight,children})=>{
 const g=laptopGeometry(dimensions),{width:w,depth:d,thickness:t}=dimensions;
 const p=(v:Point3)=>projectEye(worldAnchor(v,root,yaw),camera);
 const points=(v:Point3[])=>v.map(p).map(a=>`${a.x},${a.y}`).join(' ');
 const plane=(x:number,z:number,ww:number,dd:number):Point3[]=>[
  {x,y:t,z},{x:x+ww,y:t,z},{x:x+ww,y:t,z:z+dd},{x,y:t,z:z+dd}];
 const display=g.display.map(p);
 const fit=fitScreenContent(uiWidth,uiHeight,(w-2*dimensions.bezel)/(dimensions.screenHeight-2*dimensions.bezel));
 const area=display.reduce((sum,a,i)=>{const b=display[(i+1)%4];return sum+a.x*b.y-b.x*a.y;},0);
 if(area<=0)throw Error('ProjectedLaptop: back-facing display; author a back view or motivated cut');
 const [a,b]=g.base;
 const bottom=(v:Point3)=>({...v,y:0});
 return <div style={{position:'absolute',inset:0}}>
  <svg width="100%" height="100%" style={{position:'absolute',inset:0,overflow:'visible'}}>
   <polygon points={points([a,b,bottom(b),bottom(a)])} fill="#69787B"/>
   <polygon points={points([g.base[1],g.base[2],bottom(g.base[2]),bottom(g.base[1])])} fill="#7E8B8D"/>
   <polygon points={points([g.base[0],g.base[3],bottom(g.base[3]),bottom(g.base[0])])} fill="#7E8B8D"/>
   <polygon points={points(g.base)} fill="#AAB6B6" strokeLinejoin="round" stroke="#AAB6B6" strokeWidth={2}/>
   <polygon points={points(plane(-w*.43,-d*.06,w*.86,d*.48))} fill="#526165"/>
   {Array.from({length:4},(_,row)=>Array.from({length:12},(_,col)=><polygon key={`${row}-${col}`} points={points(plane(-w*.41+col*w*.068,-d*.045+row*d*.11,w*.054,d*.085))} fill="#3B4A4E"/>))}
   <polygon points={points(plane(-w*.17,-d*.41,w*.34,d*.27))} fill="#C4CDCD"/>
   <polygon points={points(g.lid)} fill="#3B4B50" strokeLinejoin="round" stroke="#3B4B50" strokeWidth={4}/>
   <polyline points={points(g.hinge)} fill="none" stroke="#576568" strokeWidth={4} strokeLinecap="round"/>
  </svg>
  <ScreenPlane width={fit.planeWidth} height={fit.planeHeight} quad={display}>
   <div style={{position:'absolute',inset:0,background:'#20282B'}}/>
   <div style={{position:'absolute',left:fit.offsetX,top:fit.offsetY,width:uiWidth,height:uiHeight,transformOrigin:'0 0',transform:`scale(${fit.scale})`,overflow:'hidden'}}>{children}</div>
  </ScreenPlane>
 </div>;
};
