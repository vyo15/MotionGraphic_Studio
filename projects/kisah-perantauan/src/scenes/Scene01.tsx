import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {semanticMotionFrame} from '../config/SemanticMotionV23';
import {CinematicGrade} from '../components/CinematicGrade';
import {OpeningCinematicWorld} from '../components/OpeningCinematicWorld';
export const Scene01:React.FC=()=>{const local=useCurrentFrame();const f=semanticMotionFrame(1,local+manifest.segments[0].startFrame);return <AbsoluteFill><CinematicGrade look="opening"><OpeningCinematicWorld frame={f}/></CinematicGrade></AbsoluteFill>;};
