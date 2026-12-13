import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {CinematicGrade} from '../components/CinematicGrade';
import {OpeningCinematicWorld} from '../components/OpeningCinematicWorld';
export const Scene02:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><CinematicGrade look="opening"><OpeningCinematicWorld frame={frame+manifest.segments[1].startFrame}/></CinematicGrade></AbsoluteFill>;};
