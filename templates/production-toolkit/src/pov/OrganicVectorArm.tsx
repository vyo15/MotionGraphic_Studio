import React from 'react';
import {limbPath,type Limb} from './geometry.mjs';
import {localLightDirection,type WorldLight} from './shading.mjs';
import {MaterialField} from './MaterialField';
import {VectorHand} from './HumanVector';
/** Optional continuous sleeve over existing solved limb; same wrist and hand anchor.
 * Caller owns occlusion, reachability, body attachment and authored grip pose. */
export const OrganicVectorArm:React.FC<{id:string;limb:Limb;radii:[number,number,number];sleeve:string;skin:string;handAngle:number;handScale:number;world:WorldLight;mirror?:boolean;flex?:number;outline?:string;pose?:React.ComponentProps<typeof VectorHand>['pose'];handOptions?:React.ComponentProps<typeof VectorHand>['handOptions']}>=({id,limb,radii,sleeve,skin,handAngle,handScale,world,mirror=false,flex,outline,pose,handOptions})=>{
 const pts=[limb.root,limb.joint,limb.end],r=Math.max(...radii),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),x=Math.min(...xs)-r,y=Math.min(...ys)-r;
 const d=localLightDirection(world.direction,handAngle,mirror),axis={x1:-d.x*80,y1:-55-d.y*80,x2:d.x*80,y2:-55+d.y*80},g=`${id}-sleeve`;
 return <g><MaterialField id={g} base={sleeve} material="fabric" world={world} bounds={{x,y,w:Math.max(...xs)+r-x,h:Math.max(...ys)+r-y}}/><path d={limbPath(limb.root,limb.joint,limb.end,radii)} fill={`url(#${g})`}/><VectorHand id={`${id}-hand`} wrist={limb.end} angle={handAngle} scale={handScale} mirror={mirror} flex={flex} outline={outline} pose={pose} handOptions={handOptions} skin={skin} lighting={{light:world.key,shadow:world.shade,strength:world.strength*.45}} axis={axis}/></g>;
};
