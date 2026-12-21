/** Original source-only Theme 3 helpers. World: x right, y up, z forward; screen y down.
 * Pure functions, no renderer/clock/dependencies. Old geometry helpers remain compatible. */
import {solveLimb, distance} from './geometry.mjs';
const finite=(...v)=>{if(v.some(x=>!Number.isFinite(x)))throw Error('Connected POV: non-finite value');};
const p2=p=>{finite(p?.x,p?.y);return p;};
const p3=p=>{finite(p?.x,p?.y,p?.z);return p;};
const positive=(...v)=>{finite(...v);if(v.some(x=>x<=0))throw Error('Connected POV: positive dimension required');};
const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
/** Project a world anchor through one eye pose. Never clamp a point behind the near plane. */
export function projectEye(p,c){p3(p);p3(c.eye);finite(c.yaw,c.pitch,c.cx,c.cy);positive(c.focal,c.near??.01);
 const x=p.x-c.eye.x,y=p.y-c.eye.y,z=p.z-c.eye.z,co=Math.cos(c.yaw),si=Math.sin(c.yaw),xx=co*x-si*z,zz=si*x+co*z,cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),yy=cp*y-sp*zz,depth=sp*y+cp*zz;
 if(depth<=(c.near??.01))throw Error('Connected POV: anchor at/behind near plane; clip or reframe');
 const scale=c.focal/depth;return {x:c.cx+xx*scale,y:c.cy-yy*scale,depth,scale};
}
/** Rigid parent transform: local point -> world (yaw in radians). */
export function worldAnchor(local,root,yaw=0){p3(local);p3(root);finite(yaw);const c=Math.cos(yaw),s=Math.sin(yaw);return add(root,{x:c*local.x+s*local.z,y:local.y,z:-s*local.x+c*local.z});}
/** Common hinge for body and display; local y=0 is support plane. Tilt measured from vertical, away from viewer. */
export function laptopGeometry({width,depth,thickness,screenHeight,bezel,tilt=0}){
 positive(width,depth,thickness,screenHeight,bezel);finite(tilt);if(bezel*2>=Math.min(width,screenHeight)||Math.abs(tilt)>=Math.PI/2)throw Error('Connected POV: invalid laptop dimensions/tilt');
 const at=(x,h)=>({x,y:thickness+h*Math.cos(tilt),z:depth/2+h*Math.sin(tilt)}),l=-width/2,r=width/2;
 const hinge=[at(l,0),at(r,0)];
 return {hinge,base:[{x:l,y:thickness,z:-depth/2},{x:r,y:thickness,z:-depth/2},hinge[1],hinge[0]],lid:[at(l,screenHeight),at(r,screenHeight),hinge[1],hinge[0]],display:[at(l+bezel,screenHeight-bezel),at(r-bezel,screenHeight-bezel),at(r-bezel,bezel),at(l+bezel,bezel)],support:{x:0,y:0,z:0}};
}
const cross=(a,b,c)=>(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);
/** Four corners TL,TR,BR,BL; source coordinates in CSS px. Homography with convexity/degeneracy guard. */
export function screenHomography(width,height,quad){positive(width,height);if(!Array.isArray(quad)||quad.length!==4)throw Error('Connected POV: four corners required');quad.forEach(p2);
 const turns=quad.map((a,i)=>cross(a,quad[(i+1)%4],quad[(i+2)%4]));if(turns.some(v=>Math.abs(v)<1e-8||Math.sign(v)!==Math.sign(turns[0])))throw Error('Connected POV: invalid screen quad');
 const [a,b,c,d]=quad,dx1=b.x-c.x,dx2=d.x-c.x,dx3=a.x-b.x+c.x-d.x,dy1=b.y-c.y,dy2=d.y-c.y,dy3=a.y-b.y+c.y-d.y,det=dx1*dy2-dx2*dy1;
 if(Math.abs(det)<1e-8)throw Error('Connected POV: degenerate screen');
 const g=(dx3*dy2-dx2*dy3)/det,h=(dx1*dy3-dx3*dy1)/det;
 if([1,1+g,1+h,1+g+h].some(x=>x<=1e-8))throw Error('Connected POV: projective pole inside display');
 const m=[(b.x-a.x+g*b.x)/width,(d.x-a.x+h*d.x)/height,a.x,(b.y-a.y+g*b.y)/width,(d.y-a.y+h*d.y)/height,a.y,g/width,h/height];finite(...m);return m;
}
export function mapScreen(m,p){p2(p);if(!Array.isArray(m)||m.length!==8)throw Error('Connected POV: invalid homography');finite(...m);const [a,b,c,d,e,f,g,h]=m,w=g*p.x+h*p.y+1;if(w<=1e-8)throw Error('Connected POV: screen point behind plane');return {x:(a*p.x+b*p.y+c)/w,y:(d*p.x+e*p.y+f)/w};}
/** CSS column-major matrix, local origin 0 0, no ancestor perspective; clip in source space. */
export function screenMatrix3d(m){if(!Array.isArray(m)||m.length!==8)throw Error('Connected POV: invalid homography');finite(...m);const [a,b,c,d,e,f,g,h]=m;return `matrix3d(${[a,d,0,g,b,e,0,h,0,0,1,0,c,f,0,1].join(',')})`;}
/** Fit unchanged UI source pixels inside display-plane dimensions, with centered letterbox/pillarbox. */
export function fitScreenContent(uiWidth,uiHeight,displayAspect){positive(uiWidth,uiHeight,displayAspect);
 const planeHeight=uiHeight,planeWidth=planeHeight*displayAspect,scale=Math.min(planeWidth/uiWidth,planeHeight/uiHeight);positive(planeWidth,scale);
 return {planeWidth,planeHeight,scale,offsetX:(planeWidth-uiWidth*scale)/2,offsetY:(planeHeight-uiHeight*scale)/2};
}
/** UI pixel -> display plane pixel -> projected screen hotspot. */
export function mapUIHotspot(m,fit,p){p2(p);positive(fit.scale);finite(fit.offsetX,fit.offsetY);return mapScreen(m,{x:fit.offsetX+p.x*fit.scale,y:fit.offsetY+p.y*fit.scale});}
/** Candidate style proportions in head-height units, not a medical or fixed universal ratio. */
export const cartoonRatios=Object.freeze({shoulderWidth:1.12,torsoHeight:1.22,neckHeight:.16,upperArm:.68,forearm:.64,upperRadius:.115,elbowRadius:.085,wristRadius:.065,handLength:.39,handWidth:.24});
export function cartoonSize(headHeight,ratios=cartoonRatios){positive(headHeight);const out={headHeight};for(const k of Object.keys(cartoonRatios)){positive(ratios[k]);out[k]=headHeight*ratios[k];}return out;}
/** Solve actual tip/grip anchor rather than wrist; offset is rotated/scaled by the authored hand pose. */
export function solveContact({shoulder,target,handOffset,handAngle=0,handScale=1,upper,lower,bend=1}){
 p2(shoulder);p2(target);p2(handOffset);finite(handAngle);positive(handScale);const c=Math.cos(handAngle),s=Math.sin(handAngle),o={x:handScale*(c*handOffset.x-s*handOffset.y),y:handScale*(s*handOffset.x+c*handOffset.y)};
 const limb=solveLimb(shoulder,{x:target.x-o.x,y:target.y-o.y},upper,lower,{bend});const actual={x:limb.end.x+o.x,y:limb.end.y+o.y};return {limb,actual,error:distance(actual,target)};
}
