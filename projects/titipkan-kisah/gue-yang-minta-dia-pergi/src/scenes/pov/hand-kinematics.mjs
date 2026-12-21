/** Local dorsal hand reference: four fingers x 3 phalanges, thumb x 2 + articulated base.
 * x/y are image-plane axes; z is depth. Values are editable starting proportions, not medical measurements.
 * Joint ranges are conservative animation defaults, not universal biological limits. */
import {clamp} from './geometry.mjs';
export const handDigits=Object.freeze(['little','ring','middle','index','thumb']);
const freezeDigit=(base,lengths,splay,limits)=>Object.freeze({base:Object.freeze(base),lengths:Object.freeze(lengths),splay,limits:Object.freeze(limits)});
export const dorsalProfile=Object.freeze({
 little:freezeDigit({x:-31,y:-48,z:0},[23,15,12],-9,[85,100,65]),
 ring:freezeDigit({x:-12,y:-57,z:0},[32,20,15],-4,[85,105,70]),
 middle:freezeDigit({x:8,y:-60,z:0},[35,23,17],0,[85,105,70]),
 index:freezeDigit({x:27,y:-54,z:0},[32,20,16],6,[85,105,70]),
 thumb:freezeDigit({x:30,y:-20,z:0},[29,21],48,[65,80]),
});
const frozenPose=p=>Object.freeze(Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Object.freeze(v)])));
export const handPoses=Object.freeze({
 relaxed:frozenPose({little:[18,25,12],ring:[15,22,10],middle:[12,18,10],index:[10,15,8],thumb:[12,10]}),
 open:frozenPose({little:[0,0,0],ring:[0,0,0],middle:[0,0,0],index:[0,0,0],thumb:[0,0]}),
 point:frozenPose({little:[62,75,40],ring:[62,75,40],middle:[55,65,35],index:[4,6,3],thumb:[25,20]}),
 grip:frozenPose({little:[45,70,35],ring:[45,70,35],middle:[42,65,30],index:[40,60,25],thumb:[40,25]}),
 typing:frozenPose({little:[18,35,15],ring:[18,35,15],middle:[16,32,14],index:[14,29,12],thumb:[12,15]}),
 resting:frozenPose({little:[9,15,9],ring:[8,13,7],middle:[7,11,6],index:[6,9,5],thumb:[18,15]}),
 pinch:frozenPose({little:[27,40,22],ring:[24,35,20],middle:[18,30,15],index:[28,28,21],thumb:[42,28]}),
 halfFist:frozenPose({little:[42,58,35],ring:[37,53,29],middle:[33,48,25],index:[28,42,22],thumb:[24,20]}),
 hesitant:frozenPose({little:[21,35,15],ring:[19,30,12],middle:[14,24,10],index:[8,13,5],thumb:[13,12]})
});
/** FK with length preservation; authored splay rotates each digit around its knuckle, curl into depth.
 * thumbBase offsets opposition around CMC. Project endpoints against the SAME camera as object targets.
 * Never claim silhouette/contact follows these joints unless actual artwork is authored against output. */
export function fingerChain(digit,curls,{splayOffset=0,thumbBase=0,profile=dorsalProfile}={}){
 const d=profile[digit];if(!handDigits.includes(digit)||!d||!Array.isArray(curls)||curls.length!==d.lengths.length||![...curls,splayOffset,thumbBase,d.base.x,d.base.y,d.base.z,d.splay,...d.lengths,...d.limits].every(Number.isFinite)||d.lengths.some(x=>x<=0)||d.limits.length!==d.lengths.length||d.limits.some(x=>x<=0))throw Error('POV: invalid finger profile or pose');
 const az=(d.splay+clamp(splayOffset,-20,20)+(digit==='thumb'?clamp(thumbBase,-30,30):0))*Math.PI/180;
 let pitch=0,p={...d.base};const joints=[p],applied=[];
 d.lengths.forEach((len,i)=>{const curl=clamp(curls[i],0,d.limits[i]);applied.push(curl);pitch+=curl*Math.PI/180;const l=len*Math.cos(pitch);p={x:p.x+l*Math.sin(az),y:p.y-l*Math.cos(az),z:p.z+len*Math.sin(pitch)};joints.push(p);});return {joints,tip:p,applied};
}
export function handSkeleton(pose,options={}){return Object.fromEntries(handDigits.map(d=>[d,fingerChain(d,pose[d],options)]));}
