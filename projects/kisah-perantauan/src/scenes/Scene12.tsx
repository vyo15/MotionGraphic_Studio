import React from 'react';
import {AbsoluteFill,useCurrentFrame,interpolate,Easing} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene12:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="opening" endingFrame={frame+1510}><EndingCinematicWorld frame={frame+441}/></CinematicGrade><AbsoluteFill style={{backgroundColor:'#151515',opacity:interpolate(frame,[272,299],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(0.42,0,0.58,1)}),pointerEvents:'none'}}/></AbsoluteFill>;};
