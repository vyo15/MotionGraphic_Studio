import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {semanticMotionFrame} from '../config/SemanticMotionV23';
import {CinematicGrade} from '../components/CinematicGrade';
import {BrotherRoomOrganic} from '../components/BrotherRoomOrganic';
export const Scene04:React.FC=()=>{const local=useCurrentFrame();const f=semanticMotionFrame(4,local+manifest.segments[3].startFrame);return <AbsoluteFill><CinematicGrade look="brother"><BrotherRoomOrganic frame={f}/></CinematicGrade></AbsoluteFill>;};
