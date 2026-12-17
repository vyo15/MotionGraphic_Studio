import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {semanticMotionFrame} from '../config/SemanticMotionV23';
import {ConnectedRoomOrganic} from '../components/ConnectedRoomOrganic';
export const Scene08:React.FC=()=>{const local=useCurrentFrame();const f=semanticMotionFrame(8,local+manifest.segments[7].startFrame);return <AbsoluteFill><ConnectedRoomOrganic frame={f} scene={8}/></AbsoluteFill>;};
