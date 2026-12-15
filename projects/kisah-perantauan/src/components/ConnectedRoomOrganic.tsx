import React from 'react';
import {Interactive} from 'remotion';
import {Actor,Motor0,Motor1,Motor3,Motor4,Motor6,type AssetProps} from './ConnectedRoomVectors';
// V7.8 recovered camera and room coordinates. Pure Remotion JSX; no Canvas/DOM/RAF or second runtime.
export const ROOM_CONFIG={startYaw:-14,endYaw:31,eyeHeight:1.55,focal:570,bedWidth:1.35,bedLength:2.05};
type Vec3=[number,number,number];type Pt=[number,number];type Owner='actor'|'motor'|'laptop'|'speaker'|null;
type Palette={front:string;front2:string;side:string;side2:string;top:string;top2:string;left?:string;back?:string};
type Item={d:number;draw:()=>React.ReactNode;owner?:Owner};
const W=540,H=960;const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const smooth=(t:number)=>{t=clamp(t,0,1);return t*t*t*(10+t*(-15+6*t));};
const sprites:Record<string,React.FC<AssetProps>>={actor:Actor,motor0:Motor0,motor1:Motor1,motor3:Motor3,motor4:Motor4,motor6:Motor6};
export const ConnectedRoomOrganic:React.FC<{frame:number;scene:7|8;config?:typeof ROOM_CONFIG}>=({frame,scene,config:cfg=ROOM_CONFIG})=>{
const uid='kp-connected-'+React.useId().replace(/[^a-zA-Z0-9_-]/g,'-');
let camera:{x:number;y:number;z:number;yaw:number},queue:Item[]=[],soft=0,serial=0,owner:Owner=null;
const items:React.ReactNode[]=[],defs:React.ReactNode[]=[];
const id=()=>`${uid}-${serial++}`;
function camPoint(p:Vec3):Vec3{const x=p[0]-camera.x,y=p[1]-camera.y,z=p[2]-camera.z,c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);return [c*x-s*z,y,s*x+c*z];}
function screen(p:Vec3):Pt{return [W/2+cfg.focal*p[0]/p[2],H*.40-cfg.focal*p[1]/p[2]];}
function point(p:Vec3):Pt|null{const c=camPoint(p);return c[2]>.08?screen(c):null;}
function clipped(v:Vec3[]):Vec3[]{const out:Vec3[]=[];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],aa=a[2]>=.1,bb=b[2]>=.1;if(aa)out.push(a);if(aa!==bb){const t=(.1-a[2])/(b[2]-a[2]);out.push(a.map((n,j)=>n+(b[j]-n)*t) as Vec3);}}return out;}
function blurNode(node:React.ReactNode,blur:number){if(blur<=0)return node;const key=id();defs.push(<filter key={key} id={key} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={blur}/></filter>);return <g filter={`url(#${key})`}>{node}</g>;}
function poly(p:Vec3[],c:string,grad:string|null=null,order:number|null=null){const v=clipped(p.map(camPoint));if(v.length<3)return;const pts=v.map(screen),d=v.reduce((a,p)=>a+p[2],0)/v.length,blur=soft;queue.push({d:order??d,owner,draw:()=>{let fill=c;if(grad){const yy=pts.map(q=>q[1]),y0=Math.min(...yy),y1=Math.max(...yy),levels=p.map(q=>q[1]),minY=Math.min(...levels),maxY=Math.max(...levels);let a:Pt|null=null,b:Pt|null=null;if(maxY-minY>.001){const mean=(qs:Vec3[])=>qs[0].map((_,j)=>qs.reduce((v,q)=>v+q[j],0)/qs.length) as Vec3;a=point(mean(p.filter(q=>q[1]===maxY)));b=point(mean(p.filter(q=>q[1]===minY)));}if(maxY-minY<.001&&p.length===4&&Math.max(...p.map(q=>q[2]))-Math.min(...p.map(q=>q[2]))>5){const cy=p[0][1],cx=camera.x+Math.sin(camera.yaw)*2.5,far=Math.max(...p.map(q=>q[2])),near=Math.min(far-.4,Math.max(camera.z+1,2.65));a=point([cx,cy,far]);b=point([cx,cy,near]);}if(!a||!b||Math.hypot(a[0]-b[0],a[1]-b[1])<=1){a=[0,y0];b=[0,Math.max(y0+1,y1)];}const key=id();defs.push(<linearGradient key={key} id={key} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}><stop offset={0} stopColor={c}/><stop offset={1} stopColor={grad}/></linearGradient>);fill=`url(#${key})`;}return blurNode(<polygon points={pts.map(q=>q.join(',')).join(' ')} fill={fill}/>,blur);}});}
function box(x:number,y:number,z:number,w:number,h:number,d:number,p:Palette){const a:Vec3=[x,y,z],b:Vec3=[x+w,y,z],c:Vec3=[x+w,y,z+d],e:Vec3=[x,y,z+d],A:Vec3=[x,y+h,z],B:Vec3=[x+w,y+h,z],C:Vec3=[x+w,y+h,z+d],E:Vec3=[x,y+h,z+d];poly([a,b,B,A],p.front,p.front2);poly([b,c,C,B],p.side,p.side2);poly([e,a,A,E],p.left||p.side,p.side2);poly([c,e,E,C],p.back||p.front,p.front2);poly([A,B,C,E],p.top,p.top2);}
// Furniture-only surface renderer: shared world anchors, visible side faces, stable depth.
function furnitureSurface(v:Vec3[],colors:string[],a:Vec3,b:Vec3,order:number|null=null){
 const cv=clipped(v.map(camPoint));if(cv.length<3)return;const pts=cv.map(screen),d=cv.reduce((sum,p)=>sum+p[2],0)/cv.length;
 const start=point(a),end=point(b);queue.push({d:order??d,draw:()=>{const key=id();const g=start&&end&&Math.hypot(start[0]-end[0],start[1]-end[1])>1?{gradientUnits:'userSpaceOnUse' as const,x1:start[0],y1:start[1],x2:end[0],y2:end[1]}:{x1:'0%',y1:'0%',x2:'60%',y2:'100%'};
 defs.push(<linearGradient key={key} id={key} {...g}>{colors.map((c,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={c}/>)}</linearGradient>);
 return <polygon points={pts.map(q=>q.join(',')).join(' ')} fill={`url(#${key})`}/>;}});
}
const furnitureWood=['#e4bd87','#cfa371','#ac7e50'],furnitureEdge=['#cca16f','#b88b60','#886246'],furnitureSide=['#b68a61','#9a724e','#76553f'];
function faceVisible(a:Vec3,b:Vec3){return (b[2]-a[2])*(camera.x-a[0])-(b[0]-a[0])*(camera.z-a[2])>0;}
function furniturePrism(plan:[number,number][],low:number,high:number,top:string[],edge:string[],side:string[]=edge,skipTop=false){
 const up:Vec3[]=plan.map(([x,z])=>[x,high,z]),down:Vec3[]=plan.map(([x,z])=>[x,low,z]);
 const xx=plan.map(q=>q[0]),zz=plan.map(q=>q[1]),minX=Math.min(...xx),maxX=Math.max(...xx),minZ=Math.min(...zz),maxZ=Math.max(...zz);
 for(let i=0;i<up.length;i++){let j=(i+1)%up.length;if(!faceVisible(up[i],up[j]))continue;const colors=Math.abs(up[i][0]-up[j][0])>Math.abs(up[i][2]-up[j][2])?edge:side;
 const mx=(up[i][0]+up[j][0])/2,mz=(up[i][2]+up[j][2])/2;furnitureSurface([down[i],down[j],up[j],up[i]],colors,[mx,high,mz],[mx,low,mz]);}
 if(camera.y>high&&!skipTop)furnitureSurface(up,top,[minX,high,maxZ],[maxX,high,minZ],null);
}
function rectPlan(x:number,z:number,w:number,d:number):[number,number][]{return [[x,z],[x+w,z],[x+w,z+d],[x,z+d]];}
function roundedPlan(x:number,z:number,w:number,d:number,r:number):[number,number][]{r=Math.min(r,w/2,d/2);const out:[number,number][]=[];for(const [cx,cz,a0] of [[x+w-r,z+r,-Math.PI/2],[x+w-r,z+d-r,0],[x+r,z+d-r,Math.PI/2],[x+r,z+r,Math.PI]])for(let i=0;i<=5;i++){const a=a0+i*Math.PI/10;out.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);}return out;}
function timber(x:number,y:number,z:number,w:number,h:number,d:number,covered=false){furniturePrism(rectPlan(x,z,w,d),y,y+h,furnitureWood,furnitureEdge,furnitureSide,covered);}
function softSlab(x:number,z:number,w:number,d:number,low:number,high:number,r:number,top:string[],side:string[]){
 // Shared rounded footprint. Draw visible side arc as one continuous tonal field, no strips/seams.
 const plan=roundedPlan(x,z,w,d,r);const up:Vec3[]=plan.map(([xx,zz])=>[xx,high,zz]),dn:Vec3[]=plan.map(([xx,zz])=>[xx,low,zz]);
 const visible=up.map((a,i)=>faceVisible(a,up[(i+1)%up.length]));let k=visible.findIndex((a,i)=>a&&!visible[(i+visible.length-1)%visible.length]);
 if(k>=0){const chain=[k];for(let n=0;n<visible.length&&visible[k];n++){k=(k+1)%visible.length;chain.push(k);}const v=chain.map(i=>up[i]).concat(chain.slice().reverse().map(i=>dn[i]));const mx=chain.reduce((t,i)=>t+up[i][0],0)/chain.length,mz=chain.reduce((t,i)=>t+up[i][2],0)/chain.length;furnitureSurface(v,side,[mx,high,mz],[mx,low,mz]);}
 furnitureSurface(up,top,[x,high,z+d],[x+w,high,z]);
}
function bedDrape(x:number,z:number,w:number,d:number,top:number,bottom:number){
 const a=x+.025,b=x+w,c=z-.012,e=z+d+.012,r=.045;
 const plan=roundedPlan(a,c,b-a,e-c,r);const up:Vec3[]=plan.map(([xx,zz])=>[xx,top,zz]);
 // Cloth hangs on foot and long sides, but not along its exposed upper edge.
 const hem=(xx:number,zz:number):Vec3=>[xx,bottom+.025*Math.cos((xx-a)*9+(zz-c)*8),zz];
 const vis=up.map((v,i)=>faceVisible(v,up[(i+1)%up.length])&&(v[0]<b-r*.2||up[(i+1)%up.length][0]<b-r*.2));
 let start=vis.findIndex((v,i)=>v&&!vis[(i+vis.length-1)%vis.length]);if(start>=0){const ch=[start];for(let n=0;n<vis.length&&vis[start];n++){start=(start+1)%vis.length;ch.push(start);}const front=ch.map(i=>up[i]),back=ch.slice().reverse().map(i=>hem(up[i][0],up[i][2]));const mx=front.reduce((sum,p)=>sum+p[0],0)/front.length,mz=front.reduce((sum,p)=>sum+p[2],0)/front.length;furnitureSurface(front.concat(back),['#a8bfaa','#90ac98','#648c7b','#466e60'],[mx,top,mz],[mx,bottom,mz]);}
 furnitureSurface(up,['#c0cfb8','#a3bca6','#789d89'],[a,top,e],[b,top,c]);
 // Fold tones follow the visible front drape, clipped inside its contour and feathered at the edges.
 if(camera.z<c){for(const t of [.22,.49,.76]){const xx=a+(b-a)*t,zz=c-.001;const q0=point([xx,top-.05,zz]),q1=point([xx+.035,bottom+.05,zz]);if(!q0||!q1)continue;const dd=camPoint([xx,(top+bottom)/2,zz])[2];queue.push({d:dd-.025,draw:()=>{const key=id();defs.push(<filter key={key} id={key} x="-80%" y="-15%" width="260%" height="130%"><feGaussianBlur stdDeviation="2.1"/></filter>);return <path d={`M${q0.join(' ')} Q${(q0[0]+q1[0])/2-2} ${(q0[1]+q1[1])/2} ${q1.join(' ')}`} fill="none" stroke="#426b5d" strokeOpacity=".16" strokeWidth="3" strokeLinecap="round" filter={`url(#${key})`}/>;}});}}

}
function localFloorShadow(x:number,z:number,w:number,d:number,alpha=.28,offsetX=0,offsetZ=0){
 const v=clipped(rectPlan(x+offsetX,z+offsetZ,w,d).map(([xx,zz])=>camPoint([xx,.002,zz])));if(v.length<3)return;
 const pts=v.map(screen),key=id(),clip=id();const room=clipped([[0,0,0],[7,0,0],[7,0,6],[0,0,6]].map(q=>camPoint(q as Vec3))).map(screen);
 defs.push(<filter key={key} id={key} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={alpha>.3?1.6:4.5}/></filter>,<clipPath key={clip} id={clip}><polygon points={room.map(q=>q.join(',')).join(' ')}/></clipPath>);
 items.push(<g clipPath={`url(#${clip})`}><polygon points={pts.map(q=>q.join(',')).join(' ')} fill="#594333" opacity={alpha} filter={`url(#${key})`}/></g>);
}
function layer(kind:Owner,content:React.ReactNode):React.ReactNode{
 if(kind==='actor')return scene===7?<Interactive.G name="S07 — Abang — karakter soft" data-qa-track="S07 — Abang — karakter soft" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="S08 — Abang — karakter soft" data-qa-track="S08 — Abang — karakter soft" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>;
 if(kind==='motor')return scene===7?<Interactive.G name="S07 — Motor di parkiran" data-qa-track="S07 — Motor di parkiran" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="S08 — Motor — state" data-qa-track="S08 — Motor — state" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>;
 if(kind==='laptop')return scene===7?<Interactive.G name="S07 — Laptop" data-qa-track="S07 — Laptop" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="S08 — Laptop — state" data-qa-track="S08 — Laptop — state" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>;
 if(kind==='speaker')return scene===7?<Interactive.G name="S07 — Speaker" data-qa-track="S07 — Speaker" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="S08 — Speaker" data-qa-track="S08 — Speaker" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>;
 return content;
}
// Depth-sort the world; laptop and speaker faces are grouped as one semantic edit target each. Native visual parity requires review.
function flush(){queue.sort((a,b)=>b.d-a.d);const grouped=new Set<Owner>();for(const q of queue){const k=q.owner??null;if(k==='laptop'||k==='speaker'){if(grouped.has(k))continue;grouped.add(k);const children=queue.filter(a=>a.owner===k).map((a,i)=><React.Fragment key={i}>{a.draw()}</React.Fragment>);items.push(layer(k,children));}else items.push(layer(k,q.draw()));}queue=[];}
function shade(x:number,z:number,rx:number,rz:number,alpha=.25,color="77,55,38"){const c=point([x,.006,z]);if(!c)return;const p=point([x+rx,.006,z]),q=point([x,.006,z+rz]);if(!p||!q)return;const w=Math.max(1,Math.hypot(p[0]-c[0],p[1]-c[1])),h=Math.max(3,Math.hypot(q[0]-c[0],q[1]-c[1])),key=id();defs.push(<radialGradient key={key} id={key}><stop offset={0} stopColor={`rgb(${color})`} stopOpacity={alpha}/><stop offset={1} stopColor={`rgb(${color})`} stopOpacity={0}/></radialGradient>);items.push(<ellipse cx={c[0]} cy={c[1]} rx={w} ry={h} fill={`url(#${key})`}/>);}
function sprite(k:string,x:number,y:number,z:number,w:number,h:number){const blur=soft,Asset=sprites[k],p=point([x,y,z]),t=point([x,y+h,z]);if(!Asset||!p||!t)return;const Hh=p[1]-t[1],ww=Hh*w/h;queue.push({d:camPoint([x,y,z])[2],owner:k==='actor'?'actor':'motor',draw:()=>blurNode(<Asset uid={id()} x={p[0]-ww/2} y={t[1]} w={ww} h={Hh}/>,blur)});}
const wood={front:'#ba895b',front2:'#765039',side:'#986b46',side2:'#5f4436',top:'#e4bc85',top2:'#b18151'},cream={front:'#f0e2c6',front2:'#bba688',side:'#c8b597',side2:'#9d8c73',top:'#fff0d5',top2:'#e4d1af'},sage={front:'#729c89',front2:'#365c54',side:'#528572',side2:'#315b52',top:'#a3bfab',top2:'#568375'},metal={front:'#b9ccc3',front2:'#6c898d',side:'#5d7b80',side2:'#3e5d65',top:'#e0e6d8',top2:'#a2bcb4'},dark={front:'#3c5d63',front2:'#2b4249',side:'#36545b',side2:'#243a42',top:'#65898a',top2:'#45646b'};
function backRect(x:number,y:number,w:number,h:number,c:string,g:string|null,z=5.98){poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],c,g,10+(z-6)*10)}
function wallDetails(){// window, clock, AC, shelf; all at the same back-wall coordinate
backRect(.27,1.44,1.64,1.03,'#e7d7b9','#beaa8d');backRect(.34,1.51,1.5,.89,'#b3cbbc','#597e7b',5.96);soft=1.3;for(let i=0;i<4;i++){let bx=.42+i*.35,bh=.35+(i%2)*.17;backRect(bx,1.51,.28,bh,'#86a69a','#6b8d83',5.95);for(let r=0;r<3;r++)for(let c=0;c<2;c++)if(.09+r*.10<bh-.02)backRect(bx+.045+c*.10,1.56+r*.10,.042,.054,'#c9d4ae',null,5.948);}soft=0;backRect(1.04,1.51,.042,.89,'#e8dbc1',null,5.94);backRect(.34,1.94,1.5,.045,'#e8dbc1',null,5.94);for(const [a,b] of [[.19,.37],[1.82,2.00]]){furnitureSurface([[a-.035,1.35,5.91],[b+.02,1.35,5.91],[b-.02,2.60,5.91],[a,2.60,5.91]],['#c1ad8e','#e9d9b9','#f1e3c7','#c5b397','#e8d9bd'],[a-.035,1.9,5.91],[b+.02,1.9,5.91],9.05);}backRect(3.7,2.53,1.12,.26,'#f4e8d0','#cdbd9f');backRect(3.78,2.57,.96,.035,'#8e9a88',null,5.95);timber(1.98,1.95,5.68,1.13,.07,.3);for(let i=0;i<3;i++)box(2.02+.14*i,2.02,5.78,.1,.32-.05*i,.16,i===1?cream:sage);box(2.69,2.02,5.76,.18,.16,.17,cream);let p=point([2.78,2.25,5.75]);if(p)queue.push({d:camPoint([2.78,2.25,5.75])[2],draw:()=>{const s=cfg.focal/camPoint([2.78,2.25,5.75])[2];return <g fill="#71936e">{[-1,0,1].map(i=><ellipse key={i} cx={0} cy={-s*.05} rx={s*.04} ry={s*.09} transform={`translate(${p[0]+i*s*.055} ${p[1]}) rotate(${i*.55*180/Math.PI})`}/>)}</g>}});}
function laptop(state:number){let x=2.90,y=.815,z=3.35,w=state===6?.51:.47,d=.33;const left=x-w/2,right=x+w/2,hinge=z+d;let lost=state===1||state===4;if(state===2||state===5)return;const old=state!==6,base:Vec3[]=[[left,y,z],[right,y,z],[right,y,hinge],[left,y,hinge]],screenPts:Vec3[]=[[left,y+.025,hinge],[right,y+.025,hinge],[right,y+.35,hinge+.075],[left,y+.35,hinge+.075]];if(lost){for(const p of [base,screenPts]){const pts=p.map(point);if(pts.some(x=>!x))continue;queue.push({d:camPoint([x,y,z])[2]-.02,owner,draw:()=> <polygon points={pts.map(a=>a!.join(',')).join(' ')} fill="none" stroke="#fff5df" strokeWidth={2.2} strokeLinejoin="round"/>})}return;}
box(left,y,z,w,.024,d,old?dark:metal);poly(screenPts,old?'#3f5b62':'#98afac',old?'#2c444c':'#526e75');let margin=old?.025:.012;poly([[left+margin,y+.055,hinge+.01],[right-margin,y+.055,hinge+.01],[right-margin,y+.326,hinge+.07],[left+margin,y+.326,hinge+.07]],state===6?'#b1c9c5':'#89b5a7','#35656f');poly([[left+margin,y+.13,hinge+.028],[x-.06,y+.24,hinge+.052],[x+.07,y+.15,hinge+.034],[right-margin,y+.20,hinge+.044],[right-margin,y+.055,hinge+.01],[left+margin,y+.055,hinge+.01]],state===6?'#7397a4':'#65958a','#436f78');for(let r=0;r<3;r++)for(let j=0;j<10;j++){let xx=left+.025+j*(w-.05)/10,zz=z+.13+r*.049;poly([[xx,y+.026,zz],[xx+.027,y+.026,zz],[xx+.027,y+.026,zz+.031],[xx,y+.026,zz+.031]],old?'#79918e':'#475c61',null,camPoint([x,y,z])[2]-.012)}poly([[x-.09,y+.027,z+.035],[x+.09,y+.027,z+.035],[x+.09,y+.027,z+.105],[x-.09,y+.027,z+.105]],old?'#95aaa2':'#becfc5',null,camPoint([x,y,z])[2]-.014);}
const p=smooth((frame-5)/89),yaw=cfg.startYaw+(cfg.endYaw-cfg.startYaw)*p;camera={x:1.72+.51*p,y:cfg.eyeHeight,z:1.75-.65*p,yaw:yaw*Math.PI/180};const state=frame<105?0:frame<123?1:frame<130?2:frame<153?3:frame<174?4:frame<190?5:6;
items.push(<rect width={W} height={H} fill="#b9aa8d"/>);queue=[];
// exterior, rendered first; wall opening occludes motor physically
poly([[-8,0,6],[16,0,6],[16,0,15],[-8,0,15]],'#a49c87','#786c5d');poly([[-8,0,10],[16,0,10],[16,4,10],[-8,4,10]],'#91b0a4','#c4cdb3');flush();
if([0,1,3,4,6].includes(state)){if(![1,4].includes(state))shade(6.17,6.29,.85,.27,.28);soft=1.15*(1-smooth((frame-55)/18));sprite('motor'+state,6.17,0,6.29,1.67,.98);soft=0;flush();}
// room shell, with actual opening at x=5.15..7.0
poly([[0,0,0],[7,0,0],[7,0,6],[0,0,6]],'#d0aa7b','#805c46');poly([[0,0,6],[5.15,0,6],[5.15,2.85,6],[0,2.85,6]],'#c5b79a','#d9c9ab');poly([[5.15,2.25,6],[7,2.25,6],[7,2.85,6],[5.15,2.85,6]],'#bca987','#d9c6a3');poly([[0,0,0],[0,0,6],[0,2.85,6],[0,2.85,0]],'#9c9b85','#c9bea3');poly([[7,0,6],[7,0,0],[7,2.85,0],[7,2.85,6]],'#989889','#cbbfa6');poly([[0,2.85,0],[7,2.85,0],[7,2.85,6],[0,2.85,6]],'#d2c6ac','#9a9381');flush();
// world-space warm light pool on the floor; stops transparent, no full-screen haze
shade(1.30,4.15,1.65,1.55,.36,'255,235,188');shade(5.85,4.65,1.05,1.5,.20,'255,232,184');
// Grounding maps from the exact support coordinates; clipped to floor receiver.
localFloorShadow(.40,4.74,2.78,.72,.16,.13,-.10);localFloorShadow(2.45,3.05,.73,1.69,.16,.10,-.10);
localFloorShadow(2.52,3.12,.55,.45,.33);for(const xx of [.44,2.25])localFloorShadow(xx,4.8,.12,.58,.37);
const bedX=6.91-cfg.bedLength,bedZ=3.02;localFloorShadow(bedX,bedZ,cfg.bedLength,cfg.bedWidth,.22,.12,-.12);
for(const xx of [bedX+.08,bedX+cfg.bedLength-.17])for(const zz of [bedZ+.08,bedZ+cfg.bedWidth-.18])localFloorShadow(xx,zz,.09,.09,.38);
localFloorShadow(2.95,5.48,.61,.5,.30);shade(1.22,3.77,.55,.43,.34);wallDetails();flush();
timber(5.10,0,5.91,.09,2.29,.14);timber(6.89,0,5.91,.1,2.29,.14);timber(5.1,2.24,5.91,1.89,.09,.14);timber(6.88,0,5.18,.08,2.23,.73);
// wardrobe, door fronts and handles retain their original world coordinates
 timber(2.95,0,5.48,.61,2.02,.5);timber(2.99,.10,5.46,.24,1.81,.035);timber(3.29,.10,5.46,.24,1.81,.035);box(3.19,.85,5.42,.025,.19,.035,cream);box(3.31,.85,5.42,.025,.19,.035,cream);
