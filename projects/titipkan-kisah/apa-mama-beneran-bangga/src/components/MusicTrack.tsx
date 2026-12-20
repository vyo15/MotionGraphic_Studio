import React from 'react';
import {Audio,staticFile} from 'remotion';
import manifest from '../../motiongraphic-video.json';

// The whole score is one take. Slice in global frames for isolated scene previews.
export const MusicTrack:React.FC<{offset:number;frames:number;gain:number}>=({offset,frames,gain})=>{
  const end=Math.min(offset+frames,manifest.segments[6].startFrame);
  if(offset>=end || gain<=0) return null;
  return <Audio src={staticFile('videos/apa-mama-beneran-bangga/audio/music/menunggu.wav')}
    trimBefore={offset} trimAfter={end} volume={Math.min(1,gain)}/>;
};
