import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene12:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="opening" endingFrame={frame+1510}><EndingCinematicWorld frame={frame+441}/></CinematicGrade></AbsoluteFill>;};
