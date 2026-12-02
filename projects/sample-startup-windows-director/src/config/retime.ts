import retime from '../../production/retime-review-map.json';
/** Map current scene frame to legacy keyframe time, piecewise; preserves original paths, easing and layers. */
export const motionFrame=(scene:keyof typeof retime.oldToNewLocalFrames,frame:number):number=>{
 const a=retime.oldToNewLocalFrames[scene];
 for(let i=1;i<a.length;i++){const [x0,y0]=a[i-1], [x1,y1]=a[i];if(frame<=y1)return x0+(Math.max(y0,frame)-y0)/(y1-y0)*(x1-x0);}
 return a[a.length-1][0];
};
