import React from 'react';
import {Audio,staticFile} from 'remotion';
import manifest from '../../motiongraphic-video.json';
// Original procedural music candidate; no samples or source audio. Independent music control.
export const MusicTrack:React.FC<{enabled:boolean;offset:number;frames:number;gain:number}>=({enabled,offset,frames,gain})=>{
const end=Math.min(offset+frames,manifest.segments.find(s=>s.id.endsWith("Cover"))?.startFrame??manifest.segments[manifest.segments.length-1].startFrame);
if(!enabled||offset>=end||gain<=0)return null;
return <Audio src={staticFile('videos/gue-disuruh-masuk-lewat-pintu-belakang/audio/music/score-draft.wav')} trimBefore={offset} trimAfter={end} volume={Math.min(1,Math.max(0,gain))}/>;
};
