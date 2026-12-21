// Authored animation clock: map actual VO beats to existing scene-local motion, keeping S01 gait 0–90 intact.
const clock: readonly (readonly (readonly [number,number])[])[]=[[[0,0],[90,90],[166,150]],[[0,0],[171,168],[324,271],[363,333]],[[0,0],[74,114],[198,266],[218,288]],[[0,0],[57,86],[129,193],[273,347],[304,399]],[[0,0],[153,122],[240,240]],[[0,0],[68,57],[149,144],[219,216],[240,234],[361,354],[392,390]],[[0,0],[90,90]],[[0,0],[75,75]]];
export function authoredFrameForScene(i:number,frame:number):number {
 const knots=clock[i];if(!knots)return frame;let v=0;
 for(let j=1;j<knots.length;j++){const [x,a]=knots[j-1],[y,b]=knots[j];if(frame<=y){v=a+(b-a)*Math.max(0,Math.min(1,(frame-x)/(y-x)));return Math.min(knots[knots.length-1][1]-1,Math.round(v));}}
 return knots[knots.length-1][1]-1;
}
