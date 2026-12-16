import React from 'react';
import {AbsoluteFill,Interactive,useCurrentFrame} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene11:React.FC=()=>{const t=useCurrentFrame();const frame=t<3?t:t<27?2:t-24;return <AbsoluteFill><CinematicGrade look="opening" endingFrame={frame+1402}><EndingCinematicWorld frame={frame+333}/></CinematicGrade></AbsoluteFill>;};
