import React from 'react';
import {Audio,staticFile} from 'remotion';
import manifest from '../../motiongraphic-video.json';
// Original score retimed once in the WAV, with an opening pad and a smooth join.
// From global 2.67s onward, PCM is identical to the previous playback at that frame.
export const MusicTrack:React.FC<{offset:number;frames:number;gain:number}>=({offset,frames,gain})=>{
 const end=Math.min(offset+frames,manifest.segments[6].startFrame,1540); // Actual source length; extended cover holds in silence before D2.
 if(offset>=end||gain<=0)return null;
 return <Audio src={staticFile('videos/apa-mama-beneran-bangga/audio/music/menunggu-opening.wav')} trimBefore={offset} trimAfter={end} volume={Math.min(1,gain)}/>;
};
