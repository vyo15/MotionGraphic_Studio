import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {semanticMotionFrame} from '../config/SemanticMotionV23';
import {CinematicGrade} from '../components/CinematicGrade';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene11:React.FC=()=>{const local=useCurrentFrame();const f=semanticMotionFrame(11,local+manifest.segments[10].startFrame);return <AbsoluteFill><CinematicGrade look="opening" endingFrame={f+manifest.segments[8].startFrame}><EndingCinematicWorld frame={f}/></CinematicGrade></AbsoluteFill>;};
