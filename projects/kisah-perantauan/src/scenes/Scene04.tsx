import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {BrotherRoomOrganic} from '../components/BrotherRoomOrganic';
import {CinematicGrade} from '../components/CinematicGrade';
export const Scene04:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="brother"><BrotherRoomOrganic frame={frame}/></CinematicGrade></AbsoluteFill>;};
