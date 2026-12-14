import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {ConnectedRoomOrganic} from '../components/ConnectedRoomOrganic';
export const Scene08:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><ConnectedRoomOrganic frame={frame+78} scene={8}/></AbsoluteFill>;};
