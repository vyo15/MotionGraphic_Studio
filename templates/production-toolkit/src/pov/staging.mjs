/** Pure study helpers; authoring only, no scene registry or rendering dependency. */
import {projectViewAnchor,smooth,mixPoint,solveLimb,distance} from './geometry.mjs';
const valid=(...n)=>{if(n.some(v=>!Number.isFinite(v)))throw Error('POV staging: non-finite input');};
export function lookAt(eye,target){const x=target.x-eye.x,y=target.y-eye.y,z=target.z-eye.z;valid(x,y,z);const h=Math.hypot(x,z);if(h<1e-6)throw Error('POV staging: vertical/zero gaze');return {yaw:Math.atan2(x,z)*180/Math.PI,pitch:Math.atan2(y,h)*180/Math.PI};}
export function gazeBetween(camera,a,b,t){const u=smooth(t),aa=lookAt(camera,a),bb=lookAt(camera,b);const delta=((bb.yaw-aa.yaw+540)%360)-180;return {...camera,yaw:aa.yaw+delta*u,pitch:aa.pitch+(bb.pitch-aa.pitch)*u};}
export function projectSurface(vertices,camera){if(!Array.isArray(vertices)||vertices.length<3)throw Error('POV staging: surface needs 3 vertices');const pts=vertices.map(p=>projectViewAnchor(p,camera));return {points:pts.map(p=>`${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(' '),depth:pts.reduce((s,p)=>s+p.depth,0)/pts.length};}
/** Depth ordering for separated surfaces; overlapping/intersecting meshes require authored occlusion. */
export function orderSurfaces(items,camera){return items.map(item=>({...item,...projectSurface(item.vertices,camera)})).sort((a,b)=>b.depth-a.depth);}
/** A world-space contact target and projected local finger anchor share the same frame.
 * Not 3D IK: the screen-space limb has fixed authored lengths; unreachable must be reposed. */
export function reachContact({root,rest,target,camera,tip,scale,angle=0,mirror=false,upper,lower,bend=1,progress}){
 valid(scale,angle,progress,tip.x,tip.y);if(scale<=0)throw Error('POV staging: invalid hand scale');
 const p=projectViewAnchor(target,camera),r=angle*Math.PI/180,x=tip.x*scale*(mirror?-1:1),y=tip.y*scale;
 const offset={x:x*Math.cos(r)-y*Math.sin(r),y:x*Math.sin(r)+y*Math.cos(r)};
 const wrist=mixPoint(rest,{x:p.x-offset.x,y:p.y-offset.y},smooth(progress));
 const limb=solveLimb(root,wrist,upper,lower,{bend});const actual={x:limb.end.x+offset.x,y:limb.end.y+offset.y};
 return {limb,actual,target:p,error:distance(actual,p),contact:progress>=1&&limb.reachable&&distance(actual,p)<1e-5};
}
/** One authored sequence, absolute local frame; no stateful playback or frame accumulation. */
export function actionProgress(frame,{reachStart,contactFrame,releaseFrame,endFrame}){
 valid(frame,reachStart,contactFrame,releaseFrame,endFrame);if(!(reachStart<contactFrame&&contactFrame<=releaseFrame&&releaseFrame<endFrame))throw Error('POV staging: invalid action timing');
 const progress=frame<contactFrame?Math.max(0,(frame-reachStart)/(contactFrame-reachStart)):frame<=releaseFrame?1:Math.max(0,1-(frame-releaseFrame)/(endFrame-releaseFrame));
 return {progress,phase:frame<reachStart?'anticipation':frame<contactFrame?'reach':frame<=releaseFrame?'contact':frame<endFrame?'release':'hold',result:frame>=contactFrame};
}
