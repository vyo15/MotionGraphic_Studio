import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene11:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="opening" endingFrame={frame+1402}><EndingCinematicWorld frame={frame+333}/></CinematicGrade></AbsoluteFill>;};
