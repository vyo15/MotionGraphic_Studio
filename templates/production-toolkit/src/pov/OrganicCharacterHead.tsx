import React from 'react';
import {headContours,type HeadView,type Expression} from './CharacterHead';
import {materialTones,type WorldLight} from './shading.mjs';
import {MaterialField,RecessShade} from './MaterialField';
/** Organic look variant: existing view/identity seed with soft contours, not all-angle morphing. */
export const OrganicCharacterHead:React.FC<{id:string;view:HeadView;expression:Expression;skin:string;hair:string;world:WorldLight;gaze?:number;blink?:number;angle?:number;mirror?:boolean}>=({id,view,expression,skin,hair,world,gaze=0,blink=0,angle=0,mirror=false})=>{
 const v=headContours[view],p=materialTones(skin,'skin',world),[mx,my]=v.mouth,b={x:-65,y:-80,w:130,h:150};
 const face=view==='profile'?'M-49 -23Q-48 -64 -4 -62Q32 -62 42 -29L44 -6Q47 1 57 7Q61 11 47 15L46 34Q38 53 9 58L-33 35Z':view==='threeQuarter'?'M-47 -23Q-45 -62 5 -61Q43 -61 48 -23Q48 -5 55 3Q59 9 48 12Q43 48 13 59Q-24 54 -40 23Z':v.face;
 const eyeH=Math.max(.5,(expression==='concern'?4.5:3.6)*(1-Math.max(0,Math.min(1,blink))));
 const ears=view==='front'?[[-46,9],[46,9]]:view==='down'?[[-46,3],[46,3]]:[v.ear];
 const ear=(x:number,y:number)=>`M${x-7} ${y-10}Q${x-13} ${y-8} ${x-10} ${y+5}Q${x-7} ${y+17} ${x+4} ${y+12}Q${x+10} ${y+5} ${x+7} ${y-7}Q${x+2} ${y-15} ${x-7} ${y-10}Z`;
 return <g><MaterialField id={`${id}-face`} base={skin} material="skin" world={world} bounds={b} form="radial" angle={angle} mirror={mirror}/><MaterialField id={`${id}-hair`} base={hair} material="hair" world={world} bounds={b} angle={angle} mirror={mirror}/><MaterialField id={`${id}-ear`} base={skin} material="skin" world={world} bounds={b} angle={angle} mirror={mirror}/>
 {ears.map(([x,y],i)=><g key={i}><path d={ear(x,y)} fill={`url(#${id}-ear)`}/><RecessShade id={`${id}-ear-${i}`} silhouette={ear(x,y)} recess={`M${x-4} ${y-5}Q${x+5} ${y-9} ${x+3} ${y+5}Q${x} ${y+8} ${x-3} ${y+4}Z`} color={p.occlusion} blur={2.2}/></g>)}
 <path d={face} fill={`url(#${id}-face)`}/><RecessShade id={`${id}-hairline`} silhouette={face} recess={v.hair} color={p.occlusion} blur={4} opacity={.16}/><path d={v.hair} fill={`url(#${id}-hair)`}/>
 {v.eyes.map(([x,y],i)=><g key={i}><path d={`M${x-7} ${y-10}Q${x} ${y-(expression==='concern'?15:12)} ${x+7} ${y-10}`} fill="none" stroke={hair} strokeOpacity=".64" strokeWidth="1.45" strokeLinecap="round"/><ellipse cx={x} cy={y} rx="5.4" ry={eyeH} fill="#f5e8db"/><ellipse cx={x+Math.max(-2.5,Math.min(2.5,gaze))} cy={y} rx="2.4" ry={Math.min(2.8,eyeH)} fill={hair}/></g>)}
 {/* No drawn nose or circular nose shadow; expression remains understated. */}
 <path d={`M${mx-7} ${my}Q${mx} ${my+(expression==='relief'?5:expression==='concern'?-3:1.5)} ${mx+7} ${my}`} fill="none" stroke="#94695c" strokeWidth="1.6" strokeLinecap="round"/></g>;
};
