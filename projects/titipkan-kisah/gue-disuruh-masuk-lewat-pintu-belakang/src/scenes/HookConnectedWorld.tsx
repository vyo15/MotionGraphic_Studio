import React from 'react';
import {Interactive} from 'remotion';
import {gaitPose} from './pov/hook-gait';
import {projectEye,screenHomography,screenMatrix3d} from './pov/connected-pov.mjs';
type P={x:number;y:number;z:number};
type Eye={eye:P;yaw:number;pitch:number;cx:number;cy:number;focal:number;near:number};
const V=(x:number,y:number,z:number):P=>({x,y,z});
const smooth=(f:number,a:number,b:number)=>{const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)};
const L=-1.25,R=1.25,Z=6.15,H=2.9;
const cam=(f:number):Eye=>gaitPose(f);
const d=(p:P,c:Eye)=>{const x=p.x-c.eye.x,y=p.y-c.eye.y,z=p.z-c.eye.z;return Math.sin(c.pitch)*y+Math.cos(c.pitch)*(Math.sin(c.yaw)*x+Math.cos(c.yaw)*z)};
const clip=(ps:P[],c:Eye)=>{const r:P[]=[];const n=c.near+.001;for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length],da=d(a,c),db=d(b,c),inside=da>n,next=db>n;if(inside)r.push(a);if(inside!==next){const t=(n-da)/(db-da);r.push(V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t));}}return r};
const poly=(ps:P[],c:Eye)=>{const q=clip(ps,c);if(q.length<3)return '';return q.map(p=>{const a=projectEye(p,c);return a.x.toFixed(2)+','+a.y.toFixed(2)}).join(' ')};
const side=(x:number,z0:number,z1:number,y0:number,y1:number)=>[V(x,y1,z0),V(x,y1,z1),V(x,y0,z1),V(x,y0,z0)];
const back=(z:number,x0:number,x1:number,y0:number,y1:number)=>[V(x0,y1,z),V(x1,y1,z),V(x1,y0,z),V(x0,y0,z)];
const ground=(x0:number,x1:number,z0:number,z1:number,y=0)=>[V(x0,y,z0),V(x1,y,z0),V(x1,y,z1),V(x0,y,z1)];
const Face:React.FC<{p:P[];c:Eye;fill:string;opacity?:number;stroke?:string;sw?:number}>=({p,c,fill,opacity=1,stroke,sw})=>{const points=poly(p,c);return points?<polygon points={points} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/>:null};
const Line:React.FC<{a:P;b:P;c:Eye;color:string;width?:number;opacity?:number}>=({a,b,c,color,width=.004,opacity=1})=>{
 const n=c.near+.001,da=d(a,c),db=d(b,c);if(da<=n&&db<=n)return null;let aa=a,bb=b;if(da<=n||db<=n){const t=(n-da)/(db-da),q=V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);if(da<=n)aa=q;else bb=q;}
 const p=projectEye(aa,c),q=projectEye(bb,c),w=Math.max(.4,Math.min(10,width*c.focal/Math.max(.18,(p.depth+q.depth)/2)));return <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={color} strokeWidth={w} opacity={opacity} strokeLinecap="round"/>
};
function ring(x:number,y:number,z:number,r:number,n=14){return Array.from({length:n},(_,i)=>V(x+Math.cos(i*2*Math.PI/n)*r,y,z+Math.sin(i*2*Math.PI/n)*r))}
const Bucket:React.FC<{c:Eye;x:number;z:number}>=({c,x,z})=>{const top=ring(x,.36,z,.19),bot=ring(x,.015,z,.145),faces=top.map((p,i)=>({p:[p,top[(i+1)%top.length],bot[(i+1)%top.length],bot[i]],i})).sort((a,b)=>b.p.reduce((n,v)=>n+d(v,c),0)-a.p.reduce((n,v)=>n+d(v,c),0));return <g>
 <g filter="url(#cwMirrorContactAO)"><Face p={ring(x,.003,z,.245)} c={c} fill="#2c4740" opacity={.29}/></g><Face p={ring(x,.004,z,.16)} c={c} fill="#344b40" opacity={.23}/>
 {faces.map(({p,i})=><Face key={i} p={p} c={c} fill={['#667c71','#6e8477','#829286','#91a091','#87998a','#758c80','#5b776a'][i%7]}/>)}
 <Face p={top} c={c} fill="#a3afa2"/><Face p={ring(x,.361,z,.159)} c={c} fill="#4c6259"/>
 <Face p={ring(x,.342,z,.12)} c={c} fill="#718d84" opacity={.52}/>
 </g>};
