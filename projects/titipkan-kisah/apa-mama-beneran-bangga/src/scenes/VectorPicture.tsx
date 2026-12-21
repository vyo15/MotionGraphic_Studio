import React from 'react';
import {raw_scene} from './v32/sceneA.mjs';
import {world} from './v32/sceneB.mjs';
import {run_weight} from './v32/worldA.mjs';
import {grade,gradeDefs} from './v32/grade.mjs';
import {materialCloth} from './v32/material-cloth.mjs';
import {filmicEnvironment} from './v32/filmic-environment.mjs';
import {ramp} from '../animations/timing';
// Authored vector geometry -> actual native SVG elements. No HTML injection, no raster frames.
const attrMap:Record<string,string>={'class':'className','tabindex':'tabIndex','viewBox':'viewBox','preserveAspectRatio':'preserveAspectRatio','gradientUnits':'gradientUnits','gradientTransform':'gradientTransform','clipPathUnits':'clipPathUnits','maskUnits':'maskUnits','filterUnits':'filterUnits','stdDeviation':'stdDeviation','xlink:href':'href','xml:space':'xmlSpace'};
export function svgNodes(markup:string,prefix:string):React.ReactNode[]{
 const doc=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">'+markup+'</svg>','image/svg+xml');
 if(doc.querySelector('parsererror'))throw Error('Invalid authored vector XML: '+doc.querySelector('parsererror')?.textContent);
 const node=(n:Node,key:string):React.ReactNode=>{
  if(n.nodeType===3)return n.textContent;if(n.nodeType!==1)return null;
  const el=n as Element;const props:Record<string,unknown>={key};
  for(const a of Array.from(el.attributes)){if(a.name.startsWith('xmlns'))continue;const name=a.name.startsWith('data-')||a.name.startsWith('aria-')?a.name:attrMap[a.name]??a.name.replace(/-([a-z])/g,(_,c:string)=>c.toUpperCase());let v=a.value.replace(/url\(#([^)]*)\)/g,(_,id:string)=>`url(#${prefix}${id})`);if(a.name==='id')v=prefix+v;if((name==='href')&&v.startsWith('#'))v='#'+prefix+v.slice(1);if(name==='style'){const styles:Record<string,string>={};for(const field of v.split(';')){const i=field.indexOf(':');if(i>0)styles[field.slice(0,i).trim().replace(/-([a-z])/g,(_,c:string)=>c.toUpperCase())]=field.slice(i+1).trim();}props.style=styles;}else props[name]=v;}
  const children=Array.from(el.childNodes).map((c,i)=>node(c,`${key}-${i}`));if(el.localName==='g'&&el.getAttribute('data-qa-semantic')==='S04 - HP transfer')return <g key={key} data-qa-track="S04 - HP transfer">{children}</g>;return React.createElement(el.localName,props,...children);
 };return Array.from(doc.documentElement.childNodes).map((n,i)=>node(n,`${prefix}${i}`));
}
const authored=(frame:number,time:number,prefix:string,era?:boolean|null)=>{const a=frame<1350;const raw=a?raw_scene(frame/30,era):world((frame-1350)/30,frame-1350);const scene=a?(frame>=780?'family':'memory'):'present';return svgNodes(filmicEnvironment('<defs>'+gradeDefs(a?0:1,time)+'</defs>'+materialCloth(grade(raw,time),scene),time,scene),prefix);};
export const VectorPicture:React.FC<{frame:number}> = ({frame})=>{
 const f=Math.min(frame,2189),t=f/30,closing=frame>=2100,ct=(frame-2100)/30;
 let transition:{u:number;k:number;before:number;after:number;era:boolean}|null=null;
 if(f<1350)for(const [center,span] of [[5,.48],[11,.48],[16.85,.44]])if(Math.abs(t-center)<span/2){const u=ramp(t,center-span/2,center+span/2);transition={u,k:Math.sin(Math.PI*u),before:center===16.85?f:Math.min(f,Math.round(center*30)-1),after:center===16.85?f:Math.max(f,Math.round(center*30)),era:center===16.85};break;}
 const run=t>=11&&t<26?run_weight(t-11):0;
 const p=closing?ramp(ct,2.65,3.35):0;
 const blur=transition?transition.k*4.5:0;
 return <svg width="1080" height="1920" viewBox="0 0 540 960" style={{position:'absolute',inset:0,overflow:'hidden',fontFamily:'MG Inter, Inter, Arial, sans-serif'}}>
 <defs>
  <filter id="v32-memory" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={blur}/></filter>
  <filter id="v32-endblur" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={7}/></filter>
  <radialGradient id="v32-runmask" gradientUnits="userSpaceOnUse" cx="270" cy="365" r="310" gradientTransform="translate(0 365) scale(1 1.741935) translate(0 -365)"><stop offset=".28" stopColor="black"/><stop offset=".96" stopColor={`rgb(${Math.round(105*run)},${Math.round(105*run)},${Math.round(105*run)})`}/></radialGradient>
  <mask id="v32-motion-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="540" height="960"><rect width="540" height="960" fill="url(#v32-runmask)"/><rect x="0" y="455" width="305" height="505" fill="black" opacity=".7"/></mask>
 </defs>
 <g id="v32-complete-picture">
  <g id="v32-authored-world" filter={transition?'url(#v32-memory)':undefined}>
   {transition?<><g>{authored(transition.before,t,'a-',transition.era?false:null)}</g><g opacity={transition.u}>{authored(transition.after,t,'b-',transition.era?true:null)}</g></>:authored(f,t,'a-')}
  </g>
  {transition?<rect width="540" height="960" fill="#f3dec0" opacity={.055*transition.k}/>:null}
  {run>.001?<g mask="url(#v32-motion-mask)">{[.008,.017,.026].map((k,i)=>{const z=1+k*run;return <use key={i} href="#v32-authored-world" transform={`translate(270 365) scale(${z}) translate(-270 -365)`} opacity={[1,.5,.33][i]}/>;})}</g>:null}
 </g>
 {p>0?<><use href="#v32-complete-picture" filter="url(#v32-endblur)" opacity={p}/><rect width="540" height="960" fill="#23271f" opacity={.5*p}/></>:null}
 </svg>;
};
