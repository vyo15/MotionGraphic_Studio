import React from 'react';
import {AbsoluteFill} from 'remotion';
import {endingGrade} from './EndingColor';
// V7.0 concept grading approximated from paired decoded frames. Applies to scene art only.
const matrices={opening:'1.2216 -.0761 -.0334 0 -.0641 -.0446 1.1736 -.0150 0 -.0562 -.0670 -.0660 1.2391 0 -.0614 0 0 0 1 0',brother:'1.3143 -.1181 -.0050 0 -.1340 -.0425 1.2245 .0119 0 -.1180 -.0364 -.1244 1.3614 0 -.1412 0 0 0 1 0',request:'1.2369 -.0972 -.0080 0 -.0737 -.0339 1.1586 .0121 0 -.0684 -.0401 -.0932 1.2674 0 -.0767 0 0 0 1 0'};
export const CinematicGrade:React.FC<React.PropsWithChildren<{look:keyof typeof matrices;endingFrame?:number}>>=({look,endingFrame,children})=>{
 const grade=endingFrame===undefined?null:endingGrade(endingFrame);
 const id='kp-grade-'+React.useId().replace(/[^a-zA-Z0-9_-]/g,'-');
 return <AbsoluteFill><svg width={0} height={0} style={{position:'absolute',pointerEvents:'none'}} aria-hidden="true"><defs><filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={grade?.matrix??matrices[look]}/>{grade&&<feComponentTransfer><feFuncR type="table" tableValues={grade.curve}/><feFuncG type="table" tableValues={grade.curve}/><feFuncB type="table" tableValues={grade.curve}/></feComponentTransfer>}</filter></defs></svg><AbsoluteFill style={{filter:`url(#${id})`}}>{children}</AbsoluteFill></AbsoluteFill>;
};
