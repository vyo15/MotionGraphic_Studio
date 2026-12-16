import {smartGapSourceFrame} from '../config/SmartGapV7';
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {CrampedRoomOrganic} from '../components/CrampedRoomOrganic';
export const Scene06:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CrampedRoomOrganic frame={smartGapSourceFrame(frame+690)-696}/></AbsoluteFill>;};