// full-size bed: hard frame, soft foam, single drape and soft pillow.
let bx=bedX,bz=bedZ,bw=cfg.bedWidth,bl=cfg.bedLength;
for(let xx of [bx+.08,bx+bl-.17])for(let zz of [bz+.08,bz+bw-.18])timber(xx,0,zz,.09,.20,.09,true);
timber(bx,.20,bz,bl,.18,bw,true);
softSlab(bx,bz,bl,bw,.38,.61,.065,['#f3e8cf','#e3d4b8','#caba9d'],['#e1d2b8','#cbb99d','#b39f83']);
bedDrape(bx,bz,bl*.74,bw,.67,.39);
timber(bx+bl-.075,.25,bz,.09,.70,bw);
const px=bx+bl-.48,pz=bz+.14,pw=.37,pd=bw-.28;
// pillow has a compressed base and a rounded raised body, not a rectangular block.
{
 const plan=roundedPlan(px,pz,pw,pd,.12);const base=plan.map(([x,z])=>[x,.613,z] as Vec3);
 const top=plan.map(([x,z])=>[x,.69+.035*Math.sin(Math.PI*(z-pz)/pd),z] as Vec3);
 const v=clipped(top.map(camPoint));const pp=v.map(screen);const dd=camPoint([px+pw/2,.68,pz+pd/2])[2];
 const sh=clipped(roundedPlan(px-.025,pz-.025,pw+.05,pd+.05,.14).map(([x,z])=>camPoint([x,.613,z]))).map(screen);
 queue.push({d:dd+.01,draw:()=>{const key=id();defs.push(<radialGradient key={key} id={key}><stop stopColor="#69543e" stopOpacity=".28"/><stop offset="1" stopColor="#69543e" stopOpacity="0"/></radialGradient>);return <polygon points={sh.map(q=>q.join(',')).join(' ')} fill={`url(#${key})`}/>;}});
 const visible=top.map((a,i)=>faceVisible(a,top[(i+1)%top.length]));let k=visible.findIndex((a,i)=>a&&!visible[(i+visible.length-1)%visible.length]);
 if(k>=0){const ch=[k];for(let n=0;n<visible.length&&visible[k];n++){k=(k+1)%visible.length;ch.push(k);}furnitureSurface(ch.map(i=>top[i]).concat(ch.slice().reverse().map(i=>base[i])),['#e4d6bb','#c4b395','#ab9a80'],[px+pw/2,.72,pz+pd/2],[px+pw/2,.61,pz+pd/2],dd-.012);}
 if(pp.length>=3)queue.push({d:dd-.02,draw:()=>{const key=id();defs.push(<radialGradient key={key} id={key} cx="35%" cy="28%" r="79%"><stop stopColor="#f7ead1"/><stop offset=".50" stopColor="#e8dac0"/><stop offset="1" stopColor="#c0af92"/></radialGradient>);return <polygon points={pp.map(q=>q.join(',')).join(' ')} fill={`url(#${key})`}/>;}});
}

