import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {semanticMotionFrame} from '../config/SemanticMotionV23';
import {CinematicGrade} from '../components/CinematicGrade';
import {OpeningCinematicWorld} from '../components/OpeningCinematicWorld';
export const Scene05:React.FC=()=>{const local=useCurrentFrame();const f=semanticMotionFrame(5,local+manifest.segments[4].startFrame);return <AbsoluteFill><CinematicGrade look="request"><OpeningCinematicWorld frame={429} requestFrame={f}/></CinematicGrade></AbsoluteFill>;};
