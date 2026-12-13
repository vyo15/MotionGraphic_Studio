import React from 'react';
import {useCurrentFrame} from 'remotion';
import {worldLight,materialTones} from './shading.mjs';
import {ReceiverLight,ReceiverShadow} from './Environment';
import {MaterialField,RecessShade} from './MaterialField';
import {OrganicCharacterHead} from './OrganicCharacterHead';
import {smooth} from './geometry.mjs';
/** Source-only study: sample support, lift, hold, return. Not a production scene/registered composition. */
export const LightingStudyArt:React.FC<{frame:number;id:string}>=({frame,id})=>{
 const world=worldLight({direction:{x:.8,y:.6}}),height=60*smooth((frame-15)/30)*(1-smooth((frame-75)/30)),desk='M0 295H540V720H0Z',box='M285 425H430L465 466H258Z',front='M258 466H465V526Q465 533 457 533H266Q258 533 258 526Z';
 const field=(name:string)=>`${id}-${name}`;
 const cup='M195 272H242L238 316Q219 328 199 316Z';
 return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 720" width="540" height="720">
 <MaterialField id={field('wall')} base="#bcb39e" material="paper" world={world} bounds={{x:0,y:0,w:540,h:295}}/><rect width="540" height="295" fill={`url(#${field('wall')})`}/>
 <rect x="24" y="16" width="248" height="132" rx="4" fill="#99ada6" stroke="#e3d7bd" strokeWidth="11"/><path d="M148 16V148" stroke="#e3d7bd" strokeWidth="8"/>
 <ReceiverLight id={field('wall-sun')} receiverPath="M0 0H540V295H0Z" cx={160} cy={170} rx={310} ry={220} world={world}/>
 <MaterialField id={field('wood')} base="#c4a17b" material="wood" world={world} bounds={{x:0,y:295,w:540,h:425}}/><path d={desk} fill={`url(#${field('wood')})`}/><ReceiverLight id={field('desk-sun')} receiverPath={desk} cx={135} cy={350} rx={325} ry={220} world={world}/>
 {[330,370,420,480,550,635].map(y=><path key={y} d={`M0 ${y}H540`} stroke="#e8cba2" strokeOpacity=".35"/>)}
 <ReceiverShadow id={field('frame-shadow')} footprint="M35 294H147V305H35Z" receiverPath={desk} x={91} y={300} rx={65} ry={10} height={0} referenceDistance={60} world={world}/>
 <rect x="35" y="158" width="112" height="145" rx="8" fill="#a08062"/><rect x="42" y="165" width="98" height="131" rx="4" fill="#e7dac2"/><g transform="translate(91 221) scale(.65)"><path d="M-64 112V75Q-48 51 0 52Q48 51 64 75V112Z" fill="#698981"/><OrganicCharacterHead id={field('portrait')} view="front" expression="relief" skin="#d6a689" hair="#514238" world={world}/></g>
 <ReceiverShadow id={field('books-shadow')} footprint="M172 320H265V341H172Z" receiverPath={desk} x={218} y={334} rx={55} ry={10} height={0} referenceDistance={60} world={world}/><rect x="171" y="321" width="97" height="16" rx="2" fill="#6d857c"/><rect x="175" y="324" width="89" height="9" fill="#e3d6bc"/>
 <MaterialField id={field('cup')} base="#d9ccb4" material="ceramic" world={world} bounds={{x:190,y:265,w:60,h:60}} form="radial"/><path d="M241 280Q265 271 263 295Q260 310 239 305" fill="none" stroke="#c1af96" strokeWidth="9"/><path d={cup} fill={`url(#${field('cup')})`}/><ellipse cx="218.5" cy="272" rx="24" ry="7" fill="#eee1c9"/><ellipse cx="218.5" cy="272" rx="19" ry="4.5" fill="#8b7965"/>
 <ReceiverShadow id={field('printer-shadow')} footprint="M330 314H498V349H330Z" receiverPath={desk} x={414} y={340} rx={88} ry={12} height={0} referenceDistance={60} world={world}/><MaterialField id={field('printer')} base="#557782" material="plastic" world={world} bounds={{x:325,y:248,w:177,h:100}}/><path d="M346 245H478Q488 245 493 258L504 279V332Q504 346 490 346H337Q323 346 323 332V279L333 258Q337 245 346 245Z" fill={`url(#${field('printer')})`}/><rect x="341" y="285" width="145" height="12" rx="4" fill="#354f58"/><rect x="376" y="292" width="76" height="9" rx="1" fill="#e7dfcf"/>
 <ReceiverShadow id={field('box-shadow')} footprint="M258 500H465V533H258Z" receiverPath={desk} x={361} y={528} rx={105} ry={18} height={height} referenceDistance={60} world={world}/>
 <g transform={`translate(0 ${-height})`}><MaterialField id={field('cardboard')} base="#d7b484" material="cardboard" world={world} bounds={{x:258,y:425,w:207,h:108}}/><path d={box} fill="#e6c99c"/><path d={front} fill={`url(#${field('cardboard')})`}/><path d="M349 425H371L393 466H370Z" fill="#efd6ad"/><path d="M370 466H393V533H370Z" fill="#d9bb8e"/><RecessShade id={field('fold')} silhouette={front} recess="M258 466H465V470H258Z" color={materialTones('#d7b484','cardboard',world).occlusion} blur={2}/></g>
 </svg>;
};
export const LightingStudy:React.FC<{id:string;sceneOffset?:number}>=({id,sceneOffset=0})=><LightingStudyArt id={id} frame={useCurrentFrame()+sceneOffset}/>;
