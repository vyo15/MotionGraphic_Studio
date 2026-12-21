/** Original, deterministic 2D/2.5D authoring helpers. No renderer, no clock, no automatic anatomy certification. */
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const finite=(...n)=>{if(n.some(x=>!Number.isFinite(x)))throw Error('POV: non-finite geometry');};
const point=p=>{if(!p)throw Error('POV: missing point');finite(p.x,p.y);return p;};
export const distance=(a,b)=>Math.hypot(point(a).x-point(b).x,a.y-b.y);
export function smooth(t){finite(t);t=clamp(t,0,1);return t*t*(3-2*t);}
export function mixPoint(a,b,t){point(a);point(b);finite(t);t=clamp(t,0,1);return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};}
/** Two-bone planar IK. Limits expressed as interior joint angle (degrees).
 * Does not stretch bones to reach target. Explicitly report unreachable target; caller must re-pose. */
export function solveLimb(root,target,upper,lower,{bend=1,minAngle=12,maxAngle=175}={}){
 point(root);point(target);finite(upper,lower,bend,minAngle,maxAngle);
 if(upper<=0||lower<=0||![1,-1].includes(bend)||minAngle<=0||maxAngle>=180||minAngle>=maxAngle)throw Error('POV: invalid limb limits');
 const rad=a=>a*Math.PI/180,reach=a=>Math.sqrt(upper**2+lower**2-2*upper*lower*Math.cos(rad(a)));
 const requested=distance(root,target),d=clamp(requested,reach(minAngle),reach(maxAngle));
 const ux=requested>1e-9?(target.x-root.x)/requested:1,uy=requested>1e-9?(target.y-root.y)/requested:0;
 const along=(upper**2-lower**2+d*d)/(2*d),side=bend*Math.sqrt(Math.max(0,upper**2-along**2));
 const joint={x:root.x+ux*along-uy*side,y:root.y+uy*along+ux*side},end={x:root.x+ux*d,y:root.y+uy*d};
 return {root:{...root},joint,end,error:distance(end,target),reachable:distance(end,target)<1e-6,angle:Math.acos(clamp((upper**2+lower**2-d*d)/(2*upper*lower),-1,1))*180/Math.PI};
}
/** A single closed, tapered silhouette with quadratic join, not two disconnected stroked bones.
 * For extreme bends or foreshortening use authored pose-specific contours and test the silhouette. */
export function limbPath(root,joint,end,radii){
 [root,joint,end].forEach(point);if(!Array.isArray(radii)||radii.length!==3)throw Error('POV: expected 3 radii');finite(...radii);if(radii.some(r=>r<=0))throw Error('POV: invalid radii');
 const normal=(a,b)=>{const d=distance(a,b);if(d<1e-6)throw Error('POV: zero-length limb');return {x:-(b.y-a.y)/d,y:(b.x-a.x)/d};};
 const n0=normal(root,joint),n1=normal(joint,end);const sum={x:n0.x+n1.x,y:n0.y+n1.y},mag=Math.hypot(sum.x,sum.y);const nj=mag>1e-6?{x:sum.x/mag,y:sum.y/mag}:n0;
 const p=(a,n,r,s)=>({x:a.x+n.x*r*s,y:a.y+n.y*r*s}),s=a=>`${a.x.toFixed(3)} ${a.y.toFixed(3)}`;
 const a=p(root,n0,radii[0],1),b=p(joint,nj,radii[1],1),c=p(end,n1,radii[2],1),d=p(end,n1,radii[2],-1),e=p(joint,nj,radii[1],-1),f=p(root,n0,radii[0],-1);
 const mid=(u,v,t)=>({x:u.x+(v.x-u.x)*t,y:u.y+(v.y-u.y)*t});
 return `M${s(a)} L${s(mid(a,b,.78))} Q${s(b)} ${s(mid(b,c,.22))} L${s(c)} L${s(d)} L${s(mid(d,e,.78))} Q${s(e)} ${s(mid(e,f,.22))} L${s(f)} Z`;
}
/** Fixed focal-length pinhole projection for authored spatial anchors. Camera looks along +z.
 * Draw geometry at projected depth; do not independently parallax a hand and its contact target. */
export function projectAnchor(p,camera){finite(p.x,p.y,p.z,camera.x,camera.y,camera.z,camera.focal,camera.cx,camera.cy);const z=p.z-camera.z;if(z<=0||camera.focal<=0)throw Error('POV: anchor behind camera');const scale=camera.focal/z;return {x:camera.cx+(p.x-camera.x)*scale,y:camera.cy+(p.y-camera.y)*scale,scale};}
/** Optional oriented pinhole anchor. World +x right, +y down, +z forward.
 * yaw/pitch in degrees (+right/+down). No roll, clipping, depth sort or artwork deformation.
 * Reject invalid/near/behind points; caller must reframe, clip explicitly or author a different view. */
export function projectViewAnchor(p,camera){
 const {x,y,z,focal,cx,cy,yaw=0,pitch=0,near=1e-3}=camera;
 finite(p.x,p.y,p.z,x,y,z,focal,cx,cy,yaw,pitch,near);
 if(focal<=0||near<=0||pitch<=-90||pitch>=90)throw Error('POV: invalid oriented camera');
 const yr=yaw*Math.PI/180,pr=pitch*Math.PI/180;
 const sy=Math.sin(yr),co=Math.cos(yr),sp=Math.sin(pr),cp=Math.cos(pr);
 const dx=p.x-x,dy=p.y-y,dz=p.z-z;
 // Orthonormal camera basis: right, down, forward. Apply inverse view rotation to world offset.
 const right=co*dx-sy*dz, horizontal=sy*dx+co*dz;
 const down=cp*dy-sp*horizontal,depth=sp*dy+cp*horizontal;
 if(depth<=near)throw Error('POV: anchor at/behind near plane');
 const scale=focal/depth,sx=cx+right*scale,screenY=cy+down*scale;
 finite(scale,sx,screenY,depth);
 return {x:sx,y:screenY,scale,depth};
}
export function contactError(a,b){return distance(a,b);}
/** Deterministic bounded blink; pass authored frame onset, closed interval, and end. */
export function blinkAt(frame,start,closedFrom,closedTo,end){finite(frame,start,closedFrom,closedTo,end);if(!(start<closedFrom&&closedFrom<=closedTo&&closedTo<end))throw Error('POV: invalid eyelid timing');if(frame<=start||frame>=end)return 0;if(frame<closedFrom)return smooth((frame-start)/(closedFrom-start));if(frame<=closedTo)return 1;return 1-smooth((frame-closedTo)/(end-closedTo));}
