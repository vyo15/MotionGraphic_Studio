/** S01 gait rig. All units metres, y-up, yaw/pitch radians; one timebase at 30 fps.
 * Contacts are authored story timings, not recorded motion capture. The shoe impacts,
 * pelvis path, head compensation, and reflected body all share this source. */
export const S01_FOOTFALLS=[6,22,38,54,69] as const;
const clamp=(t:number)=>Math.max(0,Math.min(1,t));
const ease=(f:number,a:number,b:number)=>{const t=clamp((f-a)/(b-a));return t*t*t*(t*(6*t-15)+10)};
const curve=(f:number,a:number,b:number)=>{const t=clamp((f-a)/(b-a));return t*t*(3-2*t)};
function phase(f:number){const marks=[-10,...S01_FOOTFALLS,85];let i=0;while(i<marks.length-2&&f>=marks[i+1])i++;return {i,t:clamp((f-marks[i])/(marks[i+1]-marks[i]))}}
function speed(f:number){if(f>=74)return 0;const {t}=phase(f);return (1+.075*Math.cos(2*Math.PI*(t-.15)))*(1-ease(f,53,74))}
const distances=[0];for(let i=1;i<=150;i++)distances.push(distances[i-1]+.5*(speed(i-1)+speed(i))/30);
const total=distances[74];
export function gaitPose(f:number){
 const q=Math.max(0,Math.min(149,f)),i=Math.floor(q),frac=q-i,dist=(distances[i]+(distances[i+1]-distances[i])*frac)/total*2.57;
 const {i:step,t}=phase(q),amp=1-ease(q,65,79);
 // Root follows a curved late step inward. Root is fixed at F74 and never drifts sideways afterwards.
 const root={x:.07-.62*ease(q,39,74),y:0,z:.68+dist};
 const bodyYaw=-Math.PI/2*ease(q,41,94);
 // Gaze moves ahead of torso, then follows through; no camera zoom and no artificial roll.
 const yaw=.105*(1-ease(q,20,39))-Math.PI/2*ease(q,34,92),pitch=-.035-.110*ease(q,58,88)-.016*ease(q,108,129);
 const sway=(step%2===0?1:-1)*.017*Math.sin(Math.PI*t)*amp,vertical=-.015*Math.cos(2*Math.PI*t)*amp;
 const shoulderSway=sway*Math.cos(bodyYaw);
 const headAdvance=.023*Math.sin(yaw-bodyYaw)*(1-ease(q,103,117));
 const eye={x:root.x+shoulderSway+Math.sin(yaw)*headAdvance,y:1.64+vertical,z:root.z-sway*Math.sin(bodyYaw)+Math.cos(yaw)*headAdvance};
 const compensation=.0038*Math.sin(2*Math.PI*t)*amp;
 return {root,bodyYaw,eye,yaw:yaw+.0026*Math.sin(Math.PI*t)*(step%2===0?1:-1)*amp,pitch:pitch-compensation,cx:270,cy:444,focal:475,near:.075,step,phase:t,planted:q>=74,settled:q>=129};
}
