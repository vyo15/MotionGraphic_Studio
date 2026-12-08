import React from 'react';
import {projectAnchor,type Point3,type Camera3} from './geometry.mjs';
import {softPalette,type Lighting} from './shading.mjs';
/** Layer anchored by depth; pass shared camera and same depth for touching artwork.
 * Local geometry is authored at unit scale. UI overlays/caption remain outside camera. */
export const DepthLayer:React.FC<{anchor:Point3;camera:Camera3;children:React.ReactNode}>=({anchor,camera,children})=>{
 const p=projectAnchor(anchor,camera);return <g transform={`translate(${p.x} ${p.y}) scale(${p.scale})`}>{children}</g>;
};
/** Ground/contact plane shadow with bounded opacity, not a physically simulated light. */
export const ContactShadow:React.FC<{id:string;x:number;y:number;rx:number;ry:number;surface:string;lighting?:Lighting;opacityScale?:number}>=({id,x,y,rx,ry,surface,lighting,opacityScale=1})=>{
 const p=softPalette(surface,lighting),g=`${id}-contact`;return <g>
  <defs><radialGradient id={g}><stop offset="0" stopColor={p.contact} stopOpacity={p.contactOpacity*Math.min(1,Math.max(0,opacityScale))}/><stop offset="1" stopColor={p.contact} stopOpacity="0"/></radialGradient></defs>
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${g})`}/>
 </g>;
};
/** Screen-space blink matte. Animate closure from blinkAt; don't flash or cover required reading hold. */
export const Eyelid:React.FC<{width:number;height:number;closure:number;color:string}>=({width,height,closure,color})=>{
 const c=Math.max(0,Math.min(1,closure));if(c===0)return null;if(c===1)return <rect width={width} height={height} fill={color}/>;
 const h=height*.5*c,bulge=height*.12*Math.sin(Math.PI*c);return <g fill={color}><path d={`M0 0H${width}V${h}Q${width/2} ${h+bulge} 0 ${h}Z`}/><path d={`M0 ${height}H${width}V${height-h}Q${width/2} ${height-h-bulge} 0 ${height-h}Z`}/></g>;
};
