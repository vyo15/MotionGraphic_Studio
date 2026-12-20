/** Frame-driven acting primitives, not a script generator, lip sync engine, camera controller,
 * or physics rig. Author the discrete intention/target and hand/object/contact separately. */
export type PerformancePose={gazeX:number;gazeY:number;headTilt:number;nod:number;bodyLean:number;shoulderRotation:number;weightShift:number;tension:number;intensity:number;asymmetry:number;handIntent:number;cameraPitch:number};
export type ActingKey={frame:number;pose:Partial<PerformancePose>;ease?:'hold'|'linear'|'smooth'};
const limits:Record<keyof PerformancePose,[number,number]>={gazeX:[-1,1],gazeY:[-1,1],headTilt:[-15,15],nod:[-10,10],bodyLean:[-18,18],shoulderRotation:[-10,10],weightShift:[-12,12],tension:[0,1],intensity:[0,1],asymmetry:[-1,1],handIntent:[0,1],cameraPitch:[-12,12]};
const keys=Object.keys(limits) as (keyof PerformancePose)[];
const initial=Object.fromEntries(keys.map(k=>[k,0])) as PerformancePose;
export function compilePerformance(authored:readonly ActingKey[]){
 if(authored.length<2||authored[0].frame<0)throw Error('Performance requires 2+ ordered non-negative key frames');
 let old={...initial};
 return authored.map((a,i)=>{
  if(!Number.isSafeInteger(a.frame)||i>0&&a.frame<=authored[i-1].frame||a.ease&&!['hold','linear','smooth'].includes(a.ease))throw Error('Invalid ordered performance frames/easing');
  const pose={...old};
  for(const [key,v] of Object.entries(a.pose)){const lim=limits[key as keyof PerformancePose];if(!lim||!Number.isFinite(v)||v<lim[0]||v>lim[1])throw Error('Invalid actor performance control '+key);pose[key as keyof PerformancePose]=v;}
  old=pose;return {frame:a.frame,pose:Object.freeze(pose),ease:a.ease??'smooth'};
 });
}
export function performanceAtFrame(compiled:ReturnType<typeof compilePerformance>,frame:number):PerformancePose{
 if(!Number.isFinite(frame)||compiled.length<2)throw Error('Invalid performance time');
 if(frame<=compiled[0].frame)return {...compiled[0].pose};if(frame>=compiled[compiled.length-1].frame)return {...compiled[compiled.length-1].pose};
 const i=compiled.findIndex(a=>a.frame>frame),a=compiled[i-1],b=compiled[i],u=(frame-a.frame)/(b.frame-a.frame),e=a.ease==='hold'?0:a.ease==='linear'?u:u*u*(3-2*u);
 return Object.fromEntries(keys.map(k=>[k,a.pose[k]+(b.pose[k]-a.pose[k])*e])) as PerformancePose;
}
