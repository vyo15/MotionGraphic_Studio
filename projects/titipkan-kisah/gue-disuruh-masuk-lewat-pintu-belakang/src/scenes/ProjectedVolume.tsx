import React from 'react';
import {projectEye,type EyeCamera} from './pov/connected-pov.mjs';

/** R6 soft NPR SVG pilot. Fixed true-world faces, no renderer dependency. */
export type Vec3={x:number;y:number;z:number};
export type VolumeFace={points:Vec3[];color:string;tag?:string;doubleSided?:boolean;unlit?:boolean};
type Point2={x:number;y:number};
type ShadePoint=Point2&{t:number};
type ShadeVertex={p:Vec3;t:number};
type Gradient={from:Point2;to:Point2;light:string;dark:string};
export type ProjectedFace={points:Point2[];depth:number;maxDepth:number;minDepth:number;color:string;gradient?:Gradient;tag?:string;sourceIndex:number;normal:Vec3};
const S=.008,U=.42,V=.907524;
export const volumeWorld=(p:Vec3):Vec3=>({x:-2.19+S*(U*p.x+V*p.z),y:.039+S*p.y,z:1.45+S*(V*p.x-U*p.z)});
const worldNormal=(p:Vec3):Vec3=>({x:U*p.x+V*p.z,y:p.y,z:V*p.x-U*p.z});
const sub=(a:Vec3,b:Vec3):Vec3=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
const length=(a:Vec3)=>Math.hypot(a.x,a.y,a.z);
const normalized=(a:Vec3):Vec3=>{const m=length(a);return m>1e-12?{x:a.x/m,y:a.y/m,z:a.z/m}:{x:0,y:0,z:0};};
const avg=(a:readonly Vec3[]):Vec3=>{let x=0,y=0,z=0;for(const v of a){x+=v.x;y+=v.y;z+=v.z;}return {x:x/a.length,y:y/a.length,z:z/a.length};};
const lerp3=(a:Vec3,b:Vec3,t:number):Vec3=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const lerpS=(a:ShadePoint,b:ShadePoint,t:number):ShadePoint=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,t:a.t+(b.t-a.t)*t});
const lerpV=(a:ShadeVertex,b:ShadeVertex,t:number):ShadeVertex=>({p:lerp3(a.p,b.p,t),t:a.t+(b.t-a.t)*t});
const finite3=(p:Vec3)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
function normalOf(a:readonly Vec3[]):Vec3{
 let x=0,y=0,z=0;
 for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length];x+=(p.y-q.y)*(p.z+q.z);y+=(p.z-q.z)*(p.x+q.x);z+=(p.x-q.x)*(p.y+q.y);}
 return normalized({x,y,z});
}
const KEY=normalized({x:.15,y:.9,z:-.36}),FILL=normalized({x:.65,y:.16,z:.45});
const shade=(n:Vec3)=>clamp(.82*(.5+.5*dot(n,KEY))+.18*Math.max(0,dot(n,FILL)));
function materialColor(hex:string,t:number):string{
 const s=hex.replace(/^#/,'');let rgb:number[];
 if(/^[0-9a-f]{6}$/i.test(s))rgb=[0,2,4].map(i=>parseInt(s.slice(i,i+2),16));
 else if(/^[0-9a-f]{3}$/i.test(s))rgb=[...s].map(c=>parseInt(c+c,16));
 else return hex;
 const a=.76+.27*clamp(t),lift=.065*clamp(t);
 return '#'+rgb.map((v,i)=>Math.round(clamp(v*a+lift*([248,238,214][i]-v*a),0,255)).toString(16).padStart(2,'0')).join('');
}
type Prepared={normal:Vec3;world:Vec3[];front:number[];back:number[]};
const preparedCache=new WeakMap<readonly VolumeFace[],Prepared[]>();
/** Weld normal samples only on a shared component tag and the same vertex.
 * Rounding 0.0001 local units handles floating closure of parametric rings.
 * A 53deg crease boundary prevents rounded caps/edges from becoming gel. */
function prepare(faces:readonly VolumeFace[]):Prepared[]{
 const old=preparedCache.get(faces);if(old)return old;
 const normals=faces.map(f=>f.points.length>=3&&f.points.every(finite3)?normalOf(f.points):{x:0,y:0,z:0});
 const key=(p:Vec3,tag:string)=>tag+'|'+[p.x,p.y,p.z].map(x=>Math.round(x*10000)).join(',');
 const smoothTag=(f:VolumeFace,i:number)=>f.tag?.startsWith('helmet-')&&f.tag!=='helmet-grab-mark'?'helmet-shared-skin':f.tag??'#'+i;
 const adjacency=new Map<string,number[]>();
 for(let i=0;i<faces.length;i++){
  const f=faces[i],tag=smoothTag(f,i);
  if(length(normals[i])<.5)continue;
  for(const p of f.points){const k=key(p,tag);const a=adjacency.get(k);if(a){if(!a.includes(i))a.push(i);}else adjacency.set(k,[i]);}
 }
 const data=faces.map((f,i)=>{
  const n=normals[i],tag=smoothTag(f,i),normal=normalized(worldNormal(n));
  const ns=f.points.map(p=>{
   const a=adjacency.get(key(p,tag))??[i];let x=0,y=0,z=0;
   for(const j of a){const q=normals[j];if(dot(n,q)<.60)continue;x+=q.x;y+=q.y;z+=q.z;}
   return normalized(worldNormal(length({x,y,z})>1e-9?normalized({x,y,z}):n));
  });
  return {normal,world:f.points.map(volumeWorld),front:ns.map(shade),back:ns.map(n=>shade({x:-n.x,y:-n.y,z:-n.z}))};
 });
 preparedCache.set(faces,data);return data;
}
function cameraDepth(p:Vec3,c:EyeCamera):number{const d=sub(p,c.eye),zz=Math.sin(c.yaw)*d.x+Math.cos(c.yaw)*d.z;return Math.sin(c.pitch)*d.y+Math.cos(c.pitch)*zz;}
function clip<T>(poly:readonly T[],val:(p:T)=>number,lerp:(a:T,b:T,t:number)=>T):T[]{
 if(!poly.length)return [];const out:T[]=[];let a=poly[poly.length-1],ad=val(a);
 for(const b of poly){const bd=val(b),ai=ad>=0,bi=bd>=0;if(ai!==bi)out.push(lerp(a,b,clamp(ad/(ad-bd))));if(bi)out.push(b);a=b;ad=bd;}return out;
}
const faceArea=(a:readonly Point2[])=>Math.abs(a.reduce((v,p,i)=>{const q=a[(i+1)%a.length];return v+p.x*q.y-q.x*p.y;},0))*.5;
/** Least-squares affine light field on projected vertices. Shared vertex
 * intensities mean adjacent polygons agree at their joint, unlike flat face
 * averages. SVG uses same gradient on stroke and fill to cover AA hairlines. */
function gradientFor(p:ShadePoint[],hex:string):{color:string;gradient?:Gradient}{
 const N=p.length,m=p.reduce((s,v)=>({x:s.x+v.x/N,y:s.y+v.y/N,t:s.t+v.t/N}),{x:0,y:0,t:0});
 const color=materialColor(hex,m.t),r=Math.max(...p.map(v=>v.t))-Math.min(...p.map(v=>v.t));
 if(r<.014)return {color};
 let xx=0,yy=0,xy=0,xt=0,yt=0;
 for(const v of p){const x=v.x-m.x,y=v.y-m.y,t=v.t-m.t;xx+=x*x;yy+=y*y;xy+=x*y;xt+=x*t;yt+=y*t;}
 const D=xx*yy-xy*xy;let bx=0,by=0;
 if(D>1e-8){bx=(yy*xt-xy*yt)/D;by=(xx*yt-xy*xt)/D;}
 else{const a=p.reduce((a,b)=>a.t<b.t?a:b),b=p.reduce((a,b)=>a.t>b.t?a:b),d=(b.x-a.x)**2+(b.y-a.y)**2;if(d>1e-8){bx=(b.t-a.t)*(b.x-a.x)/d;by=(b.t-a.t)*(b.y-a.y)/d;}}
 const g=Math.hypot(bx,by);if(!Number.isFinite(g)||g<1e-6)return {color};
 const ux=bx/g,uy=by/g,ds=p.map(v=>(v.x-m.x)*ux+(v.y-m.y)*uy),lo=Math.min(...ds),hi=Math.max(...ds);
 if(hi-lo<.25)return {color};
 const dark=materialColor(hex,m.t+lo*g),light=materialColor(hex,m.t+hi*g);if(dark===light)return {color};
 return {color,gradient:{from:{x:m.x+lo*ux,y:m.y+lo*uy},to:{x:m.x+hi*ux,y:m.y+hi*uy},dark,light}};
}
export function projectVolume(c:EyeCamera,faces:readonly VolumeFace[],width=540,height=960):ProjectedFace[]{
 const data=prepare(faces),limit=(c.near??.01)+Math.max(.000001,(c.near??.01)*.00001),rows:ProjectedFace[]=[];
 for(let i=0;i<faces.length;i++){
  const f=faces[i],d=data[i];let normal=d.normal;if(length(normal)<.5)continue;
  const facing=dot(normal,sub(c.eye,avg(d.world)));if(!f.doubleSided&&facing<=0)continue;
  const back=f.doubleSided&&facing<0;if(back)normal={x:-normal.x,y:-normal.y,z:-normal.z};
  const clipped=clip(d.world.map((p,j)=>({p,t:(back?d.back:d.front)[j]})),v=>cameraDepth(v.p,c)-limit,lerpV);if(clipped.length<3)continue;
  const projected=clipped.map(v=>({...projectEye(v.p,c),t:v.t}));let screen:ShadePoint[]=projected.map(v=>({x:v.x,y:v.y,t:v.t}));
  screen=clip(screen,p=>p.x+1.5,lerpS);screen=clip(screen,p=>width+1.5-p.x,lerpS);screen=clip(screen,p=>p.y+1.5,lerpS);screen=clip(screen,p=>height+1.5-p.y,lerpS);
  if(screen.length<3||faceArea(screen)<.015)continue;
  const depths=projected.map(p=>p.depth),sh=f.unlit?{color:f.color}:gradientFor(screen,f.color);
  rows.push({points:screen.map(v=>({x:v.x,y:v.y})),depth:depths.reduce((a,b)=>a+b,0)/depths.length,minDepth:Math.min(...depths),maxDepth:Math.max(...depths),tag:f.tag,sourceIndex:i,normal,...sh});
 }
 return rows.sort((a,b)=>b.depth-a.depth||b.maxDepth-a.maxDepth||a.sourceIndex-b.sourceIndex);
}
/** The decals are outward-conforming skins on one convex helmet. Render them
 * just after the nearest shell polygon, avoiding centroid-sort striping;
 * other objects' depth keys stay unchanged. The helmet is not painted last
 * above the entire motor; nearer handlebars still composite in front.
 * General intersecting meshes still require a real z-buffer. */
export function volumePaintOrder(rows:readonly ProjectedFace[]):ProjectedFace[]{
 const shell=rows.filter(r=>r.tag?.startsWith('helmet-')&&r.tag!=='helmet-grab-mark');if(!shell.length)return [...rows];
 const front=Math.min(...shell.map(r=>r.depth));
 const rank=(tag?:string)=>tag==='helmet-grab-mark'?1:0;
 const d=(r:ProjectedFace)=>rank(r.tag)>0?front-rank(r.tag)*.00001:r.depth;
 return [...rows].sort((a,b)=>d(b)-d(a)||b.depth-a.depth||a.sourceIndex-b.sourceIndex);
}
export const ProjectedVolume:React.FC<{c:EyeCamera;faces:VolumeFace[]}>=({c,faces})=>{
 const prefix='r6s-'+React.useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const rows=volumePaintOrder(projectVolume(c,faces));const fmt=(v:number)=>v.toFixed(3);
 return <g data-prop="parked-matic-helmet-r6-volume" data-visible-faces={rows.length} data-shading="smooth-vertex-npr">
  <defs>{rows.filter(f=>f.gradient).map(f=>{const q=f.gradient!;return <linearGradient key={f.sourceIndex} id={prefix+'-'+f.sourceIndex} gradientUnits="userSpaceOnUse" x1={fmt(q.from.x)} y1={fmt(q.from.y)} x2={fmt(q.to.x)} y2={fmt(q.to.y)}><stop stopColor={q.dark}/><stop offset="1" stopColor={q.light}/></linearGradient>})}</defs>
  {rows.map(f=>{const fill=f.gradient?'url(#'+prefix+'-'+f.sourceIndex+')':f.color;return <polygon key={f.sourceIndex} points={f.points.map(v=>fmt(v.x)+','+fmt(v.y)).join(' ')} fill={fill} stroke={fill} strokeWidth={f.tag==="helmet-grab-mark"?.3:.65} strokeLinejoin="round" paintOrder="stroke fill"/>})}
 </g>;
};

