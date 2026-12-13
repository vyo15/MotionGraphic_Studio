import React from 'react';
import {projectAnchor,type Point3,type Camera3} from './geometry.mjs';
import {softPalette,receiverShadow,type WorldLight,type Lighting} from './shading.mjs';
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

/** Receiver-local shadow field. Place before object, inside the receiver's actual transform.
 * footprint is authored at ground position; optional receiverPath clips at table/floor boundary.
 * Cast is a silhouette approximation, not a projected 3D mesh. */
export const ReceiverShadow:React.FC<{id:string;footprint:string;receiverPath?:string;x:number;y:number;rx:number;ry:number;height:number;referenceDistance:number;world:WorldLight;minBlur?:number;maxBlur?:number;reach?:number}>=({id,footprint,receiverPath,x,y,rx,ry,height,referenceDistance,world,minBlur,maxBlur,reach})=>{
 const s=receiverShadow({height,referenceDistance,world,minBlur,maxBlur,reach}),g=`${id}-ground`,f=`${id}-penumbra`,c=`${id}-receiver`;
 return <g pointerEvents="none"><defs><radialGradient id={g}><stop stopColor={s.color} stopOpacity={s.contactOpacity}/><stop offset=".48" stopColor={s.color} stopOpacity={s.contactOpacity*.65}/><stop offset="1" stopColor={s.color} stopOpacity="0"/></radialGradient><filter id={f} x="-150%" y="-150%" width="400%" height="400%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={s.blur}/></filter>{receiverPath&&<clipPath id={c}><path d={receiverPath}/></clipPath>}</defs><g clipPath={receiverPath?`url(#${c})`:undefined}><path d={footprint} transform={`translate(${s.dx} ${s.dy})`} fill={s.color} opacity={s.castOpacity} filter={`url(#${f})`}/><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${g})`}/></g></g>;
};
/** Single clipped soft illumination on a receiver, not a global screen overlay. */
export const ReceiverLight:React.FC<{id:string;receiverPath:string;cx:number;cy:number;rx:number;ry:number;world:WorldLight;opacity?:number}>=({id,receiverPath,cx,cy,rx,ry,world,opacity=.22})=>{
 const g=`${id}-light`,c=`${id}-light-clip`;return <g pointerEvents="none"><defs><radialGradient id={g}><stop stopColor={world.key} stopOpacity={Math.max(0,Math.min(.45,opacity))*world.strength}/><stop offset="1" stopColor={world.key} stopOpacity="0"/></radialGradient><clipPath id={c}><path d={receiverPath}/></clipPath></defs><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${g})`} clipPath={`url(#${c})`}/></g>;
};
