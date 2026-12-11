/** Authored study fixtures only. Not a required storyboard, runtime profile or registered project. */
import {handSkeleton,handPoses} from './hand-kinematics.mjs';
import {smooth} from './geometry.mjs';
import {actionProgress,gazeBetween,reachContact} from './staging.mjs';
export const STUDY_FRAMES=180;
const p=(x,y,z)=>({x,y,z});
const cam={x:0,y:0,z:0,focal:1100,cx:540,cy:810};

export const setups={
 wifi:{timing:{reachStart:55,contactFrame:95,releaseFrame:113,endFrame:147},gazeStart:15,gazeDuration:35,bg:'#e4e9e6',wall:'#ccd9d4',desk:'#bda38a',skin:'#dcae91',sleeve:'#426c70',light:{light:'#e5f0ec',shadow:'#586866',strength:.26},start:p(-125,-130,920),focus:p(155,85,900),target:p(155,135,900)},
 printer:{timing:{reachStart:38,contactFrame:81,releaseFrame:128,endFrame:155},gazeStart:8,gazeDuration:28,bg:'#e8e1d7',wall:'#d6cbb9',desk:'#a69d8e',skin:'#bd896d',sleeve:'#727d58',light:{light:'#f4dfc4',shadow:'#67534a',strength:.30},start:p(0,-105,1050),focus:p(5,115,780),target:p(5,115,780)},
 phone:{timing:{reachStart:32,contactFrame:71,releaseFrame:117,endFrame:148},gazeStart:5,gazeDuration:23,bg:'#eee3da',wall:'#e0cabe',desk:'#c99e87',skin:'#e1b494',sleeve:'#756479',light:{light:'#f7d8c7',shadow:'#735a68',strength:.27},start:p(0,-30,720),focus:p(25,30,720),target:p(65,95,720)}
};
export function studyState(topic,frame){
 const s=setups[topic],timing=s.timing,a=actionProgress(frame,timing),u=smooth((frame-timing.contactFrame)/(timing.releaseFrame-timing.contactFrame));
 const target=topic==='printer'?p(s.target.x,s.target.y+55*u,s.target.z-85*u):topic==='phone'?p(s.target.x,s.target.y-55*u,s.target.z):s.target;
 const camera=gazeBetween({...cam,focal:topic==='phone'?1100:1370},s.start,s.focus,(frame-s.gazeStart)/s.gazeDuration);
 const pose=topic==='printer'?handPoses.grip:handPoses.point,tip=handSkeleton(pose).index.tip;
 const reach=reachContact({root:{x:1075,y:1950},rest:{x:1050,y:1770},target,camera,tip,scale:1.05,angle:-28,upper:630,lower:610,bend:1,progress:a.progress});
 return {camera,target,reach,pose,phase:a.phase,result:a.result,u,timing};
}
