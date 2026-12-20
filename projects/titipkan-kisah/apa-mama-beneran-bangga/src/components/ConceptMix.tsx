import React from 'react';
import {Audio,Sequence,staticFile} from 'remotion';
import {OPENING_LEAD} from '../config/vo-visual-clock';
export const ConceptMix:React.FC<{start:number;end:number}>=({start,end})=>{
 const a=Math.max(start,OPENING_LEAD);if(a>=end)return null;
 return <Sequence from={a-start} durationInFrames={end-a} layout="none"><Audio src={staticFile('videos/apa-mama-beneran-bangga/audio/concept-v32.m4a')} trimBefore={a-OPENING_LEAD} trimAfter={end-OPENING_LEAD}/></Sequence>;
};
