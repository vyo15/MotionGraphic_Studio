import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import manifest from '../../motiongraphic-video.json';
import {OpeningCinematicWorld} from '../components/OpeningCinematicWorld';
export const Scene03:React.FC=()=>{const frame=useCurrentFrame();return <AbsoluteFill><OpeningCinematicWorld frame={frame+manifest.segments[2].startFrame}/></AbsoluteFill>;};