// L top is one boundary, excluding the internal seam. Supports meet the underside at .75.
for(const xx of [.44,2.25]){timber(xx,0,4.8,.12,.75,.58,true);furnitureSurface([[xx,.65,4.799],[xx+.12,.65,4.799],[xx+.12,.75,4.799],[xx,.75,4.799]],['#876246','#a47b56','#b88b60'],[xx+.06,.75,4.799],[xx+.06,.65,4.799]);}
timber(2.52,0,3.12,.55,.75,.45,true);
const lplan:[number,number][]=[[2.45,3.05],[3.18,3.05],[3.18,5.46],[.40,5.46],[.40,4.74],[2.45,4.74]];
furniturePrism(lplan,.75,.815,furnitureWood,furnitureEdge,furnitureSide,true);
// One physical top plane, split only for the painter's depth ordering. Shared gradient and no internal side face.
const topA:Vec3[]=[[.40,.815,4.739],[3.18,.815,4.739],[3.18,.815,5.46],[.40,.815,5.46]],topB:Vec3[]=[[2.45,.815,3.05],[3.18,.815,3.05],[3.18,.815,4.741],[2.45,.815,4.741]];
for(const top of [topA,topB])furnitureSurface(top,furnitureWood,[.40,.815,5.46],[3.18,.815,3.05]);
for(const [y,h] of [[.05,.21],[.29,.21],[.53,.19]]){
 const z=3.094;const order=camPoint([2.79,y+h/2,z])[2]-.018;
 furnitureSurface([[2.55,y-.009,3.109],[3.03,y-.009,3.109],[3.03,y+h+.01,3.109],[2.55,y+h+.01,3.109]],['#98704e','#7b583f','#946b49'],[2.79,y+h,3.109],[2.79,y,3.109],order+.04);
 timber(2.56,y,3.095,.46,h,.028);
 furnitureSurface([[2.566,y+.006,z],[3.014,y+.006,z],[3.014,y+h-.006,z],[2.566,y+h-.006,z]],['#d4a975','#bc9064','#976c47'],[2.79,y+h,z],[2.79,y,z],order);
 furnitureSurface([[2.57,y+h-.012,z-.001],[3.01,y+h-.012,z-.001],[3.01,y+h-.004,z-.001],[2.57,y+h-.004,z-.001]],['#e3c298','#c6a078'],[2.79,y+h,z],[2.79,y+h-.012,z],order-.002);
 }
