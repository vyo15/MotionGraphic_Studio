import React from 'react';
import {screenHomography,screenMatrix3d} from './connected-pov.mjs';
import type {Point} from './geometry.mjs';
/** Source-space UI remains React/DOM editable; wrap at literal native call-site in scene.
 * Place on the SAME output coordinate plane as the projected bezel, not inside an already transformed world.
 * Render below occluding fingers/bezel as required. Do not silently hide an invalid quad. */
export const ScreenPlane:React.FC<{width:number;height:number;quad:Point[];children:React.ReactNode}>=({width,height,quad,children})=>{
 const m=screenHomography(width,height,quad);
 return <div style={{position:'absolute',left:0,top:0,width,height,overflow:'hidden',transformOrigin:'0 0',transform:screenMatrix3d(m)}}>{children}</div>;
};
