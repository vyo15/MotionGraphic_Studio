import React from 'react';
import {materialTones,chromaticMaterialTones,chromaticMaterialStops,localLightDirection,type WorldLight,type Material} from './shading.mjs';
/** Shared gradient definition for opaque authored geometry. Use identical local bounds for adjacent surfaces
 * only where a continuous material actually spans them. Not a normal-map or BRDF solver. */
export const MaterialField:React.FC<{id:string;base:string;material:Material;world:WorldLight;angle?:number;mirror?:boolean;bounds:{x:number;y:number;w:number;h:number};form?:'linear'|'radial';family?:'chromatic'|'legacy';saturation?:number}>=({id,base,material,world,angle=0,mirror=false,bounds:b,form='linear',family='chromatic',saturation=1})=>{
 if(![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.w<=0||b.h<=0)throw Error("Invalid material field bounds");
 const d=localLightDirection(world.direction,angle,mirror),cx=b.x+b.w/2,cy=b.y+b.h/2;
 const legacy=family==='legacy'?materialTones(base,material,world):null;const colors=legacy?[{offset:0,color:legacy.highlight},{offset:.52,color:legacy.base},{offset:1,color:legacy.form}]:chromaticMaterialStops(chromaticMaterialTones(base,material,world,{saturation}));const stops=colors.map(s=><stop key={s.offset} offset={s.offset} stopColor={s.color}/>);
 if(form==='radial')return <defs>{legacy?<radialGradient id={id} cx={.5-d.x*.22} cy={.5-d.y*.22} r=".85">{stops}</radialGradient>:<radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx-d.x*b.w*.22} cy={cy-d.y*b.h*.22} r={Math.max(b.w,b.h)*.85}>{stops}</radialGradient>}</defs>;
 return <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={cx-d.x*b.w/2} y1={cy-d.y*b.h/2} x2={cx+d.x*b.w/2} y2={cy+d.y*b.h/2}>{stops}</linearGradient></defs>;
};
/** Local AO for explicitly authored recess path, clipped to the actual object. */
export const RecessShade:React.FC<{id:string;silhouette:string;recess:string;color:string;blur:number;opacity?:number}>=({id,silhouette,recess,color,blur,opacity=.12})=>{
 const c=`${id}-clip`,f=`${id}-blur`;return <g pointerEvents="none"><defs><clipPath id={c}><path d={silhouette}/></clipPath><filter id={f} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={Math.max(0,blur)}/></filter></defs><g clipPath={`url(#${c})`}><path d={recess} fill={color} opacity={Math.max(0,Math.min(.24,opacity))} filter={`url(#${f})`}/></g></g>;
};
