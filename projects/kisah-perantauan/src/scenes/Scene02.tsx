import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {semanticMotionFrame} from '../config/SemanticMotionV23';
import {CinematicGrade} from '../components/CinematicGrade';
import {OpeningCinematicWorld} from '../components/OpeningCinematicWorld';
export const Scene02:React.FC=()=>{const local=useCurrentFrame();const f=semanticMotionFrame(2,local+manifest.segments[1].startFrame);return <AbsoluteFill><CinematicGrade look="opening"><OpeningCinematicWorld frame={f}/></CinematicGrade></AbsoluteFill>;};
