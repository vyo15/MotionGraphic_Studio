import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {CinematicGrade} from '../components/CinematicGrade';
import manifest from '../../motiongraphic-video.json';
import {EndingCinematicWorld} from '../components/EndingCinematicWorld';
export const Scene12:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="opening" endingFrame={frame+manifest.segments[11].startFrame-24}><EndingCinematicWorld frame={frame+manifest.segments[11].startFrame-manifest.segments[8].startFrame-24}/></CinematicGrade></AbsoluteFill>;};