for(let y of [.14,.38,.61]){
 const x=2.7,z=3.06,w=.19,h=.026,d=.04;const depth=camPoint([x+w/2,y+h/2,z])[2]-.095;
 furnitureSurface([[x-.012,y-.011,3.093],[x+w+.012,y-.011,3.093],[x+w+.012,y+h+.008,3.093],[x-.012,y+h+.008,3.093]],['#9c704b','#b28a61'],[x,y+h,3.093],[x,y,3.093],depth+.02);
 furnitureSurface([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],['#e7d3af','#c9b28f'],[x,y+h,z],[x,y,z],depth-.003);
 furnitureSurface([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],['#f0dfbb','#d5be98'],[x,y+h,z+d],[x,y+h,z],depth-.006);
 if(camera.x<x)furnitureSurface([[x,y,z],[x,y,z+d],[x,y+h,z+d],[x,y+h,z]],['#ceba98','#b39a76'],[x,y+h,z],[x,y,z],depth-.004);
 else if(camera.x>x+w)furnitureSurface([[x+w,y,z],[x+w,y,z+d],[x+w,y+h,z+d],[x+w,y+h,z]],['#ceba98','#b39a76'],[x+w,y+h,z],[x+w,y,z],depth-.004);
 }


box(.72,.815,5.07,.86,.52,.07,dark);poly([[.75,.85,5.025],[1.55,.85,5.025],[1.55,1.30,5.025],[.75,1.30,5.025]],'#93b7a6','#3b666e');box(1.08,.815,4.96,.13,.06,.22,metal);box(.72,.817,4.8,.81,.026,.13,dark);owner="speaker";box(1.82,.815,5.07,.12,.25,.13,dark);owner=null;box(2.04,.815,4.93,.11,.13,.11,cream);soft=.65*smooth((frame-35)/18);sprite('actor',1.25,0,3.94,.79,1.40);soft=0;owner="laptop";laptop(state);owner=null;flush();

const lens=uid+'-lens';
return <svg width="100%" height="100%" viewBox="0 0 540 960" style={{overflow:'hidden'}}><defs>{defs}<radialGradient id={lens} gradientUnits="userSpaceOnUse" cx={W*.5} cy={H*.43} r={H*.67}><stop offset={.23/.67} stopColor="#2b3739" stopOpacity={0}/><stop offset={.23/.67+.7*(1-.23/.67)} stopColor="#23343a" stopOpacity={.065}/><stop offset={1} stopColor="#23343a" stopOpacity={.19}/></radialGradient></defs>
{scene===7?<Interactive.G name="S07 — Lingkungan" data-qa-track="S07 — Lingkungan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{items.map((n,i)=><React.Fragment key={i}>{n}</React.Fragment>)}</Interactive.G>:<Interactive.G name="S08 — Lingkungan" data-qa-track="S08 — Lingkungan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{items.map((n,i)=><React.Fragment key={i}>{n}</React.Fragment>)}</Interactive.G>}
<rect width={W} height={H} fill={`url(#${lens})`} pointerEvents="none"/></svg>;
};
