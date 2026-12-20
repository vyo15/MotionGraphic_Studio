// Per-phrase retiming of the selected V32/V33 concept. No audio speed change.
import narration from './narration.json';
const authoredBoundaries = [0, 75, 150, 225, 330, 414, 495, 600, 699, 780, 870, 960, 1065, 1149, 1230, 1350, 1443, 1542, 1656, 1782, 1851, 1944, 2055, 2100, 2190, 2265];
export function authoredFrame(frame:number):number {
  const i=narration.beats.findIndex(b=>frame>=b.startFrame&&frame<b.endFrame);
  if(i<0)return frame<0?0:authoredBoundaries[authoredBoundaries.length-1]-1;
  const b=narration.beats[i], a=authoredBoundaries[i],z=authoredBoundaries[i+1];
  return Math.min(z-1,Math.floor(a+(frame-b.startFrame)*(z-a)/(b.endFrame-b.startFrame)));
}
