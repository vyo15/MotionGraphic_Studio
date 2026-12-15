import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene13:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="opening" endingFrame={frame+1810}><EndingCinematicWorld frame={frame+741}/></CinematicGrade></AbsoluteFill>;};
