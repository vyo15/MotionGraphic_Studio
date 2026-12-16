import {smartGapSourceFrame} from '../config/SmartGapV7';
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import {OpeningCinematicWorld} from '../components/OpeningCinematicWorld';
export const Scene05:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="request"><OpeningCinematicWorld frame={429} requestFrame={smartGapSourceFrame(frame+575)-586}/></CinematicGrade></AbsoluteFill>;};