/** One living plant in physical world. Mirror uses reflected vertices of this same model.
 * Pot is truncated ceramic cylinder, grounded and filled, not billboard. Leaf shapes use
 * world-space control points, so direct and reflected viewpoints share identical geometry. */
const SERVICE_PLANT={x:.92,z:4.22} as const;
const Plant:React.FC<{c:Eye;x:number;z:number;mirrorX?:number}>=({c,x,z,mirrorX})=>{
 const map=(p:P):P=>mirrorX===undefined?p:V(2*mirrorX-p.x,p.y,p.z);
 const r=(y:number,rad:number,n=24)=>ring(x,y,z,rad,n).map(map);
 const top=r(.42,.22),bottom=r(.014,.153),soil=r(.415,.181);
 const color=(i:number)=>{const angle=(i+.5)*2*Math.PI/top.length,k=.5+.5*Math.cos(angle-2.25);return 'rgb('+[Math.round(106+51*k),Math.round(81+43*k),Math.round(59+39*k)].join(',')+')'};
 const faces=top.map((pt,i)=>({p:[pt,top[(i+1)%top.length],bottom[(i+1)%top.length],bottom[i]],i})).sort((a,b)=>b.p.reduce((n,v)=>n+d(v,c),0)-a.p.reduce((n,v)=>n+d(v,c),0));
 const foliage=[
  {dx:-.17,dz:-.16,h:.97,w:.095,tone:'#789765'},{dx:.04,dz:.27,h:1.11,w:.108,tone:'#83a06b'},
  {dx:.18,dz:-.13,h:.91,w:.106,tone:'#5f8258'},{dx:-.20,dz:.07,h:.83,w:.096,tone:'#709362'},
  {dx:.15,dz:.20,h:.83,w:.085,tone:'#6c8a5a'},{dx:-.08,dz:-.26,h:.78,w:.093,tone:'#90a777'},
  {dx:.03,dz:-.09,h:1.14,w:.074,tone:'#668754'}];
 const leafs=foliage.map((t,i)=>{
  const base=V(x+t.dx*.26,.49+(i%3)*.045,z+t.dz*.26),tip=V(x+t.dx,t.h,z+t.dz);
  const m=V((base.x+tip.x)/2,(base.y+tip.y)/2,(base.z+tip.z)/2);
  const len=Math.hypot(t.dx,t.dz)||1,rx=-t.dz/len*t.w,rz=t.dx/len*t.w;
  const left=V(m.x+rx,m.y+.05,m.z+rz),right=V(m.x-rx,m.y-.023,m.z-rz);
  const pts=[base,left,tip,right].map(map);return{base:map(base),tip:map(tip),pts,tone:t.tone,i};
 }).sort((a,b)=>d(b.tip,c)-d(a.tip,c));
 return <g data-part={mirrorX===undefined?'service-plant':'service-plant-reflection'}>
  <g filter="url(#cwMirrorContactAO)"><Face p={r(.003,.255)} c={c} fill="#314a3e" opacity={.31}/></g>
  <Face p={r(.004,.182)} c={c} fill="#3f5345" opacity={.32}/>
  {faces.map(({p,i})=><Face key={i} p={p} c={c} fill={color(i)}/>)}
  <Face p={r(.423,.226)} c={c} fill="#bca078"/>
  <Face p={soil} c={c} fill="#504d3a"/>
  <Face p={r(.416,.148)} c={c} fill="#655949" opacity={.70}/>
  <Line a={map(V(x,.42,z))} b={map(V(x,.91,z+.025))} c={c} color="#687b4e" width={.015} opacity={.9}/>
  {leafs.map(({base,tip,pts,tone,i})=>{
   if(pts.some(p=>d(p,c)<c.near+.02))return null;
   const [b,l,t,r]=pts.map(p=>projectEye(p,c));const shape='M'+b.x+' '+b.y+' Q'+l.x+' '+l.y+' '+t.x+' '+t.y+' Q'+r.x+' '+r.y+' '+b.x+' '+b.y+'Z';
   return <g key={i}><Line a={map(V(x,.42,z))} b={base} c={c} color="#6b8050" width={.010} opacity={.83}/><path d={shape} fill={tone}/><path d={'M'+b.x+' '+b.y+' Q'+((b.x+t.x)/2)+' '+((b.y+t.y)/2+1)+' '+t.x+' '+t.y} fill="none" stroke="#b5c193" strokeWidth=".7" opacity=".37" strokeLinecap="round"/></g>;
  })}
 </g>
};
/** Connected world. All walls, door, window, objects and avatar's virtual mirror plane derive from one eye pose. */
type FrontEye=Omit<Eye,"near">&{near?:number};
const ServiceCorridorVisual:React.FC<{f:number;reflection:React.ReactNode;routeFrame?:number;frontCamera?:FrontEye;doorCapture?:(door:React.ReactNode,rf:number)=>React.ReactNode}>=({f,reflection,routeFrame,frontCamera,doorCapture})=>{
 const frontView=frontCamera!==undefined,route=routeFrame!==undefined||frontView,rf=routeFrame??0,start=frontView?0:-.6,groundStart=frontView?0:-.4,travel=smooth(rf,5,94),walking=route?Math.sin(rf*Math.PI/8)*.009*(1-smooth(rf,74,94)):0;
 const c:Eye=frontCamera?{...frontCamera,near:frontCamera.near??.075,eye:V(frontCamera.eye.x-2.5,frontCamera.eye.y-.031,frontCamera.eye.z-3.5)}:route?{eye:V(.07-.13*travel,1.64+walking,.68+2.63*travel),yaw:.105*(1-travel)+.083*travel,pitch:-.12+.085*smooth(rf,0,45)-.025*travel,cx:270,cy:444,focal:475,near:.075}:cam(f),pose=gaitPose(f),wx=L+.022,wz0=2.95,wz1=3.55,wy0=1.21,wy1=1.82,glass=side(wx,wz0,wz1,wy0,wy1),glassPoly=poly(glass,c);
 // Specular veil is local to the physical mirror; phase follows turn and settles before the reaction hold.
 const glare=route?0:smooth(f,57,66)*(1-smooth(f,75,90));
 const door=back(Z-.003,.05,1.08,.015,2.18),doorPoly=poly(door,c);
 // A planar mirror: the virtual figure is the reflected eye/body position across the physical glass plane.
 const right={x:Math.cos(pose.bodyYaw),z:-Math.sin(pose.bodyYaw)};const reflected=(u:number,y:number)=>V(2*wx-(pose.root.x+u*right.x),y,pose.root.z+u*right.z);const virtual=[reflected(-.48,1.93),reflected(.48,1.93),reflected(.48,-.05),reflected(-.48,-.05)];
 let matrix:string|null=null; if(glassPoly&&virtual.every(p=>d(p,c)>c.near+.05)){try{const q=virtual.map(p=>projectEye(p,c));matrix=screenMatrix3d(screenHomography(360,720,q))}catch{matrix=null}}
 return <g>
  <defs>
   <linearGradient id="cwSky" x1="0" y1="0" x2=".75" y2="1"><stop stopColor="#90848a"/><stop offset=".46" stopColor="#ae958f"/><stop offset="1" stopColor="#d8ad89"/></linearGradient><radialGradient id="cwMagribCloud"><stop stopColor="#e2b8a0" stopOpacity=".42"/><stop offset=".70" stopColor="#cba79d" stopOpacity=".22"/><stop offset="1" stopColor="#baa3a1" stopOpacity="0"/></radialGradient>
   <linearGradient id="cwFloor" x1=".4" y1="0" x2=".7" y2="1"><stop stopColor="#97917b"/><stop offset=".43" stopColor="#838773"/><stop offset="1" stopColor="#536b5c"/></linearGradient>
   <linearGradient id="cwOuter" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#829582"/><stop offset=".58" stopColor="#5c7969"/><stop offset="1" stopColor="#426257"/></linearGradient>
   <linearGradient id="cwHouse" x1="0" y1=".15" x2=".8" y2="1"><stop stopColor="#b8ad8b"/><stop offset=".48" stopColor="#959d81"/><stop offset="1" stopColor="#587463"/></linearGradient>
   <linearGradient id="cwBack" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#989d83"/><stop offset="1" stopColor="#667e6c"/></linearGradient>
   <linearGradient id="cwWood" x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#b8a17e"/><stop offset=".43" stopColor="#a38a66"/><stop offset=".77" stopColor="#8a7557"/><stop offset="1" stopColor="#6e5c47"/></linearGradient>
   <linearGradient id="cwKitchen" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#eed29d"/><stop offset=".64" stopColor="#b4a174"/><stop offset="1" stopColor="#778b76"/></linearGradient>
   <linearGradient id="cwGlass" x1=".10" y1="0" x2=".85" y2="1"><stop stopColor="#8f9b88"/><stop offset=".48" stopColor="#667c70"/><stop offset="1" stopColor="#4a6258"/></linearGradient>
   <linearGradient id="cwGlassTint" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d7dfc6" stopOpacity=".035"/><stop offset="1" stopColor="#27463e" stopOpacity=".055"/></linearGradient><linearGradient id="cwMirrorSilver" x1=".1" y1="0" x2=".8" y2="1"><stop stopColor="#c5d5c8"/><stop offset=".45" stopColor="#a4b9ad"/><stop offset="1" stopColor="#55746c"/></linearGradient><filter id="cwMirrorContactAO" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5"/></filter><radialGradient id="cwMirrorBloom" cx=".43" cy=".36" r=".89"><stop stopColor="#fff5d9" stopOpacity="1"/><stop offset=".42" stopColor="#eee7d1" stopOpacity=".96"/><stop offset=".77" stopColor="#e2e4cf" stopOpacity=".63"/><stop offset="1" stopColor="#d2dfca" stopOpacity=".12"/></radialGradient><linearGradient id="cwMirrorEdge" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#f0e2bd" stopOpacity=".40"/><stop offset=".55" stopColor="#e6ddc5" stopOpacity=".12"/><stop offset="1" stopColor="#e6ddc5" stopOpacity="0"/></linearGradient>
   <radialGradient id="cwSpill" cx=".52" cy=".06" r=".83"><stop stopColor="#edcb8d" stopOpacity=".46"/><stop offset=".48" stopColor="#ebcd95" stopOpacity=".20"/><stop offset="1" stopColor="#ebd099" stopOpacity="0"/></radialGradient><linearGradient id="cwCloth" x1="0" y1="0" x2="1" y2=".9"><stop stopColor="#c0b19b"/><stop offset=".4" stopColor="#b1a18b"/><stop offset="1" stopColor="#8e816d"/></linearGradient>
   <clipPath id="cwDoorClip"><polygon points={doorPoly}/></clipPath><clipPath id="cwGlassClip"><polygon points={glassPoly}/></clipPath>
  </defs>
  {!frontView&&<rect width="540" height="960" fill="url(#cwSky)"/>}{!frontView&&<g><ellipse cx="150" cy="74" rx="182" ry="43" fill="url(#cwMagribCloud)"/><ellipse cx="420" cy="143" rx="177" ry="52" fill="url(#cwMagribCloud)"/><path d="M-12 78Q50 58 102 70Q165 58 212 82Q120 87 20 90Z M260 145Q331 119 385 131Q461 116 554 141Q450 155 368 150Z" fill="#dcb39d" opacity=".08"/></g>}
  <Face p={ground(L,R,groundStart,Z)} c={c} fill="url(#cwFloor)"/>
  {(frontView?[0,1,2,3,4,8,9,10]:Array.from({length:11},(_,i)=>i)).map(i=><Line key={i} a={V(L,.002,i*.59)} b={V(R,.002,i*.59)} c={c} color="#b9b79b" width={.006} opacity={.34}/>)}{frontView&&<g data-qa-track="S03 - Garis paving lorong kanan">{[5,6,7].map(i=><Line key={i} a={V(L,.002,i*.59)} b={V(R,.002,i*.59)} c={c} color="#b9b79b" width={.006} opacity={.34}/>)}</g>}
  {[-.83,-.42,0,.42,.83].map((x,i)=><Line key={'x'+i} a={V(x,.002,frontView?0:-.2)} b={V(x,.002,Z)} c={c} color="#b4b59e" width={.005} opacity={.28}/>)}
  <Face p={side(R,start,Z,0,2.55)} c={c} fill="url(#cwOuter)"/>
  <Face p={side(R-.001,start,Z,0,.13)} c={c} fill="#4f6b5d"/>
  {Array.from({length:5},(_,i)=><Line key={i} a={V(R-.004,.4+i*.34,.1)} b={V(R-.004,.4+i*.34,Z)} c={c} color="#9caa91" width={.004} opacity={.16}/>)}
  <Face p={back(Z,L,R,0,H)} c={c} fill="url(#cwBack)"/>
  <Face p={back(Z-.004,-.02,1.15,0,2.25)} c={c} fill="#526454"/>
  {frontView?<Face p={door} c={c} fill="url(#cwKitchen)"/>:route&&doorCapture?doorCapture(<Face p={door} c={c} fill="url(#cwKitchen)"/>,rf):f<45?<g data-qa-track="S01 - Pintu servis"><Face p={door} c={c} fill="url(#cwKitchen)"/></g>:<Face p={door} c={c} fill="url(#cwKitchen)"/>}
  <g clipPath="url(#cwDoorClip)">
   <Face p={back(7.15,-.8,1.5,0,2.6)} c={c} fill="url(#cwKitchen)"/>
   <Face p={back(7.14,-.8,1.5,.68,1.51)} c={c} fill="#879185"/>
   {[.72,.99,1.25,1.51].map((y,i)=><Line key={i} a={V(-.8,y,7.13)} b={V(1.5,y,7.13)} c={c} color="#d2d2b7" width={.008} opacity={.35}/>)}
   {[-.7,-.43,-.16,.11,.38,.65,.92,1.19].map((x,i)=><Line key={i} a={V(x,.68,7.13)} b={V(x,1.51,7.13)} c={c} color="#d2d2b7" width={.008} opacity={.3}/>)}
   <Face p={back(6.62,-.45,1.25,.10,.87)} c={c} fill="#98896d"/>{route&&<g><Face p={back(6.615,-.45,1.25,.10,.22)} c={c} fill="#686f59"/><Line a={V(.35,.25,6.61)} b={V(.35,.86,6.61)} c={c} color="#686f59" width={.012} opacity={.66}/><Line a={V(-.25,.74,6.61)} b={V(.16,.74,6.61)} c={c} color="#c2b18e" width={.012} opacity={.67}/><Line a={V(.55,.74,6.61)} b={V(.95,.74,6.61)} c={c} color="#c2b18e" width={.012} opacity={.67}/></g>}
   <Face p={ground(-.49,1.29,6.55,7.10,.91)} c={c} fill="#9e805d"/>
   <Face p={ground(.07,.65,6.69,6.99,.918)} c={c} fill="#607c76"/>
   <Face p={ground(.11,.61,6.72,6.96,.921)} c={c} fill="#9fb0a5"/>
   <Line a={V(.43,.91,7.02)} b={V(.43,1.16,7.02)} c={c} color="#c1cabc" width={.024}/>
   <Line a={V(.43,1.16,7.02)} b={V(.43,1.16,6.87)} c={c} color="#c1cabc" width={.024}/>
   <Line a={V(.43,1.16,6.87)} b={V(.43,1.08,6.87)} c={c} color="#a7b7ac" width={.024}/>
   {Array.from({length:4},(_,i)=><Face key={i} p={back(6.9,.80+i*.075,.86+i*.075,.93,1.15+(i%2)*.055)} c={c} fill={i%2?'#e1d6b4':'#c8cdb8'} stroke="#8d997f" sw={.7}/>)}
   <Line a={V(.76,.92,6.88)} b={V(1.16,.92,6.88)} c={c} color="#8c9b91" width={.018}/>
  </g>
  {/* Floor spill and sill are below the wooden slab; paint them before doorway jamb and leaf. */}
  <Face p={[V(.05,.004,Z-.03),V(1.08,.004,Z-.03),V(R,.004,Z-1.50),V(-.07,.004,Z-1.30)]} c={c} fill="url(#cwSpill)"/>
  <Face p={ground(.05,1.07,Z-.07,Z+.02,.006)} c={c} fill="#b2a38a"/><Face p={back(Z-.071,.05,1.07,.001,.006)} c={c} fill="#827a64"/>
  {f>=45&&f<52?<g data-qa-track="S01 - Kusen servis"><Face p={back(Z-.016,.025,.095,0,2.23)} c={c} fill="url(#cwWood)"/></g>:<Face p={back(Z-.016,.025,.095,0,2.23)} c={c} fill="url(#cwWood)"/>}<Face p={back(Z-.016,1.045,1.13,0,2.23)} c={c} fill="url(#cwWood)"/><Face p={back(Z-.016,.025,1.13,2.17,2.25)} c={c} fill="url(#cwWood)"/>
  <Face p={[V(.05,.03,Z),V(.41,.03,Z-.43),V(.41,2.13,Z-.43),V(.05,2.13,Z)]} c={c} fill="url(#cwWood)"/><Face p={[V(.41,.03,Z-.43),V(.434,.03,Z-.41),V(.434,2.13,Z-.41),V(.41,2.13,Z-.43)]} c={c} fill="#756047"/><Face p={[V(.05,2.13,Z),V(.41,2.13,Z-.43),V(.434,2.13,Z-.41),V(.074,2.13,Z+.02)]} c={c} fill="#b7a17e"/><Line a={V(.415,.09,Z-.435)} b={V(.415,2.08,Z-.435)} c={c} color="#ba9e77" width={.0035} opacity={.38}/><Line a={V(.385,1.06,Z-.40)} b={V(.43,1.06,Z-.40)} c={c} color="#d3bc88" width={.024}/>


  <Face p={side(L,start,Z,0,H)} c={c} fill="url(#cwHouse)"/>
  <Face p={side(L+.001,start,Z,0,.12)} c={c} fill="#677b68"/><Line a={V(L+.003,.124,groundStart)} b={V(L+.003,.124,Z)} c={c} color="#b8bba0" width={.006} opacity={.22}/><Line a={V(L+.004,2.58,.1)} b={V(L+.004,2.58,Z)} c={c} color="#547363" width={.010} opacity={.23}/>
  <Face p={side(L+.002,0,Z,2.65,2.89)} c={c} fill="#7a8b76"/>
  <Face p={[V(L,2.84,.1),V(L,2.84,Z),V(-.73,2.84,Z),V(-.73,2.84,.1)]} c={c} fill="#83907a"/>
  {/* Fixed drainage pipe and utility corner; contextual evidence of a service entrance. */}
  <Line a={V(L+.035,.08,4.88)} b={V(L+.035,2.73,4.88)} c={c} color="#607466" width={.045}/>
  <Line a={V(L+.065,.08,4.88)} b={V(L+.065,2.73,4.88)} c={c} color="#b1b49b" width={.021} opacity={.71}/>
  {f>=52&&f<63?<g data-qa-track="S01 - Arah pipa"><Face p={side(-1.20,4.85,4.91,1.32,1.54)} c={c} fill="#829486" opacity={.88}/></g>:<Face p={side(-1.20,4.85,4.91,1.32,1.54)} c={c} fill="#829486" opacity={.88}/>}
  <Face p={side(wx,4.44,4.68,.54,.74)} c={c} fill="#81978b"/><Line a={V(L+.03,.65,4.54)} b={V(L+.25,.65,4.54)} c={c} color="#b4c2b4" width={.035}/><Line a={V(L+.25,.65,4.54)} b={V(L+.25,.52,4.54)} c={c} color="#b4c2b4" width={.028}/>

  <Line a={V(L+.28,.12,5.32)} b={V(L+.07,1.57,5.47)} c={c} color="#b69f7c" width={.022}/>
  <Face p={[V(L+.12,.02,5.16),V(L+.43,.02,5.16),V(L+.36,.20,5.33),V(L+.19,.20,5.33)]} c={c} fill="#8b805d"/>
  {/* Hanging kitchen cloth on a fixed wall rail beside the cleaning corner: outside utility evidence, not decorative clutter. */}
  <Line a={V(L+.004,1.05,5.62)} b={V(L+.055,1.05,5.62)} c={c} color="#877d68" width={.018}/><Line a={V(L+.004,1.05,5.94)} b={V(L+.055,1.05,5.94)} c={c} color="#877d68" width={.018}/><Line a={V(L+.055,1.05,5.62)} b={V(L+.055,1.05,5.94)} c={c} color="#a89a7d" width={.023}/><Face p={[V(L+.072,1.05,5.68),V(L+.072,1.05,5.89),V(L+.09,.76,5.88),V(L+.11,.77,5.70)]} c={c} fill="url(#cwCloth)"/><Line a={V(L+.105,1.015,5.75)} b={V(L+.108,.79,5.76)} c={c} color="#887a63" width={.007} opacity={.42}/>
  <Bucket c={c} x={-.91} z={4.54}/>
  <Plant c={c} x={SERVICE_PLANT.x} z={SERVICE_PLANT.z}/>
  {/* Frameless silvered glass mounted directly to wall; only 7 mm exposed glass slab and a soft contact shadow. */}
  <g filter="url(#cwMirrorContactAO)"><Face p={side(L+.003,wz0-.009,wz1+.017,wy0-.018,wy1+.010)} c={c} fill="#354e43" opacity={.28}/></g>
  <Face p={side(wx-.007,wz0-.003,wz1+.003,wy0-.003,wy1+.003)} c={c} fill="#607b70"/>
  <Face p={glass} c={c} fill="url(#cwGlass)"/>
  {glassPoly&&<g clipPath="url(#cwGlassClip)">
   <Face p={side(2*wx-R,start,Z,0,2.55)} c={c} fill="url(#cwOuter)" opacity={.45}/>
   <Face p={side(2*wx-R+.003,start,Z,0,.13)} c={c} fill="#4f6b5d" opacity={.6}/>
   <Face p={ground(2*wx-R,wx,groundStart,Z)} c={c} fill="url(#cwFloor)" opacity={.64}/>
   {Array.from({length:11},(_,i)=><Line key={'rz'+i} a={V(2*wx-R,.002,i*.59)} b={V(wx,.002,i*.59)} c={c} color="#b9b79b" width={.006} opacity={.22}/>)}
   {[-.83,-.42,0,.42,.83].map((x,i)=><Line key={'rx'+i} a={V(2*wx-x,.002,-.2)} b={V(2*wx-x,.002,Z)} c={c} color="#b4b59e" width={.005} opacity={.19}/>)}
   <Plant c={c} x={SERVICE_PLANT.x} z={SERVICE_PLANT.z} mirrorX={wx}/>
   {matrix&&reflection&&<foreignObject x={0} y={0} width={540} height={960} style={{overflow:'visible'}}><div style={{width:540,height:960,position:'relative',overflow:'visible'}}><div style={{position:'absolute',left:0,top:0,width:360,height:720,transformOrigin:'0px 0px',transform:matrix,opacity:.98,filter:'blur('+(glare*6).toFixed(2)+'px)'}}><svg width={360} height={720} viewBox="0 0 360 720" style={{overflow:'visible'}}>{reflection}</svg></div></div></foreignObject>}
   <Face p={glass} c={c} fill="url(#cwGlassTint)"/>
   <Face p={glass} c={c} fill="#dce4d4" opacity={.33*glare}/>
   <Face p={glass} c={c} fill="url(#cwMirrorBloom)" opacity={.96*glare}/>
   <Face p={side(wx+.001,wz0,wz0+.12,wy0,wy1)} c={c} fill="url(#cwMirrorEdge)" opacity={.20+.42*smooth(f,50,68)*(1-smooth(f,73,89))}/>
  </g>}
  {/* Actual exposed glass thickness, no wood frame. Subtle polished bevel follows projected edges. */}
  <Face p={[V(wx-.007,wy0,wz1),V(wx,wy0,wz1),V(wx,wy1,wz1),V(wx-.007,wy1,wz1)]} c={c} fill="#547468" opacity={.84}/>
  <Face p={[V(wx-.007,wy0,wz0),V(wx,wy0,wz0),V(wx,wy0,wz1),V(wx-.007,wy0,wz1)]} c={c} fill="#648274" opacity={.86}/>
  <Face p={side(wx+.001,wz0-.003,wz0+.003,wy0,wy1)} c={c} fill="url(#cwMirrorSilver)" opacity={.77}/>
  <Face p={side(wx+.001,wz1-.004,wz1+.004,wy0,1.30)} c={c} fill="#7d998a" opacity={.80}/>
  {f>=63&&f<83?<g data-qa-track="S01 - Tepi cermin"><Face p={side(wx+.001,wz1-.004,wz1+.004,1.30,1.49)} c={c} fill="#7d998a" opacity={.80}/></g>:<Face p={side(wx+.001,wz1-.004,wz1+.004,1.30,1.49)} c={c} fill="#7d998a" opacity={.80}/>}
  <Face p={side(wx+.001,wz1-.004,wz1+.004,1.49,wy1)} c={c} fill="#7d998a" opacity={.80}/>
  <Face p={side(wx+.002,wz0-.004,wz1+.004,wy1-.002,wy1+.003)} c={c} fill="#d6e2d0" opacity={.76}/>
  <Face p={side(wx+.002,wz0-.004,wz1+.004,wy0-.003,wy0+.002)} c={c} fill="#56776b" opacity={.84}/>
  <Line a={V(wx+.003,wy1-.012,wz0+.018)} b={V(wx+.003,wy1-.012,wz0+.18)} c={c} color="#e5eed8" width={.0017} opacity={.49}/>
 </g>
};

// Only the original editable hook/route entry creates Interactive targets. Shared visual geometry has no Interactive callsites.
export const HookConnectedWorld:React.FC<{f:number;reflection:React.ReactNode;routeFrame?:number}>=props=><ServiceCorridorVisual {...props} doorCapture={(door,rf)=>rf<68?<Interactive.G name="S03 - Sudut samping" data-qa-track="S03 - Sudut samping" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{door}</Interactive.G>:<Interactive.G name="S03 - Pintu belakang" data-qa-track="S03 - Pintu belakang" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{door}</Interactive.G>}/>;
// Front reveal has only non-interactive geometry/capture, no additional editable target.
export const ServiceCorridorFront:React.FC<{c:FrontEye}>=({c})=><ServiceCorridorVisual f={149} reflection={null} frontCamera={c}/>;
