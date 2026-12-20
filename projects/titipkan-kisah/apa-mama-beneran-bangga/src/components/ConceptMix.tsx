import React from 'react';
import {Audio,staticFile} from 'remotion';
export const ConceptMix:React.FC<{start:number;end:number}>=({start,end})=><Audio src={staticFile('videos/apa-mama-beneran-bangga/audio/concept-v32.m4a')} trimBefore={start} trimAfter={end}/>;
